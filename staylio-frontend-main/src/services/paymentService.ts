import { api } from './api';

export interface CheckoutSessionResponse {
  sessionId: string;
  sessionToken: string;
  checkoutUrl: string;
  amount: number;
  fees: number;
  status: string;
  expiresAt: string;
  checkoutId?: string; // For backward compatibility
}

export interface PaymentStatus {
  paymentId: string;
  checkoutId: string;
  referenceNumber: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string;
  paidAt?: string;
  metadata: Record<string, string>;
}

export const paymentService = {
  async createCheckoutSession(bookingId: string): Promise<CheckoutSessionResponse> {
    console.log('[PaymentService] Creating checkout session for booking:', bookingId);
    try {
      const response = await api.post<CheckoutSessionResponse>(`/payment/checkout/${bookingId}`);
      console.log('[PaymentService] Checkout session created successfully:', response.data);
      
      // Store session ID and checkout ID for later use
      if (response.data.sessionId) {
        sessionStorage.setItem(`payment_session_${bookingId}`, response.data.sessionId);
        console.log('[PaymentService] Stored session ID:', response.data.sessionId);
      }
      
      // Also store checkout ID if it's different
      if (response.data.checkoutId && response.data.checkoutId !== response.data.sessionId) {
        sessionStorage.setItem(`payment_checkout_${bookingId}`, response.data.checkoutId);
        console.log('[PaymentService] Stored checkout ID:', response.data.checkoutId);
      }
      
      return response.data;
    } catch (error: any) {
      console.error('[PaymentService] Failed to create checkout session:', error);
      console.error('[PaymentService] Error response:', error.response?.data);
      console.error('[PaymentService] Error status:', error.response?.status);
      throw error;
    }
  },

  async getPaymentStatus(sessionId: string): Promise<PaymentStatus> {
    console.log('[PaymentService] Getting payment status for session:', sessionId);
    try {
      const response = await api.get<PaymentStatus>(`/payment/status/${sessionId}`);
      console.log('[PaymentService] Payment status retrieved:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[PaymentService] Failed to get payment status:', error);
      console.error('[PaymentService] Error response:', error.response?.data);
      throw error;
    }
  },

  async initiatePayment(bookingId: string): Promise<string> {
    console.log('[PaymentService] Initiating payment for booking:', bookingId);
    try {
      const session = await this.createCheckoutSession(bookingId);
      
      console.log('[PaymentService] Session received:', {
        sessionId: session?.sessionId,
        checkoutUrl: session?.checkoutUrl,
        amount: session?.amount,
        status: session?.status
      });
      
      // Validate the response
      if (!session || !session.checkoutUrl) {
        console.error('[PaymentService] Invalid session response:', session);
        throw new Error('Invalid payment session response - no checkout URL provided');
      }
      
      console.log('[PaymentService] Redirecting to checkout URL:', session.checkoutUrl);
      // Return the checkout URL for redirect
      return session.checkoutUrl;
    } catch (error: any) {
      console.error('[PaymentService] Failed to initiate payment:', error);
      console.error('[PaymentService] Error details:', error.response?.data);
      console.error('[PaymentService] Error message:', error.message);
      
      // Re-throw with more context
      if (error.response?.data?.message) {
        console.error('[PaymentService] API error message:', error.response.data.message);
        throw new Error(error.response.data.message);
      } else if (error.response?.data?.error) {
        console.error('[PaymentService] API error:', error.response.data.error);
        throw new Error(error.response.data.error);
      } else if (error.response?.status === 500) {
        console.error('[PaymentService] Server error (500)');
        throw new Error('Payment service is temporarily unavailable. Please try again later.');
      } else if (error.response?.status === 400) {
        console.error('[PaymentService] Bad request (400)');
        throw new Error('Invalid booking data for payment. Please contact support.');
      }
      
      throw error;
    }
  },

  async syncPaymentStatus(bookingId: string): Promise<{ status: string; paymentStatus: number }> {
    console.log('[PaymentService] Syncing payment status for booking:', bookingId);
    
    // Get stored session ID and checkout ID
    const sessionId = sessionStorage.getItem(`payment_session_${bookingId}`);
    const checkoutId = sessionStorage.getItem(`payment_checkout_${bookingId}`);
    console.log('[PaymentService] Retrieved session ID from storage:', sessionId);
    console.log('[PaymentService] Retrieved checkout ID from storage:', checkoutId);
    
    // Use checkout ID if available, otherwise use session ID
    const paymentId = checkoutId || sessionId;
    
    if (!paymentId) {
      console.error('[PaymentService] No session ID or checkout ID found for booking:', bookingId);
      throw new Error('No payment session found for this booking');
    }
    
    try {
      const response = await api.post<{ status: string; paymentStatus: number; message: string }>(
        `/payment/sync-status/${bookingId}`,
        { sessionId: paymentId }
      );
      console.log('[PaymentService] Payment sync response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[PaymentService] Failed to sync payment status:', error);
      console.error('[PaymentService] Error response:', error.response?.data);
      throw error;
    }
  }
};