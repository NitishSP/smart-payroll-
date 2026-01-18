import { useState } from 'react';
import { useTickets, useChangeTicketStatus, useAddTicketComment, useDeleteTicket } from '@/hooks/useTickets';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/shared/DataTable';
import { Plus, AlertCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import type { Ticket, Employee } from '@/types';

export default function TicketsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [comment, setComment] = useState('');

  const { data: ticketsData } = useTickets({ status: statusFilter === 'all' ? undefined : statusFilter });
  const changeStatus = useChangeTicketStatus();
  const addComment = useAddTicketComment();
  const deleteTicket = useDeleteTicket();

  const tickets = Array.isArray(ticketsData?.data) ? ticketsData.data : [];

  const stats = {
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    closed: tickets.filter(t => t.status === 'closed').length,
  };

  const handleStatusChange = (id: string, status: string) => {
    changeStatus.mutate({ id, status });
  };

  const handleAddComment = () => {
    if (selectedTicket && comment.trim()) {
      addComment.mutate(
        { id: selectedTicket._id, comment },
        { onSuccess: () => { setCommentDialogOpen(false); setComment(''); setSelectedTicket(null); } }
      );
    }
  };

  const handleDelete = () => {
    if (selectedTicket) {
      deleteTicket.mutate(selectedTicket._id, {
        onSuccess: () => { setDeleteDialogOpen(false); setSelectedTicket(null); }
      });
    }
  };

  const getEmployee = (emp: string | Employee): Employee | null => {
    return typeof emp === 'string' ? null : emp;
  };

  const columns = [
    { 
      accessorKey: '_id', 
      header: 'Ticket #',
      cell: ({ row }: { row: { original: Ticket } }) => `#${row.original._id.slice(-6)}` 
    },
    { 
      accessorKey: 'employeeId', 
      header: 'Employee',
      cell: ({ row }: { row: { original: Ticket } }) => {
        const emp = getEmployee(row.original.employeeId);
        return emp ? `${emp.firstName} ${emp.lastName}` : '-';
      }
    },
    { accessorKey: 'subject', header: 'Subject' },
    { accessorKey: 'category', header: 'Category' },
    { 
      accessorKey: 'priority', 
      header: 'Priority',
      cell: ({ row }: { row: { original: Ticket } }) => {
        const priority = row.original.priority;
        const colors: Record<string, string> = {
          low: 'bg-blue-100 text-blue-800',
          medium: 'bg-yellow-100 text-yellow-800',
          high: 'bg-orange-100 text-orange-800',
          urgent: 'bg-red-100 text-red-800',
        };
        return <Badge className={colors[priority]}>{priority}</Badge>;
      }
    },
    { 
      accessorKey: 'status', 
      header: 'Status',
      cell: ({ row }: { row: { original: Ticket } }) => {
        const status = row.original.status;
        const colors: Record<string, string> = {
          open: 'bg-gray-100 text-gray-800',
          in_progress: 'bg-blue-100 text-blue-800',
          resolved: 'bg-green-100 text-green-800',
          closed: 'bg-slate-100 text-slate-800',
        };
        return <Badge className={colors[status]}>{status}</Badge>;
      }
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }: { row: { original: Ticket } }) => {
        const ticket = row.original;
        return (
          <div className="flex gap-2">
            {ticket.status === 'open' && (
              <Button 
                size="sm" 
                onClick={() => handleStatusChange(ticket._id, 'in_progress')}
              >
                Start
              </Button>
            )}
            {ticket.status === 'in_progress' && (
              <Button 
                size="sm" 
                onClick={() => handleStatusChange(ticket._id, 'resolved')}
              >
                Resolve
              </Button>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => { setSelectedTicket(ticket); setCommentDialogOpen(true); }}
            >
              Comment
            </Button>
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => { setSelectedTicket(ticket); setDeleteDialogOpen(true); }}
            >
              Delete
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
          <h2 className="text-3xl font-bold tracking-tight">Support Tickets</h2>
          <p className="text-muted-foreground">Manage employee support requests</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Ticket
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.open}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgress}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.resolved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Closed</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.closed}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={tickets} />
        </CardContent>
      </Card>

      <Dialog open={commentDialogOpen} onOpenChange={setCommentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Comment</DialogTitle>
            <DialogDescription>
              Add a comment to ticket #{selectedTicket?._id.slice(-6)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Comment</Label>
              <Textarea 
                value={comment} 
                onChange={(e) => setComment(e.target.value)} 
                rows={4}
                placeholder="Enter your comment..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCommentDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddComment} disabled={!comment.trim() || addComment.isPending}>
              {addComment.isPending ? 'Adding...' : 'Add Comment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Ticket</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete ticket #{selectedTicket?._id.slice(-6)}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteTicket.isPending}>
              {deleteTicket.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
