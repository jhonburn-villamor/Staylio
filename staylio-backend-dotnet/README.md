# Staylio Backend - ASP.NET Core

Hotel Reservation System backend built with ASP.NET Core 9.0.

## Prerequisites

- .NET 9.0 SDK
- PostgreSQL
- EF Core CLI tools (`dotnet tool install --global dotnet-ef`)

## Setup

1. **Configure Database Connection**
   
   Update the connection string in `Staylio.API/appsettings.json`:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Host=localhost;Database=StaylioDB;Username=your_username;Password=your_password"
   }
   ```

2. **Apply Database Migrations**
   
   ```bash
   dotnet ef database update -p Staylio.Infrastructure -s Staylio.API
   ```

3. **Run the Application**
   
   ```bash
   cd Staylio.API
   dotnet run
   ```

   The API will be available at:
   - HTTP: http://localhost:5000
   - HTTPS: https://localhost:5001
   - Swagger UI: https://localhost:5001/swagger

## Project Structure

- **Staylio.Core**: Domain models, interfaces, and enums
- **Staylio.Infrastructure**: Data access, services, and migrations
- **Staylio.API**: Web API controllers, DTOs, and configuration
- **Staylio.Tests**: Unit and integration tests

## Features

- JWT Authentication with ASP.NET Core Identity
- PostgreSQL database with Entity Framework Core
- Role-based authorization (User, Admin)
- RESTful API endpoints for rooms and bookings
- Serilog logging
- Swagger documentation
- AutoMapper for DTO mapping

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/available?checkIn={date}&checkOut={date}` - Get available rooms
- `GET /api/rooms/{id}` - Get room by ID
- `POST /api/rooms` - Create room (Admin only)
- `PUT /api/rooms/{id}` - Update room (Admin only)
- `DELETE /api/rooms/{id}` - Delete room (Admin only)
- `PATCH /api/rooms/{id}/status` - Update room status (Admin only)

### Bookings
- `GET /api/bookings` - Get all bookings (Admin only)
- `GET /api/bookings/my-bookings` - Get user's bookings
- `GET /api/bookings/{id}` - Get booking by ID
- `POST /api/bookings` - Create booking
- `PATCH /api/bookings/{id}/status` - Update booking status (Admin only)
- `PATCH /api/bookings/{id}/payment-status` - Update payment status
- `POST /api/bookings/{id}/cancel` - Cancel booking
- `GET /api/bookings/calculate-price?roomId={id}&checkIn={date}&checkOut={date}` - Calculate price

## Development

To add new migrations:
```bash
dotnet ef migrations add MigrationName -p Staylio.Infrastructure -s Staylio.API
```

To run tests:
```bash
dotnet test
```