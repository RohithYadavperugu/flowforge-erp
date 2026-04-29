# API Reference Documentation

## Base URL

```
Development: http://localhost:5000/api
Production: https://api.workflow-system.com/api
```

## Authentication

### Login

**Endpoint:** `POST /auth/login`

**Request:**

```json
{
  "email": "priya.sharma@manufacturing.com",
  "password": "demo"
}
```

**Response (Success - 200):**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "name": "Priya Sharma",
    "email": "priya.sharma@manufacturing.com",
    "role": "manager",
    "department": "CRM"
  }
}
```

**Response (Error - 401):**

```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

### Token Verification

**Endpoint:** `GET /auth/verify`

**Headers:**

```
Authorization: Bearer {token}
```

**Response (Success - 200):**

```json
{
  "success": true,
  "user": {
    "id": 2,
    "email": "priya.sharma@manufacturing.com",
    "role": "manager"
  }
}
```

---

## Tasks API

### Get All Tasks

**Endpoint:** `GET /tasks`

**Query Parameters:**

- `status` (optional): `pending`, `in_progress`, `completed`
- `priority` (optional): `low`, `medium`, `high`
- `department` (optional): Department name

**Example:**

```
GET /tasks?status=pending&priority=high&department=CRM
```

**Response (200):**

```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "id": "TASK-001",
      "title": "Process Customer Order",
      "status": "in_progress",
      "priority": "high",
      "assignedTo": 2,
      "deadline": "2024-11-20T17:00:00Z",
      "department": "CRM"
    }
  ]
}
```

---

### Get Task Details

**Endpoint:** `GET /tasks/:id`

**Example:**

```
GET /tasks/TASK-001
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "TASK-001",
    "title": "Process Customer Order #CRM-2024-001",
    "description": "Review and validate customer order",
    "status": "in_progress",
    "priority": "high",
    "assignedTo": 2,
    "assignedToUser": {
      "id": 2,
      "name": "Priya Sharma",
      "email": "priya.sharma@manufacturing.com",
      "role": "manager"
    },
    "createdBy": 1,
    "createdByUser": {
      "id": 1,
      "name": "Raj Kumar",
      "email": "raj.kumar@manufacturing.com",
      "role": "admin"
    },
    "deadline": "2024-11-20T17:00:00Z",
    "createdAt": "2024-11-15T09:30:00Z",
    "startedAt": "2024-11-15T10:15:00Z",
    "completedAt": null,
    "sheetLink": "CRM#A1:G50",
    "notes": "Customer: ABC Corp, Qty: 5000 units",
    "attachments": ["order-form.pdf", "payment-proof.pdf"],
    "relatedTasks": ["TASK-002"]
  }
}
```

---

### Create Task

**Endpoint:** `POST /tasks`

**Request:**

```json
{
  "title": "Process Customer Order",
  "description": "Review and validate customer order for bulk purchase",
  "assignedTo": 2,
  "department": "CRM",
  "deadline": "2024-11-20T17:00:00Z",
  "priority": "high"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "TASK-011",
    "title": "Process Customer Order",
    "status": "pending",
    "priority": "high",
    "assignedTo": 2,
    "createdBy": 1,
    "deadline": "2024-11-20T17:00:00Z",
    "createdAt": "2024-11-20T14:00:00Z"
  }
}
```

---

### Update Task

**Endpoint:** `PUT /tasks/:id`

**Request:**

```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "notes": "Customer approved the order",
  "attachments": ["approval.pdf"]
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": { ... }
}
```

---

### Update Task Status

**Endpoint:** `PATCH /tasks/:id/status`

**Request:**

```json
{
  "status": "completed"
}
```

**Valid Statuses:** `pending`, `in_progress`, `completed`

**Response (200):**

```json
{
  "success": true,
  "message": "Task status updated to completed",
  "data": {
    "id": "TASK-001",
    "status": "completed",
    "completedAt": "2024-11-19T16:45:00Z"
  }
}
```

---

### Delete Task

**Endpoint:** `DELETE /tasks/:id`

**Response (200):**

```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { ... }
}
```

---

### Get Tasks by Department

**Endpoint:** `GET /tasks/department/:dept`

**Example:**

```
GET /tasks/department/CRM
```

**Response (200):**

```json
{
  "success": true,
  "department": "CRM",
  "count": 8,
  "data": [ ... ]
}
```

---

### Get User Tasks

**Endpoint:** `GET /tasks/user/:userId`

**Example:**

```
GET /tasks/user/2
```

**Response (200):**

```json
{
  "success": true,
  "userId": "2",
  "total": 8,
  "grouped": {
    "pending": [...],
    "in_progress": [...],
    "completed": [...]
  },
  "data": [ ... ]
}
```

---

## Users API

### Get All Users

**Endpoint:** `GET /users`

**Response (200):**

```json
{
  "success": true,
  "count": 8,
  "data": [ ... ]
}
```

---

### Get User Details

**Endpoint:** `GET /users/:id`

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 2,
    "name": "Priya Sharma",
    "email": "priya.sharma@manufacturing.com",
    "role": "manager",
    "department": "CRM",
    "tasksCompleted": 102,
    "completionRate": 96.2
  }
}
```

---

## Analytics API

### Get Summary Metrics

**Endpoint:** `GET /analytics/summary`

**Response (200):**

```json
{
  "success": true,
  "data": {
    "totalTasks": 43,
    "completedTasks": 27,
    "inProgressTasks": 12,
    "pendingTasks": 4,
    "overdueTasks": 2,
    "completionRate": "89.4"
  }
}
```

---

### Get Department Statistics

**Endpoint:** `GET /analytics/department-stats`

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "department": "CRM",
      "totalTasks": 8,
      "completedTasks": 7,
      "completionRate": "92.5",
      "overdueTasks": 0
    },
    {
      "department": "Production",
      "totalTasks": 12,
      "completedTasks": 10,
      "completionRate": "88.3",
      "overdueTasks": 1
    }
  ]
}
```

---

### Get Employee Performance

**Endpoint:** `GET /analytics/employee-performance`

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": 5,
      "name": "Vikram Singh",
      "department": "Production",
      "tasksCompleted": 156,
      "completionRate": 97.8
    },
    {
      "id": 1,
      "name": "Raj Kumar",
      "department": "IT",
      "tasksCompleted": 145,
      "completionRate": 98.5
    }
  ]
}
```

---

## Google Sheets Integration API

### Sync Data

**Endpoint:** `POST /sheets/sync`

**Request:**

```json
{
  "sheetIds": ["1a2B3c4D5e6F", "2b3C4d5E6f7G"],
  "force": false
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Google Sheets sync initiated",
  "data": {
    "sheetsId": "abc123xyz",
    "syncedAt": "2024-11-20T15:30:00Z",
    "recordsProcessed": 50,
    "status": "completed"
  }
}
```

---

### Get Sheet Configuration

**Endpoint:** `GET /sheets/config`

**Response (200):**

```json
{
  "success": true,
  "data": {
    "sheets": [
      {
        "name": "CRM",
        "range": "A1:G100",
        "columns": ["Customer", "Email", "Phone", "Company", "Value", "Status"],
        "lastSync": "2024-11-20T15:30:00Z"
      }
    ],
    "syncFrequency": "15 minutes",
    "nextSyncAt": "2024-11-20T16:00:00Z"
  }
}
```

---

### Check Integration Health

**Endpoint:** `GET /sheets/health`

**Response (200):**

```json
{
  "success": true,
  "data": {
    "apiConnected": true,
    "spreadsheetAccess": true,
    "lastSyncStatus": "completed"
  }
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": "Missing required fields"
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "error": "Invalid token"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "error": "You do not have permission to access this resource"
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": "Task not found"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": "Internal Server Error"
}
```

---

## Rate Limiting

**Default Limits:**

- 100 requests per minute for standard users
- 1000 requests per minute for admins
- 10 requests per second per IP

**Headers Returned:**

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1637423400
```

---

## Common Use Cases

### Get User's Pending Tasks

```bash
curl -X GET "http://localhost:5000/api/tasks/user/2" \
  -H "Authorization: Bearer {token}"
```

### Create New Task

```bash
curl -X POST "http://localhost:5000/api/tasks" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Task",
    "assignedTo": 2,
    "department": "CRM",
    "deadline": "2024-11-25T17:00:00Z",
    "priority": "high"
  }'
```

### Update Task Status

```bash
curl -X PATCH "http://localhost:5000/api/tasks/TASK-001/status" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed"
  }'
```

### Get Department Analytics

```bash
curl -X GET "http://localhost:5000/api/analytics/department-stats" \
  -H "Authorization: Bearer {token}"
```
