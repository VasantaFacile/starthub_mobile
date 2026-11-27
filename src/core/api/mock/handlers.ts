/** Mock backend. Delete this folder (and the adapter line in client.ts) once the real API is live. */
import type { Role, User } from '../../types';
import { addDays, daysUntil, todayISO, workingDays } from '../../utils/date';
import { ENDPOINTS as E } from '../endpoints';
import * as db from './db';

export class MockError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

interface Ctx { user: User; body: any; params: any; id: string }
type Handler = (ctx: Ctx) => unknown;

const nameOf = (id: string) => db.users.find((u) => u.id === id)?.name ?? 'Unknown';
const need = (user: User, ...roles: Role[]) => {
  if (!roles.includes(user.role)) throw new MockError(403, 'You do not have permission to do this.');
};
const required = (value: unknown, label: string) => {
  if (typeof value !== 'string' || !value.trim()) throw new MockError(400, `${label} is required.`);
  return value.trim();
};
const isOrgWide = (u: User) => u.role === 'hr' || u.role === 'admin';
/** Whose requests can this person approve? Never their own. */
const canApprove = (approver: User, ownerId: string) => {
  if (approver.id === ownerId) return false;
  if (isOrgWide(approver)) return true;
  return approver.role === 'manager' && db.users.find((u) => u.id === ownerId)?.managerId === approver.id;
};
const notify = (userId: string, title: string, body: string) =>
  db.notifications.unshift({ id: db.nextId('n'), userId, title, body, date: todayISO(), read: false });

const balanceFor = (userId: string) =>
  (Object.keys(db.entitlement) as (keyof typeof db.entitlement)[]).map((type) => {
    const mine = db.leaves.filter((l) => l.userId === userId && l.type === type);
    const sum = (s: string) => mine.filter((l) => l.status === s).reduce((n, l) => n + l.days, 0);
    const total = db.entitlement[type];
    const used = sum('approved');
    const pending = sum('pending');
    return { type, total, used, pending, available: total - used - pending };
  });

const approvalsFor = (user: User) => [
  ...db.leaves.filter((l) => l.status === 'pending' && canApprove(user, l.userId)).map((l) => ({
    id: l.id, kind: 'leave' as const, employee: nameOf(l.userId), title: `${l.type} leave`, from: l.from, to: l.to,
    days: l.days, amount: null, note: l.reason,
  })),
  ...db.expenses.filter((e) => e.status === 'pending' && canApprove(user, e.userId)).map((e) => ({
    id: e.id, kind: 'expense' as const, employee: nameOf(e.userId), title: e.title, from: e.date, to: e.date,
    days: null, amount: e.amount, note: e.category,
  })),
];

const celebrationsFor = (me: User) =>
  db.users
    .filter((u) => u.active)
    .flatMap((u) => {
      const upcoming = (iso: string) => {
        const thisYear = `${todayISO().slice(0, 4)}${iso.slice(4)}`;
        return thisYear >= todayISO() ? thisYear : `${Number(todayISO().slice(0, 4)) + 1}${iso.slice(4)}`;
      };
      const items = [{ id: `b-${u.id}`, kind: 'birthday' as const, date: upcoming(u.dateOfBirth), years: 0 }];
      const anniversary = upcoming(u.joinedOn);
      const years = Number(anniversary.slice(0, 4)) - Number(u.joinedOn.slice(0, 4));
      const list: { id: string; kind: 'birthday' | 'anniversary'; date: string; years: number }[] = [...items];
      if (years > 0) list.push({ id: `w-${u.id}`, kind: 'anniversary', date: anniversary, years });
      return list.map((c) => ({ ...c, userId: u.id, name: u.name, isMe: u.id === me.id, wished: db.wishes.has(`${me.id}:${c.id}`) }));
    })
    .filter((c) => daysUntil(c.date) <= 30)
    .sort((a, b) => a.date.localeCompare(b.date));

const myPayslips = (userId: string) => db.payslips.map((p) => ({ ...p, net: db.payFor(userId).net }));
const todayPunch = (userId: string) => db.punches.find((p) => p.userId === userId && p.date === todayISO()) ?? null;

export const routes: [method: string, path: string, handler: Handler][] = [
  ['get', E.me, ({ user }) => user],
  ['put', E.me, ({ user, body }) => {
    required(body.name, 'Name');
    const { name, phone, address, emergencyContact } = body; // other fields are read-only
    return Object.assign(user, { name, phone, address, emergencyContact });
  }],
  ['get', E.employment, ({ user }) => ({
    ...db.employment,
    salary: db.payFor(user.id),
  })],
  ['get', E.dashboard, ({ user }) => ({
    balances: balanceFor(user.id),
    latestPayslip: myPayslips(user.id)[0] ?? null,
    nextHoliday: db.holidays.find((h) => h.date >= todayISO()) ?? null,
    celebrations: celebrationsFor(user).filter((c) => c.date === todayISO()),
    pendingApprovals: approvalsFor(user).length,
    attendance: todayPunch(user.id),
    unreadNotifications: db.notifications.filter((n) => n.userId === user.id && !n.read).length,
    announcement: db.announcements[0] ?? null,
  })],

  ['get', E.leave.balance, ({ user }) => balanceFor(user.id)],
  ['get', E.leave.list, ({ user }) => db.leaves.filter((l) => l.userId === user.id).sort((a, b) => b.from.localeCompare(a.from))],
  ['post', E.leave.list, ({ user, body }) => {
    const reason = required(body.reason, 'Reason');
    const from = required(body.from, 'Start date');
    const to = body.halfDay ? from : required(body.to, 'End date');
    if (to < from) throw new MockError(400, 'End date cannot be before start date.');
    const working = workingDays(from, to, db.holidays.map((h) => h.date));
    if (!working) throw new MockError(400, 'The selected dates have no working days.');
    const days = body.halfDay ? 0.5 : working;
    if (db.leaves.some((l) => l.userId === user.id && (l.status === 'pending' || l.status === 'approved') && l.from <= to && l.to >= from))
      throw new MockError(409, 'You already have leave on these dates.');
    const balance = balanceFor(user.id).find((b) => b.type === body.type);
    if (!balance) throw new MockError(400, 'Choose a leave type.');
    if (days > balance.available) throw new MockError(400, `Only ${balance.available} ${body.type} day(s) available.`);
    const row: db.LeaveRow = { id: db.nextId('l'), userId: user.id, type: body.type, from, to, days, halfDay: !!body.halfDay, reason, status: 'pending', appliedOn: todayISO() };
    db.leaves.push(row);
    if (user.managerId) notify(user.managerId, 'Leave request', `${user.name} applied for ${days} day(s).`);
    return row;
  }],
  ['post', E.leave.cancel(':id'), ({ user, id }) => {
    const row = db.leaves.find((l) => l.id === id && l.userId === user.id);
    if (!row) throw new MockError(404, 'Leave not found.');
    if (row.status !== 'pending') throw new MockError(409, 'Only pending leave can be cancelled.');
    row.status = 'cancelled';
    return row;
  }],

  ['get', E.expenses.list, ({ user }) => db.expenses.filter((e) => e.userId === user.id).sort((a, b) => b.date.localeCompare(a.date))],
  ['post', E.expenses.list, ({ user, body }) => {
    const title = required(body.title, 'Title');
    if (!(body.amount > 0)) throw new MockError(400, 'Enter an amount greater than zero.');
    const row: db.ExpenseRow = { id: db.nextId('e'), userId: user.id, title, category: body.category, amount: body.amount, date: todayISO(), status: 'pending' };
    db.expenses.push(row);
    return row;
  }],

  ['get', E.approvals.list, ({ user }) => { need(user, 'manager', 'hr', 'admin'); return approvalsFor(user); }],
  ['post', E.approvals.decide(':id'), ({ user, id, body }) => {
    need(user, 'manager', 'hr', 'admin');
    const row = db.leaves.find((l) => l.id === id) ?? db.expenses.find((e) => e.id === id);
    if (!row || !canApprove(user, row.userId)) throw new MockError(404, 'Request not found.');
    if (row.status !== 'pending') throw new MockError(409, 'This request was already processed.');
    row.status = body.decision === 'approved' ? 'approved' : 'rejected';
    row.comment = body.comment;
    notify(row.userId, `Request ${row.status}`, `${user.name} ${row.status} your request.`);
    return row;
  }],

  ['get', E.payslips.list, ({ user }) => myPayslips(user.id)],
  ['get', E.payslips.detail(':id'), ({ user, id }) => {
    const slip = db.payslips.find((p) => p.id === id);
    if (!slip) throw new MockError(404, 'Payslip not found.');
    return { ...slip, ...db.payFor(user.id) };
  }],

  ['get', E.holidays, () => db.holidays.filter((h) => h.date.startsWith(todayISO().slice(0, 4)) || h.date <= addDays(todayISO(), 120))],
  ['get', E.celebrations.list, ({ user }) => celebrationsFor(user)],
  ['post', E.celebrations.wish(':id'), ({ user, id }) => {
    db.wishes.add(`${user.id}:${id}`);
    notify(id.slice(2), 'You received a wish 🎉', `${user.name} sent you best wishes.`);
    return { ok: true };
  }],

  ['get', E.employees.list, ({ user }) =>
    db.users
      .filter((u) => u.active || user.role === 'admin')
      // Directory exposes work contact details only.
      .map(({ id, name, email, phone, designation, department, role, active }) => ({ id, name, email, phone, designation, department, role, active }))],
  ['put', E.employees.status(':id'), ({ user, id, body }) => {
    need(user, 'admin');
    if (id === user.id) throw new MockError(400, 'You cannot deactivate your own account.');
    const target = db.users.find((u) => u.id === id);
    if (!target) throw new MockError(404, 'Employee not found.');
    target.active = !!body.active;
    return { ok: true };
  }],
  ['get', E.team, ({ user }) => {
    need(user, 'manager', 'hr', 'admin');
    return db.users
      .filter((u) => u.active && (isOrgWide(user) ? u.id !== user.id : u.managerId === user.id))
      .map((u) => {
        const onLeave = db.leaves.some((l) => l.userId === u.id && l.status === 'approved' && l.from <= todayISO() && l.to >= todayISO());
        const status = onLeave ? 'leave' : todayPunch(u.id) ? 'in' : 'away';
        return { id: u.id, name: u.name, designation: u.designation, status };
      });
  }],

  ['get', E.attendance.today, ({ user }) => todayPunch(user.id)],
  ['get', E.attendance.history, ({ user }) => db.punches.filter((p) => p.userId === user.id).sort((a, b) => b.date.localeCompare(a.date))],
  ['post', E.attendance.punch, ({ user, body }) => {
    const row = todayPunch(user.id);
    if (!row) db.punches.push({ userId: user.id, date: todayISO(), checkIn: new Date().toISOString(), checkOut: null, location: body.location ?? 'Office' });
    else if (!row.checkOut) row.checkOut = new Date().toISOString();
    else throw new MockError(409, 'You have already checked out today.');
    return todayPunch(user.id);
  }],

  ['get', E.notifications.list, ({ user }) => db.notifications.filter((n) => n.userId === user.id)],
  ['post', E.notifications.readAll, ({ user }) => {
    db.notifications.forEach((n) => { if (n.userId === user.id) n.read = true; });
    return { ok: true };
  }],
  ['get', E.announcements, () => db.announcements],
  ['post', E.announcements, ({ user, body }) => {
    need(user, 'hr', 'admin');
    const row = { id: db.nextId('a'), title: required(body.title, 'Title'), body: required(body.body, 'Message'), date: todayISO(), author: user.name };
    db.announcements.unshift(row);
    db.users.filter((u) => u.id !== user.id).forEach((u) => notify(u.id, row.title, row.body));
    return row;
  }],
  ['post', E.auth.changePassword, ({ body }) => {
    required(body.currentPassword, 'Current password');
    if ((body.newPassword ?? '').length < 8) throw new MockError(400, 'New password needs at least 8 characters.');
    return { ok: true };
  }],
  ['post', E.auth.logout, () => ({ ok: true })],
];
