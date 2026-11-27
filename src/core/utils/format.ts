/** Indian digit grouping without relying on Intl (not complete on every Android engine). */
export const formatMoney = (amount: number) => {
  const sign = amount < 0 ? '-' : '';
  const digits = String(Math.round(Math.abs(amount)));
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}₹${rest ? `${rest},` : ''}${last3}`;
};
export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const MASK = '₹ •••••';
