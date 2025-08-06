import { api } from './api';

export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: {
    adults: number;
    children: number;
  };
  totalPrice: number;
  status: number;
  paymentStatus: number;
  paymentMethod: number;
  specialRequests?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
  room?: {
    id: string;
    roomNumber: string;
    title: string;
  };
}

export interface CreateBookingRequest {
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: {
    adults: number;
    children: number;
  };
  paymentMethod: number;
  specialRequests?: string;
}

export const bookingService = {
  async createBooking(data: CreateBookingRequest): Promise<Booking> {
    const response = await api.post<Booking>('/bookings', data);
    return response.data;
  },

  async getMyBookings(): Promise<Booking[]> {
    const response = await api.get<Booking[]>('/bookings/my-bookings');
    return response.data;
  },

  async getAllBookings(): Promise<Booking[]> {
    const response = await api.get<Booking[]>('/bookings');
    return response.data;
  },
  
  async getBookingsByDateRange(startDate: Date, endDate: Date): Promise<Booking[]> {
    const params = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    };
    const response = await api.get<Booking[]>('/bookings', { params });
    return response.data;
  },

  async getBookingById(id: string): Promise<Booking> {
    const response = await api.get<Booking>(`/bookings/${id}`);
    return response.data;
  },

  async updateBookingStatus(id: string, status: number): Promise<void> {
    await api.patch(`/bookings/${id}/status`, status, {
      headers: { 'Content-Type': 'application/json' }
    });
  },

  async updatePaymentStatus(id: string, status: number): Promise<void> {
    await api.patch(`/bookings/${id}/payment-status`, status, {
      headers: { 'Content-Type': 'application/json' }
    });
  },

  async cancelBooking(id: string, reason: string): Promise<void> {
    await api.post(`/bookings/${id}/cancel`, JSON.stringify(reason), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// Helper functions for booking status
export const getBookingStatusName = (status: number): string => {
  const statuses = ['Pending', 'Confirmed', 'CheckedIn', 'CheckedOut', 'Cancelled'];
  return statuses[status] || 'Unknown';
};

export const getPaymentStatusName = (status: number): string => {
  const statuses = ['Pending', 'Paid', 'Failed', 'Refunded'];
  return statuses[status] || 'Unknown';
};

export const getPaymentMethodName = (method: number): string => {
  const methods = ['CreditCard', 'DebitCard', 'PayPal', 'BankTransfer', 'Cash'];
  return methods[method] || 'Unknown';
};