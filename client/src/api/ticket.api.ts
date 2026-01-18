import axiosInstance from './axios';
import type { Ticket, ApiResponse, PaginatedResponse } from '@/types';

export const ticketApi = {
  // Get all tickets
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    priority?: string;
    employeeId?: string;
  }): Promise<PaginatedResponse<Ticket>> => {
    const response = await axiosInstance.get<PaginatedResponse<Ticket>>('/tickets', { params });
    return response.data;
  },

  // Get ticket by ID
  getById: async (id: string): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.get<ApiResponse<Ticket>>(`/tickets/${id}`);
    return response.data;
  },

  // Create ticket
  create: async (data: Partial<Ticket>): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.post<ApiResponse<Ticket>>('/tickets', data);
    return response.data;
  },

  // Update ticket
  update: async (id: string, data: Partial<Ticket>): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.put<ApiResponse<Ticket>>(`/tickets/${id}`, data);
    return response.data;
  },

  // Assign ticket
  assign: async (id: string, userId: string): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.put<ApiResponse<Ticket>>(`/tickets/${id}/assign`, { assignedTo: userId });
    return response.data;
  },

  // Change status
  changeStatus: async (id: string, status: string): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.put<ApiResponse<Ticket>>(`/tickets/${id}/status`, { status });
    return response.data;
  },

  // Resolve ticket
  resolve: async (id: string, resolution: string): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.put<ApiResponse<Ticket>>(`/tickets/${id}/resolve`, { resolution });
    return response.data;
  },

  // Add comment
  addComment: async (id: string, comment: string): Promise<ApiResponse<Ticket>> => {
    const response = await axiosInstance.post<ApiResponse<Ticket>>(`/tickets/${id}/comments`, { comment });
    return response.data;
  },

  // Delete ticket
  delete: async (id: string): Promise<ApiResponse> => {
    const response = await axiosInstance.delete<ApiResponse>(`/tickets/${id}`);
    return response.data;
  },
};
