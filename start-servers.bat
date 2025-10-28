@echo off
echo Starting Cafe Finder Application...
echo.

echo [1/3] Checking if MongoDB is running...
timeout /t 2 /nobreak > nul

echo [2/3] Starting Backend Server...
start "Backend Server" cmd /k "cd server && npm install && npm run dev"

echo [3/3] Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ Both servers are starting!
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Make sure MongoDB is running in MongoDB Compass!
pause