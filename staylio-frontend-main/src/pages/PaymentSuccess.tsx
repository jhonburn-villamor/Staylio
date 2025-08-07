import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircleIcon, HomeIcon, FileTextIcon, CalendarIcon, UsersIcon, BedIcon } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { bookingService, Booking, getBookingStatusName, getPaymentStatusName } from "@/services/bookingService";
import { paymentService } from "@/services/paymentService";
import { useToast } from "@/hooks/use-toast";
import { Price } from "@/components/ui/price";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [booking, setBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingPayment, setIsCheckingPayment] = useState(true);
  const [attemptCount, setAttemptCount] = useState(0);
  const [canManualCheck, setCanManualCheck] = useState(false);

  const bookingId = searchParams.get('bookingId');

  // Helper function to normalize payment status (handle both string and number)
  const normalizePaymentStatus = (status: any): number => {
    if (typeof status === 'number') return status;
    if (typeof status === 'string') {
      // Handle numeric strings
      const numericValue = parseInt(status, 10);
      if (!isNaN(numericValue)) return numericValue;

      // Handle text status values
      const statusLower = status.toLowerCase();
      if (statusLower === 'paid' || statusLower === 'completed' || statusLower === 'success') return 1;
      if (statusLower === 'failed' || statusLower === 'cancelled' || statusLower === 'error') return 3;
      if (statusLower === 'refunded') return 2;
      if (statusLower === 'pending' || statusLower === 'processing') return 0;
    }
    return 0; // Default to pending
  };

  // Helper function to normalize booking status
  const normalizeBookingStatus = (status: any): number => {
    if (typeof status === 'number') return status;
    if (typeof status === 'string') {
      const statusLower = status.toLowerCase();
      if (statusLower === 'confirmed' || statusLower === 'active') return 1;
      if (statusLower === 'cancelled') return 2;
      if (statusLower === 'completed') return 3;
    }
    return 0; // Default to pending
  };

  useEffect(() => {
    const fetchBooking = async () => {
      console.log('[PaymentSuccess] Page loaded with bookingId:', bookingId);
      console.log('[PaymentSuccess] URL params:', window.location.search);

      if (!bookingId) {
        console.log('[PaymentSuccess] No booking ID found in URL');
        setIsLoading(false);
        return;
      }

      try {
        // Wait a bit for webhook to process
        console.log('[PaymentSuccess] Waiting 2 seconds for webhook to process...');
        await new Promise(resolve => setTimeout(resolve, 2000));

        console.log('[PaymentSuccess] Fetching booking details for:', bookingId);
        const bookingData = await bookingService.getBookingById(bookingId);
        setBooking(bookingData);
        console.log('[PaymentSuccess] Initial booking data:', bookingData);
        console.log('[PaymentSuccess] Booking status:', bookingData.status, '(0=Pending, 1=Confirmed)');
        console.log('[PaymentSuccess] Payment status:', bookingData.paymentStatus, '(0=Pending, 1=Paid, 2=Refunded, 3=Failed)');

        // Normalize the payment status to handle both string and number values
        const paymentStatus = normalizePaymentStatus(bookingData.paymentStatus);
        bookingData.paymentStatus = paymentStatus.toString(); // Update the booking data with normalized status as number
        console.log('[PaymentSuccess] Normalized payment status:', paymentStatus);

        // Check if payment is actually successful
        if (paymentStatus === 0) { // 0 = Pending
          console.log('[PaymentSuccess] Payment is pending, will attempt to sync with Saligpay');

          // First, try to sync payment status from Saligpay
          try {
            console.log('[PaymentSuccess] Attempting to sync payment status from Saligpay...');
            const syncResult = await paymentService.syncPaymentStatus(bookingId);
            console.log('[PaymentSuccess] Sync result:', syncResult);

            if (syncResult.paymentStatus !== 0) {
              // Payment status has been updated, refetch booking
              const updatedBooking = await bookingService.getBookingById(bookingId);
              setBooking(updatedBooking);

              if (syncResult.paymentStatus === 1) {
                console.log('[PaymentSuccess] Payment confirmed via sync!');
                setIsCheckingPayment(false);
                // Continue to store in localStorage below
              } else if (syncResult.paymentStatus === 3) {
                console.log('[PaymentSuccess] Payment failed via sync!');
                navigate(`/booking/payment-cancelled?bookingId=${bookingId}`);
                return;
              }
            } else {
              console.log('[PaymentSuccess] Payment still pending after sync, will poll for updates');
            }
          } catch (syncError) {
            console.error('[PaymentSuccess] Failed to sync payment status:', syncError);
            // Continue with polling if sync fails
          }

          // If still pending after sync, poll for updates
          const currentBooking = booking || bookingData;
          if (normalizePaymentStatus(currentBooking?.paymentStatus) === 0) {
            let attempts = 0;
            const maxAttempts = 5; // Reduced since we already tried sync

            const checkPaymentStatus = async () => {
              if (attempts >= maxAttempts) {
                // Max attempts reached, show pending status
                setIsCheckingPayment(false);
                setCanManualCheck(true);
                return;
              }

              attempts++;
              setAttemptCount(attempts);

              try {
                console.log('[PaymentSuccess] Checking payment status - Attempt:', attempts);
                const updatedBooking = await bookingService.getBookingById(bookingId);
                setBooking(updatedBooking);
                console.log('[PaymentSuccess] Updated booking data:', updatedBooking);
                console.log('[PaymentSuccess] Payment status:', updatedBooking.paymentStatus, '(0=Pending, 1=Paid, 2=Refunded, 3=Failed)');
                console.log('[PaymentSuccess] Booking status:', updatedBooking.status, '(0=Pending, 1=Confirmed)');

                const updatedPaymentStatus = normalizePaymentStatus(updatedBooking.paymentStatus);
                updatedBooking.paymentStatus = updatedPaymentStatus.toString(); // Normalize for UI as number

                if (updatedPaymentStatus === 1) { // Payment confirmed
                  console.log('[PaymentSuccess] Payment confirmed! Updating local storage...');
                  // Store as confirmed
                  const existingBookings = JSON.parse(localStorage.getItem('confirmedBookings') || '[]');
                  const bookingExists = existingBookings.some((b: any) => b.id === bookingId);
                  if (!bookingExists) {
                    existingBookings.push(updatedBooking);
                    localStorage.setItem('confirmedBookings', JSON.stringify(existingBookings));
                  }

                  // Remove from pending bookings
                  const pendingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
                  const updatedPending = pendingBookings.filter((b: any) => b.id !== bookingId);
                  localStorage.setItem('pendingBookings', JSON.stringify(updatedPending));

                  setIsCheckingPayment(false);
                  toast({
                    title: "Payment Confirmed!",
                    description: "Your booking has been successfully confirmed.",
                  });
                } else if (updatedPaymentStatus === 3) { // Payment failed (3 = Failed)
                  console.log('[PaymentSuccess] Payment failed! Redirecting to cancelled page...');
                  // Redirect to payment cancelled page
                  navigate(`/booking/payment-cancelled?bookingId=${bookingId}`);
                } else {
                  console.log('[PaymentSuccess] Payment still pending, checking again in 3 seconds...');
                  // Still pending, check again
                  setTimeout(checkPaymentStatus, 3000);
                }
              } catch (error) {
                console.error('Error checking payment status:', error);
                // Continue checking even if there's an error
                if (attempts < maxAttempts) {
                  setTimeout(checkPaymentStatus, 3000);
                } else {
                  setIsCheckingPayment(false);
                  setCanManualCheck(true);
                }
              }
            };

            // Start checking
            setTimeout(checkPaymentStatus, 3000);
          }
        } else if (paymentStatus === 1) { // Already paid
          // Store as confirmed
          const existingBookings = JSON.parse(localStorage.getItem('confirmedBookings') || '[]');
          const bookingExists = existingBookings.some((b: any) => b.id === bookingId);
          if (!bookingExists) {
            existingBookings.push(bookingData);
            localStorage.setItem('confirmedBookings', JSON.stringify(existingBookings));
          }

          // Remove from pending bookings
          const pendingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
          const updatedPending = pendingBookings.filter((b: any) => b.id !== bookingId);
          localStorage.setItem('pendingBookings', JSON.stringify(updatedPending));

          setIsCheckingPayment(false);
        } else if (paymentStatus === 3) { // Payment failed (3 = Failed)
          // Redirect to payment cancelled page
          navigate(`/booking/payment-cancelled?bookingId=${bookingId}`);
        }
      } catch (error) {
        console.error('Failed to fetch booking:', error);
        toast({
          title: "Error",
          description: "Failed to load booking details",
          variant: "destructive"
        });
        setIsCheckingPayment(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId, toast, navigate]);

  const handleManualCheck = async () => {
    if (!bookingId) return;

    setIsCheckingPayment(true);
    setCanManualCheck(false);

    try {
      const updatedBooking = await bookingService.getBookingById(bookingId);

      // Normalize payment status before setting booking
      const paymentStatus = normalizePaymentStatus(updatedBooking.paymentStatus);
      updatedBooking.paymentStatus = paymentStatus.toString(); // Ensure it's stored as a string for consistency
      setBooking(updatedBooking);

      if (paymentStatus === 1) { // Payment confirmed
        // Store as confirmed
        const existingBookings = JSON.parse(localStorage.getItem('confirmedBookings') || '[]');
        if (!existingBookings.some((b: any) => b.id === bookingId)) {
          existingBookings.push(updatedBooking);
          localStorage.setItem('confirmedBookings', JSON.stringify(existingBookings));
        }

        const pendingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
        const updatedPending = pendingBookings.filter((b: any) => b.id !== bookingId);
        localStorage.setItem('pendingBookings', JSON.stringify(updatedPending));

        toast({
          title: "Payment Confirmed!",
          description: "Your booking has been successfully confirmed.",
        });
      } else if (paymentStatus === 3) { // Payment failed
        navigate(`/booking/payment-cancelled?bookingId=${bookingId}`);
      } else {
        toast({
          title: "Payment Still Processing",
          description: "Your payment is still being processed. Please try again later.",
          variant: "default"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to check payment status",
        variant: "destructive"
      });
    } finally {
      setIsCheckingPayment(false);
      setCanManualCheck(true);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-warm-gray">
        <Navigation />
        <div className="container mx-auto px-4 py-24 text-center">
          <p className="text-xl">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-gray">
      <Navigation />

      <div className="container mx-auto px-4 py-24">
        <Card className="max-w-2xl mx-auto shadow-elegant">
          <CardHeader className="text-center">
            {isCheckingPayment ? (
              <>
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <div className="h-10 w-10 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin" />
                </div>
                <CardTitle className="text-3xl">Processing Payment</CardTitle>
                <p className="text-xl text-text-subtle mt-2">
                  Please wait while we confirm your payment...
                </p>
              </>
            ) : normalizePaymentStatus(booking?.paymentStatus) === 1 ? (
              <>
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircleIcon className="h-10 w-10 text-green-600" />
                </div>
                <CardTitle className="text-3xl">Payment Successful!</CardTitle>
                <p className="text-xl text-text-subtle mt-2">
                  Thank you for your booking
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircleIcon className="h-10 w-10 text-yellow-600" />
                </div>
                <CardTitle className="text-3xl">Payment Pending</CardTitle>
                <p className="text-xl text-text-subtle mt-2">
                  Your booking is awaiting payment confirmation
                </p>
              </>
            )}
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
                      <p className="text-text-subtle">Booking Status</p>
                      <p className={`font-medium ${getBookingStatusName(booking.status) === 'Confirmed' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {getBookingStatusName(booking.status)}
                      </p>
                    </div>
                    <div>
                      <p className="text-text-subtle flex items-center gap-1">
                        <BedIcon className="h-3 w-3" />
                        Room
                      </p>
                      <p className="font-medium">{booking.room?.title || booking.room?.roomNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-text-subtle">Room Type</p>
                      <p className="font-medium">{booking.room?.type || 'N/A'}</p>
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
                      <p className="text-text-subtle">Nights</p>
                      <p className="font-medium">
                        {Math.ceil((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / (1000 * 60 * 60 * 24))}
                      </p>
                    </div>
                    <div className="col-span-2 border-t pt-4">
                      <div className="flex justify-between items-center">
                        <p className="text-text-subtle">Total Amount</p>
                        <Price amount={booking.totalPrice} className="font-bold text-primary text-xl" />
                      </div>
                    </div>
                    <div className="col-span-2">
                      <p className="text-text-subtle">Payment Status</p>
                      <p className={`font-medium ${getPaymentStatusName(booking.paymentStatus) === 'Paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {getPaymentStatusName(booking.paymentStatus)}
                      </p>
                    </div>
                  </div>
                </div>

                {normalizePaymentStatus(booking.paymentStatus) === 1 ? (
                  <div className="bg-luxury-gold/10 border border-luxury-gold/20 rounded-lg p-4">
                    <p className="text-sm text-center">
                      A confirmation email has been sent to your registered email address with all booking details.
                    </p>
                  </div>
                ) : isCheckingPayment ? (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-center text-blue-800">
                      We're verifying your payment. This usually takes just a moment...
                    </p>
                    {attemptCount > 3 && (
                      <p className="text-xs text-center text-blue-600 mt-2">
                        Still checking... (Attempt {attemptCount}/5)
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-center text-yellow-800">
                      Your payment is still being processed. You can check the status in "My Bookings".
                    </p>
                    {canManualCheck && (
                      <div className="mt-3 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleManualCheck}
                        >
                          Check Payment Status
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-text-subtle">Booking details not available</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                variant="default"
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

export default PaymentSuccess;