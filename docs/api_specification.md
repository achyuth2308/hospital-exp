# Smart Hospital Management System - API Specification

## 6. API Specification (Role-Wise)

### 6.1 Authentication APIs

| Endpoint | Method | Access | Description |
|----------|--------|--------|-------------|
| `/api/auth/login` | POST | Public | Login with email/password |
| `/api/auth/register` | POST | Public | Patient self-registration |
| `/api/auth/refresh` | POST | Authenticated | Refresh access token |
| `/api/auth/logout` | POST | Authenticated | Invalidate tokens |
| `/api/auth/forgot-password` | POST | Public | Request password reset |
| `/api/auth/reset-password` | POST | Public | Reset password with token |

### 6.2 Admin APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/admin/users/list` | GET | List all users with filters |
| `/api/admin/users/create` | POST | Create new user with role |
| `/api/admin/users/{id}/update` | PUT | Update user details |
| `/api/admin/users/{id}/deactivate` | PATCH | Soft delete user |
| `/api/admin/departments/list` | GET | List departments |
| `/api/admin/departments/create` | POST | Create department |
| `/api/admin/departments/{id}/update` | PUT | Update department |
| `/api/admin/config/fees/update` | PUT | Update consultation fees |
| `/api/admin/config/gst/update` | PUT | Update GST settings |
| `/api/admin/reports/daily` | GET | Daily summary report |
| `/api/admin/reports/revenue` | GET | Revenue analytics |
| `/api/admin/audit/logs` | GET | View audit logs |

### 6.3 Receptionist APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/receptionist/patients/register` | POST | Register walk-in patient |
| `/api/receptionist/patients/search` | GET | Search patients |
| `/api/receptionist/appointments/list` | GET | Today's appointments |
| `/api/receptionist/appointments/book` | POST | Book appointment |
| `/api/receptionist/appointments/{id}/checkin` | PATCH | Check-in patient |
| `/api/receptionist/appointments/{id}/cancel` | PATCH | Cancel appointment |
| `/api/receptionist/tokens/generate` | POST | Generate queue token |
| `/api/receptionist/tokens/current` | GET | Current token status |
| `/api/receptionist/billing/generate` | POST | Generate invoice |
| `/api/receptionist/billing/payment/process` | POST | Process payment |
| `/api/receptionist/billing/receipt/{id}/pdf` | GET | Download receipt PDF |

### 6.4 Doctor APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/doctor/appointments/today` | GET | Today's appointments |
| `/api/doctor/appointments/{id}/start` | PATCH | Start consultation |
| `/api/doctor/appointments/{id}/complete` | PATCH | Complete consultation |
| `/api/doctor/patients/{id}/history` | GET | Full patient history |
| `/api/doctor/consultations/create` | POST | Create consultation record |
| `/api/doctor/prescriptions/create` | POST | Create prescription |
| `/api/doctor/prescriptions/{id}/pdf` | GET | Download prescription PDF |
| `/api/doctor/lab/order` | POST | Order lab tests |
| `/api/doctor/lab/results/{patientId}` | GET | View patient lab results |
| `/api/doctor/schedule/update` | PUT | Update availability |
| `/api/doctor/followup/schedule` | POST | Schedule follow-up |

### 6.5 Lab Technician APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/lab/tests/pending` | GET | List pending tests |
| `/api/lab/tests/assigned` | GET | My assigned tests |
| `/api/lab/tests/{id}/start` | PATCH | Mark test in progress |
| `/api/lab/results/upload` | POST | Upload result PDF |
| `/api/lab/results/{id}/complete` | PATCH | Mark test completed |
| `/api/lab/catalog/list` | GET | Available test types |

### 6.6 Patient APIs (Public Website)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/patient/profile` | GET | View own profile |
| `/api/patient/profile/update` | PUT | Update profile |
| `/api/patient/appointments/book` | POST | Book appointment |
| `/api/patient/appointments/list` | GET | My appointments |
| `/api/patient/appointments/{id}/cancel` | PATCH | Cancel appointment |
| `/api/patient/history/consultations` | GET | My consultations |
| `/api/patient/history/prescriptions` | GET | My prescriptions |
| `/api/patient/history/lab-results` | GET | My lab results |
| `/api/patient/bills` | GET | My invoices |

### 6.7 Public APIs (No Auth)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/public/departments` | GET | List departments |
| `/api/public/doctors` | GET | List doctors |
| `/api/public/doctors/{id}` | GET | Doctor profile |
| `/api/public/doctors/{id}/slots` | GET | Available appointment slots |

### 6.8 Dashboard APIs

| Endpoint | Method | Access | Description |
|----------|--------|--------|-------------|
| `/api/dashboard/admin/stats` | GET | Admin | Admin KPIs |
| `/api/dashboard/doctor/stats` | GET | Doctor | Doctor KPIs |
| `/api/dashboard/receptionist/stats` | GET | Receptionist | Receptionist KPIs |
| `/api/dashboard/lab/stats` | GET | Lab Tech | Lab KPIs |

---

## API Request/Response Standards

### Authentication Header
```
Authorization: Bearer <jwt_token>
```

### Standard Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Standard Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input provided",
    "details": [ ... ]
  }
}
```

### Pagination Format
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```
