import { View } from 'react-native';
import type { RequestStatus } from '@/core/types';
import { capitalize } from '@/core/utils/format';
import { AppText } from './Text';

const tones = {
  primary: ['bg-primary-soft', 'text-primary-dark'],
  danger: ['bg-danger-soft', 'text-danger-dark'],
  warning: ['bg-warning-soft', 'text-warning-dark'],
  info: ['bg-info-soft', 'text-info-dark'],
  accent: ['bg-accent-soft', 'text-accent-dark'],
  neutral: ['bg-muted', 'text-ink-soft'],
} as const;

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: keyof typeof tones }) {
  const [box, text] = tones[tone];
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${box}`}>
      <AppText className={`text-xs font-semibold ${text}`}>{label}</AppText>
    </View>
  );
}

const statusTone = { pending: 'warning', approved: 'primary', rejected: 'danger', cancelled: 'neutral' } as const;
export const StatusBadge = ({ status }: { status: RequestStatus }) => <Badge label={capitalize(status)} tone={statusTone[status]} />;
