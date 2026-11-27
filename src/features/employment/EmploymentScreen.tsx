import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { Badge, Button, Chips, ListCard, ListRow, QueryView } from '@/components/ui';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import { useAppSelector } from '@/core/store/hooks';
import type { SalaryBreakup } from '@/features/payslips/api';
import { SalaryBreakupCard } from '@/features/payslips/SalaryBreakupCard';

interface Employment {
  education: { degree: string; field: string; institution: string; duration: string; grade: string; status: string }[];
  history: { company: string; title: string; duration: string }[];
  salary: SalaryBreakup;
}
type Tab = 'education' | 'history' | 'salary';

export function EmploymentScreen() {
  const query = useQuery({ queryKey: ['employment'], queryFn: () => http.get<Employment>(ENDPOINTS.employment) });
  const hide = useAppSelector((s) => s.settings.hideAmounts);
  const [tab, setTab] = useState<Tab>('education');
  const [revealed, setRevealed] = useState(false);
  return (
    <ProtectedScreen title="My employment" back>
      <Chips options={[{ value: 'education', label: 'Education' }, { value: 'history', label: 'History' }, { value: 'salary', label: 'Salary' }]} value={tab} onChange={setTab} />
      <QueryView query={query}>
        {(data) => {
          if (tab === 'education')
            return <ListCard data={data.education} keyOf={(e) => e.degree} render={(e, divider) => (
              <ListRow divider={divider} icon="school-outline" tone="info" title={`${e.degree} · ${e.field}`} subtitle={`${e.institution}\n${e.duration} · Grade ${e.grade}`} right={<Badge label={e.status} tone="primary" />} />
            )} />;
          if (tab === 'history')
            return <ListCard data={data.history} keyOf={(h) => h.company} render={(h, divider) => (
              <ListRow divider={divider} icon="briefcase-outline" title={h.company} subtitle={`${h.title}\n${h.duration}`} />
            )} />;
          return (
            <>
              {hide && <Button variant="soft" icon={revealed ? 'eye-off-outline' : 'eye-outline'} title={revealed ? 'Hide amounts' : 'Show amounts'} onPress={() => setRevealed((r) => !r)} />}
              <SalaryBreakupCard data={data.salary} visible={!hide || revealed} />
            </>
          );
        }}
      </QueryView>
    </ProtectedScreen>
  );
}
