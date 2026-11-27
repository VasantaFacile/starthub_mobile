import { Avatar, Badge, Button, ListCard, ListRow } from '@/components/ui';
import { relativeDay, todayISO } from '@/core/utils/date';
import { Celebration, useSendWish } from './hooks';

export function CelebrationList({ items }: { items: Celebration[] }) {
  const wish = useSendWish();
  return (
    <ListCard
      data={items}
      keyOf={(c) => c.id}
      render={(c, divider) => {
        const what = c.kind === 'birthday' ? '🎂 Birthday' : `🏆 ${c.years} year work anniversary`;
        let right = <Badge label={relativeDay(c.date)} tone="accent" />;
        if (c.date === todayISO()) {
          if (c.isMe) right = <Badge label="Your day!" tone="primary" />;
          else if (c.wished) right = <Badge label="Wished ✓" tone="primary" />;
          else right = <Button small variant="soft" title="Wish" loading={wish.isPending && wish.variables === c.id} onPress={() => wish.mutate(c.id)} />;
        }
        return <ListRow divider={divider} left={<Avatar name={c.name} size={40} />} title={c.name} subtitle={what} right={right} />;
      }}
    />
  );
}
