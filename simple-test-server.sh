#!/bin/bash
echo "Starting simple test server..."
cd /Users/sherwinalegre/Documents/staylio/staylio-backend-dotnet/Staylio.API

# Build first
dotnet build

# Run without database initialization
ASPNETCORE_ENVIRONMENT=Development dotnet run --no-launch-profile --urls "http://localhost:5222"