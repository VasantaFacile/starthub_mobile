import { useQuery } from '@tanstack/react-query';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export interface Holiday { id: string; date: string; name: string; type: string }
export const useHolidays = () =>
  useQuery({ queryKey: ['holidays'], queryFn: () => http.get<Holiday[]>(ENDPOINTS.holidays), staleTime: 3_600_000 });
