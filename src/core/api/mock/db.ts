/** In-memory dummy data. Resets on every app reload. All people and figures are fictional. */
import type { RequestStatus, User } from '../../types';
import { addDays, fromISO, todayISO, toISO } from '../../utils/date';

const today = todayISO();
const birthdayOn = (offset: number, year: number) => `${year}${addDays(today, offset).slice(4)}`;

const base = { company: 'Facile Consulting', plan: 'Starter Monthly Plan', active: true, address: 'Bengaluru, Karnataka' };
const person = (
  id: string, name: string, role: User['role'], designation: string, department: string,
  managerId: string | null, dobOffset: number, joinedOn: string,
): User => ({
  ...base, id, name, role, designation, department, managerId, joinedOn,
  email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  phone: `+91 90000 000${id.slice(1).padStart(2, '0')}`,
  emergencyContact: '+91 90000 99999',
  dateOfBirth: birthdayOn(dobOffset, 1992),
});

export const users: User[] = [
  { ...person('u1', 'Asha Rao', 'employee', 'Software Engineer', 'Engineering', 'u2', 40, '2022-03-14'), email: 'employee@example.com' },
  { ...person('u2', 'Vikram Nair', 'manager', 'Engineering Manager', 'Engineering', 'u4', 90, '2020-07-01'), email: 'manager@example.com' },
  { ...person('u3', 'Meera Iyer', 'hr', 'HR Lead', 'People', 'u4', 12, '2021-01-11'), email: 'hr@example.com' },
  { ...person('u4', 'Arjun Mehta', 'admin', 'Director', 'Management', null, 150, '2019-04-02'), email: 'admin@example.com' },
  person('u5', 'Kiran Das', 'employee', 'QA Engineer', 'Engineering', 'u2', 0, '2023-06-19'),
  person('u6', 'Neha Kapoor', 'employee', 'UI Designer', 'Design', 'u2', 3, today.replace(/^\d{4}/, '2023')),
  person('u7', 'Rahul Verma', 'employee', 'Accountant', 'Finance', 'u4', 200, '2021-09-06'),
];

export interface LeaveRow {
  id: string; userId: string; type: 'casual' | 'sick' | 'earned'; from: string; to: string;
  days: number; halfDay: boolean; reason: string; status: RequestStatus; appliedOn: string; comment?: string;
}
export const leaves: LeaveRow[] = [
  { id: 'l1', userId: 'u1', type: 'casual', from: addDays(today, 14), to: addDays(today, 15), days: 2, halfDay: false, reason: 'Family function', status: 'pending', appliedOn: addDays(today, -1) },
  { id: 'l2', userId: 'u1', type: 'sick', from: addDays(today, -30), to: addDays(today, -30), days: 1, halfDay: false, reason: 'Fever', status: 'approved', appliedOn: addDays(today, -31) },
  { id: 'l3', userId: 'u5', type: 'earned', from: addDays(today, 20), to: addDays(today, 24), days: 3, halfDay: false, reason: 'Vacation', status: 'pending', appliedOn: addDays(today, -2) },
  { id: 'l4', userId: 'u6', type: 'casual', from: today, to: today, days: 1, halfDay: false, reason: 'Personal work', status: 'approved', appliedOn: addDays(today, -5) },
  { id: 'l5', userId: 'u2', type: 'earned', from: addDays(today, 30), to: addDays(today, 32), days: 3, halfDay: false, reason: 'Travel', status: 'pending', appliedOn: today },
];
export const entitlement = { casual: 12, sick: 10, earned: 15 } as const;

export interface ExpenseRow {
  id: string; userId: string; title: string; category: string; amount: number; date: string; status: RequestStatus; comment?: string;
}
export const expenses: ExpenseRow[] = [
  { id: 'e1', userId: 'u5', title: 'Client visit cab', category: 'Travel', amount: 850, date: addDays(today, -3), status: 'pending' },
  { id: 'e2', userId: 'u1', title: 'Team lunch', category: 'Food', amount: 2400, date: addDays(today, -10), status: 'approved' },
];

export const payslips = Array.from({ length: 8 }, (_, i) => {
  const now = fromISO(today);
  const month = new Date(now.getFullYear(), now.getMonth() - 1 - i, 1);
  return { id: `p${i + 1}`, month: toISO(month), paidOn: toISO(new Date(month.getFullYear(), month.getMonth() + 1, 0)) };
});
export const payFor = (userId: string) => {
  const gross = 60000 + Number(userId.slice(1)) * 5000;
  const earnings = [
    { label: 'Basic', amount: gross * 0.5 },
    { label: 'House rent allowance', amount: gross * 0.2 },
    { label: 'Special allowance', amount: gross * 0.3 },
  ];
  const deductions = [
    { label: 'Provident fund', amount: gross * 0.06 },
    { label: 'Professional tax', amount: 200 },
    { label: 'Income tax', amount: gross * 0.05 },
  ];
  const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0);
  return { earnings, deductions, gross, totalDeductions, net: gross - totalDeductions };
};

const year = fromISO(today).getFullYear();
export const holidays = [year, year + 1].flatMap((y) =>
  [
    ['01-01', "New Year's Day"], ['01-26', 'Republic Day'], ['05-01', 'May Day'], ['08-15', 'Independence Day'],
    ['10-02', 'Gandhi Jayanti'], ['11-01', 'Kannada Rajyotsava'], ['12-25', 'Christmas Day'],
  ].map(([md, name]) => ({ id: `${y}-${md}`, date: `${y}-${md}`, name, type: 'Company holiday' })),
);

export const wishes = new Set<string>();

export interface PunchRow { userId: string; date: string; checkIn: string; checkOut: string | null; location: string }
const at = (date: string, h: number, m: number) => {
  const d = fromISO(date);
  d.setHours(h, m);
  return d.toISOString();
};
export const punches: PunchRow[] = users.flatMap((u) =>
  [1, 2, 3, 4, 5, 6, 7]
    .map((n) => addDays(today, -n))
    .filter((d) => ![0, 6].includes(fromISO(d).getDay()))
    .map((date) => ({ userId: u.id, date, checkIn: at(date, 9, 32), checkOut: at(date, 18, 21), location: 'Office' })),
);

export interface NotificationRow { id: string; userId: string; title: string; body: string; date: string; read: boolean }
export const notifications: NotificationRow[] = users.flatMap((u) => [
  { id: `n1-${u.id}`, userId: u.id, title: 'Payslip available', body: 'Your latest payslip is ready to view.', date: addDays(today, -2), read: false },
  { id: `n2-${u.id}`, userId: u.id, title: 'Holiday reminder', body: 'Check the holiday calendar to plan your leave.', date: addDays(today, -4), read: true },
]);

export const announcements = [
  { id: 'a1', title: 'Quarterly all-hands', body: 'Join us Friday at 4 PM in the main conference room.', date: addDays(today, -1), author: 'Meera Iyer' },
];

export const employment = {
  education: [{ degree: 'Bachelor', field: 'Electronics', institution: 'Sample University', duration: '2010 - 2014', grade: '70', status: 'Completed' }],
  history: [
    { company: 'Facile Consulting', title: 'Current role', duration: '2022 - Present' },
    { company: 'Sample Technologies', title: 'Associate Engineer', duration: '2014 - 2022' },
  ],
};

let seq = 100;
export const nextId = (prefix: string) => `${prefix}${++seq}`;
