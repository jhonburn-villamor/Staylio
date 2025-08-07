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
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  specialRequests?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  room?: {
    id: string;
    roomNumber: string;
    title: string;
    type?: string;
    price?: number;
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
  paymentMethod: string;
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

  async updateBookingStatus(id: string, status: string): Promise<void> {
    await api.patch(`/bookings/${id}/status`, JSON.stringify(status), {
      headers: { 'Content-Type': 'application/json' }
    });
  },

  async updatePaymentStatus(id: string, status: string): Promise<void> {
    await api.patch(`/bookings/${id}/payment-status`, JSON.stringify(status), {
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
export const getBookingStatusName = (status: string | number): string => {
  // Handle both numeric and string enum values from backend
  const statusMap: { [key: string | number]: string } = {
    // Numeric enum values
    0: 'Pending',
    1: 'Confirmed',
    2: 'Checked In',
    3: 'Checked Out',
    4: 'Cancelled',
    // String enum values for backward compatibility
    'Pending': 'Pending',
    'Confirmed': 'Confirmed',
    'CheckedIn': 'Checked In',
    'CheckedOut': 'Checked Out',
    'Cancelled': 'Cancelled'
  };
  return statusMap[status] || String(status) || 'Unknown';
};

export const getPaymentStatusName = (status: string | number): string => {
  // Handle both numeric and string enum values from backend
  const statusMap: { [key: string | number]: string } = {
    // Numeric enum values
    0: 'Pending',
    1: 'Paid',
    2: 'Refunded',
    3: 'Failed',
    // String enum values for backward compatibility
    'Pending': 'Pending',
    'Paid': 'Paid',
    'Failed': 'Failed',
    'Refunded': 'Refunded'
  };
  return statusMap[status] || String(status) || 'Unknown';
};

export const getPaymentMethodName = (method: string): string => {
  // Handle both old and new enum values from backend
  const methodMap: { [key: string]: string } = {
    // New enum values from backend
    'Card': 'Card',
    'Cash': 'Cash',
    'Transfer': 'Bank Transfer',
    // Legacy values for backward compatibility
    'CreditCard': 'Credit Card',
    'DebitCard': 'Debit Card',
    'PayPal': 'PayPal',
    'BankTransfer': 'Bank Transfer'
  };
  return methodMap[method] || method || 'Unknown';
};