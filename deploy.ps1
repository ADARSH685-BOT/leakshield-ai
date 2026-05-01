# LeakShield AI Deployment Script (PowerShell)
param(
    [string]$Environment = "development",
    [switch]$Build = $false,
    [switch]$Clean = $false
)

Write-Host "🚀 LeakShield AI Deployment Script" -ForegroundColor Cyan
Write-Host "Environment: $Environment" -ForegroundColor Green

# Check if Docker is installed and running
try {
    docker version | Out-Null
    Write-Host "✅ Docker is installed and running" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed or not running" -ForegroundColor Red
    Write-Host "Please install Docker Desktop and ensure it's running" -ForegroundColor Yellow
    exit 1
}

# Check if docker-compose is available
try {
    docker-compose version | Out-Null
    Write-Host "✅ Docker Compose is available" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose is not available" -ForegroundColor Red
    exit 1
}

# Clean up containers and images if requested
if ($Clean) {
    Write-Host "🧹 Cleaning up Docker containers and images..." -ForegroundColor Yellow
    docker-compose down --remove-orphans --volumes
    docker system prune -f
    Write-Host "✅ Cleanup completed" -ForegroundColor Green
}

# Create logs directory
if (!(Test-Path "logs")) {
    New-Item -ItemType Directory -Name "logs"
    Write-Host "📁 Created logs directory" -ForegroundColor Green
}

# Install backend dependencies
Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
try {
    npm install
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install backend dependencies" -ForegroundColor Red
    exit 1
}
Set-Location ..

# Build and start containers
if ($Build) {
    Write-Host "🔨 Building Docker images..." -ForegroundColor Yellow
    docker-compose build --no-cache
}

Write-Host "🚀 Starting LeakShield AI application..." -ForegroundColor Yellow

if ($Environment -eq "production") {
    # Production deployment
    $env:NODE_ENV = "production"
    $env:JWT_SECRET = "your_production_jwt_secret_here"
    docker-compose up -d
} else {
    # Development deployment
    $env:NODE_ENV = "development"
    docker-compose up -d
}

# Wait for services to be healthy
Write-Host "⏳ Waiting for services to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service health
$backendHealth = try { Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing | ConvertFrom-Json } catch { $null }
$frontendHealth = try { Invoke-WebRequest -Uri "http://localhost:3000/health" -UseBasicParsing } catch { $null }

if ($backendHealth -and $backendHealth.success) {
    Write-Host "✅ Backend service is healthy" -ForegroundColor Green
} else {
    Write-Host "❌ Backend service is not responding" -ForegroundColor Red
}

if ($frontendHealth -and $frontendHealth.StatusCode -eq 200) {
    Write-Host "✅ Frontend service is healthy" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend service is not responding" -ForegroundColor Red
}

# Display service URLs
Write-Host "`n🎉 LeakShield AI is deployed!" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "Backend API: http://localhost:5000/api/health" -ForegroundColor Green
Write-Host "Dashboard: http://localhost:3000/dashboard.html" -ForegroundColor Green

Write-Host "`n📊 Service Status:" -ForegroundColor Cyan
docker-compose ps

Write-Host "`n📝 Useful Commands:" -ForegroundColor Cyan
Write-Host "  View logs: docker-compose logs -f" -ForegroundColor Yellow
Write-Host "  Stop services: docker-compose down" -ForegroundColor Yellow  
Write-Host "  Restart services: docker-compose restart" -ForegroundColor Yellow
Write-Host "  Clean deployment: ./deploy.ps1 -Clean -Build" -ForegroundColor Yellow
