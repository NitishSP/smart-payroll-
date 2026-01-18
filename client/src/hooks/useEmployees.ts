import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '@/api';
import { queryKeys } from '@/lib/react-query';
import { toast } from 'sonner';
import type { Employee } from '@/types';

// Get all employees
export const useEmployees = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  department?: string;
  designation?: string;
  employmentType?: string;
  isActive?: boolean;
}) => {
  return useQuery({
    queryKey: queryKeys.employees.list(params),
    queryFn: () => employeeApi.getAll(params),
  });
};

// Get employee by ID
export const useEmployee = (id: string) => {
  return useQuery({
    queryKey: queryKeys.employees.detail(id),
    queryFn: () => employeeApi.getById(id),
    enabled: !!id,
  });
};

// Get departments
export const useDepartments = () => {
  return useQuery({
    queryKey: queryKeys.employees.departments,
    queryFn: () => employeeApi.getDepartments(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Get designations
export const useDesignations = () => {
  return useQuery({
    queryKey: queryKeys.employees.designations,
    queryFn: () => employeeApi.getDesignations(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

// Create employee
export const useCreateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Employee>) => employeeApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      toast.success('Employee created successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to create employee');
    },
  });
};

// Update employee
export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Employee> }) =>
      employeeApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.detail(variables.id) });
      toast.success('Employee updated successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to update employee');
    },
  });
};

// Delete employee
export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => employeeApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      toast.success('Employee deleted successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to delete employee');
    },
  });
};

// Bulk upload
export const useBulkUploadEmployees = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Employee>[]) => employeeApi.bulkUpload(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees.all });
      toast.success('Employees uploaded successfully');
    },
    onError: (error: Error) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError.response?.data?.message || 'Failed to upload employees');
    },
  });
};
