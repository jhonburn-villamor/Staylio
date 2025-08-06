#!/bin/bash
echo "Starting minimal backend..."
cd /Users/sherwinalegre/Documents/staylio/staylio-backend-dotnet/Staylio.API

# Backup original Program.cs
cp Program.cs Program.cs.backup

# Use minimal version
cp MinimalProgram.cs Program.cs

# Run
dotnet run --urls "http://localhost:5100"

# Restore original when done
# cp Program.cs.backup Program.cs