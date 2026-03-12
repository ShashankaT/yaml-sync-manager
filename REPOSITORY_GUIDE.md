# DevOps Automation Tool - Repository Structure Guide

## Overview
This DevOps Automation Tool manages configuration changes across multiple .NET applications with two separate repository structures:

1. **Application Repository** - Contains Dockerfiles for each application
2. **DevOps Repository** - Contains Kubernetes YAML files for east1 and east2 regions

---

## Repository Structure

### Application Repository (`/app/repositories/application-repo/`)
```
application-repo/
├── seatsolver/
│   └── Dockerfile
├── hostrunner/
│   └── Dockerfile
├── hostworkflow/
│   └── Dockerfile
└── qualification/
    └── Dockerfile
```

Each application has its own directory with a .NET 8.0 compatible Dockerfile.

### DevOps Repository (`/app/repositories/devops-repo/`)
```
devops-repo/
├── seatsolver.devops.east1.yaml
├── seatsolver.devops.east2.yaml
├── hostrunner.devops.east1.yaml
├── hostrunner.devops.east2.yaml
├── hostworkflow.devops.east1.yaml
├── hostworkflow.devops.east2.yaml
├── qualification.devops.east1.yaml
└── qualification.devops.east2.yaml
```

Each application has two YAML files (one for each region: east1 and east2) containing Kubernetes Deployment and Service manifests.

---

## Integrating with GitHub

### Step 1: Initialize Git Repositories

#### For Application Repository:
```bash
cd /app/repositories/application-repo
git init
git add .
git commit -m "Initial commit: .NET Application Dockerfiles"
git remote add origin https://github.com/YOUR_USERNAME/application-repo.git
git push -u origin main
```

#### For DevOps Repository:
```bash
cd /app/repositories/devops-repo
git init
git add .
git commit -m "Initial commit: Kubernetes YAML files for east1 and east2"
git remote add origin https://github.com/YOUR_USERNAME/devops-repo.git
git push -u origin main
```

### Step 2: Create GitHub Repositories

1. Go to https://github.com/new
2. Create two repositories:
   - `application-repo` (for Dockerfiles)
   - `devops-repo` (for YAML files)
3. Use the commands above to push your local repositories

---

## How the Tool Works

### Configuration Workflow

1. **Select Repository Type**
   - **DevOps Repo**: Targets Kubernetes YAML files (east1/east2)
   - **Application Repo**: Targets Dockerfiles

2. **Select Applications**
   - Choose from: SeatSolver, HostRunner, HostWorkFlow, Qualification
   - Use "Select All" for bulk operations

3. **Choose Action Type**
   - **Replace Existing Line**: Find and replace specific text in files
   - **Add New Line**: Append new content to files

4. **Apply Configuration**
   - Changes are written directly to the backend files
   - Change logs are tracked in MongoDB
   - Results are displayed in the Results tab

### Example Use Cases

#### Example 1: Update Docker Image Version
```
Repository: DevOps Repo
Applications: SeatSolver
Region: east1
Action: Replace Existing Line
Existing Text: image: myregistry/seatsolver:v1.0
Replacement Text: image: myregistry/seatsolver:v2.0
```
Result: Updates `seatsolver.devops.east1.yaml` with new image version

#### Example 2: Add Environment Variable
```
Repository: DevOps Repo
Applications: HostRunner, HostWorkFlow
Region: east1
Action: Add New Line
New Line: - name: NEW_CONFIG_VALUE
          value: "production"
```
Result: Adds environment variable to multiple applications

---

## File Naming Convention

### DevOps YAML Files
Pattern: `{application_name}.devops.{region}.yaml`

Examples:
- `seatsolver.devops.east1.yaml`
- `hostrunner.devops.east2.yaml`

### Dockerfile Location
Pattern: `{application_name}/Dockerfile`

Examples:
- `seatsolver/Dockerfile`
- `hostrunner/Dockerfile`

---

## API Endpoints

### Available Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/applications` | GET | List all applications |
| `/api/environments` | GET | Get environments and regions |
| `/api/files/content` | POST | Get file content |
| `/api/configurations/apply` | POST | Apply configuration changes |
| `/api/change-logs` | GET | Get change history |

---

## Adding New Applications

To add a new application to the tool:

1. **Create Application Dockerfile**
   ```bash
   mkdir -p /app/repositories/application-repo/newapp
   # Create Dockerfile in the new directory
   ```

2. **Create DevOps YAML Files**
   ```bash
   # Create YAML files for both regions
   touch /app/repositories/devops-repo/newapp.devops.east1.yaml
   touch /app/repositories/devops-repo/newapp.devops.east2.yaml
   ```

3. **Update Backend Configuration**
   Edit `/app/backend/server.py` and add to the `APPLICATIONS` list:
   ```python
   {"id": "newapp", "name": "NewApp", "display_name": "NewApp"}
   ```

4. **Restart Backend**
   ```bash
   sudo supervisorctl restart backend
   ```

---

## Environment Configuration

### Backend Environment Variables (`.env`)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
```

### Frontend Environment Variables (`.env`)
```
REACT_APP_BACKEND_URL=https://your-app.preview.emergentagent.com
```

---

## Change Tracking

All configuration changes are logged to MongoDB with:
- Timestamp
- Repository type
- Selected applications
- Action type
- Files modified
- Status (success/partial/failed)
- Error details (if any)

View change history in the **Results** tab of the UI.

---

## .NET Application Support

All Dockerfiles are configured for .NET 8.0 applications with:
- Multi-stage builds (build → publish → runtime)
- ASP.NET Core runtime
- Production optimizations
- Port exposure (80, 443)

---

## Region Management

### East1 Region
Default deployment region with dedicated YAML files

### East2 Region
Secondary deployment region with dedicated YAML files

When selecting DevOps Repo, you can target:
- Specific region (east1 OR east2)
- Both regions (by not specifying a region)

---

## Security Notes

1. **Repository Access**: Ensure proper Git credentials and SSH keys
2. **File Permissions**: Backend process needs write access to repository directories
3. **Change Validation**: Always review changes before applying to production
4. **Backup**: Maintain Git history and tags before bulk operations

---

## Troubleshooting

### Changes Not Appearing
- Check backend logs: `tail -f /var/log/supervisor/backend.*.log`
- Verify file permissions on repository directories
- Ensure MongoDB is running

### Application Not Listed
- Verify application entry in `APPLICATIONS` list in `server.py`
- Check that repository files exist
- Restart backend service

### File Update Fails
- Check exact text matching (case-sensitive)
- Verify file exists at expected path
- Review error details in Results tab

---

## Future Enhancements

Potential additions to the tool:
1. Git integration for automatic commits
2. Pull request creation
3. Dry-run mode with diff preview
4. Rollback functionality
5. Template-based bulk updates
6. CI/CD pipeline integration
7. Role-based access control

---

## Support

For issues or questions:
- Check MongoDB change logs for error details
- Review backend API logs
- Verify repository file structure
- Ensure all environment variables are set

---

**Built with**: React, FastAPI, MongoDB, Tailwind CSS
**Compatible with**: .NET 8.0 applications, Kubernetes deployments
