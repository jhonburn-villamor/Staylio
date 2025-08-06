import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import { ErrorResponse } from '../middleware/errorHandler.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
export const getBookings = asyncHandler(async (req, res, next) => {
    const bookings = await Booking.find().sort('-createdAt');
    
    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = asyncHandler(async (req, res, next) => {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
        return next(new ErrorResponse(`Booking not found with id of ${req.params.id}`, 404));
    }
    
    // Make sure user is booking owner or admin
    if (booking.user._id.toString() !== req.userId && req.user.role !== 'admin') {
        return next(new ErrorResponse('Not authorized to access this booking', 401));
    }
    
    res.status(200).json({
        success: true,
        data: booking
    });
});

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = asyncHandler(async (req, res, next) => {
    req.body.user = req.userId;
    
    const { room, checkIn, checkOut } = req.body;
    
    // Check if room exists
    const roomExists = await Room.findById(room);
    if (!roomExists) {
        return next(new ErrorResponse(`Room not found with id of ${room}`, 404));
    }
    
    // Check if room is available for the dates
    const conflictingBooking = await Booking.findOne({
        room,
        status: { $nin: ['cancelled'] },
        $or: [
            { checkIn: { $lte: checkOut }, checkOut: { $gte: checkIn } }
        ]
    });
    
    if (conflictingBooking) {
        return next(new ErrorResponse('Room is not available for the selected dates', 400));
    }
    
    // Calculate total price
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    req.body.totalPrice = nights * roomExists.price;
    
    const booking = await Booking.create(req.body);
    
    res.status(201).json({
        success: true,
        data: booking
    });
});

// @desc    Update booking
// @route   PUT /api/bookings/:id
// @access  Private/Admin
export const updateBooking = asyncHandler(async (req, res, next) => {
    let booking = await Booking.findById(req.params.id);
    
    if (!booking) {
        return next(new ErrorResponse(`Booking not found with id of ${req.params.id}`, 404));
    }
    
    booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    
    res.status(200).json({
        success: true,
        data: booking
    });
});

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = asyncHandler(async (req, res, next) => {
    let booking = await Booking.findById(req.params.id);
    
    if (!booking) {
        return next(new ErrorResponse(`Booking not found with id of ${req.params.id}`, 404));
    }
    
    // Make sure user is booking owner
    if (booking.user._id.toString() !== req.userId && req.user.role !== 'admin') {
        return next(new ErrorResponse('Not authorized to cancel this booking', 401));
    }
    
    // Check if booking can be cancelled
    if (booking.status === 'cancelled') {
        return next(new ErrorResponse('Booking is already cancelled', 400));
    }
    
    if (booking.status === 'checkedin') {
        return next(new ErrorResponse('Cannot cancel a checked-in booking', 400));
    }
    
    booking.status = 'cancelled';
    booking.cancellationReason = req.body.reason;
    booking.cancelledAt = Date.now();
    
    await booking.save();
    
    res.status(200).json({
        success: true,
        data: booking
    });
});

// @desc    Get user bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
export const getUserBookings = asyncHandler(async (req, res, next) => {
    const bookings = await Booking.find({ user: req.userId }).sort('-createdAt');
    
    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });
});