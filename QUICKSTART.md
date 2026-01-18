# 🚀 Quick Start Guide - Smart Payroll System

## ✅ Installation Complete!

All dependencies have been installed and the project structure is ready.

## 📋 Next Steps

### 1. Set Up MongoDB

**Option A: Install MongoDB Locally**
- Download from: https://www.mongodb.com/try/download/community
- Install and start MongoDB service
- Default connection: `mongodb://localhost:27017/smart_payroll_system`

**Option B: Use MongoDB Atlas (Cloud)**
- Sign up at: https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string and update in `.env`

### 2. Configure Environment Variables

Open `server/.env` and update these critical values:

```env
# Change these SECRET keys (minimum 32 characters)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
JWT_REFRESH_SECRET=your_refresh_token_secret_key_min_32_characters_long

# MongoDB Connection (if using Atlas)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart_payroll_system

# Email Configuration (for Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password

# SMS/WhatsApp (Optional - for Twilio)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
```

### 3. Start the Server

```powershell
cd D:\SmartPayrollSystem\server
npm run dev
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 Server running on port 5000 in development mode
🕐 Initializing cron jobs...
✅ Cron jobs initialized
```

### 4. Test with Postman

1. **Import the Collection**
   - Open Postman
   - Click Import
   - Select `SmartPayrollSystem_Postman_Collection.json`

2. **Set Environment Variables in Postman**
   - Create new environment
   - Add variable: `base_url` = `http://localhost:5000`
   - Add variable: `token` (will auto-populate after login)

3. **Test Flow**
   - First, create a company (manual DB insert or add endpoint)
   - Register admin user
   - Login (token will auto-save)
   - Create employees
   - Test all other endpoints

### 5. Create First Admin User (Manual)

Since you need a company first, you can either:

**Option A: Use MongoDB Compass or Studio 3T**
```javascript
// Insert Company
{
  "name": "Test Company Pvt Ltd",
  "code": "TEST001",
  "address": {
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India"
  },
  "isActive": true
}

// Then register admin via API using the company _id
```

**Option B: Create a seed script** (recommended)

Create `server/seed.js`:

```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const Company = require('./models/Company');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  // Create company
  const company = await Company.create({
    name: 'Test Company Pvt Ltd',
    code: 'TEST001',
    address: {
      street: '123 Business Park',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      country: 'India'
    },
    contactDetails: {
      email: 'info@testcompany.com',
      phone: '+919876543210'
    },
    officeLocations: [{
      name: 'Head Office',
      address: '123 Business Park, Mumbai',
      coordinates: {
        latitude: 19.0760,
        longitude: 72.8777
      },
      radius: 200
    }]
  });
  
  // Create admin user
  const admin = await User.create({
    email: 'admin@testcompany.com',
    password: 'admin123',
    role: 'admin',
    companyId: company._id,
    isActive: true
  });
  
  console.log('✅ Seed data created');
  console.log('Company ID:', company._id);
  console.log('Admin Email:', admin.email);
  console.log('Admin Password: admin123');
  
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
```

Run: `node seed.js`

## 🧪 Testing API Endpoints

### 1. Login
```
POST http://localhost:5000/api/auth/login
Body: {
  "email": "admin@testcompany.com",
  "password": "admin123"
}
```

### 2. Create Employee
```
POST http://localhost:5000/api/employees
Headers: Authorization: Bearer YOUR_TOKEN
Body: {
  "companyId": "COMPANY_ID",
  "personalInfo": {
    "firstName": "John",
    "lastName": "Doe",
    "dateOfBirth": "1990-01-15",
    "gender": "male"
  },
  "contactInfo": {
    "phone": "+919876543210",
    "personalEmail": "john@email.com"
  },
  "employmentDetails": {
    "designation": "Software Engineer",
    "department": "IT",
    "joiningDate": "2024-01-01"
  },
  "salaryDetails": {
    "basic": 30000,
    "hra": 12000
  },
  "pfDetails": {
    "uanNumber": "123456789012",
    "pfApplicable": true
  },
  "createUserAccount": true,
  "email": "john.doe@testcompany.com"
}
```

### 3. Clock In
```
POST http://localhost:5000/api/attendance/clock-in
Headers: Authorization: Bearer EMPLOYEE_TOKEN
Body: {
  "latitude": 19.0760,
  "longitude": 72.8777,
  "address": "Office",
  "device": "Web"
}
```

### 4. Generate Payroll
```
POST http://localhost:5000/api/payroll/generate
Headers: Authorization: Bearer ADMIN_TOKEN
Body: {
  "employeeId": "EMPLOYEE_ID",
  "month": 11,
  "year": 2025
}
```

## 📊 Key Features Implemented

✅ **Authentication**
- JWT with refresh tokens
- Role-based access (Admin, Employee, Accountant)
- Password encryption with bcrypt

✅ **Employee Management**
- Complete employee profiles
- PF/ESIC/UAN details
- Document upload
- Multi-company support

✅ **Attendance**
- Geolocation-based clock-in/out
- Late mark detection
- Break tracking
- Manual attendance entry

✅ **Leave Management**
- Multiple leave types
- Approval workflow
- Leave balance tracking
- Email notifications

✅ **Payroll**
- Auto salary calculation
- PF/ESIC auto-calculation
- TDS computation
- PDF payslip generation
- Bulk processing

✅ **PF/ESIC Automation**
- ECR CSV file generation
- UAN validation
- Challan tracking
- Monthly reminders

✅ **Support Tickets**
- Multi-category tickets
- Conversation threads
- Assignment workflow
- Email notifications

✅ **Notifications**
- In-app notifications
- Email (NodeMailer)
- SMS (Twilio)
- WhatsApp (Twilio)

## 📝 Important Notes

1. **Security**: Change all secret keys before production
2. **Email**: Configure Gmail App Password for emails
3. **SMS**: Twilio is optional but recommended
4. **MongoDB**: Use strong passwords and proper authentication
5. **CORS**: Update FRONTEND_URL in .env for production
6. **File Uploads**: Monitor uploads folder size

## 🔍 Troubleshooting

**MongoDB Connection Error**
- Ensure MongoDB is running
- Check connection string in .env
- Verify network access (for Atlas)

**Email Not Sending**
- Verify Gmail App Password
- Check EMAIL_HOST and EMAIL_PORT
- Enable "Less secure app access" (not recommended) or use App Passwords

**JWT Error**
- Ensure JWT_SECRET is at least 32 characters
- Check token in Authorization header

**File Upload Error**
- Verify upload directories exist
- Check file size limits in .env
- Ensure proper file permissions

## 📞 API Documentation

All API endpoints are documented in:
- Postman Collection: `SmartPayrollSystem_Postman_Collection.json`
- README: `server/README.md`

## 🎯 Production Deployment Checklist

Before deploying to production:

- [ ] Change all secret keys
- [ ] Use environment-specific .env files
- [ ] Enable HTTPS/SSL
- [ ] Set up proper CORS
- [ ] Configure proper MongoDB with authentication
- [ ] Set up logging (Winston, Morgan)
- [ ] Enable rate limiting
- [ ] Set up monitoring (PM2, New Relic)
- [ ] Configure backups
- [ ] Add unit and integration tests
- [ ] Set up CI/CD pipeline

## 🚀 Ready to Use!

Your Smart Payroll System is now ready! Start by:
1. Running the seed script
2. Logging in with admin credentials
3. Creating employees
4. Testing all features with Postman

Happy coding! 🎉
