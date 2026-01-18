import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmployees, useDeleteEmployee } from '@/hooks/useEmployees';
import { DataTable } from '@/components/shared/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/shared/Icons';
import { formatDate, formatCurrency } from '@/utils/helpers';
import type { Employee } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState<string>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useEmployees({ page, limit: 20, search, department });
  const deleteMutation = useDeleteEmployee();

  const employees = Array.isArray(data?.data) ? data.data : [];

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, {
        onSuccess: () => setDeleteId(null),
      });
    }
  };

  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: 'employeeCode',
      header: 'Employee Code',
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue('employeeCode')}</div>
      ),
    },
    {
      id: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
            <Icons.user className="h-4 w-4 text-gray-500" />
          </div>
          <div>
            <div className="font-medium">
              {row.original.personalInfo?.firstName} {row.original.personalInfo?.lastName}
            </div>
            <div className="text-sm text-gray-500">{row.original.contactInfo?.personalEmail}</div>
          </div>
        </div>
      ),
    },
    {
      id: 'department',
      header: 'Department',
      cell: ({ row }) => row.original.employmentDetails?.department,
    },
    {
      id: 'designation',
      header: 'Designation',
      cell: ({ row }) => row.original.employmentDetails?.designation,
    },
    {
      id: 'employmentType',
      header: 'Type',
      cell: ({ row }) => {
        const type = row.original.employmentDetails?.employmentType || '';
        return (
          <Badge variant="outline" className="capitalize">
            {type}
          </Badge>
        );
      },
    },
    {
      id: 'joiningDate',
      header: 'Joining Date',
      cell: ({ row }) => formatDate(row.original.employmentDetails?.joiningDate),
    },
    {
      id: 'salary',
      header: 'Salary',
      cell: ({ row }) => {
        const grossSalary = row.original.salaryDetails?.grossSalary || 0;
        const basic = row.original.salaryDetails?.basic || 0;
        return (
          <div>
            <div className="font-medium">{formatCurrency(grossSalary)}</div>
            <div className="text-sm text-gray-500">Basic: {formatCurrency(basic)}</div>
          </div>
        );
      },
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const isActive = row.original.status === 'active';
        return (
          <Badge variant={isActive ? 'default' : 'destructive'}>
            {isActive ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/employees/${row.original._id}`)}
          >
            <Icons.eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/employees/${row.original._id}/edit`)}
          >
            <Icons.edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteId(row.original._id)}
            className="text-red-600 hover:text-red-700"
          >
            <Icons.trash className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Employees</h1>
          <p className="text-gray-500 mt-1">Manage employee records and information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/employees/bulk-upload')}>
            <Icons.upload className="mr-2 h-4 w-4" />
            Bulk Upload
          </Button>
          <Button onClick={() => navigate('/employees/new')}>
            <Icons.userPlus className="mr-2 h-4 w-4" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by name, email, or employee code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-md"
          />
        </div>
        <Select value={department} onValueChange={setDepartment}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Departments" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            <SelectItem value="Engineering">Engineering</SelectItem>
            <SelectItem value="Sales">Sales</SelectItem>
            <SelectItem value="Marketing">Marketing</SelectItem>
            <SelectItem value="HR">HR</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={employees}
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Employee</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this employee? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Icons.loader className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

