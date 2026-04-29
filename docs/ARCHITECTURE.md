# Workflow Management System - Demo Guide

## 🎯 Project Overview

A **centralized, cloud-integrated workflow management system** designed for manufacturing companies that consolidate operations from multiple Google Sheets into a single, role-based dashboard.

### Key Features:

✅ Unified Dashboard with Real-time Updates
✅ Role-Based Access Control (Employee, Manager, Admin)
✅ Task Management with Deadline Tracking
✅ Google Sheets Integration & Sync
✅ Employee Performance Analytics
✅ Department-wise Analytics
✅ Search Across All Data
✅ Alert & Notification System

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                           │
│                    (React Dashboard)                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ • Dashboard      • Analytics    • Task Details           │  │
│  │ • Team View      • Search       • Settings               │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ REST API / WebSocket
┌────────────────────────▼────────────────────────────────────────┐
│              APPLICATION LAYER (Node.js/Express)                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ • Auth Service      • Task Service     • Analytics       │  │
│  │ • User Service      • Notification     • Sheets Sync     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                   └─ Business Logic & Validation                │
└────────────────────────┬────────────────────────────────────────┘
                         │ Database Queries
┌────────────────────────▼────────────────────────────────────────┐
│                  DATA LAYER (MongoDB/PostgreSQL)                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ • Users    • Tasks      • Analytics   • Configurations  │  │
│  │ • Roles    • Departments • Feedback   • History         │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
         │
         ├─ Google Sheets API (Sync Layer)
         │  └─ CRM | Production | Store | Commercial | After Sales
         │
         └─ External Services
            └─ Email Notifications | SMS Alerts | Webhooks
```

---

## 📊 Data Flow Architecture

### Complete End-to-End Workflow:

```
1. CRM Department
   └─ Customer Order Entry (Google Sheets)
      └─ System pulls data via API
      └─ Creates TASK-001 in Dashboard
      └─ Manager assigns to Production

2. Production Department
   └─ Production Schedule Setup (TASK-002)
   └─ Raw Material Requisition (TASK-003)
   └─ System tracks progress
   └─ Deadline alerts sent

3. Store Department
   └─ Material availability check
   └─ Dispatch & Logistics
   └─ Real-time inventory updates

4. Commercial Department
   └─ Invoice Generation
   └─ Payment Verification
   └─ Terms & Conditions

5. After Sales Service
   └─ Delivery Confirmation
   └─ Customer Support
   └─ Feedback Collection

6. Analytics & Reporting
   └─ Real-time performance metrics
   └─ Department-wise KPIs
   └─ Employee productivity scores
```

---

## 🔐 Role-Based Access Control

### 1. **Employee Role**

- View assigned tasks only
- Update task status (Pending → In Progress → Completed)
- Add notes/comments on tasks
- View personal performance metrics
- Cannot assign tasks or modify configurations

### 2. **Manager Role**

- View all tasks in their department
- Assign tasks to employees
- Update task deadlines
- Track team performance
- Generate team reports
- Create new tasks
- Cannot access admin settings

### 3. **Admin Role**

- Full system access
- Manage users and roles
- Configure Google Sheets sync
- System-wide analytics
- Manage departments
- Override any task
- System settings & configurations

---

## 📱 User Interface Components

### Dashboard Page

```
┌─ Header (Profile, Notifications)
├─ Stats Cards (Total, Pending, In Progress, Completed, Overdue)
├─ Filter Buttons (All, Pending, In Progress, Completed)
├─ Task Cards Grid
│  ├─ Task ID & Priority Badge
│  ├─ Title & Description
│  ├─ Department Tag
│  ├─ Deadline Countdown
│  ├─ Status Badge
│  ├─ Action Buttons (View, Update)
│  └─ Visual Indicators (Color coded by priority)
└─ Department Performance Section
   └─ Completion Rate Cards
```

### Analytics Dashboard

```
├─ Overall Completion Rate
├─ On-Time Delivery %
├─ Avg Task Duration
├─ Active Tasks Count
├─ Department Performance Table
├─ Top Employee Performance Cards
├─ Timeline Analytics (30-day view)
└─ Risk Assessment & Alerts
```

---

## 🔌 API Endpoints

### Authentication

```
POST   /api/auth/login              - User login
POST   /api/auth/signup             - New user registration
GET    /api/auth/verify             - Token verification
```

### Tasks

```
GET    /api/tasks                   - Get all tasks (with filters)
GET    /api/tasks/:id               - Get task details
POST   /api/tasks                   - Create new task
PUT    /api/tasks/:id               - Update task
PATCH  /api/tasks/:id/status        - Update task status only
DELETE /api/tasks/:id               - Delete task
GET    /api/tasks/department/:dept  - Get tasks by department
GET    /api/tasks/user/:userId      - Get user's assigned tasks
```

### Users

```
GET    /api/users                   - Get all users
GET    /api/users/:id               - Get user details
```

### Analytics

```
GET    /api/analytics/summary        - Overall metrics summary
GET    /api/analytics/department-stats - Department performance
GET    /api/analytics/employee-performance - Employee metrics
```

### Google Sheets Integration

```
POST   /api/sheets/sync             - Trigger manual sync
GET    /api/sheets/config           - Sheet configuration
GET    /api/sheets/health           - Integration health check
```

---

## 📊 Sample Data Structure

### Users

```json
{
  "id": 1,
  "name": "Raj Kumar",
  "email": "raj.kumar@manufacturing.com",
  "role": "admin",
  "department": "IT",
  "tasksCompleted": 145,
  "completionRate": 98.5
}
```

### Tasks

```json
{
  "id": "TASK-001",
  "title": "Process Customer Order",
  "status": "in_progress",
  "priority": "high",
  "assignedTo": 2,
  "deadline": "2024-11-20T17:00:00Z",
  "department": "CRM",
  "relatedTasks": ["TASK-002"]
}
```

### Departments

```json
{
  "id": 1,
  "name": "CRM",
  "head": 2,
  "sheetsId": "1a2B3c4D5e6F7g8H9i0J",
  "sheetName": "CRM",
  "employees": [2, 10],
  "completionRate": 92.5
}
```

---

## 🔄 Google Sheets Sync Mechanism

### How It Works:

1. **Scheduled Sync** (Every 15 minutes)

   ```
   Google Sheets → Google Sheets API → Backend → Database → Frontend
   ```

2. **Bi-directional Sync**
   - Data flows from Sheets to Dashboard
   - Updates from Dashboard sync back to Sheets
   - Conflict resolution: Dashboard takes precedence

3. **Sync Configuration**

   ```
   CRM Sheet: A1:G100 → Maps to CRM tasks
   Production: B5:H200 → Maps to Production tasks
   Store: C10:E80 → Maps to Inventory
   Commercial: D5:F75 → Maps to Finance
   After Sales: E5:H60 → Maps to Support tickets
   ```

4. **Data Transformation**
   ```
   Sheet Row → JSON Object → Task Record → Dashboard Display
   ```

---

## 🎨 Color Coding System

### Priority Levels

- 🔴 **HIGH**: Red (#f44336) - Critical, immediate action
- 🟠 **MEDIUM**: Orange (#ff9800) - Important, within deadlines
- 🟢 **LOW**: Green (#4caf50) - Can be scheduled later

### Status Indicators

- ⏳ **PENDING**: Yellow (#ffc107) - Not started
- 🔵 **IN PROGRESS**: Blue (#2196f3) - Currently being worked
- ✅ **COMPLETED**: Green (#4caf50) - Task finished
- 🚨 **OVERDUE**: Red (#f44336) - Deadline passed

### Department Colors

- CRM: Purple (#667eea)
- Production: Purple (#764ba2)
- Store: Pink (#f093fb)
- Commercial: Blue (#4facfe)
- Service: Green (#43e97b)

---

## ⚡ Advanced Features

### 1. Smart Notifications

- Deadline approaching (24 hours before)
- Task overdue alerts
- Dependent task blocking notifications
- Status change confirmations

### 2. Intelligent Search

- Full-text search across all sheets
- Filter by status, priority, department, assignee
- Date range filters
- Custom search operators

### 3. Workflow Automation

- Auto-assign based on capacity
- Cascading task creation
- Auto-status updates based on dependencies
- Recurring tasks support

### 4. Performance Insights

- Individual employee KPIs
- Department benchmarking
- Trend analysis
- Predictive delay warnings

### 5. Integration Capabilities

- Slack notifications
- Email summaries
- Calendar sync
- Webhook integration

---

## 🚀 Setup & Deployment

### Frontend Setup

```bash
cd frontend
npm install
npm run dev          # Development
npm run build        # Production build
```

### Backend Setup

```bash
cd backend
npm install
npm run dev          # With hot reload
npm start            # Production
```

### Environment Variables (.env)

```
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
GOOGLE_SHEETS_ID=your-sheets-id
GOOGLE_API_KEY=your-api-key
DB_URI=mongodb://localhost:27017/workflow
SYNC_INTERVAL=15
```

---

## 📈 Performance Metrics & KPIs

### System Level

- Average response time: < 200ms
- Task sync latency: < 30 seconds
- Dashboard load time: < 2 seconds

### User Level

- Task completion rate (%)
- Average task duration (days)
- On-time delivery %
- Task reassignment rate

### Department Level

- Overall completion %
- Average turnaround time
- Overdue tasks count
- Resource utilization

---

## 🔒 Security Features

1. **JWT Authentication** - Stateless token-based auth
2. **Role-Based Access Control** - Field-level permissions
3. **Data Encryption** - TLS for transit, encryption at rest
4. **Audit Logging** - Track all changes
5. **Rate Limiting** - API throttling
6. **Input Validation** - XSS & SQL injection prevention

---

## 📞 Support & Maintenance

### Monitoring

- Error tracking via logging
- Performance monitoring
- Health check endpoints
- Alert thresholds

### Backup Strategy

- Daily automated backups
- Point-in-time recovery
- Backup verification
- Disaster recovery plan

---

## Next Steps

1. **Deploy Backend** on AWS/Azure/GCP
2. **Configure Google Sheets** API credentials
3. **Set up Database** (MongoDB/PostgreSQL)
4. **Deploy Frontend** on Vercel/Netlify
5. **Configure Email Service** for notifications
6. **Integrate Slack** for team notifications
7. **Enable Analytics** tracking
8. **Load Test** the system
