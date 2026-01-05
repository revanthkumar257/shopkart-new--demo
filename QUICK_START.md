# Quick Start: Push to GitHub

## 🚀 Fastest Way (If Git is Already Installed)

1. **Open PowerShell** in this folder
2. **Run the script:**
   ```powershell
   .\push-to-github.ps1
   ```

---

## 📥 If Git is NOT Installed

### Step 1: Install Git
- Download: https://git-scm.com/download/win
- Install with default settings
- **Restart PowerShell** after installation

### Step 2: Run the Script
```powershell
.\push-to-github.ps1
```

---

## 🔐 Authentication

When pushing, you'll need to authenticate:

**Option A: GitHub Personal Access Token (Recommended)**
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Name it: "ShopKart Push"
4. Select scope: `repo` (full control)
5. Generate and copy the token
6. When prompted for password, paste the token

**Option B: GitHub CLI**
```powershell
# Install GitHub CLI first, then:
gh auth login
```

---

## ✅ What Gets Pushed

- ✅ Complete `static/` folder (S3-ready)
- ✅ All source files (`server.js`, `views/`, `public/`)
- ✅ Documentation
- ✅ Configuration files

---

## 🎯 After Push

Your code will be at:
**https://github.com/revanthkumar257/shopkart-new--demo**

Then upload `static/` folder contents to AWS S3!
