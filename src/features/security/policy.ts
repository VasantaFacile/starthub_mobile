import type { Role } from '@/core/types';

/** Lock rules in one place. */
export const PIN_LENGTH = 6;
export const MAX_ATTEMPTS = 5;
/** Longest time a flow we started ourselves (share sheet, biometric prompt) may stay away. */
export const EXTERNAL_FLOW_GRACE_SEC = 120;
export const AUTO_LOCK_OPTIONS = [
  { value: '0', label: 'Immediately' },
  { value: '60', label: '1 minute' },
  { value: '300', label: '5 minutes' },
] as const;
export const DEFAULT_AUTO_LOCK_SEC = 60;

const PIN_REQUIRED: Role[] = ['manager', 'hr', 'admin'];
export const isPinRequired = (role: Role) => PIN_REQUIRED.includes(role);

export const isWeakPin = (pin: string) =>
  /^(\d)\1+$/.test(pin) || '01234567890'.includes(pin) || '09876543210'.includes(pin);

export function shouldLock(leftAt: number, now: number, allowedSec: number) {
  const away = now - leftAt;
  // A negative value means the clock was changed: lock to be safe.
  return away < 0 || away >= allowedSec * 1000;
}
