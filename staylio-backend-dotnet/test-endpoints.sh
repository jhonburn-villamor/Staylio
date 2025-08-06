#!/bin/bash

# Base URL
BASE_URL="http://localhost:5222/api"

echo "=== Testing Staylio API ==="
echo ""

# 1. Register a new user
echo "1. Registering a new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test123!",
    "phone": "+1234567890"
  }')

echo "Register Response: $REGISTER_RESPONSE"
echo ""

# 2. Login
echo "2. Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }')

echo "Login Response: $LOGIN_RESPONSE"

# Extract token from response
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | grep -o '[^"]*$')
echo "JWT Token: $TOKEN"
echo ""

# 3. Get all rooms
echo "3. Getting all rooms..."
ROOMS_RESPONSE=$(curl -s -X GET "$BASE_URL/rooms" \
  -H "Authorization: Bearer $TOKEN")

echo "Rooms Response: $ROOMS_RESPONSE"
echo ""

# 4. Create a room (this will fail if not admin)
echo "4. Creating a room (requires admin role)..."
CREATE_ROOM_RESPONSE=$(curl -s -X POST "$BASE_URL/rooms" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "roomNumber": "101",
    "type": 0,
    "title": "Standard Room",
    "description": "Comfortable standard room with all basic amenities",
    "price": 100.00,
    "capacity": {
      "adults": 2,
      "children": 1
    },
    "amenities": [0, 1, 3],
    "images": [
      {
        "url": "https://example.com/room101.jpg",
        "caption": "Room view"
      }
    ],
    "size": 25,
    "bedType": 2,
    "floor": 1
  }')

echo "Create Room Response: $CREATE_ROOM_RESPONSE"
echo ""

# 5. Get available rooms
echo "5. Getting available rooms..."
AVAILABLE_ROOMS_RESPONSE=$(curl -s -X GET "$BASE_URL/rooms/available?checkIn=2025-08-01&checkOut=2025-08-03")

echo "Available Rooms Response: $AVAILABLE_ROOMS_RESPONSE"
echo ""

# 6. Get my bookings
echo "6. Getting my bookings..."
MY_BOOKINGS_RESPONSE=$(curl -s -X GET "$BASE_URL/bookings/my-bookings" \
  -H "Authorization: Bearer $TOKEN")

echo "My Bookings Response: $MY_BOOKINGS_RESPONSE"
echo ""

echo "=== API Testing Complete ==="