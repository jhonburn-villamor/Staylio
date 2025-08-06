@echo off
cd /d "D:\Staylio\Staylio\staylio-backend-dotnet\Staylio.API"
echo Starting Backend API on http://localhost:5222...
echo Swagger UI: http://localhost:5222/swagger
dotnet run --urls "http://localhost:5222"