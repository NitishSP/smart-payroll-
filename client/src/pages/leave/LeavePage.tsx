import { useState } from 'react';
import { useLeaves, useApproveLeave, useRejectLeave, useDeleteLeave } from '@/hooks/useLeave';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Icons } from '@/components/shared/Icons';
import { formatDate } from '@/utils/helpers';
import type { Leave } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';

export default function LeavePage() {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { data, isLoading } = useLeaves({ page: 1, limit: 50 });
  const approveMutation = useApproveLeave();
  const rejectMutation = useRejectLeave();
  const deleteMutation = useDeleteLeave();

  const leaveRecords = Array.isArray(data?.data) ? data.data : [];

  const columns: ColumnDef<Leave>[] = [
    {
      id: 'employee',
      header: 'Employee',
      cell: ({ row }) => {
        const emp = row.original.employeeId;
        return typeof emp === 'string' ? emp : `${emp.firstName} ${emp.lastName}`;
      },
    },
    {
      accessorKey: 'leaveType',
      header: 'Type',
      cell: ({ row }) => <Badge variant="outline" className="capitalize">{row.getValue('leaveType')}</Badge>,
    },
    {
      accessorKey: 'startDate',
      header: 'Start Date',
      cell: ({ row }) => formatDate(row.getValue('startDate')),
    },
    {
      accessorKey: 'endDate',
      header: 'End Date',
      cell: ({ row }) => formatDate(row.getValue('endDate')),
    },
    {
      accessorKey: 'totalDays',
      header: 'Days',
      cell: ({ row }) => `${row.getValue('totalDays')} days`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
          pending: 'secondary',
          approved: 'default',
          rejected: 'destructive',
          cancelled: 'outline',
        };
        return <Badge variant={variants[status] || 'default'} className="capitalize">{status}</Badge>;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <div className="flex gap-2">
            {status === 'pending' && (
              <>
                <Button size="sm" variant="outline" onClick={() => approveMutation.mutate(row.original._id)}>
                  <Icons.checkCircle className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button size="sm" variant="outline" onClick={() => rejectMutation.mutate({ id: row.original._id, reason: 'Rejected' })}>
                  <Icons.xCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" onClick={() => setDeleteId(row.original._id)} className="text-red-600">
              <Icons.trash className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Leave Management</h2>
          <p className="text-muted-foreground">Manage leave requests and approvals</p>
        </div>
        <Button><Icons.plus className="mr-2 h-4 w-4" />Apply Leave</Button>
      </div>

      <DataTable columns={columns} data={leaveRecords} isLoading={isLoading} />

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Leave Request</DialogTitle>
            <DialogDescription>Are you sure you want to delete this leave request?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId, { onSuccess: () => setDeleteId(null) })} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
