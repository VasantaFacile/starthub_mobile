import { RouteProp, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import type { RootStackParamList } from '@/app/navigation/types';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Card, QueryView, toast } from '@/components/ui';
import { useAppSelector } from '@/core/store/hooks';
import { formatDate, fromISO, monthName } from '@/core/utils/date';
import { formatMoney, MASK } from '@/core/utils/format';
import { useAuth } from '@/features/auth/useAuth';
import { runExternalFlow } from '@/features/security/externalFlow';
import { usePayslip } from './api';
import { SalaryBreakupCard } from './SalaryBreakupCard';
import { sharePayslip } from './sharePayslip';

export function PayslipDetailScreen() {
  const { id } = useRoute<RouteProp<RootStackParamList, 'PayslipDetail'>>().params;
  const query = usePayslip(id);
  const { user } = useAuth();
  const hide = useAppSelector((s) => s.settings.hideAmounts);
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const visible = !hide || revealed;

  const share = async () => {
    if (!query.data || !user) return;
    setBusy(true);
    try {
      const slip = query.data;
      await runExternalFlow(() => sharePayslip(slip, user));
    } catch {
      toast.error('Could not create the PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProtectedScreen title="Payslip" back footer={<Button title="Download / Share PDF" icon="download-outline" onPress={share} loading={busy} disabled={!query.data} />}>
      <QueryView query={query}>
        {(slip) => (
          <>
            <Card className="items-center border-primary-soft bg-primary-faint">
              <AppText variant="muted">{monthName(slip.month)} {fromISO(slip.month).getFullYear()} · Net pay</AppText>
              <AppText className="my-1 text-3xl font-bold">{visible ? formatMoney(slip.net) : MASK}</AppText>
              <AppText variant="caption">Paid on {formatDate(slip.paidOn)}</AppText>
              {hide && <Button small variant="soft" className="mt-3" icon={visible ? 'eye-off-outline' : 'eye-outline'} title={visible ? 'Hide amounts' : 'Show amounts'} onPress={() => setRevealed((r) => !r)} />}
            </Card>
            <SalaryBreakupCard data={slip} visible={visible} />
          </>
        )}
      </QueryView>
    </ProtectedScreen>
  );
}
