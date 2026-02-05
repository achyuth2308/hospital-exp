# Smart Hospital Management System - Deployment Checklist

## 11. Deployment Readiness Checklist

### 11.1 Environment Configuration

| Item | Status | Notes |
|------|--------|-------|
| **Environment Variables** |
| [ ] `DATABASE_URL` | | MySQL connection string |
| [ ] `JWT_SECRET` | | Strong random secret (256-bit) |
| [ ] `JWT_EXPIRY` | | Token expiration (e.g., 15m) |
| [ ] `REFRESH_TOKEN_EXPIRY` | | Refresh expiry (e.g., 7d) |
| [ ] `PORT` | | Server port |
| [ ] `NODE_ENV` | | production |
| [ ] `CORS_ORIGINS` | | Allowed frontend URLs |
| **Security** |
| [ ] No hardcoded credentials | | All secrets in env vars |
| [ ] HTTPS configured | | SSL certificates |
| [ ] Rate limiting enabled | | Prevent abuse |

### 11.2 Database Readiness

| Item | Notes |
|------|-------|
| [ ] All migrations executed | Run `npm run migrate` |
| [ ] Indexes created | Performance optimization |
| [ ] Seed data prepared | Admin user, departments, test catalog |
| [ ] Backup strategy defined | Daily automated backups |
| [ ] Connection pooling configured | Handle concurrent requests |

### 11.3 Backend Checklist

| Item | Notes |
|------|-------|
| [ ] All API routes tested | Postman collection / test suite |
| [ ] Error handling consistent | Standardized error responses |
| [ ] Input validation complete | All endpoints validated |
| [ ] Role middleware verified | Access control working |
| [ ] Audit logging active | All mutations logged |
| [ ] PDF generation working | Prescriptions, receipts |
| [ ] Health check endpoint | `/api/health` returns 200 |

### 11.4 Frontend Checklist

| Item | Notes |
|------|-------|
| [ ] Production build succeeds | `npm run build` |
| [ ] Environment variables set | API URLs, config |
| [ ] Role-based routing tested | Each role sees correct pages |
| [ ] Form validations complete | All forms validated |
| [ ] Loading states implemented | Spinners, skeletons |
| [ ] Error boundaries added | Graceful error handling |
| [ ] Mobile responsive | All breakpoints tested |

### 11.5 Integration Verification

| Workflow | Test Status |
|----------|-------------|
| [ ] Patient registration → Login | |
| [ ] Appointment booking → Check-in → Consultation | |
| [ ] Prescription creation → PDF download | |
| [ ] Lab order → Result upload → Doctor review | |
| [ ] Invoice → Mock payment → Receipt | |
| [ ] All dashboards loading real-time data | |

### 11.6 Documentation

| Document | Location |
|----------|----------|
| [ ] API documentation | `/docs/api_specification.md` |
| [ ] Database schema | `/docs/database_schema.md` |
| [ ] Environment setup guide | `/docs/setup.md` |
| [ ] User manual per role | `/docs/user_guides/` |

### 11.7 Mock Payment Gateway Note

> [!IMPORTANT]
> **Payment Gateway Status: MOCKED**
> 
> The payment module uses a mock gateway for testing purposes.
> - Simulates: INITIATED → SUCCESS / FAILED states
> - Stores transactions in database
> - Generates receipts
> 
> **For production with real payments:**
> Replace `mockPaymentService.js` with Razorpay/Stripe integration.
> Integration points are clearly marked with `// TODO: PAYMENT_GATEWAY` comments.

---

### 11.8 Pre-Deployment Commands

```bash
# Backend
cd backend
npm install --production
npm run migrate
npm run seed
npm run test
npm start

# Public Website
cd public-website
npm install
npm run build
# Deploy dist/ to static hosting

# Staff Portal
cd staff-portal
npm install
npm run build
# Deploy dist/ to static hosting
```

### 11.9 Post-Deployment Verification

| Check | Command/Action |
|-------|----------------|
| Backend health | `curl https://api.hospital.com/api/health` |
| Admin login | Login with seeded admin credentials |
| All dashboards | Verify KPIs loading |
| API response times | < 200ms for dashboard endpoints |
| Error rate | Monitor first 24 hours |
