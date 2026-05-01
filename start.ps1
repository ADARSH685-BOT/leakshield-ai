# PowerShell script to run backend, frontend, and database for LeakShield AI

# Install backend dependencies if node_modules not present
if (-Not (Test-Path -Path ".\backend\node_modules")) {
    Write-Host "Installing backend dependencies..."
    npm install --prefix .\backend
}

# Start backend server in a new PowerShell window
Write-Host "Starting backend server..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd .\backend; npm run dev"

# Check if 'http-server' is installed globally, if not install it
$httpServerInstalled = npm list -g http-server | Select-String "http-server"
if (-Not $httpServerInstalled) {
    Write-Host "Installing http-server globally..."
    npm install -g http-server
}

# Start frontend static server in a new PowerShell window serving current directory at port 8080
Write-Host "Starting frontend static server at http://localhost:8080 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "http-server -p 8080"

Write-Host "All services started. Backend running on default port, frontend served at http://localhost:8080"
