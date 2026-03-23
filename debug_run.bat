@echo off
echo ==========================================
echo   Online Toy Store - DEBUG MODE
echo ==========================================
echo.
echo This script runs everything in ONE window so you can see errors.
echo.

echo 1. Checking Python...
where python
if %errorlevel% neq 0 (
    echo [ERROR] Python not found in PATH!
    echo Please install Python and check "Add to PATH".
    pause
    exit /b
)
python --version

echo.
echo 2. Checking Node.js...
where npm
if %errorlevel% neq 0 (
    echo [ERROR] npm or Node.js not found in PATH!
    echo Please install Node.js.
    pause
    exit /b
)
call npm --version

echo.
echo 3. Checking Backend Virtual Environment...
if not exist "backend\venv" (
    echo [WARNING] venv folder not found. Running setup...
    call setup_project.bat
)

echo.
echo 4. Starting Backend (Test)...
cd backend
call venv\Scripts\activate
if %errorlevel% neq 0 (
    echo [ERROR] Could not activate virtual environment.
    pause
    exit /b
)
echo Backend dependencies installed?
pip freeze
echo.
echo Attempting to import Flask...
python -c "import flask; print('Flask is importable')"
if %errorlevel% neq 0 (
    echo [ERROR] Flask not found. Re-running pip install...
    pip install -r requirements.txt
)

echo.
echo ========================================================
echo If you see this, basic checks passed.
echo Now attempting to run Backend...
echo (Press CTRL+C to stop backend when you are done)
echo ========================================================
python app.py
pause
