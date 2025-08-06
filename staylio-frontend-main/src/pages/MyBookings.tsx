import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarIcon, MapPinIcon, UserIcon } from "lucide-react";
import { bookingService, getBookingStatusName, getPaymentStatusName } from "@/services/bookingService";
import { paymentService } from "@/services/paymentService";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const MyBookings = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const fetchMyBookings = async () => {
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load bookings",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    
    try {
      await bookingService.cancelBooking(bookingId, "Customer requested cancellation");
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully"
      });
      fetchMyBookings();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to cancel booking",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'bg-yellow-100 text-yellow-800'; // Pending
      case 1: return 'bg-green-100 text-green-800'; // Confirmed
      case 2: return 'bg-blue-100 text-blue-800'; // CheckedIn
      case 3: return 'bg-gray-100 text-gray-800'; // CheckedOut
      case 4: return 'bg-red-100 text-red-800'; // Cancelled
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'bg-yellow-100 text-yellow-800'; // Pending
      case 1: return 'bg-green-100 text-green-800'; // Paid
      case 2: return 'bg-red-100 text-red-800'; // Failed
      case 3: return 'bg-blue-100 text-blue-800'; // Refunded
      default: return 'bg-gray-100 text-gray-800';
    }
  };


  return (
    <div className="min-h-screen bg-warm-gray">
      <Navigation />
      
      <div className="container mx-auto px-4 py-24">
        <h1 className="text-4xl font-bold mb-8">My Bookings</h1>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-16">
              <p className="text-muted-foreground mb-4">You have no bookings yet</p>
              <Button onClick={() => window.location.href = '/booking'}>
                Book a Room
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        Booking #{booking.id.slice(0, 8)}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Room {booking.room?.roomNumber} - {booking.room?.title}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getStatusColor(booking.status)}>
                        {getBookingStatusName(booking.status)}
                      </Badge>
                      <Badge className={getPaymentStatusColor(booking.paymentStatus)}>
                        {getPaymentStatusName(booking.paymentStatus)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Check-in</p>
                        <p className="font-medium">
                          {new Date(booking.checkIn).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Check-out</p>
                        <p className="font-medium">
                          {new Date(booking.checkOut).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserIcon className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Guests</p>
                        <p className="font-medium">
                          {booking.guests.adults} Adults
                          {booking.guests.children > 0 && `, ${booking.guests.children} Children`}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="text-xl font-bold">₱{booking.totalPrice.toFixed(2)}</p>
                    </div>
                    <div className="flex gap-2">
                      {booking.paymentStatus === 0 && ( // Payment Pending
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={async () => {
                            try {
                              const checkoutUrl = await paymentService.initiatePayment(booking.id);
                              window.location.href = checkoutUrl;
                            } catch (error) {
                              toast({
                                title: "Payment Error",
                                description: "Failed to initiate payment",
                                variant: "destructive"
                              });
                            }
                          }}
                        >
                          Complete Payment
                        </Button>
                      )}
                      {booking.status === 0 && ( // Only show cancel for pending bookings
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleCancelBooking(booking.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;