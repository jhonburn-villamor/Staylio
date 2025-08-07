import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircleIcon, CalendarIcon, UserIcon, MapPinIcon, CreditCardIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { bookingService } from "@/services/bookingService";
import { authService } from "@/services/authService";
import { paymentService } from "@/services/paymentService";
import { LoginModal } from "@/components/LoginModal";
import { useAuth } from "@/contexts/AuthContext";
import { Price } from "@/components/ui/price";
import standardRoom from "@/assets/standard-room.jpg";
import deluxeRoom from "@/assets/deluxe-room.jpg";
import suiteRoom from "@/assets/suite-room.jpg";

interface BookingConfirmationProps {
  bookingData: any;
  onBack: () => void;
}

const roomImages = [standardRoom, deluxeRoom, suiteRoom];

export function BookingConfirmation({ bookingData, onBack }: BookingConfirmationProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { toast } = useToast();
  const { isAuthenticated, refreshAuth } = useAuth();

  const numberOfNights = Math.ceil((bookingData.checkOut - bookingData.checkIn) / (1000 * 60 * 60 * 24));
  
  const calculateTotalAmount = () => {
    if (bookingData.selectedRooms && bookingData.selectedRooms.length > 0) {
      return bookingData.selectedRooms.reduce((total, item) => 
        total + (item.room.price * item.quantity * numberOfNights), 0);
    } else if (bookingData.selectedRoom) {
      return bookingData.selectedRoom.price * numberOfNights * bookingData.rooms;
    }
    return 0;
  };
  
  const totalAmount = calculateTotalAmount();
  const taxAmount = Math.round(totalAmount * 0.12);
  const finalTotal = totalAmount + taxAmount;

  const handleConfirmBooking = async () => {
    console.log('[BookingConfirmation] Starting booking confirmation process');
    console.log('[BookingConfirmation] Booking data:', bookingData);
    setIsProcessing(true);
    
    // Check if user is authenticated by checking for token
    const token = localStorage.getItem('token');
    console.log('[BookingConfirmation] Auth check - Token exists:', !!token, 'isAuthenticated:', isAuthenticated);
    
    if (!token || !isAuthenticated) {
      console.log('[BookingConfirmation] User not authenticated, showing login modal');
      toast({
        title: "Authentication Required",
        description: "Please log in to complete your booking.",
        variant: "destructive"
      });
      setIsProcessing(false);
      setShowLoginModal(true);
      return;
    }
    
    
    try {
      // Handle multiple room bookings
      if (bookingData.selectedRooms && bookingData.selectedRooms.length > 0) {
        // Create multiple bookings for each room
        const bookingPromises = [];
        
        for (const roomSelection of bookingData.selectedRooms) {
          for (let i = 0; i < roomSelection.quantity; i++) {
            // Get guest assignment for this specific room
            const guestAssignment = roomSelection.guests?.[i] || { adults: 2, children: 0 };
            
            const bookingRequest = {
              roomId: roomSelection.room.id,
              checkIn: bookingData.checkIn.toISOString(),
              checkOut: bookingData.checkOut.toISOString(),
              guests: {
                adults: guestAssignment.adults,
                children: guestAssignment.children
              },
              paymentMethod: 0, // CreditCard
              specialRequests: bookingData.guestInfo.specialRequests || "",
              // Include guest information from the form
              guestInfo: {
                firstName: bookingData.guestInfo.firstName || "",
                lastName: bookingData.guestInfo.lastName || "",
                email: bookingData.guestInfo.email || "",
                phone: bookingData.guestInfo.phone || ""
              }
            };
            bookingPromises.push(bookingService.createBooking(bookingRequest));
          }
        }
        
        console.log('[BookingConfirmation] Creating multiple bookings:', bookingPromises.length);
        const bookings = await Promise.all(bookingPromises);
        console.log('[BookingConfirmation] All bookings created successfully:', bookings);
        console.log('[BookingConfirmation] First booking ID for payment:', bookings[0].id);
        
        toast({
          title: "Bookings Created!",
          description: `${bookings.length} room${bookings.length > 1 ? 's' : ''} booked successfully. Redirecting to payment...`,
        });
        
        // Use the first booking for payment (you might want to handle multi-booking payment differently)
        const booking = bookings[0];
        
        // Initiate payment with Saligpay
        console.log('[BookingConfirmation] Initiating payment for booking:', booking.id);
        try {
          const checkoutUrl = await paymentService.initiatePayment(booking.id);
          console.log('[BookingConfirmation] Payment initiated successfully, redirecting to:', checkoutUrl);
          window.location.href = checkoutUrl;
        } catch (paymentError: any) {
          console.error('[BookingConfirmation] Payment initiation failed:', paymentError);
          console.error('[BookingConfirmation] Payment error details:', paymentError.response?.data);
          console.error('[BookingConfirmation] Payment error message:', paymentError.message);
          
          // Store bookings as pending for reference
          const existingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
          existingBookings.push(...bookings);
          localStorage.setItem('pendingBookings', JSON.stringify(existingBookings));
          
          // Get error message
          let errorMessage = "Payment processing failed. ";
          if (paymentError.response?.data?.message) {
            errorMessage += paymentError.response.data.message;
          } else if (paymentError.message) {
            errorMessage += paymentError.message;
          } else {
            errorMessage += "Please try again later.";
          }
          
          // Show error and redirect to payment cancelled page
          toast({
            title: "Payment Error",
            description: errorMessage,
            variant: "destructive"
          });
          
          // Redirect to payment cancelled page after a short delay
          setTimeout(() => {
            window.location.href = `/booking/payment-cancelled?bookingId=${booking.id}`;
          }, 2000);
        }
      } else {
        // Single room booking (backward compatibility)
        const bookingRequest = {
          roomId: bookingData.selectedRoom.id,
          checkIn: bookingData.checkIn.toISOString(),
          checkOut: bookingData.checkOut.toISOString(),
          guests: {
            adults: bookingData.adults || 2,
            children: bookingData.children || 0
          },
          paymentMethod: 0, // CreditCard
          specialRequests: bookingData.guestInfo.specialRequests || "",
          // Include guest information from the form
          guestInfo: {
            firstName: bookingData.guestInfo.firstName || "",
            lastName: bookingData.guestInfo.lastName || "",
            email: bookingData.guestInfo.email || "",
            phone: bookingData.guestInfo.phone || ""
          }
        };
      
        console.log('[BookingConfirmation] Single room booking request:', bookingRequest);
        console.log('[BookingConfirmation] Selected room:', bookingData.selectedRoom);
        console.log('[BookingConfirmation] Auth token present:', !!localStorage.getItem('token'));
        console.log('[BookingConfirmation] User authenticated:', isAuthenticated);
        
        console.log('[BookingConfirmation] Creating booking...');
        const booking = await bookingService.createBooking(bookingRequest);
        console.log('[BookingConfirmation] Booking created successfully:', booking);
        console.log('[BookingConfirmation] Booking ID:', booking.id);
        console.log('[BookingConfirmation] Booking status:', booking.status);
        console.log('[BookingConfirmation] Payment status:', booking.paymentStatus);
        
        toast({
          title: "Booking Created!",
          description: "Redirecting to payment...",
        });
        
        // Initiate payment with Saligpay
        console.log('[BookingConfirmation] Initiating payment for booking:', booking.id);
        try {
          const checkoutUrl = await paymentService.initiatePayment(booking.id);
          console.log('[BookingConfirmation] Payment initiated successfully, redirecting to:', checkoutUrl);
          
          // Redirect to Saligpay checkout
          window.location.href = checkoutUrl;
        } catch (paymentError: any) {
          console.error('Payment initiation failed:', paymentError);
          console.error('Payment error details:', paymentError.response?.data);
          
          // Store booking as pending for reference
          const existingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
          existingBookings.push(booking);
          localStorage.setItem('pendingBookings', JSON.stringify(existingBookings));
          
          // Get error message
          let errorMessage = "Payment processing failed. ";
          if (paymentError.response?.data?.message) {
            errorMessage += paymentError.response.data.message;
          } else if (paymentError.message) {
            errorMessage += paymentError.message;
          } else {
            errorMessage += "Please try again later.";
          }
          
          // Show error and redirect to payment cancelled page
          toast({
            title: "Payment Error",
            description: errorMessage,
            variant: "destructive"
          });
          
          // Redirect to payment cancelled page after a short delay
          setTimeout(() => {
            window.location.href = `/booking/payment-cancelled?bookingId=${booking.id}`;
          }, 2000);
        }
      }
      
    } catch (error: any) {
      console.error('Booking error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      let errorMessage = "Failed to create booking. Please try again.";
      
      // Handle specific error cases
      if (error.response?.status === 401) {
        errorMessage = "Your session has expired. Please log in again.";
        // Clear invalid token
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setShowLoginModal(true);
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = Object.values(error.response.data.errors).flat().join(', ');
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Booking Failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircleIcon className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Confirm Your Booking
        </h2>
        <p className="text-xl text-text-subtle">
          Please review your booking details before confirmation
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Booking Details */}
        <div className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Stay Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-text-subtle">Check-in</div>
                  <div className="font-medium">{bookingData.checkIn?.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</div>
                  <div className="text-sm text-text-subtle">After 3:00 PM</div>
                </div>
                <div>
                  <div className="text-sm text-text-subtle">Check-out</div>
                  <div className="font-medium">{bookingData.checkOut?.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</div>
                  <div className="text-sm text-text-subtle">Before 12:00 PM</div>
                </div>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">{numberOfNights} night{numberOfNights > 1 ? 's' : ''}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                Guest Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span>Name:</span>
                <span className="font-medium">
                  {bookingData.guestInfo?.firstName} {bookingData.guestInfo?.lastName}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Email:</span>
                <span className="font-medium">{bookingData.guestInfo?.email}</span>
              </div>
              <div className="flex justify-between">
                <span>Phone:</span>
                <span className="font-medium">{bookingData.guestInfo?.phone}</span>
              </div>
              <div className="flex justify-between">
                <span>Guests:</span>
                <span className="font-medium">{bookingData.guests}</span>
              </div>
              {bookingData.guestInfo?.specialRequests && (
                <div className="pt-2 border-t">
                  <div className="text-sm text-text-subtle">Special Requests:</div>
                  <div className="text-sm">{bookingData.guestInfo?.specialRequests}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Room & Pricing */}
        <div className="space-y-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Room Selection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {bookingData.selectedRooms && bookingData.selectedRooms.length > 0 ? (
                  bookingData.selectedRooms.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 pb-3 border-b last:border-0">
                      <img 
                        src={item.room.image || roomImages[index % roomImages.length]} 
                        alt={item.room.name}
                        className="w-20 h-20 object-cover rounded-lg"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = roomImages[index % roomImages.length];
                        }}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.room.name}</h3>
                        <p className="text-sm text-text-subtle">{item.room.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {item.room.size}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            Up to {item.room.capacity} guests
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-text-subtle">Quantity: {item.quantity}</div>
                        {item.guests && item.guests.length > 0 && (
                          <div className="text-xs text-text-subtle mt-1">
                            {item.guests.map((g, idx) => (
                              <div key={idx}>
                                Room {idx + 1}: {g.adults} adult{g.adults > 1 ? 's' : ''}
                                {g.children > 0 && `, ${g.children} child${g.children > 1 ? 'ren' : ''}`}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-4">
                    <img 
                      src={bookingData.selectedRoom?.image || roomImages[0]} 
                      alt={bookingData.selectedRoom?.name}
                      className="w-20 h-20 object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = roomImages[0];
                      }}
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold">{bookingData.selectedRoom?.name}</h3>
                      <p className="text-sm text-text-subtle">{bookingData.selectedRoom?.description}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {bookingData.selectedRoom?.size}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          Up to {bookingData.selectedRoom?.capacity} guests
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-text-subtle">Number of rooms: {bookingData.rooms}</div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCardIcon className="h-5 w-5" />
                Pricing Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {bookingData.selectedRooms && bookingData.selectedRooms.length > 0 ? (
                <>
                  {bookingData.selectedRooms.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="flex items-center gap-1">
                        {item.room.name} - <Price amount={item.room.price} /> × {numberOfNights} night{numberOfNights > 1 ? 's' : ''} × {item.quantity}
                      </span>
                      <Price amount={item.room.price * numberOfNights * item.quantity} />
                    </div>
                  ))}
                </>
              ) : (
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <Price amount={bookingData.selectedRoom?.price || 0} /> × {numberOfNights} night{numberOfNights > 1 ? 's' : ''} × {bookingData.rooms} room{bookingData.rooms > 1 ? 's' : ''}
                  </span>
                  <Price amount={totalAmount} />
                </div>
              )}
              <div className="flex justify-between">
                <span>Taxes & Fees</span>
                <Price amount={taxAmount} />
              </div>
              <div className="border-t pt-3 flex justify-between font-semibold text-lg">
                <span>Total Amount</span>
                <Price amount={finalTotal} className="text-primary" />
              </div>
              <div className="text-xs text-text-subtle">
                * Payment will be processed upon confirmation
              </div>
            </CardContent>
          </Card>

          <Card className="bg-luxury-gold/10 border-luxury-gold/20 shadow-card">
            <CardContent className="p-4">
              <div className="text-sm">
                <h4 className="font-semibold text-luxury-gold mb-2">Cancellation Policy</h4>
                <p className="text-xs">
                  Free cancellation until 24 hours before check-in. 
                  After that, the first night will be charged.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-between max-w-md mx-auto">
        <Button variant="outline" onClick={onBack}>
          Back to Guest Info
        </Button>
        <Button 
          variant="luxury" 
          onClick={handleConfirmBooking}
          disabled={isProcessing}
          className="px-8"
        >
          {isProcessing ? "Processing..." : "Confirm Booking"}
        </Button>
      </div>
      
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={async () => {
          setShowLoginModal(false);
          await refreshAuth();
          // Small delay to ensure auth state is updated
          setTimeout(() => {
            handleConfirmBooking();
          }, 500);
        }}
      />
    </div>
  );
}