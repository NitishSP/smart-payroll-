import { useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, History, RotateCcw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  PfEsicSettingsForm,
  SalaryComponentSettingsForm,
  TaxSettingsForm,
  AttendanceSettingsForm,
  LeaveSettingsForm,
  PayrollSettingsForm,
  BonusSettingsForm,
  NotificationSettingsForm,
  ComplianceSettingsForm,
} from '@/components/settings';
import { ChangeHistoryDialog } from '@/components/settings/ChangeHistoryDialog';
import { ResetConfirmDialog } from '@/components/settings/ResetConfirmDialog';

export default function SettingsPage() {
  const { settings, isLoading, error, refetch } = useSettings();
  const [showHistory, setShowHistory] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('pf-esic');

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load settings. Please try again.
          <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-4">
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!settings) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>No settings found.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Company Settings</h1>
          <p className="text-muted-foreground">
            Configure payroll, attendance, leave, and other system settings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowHistory(true)}>
            <History className="mr-2 h-4 w-4" />
            Change History
          </Button>
          <Button variant="outline" onClick={() => setShowResetDialog(true)}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset to Default
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>System Configuration</CardTitle>
          <CardDescription>
            Manage all system settings in one place. Changes will apply to future payroll calculations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 lg:grid-cols-9">
              <TabsTrigger value="pf-esic">PF/ESIC</TabsTrigger>
              <TabsTrigger value="salary">Salary</TabsTrigger>
              <TabsTrigger value="tax">Tax</TabsTrigger>
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="leave">Leave</TabsTrigger>
              <TabsTrigger value="payroll">Payroll</TabsTrigger>
              <TabsTrigger value="bonus">Bonus</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="compliance">Compliance</TabsTrigger>
            </TabsList>

            <TabsContent value="pf-esic" className="space-y-4">
              <PfEsicSettingsForm settings={settings.pfEsicSettings} />
            </TabsContent>

            <TabsContent value="salary" className="space-y-4">
              <SalaryComponentSettingsForm settings={settings.salaryComponentSettings} />
            </TabsContent>

            <TabsContent value="tax" className="space-y-4">
              <TaxSettingsForm settings={settings.taxSettings} />
            </TabsContent>

            <TabsContent value="attendance" className="space-y-4">
              <AttendanceSettingsForm settings={settings.attendanceSettings} />
            </TabsContent>

            <TabsContent value="leave" className="space-y-4">
              <LeaveSettingsForm settings={settings.leaveSettings} />
            </TabsContent>

            <TabsContent value="payroll" className="space-y-4">
              <PayrollSettingsForm settings={settings.payrollSettings} />
            </TabsContent>

            <TabsContent value="bonus" className="space-y-4">
              <BonusSettingsForm settings={settings.bonusSettings} />
            </TabsContent>

            <TabsContent value="notifications" className="space-y-4">
              <NotificationSettingsForm settings={settings.notificationSettings} />
            </TabsContent>

            <TabsContent value="compliance" className="space-y-4">
              <ComplianceSettingsForm settings={settings.complianceSettings} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <ChangeHistoryDialog open={showHistory} onOpenChange={setShowHistory} />
      <ResetConfirmDialog open={showResetDialog} onOpenChange={setShowResetDialog} />
    </div>
  );
}
