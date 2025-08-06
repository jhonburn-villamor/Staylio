import { api } from './api';

export interface BlockedPeriod {
  id: string;
  roomId: string;
  roomNumber: string;
  startDate: Date;
  endDate: Date;
  reason: string;
  createdBy: string;
  createdAt: Date;
}

export interface BlockRoomRequest {
  roomId: string;
  startDate: Date;
  endDate: Date;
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
    // Convert date strings to Date objects
    return response.data.map(bp => ({
      ...bp,
      startDate: new Date(bp.startDate),
      endDate: new Date(bp.endDate),
      createdAt: new Date(bp.createdAt)
    }));
  },

  async blockRoom(data: BlockRoomRequest): Promise<BlockedPeriod> {
    // Convert dates to ISO strings for API
    const requestData = {
      ...data,
      startDate: data.startDate.toISOString(),
      endDate: data.endDate.toISOString()
    };
    const response = await api.post<BlockedPeriod>('/availability/block', requestData);
    // Convert response dates to Date objects
    return {
      ...response.data,
      startDate: new Date(response.data.startDate),
      endDate: new Date(response.data.endDate),
      createdAt: new Date(response.data.createdAt)
    };
  },

  async unblockRoom(id: string): Promise<void> {
    await api.delete(`/availability/unblock/${id}`);
  },

  async getCalendarAvailability(year: number, month: number): Promise<AvailabilityCalendar> {
    const response = await api.get<AvailabilityCalendar>(`/availability/calendar/${year}/${month}`);
    return response.data;
  }
};