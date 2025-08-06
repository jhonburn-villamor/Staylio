# Staylio Backend API

This is the backend API for the Staylio hotel booking platform. It provides RESTful endpoints for managing hotels, rooms, bookings, and user authentication.

## Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Winston** - Logging
- **Helmet** - Security headers
- **Express Rate Limit** - Rate limiting

## Features

- User authentication (register, login, logout)
- Role-based access control (user, admin)
- Room management (CRUD operations)
- Booking system with availability checking
- User profile management
- Secure API with rate limiting and security headers
- Comprehensive error handling
- Request logging

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd staylio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your configuration:
   - MongoDB connection string
   - JWT secret
   - Port number
   - Other environment variables

5. Ensure MongoDB is running on your system

## Development

Run the development server with hot reload:
```bash
npm run dev
```

## Production

Run the production server:
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password

### Rooms
- `GET /api/rooms` - Get all rooms (with filtering, sorting, pagination)
- `GET /api/rooms/:id` - Get single room
- `POST /api/rooms` - Create room (Admin only)
- `PUT /api/rooms/:id` - Update room (Admin only)
- `DELETE /api/rooms/:id` - Delete room (Admin only)
- `POST /api/rooms/availability` - Check room availability

### Bookings
- `GET /api/bookings` - Get all bookings (Admin only)
- `GET /api/bookings/:id` - Get single booking
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking (Admin only)
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings/my-bookings` - Get user's bookings

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Project Structure

```
staylio/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── models/         # Mongoose models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── utils/          # Utility functions
│   └── index.js        # Entry point
├── .env.example        # Environment variables example
├── .eslintrc.json      # ESLint configuration
├── .gitignore          # Git ignore file
├── package.json        # Dependencies and scripts
└── README.md           # Project documentation
```

## Testing

Run tests:
```bash
npm test
```

## Linting

Run ESLint:
```bash
npm run lint
```

## License

ISC