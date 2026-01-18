require('dotenv').config();
const mongoose = require('mongoose');
const Company = require('./models/Company');
const User = require('./models/User');
const Employee = require('./models/Employee');
const CompanySettings = require('./models/CompanySettings');
const Attendance = require('./models/Attendance');
const moment = require('moment');

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    await Company.deleteMany({});
    await User.deleteMany({});
    await Employee.deleteMany({});
    await CompanySettings.deleteMany({});
    await Attendance.deleteMany({});
    console.log('🗑️  Cleared existing data');
    
    // Create company
    const company = await Company.create({
      name: 'TechCorp Pvt Ltd',
      code: 'TECH001',
      address: {
        street: '123 Business Park, Sector 18',
        city: 'Noida',
        state: 'Uttar Pradesh',
        pincode: '201301',
        country: 'India'
      },
      contactDetails: {
        email: 'info@techcorp.com',
        phone: '+911234567890',
        website: 'www.techcorp.com'
      },
      taxDetails: {
        pan: 'AAAAA0000A',
        tan: 'BBBB00000B',
        gstin: '09AAAAA0000A1Z5'
      },
      pfDetails: {
        pfNumber: 'DL/12345/0001234',
        pfOffice: 'Delhi',
        pfRegion: 'North'
      },
      esicDetails: {
        esicNumber: '12-34-567890-000-0000',
        esicBranch: 'Noida',
        esicRegion: 'UP'
      },
      bankDetails: {
        bankName: 'HDFC Bank',
        accountNumber: '50200012345678',
        ifscCode: 'HDFC0001234',
        branch: 'Noida Sector 18'
      },
      officeLocations: [{
        name: 'Head Office',
        address: '123 Business Park, Sector 18, Noida',
        coordinates: {
          latitude: 28.5355,
          longitude: 77.3910
        },
        radius: 200
      }],
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      workingHours: {
        startTime: '09:00',
        endTime: '18:00'
      },
      isActive: true
    });
    
    console.log('✅ Company created:', company.name);
    
    // Create Company Settings with default values
    const companySettings = await CompanySettings.create({
      companyId: company._id
    });
    
    console.log('✅ Company settings created with default configuration');
    
    // Create Admin User
    const adminUser = await User.create({
      email: 'admin@techcorp.com',
      password: 'admin123',
      role: 'admin',
      companyId: company._id,
      isActive: true
    });
    
    console.log('✅ Admin user created');
    
    // Create Accountant User
    const accountantUser = await User.create({
      email: 'accountant@techcorp.com',
      password: 'accountant123',
      role: 'accountant',
      companyId: company._id,
      isActive: true
    });
    
    console.log('✅ Accountant user created');
    
    // Create sample employees
    const employees = [];
    
    // Employee 1 - HR Manager (linked to admin user)
    const hrEmployee = await Employee.create({
      employeeCode: 'EMP00001',
      companyId: company._id,
      personalInfo: {
        firstName: 'Sarah',
        lastName: 'Johnson',
        dateOfBirth: new Date('1988-03-12'),
        gender: 'female',
        maritalStatus: 'married',
        bloodGroup: 'A+',
        fatherName: 'Mr. Johnson',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'sarah.johnson@email.com',
        phone: '+919876543200',
        alternatePhone: '+919876543201',
        emergencyContact: {
          name: 'Mr. Johnson',
          relationship: 'Spouse',
          phone: '+919876543202'
        }
      },
      address: {
        current: {
          street: '12 MG Road',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201301',
          country: 'India'
        },
        permanent: {
          street: '12 MG Road',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201301',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'HR Manager',
        department: 'Human Resources',
        joiningDate: new Date('2019-01-10'),
        confirmationDate: new Date('2019-07-10'),
        employmentType: 'permanent',
        workLocation: 'Head Office',
        probationPeriod: 6,
        noticePeriod: 60
      },
      salaryDetails: {
        basic: 45000,
        hra: 18000,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 14150,
        effectiveFrom: new Date('2024-01-01')
      },
      bankDetails: {
        accountHolderName: 'Sarah Johnson',
        bankName: 'HDFC Bank',
        accountNumber: '50200098765400',
        ifscCode: 'HDFC0001234',
        branch: 'Noida Sector 18',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567800',
        pfNumber: 'DL/12345/0001234/000',
        pfApplicable: true,
        pfJoiningDate: new Date('2019-01-10')
      },
      esicDetails: {
        esicNumber: '1234567890123400',
        esicApplicable: false,
        dispensary: 'N/A'
      },
      taxDetails: {
        panNumber: 'ZYXWV9876A',
        aadharNumber: '123456789000',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(hrEmployee);
    adminUser.employeeId = hrEmployee._id;
    await adminUser.save();
    hrEmployee.userId = adminUser._id;
    await hrEmployee.save();
    
    console.log('✅ HR Manager created (Admin):', hrEmployee.personalInfo.firstName);
    
    // Employee 2 - Accountant
    const accountantEmployee = await Employee.create({
      employeeCode: 'EMP00002',
      companyId: company._id,
      personalInfo: {
        firstName: 'Amit',
        lastName: 'Patel',
        dateOfBirth: new Date('1985-07-22'),
        gender: 'male',
        maritalStatus: 'married',
        bloodGroup: 'B+',
        fatherName: 'Mr. Patel',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'amit.patel@email.com',
        phone: '+919876543203',
        emergencyContact: {
          name: 'Mrs. Patel',
          relationship: 'Spouse',
          phone: '+919876543204'
        }
      },
      address: {
        current: {
          street: '56 Sector 15',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201301',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'Senior Accountant',
        department: 'Finance',
        joiningDate: new Date('2018-06-01'),
        confirmationDate: new Date('2018-12-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 42000,
        hra: 16800,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 13350
      },
      bankDetails: {
        accountHolderName: 'Amit Patel',
        bankName: 'ICICI Bank',
        accountNumber: '012345678900',
        ifscCode: 'ICIC0001234',
        branch: 'Noida Sector 15',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567801',
        pfApplicable: true,
        pfJoiningDate: new Date('2018-06-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'VWXYZ8765B',
        taxRegime: 'old'
      },
      status: 'active'
    });
    
    employees.push(accountantEmployee);
    accountantUser.employeeId = accountantEmployee._id;
    await accountantUser.save();
    accountantEmployee.userId = accountantUser._id;
    await accountantEmployee.save();
    
    console.log('Accountant created:', accountantEmployee.personalInfo.firstName);
    
    // Employee 3 - Senior Software Engineer
    const employee3 = await Employee.create({
      employeeCode: 'EMP00003',
      companyId: company._id,
      personalInfo: {
        firstName: 'Rahul',
        lastName: 'Sharma',
        dateOfBirth: new Date('1990-05-15'),
        gender: 'male',
        maritalStatus: 'married',
        bloodGroup: 'O+',
        fatherName: 'Mr. Sharma',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'rahul.sharma@email.com',
        phone: '+919876543210',
        alternatePhone: '+919876543211',
        emergencyContact: {
          name: 'Mrs. Sharma',
          relationship: 'Spouse',
          phone: '+919876543212'
        }
      },
      address: {
        current: {
          street: '45 Green Park',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110016',
          country: 'India'
        },
        permanent: {
          street: '45 Green Park',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110016',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'Senior Software Engineer',
        department: 'IT',
        joiningDate: new Date('2020-01-15'),
        confirmationDate: new Date('2020-07-15'),
        employmentType: 'permanent',
        workLocation: 'Head Office',
        probationPeriod: 6,
        noticePeriod: 30
      },
      salaryDetails: {
        basic: 40000,
        hra: 16000,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 11150,
        effectiveFrom: new Date('2024-01-01')
      },
      bankDetails: {
        accountHolderName: 'Rahul Sharma',
        bankName: 'HDFC Bank',
        accountNumber: '50200098765432',
        ifscCode: 'HDFC0001234',
        branch: 'Delhi Green Park',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567890',
        pfNumber: 'DL/12345/0001234/001',
        pfApplicable: true,
        pfJoiningDate: new Date('2020-01-15')
      },
      esicDetails: {
        esicNumber: '1234567890123456',
        esicApplicable: false,
        dispensary: 'N/A'
      },
      taxDetails: {
        panNumber: 'ABCDE1234F',
        aadharNumber: '123456789012',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee3);
    
    // Create user account for employee 3
    const emp3User = await User.create({
      email: 'rahul.sharma@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee3._id,
      companyId: company._id,
      isActive: true
    });
    
    employee3.userId = emp3User._id;
    await employee3.save();
    
    console.log('Employee 3 created:', employee3.personalInfo.firstName);
    
    // Employee 4 - Software Engineer
    const employee4 = await Employee.create({
      employeeCode: 'EMP00004',
      companyId: company._id,
      personalInfo: {
        firstName: 'Priya',
        lastName: 'Singh',
        dateOfBirth: new Date('1992-08-20'),
        gender: 'female',
        maritalStatus: 'single',
        bloodGroup: 'A+',
        fatherName: 'Mr. Singh',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'priya.singh@email.com',
        phone: '+919876543220',
        emergencyContact: {
          name: 'Mr. Singh',
          relationship: 'Father',
          phone: '+919876543221'
        }
      },
      address: {
        current: {
          street: '78 Vasant Vihar',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110057',
          country: 'India'
        },
        sameAsCurrent: false
      },
      employmentDetails: {
        designation: 'HR Manager',
        department: 'Human Resources',
        joiningDate: new Date('2021-03-01'),
        confirmationDate: new Date('2021-09-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 35000,
        hra: 14000,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 8150
      },
      bankDetails: {
        accountHolderName: 'Priya Singh',
        bankName: 'ICICI Bank',
        accountNumber: '012345678901',
        ifscCode: 'ICIC0001234',
        branch: 'Delhi Vasant Vihar',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567891',
        pfApplicable: true,
        pfJoiningDate: new Date('2021-03-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'BCDEF2345G',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee4);
    
    // Create user account for employee 4
    const emp4User = await User.create({
      email: 'priya.singh@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee4._id,
      companyId: company._id,
      isActive: true
    });
    
    employee4.userId = emp4User._id;
    await employee4.save();
    
    console.log('Employee 4 created:', employee4.personalInfo.firstName);
    
    // Employee 5 - Team Lead
    const employee5 = await Employee.create({
      employeeCode: 'EMP00005',
      companyId: company._id,
      personalInfo: {
        firstName: 'Vikram',
        lastName: 'Kumar',
        dateOfBirth: new Date('1987-11-30'),
        gender: 'male',
        maritalStatus: 'married',
        bloodGroup: 'AB+',
        fatherName: 'Mr. Kumar',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'vikram.kumar@email.com',
        phone: '+919876543230',
        emergencyContact: {
          name: 'Mrs. Kumar',
          relationship: 'Spouse',
          phone: '+919876543231'
        }
      },
      address: {
        current: {
          street: '90 Sector 62',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201309',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'Team Lead',
        department: 'IT',
        joiningDate: new Date('2019-07-01'),
        confirmationDate: new Date('2020-01-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 50000,
        hra: 20000,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 17150
      },
      bankDetails: {
        accountHolderName: 'Vikram Kumar',
        bankName: 'SBI',
        accountNumber: '123456789012',
        ifscCode: 'SBIN0001234',
        branch: 'Noida Sector 62',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567892',
        pfApplicable: true,
        pfJoiningDate: new Date('2019-07-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'CDEFG3456H',
        taxRegime: 'old'
      },
      status: 'active'
    });
    
    employees.push(employee5);
    const emp5User = await User.create({
      email: 'vikram.kumar@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee5._id,
      companyId: company._id,
      isActive: true
    });
    employee5.userId = emp5User._id;
    await employee5.save();
    console.log('Employee 5 created:', employee5.personalInfo.firstName);
    
    // Employee 6 - Junior Developer
    const employee6 = await Employee.create({
      employeeCode: 'EMP00006',
      companyId: company._id,
      personalInfo: {
        firstName: 'Ananya',
        lastName: 'Reddy',
        dateOfBirth: new Date('1995-02-14'),
        gender: 'female',
        maritalStatus: 'single',
        bloodGroup: 'O-',
        fatherName: 'Mr. Reddy',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'ananya.reddy@email.com',
        phone: '+919876543240',
        emergencyContact: {
          name: 'Mr. Reddy',
          relationship: 'Father',
          phone: '+919876543241'
        }
      },
      address: {
        current: {
          street: '23 Indirapuram',
          city: 'Ghaziabad',
          state: 'Uttar Pradesh',
          pincode: '201014',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'Junior Developer',
        department: 'IT',
        joiningDate: new Date('2023-01-15'),
        confirmationDate: new Date('2023-07-15'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 25000,
        hra: 10000,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 2150
      },
      bankDetails: {
        accountHolderName: 'Ananya Reddy',
        bankName: 'Axis Bank',
        accountNumber: '234567890123',
        ifscCode: 'UTIB0001234',
        branch: 'Ghaziabad',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567893',
        pfApplicable: true,
        pfJoiningDate: new Date('2023-01-15')
      },
      esicDetails: {
        esicNumber: '1234567890123457',
        esicApplicable: true,
        dispensary: 'Ghaziabad'
      },
      taxDetails: {
        panNumber: 'DEFGH4567I',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee6);
    const emp6User = await User.create({
      email: 'ananya.reddy@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee6._id,
      companyId: company._id,
      isActive: true
    });
    employee6.userId = emp6User._id;
    await employee6.save();
    console.log('✅ Employee 6 created:', employee6.personalInfo.firstName);
    
    // Employee 7 - QA Engineer
    const employee7 = await Employee.create({
      employeeCode: 'EMP00007',
      companyId: company._id,
      personalInfo: {
        firstName: 'Rohan',
        lastName: 'Verma',
        dateOfBirth: new Date('1991-06-25'),
        gender: 'male',
        maritalStatus: 'married',
        bloodGroup: 'B-',
        fatherName: 'Mr. Verma',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'rohan.verma@email.com',
        phone: '+919876543250',
        emergencyContact: {
          name: 'Mrs. Verma',
          relationship: 'Spouse',
          phone: '+919876543251'
        }
      },
      address: {
        current: {
          street: '67 Dwarka',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110075',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'QA Engineer',
        department: 'Quality Assurance',
        joiningDate: new Date('2020-09-01'),
        confirmationDate: new Date('2021-03-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 32000,
        hra: 12800,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 7350
      },
      bankDetails: {
        accountHolderName: 'Rohan Verma',
        bankName: 'HDFC Bank',
        accountNumber: '345678901234',
        ifscCode: 'HDFC0001234',
        branch: 'Delhi Dwarka',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567894',
        pfApplicable: true,
        pfJoiningDate: new Date('2020-09-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'EFGHI5678J',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee7);
    const emp7User = await User.create({
      email: 'rohan.verma@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee7._id,
      companyId: company._id,
      isActive: true
    });
    employee7.userId = emp7User._id;
    await employee7.save();
    console.log('✅ Employee 7 created:', employee7.personalInfo.firstName);
    
    // Employee 8 - DevOps Engineer
    const employee8 = await Employee.create({
      employeeCode: 'EMP00008',
      companyId: company._id,
      personalInfo: {
        firstName: 'Karan',
        lastName: 'Mehta',
        dateOfBirth: new Date('1989-09-10'),
        gender: 'male',
        maritalStatus: 'single',
        bloodGroup: 'A-',
        fatherName: 'Mr. Mehta',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'karan.mehta@email.com',
        phone: '+919876543260',
        emergencyContact: {
          name: 'Mr. Mehta',
          relationship: 'Father',
          phone: '+919876543261'
        }
      },
      address: {
        current: {
          street: '45 Rohini',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110085',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'DevOps Engineer',
        department: 'IT',
        joiningDate: new Date('2021-05-01'),
        confirmationDate: new Date('2021-11-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 38000,
        hra: 15200,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 10950
      },
      bankDetails: {
        accountHolderName: 'Karan Mehta',
        bankName: 'ICICI Bank',
        accountNumber: '456789012345',
        ifscCode: 'ICIC0001234',
        branch: 'Delhi Rohini',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567895',
        pfApplicable: true,
        pfJoiningDate: new Date('2021-05-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'FGHIJ6789K',
        taxRegime: 'old'
      },
      status: 'active'
    });
    
    employees.push(employee8);
    const emp8User = await User.create({
      email: 'karan.mehta@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee8._id,
      companyId: company._id,
      isActive: true
    });
    employee8.userId = emp8User._id;
    await employee8.save();
    console.log('✅ Employee 8 created:', employee8.personalInfo.firstName);
    
    // Employee 9 - HR Executive
    const employee9 = await Employee.create({
      employeeCode: 'EMP00009',
      companyId: company._id,
      personalInfo: {
        firstName: 'Neha',
        lastName: 'Kapoor',
        dateOfBirth: new Date('1993-04-18'),
        gender: 'female',
        maritalStatus: 'single',
        bloodGroup: 'O+',
        fatherName: 'Mr. Kapoor',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'neha.kapoor@email.com',
        phone: '+919876543270',
        emergencyContact: {
          name: 'Mr. Kapoor',
          relationship: 'Father',
          phone: '+919876543271'
        }
      },
      address: {
        current: {
          street: '89 Saket',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110017',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'HR Executive',
        department: 'Human Resources',
        joiningDate: new Date('2022-02-01'),
        confirmationDate: new Date('2022-08-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 28000,
        hra: 11200,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 4950
      },
      bankDetails: {
        accountHolderName: 'Neha Kapoor',
        bankName: 'SBI',
        accountNumber: '567890123456',
        ifscCode: 'SBIN0001234',
        branch: 'Delhi Saket',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567896',
        pfApplicable: true,
        pfJoiningDate: new Date('2022-02-01')
      },
      esicDetails: {
        esicNumber: '1234567890123458',
        esicApplicable: true,
        dispensary: 'Delhi South'
      },
      taxDetails: {
        panNumber: 'GHIJK7890L',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee9);
    const emp9User = await User.create({
      email: 'neha.kapoor@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee9._id,
      companyId: company._id,
      isActive: true
    });
    employee9.userId = emp9User._id;
    await employee9.save();
    console.log('✅ Employee 9 created:', employee9.personalInfo.firstName);
    
    // Employee 10 - Finance Executive
    const employee10 = await Employee.create({
      employeeCode: 'EMP00010',
      companyId: company._id,
      personalInfo: {
        firstName: 'Arjun',
        lastName: 'Nair',
        dateOfBirth: new Date('1990-12-05'),
        gender: 'male',
        maritalStatus: 'married',
        bloodGroup: 'AB-',
        fatherName: 'Mr. Nair',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'arjun.nair@email.com',
        phone: '+919876543280',
        emergencyContact: {
          name: 'Mrs. Nair',
          relationship: 'Spouse',
          phone: '+919876543281'
        }
      },
      address: {
        current: {
          street: '34 Sector 18',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201301',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'Finance Executive',
        department: 'Finance',
        joiningDate: new Date('2021-08-01'),
        confirmationDate: new Date('2022-02-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 30000,
        hra: 12000,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 6150
      },
      bankDetails: {
        accountHolderName: 'Arjun Nair',
        bankName: 'Axis Bank',
        accountNumber: '678901234567',
        ifscCode: 'UTIB0001234',
        branch: 'Noida Sector 18',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567897',
        pfApplicable: true,
        pfJoiningDate: new Date('2021-08-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'HIJKL8901M',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee10);
    const emp10User = await User.create({
      email: 'arjun.nair@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee10._id,
      companyId: company._id,
      isActive: true
    });
    employee10.userId = emp10User._id;
    await employee10.save();
    console.log('✅ Employee 10 created:', employee10.personalInfo.firstName);
    
    // Employee 11 - System Administrator
    const employee11 = await Employee.create({
      employeeCode: 'EMP00011',
      companyId: company._id,
      personalInfo: {
        firstName: 'Deepak',
        lastName: 'Gupta',
        dateOfBirth: new Date('1986-01-20'),
        gender: 'male',
        maritalStatus: 'married',
        bloodGroup: 'B+',
        fatherName: 'Mr. Gupta',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'deepak.gupta@email.com',
        phone: '+919876543290',
        emergencyContact: {
          name: 'Mrs. Gupta',
          relationship: 'Spouse',
          phone: '+919876543291'
        }
      },
      address: {
        current: {
          street: '12 Lajpat Nagar',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110024',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'System Administrator',
        department: 'IT',
        joiningDate: new Date('2018-03-01'),
        confirmationDate: new Date('2018-09-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 36000,
        hra: 14400,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 9750
      },
      bankDetails: {
        accountHolderName: 'Deepak Gupta',
        bankName: 'HDFC Bank',
        accountNumber: '789012345678',
        ifscCode: 'HDFC0001234',
        branch: 'Delhi Lajpat Nagar',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567898',
        pfApplicable: true,
        pfJoiningDate: new Date('2018-03-01')
      },
      esicDetails: {
        esicApplicable: false
      },
      taxDetails: {
        panNumber: 'IJKLM9012N',
        taxRegime: 'old'
      },
      status: 'active'
    });
    
    employees.push(employee11);
    const emp11User = await User.create({
      email: 'deepak.gupta@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee11._id,
      companyId: company._id,
      isActive: true
    });
    employee11.userId = emp11User._id;
    await employee11.save();
    console.log('✅ Employee 11 created:', employee11.personalInfo.firstName);
    
    // Employee 12 - Marketing Executive
    const employee12 = await Employee.create({
      employeeCode: 'EMP00012',
      companyId: company._id,
      personalInfo: {
        firstName: 'Sneha',
        lastName: 'Desai',
        dateOfBirth: new Date('1994-07-08'),
        gender: 'female',
        maritalStatus: 'single',
        bloodGroup: 'A+',
        fatherName: 'Mr. Desai',
        nationality: 'Indian'
      },
      contactInfo: {
        personalEmail: 'sneha.desai@email.com',
        phone: '+919876543300',
        emergencyContact: {
          name: 'Mr. Desai',
          relationship: 'Father',
          phone: '+919876543301'
        }
      },
      address: {
        current: {
          street: '56 Connaught Place',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001',
          country: 'India'
        },
        sameAsCurrent: true
      },
      employmentDetails: {
        designation: 'Marketing Executive',
        department: 'Marketing',
        joiningDate: new Date('2022-06-01'),
        confirmationDate: new Date('2022-12-01'),
        employmentType: 'permanent',
        workLocation: 'Head Office'
      },
      salaryDetails: {
        basic: 27000,
        hra: 10800,
        conveyance: 1600,
        medicalAllowance: 1250,
        specialAllowance: 4350
      },
      bankDetails: {
        accountHolderName: 'Sneha Desai',
        bankName: 'ICICI Bank',
        accountNumber: '890123456789',
        ifscCode: 'ICIC0001234',
        branch: 'Delhi CP',
        accountType: 'savings'
      },
      pfDetails: {
        uanNumber: '101234567899',
        pfApplicable: true,
        pfJoiningDate: new Date('2022-06-01')
      },
      esicDetails: {
        esicNumber: '1234567890123459',
        esicApplicable: true,
        dispensary: 'Delhi Central'
      },
      taxDetails: {
        panNumber: 'JKLMN0123O',
        taxRegime: 'new'
      },
      status: 'active'
    });
    
    employees.push(employee12);
    const emp12User = await User.create({
      email: 'sneha.desai@techcorp.com',
      password: 'employee123',
      role: 'employee',
      employeeId: employee12._id,
      companyId: company._id,
      isActive: true
    });
    employee12.userId = emp12User._id;
    await employee12.save();
    console.log('✅ Employee 12 created:', employee12.personalInfo.firstName);
    
    // ========================================
    // CREATE ATTENDANCE RECORDS
    // ========================================
    console.log('\n📅 Creating attendance records for October & November 2025...');
    
    const attendanceRecords = [];
    
    // October 2025 - Full month attendance
    const octStartDate = moment('2025-10-01');
    const octEndDate = moment('2025-10-31');
    
    // November 2025 - Current month (up to today - Nov 2)
    const novStartDate = moment('2025-11-01');
    const novEndDate = moment('2025-11-02');
    
    // Function to generate attendance for an employee
    const generateAttendance = async (employee, startDate, endDate, scenario) => {
      const currentDate = moment(startDate);
      
      while (currentDate.isSameOrBefore(endDate)) {
        const dayOfWeek = currentDate.format('dddd');
        
        // Skip weekends (Saturday & Sunday)
        if (dayOfWeek === 'Saturday' || dayOfWeek === 'Sunday') {
          currentDate.add(1, 'day');
          continue;
        }
        
        let status = 'present';
        let isLate = false;
        let checkInTime = '09:00';
        let checkOutTime = '18:00';
        let hoursWorked = 9;
        
        // Apply different scenarios
        switch (scenario) {
          case 'perfect': // Perfect attendance
            status = 'present';
            isLate = false;
            break;
            
          case 'occasional_late': // Occasional late marks (2-3 per month)
            if (currentDate.date() === 5 || currentDate.date() === 15 || currentDate.date() === 25) {
              isLate = true;
              checkInTime = '09:20';
            }
            break;
            
          case 'frequent_late': // Frequent late marks (5-6 per month)
            if ([3, 7, 11, 15, 19, 23].includes(currentDate.date())) {
              isLate = true;
              checkInTime = '09:25';
            }
            break;
            
          case 'some_absences': // 2 absences per month
            if (currentDate.date() === 10 || currentDate.date() === 20) {
              status = 'absent';
              checkInTime = null;
              checkOutTime = null;
              hoursWorked = 0;
            }
            break;
            
          case 'mixed': // Mixed - late marks + absences + half days
            if (currentDate.date() === 12) {
              status = 'absent';
              checkInTime = null;
              checkOutTime = null;
              hoursWorked = 0;
            } else if (currentDate.date() === 18) {
              status = 'half_day';
              checkOutTime = '13:00';
              hoursWorked = 4;
            } else if ([6, 16, 26].includes(currentDate.date())) {
              isLate = true;
              checkInTime = '09:30';
            }
            break;
            
          case 'with_leave': // With paid leave
            if (currentDate.date() === 14 || currentDate.date() === 15) {
              status = 'leave';
              checkInTime = null;
              checkOutTime = null;
              hoursWorked = 0;
            }
            break;
        }
        
        if (status !== 'absent' && checkInTime) {
          const record = {
            employeeId: employee._id,
            companyId: company._id,
            date: currentDate.toDate(),
            status: status,
            clockIn: {
              time: currentDate.clone().hour(parseInt(checkInTime.split(':')[0])).minute(parseInt(checkInTime.split(':')[1])).toDate()
            },
            clockOut: {
              time: currentDate.clone().hour(parseInt(checkOutTime.split(':')[0])).minute(parseInt(checkOutTime.split(':')[1])).toDate()
            },
            isLate: isLate,
            workingHours: hoursWorked,
            remarks: isLate ? 'Late arrival' : (status === 'half_day' ? 'Half day' : '')
          };
          attendanceRecords.push(record);
        } else if (status === 'absent') {
          attendanceRecords.push({
            employeeId: employee._id,
            companyId: company._id,
            date: currentDate.toDate(),
            status: 'absent',
            remarks: 'Absent'
          });
        } else if (status === 'leave') {
          attendanceRecords.push({
            employeeId: employee._id,
            companyId: company._id,
            date: currentDate.toDate(),
            status: 'leave',
            remarks: 'Paid leave'
          });
        }
        
        currentDate.add(1, 'day');
      }
    };
    
    // Generate October attendance with different scenarios
    await generateAttendance(hrEmployee, octStartDate, octEndDate, 'perfect');
    await generateAttendance(accountantEmployee, octStartDate, octEndDate, 'occasional_late');
    await generateAttendance(employee3, octStartDate, octEndDate, 'frequent_late');
    await generateAttendance(employee4, octStartDate, octEndDate, 'some_absences');
    await generateAttendance(employee5, octStartDate, octEndDate, 'perfect');
    await generateAttendance(employee6, octStartDate, octEndDate, 'mixed');
    await generateAttendance(employee7, octStartDate, octEndDate, 'occasional_late');
    await generateAttendance(employee8, octStartDate, octEndDate, 'with_leave');
    await generateAttendance(employee9, octStartDate, octEndDate, 'mixed');
    await generateAttendance(employee10, octStartDate, octEndDate, 'occasional_late');
    await generateAttendance(employee11, octStartDate, octEndDate, 'perfect');
    await generateAttendance(employee12, octStartDate, octEndDate, 'some_absences');
    
    // Generate November attendance (current month)
    await generateAttendance(hrEmployee, novStartDate, novEndDate, 'perfect');
    await generateAttendance(accountantEmployee, novStartDate, novEndDate, 'occasional_late');
    await generateAttendance(employee3, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee4, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee5, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee6, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee7, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee8, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee9, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee10, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee11, novStartDate, novEndDate, 'perfect');
    await generateAttendance(employee12, novStartDate, novEndDate, 'perfect');
    
    // Bulk insert all attendance records
    if (attendanceRecords.length > 0) {
      await Attendance.insertMany(attendanceRecords);
      console.log(`✅ Created ${attendanceRecords.length} attendance records`);
    }
    
    // Summary
    console.log('\n' + '='.repeat(70));
    console.log('🎉 Database seeding completed successfully!');
    console.log('='.repeat(70));
    console.log('\n📊 Summary:');
    console.log(`Company: ${company.name} (${company.code})`);
    console.log(`Company ID: ${company._id}`);
    
    console.log('\n👥 User Accounts Created (12 Total):');
    console.log('─'.repeat(70));
    
    console.log('\n🔐 Admin Users (2):');
    console.log(`  1. HR Manager:  admin@techcorp.com / admin123`);
    console.log(`     → Employee: Sarah Johnson (EMP00001) - Human Resources`);
    console.log(`  2. Accountant:  accountant@techcorp.com / accountant123`);
    console.log(`     → Employee: Amit Patel (EMP00002) - Finance`);
    
    console.log('\n👨‍💼 Regular Employees (10):');
    console.log(`  3.  rahul.sharma@techcorp.com / employee123`);
    console.log(`      → Rahul Sharma (EMP00003) - Senior Software Engineer, IT`);
    console.log(`  4.  priya.singh@techcorp.com / employee123`);
    console.log(`      → Priya Singh (EMP00004) - Software Engineer, IT`);
    console.log(`  5.  vikram.kumar@techcorp.com / employee123`);
    console.log(`      → Vikram Kumar (EMP00005) - Team Lead, IT`);
    console.log(`  6.  ananya.reddy@techcorp.com / employee123`);
    console.log(`      → Ananya Reddy (EMP00006) - Junior Developer, IT`);
    console.log(`  7.  rohan.verma@techcorp.com / employee123`);
    console.log(`      → Rohan Verma (EMP00007) - QA Engineer, Quality Assurance`);
    console.log(`  8.  karan.mehta@techcorp.com / employee123`);
    console.log(`      → Karan Mehta (EMP00008) - DevOps Engineer, IT`);
    console.log(`  9.  neha.kapoor@techcorp.com / employee123`);
    console.log(`      → Neha Kapoor (EMP00009) - HR Executive, Human Resources`);
    console.log(`  10. arjun.nair@techcorp.com / employee123`);
    console.log(`      → Arjun Nair (EMP00010) - Finance Executive, Finance`);
    console.log(`  11. deepak.gupta@techcorp.com / employee123`);
    console.log(`      → Deepak Gupta (EMP00011) - System Administrator, IT`);
    console.log(`  12. sneha.desai@techcorp.com / employee123`);
    console.log(`      → Sneha Desai (EMP00012) - Marketing Executive, Marketing`);
    
    console.log('\n📈 Department Distribution:');
    console.log(`  • IT: 6 employees`);
    console.log(`  • Human Resources: 2 employees`);
    console.log(`  • Finance: 2 employees`);
    console.log(`  • Quality Assurance: 1 employee`);
    console.log(`  • Marketing: 1 employee`);
    
    console.log('\n💰 Salary Range: ₹25,000 - ₹50,000 (Basic)');
    console.log('🏦 PF Applicable: All employees');
    console.log('🏥 ESIC Applicable: 4 employees (under ₹21,000)');
    console.log(`📅 Attendance Records: ${attendanceRecords.length} records (Oct & Nov 2025)`);
    
    console.log('\n💡 Next Steps:');
    console.log('  1. Start the server: npm run dev');
    console.log('  2. Import Postman collection');
    console.log('  3. Login with admin credentials');
    console.log('  4. Start testing all modules with realistic data!');
    console.log('='.repeat(70) + '\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seed();
