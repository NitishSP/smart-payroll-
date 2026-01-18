import { useState } from 'react';
import { usePayroll, useBulkGeneratePayroll, useApprovePayroll, useGenerateAndSendPayslip } from '@/hooks/usePayroll';
import { payrollApi } from '@/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/shared/DataTable';
import { Download, DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { PayrollRecord, Employee } from '@/types';

export default function PayrollPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);

  const { data: payrollData } = usePayroll({ month: selectedMonth, year: selectedYear });
  const bulkGeneratePayroll = useBulkGeneratePayroll();
  const approvePayroll = useApprovePayroll();
  const generateAndSendPayslip = useGenerateAndSendPayslip();

  const payrollRecords = Array.isArray(payrollData?.data?.payrolls) 
    ? payrollData.data.payrolls 
    : [];

  const stats = {
    totalPayroll: payrollRecords.reduce((sum, r) => sum + (r.netPay || 0), 0),
    draft: payrollRecords.filter(r => r.status === 'draft').length,
    approved: payrollRecords.filter(r => r.status === 'approved').length,
    paid: payrollRecords.filter(r => r.status === 'paid').length,
  };

  const handleGeneratePayroll = () => {
    bulkGeneratePayroll.mutate(
      { month: selectedMonth, year: selectedYear },
      { onSuccess: () => setGenerateDialogOpen(false) }
    );
  };

  const handleApprove = (id: string) => {
    approvePayroll.mutate(id);
  };

  const handleSendPayslip = (id: string) => {
    generateAndSendPayslip.mutate(id);
  };

  const handleDownloadPayslip = async (id: string) => {
    try {
      const blob = await payrollApi.downloadPayslip(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payslip-${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Payslip downloaded successfully');
    } catch {
      toast.error('Failed to download payslip');
    }
  };

  const getEmployee = (emp: string | Employee): Employee | null => {
    return typeof emp === 'string' ? null : emp;
  };

  const columns = [
    { 
      id: 'employeeCode',
      accessorKey: 'employeeId', 
      header: 'Employee ID',
      cell: ({ row }: { row: { original: PayrollRecord } }) => {
        const emp = getEmployee(row.original.employeeId);
        return emp?.employeeCode || '-';
      }
    },
    { 
      id: 'employeeName',
      accessorKey: 'employeeId', 
      header: 'Employee Name',
      cell: ({ row }: { row: { original: PayrollRecord } }) => {
        const emp = getEmployee(row.original.employeeId);
        console.log('====================================');
        console.log("Payroll emp", emp);
        console.log('====================================');
        return emp ? `${emp.fullName}` : '-';
      }
    },
    { 
      accessorKey: 'earnings.basic', 
      header: 'Basic', 
      cell: ({ row }: { row: { original: PayrollRecord } }) => `₹${row.original.earnings?.basic?.toLocaleString() || 0}` 
    },
    { 
      accessorKey: 'netPay', 
      header: 'Net Pay', 
      cell: ({ row }: { row: { original: PayrollRecord } }) => `₹${row.original.netPay?.toLocaleString()}` 
    },
    { 
      accessorKey: 'status', 
      header: 'Status',
      cell: ({ row }: { row: { original: PayrollRecord } }) => {
        const status = row.original.status;
        const colors: Record<string, string> = {
          draft: 'bg-gray-100 text-gray-800',
          processed: 'bg-yellow-100 text-yellow-800',
          approved: 'bg-blue-100 text-blue-800',
          paid: 'bg-green-100 text-green-800',
        };
        return <Badge className={colors[status || 'draft']}>{status}</Badge>;
      }
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }: { row: { original: PayrollRecord } }) => {
        const record = row.original;
        return (
          <div className="flex gap-2">
            {record.status === 'draft' && (
              <Button size="sm" onClick={() => handleApprove(record._id!)}>Approve</Button>
            )}
            {(record.status === 'approved' || record.status === 'paid') && (
              <Button size="sm" onClick={() => handleSendPayslip(record._id!)}>
                Send Payslip
              </Button>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleDownloadPayslip(record._id!)}
              title="Download Payslip"
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Payroll</h2>
          <p className="text-muted-foreground">Process and manage employee payroll</p>
        </div>
        <Button onClick={() => setGenerateDialogOpen(true)}>Generate Payroll</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payroll</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalPayroll.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.draft}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.paid}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(Number(v))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(Number(v))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 5 }, (_, i) => (
                  <SelectItem key={currentDate.getFullYear() - i} value={(currentDate.getFullYear() - i).toString()}>
                    {currentDate.getFullYear() - i}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={payrollRecords} />
        </CardContent>
      </Card>

      <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Payroll</DialogTitle>
            <DialogDescription>
              Generate payroll for all employees for {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGenerateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleGeneratePayroll} disabled={bulkGeneratePayroll.isPending}>
              {bulkGeneratePayroll.isPending ? 'Generating...' : 'Generate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
