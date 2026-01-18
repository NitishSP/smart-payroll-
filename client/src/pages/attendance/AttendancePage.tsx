import { useState } from 'react';
import { useAttendance, useCheckIn, useCheckOut, useDeleteAttendance } from '@/hooks/useAttendance';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Icons } from '@/components/shared/Icons';
import { formatDate } from '@/utils/helpers';
import type { Attendance } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';

export default function AttendancePage() {
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useAttendance({ page: 1, limit: 50 });
  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();
  const deleteMutation = useDeleteAttendance();
  console.log("Data",data);
  
  // Handle API response structure: data.data.attendance
  const attendanceRecords = data?.data?.attendance || [];

  const handleCheckIn = () => {
    checkInMutation.mutate({ employeeId: 'current-employee-id' });
  };

  const handleCheckOut = () => {
    checkOutMutation.mutate({ employeeId: 'current-employee-id' });
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
    }
  };

  const columns: ColumnDef<Attendance>[] = [
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => formatDate(row.getValue('date')),
    },
    {
      id: 'employee',
      header: 'Employee',
      cell: ({ row }) => {
        const employee = row.original.employeeId;
        if (typeof employee === 'string') return employee;
        return `${employee.fullName}`;
      },
    },
    {
      id: 'checkIn',
      header: 'Check In',
      cell: ({ row }) => {
        const clockIn = row.original.clockIn;
        console.log("Check In ",row.original);
        
        return clockIn?.time ? new Date(clockIn.time).toLocaleTimeString() : '-';
      },
    },
    {
      id: 'checkOut',
      header: 'Check Out',
      cell: ({ row }) => {
        const clockOut = row.original.clockOut;
        return clockOut?.time ? new Date(clockOut.time).toLocaleTimeString() : '-';
      },
    },
    {
      accessorKey: 'workingHours',
      header: 'Hours',
      cell: ({ row }) => {
        const hours = row.getValue('workingHours') as number || 0;
        return `${hours.toFixed(1)} hrs`;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
          present: 'default',
          absent: 'destructive',
          half_day: 'secondary',
          leave: 'outline',
        };
        return (
          <Badge variant={variants[status] || 'default'} className="capitalize">
            {status.replace('_', ' ')}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <Button variant="ghost" size="sm" onClick={() => setDeleteId(row.original._id)} className="text-red-600">
          <Icons.trash className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Attendance</h2>
          <p className="text-muted-foreground">Track and manage employee attendance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleCheckIn} disabled={checkInMutation.isPending}>
            {checkInMutation.isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
            <Icons.checkCircle className="mr-2 h-4 w-4" />
            Check In
          </Button>
          <Button variant="outline" onClick={handleCheckOut} disabled={checkOutMutation.isPending}>
            {checkOutMutation.isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
            <Icons.xCircle className="mr-2 h-4 w-4" />
            Check Out
          </Button>
          <Button><Icons.plus className="mr-2 h-4 w-4" />Manual Entry</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <Icons.checkCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{attendanceRecords.filter((a: Attendance) => a.status === 'present').length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
            <Icons.xCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{attendanceRecords.filter((a: Attendance) => a.status === 'absent').length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On Leave</CardTitle>
            <Icons.calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{attendanceRecords.filter((a: Attendance) => a.status === 'leave').length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Hours</CardTitle>
            <Icons.clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">8.5</div></CardContent>
        </Card>
      </div>

      <div className="flex-1">
        <Input placeholder="Search by employee name..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" />
      </div>
      <DataTable columns={columns} data={attendanceRecords} isLoading={isLoading} />

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Attendance Record</DialogTitle>
            <DialogDescription>Are you sure you want to delete this attendance record?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
