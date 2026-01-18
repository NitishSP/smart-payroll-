import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2Icon } from '@/components/shared/Icons';
import { useDepartments, useDesignations } from '@/hooks/useEmployees';
import { EMPLOYMENT_TYPES, GENDER } from '@/config/constants';
import type { Employee } from '@/types';

const employeeSchema = z.object({
  employeeCode: z.string().min(1, 'Employee code is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['Male', 'Female', 'Other']),
  address: z.string().min(1, 'Address is required'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  employmentType: z.enum(['Full-Time', 'Part-Time', 'Contract', 'Intern']),
  joiningDate: z.string().min(1, 'Joining date is required'),
  basicSalary: z.number().min(0, 'Basic salary must be positive'),
  hra: z.number().min(0).optional(),
  da: z.number().min(0).optional(),
  otherAllowances: z.number().min(0).optional(),
  pfNumber: z.string().optional(),
  esicNumber: z.string().optional(),
  uan: z.string().optional(),
  panNumber: z.string().optional(),
  aadharNumber: z.string().optional(),
  bankName: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankIfsc: z.string().optional(),
  isActive: z.boolean().default(true),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  employee?: Employee;
  onSubmit: (data: Partial<Employee>) => void;
  isSubmitting?: boolean;
}

export function EmployeeForm({ employee, onSubmit, isSubmitting }: EmployeeFormProps) {
  const { data: departmentsResponse = { data: [] } } = useDepartments();
  const { data: designationsResponse = { data: [] } } = useDesignations();
  
  const departments = departmentsResponse.data || [];
  const designations = designationsResponse.data || [];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: employee
      ? {
          ...employee,
          gender: (employee.gender.charAt(0).toUpperCase() + employee.gender.slice(1)) as 'Male' | 'Female' | 'Other',
          dateOfBirth: employee.dateOfBirth ? new Date(employee.dateOfBirth).toISOString().split('T')[0] : '',
          joiningDate: employee.joiningDate ? new Date(employee.joiningDate).toISOString().split('T')[0] : '',
          isActive: employee.isActive ?? true,
        }
      : {
          isActive: true,
          basicSalary: 0,
          hra: 0,
          da: 0,
          otherAllowances: 0,
        },
  });

  const isActive = watch('isActive');

  const handleFormSubmit = (data: EmployeeFormData) => {
    // Convert form data to Employee format
    const employeeData: Partial<Employee> = {
      ...data,
      dateOfBirth: new Date(data.dateOfBirth),
      joiningDate: new Date(data.joiningDate),
      gender: data.gender.toLowerCase() as 'male' | 'female' | 'other',
    };
    onSubmit(employeeData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Personal Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="employeeCode">Employee Code *</Label>
            <Input
              id="employeeCode"
              {...register('employeeCode')}
              disabled={!!employee}
              placeholder="EMP001"
            />
            {errors.employeeCode && (
              <p className="text-sm text-red-500">{errors.employeeCode.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              placeholder="john.doe@company.com"
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="firstName">First Name *</Label>
            <Input id="firstName" {...register('firstName')} placeholder="John" />
            {errors.firstName && (
              <p className="text-sm text-red-500">{errors.firstName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name *</Label>
            <Input id="lastName" {...register('lastName')} placeholder="Doe" />
            {errors.lastName && (
              <p className="text-sm text-red-500">{errors.lastName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" {...register('phone')} placeholder="+91 9876543210" />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">Date of Birth *</Label>
            <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
            {errors.dateOfBirth && (
              <p className="text-sm text-red-500">{errors.dateOfBirth.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="gender">Gender *</Label>
            <Select
              onValueChange={(value) => setValue('gender', value as 'Male' | 'Female' | 'Other')}
              defaultValue={employee?.gender || GENDER.MALE}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(GENDER).map((gender) => (
                  <SelectItem key={gender} value={gender}>
                    {gender}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.gender && (
              <p className="text-sm text-red-500">{errors.gender.message}</p>
            )}
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Address *</Label>
            <Input id="address" {...register('address')} placeholder="Full address" />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Employment Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Employment Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="department">Department *</Label>
            <Select
              onValueChange={(value) => setValue('department', value)}
              defaultValue={employee?.department}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept: string) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department && (
              <p className="text-sm text-red-500">{errors.department.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="designation">Designation *</Label>
            <Select
              onValueChange={(value) => setValue('designation', value)}
              defaultValue={employee?.designation}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select designation" />
              </SelectTrigger>
              <SelectContent>
                {designations.map((desig: string) => (
                  <SelectItem key={desig} value={desig}>
                    {desig}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.designation && (
              <p className="text-sm text-red-500">{errors.designation.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="employmentType">Employment Type *</Label>
            <Select
              onValueChange={(value) =>
                setValue('employmentType', value as 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern')
              }
              defaultValue={employee?.employmentType || EMPLOYMENT_TYPES.FULL_TIME}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employment type" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(EMPLOYMENT_TYPES).map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.employmentType && (
              <p className="text-sm text-red-500">{errors.employmentType.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="joiningDate">Joining Date *</Label>
            <Input id="joiningDate" type="date" {...register('joiningDate')} />
            {errors.joiningDate && (
              <p className="text-sm text-red-500">{errors.joiningDate.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Salary Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Salary Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="basicSalary">Basic Salary *</Label>
            <Input
              id="basicSalary"
              type="number"
              step="0.01"
              {...register('basicSalary', { valueAsNumber: true })}
              placeholder="0.00"
            />
            {errors.basicSalary && (
              <p className="text-sm text-red-500">{errors.basicSalary.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="hra">HRA</Label>
            <Input
              id="hra"
              type="number"
              step="0.01"
              {...register('hra', { valueAsNumber: true })}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="da">DA</Label>
            <Input
              id="da"
              type="number"
              step="0.01"
              {...register('da', { valueAsNumber: true })}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="otherAllowances">Other Allowances</Label>
            <Input
              id="otherAllowances"
              type="number"
              step="0.01"
              {...register('otherAllowances', { valueAsNumber: true })}
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* Statutory Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Statutory Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pfNumber">PF Number</Label>
            <Input id="pfNumber" {...register('pfNumber')} placeholder="PF/XX/XXXXX/XXXXXXX" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="esicNumber">ESIC Number</Label>
            <Input id="esicNumber" {...register('esicNumber')} placeholder="XX-XX-XXXXXX-XXX-XXXX" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="uan">UAN</Label>
            <Input id="uan" {...register('uan')} placeholder="12 digit UAN" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="panNumber">PAN Number</Label>
            <Input id="panNumber" {...register('panNumber')} placeholder="ABCDE1234F" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="aadharNumber">Aadhar Number</Label>
            <Input id="aadharNumber" {...register('aadharNumber')} placeholder="XXXX XXXX XXXX" />
          </div>
        </div>
      </div>

      {/* Bank Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Bank Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bankName">Bank Name</Label>
            <Input id="bankName" {...register('bankName')} placeholder="HDFC Bank" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bankAccountNumber">Account Number</Label>
            <Input
              id="bankAccountNumber"
              {...register('bankAccountNumber')}
              placeholder="XXXXXXXXXXXX"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bankIfsc">IFSC Code</Label>
            <Input id="bankIfsc" {...register('bankIfsc')} placeholder="HDFC0000123" />
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="isActive"
          checked={isActive}
          onCheckedChange={(checked) => setValue('isActive', !!checked)}
        />
        <Label htmlFor="isActive" className="cursor-pointer">
          Active Employee
        </Label>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
          {employee ? 'Update Employee' : 'Create Employee'}
        </Button>
      </div>
    </form>
  );
}
