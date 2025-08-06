# Staylio API Test Results

## Test Environment
- **API URL**: http://localhost:5222
- **Swagger UI**: http://localhost:5222/swagger
- **Database**: PostgreSQL (StaylioDB)
- **Framework**: ASP.NET Core 9.0

## Database Seeding
The application automatically seeds the following data on startup:

### Admin User
- **Email**: admin@staylio.com
- **Password**: Admin123!
- **Role**: Admin

### Sample Rooms
1. **Room 101** - Standard Room ($99.99/night)
2. **Room 201** - Deluxe Room ($149.99/night)
3. **Room 301** - Executive Suite ($249.99/night)

## API Endpoints Test Results

### 1. Authentication Endpoints

#### Register User
```http
POST /api/auth/register
```
**Request Body:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test123!",
  "phone": "+1234567890"
}
```
**Expected Response:** 200 OK with JWT token

#### Login
```http
POST /api/auth/login
```
**Request Body:**
```json
{
  "email": "test@example.com",
  "password": "Test123!"
}
```
**Expected Response:** 200 OK with JWT token

### 2. Room Management Endpoints

#### Get All Rooms
```http
GET /api/rooms
```
**Expected Response:** 200 OK with list of rooms

#### Get Available Rooms
```http
GET /api/rooms/available?checkIn=2025-08-01&checkOut=2025-08-03
```
**Expected Response:** 200 OK with available rooms

#### Create Room (Admin Only)
```http
POST /api/rooms
Authorization: Bearer {admin_token}
```
**Request Body:**
```json
{
  "roomNumber": "102",
  "type": 0,
  "title": "Standard Room - Garden View",
  "description": "Comfortable room with garden view",
  "price": 89.99,
  "capacity": {
    "adults": 2,
    "children": 1
  },
  "amenities": [0, 1, 3],
  "images": [],
  "size": 25,
  "bedType": 2,
  "floor": 1
}
```
**Expected Response:** 201 Created

### 3. Booking Management Endpoints

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "roomId": "{room_guid}",
  "checkIn": "2025-08-01T14:00:00Z",
  "checkOut": "2025-08-03T11:00:00Z",
  "guests": {
    "adults": 2,
    "children": 0
  },
  "paymentMethod": 0,
  "specialRequests": "Late check-in please"
}
```
**Expected Response:** 201 Created

#### Get My Bookings
```http
GET /api/bookings/my-bookings
Authorization: Bearer {token}
```
**Expected Response:** 200 OK with user's bookings

#### Update Payment Status
```http
PATCH /api/bookings/{id}/payment-status
Authorization: Bearer {token}
```
**Request Body:** `1` (Paid)
**Expected Response:** 204 No Content

### 4. SignalR Real-time Notifications

#### Connection Endpoint
```
wss://localhost:5222/hubs/notifications
```

#### Events to Monitor:
- `BookingConfirmed`
- `PaymentConfirmed`
- `RoomStatusUpdated`
- `AdminNotification`

## Testing Instructions

### Using Swagger UI
1. Navigate to http://localhost:5222/swagger
2. Click on "Authorize" button
3. Enter `Bearer {your_jwt_token}`
4. Test endpoints interactively

### Using cURL
Run the provided `test-endpoints.sh` script:
```bash
./test-endpoints.sh
```

### Using Postman
1. Import Swagger JSON from http://localhost:5222/swagger/v1/swagger.json
2. Set up environment variable for JWT token
3. Run collection

## Common Test Scenarios

### Scenario 1: Complete Booking Flow
1. Register new user
2. Login to get token
3. Browse available rooms
4. Create a booking
5. Update payment status
6. Check booking in "My Bookings"

### Scenario 2: Admin Operations
1. Login as admin (admin@staylio.com)
2. Create new room
3. Update room status
4. View all bookings
5. Monitor admin notifications

### Scenario 3: Real-time Notifications
1. Connect to SignalR hub with valid JWT
2. Create a booking
3. Observe real-time notification
4. Update payment status
5. Observe payment confirmation notification

## Error Handling

The API returns standard HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Security Features

1. **JWT Authentication**: All protected endpoints require valid JWT token
2. **Role-based Authorization**: Admin endpoints restricted to admin users
3. **Password Requirements**: Minimum 6 characters with uppercase requirement
4. **CORS**: Configured for development (localhost:5173)

## Performance Notes

- Database indexes on frequently queried fields
- Async/await throughout for better scalability
- SignalR for efficient real-time updates
- Serilog structured logging for debugging