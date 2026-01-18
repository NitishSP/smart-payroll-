import { useState } from 'react';
import { usePfEsicContributions, useGenerateEcr, useMarkChallanPaid } from '@/hooks/usePfEsic';
import { pfEsicApi } from '@/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/shared/DataTable';
import { Download, FileText, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import type { PfEsicRecord } from '@/types';

export default function PfEsicPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedType, setSelectedType] = useState<'PF' | 'ESIC' | 'BOTH'>('BOTH');
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [challanDialogOpen, setChallanDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PfEsicRecord | null>(null);
  const [challanNumber, setChallanNumber] = useState('');
  const [challanAmount, setChallanAmount] = useState('');
  const [challanPaidDate, setChallanPaidDate] = useState('');

  const { data: pfEsicData } = usePfEsicContributions({ month: selectedMonth, year: selectedYear });
  const generateEcr = useGenerateEcr();
  const markChallanPaid = useMarkChallanPaid();

  const records = Array.isArray(pfEsicData?.data?.records) 
    ? pfEsicData.data.records 
    : [];

  const stats = {
    totalPf: records.reduce((sum: number, r: PfEsicRecord) => sum + (r.summary?.totalPfAmount || 0), 0),
    totalEsic: records.reduce((sum: number, r: PfEsicRecord) => sum + (r.summary?.totalEsicAmount || 0), 0),
    pending: records.filter((r: PfEsicRecord) => !r.challanPaid).length,
    paid: records.filter((r: PfEsicRecord) => r.challanPaid).length,
  };

  const handleGenerateEcr = () => {
    generateEcr.mutate(
      { month: selectedMonth, year: selectedYear, type: selectedType },
      { onSuccess: () => setGenerateDialogOpen(false) }
    );
  };

  const handleMarkChallanPaid = () => {
    if (selectedRecord && challanNumber && challanAmount && challanPaidDate) {
      markChallanPaid.mutate(
        { 
          id: selectedRecord._id, 
          challanNumber, 
          challanAmount: parseFloat(challanAmount), 
          challanPaidDate: new Date(challanPaidDate) 
        },
        { onSuccess: () => { setChallanDialogOpen(false); setSelectedRecord(null); } }
      );
    }
  };

  const handleDownloadEcr = async (id: string) => {
    try {
      const blob = await pfEsicApi.downloadEcrFile(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ecr-${id}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('ECR file downloaded successfully');
    } catch {
      toast.error('Failed to download ECR file');
    }
  };

  const columns = [
    { 
      accessorKey: 'month', 
      header: 'Period',
      cell: ({ row }: { row: { original: PfEsicRecord } }) => 
        new Date(row.original.year, row.original.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })
    },
    { 
      accessorKey: 'type', 
      header: 'Type', 
      cell: ({ row }: { row: { original: PfEsicRecord } }) => (
        <Badge variant="outline">{row.original.type}</Badge>
      )
    },
    { 
      accessorKey: 'summary.totalPfEmployeeContribution', 
      header: 'PF Employee', 
      cell: ({ row }: { row: { original: PfEsicRecord } }) => 
        `₹${row.original.summary?.totalPfEmployeeContribution?.toLocaleString() || 0}` 
    },
    { 
      accessorKey: 'summary.totalPfEmployerContribution', 
      header: 'PF Employer', 
      cell: ({ row }: { row: { original: PfEsicRecord } }) => 
        `₹${row.original.summary?.totalPfEmployerContribution?.toLocaleString() || 0}` 
    },
    { 
      accessorKey: 'summary.totalEsicEmployeeContribution', 
      header: 'ESIC Employee', 
      cell: ({ row }: { row: { original: PfEsicRecord } }) => 
        `₹${row.original.summary?.totalEsicEmployeeContribution?.toLocaleString() || 0}` 
    },
    { 
      accessorKey: 'summary.totalEsicEmployerContribution', 
      header: 'ESIC Employer', 
      cell: ({ row }: { row: { original: PfEsicRecord } }) => 
        `₹${row.original.summary?.totalEsicEmployerContribution?.toLocaleString() || 0}` 
    },
    { 
      accessorKey: 'status', 
      header: 'Status',
      cell: ({ row }: { row: { original: PfEsicRecord } }) => {
        const status = row.original.status;
        const colors: Record<string, string> = {
          draft: 'bg-gray-100 text-gray-800',
          generated: 'bg-blue-100 text-blue-800',
          uploaded: 'bg-yellow-100 text-yellow-800',
          paid: 'bg-green-100 text-green-800',
        };
        return <Badge className={colors[status]}>{status}</Badge>;
      }
    },
    { 
      accessorKey: 'challanPaid', 
      header: 'Status',
      cell: ({ row }: { row: { original: PfEsicRecord } }) => {
        const paid = row.original.challanPaid;
        return (
          <Badge className={paid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
            {paid ? 'paid' : 'pending'}
          </Badge>
        );
      }
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }: { row: { original: PfEsicRecord } }) => {
        const record = row.original;
        return (
          <div className="flex gap-2">
            {!record.challanPaid && (
              <Button 
                size="sm" 
                onClick={() => { setSelectedRecord(record); setChallanDialogOpen(true); }}
              >
                Mark Paid
              </Button>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleDownloadEcr(record._id)}
              title="Download ECR File"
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
          <h2 className="text-3xl font-bold tracking-tight">PF/ESIC Management</h2>
          <p className="text-muted-foreground">Manage PF and ESIC contributions and compliance</p>
        </div>
        <Button onClick={() => setGenerateDialogOpen(true)}>
          <FileText className="mr-2 h-4 w-4" />
          Generate ECR
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PF</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalPf.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total ESIC</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalEsic.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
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
          <DataTable columns={columns} data={records} />
        </CardContent>
      </Card>

      <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate ECR</DialogTitle>
            <DialogDescription>
              Generate ECR file for {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Type</Label>
              <Select value={selectedType} onValueChange={(v) => setSelectedType(v as 'PF' | 'ESIC' | 'BOTH')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PF">PF Only</SelectItem>
                  <SelectItem value="ESIC">ESIC Only</SelectItem>
                  <SelectItem value="BOTH">Both PF & ESIC</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGenerateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleGenerateEcr} disabled={generateEcr.isPending}>
              {generateEcr.isPending ? 'Generating...' : 'Generate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={challanDialogOpen} onOpenChange={setChallanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Challan as Paid</DialogTitle>
            <DialogDescription>
              Enter challan payment details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Challan Number</Label>
              <Input value={challanNumber} onChange={(e) => setChallanNumber(e.target.value)} />
            </div>
            <div>
              <Label>Challan Amount</Label>
              <Input type="number" value={challanAmount} onChange={(e) => setChallanAmount(e.target.value)} />
            </div>
            <div>
              <Label>Payment Date</Label>
              <Input type="date" value={challanPaidDate} onChange={(e) => setChallanPaidDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setChallanDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleMarkChallanPaid} 
              disabled={!challanNumber || !challanAmount || !challanPaidDate || markChallanPaid.isPending}
            >
              {markChallanPaid.isPending ? 'Saving...' : 'Mark as Paid'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
