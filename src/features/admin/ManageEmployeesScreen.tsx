import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Switch } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { Avatar, EmptyState, Input, ListCard, ListRow, QueryView, toast } from '@/components/ui';
import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import { colors } from '@/core/theme/colors';
import { useAuth } from '@/features/auth/useAuth';
import { matches, useEmployees } from '@/features/directory/hooks';

export function ManageEmployeesScreen() {
  const { user } = useAuth();
  const query = useEmployees();
  const [search, setSearch] = useState('');
  const update = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => http.put(ENDPOINTS.employees.status(id), { active }),
    onSuccess: (_, v) => toast.success(v.active ? 'Account activated' : 'Account deactivated'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  return (
    <ProtectedScreen title="Manage employees" subtitle="Switch off to block sign in" back permission="employees.manage">
      <Input label="Search" icon="search-outline" value={search} onChangeText={setSearch} placeholder="Name, role or department" />
      <QueryView query={query}>
        {(data) => {
          const rows = data.filter((c) => matches(c, search));
          if (!rows.length) return <EmptyState icon="people-outline" title="No one found" />;
          return (
            <ListCard data={rows} keyOf={(c) => c.id} render={(c, divider) => (
              <ListRow
                divider={divider}
                left={<Avatar name={c.name} size={40} />}
                title={c.name}
                subtitle={`${c.designation} · ${c.active ? 'Active' : 'Inactive'}`}
                right={
                  <Switch accessibilityLabel={`${c.name} active`} value={c.active} disabled={c.id === user?.id || update.isPending} onValueChange={(active) => update.mutate({ id: c.id, active })} trackColor={{ true: colors.primary.DEFAULT, false: colors.line }} thumbColor={colors.surface} />
                }
              />
            )} />
          );
        }}
      </QueryView>
    </ProtectedScreen>
  );
}
