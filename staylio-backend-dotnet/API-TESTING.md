# API Testing Guide

## Accessing the API

1. **API Base URL**: http://localhost:5222
2. **Swagger UI**: http://localhost:5222/swagger

## Testing with Swagger UI

1. Open http://localhost:5222/swagger in your browser
2. You'll see all available endpoints organized by controllers

### Authentication Flow

1. **Register a new user**:
   - Click on `POST /api/auth/register`
   - Click "Try it out"
   - Fill in the request body:
   ```json
   {
     "name": "Test User",
     "email": "test@example.com",
     "password": "Test123!",
     "phone": "+1234567890"
   }
   ```
   - Click "Execute"
   - Copy the JWT token from the response

2. **Login** (if already registered):
   - Click on `POST /api/auth/login`
   - Enter email and password
   - Copy the JWT token from the response

3. **Authorize**:
   - Click the "Authorize" button at the top of Swagger UI
   - Enter: `Bearer YOUR_JWT_TOKEN`
   - Click "Authorize"

### Testing Room Endpoints

1. **Get all rooms**: `GET /api/rooms`
2. **Get available rooms**: `GET /api/rooms/available?checkIn=2024-08-01&checkOut=2024-08-03`
3. **Create room** (Admin only): `POST /api/rooms`
4. **Update room** (Admin only): `PUT /api/rooms/{id}`
5. **Delete room** (Admin only): `DELETE /api/rooms/{id}`

### Testing Booking Endpoints

1. **Create booking**: `POST /api/bookings`
2. **Get my bookings**: `GET /api/bookings/my-bookings`
3. **Get booking by ID**: `GET /api/bookings/{id}`
4. **Cancel booking**: `POST /api/bookings/{id}/cancel`
5. **Calculate price**: `GET /api/bookings/calculate-price`

## SignalR Hub Testing

The SignalR hub is available at `/hubs/notifications` for real-time notifications.

### Events:
- `BookingConfirmed`: Sent when a booking is confirmed
- `BookingCancelled`: Sent when a booking is cancelled
- `PaymentConfirmed`: Sent when payment is confirmed
- `RoomStatusUpdated`: Sent when room status changes
- `AdminNotification`: Sent to admin users

## Using REST Client (VS Code)

If you're using VS Code with the REST Client extension:
1. Open the `test-api.http` file
2. Click "Send Request" on any request
3. The response will appear in a split window

## Postman Collection

You can import the Swagger JSON from http://localhost:5222/swagger/v1/swagger.json into Postman for testing.