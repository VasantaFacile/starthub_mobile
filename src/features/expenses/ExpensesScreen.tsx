import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Chips, Input, ListCard, ListRow, QueryView, Sheet, StatusBadge, toast } from '@/components/ui';
import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import type { RequestStatus } from '@/core/types';
import { formatShort } from '@/core/utils/date';
import { formatMoney } from '@/core/utils/format';

interface Expense { id: string; title: string; category: string; amount: number; date: string; status: RequestStatus; comment?: string }
type Category = 'Travel' | 'Food' | 'Supplies' | 'Other';
const CATEGORIES = (['Travel', 'Food', 'Supplies', 'Other'] as const).map((v) => ({ value: v, label: v }));

export function ExpensesScreen() {
  const query = useQuery({ queryKey: ['expenses'], queryFn: () => http.get<Expense[]>(ENDPOINTS.expenses.list) });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Travel');
  const value = Number(amount);
  const valid = !!title.trim() && Number.isFinite(value) && value > 0;
  const create = useMutation({
    mutationFn: (body: { title: string; amount: number; category: Category }) => http.post(ENDPOINTS.expenses.list, body),
    onSuccess: () => {
      toast.success('Claim submitted');
      setOpen(false);
      setTitle('');
      setAmount('');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <>
      <ProtectedScreen title="Expenses" back footer={<Button title="New claim" icon="add" onPress={() => setOpen(true)} />}>
        <QueryView query={query} empty={{ title: 'No claims yet', icon: 'receipt-outline' }}>
          {(rows) => (
            <ListCard
              data={rows}
              keyOf={(e) => e.id}
              render={(e, divider) => (
                <ListRow
                  divider={divider}
                  icon="receipt-outline"
                  tone="accent"
                  title={e.title}
                  subtitle={`${e.category} · ${formatShort(e.date)}${e.comment ? ` · ${e.comment}` : ''}`}
                  right={
                    <View className="items-end gap-1">
                      <AppText variant="subheading">{formatMoney(e.amount)}</AppText>
                      <View className="items-end"><StatusBadge status={e.status} /></View>
                    </View>
                  }
                />
              )}
            />
          )}
        </QueryView>
      </ProtectedScreen>
      <Sheet visible={open} title="New expense claim" onClose={() => setOpen(false)}>
        <Input label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Client visit cab" />
        <Input label="Amount (₹)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0" />
        <Chips options={CATEGORIES} value={category} onChange={setCategory} />
        <Button title="Submit claim" disabled={!valid} loading={create.isPending} onPress={() => create.mutate({ title: title.trim(), amount: value, category })} />
      </Sheet>
    </>
  );
}
