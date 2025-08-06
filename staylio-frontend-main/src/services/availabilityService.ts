import { api } from './api';

export interface BlockedPeriod {
  id: string;
  roomId: string;
  roomNumber: string;
  startDate: string;
  endDate: string;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface BlockRoomRequest {
  roomId: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface AvailabilityCalendar {
  year: number;
  month: number;
  rooms: Array<{
    id: string;
    roomNumber: string;
    title?: string;
  }>;
  availability: {
    [roomId: string]: {
      [day: number]: 'available' | 'booked' | 'blocked';
    };
  };
}

export const availabilityService = {
  async getBlockedPeriods(startDate?: Date, endDate?: Date): Promise<BlockedPeriod[]> {
    const params: any = {};
    if (startDate) params.startDate = startDate.toISOString();
    if (endDate) params.endDate = endDate.toISOString();
    
    const response = await api.get<BlockedPeriod[]>('/availability/blocked-periods', { params });
    return response.data;
  },

  async blockRoom(data: BlockRoomRequest): Promise<BlockedPeriod> {
    const response = await api.post<BlockedPeriod>('/availability/block', data);
    return response.data;
  },

  async unblockRoom(id: string): Promise<void> {
    await api.delete(`/availability/unblock/${id}`);
  },

  async getCalendarAvailability(year: number, month: number): Promise<AvailabilityCalendar> {
    const response = await api.get<AvailabilityCalendar>(`/availability/calendar/${year}/${month}`);
    return response.data;
  }
};