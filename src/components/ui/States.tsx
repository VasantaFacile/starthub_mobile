import { UseQueryResult } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { getErrorMessage } from '@/core/api/client';
import { colors } from '@/core/theme/colors';
import { Button } from './Button';
import { IconBubble, IconName } from './Icon';
import { AppText } from './Text';

export function EmptyState({ icon = 'file-tray-outline', title, message }: { icon?: IconName; title: string; message?: string }) {
  return (
    <View className="items-center rounded-2xl border border-line bg-surface px-6 py-10">
      <IconBubble name={icon} size={56} />
      <AppText variant="subheading" className="mt-3 text-center">{title}</AppText>
      {!!message && <AppText variant="muted" className="mt-1 text-center">{message}</AppText>}
    </View>
  );
}

/** One consistent loading / error / empty treatment for every server query. */
export function QueryView<T>({ query, children, empty }: { query: UseQueryResult<T>; children: (data: T) => ReactNode; empty?: { title: string; icon?: IconName; message?: string } }) {
  if (query.data !== undefined) {
    if (empty && Array.isArray(query.data) && query.data.length === 0) return <EmptyState {...empty} />;
    return <>{children(query.data)}</>;
  }
  if (query.isError) {
    return (
      <View className="items-center py-10">
        <AppText variant="muted" className="mb-3 text-center">{getErrorMessage(query.error)}</AppText>
        <Button title="Try again" variant="outline" onPress={() => query.refetch()} />
      </View>
    );
  }
  return <View className="py-10"><ActivityIndicator size="large" color={colors.primary.DEFAULT} /></View>;
}
