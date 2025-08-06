# Staylio Startup Instructions

## Prerequisites
- .NET 9.0 SDK installed
- PostgreSQL running with database "StaylioDB"
- Node.js installed

## Starting the Applications

### Option 1: Using Terminal (Recommended)

1. **Start Backend (Terminal 1)**
   ```bash
   cd /Users/sherwinalegre/Documents/staylio/staylio-backend-dotnet/Staylio.API
   dotnet run
   ```
   Wait for: "Now listening on: http://localhost:5222"

2. **Start Frontend (Terminal 2)**
   ```bash
   cd /Users/sherwinalegre/Documents/staylio/staylio-frontend-main
   npm run dev
   ```
   Wait for: "Local: http://localhost:5173"

### Option 2: Using Scripts

1. **Backend**: `/Users/sherwinalegre/Documents/staylio/run-backend.sh`
2. **Frontend**: `/Users/sherwinalegre/Documents/staylio/run-frontend.sh`

## URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:5222
- Swagger UI: http://localhost:5222/swagger

## Test Endpoints
- API Health: http://localhost:5222/api/test
- Rooms: http://localhost:5222/api/rooms

## Troubleshooting

### Backend won't start
1. Check PostgreSQL is running
2. Check database password in appsettings.Development.json
3. Try port 5100 instead: `dotnet run --urls "http://localhost:5100"`

### Frontend won't connect to backend
1. Update src/services/api.ts to match backend port
2. Check CORS is enabled in backend

### Database Issues
1. Connection string: `Host=localhost;Database=StaylioDB;Username=postgres;Password=P@ssword!@`
2. Create database if needed: `createdb StaylioDB`