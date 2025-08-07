import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, UserIcon, BedIcon, SearchIcon, FilterIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { bookingService, Booking, getBookingStatusName, getPaymentStatusName } from "@/services/bookingService";
import { Price } from "@/components/ui/price";
import { roomService } from "@/services/roomService";

interface BookingWithDetails extends Booking {
  room?: any;
  user?: any;
}

const Admin = () => {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<BookingWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchTerm, statusFilter]);

  const loadBookings = async () => {
    setIsLoading(true);
    try {
      const apiBookings = await bookingService.getAllBookings();
      
      // Fetch room details for each booking
      const bookingsWithDetails = await Promise.all(
        apiBookings.map(async (booking) => {
          try {
            const room = await roomService.getRoomById(booking.roomId);
            return { ...booking, room };
          } catch (error) {
            console.error('Error fetching room details:', error);
            return booking;
          }
        })
      );
      
      setBookings(bookingsWithDetails);
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast({
        title: "Error Loading Bookings",
        description: "Failed to load bookings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = bookings;

    if (searchTerm) {
      filtered = filtered.filter(booking => 
        booking.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      const statusMap: { [key: string]: string } = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'checked-in': 'CheckedIn',
        'checked-out': 'CheckedOut',
        'cancelled': 'Cancelled'
      };
      filtered = filtered.filter(booking => booking.status === statusMap[statusFilter]);
    }

    setFilteredBookings(filtered);
  };

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const statusMap: { [key: string]: string } = {
        'pending': 'Pending',
        'confirmed': 'Confirmed',
        'checked-in': 'CheckedIn',
        'checked-out': 'CheckedOut',
        'cancelled': 'Cancelled'
      };
      
      await bookingService.updateBookingStatus(bookingId, statusMap[newStatus]);
      
      toast({
        title: "Status Updated",
        description: `Booking status changed to ${newStatus}`,
      });
      
      // Reload bookings to get updated data
      await loadBookings();
    } catch (error) {
      console.error('Error updating booking status:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update booking status. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Confirmed': return 'bg-green-100 text-green-800';
      case 'CheckedIn': return 'bg-blue-100 text-blue-800';
      case 'CheckedOut': return 'bg-gray-100 text-gray-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-warm-gray pt-20 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4">Booking Management</h1>
            <p className="text-xl text-text-subtle">Manage all hotel reservations</p>
          </div>

          {/* Filters */}
          <Card className="mb-8 shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FilterIcon className="h-5 w-5" />
                Filters & Search
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by booking ID, guest name, or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bookings</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="checked-in">Checked In</SelectItem>
                  <SelectItem value="checked-out">Checked Out</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Bookings List */}
          <div className="space-y-6">
            {isLoading ? (
              <Card className="shadow-elegant">
                <CardContent className="p-8 text-center">
                  <p className="text-xl text-text-subtle">Loading bookings...</p>
                </CardContent>
              </Card>
            ) : filteredBookings.length === 0 ? (
              <Card className="shadow-elegant">
                <CardContent className="p-8 text-center">
                  <p className="text-xl text-text-subtle">No bookings found</p>
                </CardContent>
              </Card>
            ) : (
              filteredBookings.map((booking) => (
                <Card key={booking.id} className="shadow-elegant">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <span>Booking #{booking.id.substring(0, 8)}...</span>
                          <Badge className={`${getStatusColor(booking.status)} border-0`}>
                            {getBookingStatusName(booking.status)}
                          </Badge>
                        </CardTitle>
                        <p className="text-sm text-text-subtle mt-1">
                          Created: {new Date(booking.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Select
                          value={{
                            'Pending': 'pending',
                            'Confirmed': 'confirmed',
                            'CheckedIn': 'checked-in',
                            'CheckedOut': 'checked-out',
                            'Cancelled': 'cancelled'
                          }[booking.status] || 'pending'}
                          onValueChange={(value) => updateBookingStatus(booking.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="checked-in">Checked In</SelectItem>
                            <SelectItem value="checked-out">Checked Out</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Guest Information */}
                    <div className="space-y-3">
                      <h4 className="font-semibold flex items-center gap-2">
                        <UserIcon className="h-4 w-4" />
                        Guest Details
                      </h4>
                      <div className="space-y-1 text-sm">
                        <p><strong>Name:</strong> {booking.user?.name || 'N/A'}</p>
                        <p><strong>Email:</strong> {booking.user?.email || 'N/A'}</p>
                        <p><strong>Phone:</strong> {booking.user?.phone || 'N/A'}</p>
                        <p><strong>Adults:</strong> {booking.guests?.adults || 0}</p>
                        <p><strong>Children:</strong> {booking.guests?.children || 0}</p>
                        {booking.specialRequests && (
                          <p><strong>Special Requests:</strong> {booking.specialRequests}</p>
                        )}
                      </div>
                    </div>

                    {/* Stay Information */}
                    <div className="space-y-3">
                      <h4 className="font-semibold flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        Stay Details
                      </h4>
                      <div className="space-y-1 text-sm">
                        <p><strong>Check-in:</strong> {new Date(booking.checkIn).toLocaleDateString()}</p>
                        <p><strong>Check-out:</strong> {new Date(booking.checkOut).toLocaleDateString()}</p>
                        <p><strong>Duration:</strong> {Math.ceil((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / (1000 * 60 * 60 * 24))} nights</p>
                        <p><strong>Payment Status:</strong> {getPaymentStatusName(booking.paymentStatus)}</p>
                      </div>
                    </div>

                    {/* Room & Payment */}
                    <div className="space-y-3">
                      <h4 className="font-semibold flex items-center gap-2">
                        <BedIcon className="h-4 w-4" />
                        Room & Payment
                      </h4>
                      <div className="space-y-1 text-sm">
                        <p><strong>Room:</strong> {booking.room?.title || booking.room?.roomNumber || 'N/A'}</p>
                        <p><strong>Room Number:</strong> {booking.room?.roomNumber || 'N/A'}</p>
                        <p><strong>Room Type:</strong> {booking.room?.type || 'N/A'}</p>
                        <p><strong>Total Amount:</strong> <Price amount={booking.totalPrice} className="text-primary font-semibold" /></p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Admin;