@echo off
cd /d "D:\Staylio\Staylio\staylio-frontend-main"
echo Testing frontend setup...
call npm --version
echo.
echo Attempting to start frontend...
call npm run dev