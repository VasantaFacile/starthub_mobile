import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export type Decision = 'approved' | 'rejected';
export interface Approval {
  id: string; kind: 'leave' | 'expense'; employee: string; title: string; from: string; to: string;
  days: number | null; amount: number | null; note: string;
}
export const approvalsApi = {
  list: () => http.get<Approval[]>(ENDPOINTS.approvals.list),
  decide: ({ id, ...body }: { id: string; decision: Decision; comment?: string }) => http.post(ENDPOINTS.approvals.decide(id), body),
  message: getErrorMessage,
};
