# Adding New Applications - Quick Guide

## 🚀 Three Ways to Add Applications

### Method 1: Using the UI (Easiest)

1. **Open the application** in your browser
2. **Click "Add Application"** button (top right corner)
3. **Fill in the form:**
   - **Application ID**: lowercase, no spaces (e.g., `paymentservice`)
   - **Application Name**: PascalCase for .NET (e.g., `PaymentService`)
   - **Display Name**: Human-readable (e.g., `Payment Service`)
   - **Description**: Optional description
4. **Click "Create Application"**

The system will automatically:
- Create `/app/repositories/application-repo/paymentservice/Dockerfile`
- Create `/app/repositories/devops-repo/paymentservice.devops.east1.yaml`
- Create `/app/repositories/devops-repo/paymentservice.devops.east2.yaml`
- Add the application to the configuration file
- Reload the applications list

---

### Method 2: Edit Configuration File (Quick)

Edit `/app/backend/applications_config.json`:

```json
{
  "applications": [
    {
      "id": "newapp",
      "name": "NewApp",
      "display_name": "New Application",
      "description": ".NET application description",
      "enabled": true
    }
  ]
}
```

Then manually create the files using templates in `/app/backend/templates/`

Restart the backend:
```bash
sudo supervisorctl restart backend
```

---

### Method 3: Using the API (Programmatic)

```bash
curl -X POST "https://your-app.preview.emergentagent.com/api/applications" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "newapp",
    "name": "NewApp",
    "display_name": "New Application",
    "description": "My new .NET application"
  }'
```

---

## 📋 Application Naming Rules

### Application ID
- **Format**: lowercase, alphanumeric only
- **Example**: `paymentservice`, `userauth`, `dataprocessor`
- **Used for**: File names, directories, Kubernetes resources

### Application Name
- **Format**: PascalCase (matches .NET conventions)
- **Example**: `PaymentService`, `UserAuth`, `DataProcessor`
- **Used for**: .NET project files, DLL names

### Display Name
- **Format**: Human-readable, any case
- **Example**: `Payment Service`, `User Authentication`, `Data Processor`
- **Used for**: UI display

---

## 🗂️ Auto-Generated File Structure

When you add an application with ID `myapp`:

```
/app/repositories/
├── application-repo/
│   └── myapp/
│       └── Dockerfile          # .NET 8.0 multi-stage Dockerfile
└── devops-repo/
    ├── myapp.devops.east1.yaml # Kubernetes deployment for east1
    └── myapp.devops.east2.yaml # Kubernetes deployment for east2
```

---

## 🔧 Customizing Templates

Templates are located in `/app/backend/templates/`:

### 1. Dockerfile Template (`dockerfile_template.txt`)
```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
# ... rest of template
```
Variables: `{app_name}`

### 2. YAML Template (`yaml_template.txt`)
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {app_id}
  # ... rest of template
```
Variables: `{app_id}`, `{region}`

**To customize:**
1. Edit the template files
2. New applications will use the updated templates
3. No code changes needed!

---

## ✅ Verification Checklist

After adding a new application:

- [ ] Application appears in the UI dropdown
- [ ] Dockerfile exists in `/app/repositories/application-repo/{app-id}/`
- [ ] YAML files exist for both east1 and east2 regions
- [ ] Application is listed in `/app/backend/applications_config.json`
- [ ] Configuration changes can be applied to the new application

---

## 🔄 Removing Applications

### Soft Delete (Recommended)
Applications are disabled, not deleted:
```bash
curl -X DELETE "https://your-app.preview.emergentagent.com/api/applications/myapp"
```

This sets `"enabled": false` in the config file.

### Hard Delete (Manual)
1. Remove entry from `/app/backend/applications_config.json`
2. Delete directory `/app/repositories/application-repo/{app-id}/`
3. Delete YAML files `/app/repositories/devops-repo/{app-id}.devops.*.yaml`
4. Restart backend: `sudo supervisorctl restart backend`

---

## 💡 Pro Tips

### Bulk Add Multiple Applications
Edit the config file and add multiple entries at once:
```json
{
  "applications": [
    {"id": "app1", "name": "App1", "display_name": "Application 1", "enabled": true},
    {"id": "app2", "name": "App2", "display_name": "Application 2", "enabled": true},
    {"id": "app3", "name": "App3", "display_name": "Application 3", "enabled": true}
  ]
}
```

Then create the files manually or use the API.

### Application Naming Convention
For consistency, use this pattern:
- **Microservices**: `service` suffix (e.g., `authservice`, `paymentservice`)
- **Workers**: `worker` suffix (e.g., `emailworker`, `dataworker`)
- **APIs**: `api` suffix (e.g., `userapi`, `productapi`)

### Testing New Applications
After adding, test immediately:
1. Select the new application in the UI
2. Try a simple "Add New Line" action
3. Verify the files are updated
4. Check the Results tab for confirmation

---

## 🐛 Troubleshooting

### Application not showing in UI
- Check `/app/backend/applications_config.json` has correct entry
- Verify `"enabled": true`
- Restart backend: `sudo supervisorctl restart backend`
- Hard refresh browser (Ctrl+Shift+R)

### Files not created automatically
- Check `/app/backend/templates/` exist
- Verify write permissions on `/app/repositories/`
- Check backend logs: `tail -f /var/log/supervisor/backend.err.log`

### Duplicate application ID error
- Application IDs must be unique
- Check existing applications first
- Use a different ID

---

## 📝 Example: Adding "Payment Service"

**Using the UI:**
```
Application ID:      paymentservice
Application Name:    PaymentService
Display Name:        Payment Service
Description:         Handles payment processing and transactions
```

**Result:**
- ✅ `application-repo/paymentservice/Dockerfile`
- ✅ `devops-repo/paymentservice.devops.east1.yaml`
- ✅ `devops-repo/paymentservice.devops.east2.yaml`
- ✅ Application available in UI immediately

---

## 🚦 Best Practices

1. **Use descriptive names** - Make it clear what the application does
2. **Follow naming conventions** - Lowercase IDs, PascalCase names
3. **Add descriptions** - Help your team understand each application
4. **Test immediately** - Verify files were created correctly
5. **Commit to Git** - Add new applications to version control
6. **Document dependencies** - Note any special requirements

---

## Need Help?

- **Backend logs**: `/var/log/supervisor/backend.err.log`
- **Configuration file**: `/app/backend/applications_config.json`
- **Templates**: `/app/backend/templates/`
- **Repository structure**: `/app/repositories/`

---

**You're all set! 🎉 Adding new applications is now as simple as filling out a form.**
