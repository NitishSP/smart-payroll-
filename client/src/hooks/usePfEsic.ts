import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pfEsicApi } from '@/api';
import { toast } from 'sonner';

export const usePfEsicContributions = (params?: { page?: number; limit?: number; month?: number; year?: number }) => {
  return useQuery({
    queryKey: ['pf-esic', 'list', params],
    queryFn: () => pfEsicApi.getAll(params),
  });
};

export const usePfEsicRecord = (id: string) => {
  return useQuery({
    queryKey: ['pf-esic', id],
    queryFn: () => pfEsicApi.getById(id),
    enabled: !!id,
  });
};

export const useGenerateEcr = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { month: number; year: number; type?: 'PF' | 'ESIC' | 'BOTH' }) => 
      pfEsicApi.generateEcr(data.month, data.year, data.type || 'BOTH'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pf-esic'] });
      toast.success('ECR generated successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to generate ECR');
    },
  });
};

export const useMarkChallanPaid = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, challanNumber, challanAmount, challanPaidDate }: { 
      id: string; 
      challanNumber: string; 
      challanAmount: number; 
      challanPaidDate: Date; 
    }) => 
      pfEsicApi.markChallanPaid(id, { challanNumber, challanAmount, challanPaidDate }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pf-esic'] });
      toast.success('Challan marked as paid');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to mark challan as paid');
    },
  });
};
