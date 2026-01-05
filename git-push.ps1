# PowerShell script to push ShopKart project to GitHub
# Repository: https://github.com/revanthkumar257/shopkart-new--demo

Write-Host "=== ShopKart GitHub Push Script ===" -ForegroundColor Cyan
Write-Host ""

# Check if git is available
$gitCmd = $null
$gitPaths = @("git", "C:\Program Files\Git\bin\git.exe", "C:\Program Files (x86)\Git\bin\git.exe")

foreach ($path in $gitPaths) {
    if ($path -eq "git") {
        $cmd = Get-Command git -ErrorAction SilentlyContinue
        if ($cmd) {
            $gitCmd = "git"
            break
        }
    } else {
        if (Test-Path $path) {
            $gitCmd = $path
            break
        }
    }
}

if (-not $gitCmd) {
    Write-Host "ERROR: Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git first:" -ForegroundColor Yellow
    Write-Host "  https://git-scm.com/download/win" -ForegroundColor Cyan
    exit 1
}

# Test git
try {
    $version = & $gitCmd --version 2>&1
    Write-Host "Git found: $version" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Git is not working" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Repository: https://github.com/revanthkumar257/shopkart-new--demo" -ForegroundColor Cyan
Write-Host ""

# Initialize repo if needed
if (Test-Path .git) {
    Write-Host "Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing git repository..." -ForegroundColor Yellow
    & $gitCmd init
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to initialize repository" -ForegroundColor Red
        exit 1
    }
    Write-Host "Repository initialized" -ForegroundColor Green
}

# Set remote
$remoteUrl = "https://github.com/revanthkumar257/shopkart-new--demo.git"
$remoteCheck = & $gitCmd remote get-url origin 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "Remote 'origin' exists, updating..." -ForegroundColor Yellow
    & $gitCmd remote set-url origin $remoteUrl
} else {
    Write-Host "Adding remote repository..." -ForegroundColor Yellow
    & $gitCmd remote add origin $remoteUrl
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to add remote" -ForegroundColor Red
        exit 1
    }
    Write-Host "Remote added" -ForegroundColor Green
}

# Add files
Write-Host ""
Write-Host "Adding all files..." -ForegroundColor Yellow
& $gitCmd add .
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to add files" -ForegroundColor Red
    exit 1
}
Write-Host "Files staged" -ForegroundColor Green

# Commit
$status = & $gitCmd status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host ""
    Write-Host "No changes to commit" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "Committing changes..." -ForegroundColor Yellow
    & $gitCmd commit -m "Initial commit: ShopKart static site with Adobe Data Layer and Launch integration"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Failed to commit" -ForegroundColor Red
        Write-Host "You may need to configure git user.name and user.email:" -ForegroundColor Yellow
        Write-Host "  git config --global user.name 'Your Name'" -ForegroundColor White
        Write-Host "  git config --global user.email 'your.email@example.com'" -ForegroundColor White
        exit 1
    }
    Write-Host "Changes committed" -ForegroundColor Green
}

# Set branch to main
Write-Host ""
Write-Host "Setting branch to 'main'..." -ForegroundColor Yellow
& $gitCmd branch -M main 2>$null

# Push
Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "You may be prompted for GitHub credentials" -ForegroundColor Cyan
Write-Host ""

& $gitCmd push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "SUCCESS: Pushed to GitHub!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Repository: https://github.com/revanthkumar257/shopkart-new--demo" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "ERROR: Push failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "  - Authentication required (use GitHub Personal Access Token)" -ForegroundColor White
    Write-Host "  - Repository doesn't exist or you don't have access" -ForegroundColor White
    Write-Host ""
    Write-Host "To authenticate:" -ForegroundColor Cyan
    Write-Host "  1. Go to: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "  2. Generate a new token with 'repo' permissions" -ForegroundColor White
    Write-Host "  3. Use the token as password when prompted" -ForegroundColor White
}
