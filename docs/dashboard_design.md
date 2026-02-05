# Smart Hospital Management System - Dashboard & Real-Time Design

## 8. Dashboard & Real-Time Data Design

### 8.1 Admin Dashboard

**KPI Cards:**
| Metric | Source | Update Frequency |
|--------|--------|------------------|
| Total Patients (Today) | `patients` table | Real-time |
| Active Appointments | `appointments` WHERE date=today | Real-time |
| Revenue Today | `payments` WHERE date=today | Real-time |
| Pending Lab Tests | `lab_order_items` WHERE status=pending | Real-time |

**Charts:**
- **Line Chart**: Daily appointments trend (last 30 days)
- **Bar Chart**: Revenue by department (current month)
- **Pie Chart**: Appointment status distribution (today)

**Tables:**
- Recent activities (audit log excerpt)
- Today's appointments summary by doctor

---

### 8.2 Doctor Dashboard

**KPI Cards:**
| Metric | Description |
|--------|-------------|
| Today's Appointments | Total booked for today |
| Completed | Consultations finished |
| In Queue | Checked-in, waiting |
| Pending Lab Reviews | Lab results to review |

**Charts:**
- **Line Chart**: My consultations trend (last 7 days)
- **Pie Chart**: Patient type distribution (new vs follow-up)

**Tables:**
- Live appointment queue with patient details
- Recent prescriptions issued

---

### 8.3 Receptionist Dashboard

**KPI Cards:**
| Metric | Description |
|--------|-------------|
| Walk-ins Today | Registered today |
| Appointments Today | Total booked |
| Checked-in | Waiting for consultation |
| Bills Generated | Invoices created today |

**Charts:**
- **Bar Chart**: Appointments by doctor (today)
- **Line Chart**: Daily patient registrations (last 7 days)

**Tables:**
- Current token queue
- Pending payments

**Live Features:**
- Token display board (auto-refresh)
- Real-time check-in notifications

---

### 8.4 Lab Technician Dashboard

**KPI Cards:**
| Metric | Description |
|--------|-------------|
| Pending Tests | Awaiting processing |
| My Assigned | Assigned to me |
| Completed Today | Finished today |
| Urgent | Priority = STAT/URGENT |

**Charts:**
- **Bar Chart**: Tests by type (today)
- **Pie Chart**: Status distribution

**Tables:**
- Pending tests queue with priority indicators
- Recently completed tests

---

### 8.5 Patient Dashboard (Public Website)

**KPI Cards:**
| Metric | Description |
|--------|-------------|
| Upcoming Appointments | Scheduled ahead |
| Past Visits | Historical consultations |
| Pending Reports | Lab results awaited |
| Outstanding Bills | Unpaid invoices |

**Tables:**
- My appointments (upcoming & past)
- Recent prescriptions
- Lab results

---

## 8.6 Real-Time Implementation

### Polling Strategy (Recommended)
```javascript
// Poll every 30 seconds for dashboard stats
const POLL_INTERVAL = 30000;

useEffect(() => {
  const fetchStats = async () => {
    const data = await dashboardService.getStats();
    setStats(data);
  };
  
  fetchStats();
  const interval = setInterval(fetchStats, POLL_INTERVAL);
  return () => clearInterval(interval);
}, []);
```

### WebSocket Alternative (Optional)
```javascript
// Socket events for real-time updates
socket.on('appointment:checked_in', updateQueue);
socket.on('lab:result_uploaded', updatePendingReviews);
socket.on('payment:received', updateRevenue);
```

### Backend Endpoint Design
```javascript
// GET /api/dashboard/admin/stats
{
  "todayPatients": 45,
  "activeAppointments": 23,
  "todayRevenue": 125000,
  "pendingLabTests": 12,
  "trends": {
    "appointments": [/* last 30 days */],
    "revenue": [/* last 30 days */]
  }
}
```
