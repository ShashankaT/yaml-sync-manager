# 🎯 Quick Reference: View Your Changes

## ⚡ Fastest Method: UI Results Tab

**3 Simple Steps:**
1. Open https://yaml-sync-manager.preview.emergentagent.com/
2. Click **"Results"** tab
3. See all changes with:
   - 🟢 Green = Success
   - 🟡 Yellow = Partial  
   - 🔴 Red = Failed

---

## 📋 Command Line Quick Reference

### View a Single File
```bash
# DevOps YAML file
cat /app/repositories/devops-repo/seatsolver.devops.east1.yaml

# Dockerfile
cat /app/repositories/application-repo/seatsolver/Dockerfile
```

### Search for Specific Text
```bash
# Find image versions
grep "image:" /app/repositories/devops-repo/*.yaml

# Find replica counts
grep "replicas:" /app/repositories/devops-repo/*.yaml

# Search for any text
grep "YOUR_TEXT" /app/repositories/devops-repo/*.yaml
```

### See Recently Modified Files
```bash
# List recent changes
ls -lt /app/repositories/devops-repo/*.yaml | head -10

# Show modification times
ls -lh /app/repositories/devops-repo/seatsolver.devops.*.yaml
```

### Compare Before/After (with Git)
```bash
cd /app/repositories/devops-repo
git diff seatsolver.devops.east1.yaml
```

---

## 📊 Examples

### Example 1: Check if image was updated
```bash
$ grep "image:" /app/repositories/devops-repo/seatsolver.devops.east1.yaml
        image: myregistry/seatsolver:v2.0  ✅ Updated!
```

### Example 2: Verify replica count changed
```bash
$ grep "replicas:" /app/repositories/devops-repo/hostworkflow.devops.east2.yaml
  replicas: 3  ✅ Changed from 2 to 3!
```

### Example 3: Find all recent modifications
```bash
$ ls -lt /app/repositories/devops-repo/*.yaml | head -3
-rw-r--r-- 1 root root  964 Mar 11 13:30 demoservice.devops.east1.yaml
-rw-r--r-- 1 root root  937 Mar 11 13:30 demoservice.devops.east2.yaml
-rw-r--r-- 1 root root  905 Mar 11 13:29 testapp.devops.east1.yaml
```

---

## 🔧 Helpful Scripts

### Save this as `/tmp/view_my_changes.sh`:
```bash
#!/bin/bash
echo "=== Your Recent Changes ==="
echo ""
echo "Modified YAML files:"
ls -lt /app/repositories/devops-repo/*.yaml | head -5
echo ""
echo "Image versions:"
grep "image:" /app/repositories/devops-repo/*.yaml | head -5
```

**Run with:**
```bash
chmod +x /tmp/view_my_changes.sh
/tmp/view_my_changes.sh
```

---

## 🎓 Summary

| What You Want | Command |
|---------------|---------|
| **See all changes** | Open UI → Click "Results" tab |
| **View one file** | `cat /app/repositories/devops-repo/APP.devops.east1.yaml` |
| **Search text** | `grep "text" /app/repositories/devops-repo/*.yaml` |
| **Recent files** | `ls -lt /app/repositories/devops-repo/*.yaml \| head -10` |
| **Compare versions** | `cd /app/repositories/devops-repo && git diff` |

---

## ❓ Still Can't Find Your Changes?

1. **Check Results tab** in UI - shows everything
2. **Look for your app name:**
   ```bash
   ls /app/repositories/devops-repo/ | grep yourapp
   ```
3. **Check if file exists:**
   ```bash
   ls -lh /app/repositories/devops-repo/yourapp.devops.*.yaml
   ```

---

## 🎉 You're All Set!

**Easiest way:** Just click the **"Results"** tab in the UI!

For detailed guide: See `/app/VIEW_CHANGES_GUIDE.md`
