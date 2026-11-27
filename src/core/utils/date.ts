const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Dates are handled as local yyyy-mm-dd strings to avoid timezone shifts. */
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const todayISO = () => toISO(new Date());
export const addDays = (iso: string, n: number) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const formatDate = (iso: string) => {
  const d = fromISO(iso);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const formatShort = (iso: string) => {
  const d = fromISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const weekday = (iso: string) => DAYS[fromISO(iso).getDay()];
export const monthName = (iso: string) => MONTHS[fromISO(iso).getMonth()];
export const formatRange = (from: string, to: string) =>
  from === to ? formatShort(from) : `${formatShort(from)} – ${formatShort(to)}`;
export const daysUntil = (iso: string) =>
  Math.round((fromISO(iso).getTime() - fromISO(todayISO()).getTime()) / 86400000);
export const relativeDay = (iso: string) => {
  const n = daysUntil(iso);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return n > 1 ? `In ${n} days` : formatShort(iso);
};
/** Working days between two dates, excluding weekends and holidays. */
export const workingDays = (from: string, to: string, holidays: string[] = []) => {
  let count = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const day = fromISO(d).getDay();
    if (day !== 0 && day !== 6 && !holidays.includes(d)) count++;
  }
  return count;
};
export const formatTime = (isoDateTime: string) => {
  const d = new Date(isoDateTime);
  const h = d.getHours() % 12 || 12;
  return `${h}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};
