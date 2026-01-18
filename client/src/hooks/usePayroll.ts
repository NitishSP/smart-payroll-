import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { payrollApi } from '@/api';
import { toast } from 'sonner';

export const usePayroll = (params?: { page?: number; limit?: number; month?: number; year?: number; status?: string }) => {
  return useQuery({
    queryKey: ['payroll', 'list', params],
    queryFn: () => payrollApi.getAll(params),
  });
};

export const useMyPayslips = (params?: { page?: number; limit?: number; month?: number; year?: number }) => {
  return useQuery({
    queryKey: ['payroll', 'my-payslips', params],
    queryFn: () => payrollApi.getMyPayslips(params),
  });
};

export const usePayrollSummary = (params?: { month?: number; year?: number }) => {
  return useQuery({
    queryKey: ['payroll', 'summary', params],
    queryFn: () => payrollApi.getSummary(params),
  });
};

export const useGeneratePayroll = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { employeeId: string; month: number; year: number }) => 
      payrollApi.generatePayroll(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll'] });
      toast.success('Payroll generated successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to generate payroll');
    },
  });
};

export const useBulkGeneratePayroll = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { month: number; year: number; employeeIds?: string[] }) => 
      payrollApi.bulkGeneratePayroll(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll'] });
      toast.success('Payroll generated for all employees');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to generate payroll');
    },
  });
};

export const useApprovePayroll = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payrollApi.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll'] });
      toast.success('Payroll approved');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to approve payroll');
    },
  });
};

export const useGenerateAndSendPayslip = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => payrollApi.generateAndSendPayslip(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll'] });
      toast.success('Payslip generated and sent successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to send payslip');
    },
  });
};
