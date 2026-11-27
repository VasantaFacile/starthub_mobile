import { MutationCache, QueryClient } from '@tanstack/react-query';

export const queryClient: QueryClient = new QueryClient({
  // Any successful change may affect dashboard counters, so refresh active data.
  mutationCache: new MutationCache({ onSuccess: (): Promise<void> => queryClient.invalidateQueries() }),
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});
