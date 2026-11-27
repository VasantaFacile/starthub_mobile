import { useQuery } from '@tanstack/react-query';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export interface PayslipSummary { id: string; month: string; paidOn: string; net: number }
export interface PayLine { label: string; amount: number }
export interface SalaryBreakup { earnings: PayLine[]; deductions: PayLine[]; gross: number; totalDeductions: number; net: number }
export type Payslip = PayslipSummary & SalaryBreakup;

export const usePayslips = () =>
  useQuery({ queryKey: ['payslips'], queryFn: () => http.get<PayslipSummary[]>(ENDPOINTS.payslips.list) });
export const usePayslip = (id: string) =>
  useQuery({ queryKey: ['payslips', id], queryFn: () => http.get<Payslip>(ENDPOINTS.payslips.detail(id)) });
