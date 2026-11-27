import { Text, TextProps } from 'react-native';
import { twMerge } from 'tailwind-merge';

const variants = {
  title: 'text-2xl font-bold text-ink',
  heading: 'text-lg font-bold text-ink',
  subheading: 'text-base font-semibold text-ink',
  body: 'text-sm text-ink',
  muted: 'text-sm text-ink-soft',
  caption: 'text-xs text-ink-soft',
} as const;

/** twMerge lets a caller's size or colour reliably override the variant's. */
export function AppText({ variant = 'body', className = '', ...props }: TextProps & { variant?: keyof typeof variants }) {
  return <Text className={twMerge(variants[variant], className)} {...props} />;
}
