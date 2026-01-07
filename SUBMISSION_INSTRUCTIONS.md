# Submission Instructions

## 📧 Email Submission Details

**To**: manav@maplsteels.com  
**Subject**: Slack Clone Assessment Submission  
**Deadline**: January 7th, 2025

## ✅ Submission Checklist

### 1. Source Code (Mandatory)
- [x] Complete source code ready
- [x] Backend (NestJS/JavaScript)
- [x] Frontend (React)
- [ ] **TODO**: Create private GitHub repository
- [ ] **TODO**: Repository name: `slack-clone-backend-<your-name>` or `slack-clone-fullstack-<your-name>`
- [ ] **TODO**: Add manav@maplsteels.com as collaborator

### 2. README.md (Mandatory) ✅
- [x] Project overview
- [x] Tech stack & versions
- [x] Setup instructions (local)
- [x] Environment variables
- [x] Architecture decisions (brief)
- [x] Assumptions & limitations
- [x] What would be improved with more time

### 3. Demo Proof (Mandatory)
- [x] Frontend UI created
- [x] Backend API running
- [x] Real-time features working
- [ ] **TODO**: Record 2-5 minute screen recording showing:
  - Login
  - Channel list
  - Sending & receiving messages
  - Real-time behavior (use 2 browser windows)

**Recording Guide**: See `DEMO_GUIDE.md`

### 4. API Documentation (Backend Only) ✅
- [x] Swagger/OpenAPI at http://localhost:3000/api
- [x] Covers Auth endpoints
- [x] Covers Channels endpoints
- [x] Covers Messaging events (WebSocket)

### 5. Design Notes (Senior Level) ✅
- [x] DESIGN.md file exists
- [x] Real-time flow documented
- [x] Scaling approach explained
- [x] Tradeoffs documented

## 🚀 Pre-Submission Steps

### Step 1: Initialize Git Repository

```bash
cd /Users/apple/Documents/projects/slack-clone

# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Slack Clone Backend + Frontend

- Complete NestJS backend with WebSocket support
- React frontend with real-time messaging
- PostgreSQL database integration
- Redis pub/sub for scalability
- Swagger API documentation
- Docker setup included"

# Create .gitignore if not exists
cat > .gitignore << EOF
node_modules/
dist/
.env
*.log
.DS_Store
coverage/
.nyc_output
EOF

git add .gitignore
git commit -m "Add .gitignore"
```

### Step 2: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `slack-clone-backend-<your-name>` (replace with your name)
3. Set to **Private**
4. **DO NOT** initialize with README (we already have one)
5. Click "Create repository"

### Step 3: Push to GitHub

```bash
# Add remote (replace <your-username> and <repo-name>)
git remote add origin https://github.com/<your-username>/<repo-name>.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 4: Add Collaborator

1. Go to your repository on GitHub
2. Click "Settings" → "Collaborators"
3. Click "Add people"
4. Add: `manav@maplsteels.com`
5. Send invitation

### Step 5: Record Demo Video

Follow `DEMO_GUIDE.md` to create a 2-5 minute recording showing:
- Login flow
- Channel list
- Sending messages
- Real-time behavior (2 browsers)

Upload to:
- YouTube (unlisted) OR
- Loom OR
- Google Drive (if you must, but GitHub + video link preferred)

### Step 6: Prepare Submission Email

Use this template:

```
Subject: Slack Clone Assessment Submission

Dear Hiring Manager,

I am submitting my Slack Clone assessment for your review.

Repository: https://github.com/<your-username>/<repo-name>
Demo Video: <your-video-link>

Key Features Implemented:
✅ JWT-based authentication (login/register)
✅ Workspace & channel management
✅ Real-time messaging with WebSocket (Socket.IO)
✅ Redis pub/sub for horizontal scalability
✅ Read receipts & typing indicators
✅ Rate limiting (100 req/min)
✅ Docker setup with docker-compose
✅ Complete React frontend UI
✅ Swagger API documentation

Tech Stack:
- Backend: NestJS (JavaScript), PostgreSQL, Redis, Socket.IO
- Frontend: React, Vite, Socket.IO Client
- Infrastructure: Docker, Docker Compose

Repository Contents:
- Complete source code (backend + frontend)
- Comprehensive README.md with setup instructions
- DESIGN.md with architecture decisions and tradeoffs
- DEMO_GUIDE.md for testing
- Swagger API docs available at /api endpoint
- Docker setup for easy deployment

Quick Start:
1. Backend: npm install && npm start (runs on port 3000)
2. Frontend: cd frontend && npm install && npm run dev (runs on port 5173)
3. Access: http://localhost:5173 (UI) and http://localhost:3000/api (API docs)

The demo video shows all required features including login, channel management, 
real-time messaging, and instant message delivery across multiple clients.

Please let me know if you need any additional information or clarification.

Best regards,
[Your Name]
[Your Email]
[Your Phone Number]
```

## ⚠️ Important Reminders

### DO:
- ✅ Use private GitHub repository
- ✅ Add manav@maplsteels.com as collaborator
- ✅ Include demo video link
- ✅ Ensure README is comprehensive
- ✅ Test everything before submitting

### DON'T:
- ❌ Send ZIP files
- ❌ Use Google Drive links for code
- ❌ Skip README.md
- ❌ Skip demo video
- ❌ Include sensitive data (.env files)

## 🧪 Final Testing Before Submission

Run these commands to verify everything works:

```bash
# Test Backend
cd /Users/apple/Documents/projects/slack-clone
npm start
# Should see: "Application is running on: http://localhost:3000"
# Visit: http://localhost:3000/api (Swagger docs)

# Test Frontend (in new terminal)
cd frontend
npm run dev
# Should see: "Local: http://localhost:5173"
# Visit: http://localhost:5173 (UI)

# Test Real-time (open 2 browser windows)
# 1. Login in window 1
# 2. Create workspace and channel
# 3. Login in window 2 (different account)
# 4. Join same channel
# 5. Send message from window 1 → should appear instantly in window 2
```

## 📋 Submission Summary

Once you've completed all steps, you should have:

1. ✅ Private GitHub repository with complete code
2. ✅ manav@maplsteels.com added as collaborator
3. ✅ Demo video (2-5 minutes) uploaded and link ready
4. ✅ Email prepared with all links

**Send the email to**: manav@maplsteels.com  
**Deadline**: January 7th, 2025

Good luck! 🚀
