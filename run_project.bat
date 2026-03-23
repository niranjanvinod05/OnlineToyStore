@echo off
echo Starting Online Toy Store...

start "Backend Server" cmd /k "cd backend && venv\Scripts\activate && python app.py"
start "Frontend Server" cmd /k "cd frontend && npm run dev"

echo.
echo Servers started in separate windows.
echo Frontend: http://localhost:5173
echo Backend:  http://127.0.0.1:5000
