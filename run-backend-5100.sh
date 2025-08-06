#!/bin/bash
echo "Starting backend on port 5100..."
cd /Users/sherwinalegre/Documents/staylio/staylio-backend-dotnet/Staylio.API

# Run on port 5100
ASPNETCORE_ENVIRONMENT=Development dotnet run --urls "http://localhost:5100"