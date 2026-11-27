import { useAppSelector } from '@/core/store/hooks';

/** Native modals draw above everything, so they must hide while content is locked or covered. */
export const useIsShielded = () => useAppSelector((s) => s.security.locked || s.security.covered);
