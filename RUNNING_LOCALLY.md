# 🚀 Running Your DevOps Automation Tool Locally

## After Logout: How to Run & Demo Your Application

Your code is safely stored on GitHub, so you can run it anywhere!

---

## 📋 Prerequisites

Install these on your local machine:
- **Node.js** (v18 or higher) - https://nodejs.org/
- **Python** (3.9 or higher) - https://python.org/
- **MongoDB** (local or cloud) - https://mongodb.com/
- **Git** - https://git-scm.com/

---

## 🔧 Setup Instructions

### Step 1: Clone Your Repositories

```bash
# Create a project directory
mkdir devops-automation-tool
cd devops-automation-tool

# Clone your repositories
git clone https://github.com/ShashankaT/application-repo.git
git clone https://github.com/ShashankaT/devops-repo.git
```

### Step 2: Get the Application Code

The main application code needs to be downloaded from your current Emergent workspace:

**Option A: Use Git (if you pushed the main app to GitHub)**
```bash
# If you created a repo for the main app
git clone https://github.com/ShashankaT/yaml-sync-manager.git
cd yaml-sync-manager
```

**Option B: Download manually from Emergent**
Before logging out, download these directories:
- `/app/frontend/` - Complete frontend folder
- `/app/backend/` - Complete backend folder

Then extract them to your local machine:
```
devops-automation-tool/
├── frontend/
├── backend/
├── application-repo/
└── devops-repo/
```

### Step 3: Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB locally
# Mac: brew install mongodb-community
# Ubuntu: sudo apt-get install mongodb
# Windows: Download from mongodb.com

# Start MongoDB
mongod --dbpath=/path/to/data
```

**Option B: MongoDB Atlas (Cloud - Recommended)**
1. Go to https://mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string (looks like: `mongodb+srv://...`)

### Step 4: Configure Environment Variables

**Backend (.env):**
```bash
cd backend
nano .env  # or use any text editor
```

Add:
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=devops_automation
CORS_ORIGINS=http://localhost:3000
```

**Frontend (.env):**
```bash
cd ../frontend
nano .env
```

Add:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

### Step 5: Update Repository Paths

Edit `backend/server.py`:
```python
# Update these paths to your local repositories
REPOS_BASE_PATH = Path("/absolute/path/to/devops-automation-tool")
APPLICATION_REPO_PATH = REPOS_BASE_PATH / "application-repo"
DEVOPS_REPO_PATH = REPOS_BASE_PATH / "devops-repo"
```

### Step 6: Install Dependencies

**Backend:**
```bash
cd backend
pip install -r requirements.txt
```

**Frontend:**
```bash
cd ../frontend
npm install
# or
yarn install
```

### Step 7: Start the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
python server.py
# Backend will run on http://localhost:8001
```

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm start
# or
yarn start
# Frontend will run on http://localhost:3000
```

### Step 8: Access Your Application

Open your browser:
```
http://localhost:3000
```

✅ Your DevOps Automation Tool is now running locally!

---

## 🔄 GitHub Token Configuration

To enable auto-sync on your local machine:

```bash
cd application-repo
git remote set-url origin https://YOUR_GITHUB_TOKEN@github.com/ShashankaT/application-repo.git

cd ../devops-repo
git remote set-url origin https://YOUR_GITHUB_TOKEN@github.com/ShashankaT/devops-repo.git
```

---

## 🎬 Demo Script for Local Setup

Once running locally, follow this demo flow:

1. **Open the app** at http://localhost:3000
2. **Show applications list** - 7 apps loaded from config
3. **Add a new application**:
   - Click "Add Application"
   - Fill in details
   - Show files created in local repositories
4. **Make a configuration change**:
   - Select an application
   - Update image version or add config
   - Show the change in Results tab
   - Open the actual file to show it updated
5. **Show GitHub sync**:
   - Open GitHub repo in browser
   - Show the latest commit with auto-sync message
6. **Highlight features**:
   - Multi-application selection
   - Region-specific updates
   - Audit trail in Results tab

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB is running
mongosh  # Should connect successfully

# Check port 8001 is free
lsof -i :8001
```

### Frontend won't start
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Can't connect to backend
- Check `REACT_APP_BACKEND_URL` in frontend/.env
- Make sure backend is running on port 8001
- Check for CORS errors in browser console

### Repository paths not found
- Update `REPOS_BASE_PATH` in backend/server.py
- Use absolute paths, not relative paths
- Make sure application-repo and devops-repo exist

---

## 📦 Alternative: Docker Setup

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

  backend:
    build: ./backend
    ports:
      - "8001:8001"
    environment:
      - MONGO_URL=mongodb://mongodb:27017
      - DB_NAME=devops_automation
    depends_on:
      - mongodb
    volumes:
      - ./application-repo:/app/repositories/application-repo
      - ./devops-repo:/app/repositories/devops-repo

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_BACKEND_URL=http://localhost:8001
    depends_on:
      - backend

volumes:
  mongo-data:
```

Run with:
```bash
docker-compose up
```

---

## 🚀 Production Deployment Options

### Option 1: Deploy on Emergent
- Click "Deploy" button before logging out
- Get permanent hosted URL
- Managed infrastructure
- Cost: 50 credits/month

### Option 2: Deploy to Vercel (Frontend) + Railway (Backend)
**Frontend on Vercel:**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel
```

**Backend on Railway:**
1. Go to https://railway.app
2. Create new project
3. Connect GitHub repo
4. Add MongoDB service
5. Deploy!

### Option 3: Deploy to Your Own Server
```bash
# Build frontend
cd frontend
npm run build

# Serve with nginx or any web server
# Run backend with gunicorn or uvicorn
```

---

## 📋 Quick Reference Commands

```bash
# Start everything locally
# Terminal 1:
cd backend && python server.py

# Terminal 2:
cd frontend && npm start

# Access application:
http://localhost:3000

# Check backend health:
curl http://localhost:8001/api/

# View MongoDB:
mongosh devops_automation
```

---

## 💡 Best Practice for Demos

1. **Before demo:**
   - Start MongoDB
   - Start backend (wait 5 seconds)
   - Start frontend
   - Open http://localhost:3000
   - Verify all applications load

2. **During demo:**
   - Keep GitHub repo open in another tab
   - Show real-time file updates
   - Demonstrate auto-sync
   - Show Results tab after each change

3. **After demo:**
   - Keep application running for Q&A
   - Share GitHub repos for code review
   - Provide deployment options info

---

## 📞 Need Help?

If something doesn't work:
1. Check all services are running (MongoDB, Backend, Frontend)
2. Verify environment variables are correct
3. Check console logs for errors
4. Ensure repository paths are correct

---

**You're all set to run and demo your application anywhere!** 🎉

