# DevOps Automation Tool - YAML Sync Manager

A professional DevOps automation platform for managing .NET application configurations across multiple repositories.

## 🌟 Features

- **React.js UI** - Modern, responsive dashboard with Tailwind CSS
- **FastAPI Backend** - High-performance Python API
- **Auto-Sync to GitHub** - Every change automatically pushed
- **Multi-Application Management** - Manage 7+ applications simultaneously
- **Region-Specific Deployments** - Support for east1 and east2 regions
- **Audit Trail** - Complete change history in MongoDB
- **Easy Application Addition** - Add new apps via UI in seconds

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB
- Git

### Installation

1. **Clone this repository:**
```bash
git clone https://github.com/ShashankaT/yaml-sync-manager.git
cd yaml-sync-manager
```

2. **Clone your data repositories:**
```bash
git clone https://github.com/ShashankaT/application-repo.git ../application-repo
git clone https://github.com/ShashankaT/devops-repo.git ../devops-repo
```

3. **Install dependencies:**
```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

4. **Configure environment variables:**

**Backend (.env):**
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=devops_automation
CORS_ORIGINS=http://localhost:3000
```

**Frontend (.env):**
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

5. **Update repository paths in `backend/server.py`:**
```python
REPOS_BASE_PATH = Path("/absolute/path/to/your/repositories")
```

6. **Start the application:**
```bash
# Terminal 1: Backend
cd backend
python server.py

# Terminal 2: Frontend
cd frontend
npm start
```

7. **Access the application:**
```
http://localhost:3000
```

## 📁 Project Structure

```
yaml-sync-manager/
├── frontend/              # React application
│   ├── src/
│   │   ├── pages/        # DevOps automation dashboard
│   │   ├── components/   # Shadcn UI components
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/              # FastAPI server
│   ├── server.py        # Main API + auto-sync
│   ├── templates/       # Dockerfile & YAML templates
│   ├── requirements.txt
│   └── applications_config.json
│
└── Documentation files
```

## 🔧 Configuration

### Adding New Applications

**Via UI:**
1. Click "Add Application" button
2. Fill in application details
3. Files auto-generated in repositories

**Via Config File:**
Edit `backend/applications_config.json` and restart backend.

### GitHub Auto-Sync

Configure Git remotes with your token:
```bash
cd ../application-repo
git remote set-url origin https://YOUR_TOKEN@github.com/ShashankaT/application-repo.git

cd ../devops-repo
git remote set-url origin https://YOUR_TOKEN@github.com/ShashankaT/devops-repo.git
```

## 📚 Documentation

- `RUNNING_LOCALLY.md` - Complete local setup guide
- `ADDING_APPLICATIONS.md` - How to add new applications
- `VIEW_CHANGES_GUIDE.md` - Viewing configuration changes
- `REPOSITORY_GUIDE.md` - Repository structure and GitHub integration

## 🌐 Related Repositories

- **Application Repo** - https://github.com/ShashankaT/application-repo (Dockerfiles)
- **DevOps Repo** - https://github.com/ShashankaT/devops-repo (Kubernetes YAML)

## 🎯 Use Cases

- Update Docker image versions across multiple applications
- Modify Kubernetes deployment configurations
- Add environment variables to containers
- Scale replicas across regions
- Manage multi-region deployments (east1/east2)

## 🛠️ Tech Stack

- **Frontend:** React 18, Tailwind CSS, Shadcn UI, Axios
- **Backend:** FastAPI, Python 3.9+, Motor (async MongoDB)
- **Database:** MongoDB
- **Version Control:** Git with auto-sync

## 📊 Features

- ✅ Multi-application selection
- ✅ Bulk configuration updates
- ✅ Find and replace in YAML/Dockerfiles
- ✅ Add new configuration lines
- ✅ Region-specific updates (east1/east2)
- ✅ Environment management (Dev/Staging/Prod)
- ✅ Complete audit trail
- ✅ Auto-sync to GitHub
- ✅ Template-based file generation

## 🚀 Deployment

### Option 1: Emergent Platform
- Click "Deploy" button
- Managed hosting with custom domain support
- Cost: 50 credits/month

### Option 2: Docker
```bash
docker-compose up
```

### Option 3: Manual Deployment
- Deploy frontend to Vercel/Netlify
- Deploy backend to Railway/Heroku
- Use MongoDB Atlas for database

## 🤝 Contributing

This is a personal project, but feel free to fork and customize for your needs.

## 📝 License

MIT License - Feel free to use and modify as needed.

## 🎉 Demo

Live demo: https://yaml-sync-manager.preview.emergentagent.com (preview environment)

## 📧 Support

For issues or questions, check the documentation files or GitHub issues.

---

**Built with ❤️ using Emergent AI Platform**
