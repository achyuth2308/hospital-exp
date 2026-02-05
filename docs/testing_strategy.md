# Smart Hospital Management System - Testing Strategy

## 10. Testing Strategy

### 10.1 Backend Testing

#### Unit Tests (Jest)
```
backend/tests/unit/
├── services/
│   ├── authService.test.js
│   ├── patientService.test.js
│   ├── appointmentService.test.js
│   ├── prescriptionService.test.js
│   ├── labService.test.js
│   └── billingService.test.js
└── utils/
    ├── validators.test.js
    └── formatters.test.js
```

**Coverage Target:** 80%+ for all service modules

#### API Tests (Supertest)
```
backend/tests/api/
├── auth.test.js           # Login, register, token refresh
├── admin.test.js          # Admin endpoints
├── appointments.test.js   # Booking, check-in workflows
├── prescriptions.test.js  # Prescription CRUD
├── lab.test.js            # Lab order, upload flows
└── billing.test.js        # Invoice, payment flows
```

**Key Test Scenarios:**
| Test | Description |
|------|-------------|
| Auth - Invalid Login | Wrong credentials return 401 |
| Auth - Token Expiry | Expired JWT rejected |
| Role Guard - Unauthorized | Doctor cannot access admin routes |
| Appointment Flow | Book → Check-in → Complete |
| Lab Flow | Order → Assign → Upload → Complete |
| Billing Flow | Generate → Pay → Receipt |

#### Role-Based Access Tests
```javascript
describe('Role Authorization', () => {
  it('Admin can access /admin/users', async () => {...});
  it('Doctor cannot access /admin/users', async () => {...});
  it('Receptionist cannot access /doctor/prescriptions', async () => {...});
  it('Lab Tech cannot access /billing', async () => {...});
  it('Patient can only view own data', async () => {...});
});
```

---

### 10.2 Frontend Testing

#### Component Tests (Vitest + React Testing Library)
```
staff-portal/src/__tests__/
├── components/
│   ├── DataTable.test.jsx
│   ├── KPICard.test.jsx
│   └── StatusBadge.test.jsx
└── modules/
    ├── auth/LoginForm.test.jsx
    ├── doctor/PrescriptionBuilder.test.jsx
    └── receptionist/PaymentForm.test.jsx
```

#### Route Protection Tests
```javascript
describe('Protected Routes', () => {
  it('redirects unauthenticated to login', () => {...});
  it('admin routes accessible only to admin', () => {...});
  it('doctor routes accessible only to doctors', () => {...});
});
```

#### Form Validation Tests
```javascript
describe('Patient Registration Form', () => {
  it('validates required fields', () => {...});
  it('validates email format', () => {...});
  it('validates phone number', () => {...});
  it('submits valid data', () => {...});
});
```

---

### 10.3 End-to-End Workflow Tests

#### Workflow 1: Appointment → Consultation
```
1. Patient books appointment via public website
2. Receptionist views appointment in queue
3. Receptionist checks-in patient, token generated
4. Doctor sees patient in queue
5. Doctor starts consultation
6. Doctor records diagnosis, creates prescription
7. Doctor completes consultation
8. Verify: Appointment status = completed
9. Verify: Prescription exists with correct data
```

#### Workflow 2: Lab Test Flow
```
1. Doctor orders lab test during consultation
2. Lab technician sees test in pending queue
3. Lab technician assigns test to self
4. Lab technician uploads result PDF
5. Lab technician marks complete
6. Doctor views result in patient history
7. Verify: Lab order status = completed
8. Verify: Result file accessible
```

#### Workflow 3: Billing Flow
```
1. Receptionist generates invoice (consultation + lab)
2. GST calculated correctly
3. Mock payment initiated
4. Payment marked SUCCESS
5. Receipt PDF generated
6. Verify: Invoice status = paid
7. Verify: PDF downloadable
```

---

### 10.4 Test Commands

```bash
# Backend
npm run test              # All tests
npm run test:unit         # Unit tests only
npm run test:api          # API tests only
npm run test:coverage     # With coverage report

# Frontend
npm run test              # All tests
npm run test:watch        # Watch mode
npm run test:coverage     # Coverage report
```

---

### 10.5 Test Data Seeding

```javascript
// seed/testData.js
const testUsers = {
  admin: { email: 'admin@test.com', password: 'Test@123', role: 'admin' },
  doctor: { email: 'doctor@test.com', password: 'Test@123', role: 'doctor' },
  receptionist: { email: 'reception@test.com', password: 'Test@123', role: 'receptionist' },
  labTech: { email: 'lab@test.com', password: 'Test@123', role: 'lab_technician' },
  patient: { email: 'patient@test.com', password: 'Test@123', role: 'patient' }
};
```
