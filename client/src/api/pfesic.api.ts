import axiosInstance from './axios';
import type { PfEsicRecord, ApiResponse } from '@/types';

// Custom type for PF/ESIC response (backend returns data.records instead of data)
interface PfEsicResponse {
  status: string;
  results: number;
  data: {
    records: PfEsicRecord[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export const pfEsicApi = {
  // Get all PF/ESIC records
  getAll: async (params?: {
    page?: number;
    limit?: number;
    month?: number;
    year?: number;
  }): Promise<PfEsicResponse> => {
    const response = await axiosInstance.get<PfEsicResponse>('/pf-esic', { params });
    return response.data;
  },

  // Get record by ID
  getById: async (id: string): Promise<ApiResponse<PfEsicRecord>> => {
    const response = await axiosInstance.get<ApiResponse<PfEsicRecord>>(`/pf-esic/${id}`);
    return response.data;
  },

  // Get record by month/year
  getByMonthYear: async (month: number, year: number): Promise<ApiResponse<PfEsicRecord>> => {
    const response = await axiosInstance.get<ApiResponse<PfEsicRecord>>('/pf-esic/month', {
      params: { month, year },
    });
    return response.data;
  },

  // Generate ECR
  generateEcr: async (month: number, year: number, type: 'PF' | 'ESIC' | 'BOTH' = 'BOTH'): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>('/pf-esic/generate', { month, year, type });
    return response.data;
  },

  // Download ECR file
  downloadEcr: async (month: number, year: number): Promise<Blob> => {
    const response = await axiosInstance.get('/pf-esic/download-ecr', {
      params: { month, year },
      responseType: 'blob',
    });
    return response.data;
  },

  // Mark challan as paid
  markChallanPaid: async (id: string, data: {
    challanNumber: string;
    challanAmount: number;
    challanPaidDate: Date;
  }): Promise<ApiResponse<PfEsicRecord>> => {
    const response = await axiosInstance.put<ApiResponse<PfEsicRecord>>(`/pf-esic/${id}/challan-paid`, data);
    return response.data;
  },

  // Get pending challans
  getPendingChallans: async (): Promise<ApiResponse<PfEsicRecord[]>> => {
    const response = await axiosInstance.get<ApiResponse<PfEsicRecord[]>>('/pf-esic/pending-challans');
    return response.data;
  },

  // Download ECR file
  downloadEcrFile: async (id: string): Promise<Blob> => {
    const response = await axiosInstance.post(`/pf-esic/${id}/generate-ecr`, {}, {
      responseType: 'blob',
    });
    return response.data;
  },
};
