import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import type { LeaveBalance, LeaveInput, LeaveRequest } from './types';

export const leaveApi = {
  list: () => http.get<LeaveRequest[]>(ENDPOINTS.leave.list),
  balance: () => http.get<LeaveBalance[]>(ENDPOINTS.leave.balance),
  apply: (body: LeaveInput) => http.post<LeaveRequest>(ENDPOINTS.leave.list, body),
  cancel: (id: string) => http.post<LeaveRequest>(ENDPOINTS.leave.cancel(id)),
};
