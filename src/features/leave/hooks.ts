import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from '@/components/ui';
import { getErrorMessage } from '@/core/api/client';
import { leaveApi } from './api';

export const useLeaves = () => useQuery({ queryKey: ['leaves'], queryFn: leaveApi.list });
export const useLeaveBalance = () => useQuery({ queryKey: ['leaves', 'balance'], queryFn: leaveApi.balance });
export const useApplyLeave = () =>
  useMutation({ mutationFn: leaveApi.apply, onError: (e) => toast.error(getErrorMessage(e)) });
export const useCancelLeave = () =>
  useMutation({
    mutationFn: leaveApi.cancel,
    onSuccess: () => toast.success('Leave cancelled'),
    onError: (e) => toast.error(getErrorMessage(e)),
  });
