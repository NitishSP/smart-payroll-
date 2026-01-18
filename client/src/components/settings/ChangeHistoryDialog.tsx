import { useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChangeHistoryDialog({ open, onOpenChange }: Props) {
  const [page] = useState(1);
  const { useChangeHistory } = useSettings();
  const { data, isLoading } = useChangeHistory(page, 10);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Settings Change History</DialogTitle>
          <DialogDescription>
            Complete audit trail of all settings modifications
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[500px] pr-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : data && data.history.length > 0 ? (
            <div className="space-y-4">
              {data.history.map((entry) => (
                <Card key={entry._id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">
                        {entry.modifiedBy?.name || 'Unknown User'}
                      </CardTitle>
                      <Badge variant="outline">
                        {format(new Date(entry.modifiedAt), 'PPpp')}
                      </Badge>
                    </div>
                    <CardDescription>{entry.reason}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Object.entries(entry.changes).map(([key, value]) => (
                        <div key={key} className="grid grid-cols-3 gap-4 text-sm">
                          <div className="font-medium">{key.replace(/([A-Z])/g, ' $1').trim()}:</div>
                          <div className="text-muted-foreground">
                            {String((value as any).old)}
                          </div>
                          <div className="text-primary font-medium">
                            → {String((value as any).new)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center text-muted-foreground">
              No change history found
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
