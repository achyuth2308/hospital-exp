# Smart Hospital Management System - Frontend Structure

## 7. Frontend Page & Module Structure

### 7.1 Public Website (Patient-Facing)

```
public-website/src/
├── components/
│   ├── common/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Modal.jsx
│   │   └── LoadingSpinner.jsx
│   ├── home/
│   │   ├── HeroSection.jsx
│   │   ├── ServicesSection.jsx
│   │   └── TestimonialsSection.jsx
│   └── appointment/
│       ├── DoctorCard.jsx
│       ├── SlotPicker.jsx
│       └── BookingForm.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── AboutPage.jsx
│   ├── DepartmentsPage.jsx
│   ├── DoctorsPage.jsx
│   ├── DoctorDetailPage.jsx
│   ├── AppointmentBookingPage.jsx
│   ├── ContactPage.jsx
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   └── patient/
│       ├── DashboardPage.jsx
│       ├── AppointmentsPage.jsx
│       ├── MedicalHistoryPage.jsx
│       ├── PrescriptionsPage.jsx
│       ├── LabResultsPage.jsx
│       └── ProfilePage.jsx
├── services/
│   ├── api.js              # Axios instance
│   ├── authService.js
│   ├── appointmentService.js
│   ├── doctorService.js
│   └── patientService.js
├── store/
│   ├── index.js
│   ├── authSlice.js
│   └── appointmentSlice.js
├── hooks/
│   ├── useAuth.js
│   └── useAppointments.js
├── utils/
│   ├── constants.js
│   ├── validators.js
│   └── formatters.js
├── styles/
│   ├── globals.css
│   └── variables.css
├── App.jsx
└── main.jsx
```

### 7.2 Staff Portal (HIS)

```
staff-portal/src/
├── components/
│   ├── common/
│   │   ├── Sidebar.jsx
│   │   ├── Header.jsx
│   │   ├── DataTable.jsx
│   │   ├── KPICard.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── Modal.jsx
│   │   ├── ConfirmDialog.jsx
│   │   └── LoadingOverlay.jsx
│   ├── charts/
│   │   ├── LineChart.jsx
│   │   ├── BarChart.jsx
│   │   └── PieChart.jsx
│   └── forms/
│       ├── PatientForm.jsx
│       ├── AppointmentForm.jsx
│       └── PrescriptionForm.jsx
├── modules/
│   ├── auth/
│   │   ├── pages/
│   │   │   └── LoginPage.jsx
│   │   ├── components/
│   │   │   └── LoginForm.jsx
│   │   └── services/
│   │       └── authService.js
│   ├── admin/
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── UsersPage.jsx
│   │   │   ├── DepartmentsPage.jsx
│   │   │   ├── ConfigurationPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   └── AuditLogsPage.jsx
│   │   ├── components/
│   │   │   ├── UserTable.jsx
│   │   │   ├── UserForm.jsx
│   │   │   └── RevenueChart.jsx
│   │   └── services/
│   │       └── adminService.js
│   ├── doctor/
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── AppointmentsPage.jsx
│   │   │   ├── ConsultationPage.jsx
│   │   │   ├── PatientHistoryPage.jsx
│   │   │   ├── PrescriptionsPage.jsx
│   │   │   └── LabResultsPage.jsx
│   │   ├── components/
│   │   │   ├── AppointmentQueue.jsx
│   │   │   ├── ConsultationForm.jsx
│   │   │   ├── PrescriptionBuilder.jsx
│   │   │   └── LabOrderForm.jsx
│   │   └── services/
│   │       └── doctorService.js
│   ├── receptionist/
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── PatientsPage.jsx
│   │   │   ├── AppointmentsPage.jsx
│   │   │   ├── CheckInPage.jsx
│   │   │   ├── TokenQueuePage.jsx
│   │   │   └── BillingPage.jsx
│   │   ├── components/
│   │   │   ├── PatientRegistrationForm.jsx
│   │   │   ├── AppointmentBookingForm.jsx
│   │   │   ├── TokenDisplay.jsx
│   │   │   ├── InvoiceGenerator.jsx
│   │   │   └── PaymentForm.jsx
│   │   └── services/
│   │       └── receptionistService.js
│   └── lab/
│       ├── pages/
│       │   ├── DashboardPage.jsx
│       │   ├── PendingTestsPage.jsx
│       │   ├── MyTestsPage.jsx
│       │   └── UploadResultPage.jsx
│       ├── components/
│       │   ├── TestQueue.jsx
│       │   └── ResultUploadForm.jsx
│       └── services/
│           └── labService.js
├── layouts/
│   ├── AuthLayout.jsx
│   └── DashboardLayout.jsx
├── services/
│   └── api.js
├── store/
│   ├── index.js
│   ├── authSlice.js
│   └── uiSlice.js
├── hooks/
│   ├── useAuth.js
│   ├── useRoleGuard.js
│   └── usePolling.js
├── utils/
│   ├── constants.js
│   ├── rolePermissions.js
│   └── formatters.js
├── routes/
│   ├── index.jsx
│   ├── AdminRoutes.jsx
│   ├── DoctorRoutes.jsx
│   ├── ReceptionistRoutes.jsx
│   └── LabRoutes.jsx
├── App.jsx
└── main.jsx
```

### 7.3 Page Routing

| Path | Component | Role Access |
|------|-----------|-------------|
| **Staff Portal** |
| `/login` | LoginPage | Public |
| `/admin/dashboard` | AdminDashboard | Admin |
| `/admin/users` | UsersPage | Admin |
| `/admin/departments` | DepartmentsPage | Admin |
| `/admin/reports` | ReportsPage | Admin |
| `/admin/audit` | AuditLogsPage | Admin |
| `/doctor/dashboard` | DoctorDashboard | Doctor |
| `/doctor/appointments` | AppointmentsPage | Doctor |
| `/doctor/consultation/:id` | ConsultationPage | Doctor |
| `/doctor/patients/:id` | PatientHistoryPage | Doctor |
| `/receptionist/dashboard` | ReceptionistDashboard | Receptionist |
| `/receptionist/patients` | PatientsPage | Receptionist |
| `/receptionist/checkin` | CheckInPage | Receptionist |
| `/receptionist/billing` | BillingPage | Receptionist |
| `/lab/dashboard` | LabDashboard | Lab Technician |
| `/lab/pending` | PendingTestsPage | Lab Technician |
| `/lab/upload/:id` | UploadResultPage | Lab Technician |
| **Public Website** |
| `/` | HomePage | Public |
| `/about` | AboutPage | Public |
| `/departments` | DepartmentsPage | Public |
| `/doctors` | DoctorsPage | Public |
| `/book-appointment` | AppointmentPage | Public/Patient |
| `/login` | LoginPage | Public |
| `/patient/dashboard` | PatientDashboard | Patient |
| `/patient/appointments` | MyAppointments | Patient |
| `/patient/history` | MedicalHistory | Patient |
