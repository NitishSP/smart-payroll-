# Smart Payroll System - Complete HRMS with PF/ESIC Automation

A comprehensive Node.js/Express payroll management system with complete PF/ESIC automation, attendance tracking, leave management, and support ticketing.

## 🚀 Features

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Employee, Accountant)
- Multi-company support
- Secure password management

### 2. Employee Management
- Complete employee onboarding
- PF/ESIC/UAN details management
- Document management
- Department & designation tracking

### 3. Attendance & Leave System
- Geolocation-based clock-in/out
- Biometric integration support
- Leave application & approval workflow
- Attendance reports & analytics

### 4. Payroll Processing
- Automated salary calculation
- PF (12% + 12%) auto-calculation
- ESIC contribution auto-calculation
- TDS & professional tax
- Bulk salary processing
- PDF payslip generation

### 5. PF & ESIC Automation
- Auto-generate ECR CSV files
- UAN validation
- Challan tracking
- Monthly reminders
- Filing status management

### 6. Reports & Analytics
- Salary expense reports
- PF/ESIC contribution reports
- Tax reports
- Attendance analytics

### 7. Support Ticket System
- Multi-category tickets
- Assignment & resolution workflow
- Conversation threads
- Email notifications

### 8. Notifications
- In-app notifications
- Email notifications
- SMS notifications (Twilio)
- WhatsApp notifications (Twilio)

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🔧 Installation

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Update all configuration values in `.env`

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on localhost:27017
   # Or update MONGODB_URI in .env with your MongoDB connection string
   ```

5. **Create required directories**
   ```bash
   mkdir uploads
   mkdir uploads/profiles
   mkdir uploads/documents
   mkdir uploads/payslips
   mkdir uploads/attachments
   mkdir uploads/receipts
   mkdir uploads/ecr-files
   ```

6. **Start the server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
server/
├── config/
│   └── constants.js          # Application constants
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── employeeController.js # Employee management
│   ├── attendanceController.js
│   ├── leaveController.js
│   ├── payrollController.js
│   ├── pfEsicController.js
│   └── ticketController.js
├── models/
│   ├── User.js
│   ├── Company.js
│   ├── Employee.js
│   ├── Attendance.js
│   ├── Leave.js
│   ├── Payroll.js
│   ├── PfEsicRecord.js
│   ├── Ticket.js
│   └── Notification.js
├── routes/
│   ├── authRoutes.js
│   ├── employeeRoutes.js
│   ├── attendanceRoutes.js
│   ├── leaveRoutes.js
│   ├── payrollRoutes.js
│   ├── pfEsicRoutes.js
│   ├── ticketRoutes.js
│   ├── reportRoutes.js
│   ├── dashboardRoutes.js
│   └── notificationRoutes.js
├── middleware/
│   ├── auth.js               # Authentication middleware
│   ├── errorHandler.js       # Error handling
│   └── upload.js             # File upload handling
├── utils/
│   ├── tokenUtils.js         # JWT utilities
│   ├── emailService.js       # Email service
│   ├── smsService.js         # SMS/WhatsApp service
│   ├── pdfGenerator.js       # PDF generation
│   └── cronJobs.js           # Scheduled tasks
├── .env                      # Environment variables
├── .env.example              # Environment template
├── server.js                 # Entry point
└── package.json
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password

### Employees
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create employee (Admin)
- `GET /api/employees/:id` - Get employee by ID
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee
- `GET /api/employees/profile/me` - Get my profile
- `PUT /api/employees/profile/me` - Update my profile
- `GET /api/employees/stats` - Get employee statistics

### Attendance
- `POST /api/attendance/clock-in` - Clock in
- `POST /api/attendance/clock-out` - Clock out
- `GET /api/attendance/my-attendance` - Get my attendance
- `POST /api/attendance/break` - Add break
- `GET /api/attendance` - Get all attendance (Admin)
- `POST /api/attendance/manual` - Mark manual attendance
- `GET /api/attendance/summary` - Get attendance summary

### Leave
- `POST /api/leaves` - Apply for leave
- `GET /api/leaves/my-leaves` - Get my leaves
- `GET /api/leaves` - Get all leaves (Admin)
- `PUT /api/leaves/:id/review` - Approve/Reject leave
- `PUT /api/leaves/:id/cancel` - Cancel leave
- `GET /api/leaves/stats` - Get leave statistics

### Payroll
- `POST /api/payroll/generate` - Generate payroll
- `POST /api/payroll/bulk-generate` - Bulk generate payroll
- `GET /api/payroll` - Get all payrolls
- `GET /api/payroll/my-payslips` - Get my payslips
- `PUT /api/payroll/:id/approve` - Approve payroll
- `POST /api/payroll/:id/generate-payslip` - Generate payslip PDF
- `GET /api/payroll/summary` - Get payroll summary

### PF/ESIC
- `POST /api/pf-esic/generate` - Generate PF/ESIC record
- `GET /api/pf-esic` - Get all PF/ESIC records
- `POST /api/pf-esic/:id/generate-ecr` - Generate ECR file
- `PUT /api/pf-esic/:id/challan` - Update challan details
- `POST /api/pf-esic/:id/validate-uan` - Validate UAN numbers

### Tickets
- `POST /api/tickets` - Create ticket
- `GET /api/tickets` - Get all tickets
- `GET /api/tickets/:id` - Get ticket by ID
- `POST /api/tickets/:id/conversation` - Add conversation
- `PUT /api/tickets/:id/assign` - Assign ticket
- `PUT /api/tickets/:id/resolve` - Resolve ticket
- `PUT /api/tickets/:id/close` - Close ticket

### Notifications
- `GET /api/notifications` - Get my notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

### Dashboard
- `GET /api/dashboard/employee` - Employee dashboard
- `GET /api/dashboard/admin` - Admin dashboard

### Reports
- `GET /api/reports/salary-expense` - Salary expense report
- `GET /api/reports/pf-esic` - PF/ESIC report
- `GET /api/reports/tax-reports` - Tax reports
- `GET /api/reports/attendance-analytics` - Attendance analytics

## 🧪 Testing with Postman

Import the Postman collection file (to be created) and:

1. Set up environment variables:
   - `base_url`: `http://localhost:5000`
   - `token`: Will be auto-set after login

2. Test flow:
   - Register/Login
   - Create company
   - Create employees
   - Mark attendance
   - Apply for leave
   - Generate payroll
   - Generate PF/ESIC records
   - Create tickets

## 📧 Email Configuration

For Gmail:
1. Enable 2-factor authentication
2. Generate App Password
3. Use App Password in EMAIL_PASSWORD

## 💾 Database Seeding (Optional)

Create a seed file to populate initial data:
- Admin user
- Sample company
- Sample employees
- Leave policies

## 🔒 Security Features

- JWT authentication
- Password hashing (bcrypt)
- Rate limiting
- Helmet security headers
- CORS protection
- Input validation
- File upload restrictions

## 📱 Notifications

Configure Twilio for SMS/WhatsApp:
1. Sign up at twilio.com
2. Get Account SID and Auth Token
3. Get a phone number
4. Update .env file

## 🎯 Next Steps

1. ✅ Set up MongoDB
2. ✅ Configure environment variables
3. ✅ Install dependencies
4. ✅ Start the server
5. ✅ Test with Postman
6. Implement frontend (React/Vue/Angular)
7. Deploy to production

## 📝 License

ISC

## 👨‍💻 Author

Your Name

## 🤝 Contributing

Contributions welcome!

---

**Note**: This is a production-ready backend. Make sure to:
- Change all secret keys in production
- Use proper MongoDB connection strings
- Set up SSL/TLS
- Configure proper CORS origins
- Set up logging
- Implement proper error tracking
- Add unit and integration tests
