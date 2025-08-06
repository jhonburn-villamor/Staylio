import { api } from './api';

export interface Room {
  id: string;
  roomNumber: string;
  type: number;
  title: string;
  description: string;
  price: number;
  capacity: {
    adults: number;
    children: number;
  };
  amenities: number[];
  images: Array<{
    url: string;
    caption?: string;
  }>;
  size: number;
  bedType: number;
  status: number;
  floor: number;
  rating?: number;
}

export interface AvailabilityQuery {
  checkIn: string;
  checkOut: string;
  adults?: number;
  children?: number;
}

export const roomService = {
  async getAllRooms(): Promise<Room[]> {
    const response = await api.get<Room[]>('/rooms');
    return response.data;
  },

  async getAvailableRooms(query: AvailabilityQuery): Promise<Room[]> {
    const response = await api.get<Room[]>('/rooms/available', { params: query });
    return response.data;
  },

  async getRoomById(id: string): Promise<Room> {
    const response = await api.get<Room>(`/rooms/${id}`);
    return response.data;
  },

  async createRoom(room: Omit<Room, 'id'>): Promise<Room> {
    const response = await api.post<Room>('/rooms', room);
    return response.data;
  },

  async updateRoom(id: string, room: Partial<Room>): Promise<Room> {
    const response = await api.put<Room>(`/rooms/${id}`, room);
    return response.data;
  },

  async deleteRoom(id: string): Promise<void> {
    await api.delete(`/rooms/${id}`);
  }
};

// Helper functions for room types and amenities
export const getRoomTypeName = (type: number): string => {
  const types = ['Standard', 'Deluxe', 'Suite', 'Executive', 'Presidential'];
  return types[type] || 'Unknown';
};

export const getBedTypeName = (type: number): string => {
  const types = ['Single', 'Double', 'Queen', 'King', 'Twin'];
  return types[type] || 'Unknown';
};

export const getAmenityName = (amenity: number): string => {
  const amenities = [
    'Wifi', 'TV', 'Air Conditioning', 'Minibar', 'Ocean View',
    'City View', 'Balcony', 'Kitchenette', 'Room Service',
    'Safe', 'Coffee Maker', 'Hair Dryer', 'Iron', 'Desk',
    'Bathtub', 'Shower', 'Bathrobe', 'Slippers'
  ];
  return amenities[amenity] || 'Unknown';
};