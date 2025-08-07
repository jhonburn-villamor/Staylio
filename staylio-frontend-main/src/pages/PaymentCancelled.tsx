import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircleIcon, HomeIcon, RefreshCwIcon, FileTextIcon, CalendarIcon, UsersIcon } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { bookingService, Booking } from "@/services/bookingService";
import { paymentService } from "@/services/paymentService";
import { useToast } from "@/hooks/use-toast";
import { Price } from "@/components/ui/price";

const PaymentCancelled = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isRetrying, setIsRetrying] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const bookingId = searchParams.get('bookingId');
  
  console.log('[PaymentCancelled] Page loaded with bookingId:', bookingId);
  console.log('[PaymentCancelled] URL params:', window.location.search);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId) {
        setIsLoading(false);
        return;
      }

      try {
        const bookingData = await bookingService.getBookingById(bookingId);
        setBooking(bookingData);
        console.log('[PaymentCancelled] Booking data:', bookingData);
      } catch (error) {
        console.error('[PaymentCancelled] Failed to fetch booking:', error);
        toast({
          title: "Error",
          description: "Failed to load booking details",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId, toast]);

  const handleRetryPayment = async () => {
    console.log('[PaymentCancelled] Retry payment clicked for booking:', bookingId);
    
    if (!bookingId) {
      console.log('[PaymentCancelled] No booking ID, redirecting to booking page');
      navigate('/booking');
      return;
    }

    setIsRetrying(true);
    console.log('[PaymentCancelled] Initiating payment retry for booking:', bookingId);
    
    try {
      // Initiate payment for the existing booking
      const checkoutUrl = await paymentService.initiatePayment(bookingId);
      console.log('[PaymentCancelled] Payment retry successful, redirecting to:', checkoutUrl);
      window.location.href = checkoutUrl;
    } catch (error: any) {
      console.error('[PaymentCancelled] Failed to retry payment:', error);
      console.error('[PaymentCancelled] Error details:', error.response?.data);
      console.error('[PaymentCancelled] Error message:', error.message);
      
      toast({
        title: "Error",
        description: error.message || "Failed to retry payment. Please try again.",
        variant: "destructive"
      });
      setIsRetrying(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-gray">
      <Navigation />
      
      <div className="container mx-auto px-4 py-24">
        <Card className="max-w-2xl mx-auto shadow-elegant">
          <CardHeader className="text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircleIcon className="h-10 w-10 text-red-600" />
            </div>
            <CardTitle className="text-3xl">Payment Cancelled</CardTitle>
            <p className="text-xl text-text-subtle mt-2">
              Your payment was not completed
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {booking ? (
              <>
                <div className="bg-background rounded-lg p-6 space-y-4">
                  <h3 className="font-semibold text-lg mb-4">Booking Details</h3>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-text-subtle">Booking Reference</p>
                      <p className="font-medium">{booking.id.substring(0, 8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-text-subtle">Room</p>
                      <p className="font-medium">{booking.room?.title || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-text-subtle flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        Check-in
                      </p>
                      <p className="font-medium">{new Date(booking.checkIn).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-text-subtle flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        Check-out
                      </p>
                      <p className="font-medium">{new Date(booking.checkOut).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-text-subtle flex items-center gap-1">
                        <UsersIcon className="h-3 w-3" />
                        Guests
                      </p>
                      <p className="font-medium">
                        {booking.guests?.adults || 0} Adults
                        {booking.guests?.children ? `, ${booking.guests.children} Children` : ''}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-subtle">Total Amount</p>
                      <Price amount={booking.totalPrice} className="font-semibold text-primary text-lg" />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-background rounded-lg p-6 text-center">
                <p className="text-text-subtle mb-4">
                  Your booking has been saved but payment is required to confirm your reservation.
                </p>
                {bookingId && (
                  <p className="text-sm text-text-subtle">
                    Booking Reference: {bookingId.substring(0, 8).toUpperCase()}
                  </p>
                )}
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800 text-center">
                Your room selection will be held for 30 minutes. 
                Please complete payment to secure your booking.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button 
                variant="default" 
                onClick={handleRetryPayment}
                disabled={isRetrying}
                className="flex items-center gap-2"
              >
                <RefreshCwIcon className="h-4 w-4" />
                {isRetrying ? "Processing..." : "Retry Payment"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/bookings')}
                className="flex items-center gap-2"
              >
                <FileTextIcon className="h-4 w-4" />
                View My Bookings
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/')}
                className="flex items-center gap-2"
              >
                <HomeIcon className="h-4 w-4" />
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PaymentCancelled;