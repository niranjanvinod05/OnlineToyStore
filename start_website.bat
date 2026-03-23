@echo off
echo ==========================================
echo   Online Toy Store - Launcher
echo ==========================================

echo.
echo [1/3] Checking Frontend Dependencies...
if not exist "frontend\node_modules" (
    echo 'node_modules' not found. Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
) else (
    echo Frontend dependencies found.
)

echo.
echo [2/3] Starting Backend Server...
start "Backend Server" cmd /k "cd backend && venv\Scripts\activate && python app.py"

echo.
echo [3/3] Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo ==========================================
echo   Servers are starting!
echo   Frontend: http://localhost:5173
echo   Backend:  http://127.0.0.1:5000
echo ==========================================
pause
