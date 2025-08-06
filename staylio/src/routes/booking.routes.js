import express from 'express';
import {
    getBookings,
    getBooking,
    createBooking,
    updateBooking,
    cancelBooking,
    getUserBookings
} from '../controllers/booking.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.use(protect);

// User routes
router.get('/my-bookings', getUserBookings);
router.post('/', createBooking);
router.get('/:id', getBooking);
router.put('/:id/cancel', cancelBooking);

// Admin routes
router.get('/', authorize('admin'), getBookings);
router.put('/:id', authorize('admin'), updateBooking);

export default router;