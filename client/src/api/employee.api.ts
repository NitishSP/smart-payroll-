import axiosInstance from './axios';
import type { Employee, ApiResponse, PaginatedResponse } from '@/types';

// Backend returns nested structure for employees
interface EmployeeListResponse {
  status: 'success';
  results: number;
  data: {
    employees: Employee[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export const employeeApi = {
  // Get all employees with filters
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    designation?: string;
    employmentType?: string;
    isActive?: boolean;
  }): Promise<PaginatedResponse<Employee>> => {
    const response = await axiosInstance.get<EmployeeListResponse>('/employees', { params });
    // Transform the nested response to match PaginatedResponse
    return {
      status: 'success',
      data: response.data.data.employees,
      pagination: {
        currentPage: response.data.data.pagination.page,
        totalPages: response.data.data.pagination.pages,
        totalItems: response.data.data.pagination.total,
        limit: response.data.data.pagination.limit,
      },
    };
  },

  // Get employee by ID
  getById: async (id: string): Promise<ApiResponse<Employee>> => {
    const response = await axiosInstance.get<{ status: string; data: { employee: Employee } }>(`/employees/${id}`);
    return {
      status: 'success',
      data: response.data.data.employee,
    };
  },

  // Get employee by code
  getByCode: async (code: string): Promise<ApiResponse<Employee>> => {
    const response = await axiosInstance.get<{ status: string; data: { employee: Employee } }>(`/employees/code/${code}`);
    return {
      status: 'success',
      data: response.data.data.employee,
    };
  },

  // Create employee
  create: async (data: Partial<Employee>): Promise<ApiResponse<Employee>> => {
    const response = await axiosInstance.post<{ status: string; message: string; data: { employee: Employee } }>('/employees', data);
    return {
      status: 'success',
      data: response.data.data.employee,
    };
  },

  // Update employee
  update: async (id: string, data: Partial<Employee>): Promise<ApiResponse<Employee>> => {
    const response = await axiosInstance.put<{ status: string; message: string; data: { employee: Employee } }>(`/employees/${id}`, data);
    return {
      status: 'success',
      data: response.data.data.employee,
    };
  },

  // Delete employee
  delete: async (id: string): Promise<ApiResponse> => {
    const response = await axiosInstance.delete<ApiResponse>(`/employees/${id}`);
    return response.data;
  },

  // Bulk upload
  bulkUpload: async (data: Partial<Employee>[]): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>('/employees/bulk-upload', { employees: data });
    return response.data;
  },

  // Get departments
  getDepartments: async (): Promise<ApiResponse<string[]>> => {
    const response = await axiosInstance.get<ApiResponse<string[]>>('/employees/departments');
    return response.data;
  },

  // Get designations
  getDesignations: async (): Promise<ApiResponse<string[]>> => {
    const response = await axiosInstance.get<ApiResponse<string[]>>('/employees/designations');
    return response.data;
  },
};
