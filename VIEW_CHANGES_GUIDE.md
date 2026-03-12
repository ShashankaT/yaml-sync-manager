# 📊 How to View Your Changes

## Method 1: UI - Results Tab (Recommended) 👀

**Steps:**
1. Open the DevOps Automation Tool in your browser
2. Click the **"Results"** tab (next to Configuration)
3. See all your changes with:
   - ✅ Timestamp
   - ✅ Action type (Replace/Add)
   - ✅ Which applications were modified
   - ✅ Number of files modified
   - ✅ Status indicators (success/partial/failed)

**Color-coded status:**
- 🟢 Green dot = Success
- 🟡 Yellow dot = Partial (some errors)
- 🔴 Red dot = Failed

---

## Method 2: View Actual File Contents 📄

### Quick View - Single File
```bash
# View a specific YAML file
cat /app/repositories/devops-repo/seatsolver.devops.east1.yaml

# View a Dockerfile
cat /app/repositories/application-repo/seatsolver/Dockerfile
```

### Search for Specific Changes
```bash
# Find what was changed in a file
grep "v2.0" /app/repositories/devops-repo/seatsolver.devops.east1.yaml

# Show line with context (5 lines before and after)
grep -C 5 "replicas" /app/repositories/devops-repo/hostworkflow.devops.east2.yaml
```

### View All Files for an Application
```bash
# View all DevOps files for an application
cat /app/repositories/devops-repo/seatsolver.devops.*.yaml

# List all files for an application
ls -lh /app/repositories/application-repo/seatsolver/
ls -lh /app/repositories/devops-repo/seatsolver.*
```

---

## Method 3: Compare Before/After Using Git 🔄

### If you initialized Git repos (recommended):

```bash
# Go to DevOps repo
cd /app/repositories/devops-repo

# Initialize Git (first time only)
git init
git add .
git commit -m "Initial state"

# After making changes, see what changed
git diff

# See which files were modified
git status

# View changes for specific file
git diff seatsolver.devops.east1.yaml
```

### Example Git Output:
```diff
- image: myregistry/seatsolver:v1.0
+ image: myregistry/seatsolver:v2.0
```

---

## Method 4: API - Get Change Logs 📡

```bash
# Get recent change logs via API
API_URL=$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d '=' -f2)

curl -s "${API_URL}/api/change-logs?limit=10" | python3 -m json.tool
```

**Example output:**
```json
[
  {
    "id": "abc-123",
    "repo_type": "devops",
    "applications": ["seatsolver"],
    "action_type": "replace",
    "files_modified": ["/app/repositories/devops-repo/seatsolver.devops.east1.yaml"],
    "timestamp": "2026-03-11T13:45:00",
    "status": "success"
  }
]
```

---

## Method 5: View File History 📜

### See when a file was last modified:
```bash
ls -lh /app/repositories/devops-repo/seatsolver.devops.east1.yaml
```

### View last modification time for all files:
```bash
ls -lt /app/repositories/devops-repo/*.yaml | head -10
```

### Find recently modified files:
```bash
# Files modified in last hour
find /app/repositories/devops-repo -name "*.yaml" -mmin -60

# Files modified today
find /app/repositories/devops-repo -name "*.yaml" -mtime 0
```

---

## Method 6: Database Query 🗄️

Check MongoDB directly for detailed logs:

```bash
# Connect to MongoDB and query
mongosh mongodb://localhost:27017/test_database --eval '
  db.change_logs.find().sort({timestamp: -1}).limit(5).forEach(printjson)
'
```

---

## Method 7: Create a Diff Report 📋

### Quick script to see all changes:
```bash
#!/bin/bash
echo "=== Recent Changes Summary ==="
echo ""

API_URL=$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d '=' -f2)

curl -s "${API_URL}/api/change-logs?limit=10" | python3 << 'EOF'
import sys, json
logs = json.load(sys.stdin)

for i, log in enumerate(logs, 1):
    print(f"{i}. {log['action_type'].upper()} - {log['timestamp']}")
    print(f"   Apps: {', '.join(log['applications'])}")
    print(f"   Files: {log['files_modified']}")
    print(f"   Status: {log['status']}")
    print()
EOF
```

Save as `/tmp/view_changes.sh` and run:
```bash
chmod +x /tmp/view_changes.sh
/tmp/view_changes.sh
```

---

## Method 8: Watch for Real-Time Changes 👁️

Monitor files as they change:

```bash
# Watch a specific file for changes
watch -n 2 "cat /app/repositories/devops-repo/seatsolver.devops.east1.yaml"

# Or use inotifywait to get alerts
inotifywait -m /app/repositories/devops-repo/*.yaml
```

---

## Quick Comparison Examples 🔍

### Example 1: Check if image version was updated
```bash
grep "image:" /app/repositories/devops-repo/seatsolver.devops.east1.yaml
# Output: image: myregistry/seatsolver:v2.0
```

### Example 2: See all replica counts
```bash
grep "replicas:" /app/repositories/devops-repo/*.yaml
# Output shows replicas for all apps
```

### Example 3: Find all recent modifications
```bash
ls -lt /app/repositories/devops-repo/ | head -5
# Shows 5 most recently modified files
```

---

## Best Practice: Track Changes with Git 🎯

### Initial Setup (Do Once):
```bash
# DevOps Repo
cd /app/repositories/devops-repo
git init
git add .
git commit -m "Initial commit"

# Application Repo
cd /app/repositories/application-repo
git init
git add .
git commit -m "Initial commit"
```

### After Each Change Session:
```bash
cd /app/repositories/devops-repo
git diff                    # See what changed
git add .                   # Stage changes
git commit -m "Updated image versions for SeatSolver"
git log --oneline          # View commit history
```

### View History:
```bash
# See all commits
git log --oneline --graph --all

# See what changed in last commit
git show HEAD

# Compare between commits
git diff HEAD~1 HEAD
```

---

## Troubleshooting: Changes Not Showing? 🔧

### Check if files were actually modified:
```bash
# Check file modification time
stat /app/repositories/devops-repo/seatsolver.devops.east1.yaml

# Verify content
cat /app/repositories/devops-repo/seatsolver.devops.east1.yaml | grep "your-search-term"
```

### Check backend logs for errors:
```bash
tail -f /var/log/supervisor/backend.err.log
```

### Verify change logs were created:
```bash
API_URL=$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d '=' -f2)
curl -s "${API_URL}/api/change-logs" | python3 -m json.tool
```

---

## Summary: Best Ways to View Changes ⭐

| Method | Use When | Speed |
|--------|----------|-------|
| **UI Results Tab** | Quick overview | ⚡ Fast |
| **cat command** | View full file | ⚡ Fast |
| **grep command** | Search specific text | ⚡ Fast |
| **git diff** | Compare before/after | ⚡⚡ Medium |
| **API query** | Programmatic access | ⚡ Fast |
| **MongoDB** | Detailed audit trail | ⚡⚡ Medium |

---

## Pro Tips 💡

1. **Always check the UI Results tab first** - easiest way to see what happened
2. **Use git diff for detailed comparisons** - shows exact line changes
3. **Keep Git history** - makes it easy to rollback mistakes
4. **Grep is your friend** - quickly find specific values in files
5. **Check timestamps** - ensure you're looking at the latest version

---

## Need Help?

- **UI not showing changes?** → Hard refresh browser (Ctrl+Shift+R)
- **Files not updated?** → Check backend logs for errors
- **Want to undo changes?** → Use git to restore previous version
- **Can't find a file?** → Use: `find /app/repositories -name "*yourapp*"`

---

**Quick Command Reference:**
```bash
# View change history (UI)
# → Click "Results" tab in browser

# View file content
cat /app/repositories/devops-repo/yourapp.devops.east1.yaml

# Search for changes
grep "search-term" /app/repositories/devops-repo/*.yaml

# Git comparison
cd /app/repositories/devops-repo && git diff

# API query
curl -s "$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d= -f2)/api/change-logs"
```

---

**You now have 8 different ways to view your changes!** 🎉
