import { useState } from 'react';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Card, Chips, IconBubble, ListCard, ListRow, QueryView, SectionTitle } from '@/components/ui';
import { formatDate, formatTime, weekday } from '@/core/utils/date';
import { useHistory, usePunch, useToday } from './hooks';

export function AttendanceScreen() {
  const today = useToday();
  const history = useHistory();
  const punch = usePunch();
  const [location, setLocation] = useState<'Office' | 'Remote'>('Office');

  return (
    <ProtectedScreen title="Attendance" back>
      <QueryView query={today}>
        {(row) => (
          <Card className="items-center py-6">
            <IconBubble name={row?.checkOut ? 'checkmark-done' : 'time-outline'} size={72} />
            <AppText variant="heading" className="mt-3">
              {!row ? 'Not checked in' : row.checkOut ? 'Day complete' : `Working from ${row.location}`}
            </AppText>
            <AppText variant="muted" className="mb-4">
              {row ? `In ${formatTime(row.checkIn)}${row.checkOut ? ` · Out ${formatTime(row.checkOut)}` : ''}` : 'Choose where you are working today'}
            </AppText>
            {!row && <Chips options={[{ value: 'Office', label: 'Office' }, { value: 'Remote', label: 'Remote' }]} value={location} onChange={setLocation} />}
            {!row?.checkOut && (
              <Button className="self-stretch" variant={row ? 'danger' : 'primary'} icon={row ? 'log-out-outline' : 'log-in-outline'} title={row ? 'Check out' : 'Check in'} loading={punch.isPending} onPress={() => punch.mutate(location)} />
            )}
          </Card>
        )}
      </QueryView>
      <SectionTitle title="History" />
      <QueryView query={history} empty={{ title: 'No attendance yet' }}>
        {(rows) => (
          <ListCard
            data={rows}
            keyOf={(r) => r.date}
            render={(r, divider) => (
              <ListRow divider={divider} icon="calendar-outline" title={`${weekday(r.date)}, ${formatDate(r.date)}`} subtitle={`${formatTime(r.checkIn)} – ${r.checkOut ? formatTime(r.checkOut) : 'working'} · ${r.location}`} />
            )}
          />
        )}
      </QueryView>
    </ProtectedScreen>
  );
}
