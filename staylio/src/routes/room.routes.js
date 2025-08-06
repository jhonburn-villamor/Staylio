import express from 'express';
import {
    getRooms,
    getRoom,
    createRoom,
    updateRoom,
    deleteRoom,
    checkAvailability
} from '../controllers/room.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getRooms);
router.get('/:id', getRoom);
router.post('/availability', checkAvailability);

// Protected routes (admin only)
router.use(protect);
router.use(authorize('admin'));
router.post('/', createRoom);
router.put('/:id', updateRoom);
router.delete('/:id', deleteRoom);

export default router;