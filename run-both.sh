#!/bin/bash

echo "Starting Staylio Backend and Frontend..."
echo "=================================="

# Start backend in background
echo "Starting backend API on http://localhost:5222..."
cd /Users/sherwinalegre/Documents/staylio/staylio-backend-dotnet/Staylio.API
dotnet run &
BACKEND_PID=$!

# Wait a bit for backend to start
sleep 5

# Start frontend
echo "Starting frontend on http://localhost:5173..."
cd /Users/sherwinalegre/Documents/staylio/staylio-frontend-main
npm run dev &
FRONTEND_PID=$!

echo "=================================="
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "Backend API: http://localhost:5222"
echo "Swagger UI: http://localhost:5222/swagger"
echo "Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both servers"
echo "=================================="

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait