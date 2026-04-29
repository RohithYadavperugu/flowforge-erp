# Setup Guide - Complete Installation & Deployment

## 📋 Prerequisites

- **Node.js** v16+
- **npm** or **yarn**
- **Git**
- **Google Cloud Project** (for Sheets API)
- **MongoDB** or **PostgreSQL** (optional for demo)

---

## 🚀 Quick Start (5 minutes)

### 1. Clone & Navigate

```bash
cd workflow-management-demo
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
PORT=5000
NODE_ENV=development
JWT_SECRET=demo-secret-key-change-in-production
GOOGLE_SHEETS_ID=your-sheets-id
GOOGLE_API_KEY=your-api-key
EOF

# Start backend
npm run dev
# Expected output: ✅ Server running on http://localhost:5000
```

### 3. Frontend Setup (New Terminal)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
# Expected output: ✅ http://localhost:3000
```

### 4. Open Browser

```
Visit: http://localhost:3000
Login: priya.sharma@manufacturing.com
Password: demo
```

---

## 🔧 Detailed Setup Instructions

### Backend Configuration

#### Step 1: Install Node.js

**Windows:**

```powershell
# Using Chocolatey
choco install nodejs

# Or download from https://nodejs.org/
```

**macOS:**

```bash
brew install node
```

**Linux (Ubuntu):**

```bash
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt install -y nodejs
```

#### Step 2: Backend Package Installation

```bash
cd backend
npm install

# Expected packages:
# - express: Web framework
# - cors: Cross-origin support
# - jsonwebtoken: Authentication
# - dotenv: Environment variables
# - googleapis: Google Sheets API
# - mongoose: MongoDB ODM (optional)
```

#### Step 3: Environment Configuration

```bash
# Create .env file
cp .env.example .env  # if exists
# Or create manually:
cat > .env << EOF
# Server
PORT=5000
NODE_ENV=development

# Security
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRY=24h

# Database (optional)
DB_TYPE=mongodb  # or postgresql
MONGODB_URI=mongodb://localhost:27017/workflow
PGHOST=localhost
PGPORT=5432
PGDATABASE=workflow

# Google Sheets
GOOGLE_SHEETS_ID=your-google-sheets-id
GOOGLE_API_KEY=your-google-api-key
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Services
SENDGRID_API_KEY=your-sendgrid-key  # for email
SLACK_WEBHOOK_URL=your-slack-webhook  # for notifications

# Sync
SYNC_INTERVAL=900  # 15 minutes in seconds
LOG_LEVEL=debug
EOF
```

#### Step 4: Start Backend

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# With logging
NODE_ENV=development npm run dev
```

**Expected Console Output:**

```
✅ Server running on http://localhost:5000
Connected to MongoDB: Yes
Google Sheets API: Connected
JWT Secret: Set
Sync Interval: 900s
```

**Test Backend is Running:**

```bash
curl http://localhost:5000/api/health
# Response: {"status":"API is running","timestamp":"..."}
```

---

### Frontend Configuration

#### Step 1: Install Dependencies

```bash
cd frontend
npm install

# Expected packages:
# - react: UI framework
# - react-dom: React DOM rendering
# - axios: HTTP client
# - date-fns: Date formatting
# - vite: Build tool
```

#### Step 2: Create Configuration

```bash
# Create .env file
cat > .env << EOF
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=WorkFlow Management System
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=development
EOF
```

#### Step 3: Update API Service

**File:** `src/services/apiService.js` (create if not exists)

```javascript
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const apiService = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
apiService.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiService;
```

#### Step 4: Start Frontend

```bash
# Development mode
npm run dev

# Expected output:
# ✅ http://localhost:3000

# Production build
npm run build
# Output: dist/

# Preview production build
npm run preview
```

---

## 🔐 Google Sheets Integration Setup

### Prerequisites

1. Google Cloud Project
2. Sheets API enabled
3. Service Account created
4. Credentials JSON file

### Step-by-Step Setup

#### 1. Create Google Cloud Project

```
1. Go to: https://console.cloud.google.com/
2. Click: "Create Project"
3. Name: "WorkFlow Management"
4. Click: Create
```

#### 2. Enable Google Sheets API

```
1. Search: "Google Sheets API"
2. Click: "Enable"
3. Wait for confirmation
```

#### 3. Create Service Account

```
1. Go to: "Service Accounts" in sidebar
2. Click: "Create Service Account"
3. Name: "workflow-system"
4. Click: "Create and Continue"
5. Grant Role: "Editor"
6. Click: "Continue"
7. Click: "Done"
```

#### 4. Create and Download Credentials

```
1. Click: Service account created
2. Go to: "Keys" tab
3. Click: "Add Key" → "Create new key"
4. Choose: "JSON"
5. Click: "Create"
6. Save: credentials.json to backend folder
```

#### 5. Configure Backend

```bash
# Copy credentials
cp credentials.json backend/config/

# Update .env
GOOGLE_CREDENTIALS_PATH=./config/credentials.json
GOOGLE_SHEETS_ID=1a2B3c4D5e6F7g8H9i0J
```

#### 6. Share Google Sheet with Service Account

```
1. Open: Your Google Sheet
2. Share with: email from credentials.json
3. Permission: Editor
```

#### 7. Test Connection

```bash
# Create test script: backend/test-sheets.js
const { google } = require('googleapis');
const sheets = google.sheets('v4');

const auth = require('./config/credentials.json');

async function testConnection() {
  try {
    const response = await sheets.spreadsheets.get({
      spreadsheetId: process.env.GOOGLE_SHEETS_ID,
      auth
    });
    console.log('✅ Connected:', response.data.properties.title);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testConnection();

# Run: node test-sheets.js
```

---

## 🗄️ Database Setup (Optional)

### MongoDB Setup

#### Local MongoDB

```bash
# Windows (Chocolatey)
choco install mongodb-community

# macOS
brew tap mongodb/brew
brew install mongodb-community

# Linux (Ubuntu)
sudo apt-get install -y mongodb-org

# Start service
sudo systemctl start mongod
```

#### MongoDB Atlas (Cloud)

```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up: Create account
3. Create: Free cluster (M0)
4. Network Access: Add IP 0.0.0.0/0
5. Database User: Create user
6. Connection: Copy connection string
7. Update .env:
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/workflow
```

#### Test Connection

```bash
mongosh --uri "mongodb://localhost:27017"
# Should connect successfully
```

### PostgreSQL Setup

#### Local PostgreSQL

```bash
# macOS
brew install postgresql
brew services start postgresql

# Linux
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql

# Windows
# Download from: https://www.postgresql.org/download/windows/
```

#### Initialize Database

```bash
# Create database
createdb workflow_db

# Create user
createuser workflow_user

# Set password
psql -U postgres
\password workflow_user

# Update .env:
PGHOST=localhost
PGPORT=5432
PGDATABASE=workflow_db
PGUSER=workflow_user
```

---

## 🧪 Testing the Installation

### Test Backend

```bash
# 1. Health check
curl http://localhost:5000/api/health

# 2. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"priya.sharma@manufacturing.com","password":"demo"}'

# 3. Get tasks (use token from login)
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer {token}"
```

### Test Frontend

```
1. Open: http://localhost:3000
2. Login: priya.sharma@manufacturing.com / demo
3. Should see: Dashboard with tasks
4. Check Console: No errors
```

### Test API Response

```
1. Open DevTools (F12)
2. Go to: Network tab
3. Perform action: Click "View Details"
4. Check: API call successful (200 status)
5. Verify: Data displayed correctly
```

---

## 🐳 Docker Setup (Optional)

### Docker Compose

```yaml
# docker-compose.yml
version: "3.8"

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      NODE_ENV: development
      MONGODB_URI: mongodb://mongo:27017/workflow
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      VITE_API_URL: http://localhost:5000/api

  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### Run with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop
docker-compose down
```

---

## 📤 Production Deployment

### Build for Production

```bash
# Frontend
cd frontend
npm run build
# Creates: dist/ folder

# Backend
cd backend
# No build needed, already in ES5 compatible form
```

### Deploy to Vercel (Frontend)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel

# Follow prompts to connect to GitHub
# Auto-deploys on push
```

### Deploy to AWS (Backend)

```bash
# Using EC2
1. Create EC2 instance (Ubuntu)
2. SSH into instance
3. Install Node.js
4. Clone repository
5. Configure .env
6. Start with PM2:
   npm install -g pm2
   pm2 start server.js --name "workflow-api"
   pm2 startup
   pm2 save
```

### Deploy with Docker

```bash
# Push to Docker Hub
docker build -t username/workflow-backend:latest ./backend
docker push username/workflow-backend:latest

# Run on server
docker run -d \
  -p 5000:5000 \
  -e NODE_ENV=production \
  -e PORT=5000 \
  username/workflow-backend:latest
```

---

## 🔍 Troubleshooting

### "Cannot find module" Error

```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### CORS Error

```bash
# Check: Backend CORS configuration
# In server.js:
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### Database Connection Error

```bash
# Check MongoDB is running:
ps aux | grep mongod

# Or check MongoDB URI:
mongosh --uri "mongodb://localhost:27017"
```

### Port Already in Use

```bash
# macOS/Linux: Find process using port
lsof -i :5000

# Kill process:
kill -9 <PID>

# Windows: Use different port
# Update .env: PORT=5001
```

### Google Sheets API Error

```bash
# Verify:
1. API enabled in Cloud Console
2. Service account has access
3. Spreadsheet shared with service account
4. Credentials file valid
```

---

## ✅ Verification Checklist

```
□ Node.js installed (v16+)
□ Backend dependencies installed
□ Frontend dependencies installed
□ .env files created
□ Backend running on :5000
□ Frontend running on :3000
□ Can login successfully
□ Dashboard loads without errors
□ API calls working (DevTools)
□ Analytics calculating correctly
□ Search functionality working
□ Task status updates working
□ Google Sheets connected (if applicable)
□ No console errors
□ Performance acceptable (<200ms API response)
```

---

## 📞 Support Resources

- Backend API: http://localhost:5000/api/health
- Frontend App: http://localhost:3000
- API Documentation: See API_REFERENCE.md
- Demo Script: See DEMO_SCRIPT.md
- Workflows: See WORKFLOWS.md
