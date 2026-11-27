import { useMutation, useQuery } from '@tanstack/react-query';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export interface AppNotification { id: string; title: string; body: string; date: string; read: boolean }
export const useNotifications = () =>
  useQuery({ queryKey: ['notifications'], queryFn: () => http.get<AppNotification[]>(ENDPOINTS.notifications.list), refetchInterval: 60_000 });
export const useReadAll = () => useMutation({ mutationFn: () => http.post(ENDPOINTS.notifications.readAll) });
