import Room from '../models/Room.js';
import Booking from '../models/Booking.js';
import { ErrorResponse } from '../middleware/errorHandler.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
export const getRooms = asyncHandler(async (req, res, next) => {
    const queryObj = { ...req.query };
    
    // Fields to exclude
    const excludedFields = ['page', 'sort', 'limit', 'fields'];
    excludedFields.forEach(el => delete queryObj[el]);
    
    // Advanced filtering
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
    
    let query = Room.find(JSON.parse(queryStr));
    
    // Sorting
    if (req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('price');
    }
    
    // Field limiting
    if (req.query.fields) {
        const fields = req.query.fields.split(',').join(' ');
        query = query.select(fields);
    }
    
    // Pagination
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 10;
    const skip = (page - 1) * limit;
    
    query = query.skip(skip).limit(limit);
    
    // Execute query
    const rooms = await query;
    
    res.status(200).json({
        success: true,
        count: rooms.length,
        data: rooms
    });
});

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
export const getRoom = asyncHandler(async (req, res, next) => {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
        return next(new ErrorResponse(`Room not found with id of ${req.params.id}`, 404));
    }
    
    res.status(200).json({
        success: true,
        data: room
    });
});

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private/Admin
export const createRoom = asyncHandler(async (req, res, next) => {
    const room = await Room.create(req.body);
    
    res.status(201).json({
        success: true,
        data: room
    });
});

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private/Admin
export const updateRoom = asyncHandler(async (req, res, next) => {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    
    if (!room) {
        return next(new ErrorResponse(`Room not found with id of ${req.params.id}`, 404));
    }
    
    res.status(200).json({
        success: true,
        data: room
    });
});

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
export const deleteRoom = asyncHandler(async (req, res, next) => {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
        return next(new ErrorResponse(`Room not found with id of ${req.params.id}`, 404));
    }
    
    await room.deleteOne();
    
    res.status(200).json({
        success: true,
        data: {}
    });
});

// @desc    Check room availability
// @route   POST /api/rooms/availability
// @access  Public
export const checkAvailability = asyncHandler(async (req, res, next) => {
    const { checkIn, checkOut, roomType } = req.body;
    
    if (!checkIn || !checkOut) {
        return next(new ErrorResponse('Please provide check-in and check-out dates', 400));
    }
    
    // Find all bookings that overlap with the requested dates
    const bookings = await Booking.find({
        $or: [
            { checkIn: { $lte: checkOut }, checkOut: { $gte: checkIn } }
        ],
        status: { $nin: ['cancelled'] }
    });
    
    const bookedRoomIds = bookings.map(booking => booking.room.toString());
    
    // Find available rooms
    let query = {
        _id: { $nin: bookedRoomIds },
        status: 'available'
    };
    
    if (roomType) {
        query.type = roomType;
    }
    
    const availableRooms = await Room.find(query);
    
    res.status(200).json({
        success: true,
        count: availableRooms.length,
        data: availableRooms
    });
});