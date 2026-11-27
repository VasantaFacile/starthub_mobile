import { useNavigation } from '@react-navigation/native';
import { HeaderActions } from '@/components/layout/HeaderActions';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Card, ListCard, ListRow, QueryView, SectionTitle } from '@/components/ui';
import { formatDate, fromISO, monthName } from '@/core/utils/date';
import { Amount } from './Amount';
import { usePayslips } from './api';

const period = (iso: string) => `${monthName(iso)} ${fromISO(iso).getFullYear()}`;

export function PayslipsScreen() {
  const navigation = useNavigation();
  const query = usePayslips();
  return (
    <ProtectedScreen tab title="Pay slips" right={<HeaderActions />}>
      <QueryView query={query} empty={{ title: 'No payslips yet', icon: 'document-text-outline' }}>
        {(slips) => (
          <>
            <Card className="border-primary-soft bg-primary-faint">
              <AppText variant="caption">Latest net pay · {period(slips[0]!.month)}</AppText>
              <Amount value={slips[0]!.net} className="text-3xl font-bold" />
              <AppText variant="caption">Paid on {formatDate(slips[0]!.paidOn)}</AppText>
            </Card>
            <SectionTitle title="All payslips" />
            <ListCard
              data={slips}
              keyOf={(s) => s.id}
              render={(s, divider) => (
                <ListRow divider={divider} icon="document-text-outline" title={period(s.month)} subtitle={`Paid on ${formatDate(s.paidOn)}`} onPress={() => navigation.navigate('PayslipDetail', { id: s.id })} />
              )}
            />
          </>
        )}
      </QueryView>
    </ProtectedScreen>
  );
}
