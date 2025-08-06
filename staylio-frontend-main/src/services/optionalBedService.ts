import { api } from './api';

export interface OptionalBed {
  id: string;
  name: string;
  description: string;
  type: string;
  price: number;
  maxQuantity: number;
  isActive: boolean;
  suitableForRoomTypes: number[];
}

export interface RoomType {
  id: number;
  name: string;
}

export const optionalBedService = {
  async getAllBeds(): Promise<OptionalBed[]> {
    const response = await api.get<OptionalBed[]>('/optionalbeds');
    return response.data;
  },

  async getBedById(id: string): Promise<OptionalBed> {
    const response = await api.get<OptionalBed>(`/optionalbeds/${id}`);
    return response.data;
  },

  async createBed(bed: Omit<OptionalBed, 'id'>): Promise<OptionalBed> {
    const response = await api.post<OptionalBed>('/optionalbeds', bed);
    return response.data;
  },

  async updateBed(id: string, bed: Omit<OptionalBed, 'id'>): Promise<void> {
    await api.put(`/optionalbeds/${id}`, bed);
  },

  async deleteBed(id: string): Promise<void> {
    await api.delete(`/optionalbeds/${id}`);
  },

  async getRoomTypes(): Promise<RoomType[]> {
    const response = await api.get<RoomType[]>('/optionalbeds/room-types');
    return response.data;
  }
};