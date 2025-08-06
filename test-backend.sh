#!/bin/bash
cd /Users/sherwinalegre/Documents/staylio/staylio-backend-dotnet/Staylio.API

echo "Testing backend startup..."
echo "=========================="

# Test database connection first
export ConnectionStrings__DefaultConnection="Host=localhost;Database=StaylioDB;Username=postgres;Password=P@ssword!@"

# Run with verbose output
ASPNETCORE_ENVIRONMENT=Development dotnet run --verbosity normal

# If that fails, try without database
# ASPNETCORE_ENVIRONMENT=Development dotnet run --no-launch-profile