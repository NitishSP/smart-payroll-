import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSettings } from '@/hooks/useSettings';
import type { PfEsicSettings } from '@/api/settings.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Save } from 'lucide-react';

const schema = z.object({
  pfEmployeeRate: z.number().min(0).max(1),
  pfEmployerRate: z.number().min(0).max(1),
  pfWageCeiling: z.number().min(0),
  esicEmployeeRate: z.number().min(0).max(1),
  esicEmployerRate: z.number().min(0).max(1),
  esicWageCeiling: z.number().min(0),
  pfApplicableFromDay1: z.boolean(),
  esicApplicableFromDay1: z.boolean(),
  reason: z.string().min(1, 'Please provide a reason for this change'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  settings: PfEsicSettings;
}

export function PfEsicSettingsForm({ settings }: Props) {
  const { updatePfEsic, isUpdating } = useSettings();
  const [showReason, setShowReason] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...settings,
      reason: '',
    },
  });

  const onSubmit = (data: FormData) => {
    updatePfEsic(data);
    setShowReason(false);
    reset({ ...settings, reason: '' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Provident Fund (PF) Configuration</CardTitle>
          <CardDescription>
            Configure PF contribution rates and wage ceiling
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pfEmployeeRate">
              Employee Contribution Rate (%)
              <span className="text-muted-foreground ml-1 text-xs">Current: {(settings.pfEmployeeRate * 100).toFixed(2)}%</span>
            </Label>
            <Input
              id="pfEmployeeRate"
              type="number"
              step="0.01"
              {...register('pfEmployeeRate', { valueAsNumber: true })}
              placeholder="0.12"
            />
            {errors.pfEmployeeRate && (
              <p className="text-sm text-destructive">{errors.pfEmployeeRate.message}</p>
            )}
            <p className="text-xs text-muted-foreground">Enter as decimal (e.g., 0.12 for 12%)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pfEmployerRate">
              Employer Contribution Rate (%)
              <span className="text-muted-foreground ml-1 text-xs">Current: {(settings.pfEmployerRate * 100).toFixed(2)}%</span>
            </Label>
            <Input
              id="pfEmployerRate"
              type="number"
              step="0.01"
              {...register('pfEmployerRate', { valueAsNumber: true })}
              placeholder="0.12"
            />
            {errors.pfEmployerRate && (
              <p className="text-sm text-destructive">{errors.pfEmployerRate.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pfWageCeiling">
              PF Wage Ceiling (₹)
              <span className="text-muted-foreground ml-1 text-xs">Current: ₹{settings.pfWageCeiling.toLocaleString()}</span>
            </Label>
            <Input
              id="pfWageCeiling"
              type="number"
              {...register('pfWageCeiling', { valueAsNumber: true })}
              placeholder="15000"
            />
            {errors.pfWageCeiling && (
              <p className="text-sm text-destructive">{errors.pfWageCeiling.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="pfApplicableFromDay1"
              {...register('pfApplicableFromDay1')}
            />
            <Label htmlFor="pfApplicableFromDay1">Apply PF from Day 1 of joining</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Employee State Insurance (ESIC) Configuration</CardTitle>
          <CardDescription>
            Configure ESIC contribution rates and wage ceiling
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="esicEmployeeRate">
              Employee Contribution Rate (%)
              <span className="text-muted-foreground ml-1 text-xs">Current: {(settings.esicEmployeeRate * 100).toFixed(2)}%</span>
            </Label>
            <Input
              id="esicEmployeeRate"
              type="number"
              step="0.0001"
              {...register('esicEmployeeRate', { valueAsNumber: true })}
              placeholder="0.0075"
            />
            {errors.esicEmployeeRate && (
              <p className="text-sm text-destructive">{errors.esicEmployeeRate.message}</p>
            )}
            <p className="text-xs text-muted-foreground">Enter as decimal (e.g., 0.0075 for 0.75%)</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="esicEmployerRate">
              Employer Contribution Rate (%)
              <span className="text-muted-foreground ml-1 text-xs">Current: {(settings.esicEmployerRate * 100).toFixed(2)}%</span>
            </Label>
            <Input
              id="esicEmployerRate"
              type="number"
              step="0.0001"
              {...register('esicEmployerRate', { valueAsNumber: true })}
              placeholder="0.0325"
            />
            {errors.esicEmployerRate && (
              <p className="text-sm text-destructive">{errors.esicEmployerRate.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="esicWageCeiling">
              ESIC Wage Ceiling (₹)
              <span className="text-muted-foreground ml-1 text-xs">Current: ₹{settings.esicWageCeiling.toLocaleString()}</span>
            </Label>
            <Input
              id="esicWageCeiling"
              type="number"
              {...register('esicWageCeiling', { valueAsNumber: true })}
              placeholder="21000"
            />
            {errors.esicWageCeiling && (
              <p className="text-sm text-destructive">{errors.esicWageCeiling.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="esicApplicableFromDay1"
              {...register('esicApplicableFromDay1')}
            />
            <Label htmlFor="esicApplicableFromDay1">Apply ESIC from Day 1 of joining</Label>
          </div>
        </CardContent>
      </Card>

      {showReason && (
        <Card>
          <CardHeader>
            <CardTitle>Reason for Change</CardTitle>
            <CardDescription>
              Please provide a reason for these changes (required for audit trail)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              {...register('reason')}
              placeholder="E.g., Updated as per new government guidelines effective from Jan 2025"
              rows={3}
            />
            {errors.reason && (
              <p className="text-sm text-destructive mt-2">{errors.reason.message}</p>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-2">
        {!showReason ? (
          <Button type="button" onClick={() => setShowReason(true)}>
            Next: Add Reason
          </Button>
        ) : (
          <>
            <Button type="button" variant="outline" onClick={() => setShowReason(false)}>
              Back
            </Button>
            <Button type="submit" disabled={isUpdating}>
              <Save className="mr-2 h-4 w-4" />
              {isUpdating ? 'Saving...' : 'Save Changes'}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
