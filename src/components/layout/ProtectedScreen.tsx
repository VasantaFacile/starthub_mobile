import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { EmptyState } from '@/components/ui';
import type { Permission } from '@/features/auth/permissions';
import { useAuth } from '@/features/auth/useAuth';
import { Screen, ScreenProps } from './Screen';

/**
 * Base screen for everything behind login: checks the session and role
 * permission, and gives every screen pull-to-refresh.
 */
export function ProtectedScreen({ permission, children, ...props }: ScreenProps & { permission?: Permission }) {
  const { user, can } = useAuth();
  const client = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  if (!user) return null;
  const allowed = !permission || can(permission);
  const refresh = async () => {
    setRefreshing(true);
    try {
      await client.refetchQueries({ type: 'active' });
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <Screen {...props} footer={allowed ? props.footer : undefined} refreshing={refreshing} onRefresh={refresh}>
      {allowed ? children : <EmptyState icon="lock-closed-outline" title="No access" message="Your role does not have permission to view this." />}
    </Screen>
  );
}
