import { useState } from 'react';
import { Linking, View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Avatar, Button, EmptyState, Input, ListCard, ListRow, QueryView, Sheet, toast } from '@/components/ui';
import { Colleague, matches, useEmployees } from './hooks';

const open = (url: string) => Linking.openURL(url).catch(() => toast.error('No app available for this action.'));

export function DirectoryScreen() {
  const query = useEmployees();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Colleague | null>(null);
  return (
    <>
      <ProtectedScreen title="Directory" back>
        <Input label="Search" icon="search-outline" value={search} onChangeText={setSearch} placeholder="Name, role or department" />
        <QueryView query={query}>
          {(data) => {
            const rows = data.filter((c) => c.active && matches(c, search));
            if (!rows.length) return <EmptyState icon="people-outline" title="No one found" />;
            return (
              <ListCard data={rows} keyOf={(c) => c.id} render={(c, divider) => (
                <ListRow divider={divider} left={<Avatar name={c.name} size={40} />} title={c.name} subtitle={`${c.designation} · ${c.department}`} onPress={() => setSelected(c)} />
              )} />
            );
          }}
        </QueryView>
      </ProtectedScreen>
      <Sheet visible={!!selected} title="Contact" onClose={() => setSelected(null)}>
        {selected && (
          <View className="items-center">
            <Avatar name={selected.name} size={72} />
            <AppText variant="heading" className="mt-3">{selected.name}</AppText>
            <AppText variant="muted">{selected.designation}</AppText>
            <AppText variant="caption">{selected.email} · {selected.phone}</AppText>
            <View className="mt-5 flex-row gap-3 self-stretch">
              <Button className="flex-1" icon="call-outline" title="Call" onPress={() => open(`tel:${selected.phone.replace(/\s/g, '')}`)} />
              <Button className="flex-1" variant="soft" icon="mail-outline" title="Email" onPress={() => open(`mailto:${selected.email}`)} />
            </View>
          </View>
        )}
      </Sheet>
    </>
  );
}
