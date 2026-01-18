# 🎯 Quick Reference - Smart Payroll System v2.0

## 🚀 Start Server

```powershell
# Development
cd D:\SmartPayrollSystem\server
$env:NODE_ENV="development"
npm run dev

# Production
$env:NODE_ENV="production"
npm start
```

**URLs**:
- Server: `http://localhost:5000`
- API: `http://localhost:5000/api/v1`
- Health: `http://localhost:5000/health`

---

## 📮 Postman Collection

**File**: `SmartPayrollSystem_Postman_Collection.json`

**Import Steps**:
1. Open Postman
2. Click Import → File
3. Select the JSON file
4. Done! ✅

**Base URL**: Already set to `http://localhost:5000/api/v1`

---

## 🔑 Test Credentials

After running `npm run seed`:

```
Admin:      admin@techcorp.com / admin123
Accountant: accountant@techcorp.com / accountant123
Employee 1: rahul.sharma@techcorp.com / employee123
Employee 2: priya.singh@techcorp.com / employee123
```

---

## 📊 Key Endpoints

### Authentication
```
POST /api/v1/auth/login
POST /api/v1/auth/register
GET  /api/v1/auth/me
POST /api/v1/auth/refresh-token
```

### Employees
```
GET  /api/v1/employees
POST /api/v1/employees
GET  /api/v1/employees/profile/me
POST /api/v1/employees/:id/documents
```

### Attendance
```
POST /api/v1/attendance/clock-in
POST /api/v1/attendance/clock-out
GET  /api/v1/attendance/my-attendance
```

### Payroll
```
POST /api/v1/payroll/generate
POST /api/v1/payroll/bulk-generate
GET  /api/v1/payroll/my-payslips
```

### PF/ESIC
```
POST /api/v1/pf-esic/generate
POST /api/v1/pf-esic/:id/generate-ecr
PUT  /api/v1/pf-esic/:id/challan
```

---

## ☁️ Cloud Storage (URLs Only)

**Frontend uploads → Cloud → Get URL → Send to Backend**

Example:
```json
{
  "profilePicture": "https://res.cloudinary.com/company/image/upload/v1/profiles/photo.jpg",
  "documents": [{
    "type": "aadhar",
    "url": "https://res.cloudinary.com/.../aadhar.pdf"
  }]
}
```

---

## 📝 Logging

```javascript
const logger = require('../config/logger');

// Simple
logger.info('Message', { data });
logger.error('Error', { error: err.message });

// Helpers
logger.logAuth('login', userId, true);
logger.logPayroll('generated', { count: 150 });
logger.logPfEsic('ecr_created', { month, year });
logger.logAttendance('clock_in', employeeId);
```

**Log Files** (when `LOG_FILE=true`):
```
logs/combined-2025-11-01.log
logs/error-2025-11-01.log
```

---

## 🔧 Configuration

**Development**: `.env.development`
**Production**: `.env.production`

**Key Variables**:
```bash
NODE_ENV=development|production
JWT_SECRET=<32-char-secret>
MONGODB_URI=mongodb://...
CORS_ORIGIN=https://frontend.com
LOG_LEVEL=debug|info|warn|error
LOG_FILE=true|false
```

---

## 🧪 Quick Test

```powershell
# 1. Health Check
curl http://localhost:5000/health

# 2. Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@techcorp.com","password":"admin123"}'

# 3. Check logs
# Look in console for colorized output
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `PRODUCTION_READY.md` | Complete production guide |
| `FINAL_SUMMARY.md` | Quick start summary |
| `DEPLOYMENT_CHECKLIST.md` | Deployment steps |
| `POSTMAN_GUIDE.md` | Postman collection guide |
| `README.md` | API documentation |

---

## 🔒 Security Features

✅ JWT Authentication  
✅ Role-based Access Control  
✅ NoSQL Injection Protection  
✅ HTTP Parameter Pollution Protection  
✅ Rate Limiting (100 req/15min)  
✅ Helmet Security Headers  
✅ CORS Protection  
✅ Bcrypt Password Hashing  

---

## ⚡ Production Features

✅ Centralized Config (`config/index.js`)  
✅ Winston Logging (`config/logger.js`)  
✅ Environment Management (dotenv-flow)  
✅ API Versioning (`/api/v1`)  
✅ Cloud Storage (URL-based)  
✅ Graceful Shutdown  
✅ Database Retry Logic  
✅ Health Monitoring  

---

## 🎯 100% Requirements Met

✅ Authentication & Roles  
✅ Employee Dashboard  
✅ Attendance & Leave  
✅ Payroll Processing  
✅ PF/ESIC Automation (ECR, Challan)  
✅ Reports & Analytics  
✅ Support Tickets  
✅ Admin Dashboard  
✅ Notifications (Email, SMS, WhatsApp)  
✅ Production-Grade Security  

---

## 🐛 Common Issues

### Server won't start
```powershell
# Check MongoDB running
# Verify .env file exists
# Check port 5000 is free
```

### 401 Unauthorized
```
# Login again in Postman
# Token saved automatically
```

### 404 Not Found
```
# Check using /api/v1 prefix
# Verify endpoint path
```

---

## 📞 Support

**Check Logs**: `logs/` directory  
**Health**: `http://localhost:5000/health`  
**Docs**: See documentation files above  

---

**Version**: 2.0.0  
**Status**: ✅ Production-Ready  
**All Features**: 100% Complete
