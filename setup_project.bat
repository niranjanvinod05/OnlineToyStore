@echo off
echo ==========================================
echo   Online Toy Store - Dependency Installer
echo ==========================================

echo.
echo [1/2] Setting up Backend (Flask)...
cd backend
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
) else (
    echo Virtual environment already exists.
)

echo Installing Python dependencies...
call venv\Scripts\activate
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies. Make sure Python is installed and in your PATH.
    pause
    exit /b %errorlevel%
)
deactivate
cd ..

echo.
echo [2/2] Setting up Frontend (React)...
cd frontend
echo Installing Node modules...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies. Make sure Node.js is installed and in your PATH.
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo ==========================================
echo   Setup Complete!
echo   You can now run 'run_project.bat'
echo ==========================================
pause
