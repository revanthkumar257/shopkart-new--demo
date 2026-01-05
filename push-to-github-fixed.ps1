# PowerShell script to push ShopKart project to GitHub
# Repository: https://github.com/revanthkumar257/shopkart-new--demo

Write-Host "=== ShopKart GitHub Push Script ===" -ForegroundColor Cyan
Write-Host ""

# Function to find git executable
function Find-Git {
    $gitPaths = @(
        "git",
        "C:\Program Files\Git\bin\git.exe",
        "C:\Program Files (x86)\Git\bin\git.exe",
        "$env:LOCALAPPDATA\Programs\Git\bin\git.exe"
    )
    
    foreach ($path in $gitPaths) {
        try {
            if ($path -eq "git") {
                $result = Get-Command git -ErrorAction SilentlyContinue
                if ($result) {
                    return "git"
                }
            } else {
                if (Test-Path $path) {
                    return $path
                }
            }
        } catch {
            continue
        }
    }
    return $null
}

# Check if git is available
$gitCmd = Find-Git
if (-not $gitCmd) {
    Write-Host "✗ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git first:" -ForegroundColor Yellow
    Write-Host "  https://git-scm.com/download/win" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "After installing Git, restart PowerShell and run this script again." -ForegroundColor Yellow
    exit 1
}

# Test git command
try {
    $gitVersion = & $gitCmd --version 2>&1
    Write-Host "✓ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git is not working properly" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Repository URL: https://github.com/revanthkumar257/shopkart-new--demo" -ForegroundColor Cyan
Write-Host ""

# Check if already a git repository
if (Test-Path .git) {
    Write-Host "✓ Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing git repository..." -ForegroundColor Yellow
    & $gitCmd init
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to initialize git repository" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Repository initialized" -ForegroundColor Green
}

# Check remote
$remoteCheck = & $gitCmd remote get-url origin 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Remote 'origin' already exists: $remoteCheck" -ForegroundColor Green
    Write-Host "Updating remote URL..." -ForegroundColor Yellow
    & $gitCmd remote set-url origin https://github.com/revanthkumar257/shopkart-new--demo.git
} else {
    Write-Host "Adding remote repository..." -ForegroundColor Yellow
    & $gitCmd remote add origin https://github.com/revanthkumar257/shopkart-new--demo.git
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to add remote" -ForegroundColor Red
        exit 1
    }
    Write-Host "✓ Remote added" -ForegroundColor Green
}

# Add all files
Write-Host ""
Write-Host "Adding all files..." -ForegroundColor Yellow
& $gitCmd add .
if ($LASTEXITCODE -ne 0) {
    Write-Host "✗ Failed to add files" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Files staged" -ForegroundColor Green

# Check if there are changes to commit
$status = & $gitCmd status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host ""
    Write-Host "No changes to commit. Repository is up to date." -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "Committing changes..." -ForegroundColor Yellow
    & $gitCmd commit -m "Initial commit: ShopKart static site with Adobe Data Layer and Launch integration"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "✗ Failed to commit" -ForegroundColor Red
        Write-Host "Note: You may need to configure git user.name and user.email first:" -ForegroundColor Yellow
        Write-Host "  git config --global user.name 'Your Name'" -ForegroundColor White
        Write-Host "  git config --global user.email 'your.email@example.com'" -ForegroundColor White
        exit 1
    }
    Write-Host "✓ Changes committed" -ForegroundColor Green
}

# Set branch to main
Write-Host ""
Write-Host "Setting branch to 'main'..." -ForegroundColor Yellow
& $gitCmd branch -M main 2>$null

# Push to GitHub
Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "You may be prompted for GitHub credentials." -ForegroundColor Cyan
Write-Host ""

& $gitCmd push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓✓✓ Successfully pushed to GitHub! ✓✓✓" -ForegroundColor Green
    Write-Host ""
    Write-Host "Repository URL: https://github.com/revanthkumar257/shopkart-new--demo" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "✗ Push failed. Common issues:" -ForegroundColor Red
    Write-Host "  - Authentication required (use GitHub Personal Access Token)" -ForegroundColor Yellow
    Write-Host "  - Repository doesn't exist or you don't have access" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To authenticate:" -ForegroundColor Cyan
    Write-Host "  1. Go to: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "  2. Generate a new token with 'repo' permissions" -ForegroundColor White
    Write-Host "  3. Use the token as password when prompted" -ForegroundColor White
    Write-Host ""
    Write-Host "Or use SSH instead of HTTPS:" -ForegroundColor Cyan
    Write-Host "  git remote set-url origin git@github.com:revanthkumar257/shopkart-new--demo.git" -ForegroundColor White
}
