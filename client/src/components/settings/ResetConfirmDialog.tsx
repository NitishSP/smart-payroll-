import { useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResetConfirmDialog({ open, onOpenChange }: Props) {
  const { resetToDefault, isResetting } = useSettings();
  const [reason, setReason] = useState('');

  const handleReset = () => {
    resetToDefault({ reason: reason || 'Reset to default settings' });
    onOpenChange(false);
    setReason('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset Settings to Default</DialogTitle>
          <DialogDescription>
            This action will reset all settings to their default values. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Warning:</strong> This will affect all future payroll calculations. Please ensure
            you understand the implications before proceeding.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="reset-reason">Reason for Reset (Optional)</Label>
          <Textarea
            id="reset-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="E.g., Reverting to standard configuration"
            rows={3}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleReset} disabled={isResetting}>
            {isResetting ? 'Resetting...' : 'Reset to Default'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
