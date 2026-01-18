import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEmployee, useCreateEmployee, useUpdateEmployee } from '@/hooks/useEmployees';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2Icon } from '@/components/shared/Icons';
import type { Employee } from '@/types';

type EmployeePayload = Omit<Partial<Employee>, 'userId' | '_id' | 'fullName' | 'age'> & {
  companyId?: string;
};

const employeeSchema = z.object({
  employeeCode: z.string().min(1, 'Employee code is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  dateOfBirth: z.string(),
  gender: z.enum(['male', 'female', 'other']),
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']),
  bloodGroup: z.string(),
  
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  joiningDate: z.string(),
  employmentType: z.enum(['permanent', 'contract', 'intern', 'temporary']),
  workLocation: z.string().min(1, 'Work location is required'),
  
  currentStreet: z.string().min(1, 'Street is required'),
  currentCity: z.string().min(1, 'City is required'),
  currentState: z.string().min(1, 'State is required'),
  currentPincode: z.string().min(1, 'Pincode is required'),
  currentCountry: z.string(),
  
  permanentStreet: z.string().min(1, 'Street is required'),
  permanentCity: z.string().min(1, 'City is required'),
  permanentState: z.string().min(1, 'State is required'),
  permanentPincode: z.string().min(1, 'Pincode is required'),
  permanentCountry: z.string(),
  
  emergencyName: z.string().min(1, 'Emergency contact name required'),
  emergencyRelationship: z.string().min(1, 'Relationship required'),
  emergencyPhone: z.string().min(10, 'Phone required'),
  emergencyEmail: z.string(),
  
  accountNumber: z.string().min(1, 'Account number required'),
  ifscCode: z.string().min(1, 'IFSC code required'),
  bankName: z.string().min(1, 'Bank name required'),
  branchName: z.string().min(1, 'Branch name required'),
  accountHolderName: z.string().min(1, 'Account holder name required'),
  
  basic: z.number().min(0),
  hra: z.number().min(0),
  conveyance: z.number().min(0),
  medicalAllowance: z.number().min(0),
  specialAllowance: z.number().min(0),
  otherAllowances: z.number().min(0),
  
  pfNumber: z.string(),
  uanNumber: z.string(),
  esicNumber: z.string(),
  panNumber: z.string(),
  aadharNumber: z.string(),
  
  isActive: z.boolean(),
});

type FormData = z.infer<typeof employeeSchema>;

export default function AddEditEmployeePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const isEditMode = location.pathname.includes('/edit');
  const isViewMode = !!(id && !isEditMode);
  
  const [sameAsCurrentAddress, setSameAsCurrentAddress] = useState(false);

  const { data: employeeData, isLoading: loadingEmployee } = useEmployee(id || '');
  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();

  const employee = employeeData?.data;

  const { register, handleSubmit, control, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      gender: 'male',
      maritalStatus: 'single',
      employmentType: 'permanent',
      currentCountry: 'India',
      permanentCountry: 'India',
      basic: 0,
      hra: 0,
      conveyance: 0,
      medicalAllowance: 0,
      specialAllowance: 0,
      otherAllowances: 0,
      isActive: true,
      bloodGroup: '',
      emergencyEmail: '',
      pfNumber: '',
      uanNumber: '',
      esicNumber: '',
      panNumber: '',
      aadharNumber: '',
    },
  });

  console.log('🔍 Component state:', { 
    isEditMode, 
    isViewMode, 
    id, 
    hasEmployee: !!employee,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    pathname: location.pathname,
    hasErrors: Object.keys(errors).length > 0,
    errorFields: Object.keys(errors),
    errors
  });

  // Reset form when employee data loads
  useEffect(() => {
    if (employee) {
      reset({
        employeeCode: employee.employeeCode,
        firstName: employee.personalInfo?.firstName || '',
        lastName: employee.personalInfo?.lastName || '',
        email: employee.contactInfo?.personalEmail || '',
        phone: employee.contactInfo?.phone || '',
        dateOfBirth: employee.personalInfo?.dateOfBirth ? new Date(employee.personalInfo.dateOfBirth).toISOString().split('T')[0] : '',
        gender: employee.personalInfo?.gender || 'male',
        maritalStatus: employee.personalInfo?.maritalStatus || 'single',
        bloodGroup: employee.personalInfo?.bloodGroup || '',
        department: employee.employmentDetails?.department || '',
        designation: employee.employmentDetails?.designation || '',
        joiningDate: employee.employmentDetails?.joiningDate ? new Date(employee.employmentDetails.joiningDate).toISOString().split('T')[0] : '',
        employmentType: employee.employmentDetails?.employmentType || 'permanent',
        workLocation: employee.employmentDetails?.workLocation || '',
        currentStreet: employee.address?.current?.street || '',
        currentCity: employee.address?.current?.city || '',
        currentState: employee.address?.current?.state || '',
        currentPincode: employee.address?.current?.pincode || '',
        currentCountry: employee.address?.current?.country || 'India',
        permanentStreet: employee.address?.permanent?.street || '',
        permanentCity: employee.address?.permanent?.city || '',
        permanentState: employee.address?.permanent?.state || '',
        permanentPincode: employee.address?.permanent?.pincode || '',
        permanentCountry: employee.address?.permanent?.country || 'India',
        emergencyName: employee.contactInfo?.emergencyContact?.name || '',
        emergencyRelationship: employee.contactInfo?.emergencyContact?.relationship || '',
        emergencyPhone: employee.contactInfo?.emergencyContact?.phone || '',
        emergencyEmail: '',
        accountNumber: employee.bankDetails?.accountNumber || '',
        ifscCode: employee.bankDetails?.ifscCode || '',
        bankName: employee.bankDetails?.bankName || '',
        branchName: employee.bankDetails?.branch || '',
        accountHolderName: employee.bankDetails?.accountHolderName || '',
        basic: employee.salaryDetails?.basic || 0,
        hra: employee.salaryDetails?.hra || 0,
        conveyance: employee.salaryDetails?.conveyance || 0,
        medicalAllowance: employee.salaryDetails?.medicalAllowance || 0,
        specialAllowance: employee.salaryDetails?.specialAllowance || 0,
        otherAllowances: 0,
        pfNumber: employee.pfDetails?.pfNumber || '',
        uanNumber: employee.pfDetails?.uanNumber || '',
        esicNumber: employee.esicDetails?.esicNumber || '',
        panNumber: employee.taxDetails?.panNumber || '',
        aadharNumber: employee.taxDetails?.aadharNumber || '',
        isActive: employee.status === 'active',
      });
    }
  }, [employee, reset]);

  const currentAddress = watch(['currentStreet', 'currentCity', 'currentState', 'currentPincode', 'currentCountry']);

  const onSubmit = (data: FormData) => {
    console.log('🔵 Form submitted!', { isEditMode, id });
    console.log('📝 Form data:', data);
    console.log('❌ Form errors:', errors);
    
    // Extract companyId - handle both string and populated object
    const companyId = employee?.companyId 
      ? typeof employee.companyId === 'string' 
        ? employee.companyId 
        : employee.companyId._id
      : undefined;
    
    console.log('🏢 CompanyId:', companyId);
    
    const employeePayload: EmployeePayload = {
      employeeCode: data.employeeCode,
      ...(companyId && { companyId }),
      personalInfo: {
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        maritalStatus: data.maritalStatus,
        bloodGroup: data.bloodGroup,
        nationality: 'Indian',
      },
      contactInfo: {
        personalEmail: data.email,
        phone: data.phone,
        emergencyContact: {
          name: data.emergencyName,
          relationship: data.emergencyRelationship,
          phone: data.emergencyPhone,
        },
      },
      address: {
        current: {
          street: data.currentStreet,
          city: data.currentCity,
          state: data.currentState,
          pincode: data.currentPincode,
          country: data.currentCountry,
        },
        permanent: {
          street: data.permanentStreet,
          city: data.permanentCity,
          state: data.permanentState,
          pincode: data.permanentPincode,
          country: data.permanentCountry,
        },
        sameAsCurrent: sameAsCurrentAddress,
      },
      employmentDetails: {
        department: data.department,
        designation: data.designation,
        joiningDate: data.joiningDate,
        employmentType: data.employmentType,
        workLocation: data.workLocation,
      },
      salaryDetails: {
        basic: data.basic,
        hra: data.hra,
        conveyance: data.conveyance,
        medicalAllowance: data.medicalAllowance,
        specialAllowance: data.specialAllowance,
        otherAllowances: [],
        paymentMode: 'bank_transfer',
        grossSalary: data.basic + data.hra + data.conveyance + data.medicalAllowance + data.specialAllowance + data.otherAllowances,
      },
      bankDetails: {
        accountNumber: data.accountNumber,
        ifscCode: data.ifscCode,
        bankName: data.bankName,
        branch: data.branchName,
        accountHolderName: data.accountHolderName,
        accountType: 'savings',
      },
      pfDetails: data.pfNumber || data.uanNumber ? {
        uanNumber: data.uanNumber || '',
        pfNumber: data.pfNumber || '',
        pfApplicable: true,
        pfJoiningDate: data.joiningDate,
      } : undefined,
      esicDetails: data.esicNumber ? {
        esicNumber: data.esicNumber,
        esicApplicable: true,
      } : undefined,
      taxDetails: {
        panNumber: data.panNumber || '',
        aadharNumber: data.aadharNumber || '',
        taxRegime: 'new',
      },
      status: data.isActive ? 'active' : 'inactive',
    };

    console.log('📦 Employee payload:', employeePayload);

    if (isEditMode && id) {
      console.log('✏️ Updating employee with ID:', id);
      updateMutation.mutate({ id, data: employeePayload }, {
        onSuccess: () => {
          console.log('✅ Update successful!');
          navigate('/employees');
        },
        onError: (error) => {
          console.error('❌ Update failed:', error);
        },
      });
    } else {
      console.log('➕ Creating new employee');
      createMutation.mutate(employeePayload, {
        onSuccess: () => {
          console.log('✅ Create successful!');
          navigate('/employees');
        },
        onError: (error) => {
          console.error('❌ Create failed:', error);
        },
      });
    }
  };

  const handleSameAsCurrentAddress = (checked: boolean) => {
    setSameAsCurrentAddress(checked);
    if (checked) {
      setValue('permanentStreet', currentAddress[0]);
      setValue('permanentCity', currentAddress[1]);
      setValue('permanentState', currentAddress[2]);
      setValue('permanentPincode', currentAddress[3]);
      setValue('permanentCountry', currentAddress[4]);
    }
  };

  if ((isEditMode || isViewMode) && loadingEmployee) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2Icon className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {isViewMode ? 'Employee Details' : isEditMode ? 'Edit Employee' : 'Add Employee'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isViewMode ? 'View employee information' : isEditMode ? 'Update employee information' : 'Create a new employee record'}
          </p>
        </div>
        <div className="flex gap-2">
          {isViewMode && (
            <Button onClick={() => navigate(`/employees/${id}/edit`)}>
              Edit Employee
            </Button>
          )}
          <Button variant="outline" onClick={() => navigate('/employees')}>
            {isViewMode ? 'Back' : 'Cancel'}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Tabs defaultValue="personal" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="employment">Employment</TabsTrigger>
            <TabsTrigger value="address">Address</TabsTrigger>
            <TabsTrigger value="bank">Bank & Salary</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          {/* Personal Information */}
          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Basic personal details of the employee</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="employeeCode">Employee Code *</Label>
                    <Input id="employeeCode" {...register('employeeCode')} disabled={isEditMode || isViewMode} />
                    {errors.employeeCode && <p className="text-sm text-red-500">{errors.employeeCode.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" {...register('email')} disabled={isViewMode} />
                    {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input id="firstName" {...register('firstName')} disabled={isViewMode} />
                    {errors.firstName && <p className="text-sm text-red-500">{errors.firstName.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input id="lastName" {...register('lastName')} />
                    {errors.lastName && <p className="text-sm text-red-500">{errors.lastName.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input id="phone" {...register('phone')} />
                    {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                    <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
                    {errors.dateOfBirth && <p className="text-sm text-red-500">{errors.dateOfBirth.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender *</Label>
                    <Controller
                      name="gender"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.gender && <p className="text-sm text-red-500">{errors.gender.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maritalStatus">Marital Status *</Label>
                    <Controller
                      name="maritalStatus"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="single">Single</SelectItem>
                            <SelectItem value="married">Married</SelectItem>
                            <SelectItem value="divorced">Divorced</SelectItem>
                            <SelectItem value="widowed">Widowed</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bloodGroup">Blood Group</Label>
                    <Input id="bloodGroup" {...register('bloodGroup')} placeholder="A+" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Employment Details */}
          <TabsContent value="employment">
            <Card>
              <CardHeader>
                <CardTitle>Employment Details</CardTitle>
                <CardDescription>Job and organization related information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Input id="department" {...register('department')} />
                    {errors.department && <p className="text-sm text-red-500">{errors.department.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="designation">Designation *</Label>
                    <Input id="designation" {...register('designation')} />
                    {errors.designation && <p className="text-sm text-red-500">{errors.designation.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="joiningDate">Joining Date *</Label>
                    <Input id="joiningDate" type="date" {...register('joiningDate')} />
                    {errors.joiningDate && <p className="text-sm text-red-500">{errors.joiningDate.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="employmentType">Employment Type *</Label>
                    <Controller
                      name="employmentType"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="permanent">Permanent</SelectItem>
                            <SelectItem value="contract">Contract</SelectItem>
                            <SelectItem value="intern">Intern</SelectItem>
                            <SelectItem value="temporary">Temporary</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="workLocation">Work Location *</Label>
                    <Input id="workLocation" {...register('workLocation')} />
                    {errors.workLocation && <p className="text-sm text-red-500">{errors.workLocation.message}</p>}
                  </div>

                  <div className="flex items-center space-x-2 pt-8">
                    <Controller
                      name="isActive"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          id="isActive"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                    <Label htmlFor="isActive" className="cursor-pointer">Active Employee</Label>
                  </div>
                </div>

                <div className="border-t pt-4 mt-4">
                  <h4 className="font-semibold mb-4">Emergency Contact</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="emergencyName">Name *</Label>
                      <Input id="emergencyName" {...register('emergencyName')} />
                      {errors.emergencyName && <p className="text-sm text-red-500">{errors.emergencyName.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="emergencyRelationship">Relationship *</Label>
                      <Input id="emergencyRelationship" {...register('emergencyRelationship')} />
                      {errors.emergencyRelationship && <p className="text-sm text-red-500">{errors.emergencyRelationship.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="emergencyPhone">Phone *</Label>
                      <Input id="emergencyPhone" {...register('emergencyPhone')} />
                      {errors.emergencyPhone && <p className="text-sm text-red-500">{errors.emergencyPhone.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="emergencyEmail">Email</Label>
                      <Input id="emergencyEmail" type="email" {...register('emergencyEmail')} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Address */}
          <TabsContent value="address">
            <Card>
              <CardHeader>
                <CardTitle>Address Information</CardTitle>
                <CardDescription>Current and permanent address details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-4">Current Address</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="currentStreet">Street *</Label>
                      <Input id="currentStreet" {...register('currentStreet')} />
                      {errors.currentStreet && <p className="text-sm text-red-500">{errors.currentStreet.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currentCity">City *</Label>
                      <Input id="currentCity" {...register('currentCity')} />
                      {errors.currentCity && <p className="text-sm text-red-500">{errors.currentCity.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currentState">State *</Label>
                      <Input id="currentState" {...register('currentState')} />
                      {errors.currentState && <p className="text-sm text-red-500">{errors.currentState.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currentPincode">Pincode *</Label>
                      <Input id="currentPincode" {...register('currentPincode')} />
                      {errors.currentPincode && <p className="text-sm text-red-500">{errors.currentPincode.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currentCountry">Country *</Label>
                      <Input id="currentCountry" {...register('currentCountry')} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="sameAddress"
                    checked={sameAsCurrentAddress}
                    onCheckedChange={handleSameAsCurrentAddress}
                  />
                  <Label htmlFor="sameAddress" className="cursor-pointer">
                    Permanent address same as current address
                  </Label>
                </div>

                <div>
                  <h4 className="font-semibold mb-4">Permanent Address</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="permanentStreet">Street *</Label>
                      <Input id="permanentStreet" {...register('permanentStreet')} />
                      {errors.permanentStreet && <p className="text-sm text-red-500">{errors.permanentStreet.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="permanentCity">City *</Label>
                      <Input id="permanentCity" {...register('permanentCity')} />
                      {errors.permanentCity && <p className="text-sm text-red-500">{errors.permanentCity.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="permanentState">State *</Label>
                      <Input id="permanentState" {...register('permanentState')} />
                      {errors.permanentState && <p className="text-sm text-red-500">{errors.permanentState.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="permanentPincode">Pincode *</Label>
                      <Input id="permanentPincode" {...register('permanentPincode')} />
                      {errors.permanentPincode && <p className="text-sm text-red-500">{errors.permanentPincode.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="permanentCountry">Country *</Label>
                      <Input id="permanentCountry" {...register('permanentCountry')} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bank & Salary */}
          <TabsContent value="bank">
            <Card>
              <CardHeader>
                <CardTitle>Bank & Salary Details</CardTitle>
                <CardDescription>Banking and compensation information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-4">Bank Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bankName">Bank Name *</Label>
                      <Input id="bankName" {...register('bankName')} />
                      {errors.bankName && <p className="text-sm text-red-500">{errors.bankName.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="branchName">Branch Name *</Label>
                      <Input id="branchName" {...register('branchName')} />
                      {errors.branchName && <p className="text-sm text-red-500">{errors.branchName.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="accountNumber">Account Number *</Label>
                      <Input id="accountNumber" {...register('accountNumber')} />
                      {errors.accountNumber && <p className="text-sm text-red-500">{errors.accountNumber.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ifscCode">IFSC Code *</Label>
                      <Input id="ifscCode" {...register('ifscCode')} />
                      {errors.ifscCode && <p className="text-sm text-red-500">{errors.ifscCode.message}</p>}
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="accountHolderName">Account Holder Name *</Label>
                      <Input id="accountHolderName" {...register('accountHolderName')} />
                      {errors.accountHolderName && <p className="text-sm text-red-500">{errors.accountHolderName.message}</p>}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-4">Salary Components</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="basic">Basic Salary *</Label>
                      <Input id="basic" type="number" step="0.01" {...register('basic', { valueAsNumber: true })} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hra">HRA</Label>
                      <Input id="hra" type="number" step="0.01" {...register('hra', { valueAsNumber: true })} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="conveyance">Conveyance</Label>
                      <Input id="conveyance" type="number" step="0.01" {...register('conveyance', { valueAsNumber: true })} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="medicalAllowance">Medical Allowance</Label>
                      <Input id="medicalAllowance" type="number" step="0.01" {...register('medicalAllowance', { valueAsNumber: true })} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="specialAllowance">Special Allowance</Label>
                      <Input id="specialAllowance" type="number" step="0.01" {...register('specialAllowance', { valueAsNumber: true })} />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="otherAllowances">Other Allowances</Label>
                      <Input id="otherAllowances" type="number" step="0.01" {...register('otherAllowances', { valueAsNumber: true })} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documents */}
          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Document Numbers</CardTitle>
                <CardDescription>Identification and statutory document numbers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="panNumber">PAN Number</Label>
                    <Input id="panNumber" {...register('panNumber')} placeholder="ABCDE1234F" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="aadharNumber">Aadhar Number</Label>
                    <Input id="aadharNumber" {...register('aadharNumber')} placeholder="XXXX XXXX XXXX" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pfNumber">PF Number</Label>
                    <Input id="pfNumber" {...register('pfNumber')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="uanNumber">UAN Number</Label>
                    <Input id="uanNumber" {...register('uanNumber')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="esicNumber">ESIC Number</Label>
                    <Input id="esicNumber" {...register('esicNumber')} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {!isViewMode && (
          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="outline" onClick={() => navigate('/employees')}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting}
              onClick={() => console.log('🖱️ Submit button clicked!', { isSubmitting, isEditMode, id })}
            >
              {isSubmitting && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
              {isEditMode ? 'Update Employee' : 'Create Employee'}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
