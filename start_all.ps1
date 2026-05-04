# TrafficSense AI - Unified Startup Script
# This script starts the ML Service, Backend API, and Frontend UI simultaneously

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " Starting TrafficSense AI System " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Start ML Service
Write-Host "Starting Python ML Service..." -ForegroundColor Yellow
Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-Command `"cd ml-service; .\venv\Scripts\activate; python app.py`""

# Wait a moment for ML service to initialize
Start-Sleep -Seconds 2

# Start Backend API
Write-Host "Starting Node.js Backend API..." -ForegroundColor Yellow
Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-Command `"cd backend; node server.js`""

# Wait a moment for Backend to initialize and seed memory DB
Start-Sleep -Seconds 4

# Start Frontend UI
Write-Host "Starting React Frontend UI..." -ForegroundColor Yellow
Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-Command `"cd frontend; npm run dev`""

Write-Host "=========================================" -ForegroundColor Green
Write-Host " System Started Successfully! " -ForegroundColor Green
Write-Host " Frontend: http://localhost:5173" -ForegroundColor White
Write-Host " Backend: http://localhost:5000" -ForegroundColor White
Write-Host " ML Service: http://localhost:5001" -ForegroundColor White
Write-Host "=========================================" -ForegroundColor Green
Write-Host "Press Ctrl+C in this window to stop..." -ForegroundColor DarkGray

# Keep script running
try {
    while ($true) { Start-Sleep -Seconds 1 }
} finally {
    Write-Host "`nStopping all services..." -ForegroundColor Red
    Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    Stop-Process -Name "python" -Force -ErrorAction SilentlyContinue
    Write-Host "Services stopped." -ForegroundColor Red
}
