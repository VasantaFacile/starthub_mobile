import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { Badge, Button, ListCard, ListRow, QueryView } from '@/components/ui';
import { formatShort } from '@/core/utils/date';
import { useNotifications, useReadAll } from './hooks';

export function NotificationsScreen() {
  const query = useNotifications();
  const readAll = useReadAll();
  const hasUnread = query.data?.some((n) => !n.read);
  return (
    <ProtectedScreen title="Notifications" back footer={hasUnread ? <Button variant="soft" title="Mark all as read" loading={readAll.isPending} onPress={() => readAll.mutate()} /> : undefined}>
      <QueryView query={query} empty={{ title: 'No notifications', icon: 'notifications-off-outline' }}>
        {(data) => (
          <ListCard data={data} keyOf={(n) => n.id} render={(n, divider) => (
            <ListRow divider={divider} icon={n.read ? 'notifications-outline' : 'notifications'} title={n.title} subtitle={`${n.body}\n${formatShort(n.date)}`} right={n.read ? undefined : <Badge label="New" tone="primary" />} />
          )} />
        )}
      </QueryView>
    </ProtectedScreen>
  );
}
