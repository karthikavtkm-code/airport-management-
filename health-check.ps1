# Airport Management System - Health Check Script

Write-Host ""
Write-Host "Airport Management System - Health Check" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Gray
Write-Host ""

# Check Frontend Server
Write-Host "Checking Frontend Server (Port 5173)..." -ForegroundColor Yellow
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:5173" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    Write-Host "SUCCESS: Frontend is RUNNING" -ForegroundColor Green
    Write-Host "  URL: http://localhost:5173" -ForegroundColor Gray
} catch {
    Write-Host "WARNING: Frontend not accessible" -ForegroundColor Red
    Write-Host "  Please ensure 'npm run dev' is running in frontend folder" -ForegroundColor Gray
}

Write-Host ""

# Check Backend Server
Write-Host "Checking Backend Server (Port 5000)..." -ForegroundColor Yellow
try {
    # Test login endpoint
    $body = '{"username":"admin","password":"admin123"}'
    
    $loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -TimeoutSec 5 `
        -ErrorAction Stop

    Write-Host "SUCCESS: Backend is RUNNING" -ForegroundColor Green
    Write-Host "  URL: http://localhost:5000" -ForegroundColor Gray
    
    # Parse the response
    $loginData = $loginResponse.Content | ConvertFrom-Json
    $token = $loginData.token
    
    Write-Host ""
    Write-Host "Authentication Test:" -ForegroundColor Yellow
    Write-Host "SUCCESS: Login successful" -ForegroundColor Green
    Write-Host "  User: $($loginData.user.username)" -ForegroundColor Gray
    Write-Host "  Role: $($loginData.user.role)" -ForegroundColor Gray
    
    # Test nodes endpoint with token
    Write-Host ""
    Write-Host "Testing Nodes API..." -ForegroundColor Yellow
    
    $nodesResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/nodes" `
        -Headers @{"Authorization" = "Bearer $token"} `
        -TimeoutSec 5 `
        -ErrorAction Stop
    
    $nodes = $nodesResponse.Content | ConvertFrom-Json
    Write-Host "SUCCESS: Nodes API is WORKING" -ForegroundColor Green
    Write-Host "  Total nodes in database: $($nodes.Count)" -ForegroundColor Gray
    
    # Count root nodes
    $rootNodes = @($nodes | Where-Object { $null -eq $_.parent_id })
    Write-Host "  Root nodes: $($rootNodes.Count)" -ForegroundColor Gray
    
    # Show root node names
    Write-Host ""
    Write-Host "Root Hierarchy:" -ForegroundColor Cyan
    foreach ($root in $rootNodes) {
        $childCount = @($nodes | Where-Object { $_.parent_id -eq $root.id }).Count
        Write-Host "  - $($root.name)" -ForegroundColor White
        Write-Host "    Type: $($root.node_type) | Children: $childCount" -ForegroundColor Gray
    }

} catch {
    Write-Host "ERROR: Backend not accessible" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    Write-Host "  Please ensure 'npm run dev' is running in backend folder" -ForegroundColor Gray
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Gray
Write-Host ""
Write-Host "SUMMARY:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor White
Write-Host "  Backend:  http://localhost:5000" -ForegroundColor White
Write-Host "  Login:    admin / admin123" -ForegroundColor White
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Cyan
Write-Host "  1. Open http://localhost:5173 in your web browser" -ForegroundColor White
Write-Host "  2. Login with username 'admin' and password 'admin123'" -ForegroundColor White
Write-Host "  3. Explore the beautiful hierarchical sidebar!" -ForegroundColor White
Write-Host ""
