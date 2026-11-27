import { useState } from 'react';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { Badge, Chips, EmptyState, ListCard, ListRow, QueryView } from '@/components/ui';
import { formatDate, relativeDay, todayISO, weekday } from '@/core/utils/date';
import { DateTile } from './DateTile';
import { useHolidays } from './hooks';

export function HolidaysScreen() {
  const query = useHolidays();
  const [view, setView] = useState<'upcoming' | 'past'>('upcoming');
  return (
    <ProtectedScreen title="Holidays" back>
      <Chips options={[{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past' }]} value={view} onChange={setView} />
      <QueryView query={query}>
        {(data) => {
          const rows = data.filter((h) => (view === 'upcoming') === h.date >= todayISO());
          if (!rows.length) return <EmptyState icon="calendar-outline" title="No holidays here" />;
          return (
            <ListCard
              data={rows}
              keyOf={(h) => h.id}
              render={(h, divider) => (
                <ListRow divider={divider} left={<DateTile date={h.date} />} title={h.name} subtitle={`${weekday(h.date)}, ${formatDate(h.date)}`} right={view === 'upcoming' ? <Badge label={relativeDay(h.date)} tone="info" /> : undefined} />
              )}
            />
          );
        }}
      </QueryView>
    </ProtectedScreen>
  );
}
