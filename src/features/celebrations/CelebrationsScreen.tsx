import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { QueryView } from '@/components/ui';
import { CelebrationList } from './CelebrationList';
import { useCelebrations } from './hooks';

export function CelebrationsScreen() {
  const query = useCelebrations();
  return (
    <ProtectedScreen title="Celebrations" subtitle="Next 30 days" back>
      <QueryView query={query} empty={{ title: 'No celebrations soon', icon: 'balloon-outline' }}>
        {(data) => <CelebrationList items={data} />}
      </QueryView>
    </ProtectedScreen>
  );
}
