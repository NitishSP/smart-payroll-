import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSettings } from '@/hooks/useSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Save } from 'lucide-react';

interface Field {
  name: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select';
  step?: string;
  options?: string[];
}

interface Props {
  title: string;
  description: string;
  settings: Record<string, any>;
  updateFn: keyof ReturnType<typeof useSettings>;
  fields: Field[];
}

export function SettingsFormTemplate({ title, description, settings, updateFn, fields }: Props) {
  const hooks = useSettings();
  const updateFunction = hooks[updateFn] as (data: any) => void;
  const { isUpdating } = hooks;
  
  const [showReason, setShowReason] = useState(false);
  const { register, handleSubmit, setValue, watch, reset } = useForm({
    defaultValues: {
      ...settings,
      reason: '',
    },
  });

  const onSubmit = (data: any) => {
    updateFunction(data);
    setShowReason(false);
    reset({ ...settings, reason: '' });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              {field.type === 'boolean' ? (
                <div className="flex items-center space-x-2">
                  <Switch
                    id={field.name}
                    checked={watch(field.name) ?? false}
                    onCheckedChange={(checked) => setValue(field.name, checked)}
                  />
                  <Label htmlFor={field.name}>{field.label}</Label>
                </div>
              ) : field.type === 'select' ? (
                <>
                  <Label htmlFor={field.name}>{field.label}</Label>
                  <Select
                    value={watch(field.name)}
                    onValueChange={(value) => setValue(field.name, value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option.replace('_', ' ').toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </>
              ) : (
                <>
                  <Label htmlFor={field.name}>
                    {field.label}
                    {settings[field.name] !== undefined && (
                      <span className="text-muted-foreground ml-1 text-xs">
                        Current: {typeof settings[field.name] === 'number' 
                          ? settings[field.name].toLocaleString() 
                          : settings[field.name]}
                      </span>
                    )}
                  </Label>
                  <Input
                    id={field.name}
                    type={field.type}
                    step={field.step}
                    {...register(field.name, { valueAsNumber: field.type === 'number' })}
                  />
                </>
              )}
            </div>
          ))}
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
              placeholder="E.g., Updated as per new company policy"
              rows={3}
            />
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
