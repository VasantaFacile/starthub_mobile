import type { RequestStatus } from '@/core/types';

export type LeaveType = 'casual' | 'sick' | 'earned';
export interface LeaveBalance { type: LeaveType; total: number; used: number; pending: number; available: number }
export interface LeaveInput { type: LeaveType; from: string; to: string; halfDay: boolean; reason: string }
export interface LeaveRequest extends LeaveInput {
  id: string;
  days: number;
  status: RequestStatus;
  appliedOn: string;
  comment?: string;
}
