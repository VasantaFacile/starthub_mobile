import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from '@/components/ui';
import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export interface Celebration {
  id: string; userId: string; name: string; kind: 'birthday' | 'anniversary'; date: string; years: number; isMe: boolean; wished: boolean;
}
export const useCelebrations = () =>
  useQuery({ queryKey: ['celebrations'], queryFn: () => http.get<Celebration[]>(ENDPOINTS.celebrations.list) });
export const useSendWish = () =>
  useMutation({
    mutationFn: (id: string) => http.post(ENDPOINTS.celebrations.wish(id)),
    onSuccess: () => toast.success('Wishes sent 🎉'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
