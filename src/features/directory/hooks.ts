import { useQuery } from '@tanstack/react-query';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import type { User } from '@/core/types';

export type Colleague = Pick<User, 'id' | 'name' | 'email' | 'phone' | 'designation' | 'department' | 'role' | 'active'>;
export const useEmployees = () =>
  useQuery({ queryKey: ['employees'], queryFn: () => http.get<Colleague[]>(ENDPOINTS.employees.list) });
export const matches = (c: Colleague, q: string) =>
  `${c.name} ${c.designation} ${c.department}`.toLowerCase().includes(q.trim().toLowerCase());
