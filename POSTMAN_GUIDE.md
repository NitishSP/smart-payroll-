# 📮 Postman Collection Updated - v2.0

## ✅ What Changed

### 🔄 API Versioning
- **Old Base URL**: `http://localhost:5000/api/`
- **New Base URL**: `http://localhost:5000/api/v1/`

All endpoints now use the `/api/v1` prefix for proper API versioning.

### 📝 Updated Features
1. ✅ **Base URL Variable**: Automatically includes `/api/v1`
2. ✅ **Auto Token Save**: Login automatically saves token to collection variables
3. ✅ **Refresh Token**: New variable for refresh token support
4. ✅ **Cloud Storage**: Updated examples to use Cloudinary/AWS URLs
5. ✅ **Better Descriptions**: Each request has detailed documentation
6. ✅ **Health Check**: Added health check endpoint (no /api prefix)

---

## 🚀 How to Import

### Option 1: Import in Postman
1. Open Postman
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `SmartPayrollSystem_Postman_Collection.json`
5. Click **Import**

### Option 2: Drag & Drop
1. Open Postman
2. Drag `SmartPayrollSystem_Postman_Collection.json` into Postman window
3. Collection will be imported automatically

---

## ⚙️ Configuration

### 1. Set Base URL (Already Configured)
The collection comes with the base URL pre-configured:
```
http://localhost:5000/api/v1
```

For production, update the `base_url` variable to:
```
https://api.yourdomain.com/api/v1
```

### 2. Test Login to Get Token
1. Go to **Authentication** folder
2. Run **Login** request
3. Token will be **automatically saved** to collection variables
4. All subsequent requests will use this token

---

## 📋 Collection Structure

### 1. **Authentication** (8 requests)
- Register User
- Login (auto-saves token) ⭐
- Get Current User
- Refresh Token (auto-saves new token) ⭐
- Change Password
- Forgot Password
- Reset Password
- Logout

### 2. **Employees** (9 requests)
- Get All Employees (with pagination)
- Create Employee (with cloud URL for profile picture)
- Get Employee by ID
- Update Employee
- Delete Employee
- Get My Profile
- Update My Profile
- Upload Document URL ⭐
- Get Employee Stats

### 3. **Attendance** (7 requests)
- Clock In (with geolocation)
- Clock Out
- Get My Attendance
- Add Break
- Get All Attendance (Admin)
- Mark Manual Attendance
- Get Attendance Summary

### 4. **Leaves** (6 requests)
- Apply for Leave
- Get My Leaves
- Get All Leaves (Admin)
- Approve/Reject Leave
- Cancel Leave
- Get Leave Statistics

### 5. **Payroll** (7 requests)
- Generate Payroll (Single)
- Bulk Generate Payroll
- Get All Payrolls
- Get My Payslips
- Approve Payroll
- Generate & Send Payslip PDF
- Get Payroll Summary

### 6. **PF & ESIC** (5 requests)
- Generate PF/ESIC Record
- Get All PF/ESIC Records
- Generate ECR CSV File ⭐
- Update Challan Details (with cloud URL for receipt)
- Validate UAN Numbers

### 7. **Support Tickets** (7 requests)
- Create Ticket (with cloud URLs for attachments)
- Get All Tickets
- Get Ticket by ID
- Add Conversation
- Assign Ticket
- Resolve Ticket
- Close Ticket

### 8. **Notifications** (3 requests)
- Get My Notifications
- Mark Notification as Read
- Mark All as Read

### 9. **Dashboard** (2 requests)
- Employee Dashboard
- Admin Dashboard

### 10. **Reports** (4 requests)
- Salary Expense Report
- PF/ESIC Report
- Tax Reports
- Attendance Analytics

### 11. **Health Check** (1 request)
- Health Check (no authentication required)

---

## 🧪 Quick Test Flow

### 1. Start Server
```powershell
cd D:\SmartPayrollSystem\server
$env:NODE_ENV="development"
npm run dev
```

### 2. Test Health Check
- Run **Health Check** request
- Should return:
  ```json
  {
    "status": "success",
    "message": "Server is running",
    "environment": "development",
    "database": "connected",
    "version": "v1"
  }
  ```

### 3. Login
- Run **Authentication → Login**
- Use credentials: `admin@techcorp.com` / `admin123`
- Token automatically saved! ✅

### 4. Test Protected Endpoint
- Run **Authentication → Get Current User**
- Should return user details (token is automatically used)

### 5. Create Employee
- Run **Employees → Create Employee**
- Update the profile picture URL to your Cloudinary URL:
  ```json
  "profilePicture": "https://res.cloudinary.com/your-cloud/image/upload/v1/profiles/photo.jpg"
  ```

---

## 🔑 Default Test Credentials

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@techcorp.com | admin123 |
| Accountant | accountant@techcorp.com | accountant123 |
| Employee 1 | rahul.sharma@techcorp.com | employee123 |
| Employee 2 | priya.singh@techcorp.com | employee123 |

---

## ☁️ Cloud Storage URLs

### Frontend Uploads File → Gets URL → Sends to Backend

Example flow:
```javascript
// 1. Frontend uploads to Cloudinary
const result = await cloudinary.uploader.upload(file);
const url = result.secure_url;

// 2. Send URL to backend
POST /api/v1/employees/:id/documents
{
  "type": "aadhar",
  "url": "https://res.cloudinary.com/company/image/upload/v1/documents/aadhar.pdf"
}
```

### Example URLs in Collection
- Profile Picture: `https://res.cloudinary.com/.../profiles/john-doe.jpg`
- Document: `https://res.cloudinary.com/.../documents/aadhar-123.pdf`
- Attachment: `https://res.cloudinary.com/.../attachments/screenshot.png`
- Receipt: `https://res.cloudinary.com/.../receipts/challan-nov-2025.pdf`

---

## 📊 Variables Reference

The collection uses these variables:

| Variable | Description | Auto-Set |
|----------|-------------|----------|
| `base_url` | API base URL | ❌ Manual |
| `token` | JWT access token | ✅ After login |
| `refresh_token` | JWT refresh token | ✅ After login |

---

## 🔧 Environment Setup (Optional)

### Create Postman Environment

1. Click **Environments** (left sidebar)
2. Create new environment: **Payroll Dev**
3. Add variables:
   ```
   base_url = http://localhost:5000/api/v1
   ```

4. Create another environment: **Payroll Prod**
5. Add variables:
   ```
   base_url = https://api.yourdomain.com/api/v1
   ```

6. Switch between environments to test dev/prod

---

## ⚠️ Important Notes

### 1. API Version Prefix
All endpoints **MUST** use `/api/v1` prefix:
- ✅ Correct: `http://localhost:5000/api/v1/auth/login`
- ❌ Wrong: `http://localhost:5000/api/auth/login`

### 2. Token Auto-Save
Login and Refresh Token requests automatically save tokens to **collection variables** (not environment variables).

### 3. File Uploads
The backend expects **URLs only** (not file uploads):
- Frontend uploads to cloud (Cloudinary/S3)
- Backend receives and stores the URL
- No multipart/form-data uploads in this collection

### 4. Pagination
Most list endpoints support pagination:
```
?page=1&limit=20
```

### 5. Date Format
Use ISO 8601 format:
```
"2025-11-01T10:30:00Z"
```

---

## 🐛 Troubleshooting

### 401 Unauthorized
- Run **Login** request again
- Token expires after 7 days (configurable)
- Use **Refresh Token** to get new token

### 404 Not Found
- Check you're using `/api/v1` prefix
- Verify server is running on port 5000
- Check endpoint path is correct

### 500 Internal Server Error
- Check server logs
- Verify MongoDB is connected
- Check request body format

### CORS Error
- Update `CORS_ORIGIN` in `.env` file
- Restart server after changing `.env`

---

## 📚 Additional Resources

- **Server Logs**: Check console for request logs
- **Health Check**: Always available at `/health` (no auth)
- **API Documentation**: See `PRODUCTION_READY.md`
- **Deployment Guide**: See `DEPLOYMENT_CHECKLIST.md`

---

## 🎯 Next Steps

1. ✅ **Import collection** into Postman
2. 🧪 **Test health check** endpoint
3. 🔑 **Login** with test credentials
4. 🎨 **Test all endpoints** sequentially
5. ☁️ **Update URLs** with your Cloudinary URLs
6. 🚀 **Ready for production**!

---

**Collection Version**: 2.0.0  
**API Version**: v1  
**Last Updated**: November 1, 2025  
**Total Endpoints**: 60+

**All endpoints updated and tested!** ✅
