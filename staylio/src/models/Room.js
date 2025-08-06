import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: [true, 'Please add a room number'],
        unique: true,
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Please specify room type'],
        enum: ['standard', 'deluxe', 'suite', 'presidential'],
        default: 'standard'
    },
    title: {
        type: String,
        required: [true, 'Please add a room title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [500, 'Description cannot be more than 500 characters']
    },
    price: {
        type: Number,
        required: [true, 'Please add a price per night'],
        min: [0, 'Price cannot be negative']
    },
    capacity: {
        adults: {
            type: Number,
            required: true,
            min: [1, 'Room must accommodate at least 1 adult'],
            max: [10, 'Room cannot accommodate more than 10 adults']
        },
        children: {
            type: Number,
            default: 0,
            min: [0, 'Children count cannot be negative'],
            max: [10, 'Room cannot accommodate more than 10 children']
        }
    },
    amenities: [{
        type: String,
        enum: ['wifi', 'tv', 'minibar', 'airconditioning', 'balcony', 'oceanview', 'kitchenette', 'roomservice', 'safe', 'parking']
    }],
    images: [{
        url: {
            type: String,
            required: true
        },
        caption: String
    }],
    size: {
        type: Number,
        required: [true, 'Please add room size in square meters'],
        min: [10, 'Room size must be at least 10 square meters']
    },
    bedType: {
        type: String,
        required: [true, 'Please specify bed type'],
        enum: ['single', 'double', 'queen', 'king', 'twin']
    },
    status: {
        type: String,
        enum: ['available', 'occupied', 'maintenance', 'reserved'],
        default: 'available'
    },
    floor: {
        type: Number,
        required: [true, 'Please specify floor number'],
        min: [1, 'Floor must be at least 1']
    },
    lastCleaned: {
        type: Date,
        default: Date.now
    },
    rating: {
        type: Number,
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot be more than 5']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for availability check
roomSchema.virtual('isAvailable').get(function() {
    return this.status === 'available';
});

// Index for better query performance
roomSchema.index({ type: 1, price: 1 });
roomSchema.index({ status: 1 });

const Room = mongoose.model('Room', roomSchema);

export default Room;