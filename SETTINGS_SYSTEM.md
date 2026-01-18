# Company Settings System - Production Grade

## Overview
The Settings System allows admins to dynamically configure all payroll-related parameters without modifying code or environment variables. All settings are stored in the database and include complete audit trails.

## Features Implemented

### ✅ Backend Complete
1. **CompanySettings Model** - Production-grade model with:
   - 9 major setting categories
   - 50+ configurable parameters
   - Built-in validation (min/max ranges)
   - Audit trail (change history with user tracking)
   - Automatic default settings creation

2. **Settings Controller** - Full CRUD operations:
   - GET all settings (flat or structured)
   - UPDATE by category (granular control)
   - UPDATE all settings at once
   - GET change history with pagination
   - RESET to default settings
   - Admin-only access control

3. **Settings Routes** - RESTful API:
   - `/api/v1/settings` - Get/Update all settings
   - `/api/v1/settings/pf-esic` - PF/ESIC rates
   - `/api/v1/settings/salary-components` - HRA%, allowances
   - `/api/v1/settings/tax` - Professional tax, TDS
   - `/api/v1/settings/attendance` - Late marks, overtime
   - `/api/v1/settings/leave` - Leave quotas, carry forward
   - `/api/v1/settings/payroll` - Payment cycles, modes
   - `/api/v1/settings/bonus` - Bonus configurations
   - `/api/v1/settings/notifications` - Email/SMS/WhatsApp
   - `/api/v1/settings/compliance` - Codes, minimum wages
   - `/api/v1/settings/history` - Change audit trail
   - `/api/v1/settings/reset` - Reset to defaults

4. **Payroll Integration** - Dynamic calculations:
   - PF/ESIC rates from settings (not hardcoded)
   - Late mark penalties from settings
   - Professional tax from settings
   - Gratuity percentage from settings
   - All future payrolls use current settings

5. **Seed Integration** - Automatic setup:
   - Default settings created for new company
   - No manual configuration required

### 🔧 Setting Categories

#### 1. PF/ESIC Settings (`pfEsicSettings`)
```javascript
{
  pfEmployeeRate: 0.12,           // 12% (0-100% range)
  pfEmployerRate: 0.12,           // 12%
  pfWageCeiling: 15000,           // ₹15,000
  esicEmployeeRate: 0.0075,       // 0.75%
  esicEmployerRate: 0.0325,       // 3.25%
  esicWageCeiling: 21000,         // ₹21,000
  pfApplicableFromDay1: false,
  esicApplicableFromDay1: false
}
```

#### 2. Salary Components (`salaryComponentSettings`)
```javascript
{
  hraPercentage: 40,              // 40% of Basic (0-100%)
  conveyanceAllowance: 1600,      // ₹1,600 fixed
  medicalAllowancePercentage: 5,  // 5% of Basic
  specialAllowancePercentage: 10, // 10% of Basic
  gratuityPercentage: 4.81        // 4.81% of Basic
}
```

#### 3. Tax Settings (`taxSettings`)
```javascript
{
  professionalTaxAmount: 200,     // ₹200 per month
  professionalTaxApplicable: true,
  tdsApplicable: false,
  tdsThreshold: 250000            // ₹2.5 lakhs annual
}
```

#### 4. Attendance Settings (`attendanceSettings`)
```javascript
{
  lateMarkThresholdMinutes: 15,   // 15 minutes grace
  lateMarkPenaltyAmount: 100,     // ₹100 per late mark
  halfDayThresholdHours: 4,       // 4 hours minimum
  fullDayMinimumHours: 8,         // 8 hours full day
  overtimeEnabled: true,
  overtimeRateMultiplier: 1.5,    // 1.5x pay
  geofenceEnabled: false,
  geofenceRadiusMeters: 200       // 200 meters
}
```

#### 5. Leave Settings (`leaveSettings`)
```javascript
{
  casualLeavePerYear: 12,         // 12 days
  sickLeavePerYear: 12,           // 12 days
  earnedLeavePerYear: 15,         // 15 days
  maternityLeaveDays: 180,        // 6 months
  paternityLeaveDays: 7,          // 7 days
  carryForwardEnabled: true,
  maxCarryForwardDays: 30,        // 30 days max
  encashmentEnabled: true,
  maxEncashmentDays: 15           // 15 days max
}
```

#### 6. Payroll Settings (`payrollSettings`)
```javascript
{
  payrollCycleDay: 1,             // 1st of month
  payrollProcessingDay: 1,        // 1st of month
  salaryPaymentMode: 'bank_transfer',
  autoGeneratePayslips: true,
  autoSendPayslipEmails: false,
  includeEmployerContributionsInCTC: true
}
```

#### 7. Bonus Settings (`bonusSettings`)
```javascript
{
  annualBonusEnabled: false,
  annualBonusPercentage: 8.33,    // 8.33% (1 month)
  performanceBonusEnabled: false,
  festivalBonusEnabled: false
}
```

#### 8. Notification Settings (`notificationSettings`)
```javascript
{
  emailNotificationsEnabled: true,
  smsNotificationsEnabled: false,
  whatsappNotificationsEnabled: false,
  notifyOnLeaveApplication: true,
  notifyOnPayrollGeneration: true,
  notifyOnAttendanceRegularization: true
}
```

#### 9. Compliance Settings (`complianceSettings`)
```javascript
{
  labourWelfareFundApplicable: false,
  labourWelfareFundAmount: 0,
  minimumWages: 15000,            // ₹15,000
  providentFundCode: 'DL/12345',
  esicCode: 'ESI-123456',
  panNumber: 'AAAAA0000A',
  tanNumber: 'BBBB00000B'
}
```

## API Usage Examples

### Get All Settings
```http
GET /api/v1/settings
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "settings": {
      "_id": "...",
      "companyId": "...",
      "pfEsicSettings": { ... },
      "salaryComponentSettings": { ... },
      "taxSettings": { ... },
      "attendanceSettings": { ... },
      "leaveSettings": { ... },
      "payrollSettings": { ... },
      "bonusSettings": { ... },
      "notificationSettings": { ... },
      "complianceSettings": { ... },
      "changeHistory": [],
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

### Update PF/ESIC Settings
```http
PUT /api/v1/settings/pf-esic
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "pfEmployeeRate": 0.12,
  "pfEmployerRate": 0.13,
  "pfWageCeiling": 15000,
  "reason": "Updated employer PF contribution to 13% as per new policy"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "PF/ESIC settings updated successfully",
  "data": {
    "settings": {
      "pfEmployeeRate": 0.12,
      "pfEmployerRate": 0.13,
      "pfWageCeiling": 15000,
      "esicEmployeeRate": 0.0075,
      "esicEmployerRate": 0.0325,
      "esicWageCeiling": 21000,
      "pfApplicableFromDay1": false,
      "esicApplicableFromDay1": false
    }
  }
}
```

### Update Salary Components
```http
PUT /api/v1/settings/salary-components
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "hraPercentage": 50,
  "conveyanceAllowance": 2000,
  "reason": "Updated HRA to 50% and conveyance to ₹2000 for metro cities"
}
```

### Update Attendance Settings
```http
PUT /api/v1/settings/attendance
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "lateMarkThresholdMinutes": 10,
  "lateMarkPenaltyAmount": 150,
  "overtimeRateMultiplier": 2.0,
  "reason": "Stricter attendance policy from Q4 2024"
}
```

### Get Change History
```http
GET /api/v1/settings/history?page=1&limit=10
Authorization: Bearer <admin-token>
```

**Response:**
```json
{
  "status": "success",
  "results": 2,
  "data": {
    "history": [
      {
        "modifiedBy": {
          "_id": "...",
          "name": "Admin User",
          "email": "admin@techcorp.com"
        },
        "modifiedAt": "2024-11-02T10:30:00.000Z",
        "changes": {
          "pfEsicSettings.pfEmployerRate": {
            "old": 0.12,
            "new": 0.13
          }
        },
        "reason": "Updated employer PF contribution to 13% as per new policy"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 2,
      "pages": 1
    }
  }
}
```

### Reset to Default Settings
```http
POST /api/v1/settings/reset
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "reason": "Reverting to standard configuration"
}
```

## Security Features

### ✅ Admin-Only Access
- All update/delete operations require `admin` role
- Read operations accessible to all authenticated users
- JWT token-based authentication
- Company-scoped data (auto-filtered by companyId from token)

### ✅ Input Validation
- Min/Max range validation on all numeric fields
- Enum validation for dropdown fields
- Mongoose schema-level validation
- Pre-save hooks for complex validations

### ✅ Audit Trail
- Every change tracked with:
  - User who made the change
  - Timestamp of change
  - Old vs new values
  - Reason for change
- Complete change history queryable
- Immutable history (append-only)

## Integration with Payroll

### Before (Hardcoded)
```javascript
// Old way - values hardcoded in config
const pfEmployee = pfWage * config.PF_EMPLOYEE_RATE; // 0.12
const lateDeduction = lateMarks * 100; // ₹100 fixed
```

### After (Dynamic)
```javascript
// New way - values from database settings
const companySettings = await CompanySettings.getByCompanyId(companyId);
const pfEmployee = pfWage * companySettings.pfEsicSettings.pfEmployeeRate;
const lateDeduction = lateMarks * companySettings.attendanceSettings.lateMarkPenaltyAmount;
```

### Benefits
1. **No Code Changes** - Admins can update rates without developer intervention
2. **Real-time Effect** - Changes apply to next payroll generation immediately
3. **Historical Accuracy** - Past payrolls remain unchanged (immutable)
4. **Audit Compliance** - Who changed what and when
5. **Multi-company Support** - Different settings per company

## Database Schema

### Indexes
```javascript
companyId: 1  // Fast lookup by company
```

### Constraints
- `companyId`: Required, unique (one settings document per company)
- Rate fields: 0-1 range (0-100%)
- Percentage fields: 0-100 range
- All amounts: >= 0 (non-negative)

### Methods
```javascript
// Instance methods
settings.recordChange(userId, changes, reason)  // Track changes
settings.getAllSettings()                        // Get flat structure

// Static methods
CompanySettings.getByCompanyId(companyId)       // Get or create settings
```

## Testing the System

### 1. Test Default Creation
```bash
npm run seed
# Check: Company settings created automatically
```

### 2. Test Settings Retrieval
```bash
# Login as admin
POST /api/v1/auth/login
{ "email": "admin@techcorp.com", "password": "admin123" }

# Get settings
GET /api/v1/settings
```

### 3. Test Settings Update
```bash
PUT /api/v1/settings/pf-esic
{
  "pfEmployeeRate": 0.11,
  "reason": "Testing update"
}
```

### 4. Test Payroll Integration
```bash
# Generate payroll - should use new settings
POST /api/v1/payroll/generate
{
  "employeeId": "...",
  "month": 11,
  "year": 2024
}

# Check payroll - PF should be calculated with 11% rate
```

### 5. Test Audit Trail
```bash
GET /api/v1/settings/history
# Should show the change made in step 3
```

## Next Steps for Frontend

### Pages to Create
1. **Settings Dashboard** (`/settings`)
   - Tab-based navigation for each category
   - View current settings
   - Edit button (admin only)

2. **Settings Edit Form** (per category)
   - Form with all fields
   - Validation (min/max ranges)
   - Reason field (required for changes)
   - Preview changes before save

3. **Change History** (`/settings/history`)
   - Table showing all changes
   - Filters: date range, changed by
   - Export to CSV

### Sample Frontend Code Structure
```typescript
// types/settings.ts
export interface PfEsicSettings {
  pfEmployeeRate: number;
  pfEmployerRate: number;
  pfWageCeiling: number;
  esicEmployeeRate: number;
  esicEmployerRate: number;
  esicWageCeiling: number;
  pfApplicableFromDay1: boolean;
  esicApplicableFromDay1: boolean;
}

export interface CompanySettings {
  pfEsicSettings: PfEsicSettings;
  salaryComponentSettings: SalaryComponentSettings;
  // ... other categories
}

// api/settings.api.ts
export const settingsApi = {
  getSettings: () => axios.get('/settings'),
  updatePfEsic: (data) => axios.put('/settings/pf-esic', data),
  getHistory: (params) => axios.get('/settings/history', { params }),
  // ... other endpoints
};

// pages/settings/SettingsPage.tsx
// Tabs component with forms for each category
```

## Environment Variables (Still Used)

These remain in `.env` as system-level configs (not company-specific):
```env
PORT=5000
MONGODB_URI=...
JWT_SECRET=...
EMAIL_HOST=...
TWILIO_ACCOUNT_SID=...
```

Company-specific configs now in database:
- ✅ PF/ESIC rates
- ✅ Salary component percentages
- ✅ Late mark penalties
- ✅ Leave quotas
- ✅ Professional tax amounts
- ✅ All other payroll parameters

## Production Considerations

### ✅ Implemented
- Input validation with ranges
- Audit trail for compliance
- Admin-only access control
- Automatic default creation
- Company-scoped data
- Change history pagination

### 🔄 Recommended Enhancements
1. **Settings Versioning** - Track settings effective from date
2. **Approval Workflow** - Multi-level approval for critical changes
3. **Settings Templates** - Save/load configuration presets
4. **Bulk Import/Export** - CSV/Excel support
5. **Settings Comparison** - Compare current vs historical
6. **Email Notifications** - Alert on critical changes
7. **Settings Lock** - Prevent changes during payroll processing

## Summary

**Backend: 100% Complete ✅**
- Model: Production-grade with validation
- Controller: Full CRUD with audit trails
- Routes: RESTful API with proper auth
- Integration: Payroll uses dynamic settings
- Seed: Auto-creates default settings

**Frontend: Not Started ❌**
- Needs settings management UI
- Forms for each category
- Change history viewer
- Admin access control

**Impact: 🚀 Game Changer**
- No more code changes for rate updates
- Self-service for admins
- Full audit compliance
- Multi-company ready
- Production-grade implementation
