import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from '@/components/ui';
import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export interface Attendance { date: string; checkIn: string; checkOut: string | null; location: string }
export const useToday = () =>
  useQuery({ queryKey: ['attendance', 'today'], queryFn: () => http.get<Attendance | null>(ENDPOINTS.attendance.today) });
export const useHistory = () =>
  useQuery({ queryKey: ['attendance', 'history'], queryFn: () => http.get<Attendance[]>(ENDPOINTS.attendance.history) });
export const usePunch = () =>
  useMutation({
    mutationFn: (location: string) => http.post<Attendance>(ENDPOINTS.attendance.punch, { location }),
    onSuccess: (r) => toast.success(r.checkOut ? 'Checked out. See you!' : 'Checked in'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
