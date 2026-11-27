import { useAppSelector } from '@/core/store/hooks';
import { can, Permission } from './permissions';

export function useAuth() {
  const user = useAppSelector((s) => s.auth.session?.user);
  return { user, can: (p: Permission) => can(user?.role, p) };
}
