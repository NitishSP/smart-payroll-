import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi, type CompanySettings, type UpdateSettingsPayload } from '@/api/settings.api';
import { toast } from 'sonner';

export const useSettings = () => {
  const queryClient = useQueryClient();

  // Get settings
  const {
    data: settingsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const response = await settingsApi.getSettings();
      return response.data.data.settings;
    },
  });

  // Update PF/ESIC settings
  const updatePfEsicMutation = useMutation({
    mutationFn: settingsApi.updatePfEsicSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'PF/ESIC settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update PF/ESIC settings');
    },
  });

  // Update salary component settings
  const updateSalaryComponentMutation = useMutation({
    mutationFn: settingsApi.updateSalaryComponentSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Salary component settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update salary component settings');
    },
  });

  // Update tax settings
  const updateTaxMutation = useMutation({
    mutationFn: settingsApi.updateTaxSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Tax settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update tax settings');
    },
  });

  // Update attendance settings
  const updateAttendanceMutation = useMutation({
    mutationFn: settingsApi.updateAttendanceSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Attendance settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update attendance settings');
    },
  });

  // Update leave settings
  const updateLeaveMutation = useMutation({
    mutationFn: settingsApi.updateLeaveSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Leave settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update leave settings');
    },
  });

  // Update payroll settings
  const updatePayrollMutation = useMutation({
    mutationFn: settingsApi.updatePayrollSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Payroll settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update payroll settings');
    },
  });

  // Update bonus settings
  const updateBonusMutation = useMutation({
    mutationFn: settingsApi.updateBonusSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Bonus settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update bonus settings');
    },
  });

  // Update notification settings
  const updateNotificationMutation = useMutation({
    mutationFn: settingsApi.updateNotificationSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Notification settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update notification settings');
    },
  });

  // Update compliance settings
  const updateComplianceMutation = useMutation({
    mutationFn: settingsApi.updateComplianceSettings,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Compliance settings updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update compliance settings');
    },
  });

  // Reset to default
  const resetToDefaultMutation = useMutation({
    mutationFn: settingsApi.resetToDefault,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success(response.data.message || 'Settings reset to default successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reset settings');
    },
  });

  // Get change history
  const useChangeHistory = (page: number = 1, limit: number = 20) => {
    return useQuery({
      queryKey: ['settings-history', page, limit],
      queryFn: async () => {
        const response = await settingsApi.getChangeHistory({ page, limit });
        return response.data.data;
      },
    });
  };

  return {
    settings: settingsData,
    isLoading,
    error,
    refetch,
    updatePfEsic: updatePfEsicMutation.mutate,
    updateSalaryComponent: updateSalaryComponentMutation.mutate,
    updateTax: updateTaxMutation.mutate,
    updateAttendance: updateAttendanceMutation.mutate,
    updateLeave: updateLeaveMutation.mutate,
    updatePayroll: updatePayrollMutation.mutate,
    updateBonus: updateBonusMutation.mutate,
    updateNotification: updateNotificationMutation.mutate,
    updateCompliance: updateComplianceMutation.mutate,
    resetToDefault: resetToDefaultMutation.mutate,
    isUpdating:
      updatePfEsicMutation.isPending ||
      updateSalaryComponentMutation.isPending ||
      updateTaxMutation.isPending ||
      updateAttendanceMutation.isPending ||
      updateLeaveMutation.isPending ||
      updatePayrollMutation.isPending ||
      updateBonusMutation.isPending ||
      updateNotificationMutation.isPending ||
      updateComplianceMutation.isPending,
    isResetting: resetToDefaultMutation.isPending,
    useChangeHistory,
  };
};
