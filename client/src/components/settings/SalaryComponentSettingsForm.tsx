import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useSettings } from '@/hooks/useSettings';
import type { SalaryComponentSettings } from '@/api/settings.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Save } from 'lucide-react';

const schema = z.object({
  hraPercentage: z.number().min(0).max(100),
  conveyanceAllowance: z.number().min(0),
  medicalAllowancePercentage: z.number().min(0).max(100),
  specialAllowancePercentage: z.number().min(0).max(100),
  gratuityPercentage: z.number().min(0).max(100),
  reason: z.string().min(1, 'Please provide a reason for this change'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  settings: SalaryComponentSettings;
}

export function SalaryComponentSettingsForm({ settings }: Props) {
  const { updateSalaryComponent, isUpdating } = useSettings();
  const [showReason, setShowReason] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...settings,
      reason: '',
    },
  });

  const onSubmit = (data: FormData) => {
    updateSalaryComponent(data);
    setShowReason(false);
    reset({ ...settings, reason: '' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Salary Component Configuration</CardTitle>
          <CardDescription>
            Configure default percentages and amounts for salary components
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="hraPercentage">
              HRA Percentage (% of Basic)
              <span className="text-muted-foreground ml-1 text-xs">Current: {settings.hraPercentage}%</span>
            </Label>
            <Input
              id="hraPercentage"
              type="number"
              step="0.01"
              {...register('hraPercentage', { valueAsNumber: true })}
              placeholder="40"
            />
            {errors.hraPercentage && (
              <p className="text-sm text-destructive">{errors.hraPercentage.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="conveyanceAllowance">
              Conveyance Allowance (₹)
              <span className="text-muted-foreground ml-1 text-xs">Current: ₹{settings.conveyanceAllowance.toLocaleString()}</span>
            </Label>
            <Input
              id="conveyanceAllowance"
              type="number"
              {...register('conveyanceAllowance', { valueAsNumber: true })}
              placeholder="1600"
            />
            {errors.conveyanceAllowance && (
              <p className="text-sm text-destructive">{errors.conveyanceAllowance.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="medicalAllowancePercentage">
              Medical Allowance (% of Basic)
              <span className="text-muted-foreground ml-1 text-xs">Current: {settings.medicalAllowancePercentage}%</span>
            </Label>
            <Input
              id="medicalAllowancePercentage"
              type="number"
              step="0.01"
              {...register('medicalAllowancePercentage', { valueAsNumber: true })}
              placeholder="5"
            />
            {errors.medicalAllowancePercentage && (
              <p className="text-sm text-destructive">{errors.medicalAllowancePercentage.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialAllowancePercentage">
              Special Allowance (% of Basic)
              <span className="text-muted-foreground ml-1 text-xs">Current: {settings.specialAllowancePercentage}%</span>
            </Label>
            <Input
              id="specialAllowancePercentage"
              type="number"
              step="0.01"
              {...register('specialAllowancePercentage', { valueAsNumber: true })}
              placeholder="10"
            />
            {errors.specialAllowancePercentage && (
              <p className="text-sm text-destructive">{errors.specialAllowancePercentage.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="gratuityPercentage">
              Gratuity (% of Basic)
              <span className="text-muted-foreground ml-1 text-xs">Current: {settings.gratuityPercentage}%</span>
            </Label>
            <Input
              id="gratuityPercentage"
              type="number"
              step="0.01"
              {...register('gratuityPercentage', { valueAsNumber: true })}
              placeholder="4.81"
            />
            {errors.gratuityPercentage && (
              <p className="text-sm text-destructive">{errors.gratuityPercentage.message}</p>
            )}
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
              placeholder="E.g., Updated HRA to 50% for metro cities"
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
