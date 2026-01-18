import axiosInstance from './axios';
import type { PayrollRecord, ApiResponse } from '@/types';

// Custom type for payroll response (backend returns data.payrolls instead of data)
interface PayrollResponse {
  status: string;
  results: number;
  data: {
    payrolls: PayrollRecord[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export const payrollApi = {
  // Get all payroll records
  getAll: async (params?: {
    page?: number;
    limit?: number;
    employeeId?: string;
    month?: number;
    year?: number;
    status?: string;
  }): Promise<PayrollResponse> => {
    const response = await axiosInstance.get<PayrollResponse>('/payroll', { params });
    return response.data;
  },

  // Get my payslips (for employees)
  getMyPayslips: async (params?: {
    page?: number;
    limit?: number;
    month?: number;
    year?: number;
  }): Promise<PayrollResponse> => {
    const response = await axiosInstance.get<PayrollResponse>('/payroll/my-payslips', { params });
    return response.data;
  },

  // Get payroll summary
  getSummary: async (params?: {
    month?: number;
    year?: number;
  }): Promise<ApiResponse> => {
    const response = await axiosInstance.get<ApiResponse>('/payroll/summary', { params });
    return response.data;
  },

  // Generate single payroll
  generatePayroll: async (data: { 
    employeeId: string; 
    month: number; 
    year: number; 
  }): Promise<ApiResponse<PayrollRecord>> => {
    const response = await axiosInstance.post<ApiResponse<PayrollRecord>>('/payroll/generate', data);
    return response.data;
  },

  // Bulk generate payroll
  bulkGeneratePayroll: async (data: { 
    month: number; 
    year: number; 
    employeeIds?: string[]; 
  }): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>('/payroll/bulk-generate', data);
    return response.data;
  },

  // Approve payroll
  approve: async (id: string): Promise<ApiResponse<PayrollRecord>> => {
    const response = await axiosInstance.put<ApiResponse<PayrollRecord>>(`/payroll/${id}/approve`);
    return response.data;
  },

  // Generate and send payslip
  generateAndSendPayslip: async (id: string): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>(`/payroll/${id}/generate-payslip`);
    return response.data;
  },

  // Download payslip
  downloadPayslip: async (id: string): Promise<Blob> => {
    const response = await axiosInstance.get(`/payroll/${id}/download-payslip`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
