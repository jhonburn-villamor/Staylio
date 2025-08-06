import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Price } from "@/components/ui/price";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { roomService, Room } from "@/services/roomService";
import { bookingService, Booking, getBookingStatusName } from "@/services/bookingService";
import { availabilityService, BlockedPeriod, AvailabilityCalendar } from "@/services/availabilityService";
import { 
  CalendarCheck, 
  CalendarX, 
  Ban, 
  RefreshCw,
  Calendar as CalendarIcon,
  Settings,
  CheckCircle as CheckCircleIcon
} from "lucide-react";
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";

interface RoomAvailability {
  roomId: string;
  roomNumber: string;
  date: Date;
  status: 'available' | 'booked' | 'blocked' | 'maintenance';
  bookingId?: string;
  guestName?: string;
  blockReason?: string;
}

export function AvailabilityManagement() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState(new Date('2025-08-06'));
  const [availability, setAvailability] = useState<RoomAvailability[]>([]);
  const [calendarData, setCalendarData] = useState<AvailabilityCalendar | null>(null);
  const [blockedPeriods, setBlockedPeriods] = useState<BlockedPeriod[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const { toast } = useToast();

  // Block form state
  const [blockForm, setBlockForm] = useState({
    roomId: '',
    startDate: new Date(),
    endDate: addDays(new Date(), 1),
    reason: '',
    status: 'blocked' as 'blocked' | 'maintenance'
  });

  useEffect(() => {
    loadRooms();
  }, []);

  useEffect(() => {
    if (rooms.length > 0) {
      loadAvailability();
    }
  }, [selectedMonth, selectedRoom, rooms]);

  const loadRooms = async () => {
    try {
      console.log('Loading rooms...');
      const roomsData = await roomService.getAllRooms();
      console.log('Rooms loaded:', roomsData);
      setRooms(roomsData);
      setDebugInfo(prev => prev + `\nLoaded ${roomsData.length} rooms`);
    } catch (error) {
      console.error('Error loading rooms:', error);
      setDebugInfo(prev => prev + `\nError loading rooms: ${error}`);
      toast({
        title: "Error",
        description: "Failed to load rooms",
        variant: "destructive"
      });
    }
  };

  const loadAvailability = async () => {
    setIsLoading(true);
    try {
      // Load calendar data from backend
      const year = selectedMonth.getFullYear();
      const month = selectedMonth.getMonth() + 1; // JavaScript months are 0-indexed
      
      let calendar: AvailabilityCalendar | null = null;
      let blocked: BlockedPeriod[] = [];
      
      try {
        console.log(`Loading calendar for ${year}/${month}...`);
        calendar = await availabilityService.getCalendarAvailability(year, month);
        console.log('Calendar loaded:', calendar);
        setCalendarData(calendar);
        setDebugInfo(prev => prev + `\nCalendar loaded for ${year}/${month}`);
      } catch (error: any) {
        console.error('Error loading calendar:', error);
        setDebugInfo(prev => prev + `\nCalendar error: ${error.message || error}`);
        // Create a default calendar structure
        calendar = {
          year,
          month,
          rooms: rooms.map(r => ({ id: r.id, roomNumber: r.roomNumber, title: r.title })),
          availability: {}
        };
        setCalendarData(calendar);
      }
      
      // Load blocked periods
      const startDate = startOfMonth(selectedMonth);
      const endDate = endOfMonth(selectedMonth);
      
      try {
        blocked = await availabilityService.getBlockedPeriods(startDate, endDate);
        setBlockedPeriods(blocked);
      } catch (error) {
        console.error('Error loading blocked periods:', error);
        setBlockedPeriods([]);
      }
      
      // Load actual bookings
      let bookingsData: Booking[] = [];
      try {
        console.log(`Loading bookings for ${startDate} to ${endDate}...`);
        bookingsData = await bookingService.getBookingsByDateRange(startDate, endDate);
        console.log('Bookings loaded:', bookingsData);
        setBookings(bookingsData);
        setDebugInfo(prev => prev + `\nLoaded ${bookingsData.length} bookings`);
      } catch (error: any) {
        console.error('Error loading bookings:', error);
        setDebugInfo(prev => prev + `\nBookings error: ${error.message || error}`);
        // Use getAllBookings as fallback
        try {
          const allBookings = await bookingService.getAllBookings();
          // Filter bookings for the current month
          bookingsData = allBookings.filter(booking => {
            const checkIn = new Date(booking.checkIn);
            const checkOut = new Date(booking.checkOut);
            return (checkIn <= endDate && checkOut >= startDate) && 
                   (booking.status !== 4); // Exclude cancelled bookings
          });
          setBookings(bookingsData);
        } catch (fallbackError) {
          console.error('Fallback booking fetch failed:', fallbackError);
          setBookings([]);
        }
      }
      
      // Generate availability data for display
      const days = eachDayOfInterval({ start: startDate, end: endDate });
      const availabilityData: RoomAvailability[] = [];
      const roomsToCheck = selectedRoom === 'all' ? 
        (calendar.rooms.length > 0 ? calendar.rooms : rooms.map(r => ({ id: r.id, roomNumber: r.roomNumber, title: r.title }))) : 
        (calendar.rooms.filter(r => r.id === selectedRoom).length > 0 ? 
          calendar.rooms.filter(r => r.id === selectedRoom) : 
          rooms.filter(r => r.id === selectedRoom).map(r => ({ id: r.id, roomNumber: r.roomNumber, title: r.title })));
      
      roomsToCheck.forEach(room => {
        days.forEach(day => {
          const dayNum = day.getDate();
          const roomAvailability = calendar?.availability[room.id]?.[dayNum] || 'available';
          
          // Check if day is blocked
          const blockedPeriod = blocked.find(bp => 
            bp.roomId === room.id && 
            day >= bp.startDate && 
            day <= bp.endDate
          );
          
          let status: 'available' | 'booked' | 'blocked' | 'maintenance' = roomAvailability as any;
          let blockReason: string | undefined;
          let bookingId: string | undefined;
          let guestName: string | undefined;
          
          // Check for actual bookings first
          const booking = bookingsData.find(b => {
            const checkIn = new Date(b.checkIn);
            const checkOut = new Date(b.checkOut);
            return b.roomId === room.id && 
                   day >= checkIn && 
                   day < checkOut &&
                   b.status !== 4; // Not cancelled
          });
          
          if (booking) {
            status = 'booked';
            bookingId = booking.id;
            guestName = booking.user?.name || booking.user?.email || `Guest ${booking.userId.substring(0, 8)}`;
          } else if (blockedPeriod) {
            // Then check if it's blocked
            status = blockedPeriod.reason.toLowerCase().includes('maintenance') ? 'maintenance' : 'blocked';
            blockReason = blockedPeriod.reason;
          }
          
          availabilityData.push({
            roomId: room.id,
            roomNumber: room.roomNumber,
            date: day,
            status,
            bookingId,
            guestName,
            blockReason
          });
        });
      });
      
      setAvailability(availabilityData);
    } catch (error) {
      console.error('Error loading availability:', error);
      toast({
        title: "Warning",
        description: "Some availability data could not be loaded",
        variant: "default"
      });
      
      // Still show basic availability even if API fails
      const startDate = startOfMonth(selectedMonth);
      const endDate = endOfMonth(selectedMonth);
      const days = eachDayOfInterval({ start: startDate, end: endDate });
      const availabilityData: RoomAvailability[] = [];
      const roomsToShow = selectedRoom === 'all' ? rooms : rooms.filter(r => r.id === selectedRoom);
      
      roomsToShow.forEach(room => {
        days.forEach(day => {
          availabilityData.push({
            roomId: room.id,
            roomNumber: room.roomNumber,
            date: day,
            status: 'available',
            bookingId: undefined,
            guestName: undefined
          });
        });
      });
      
      setAvailability(availabilityData);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBlockRoom = () => {
    setBlockForm({
      roomId: selectedRoom === 'all' ? '' : selectedRoom,
      startDate: new Date(),
      endDate: addDays(new Date(), 1),
      reason: '',
      status: 'blocked'
    });
    setIsBlockDialogOpen(true);
  };

  const handleSaveBlock = async () => {
    if (!blockForm.roomId || !blockForm.reason) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      // Include status in reason for backend compatibility
      const reason = blockForm.status === 'maintenance' 
        ? `Maintenance: ${blockForm.reason}`
        : blockForm.reason;
        
      await availabilityService.blockRoom({
        roomId: blockForm.roomId,
        startDate: blockForm.startDate,
        endDate: blockForm.endDate,
        reason
      });
      
      setIsBlockDialogOpen(false);
      
      toast({
        title: "Room Blocked",
        description: `Room ${rooms.find(r => r.id === blockForm.roomId)?.roomNumber} has been blocked`,
      });
      
      await loadAvailability();
    } catch (error: any) {
      console.error('Error blocking room:', error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to block room";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const handleUnblockRoom = async (blockId: string) => {
    try {
      await availabilityService.unblockRoom(blockId);
      toast({
        title: "Room Unblocked",
        description: "The room is now available for booking",
      });
      await loadAvailability();
    } catch (error: any) {
      console.error('Error unblocking room:', error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to unblock room";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'booked': return 'bg-blue-100 text-blue-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDaysInMonth = () => {
    const start = startOfMonth(selectedMonth);
    const end = endOfMonth(selectedMonth);
    return eachDayOfInterval({ start, end });
  };

  const getAvailabilityForDate = (roomId: string, date: Date) => {
    return availability.find(a => 
      a.roomId === roomId && 
      isSameDay(a.date, date)
    );
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Availability Management</h1>
        <p className="text-text-subtle">Manage room availability and block periods</p>
      </div>
      
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Rooms</p>
                <p className="text-2xl font-bold">{rooms.length}</p>
              </div>
              <CalendarIcon className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available Today</p>
                <p className="text-2xl font-bold text-green-600">
                  {availability.filter(a => 
                    isSameDay(a.date, new Date()) && a.status === 'available'
                  ).length}
                </p>
              </div>
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Booked Today</p>
                <p className="text-2xl font-bold text-blue-600">
                  {availability.filter(a => 
                    isSameDay(a.date, new Date()) && a.status === 'booked'
                  ).length}
                </p>
              </div>
              <CalendarCheck className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Blocked Today</p>
                <p className="text-2xl font-bold text-red-600">
                  {availability.filter(a => 
                    isSameDay(a.date, new Date()) && a.status === 'blocked'
                  ).length}
                </p>
              </div>
              <Ban className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Maintenance Today</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {availability.filter(a => 
                    isSameDay(a.date, new Date()) && a.status === 'maintenance'
                  ).length}
                </p>
              </div>
              <Settings className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Select value={selectedRoom} onValueChange={setSelectedRoom}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select room" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Rooms</SelectItem>
            {rooms.map(room => (
              <SelectItem key={room.id} value={room.id}>
                Room {room.roomNumber} - {room.title || 'Standard'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setSelectedMonth(prev => addDays(prev, -30))}
          >
            Previous Month
          </Button>
          <Button
            variant="outline"
            onClick={() => setSelectedMonth(new Date())}
          >
            Today
          </Button>
          <Button
            variant="outline"
            onClick={() => setSelectedMonth(prev => addDays(prev, 30))}
          >
            Next Month
          </Button>
        </div>

        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            onClick={loadAvailability}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {process.env.NODE_ENV === 'development' && (
            <Button
              variant="outline"
              onClick={() => {
                // Add test blocked period
                const testBlock: BlockedPeriod = {
                  id: crypto.randomUUID(),
                  roomId: rooms[0]?.id || 'test-room',
                  roomNumber: rooms[0]?.roomNumber || '101',
                  startDate: new Date('2025-08-10'),
                  endDate: new Date('2025-08-12'),
                  reason: 'Maintenance: AC Repair',
                  createdBy: 'Admin',
                  createdAt: new Date()
                };
                setBlockedPeriods([...blockedPeriods, testBlock]);
                toast({
                  title: "Test Block Added",
                  description: "Added test blocked period for demo"
                });
                loadAvailability();
              }}
              disabled={rooms.length === 0}
            >
              Add Test Block
            </Button>
          )}
          {process.env.NODE_ENV === 'development' && (
            <Button
              variant="outline"
              onClick={() => {
                // Add test booking
                const testBooking: Booking = {
                  id: crypto.randomUUID(),
                  userId: 'test-user-123',
                  roomId: rooms[1]?.id || 'test-room-2',
                  checkIn: new Date('2025-08-07').toISOString(),
                  checkOut: new Date('2025-08-09').toISOString(),
                  guests: { adults: 2, children: 1 },
                  totalPrice: 250,
                  status: 1, // Confirmed
                  paymentStatus: 1, // Paid
                  paymentMethod: 0, // Credit Card
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  user: {
                    id: 'test-user-123',
                    name: 'John Doe',
                    email: 'john.doe@example.com'
                  },
                  room: {
                    id: rooms[1]?.id || 'test-room-2',
                    roomNumber: rooms[1]?.roomNumber || '102',
                    title: rooms[1]?.title || 'Deluxe Room'
                  }
                };
                setBookings([...bookings, testBooking]);
                toast({
                  title: "Test Booking Added",
                  description: "Added test booking for demo"
                });
                loadAvailability();
              }}
              disabled={rooms.length === 0}
            >
              Add Test Booking
            </Button>
          )}
          <Button
            onClick={handleBlockRoom}
            disabled={selectedRoom === 'all'}
          >
            <Ban className="h-4 w-4 mr-2" />
            Block Room
          </Button>
        </div>
      </div>

      {/* Calendar View */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              {format(selectedMonth, 'MMMM yyyy')}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Click on available dates to block them
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-xl text-text-subtle">Loading availability...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-2 border-b">Room</th>
                    {getDaysInMonth().map(day => (
                      <th key={day.toISOString()} className="text-center p-1 border-b text-xs">
                        <div>{format(day, 'd')}</div>
                        <div className="text-muted-foreground">{format(day, 'EEE')}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(selectedRoom === 'all' ? rooms : rooms.filter(r => r.id === selectedRoom)).map(room => (
                    <tr key={room.id}>
                      <td className="p-2 border-b font-medium">
                        Room {room.roomNumber}
                      </td>
                      {getDaysInMonth().map(day => {
                        const avail = getAvailabilityForDate(room.id, day);
                        return (
                          <td key={day.toISOString()} className="p-1 border-b text-center">
                            <div
                              className={`w-8 h-8 rounded-sm flex items-center justify-center text-xs cursor-pointer transition-colors hover:opacity-80 ${
                                avail ? getStatusColor(avail.status) : 'bg-gray-100'
                              }`}
                              title={
                                avail?.status === 'booked' 
                                  ? `Booked by: ${avail.guestName}` 
                                  : avail?.blockReason || avail?.status || 'Click to block'
                              }
                              onClick={() => {
                                if (avail?.status === 'available' && room.id !== 'all') {
                                  setBlockForm({
                                    roomId: room.id,
                                    startDate: day,
                                    endDate: addDays(day, 1),
                                    reason: '',
                                    status: 'blocked'
                                  });
                                  setIsBlockDialogOpen(true);
                                } else if (avail?.status === 'booked' && avail.bookingId) {
                                  // Show booking details in a toast
                                  toast({
                                    title: "Booking Details",
                                    description: `Guest: ${avail.guestName}\nBooking ID: ${avail.bookingId.substring(0, 8)}`,
                                  });
                                }
                              }}
                            >
                              {avail?.status === 'available' && <CheckCircleIcon className="h-3 w-3" />}
                              {avail?.status === 'booked' && <CalendarCheck className="h-3 w-3" />}
                              {avail?.status === 'blocked' && <Ban className="h-3 w-3" />}
                              {avail?.status === 'maintenance' && <Settings className="h-3 w-3" />}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-100"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-100"></div>
              <span className="text-sm">Booked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-100"></div>
              <span className="text-sm">Blocked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-yellow-100"></div>
              <span className="text-sm">Maintenance</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Bookings */}
      {bookings.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5" />
              Active Bookings This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {bookings.slice(0, 5).map(booking => {
                const room = rooms.find(r => r.id === booking.roomId);
                const checkIn = new Date(booking.checkIn);
                const checkOut = new Date(booking.checkOut);
                return (
                  <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-100">
                        <CalendarCheck className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">
                          Room {room?.roomNumber} - {booking.user?.name || booking.user?.email || 'Guest'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(checkIn, 'MMM d')} - {format(checkOut, 'MMM d, yyyy')}
                        </p>
                        <p className="text-sm">
                          {booking.guests.adults} adults
                          {booking.guests.children > 0 && `, ${booking.guests.children} children`}
                          {' • '}
                          <span className={`font-medium ${
                            booking.status === 1 ? 'text-green-600' : 
                            booking.status === 2 ? 'text-blue-600' : 
                            'text-gray-600'
                          }`}>
                            {getBookingStatusName(booking.status)}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Price amount={booking.totalPrice} className="font-medium" />
                      <p className="text-xs text-muted-foreground">
                        Booking #{booking.id.substring(0, 8)}
                      </p>
                    </div>
                  </div>
                );
              })}
              {bookings.length > 5 && (
                <p className="text-sm text-center text-muted-foreground">
                  And {bookings.length - 5} more bookings...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Block Periods */}
      {blockedPeriods.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Block Periods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {blockedPeriods.map(block => {
                const room = rooms.find(r => r.id === block.roomId);
                return (
                  <div key={block.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        block.reason.toLowerCase().includes('maintenance') 
                          ? 'bg-yellow-100' 
                          : 'bg-red-100'
                      }`}>
                        {block.reason.toLowerCase().includes('maintenance') ? (
                          <Settings className="h-4 w-4 text-yellow-600" />
                        ) : (
                          <Ban className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">Room {room?.roomNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(block.startDate, 'MMM d')} - {format(block.endDate, 'MMM d, yyyy')}
                        </p>
                        <p className="text-sm">{block.reason}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUnblockRoom(block.id)}
                    >
                      Unblock
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Block Room Dialog */}
      <Dialog open={isBlockDialogOpen} onOpenChange={setIsBlockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Block Room</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="blockRoom">Room</Label>
              <Select
                value={blockForm.roomId}
                onValueChange={(value) => setBlockForm(prev => ({ ...prev, roomId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select room to block" />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map(room => (
                    <SelectItem key={room.id} value={room.id}>
                      Room {room.roomNumber} - {room.title || 'Standard'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={format(blockForm.startDate, 'yyyy-MM-dd')}
                  onChange={(e) => setBlockForm(prev => ({ 
                    ...prev, 
                    startDate: new Date(e.target.value) 
                  }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={format(blockForm.endDate, 'yyyy-MM-dd')}
                  onChange={(e) => setBlockForm(prev => ({ 
                    ...prev, 
                    endDate: new Date(e.target.value) 
                  }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={blockForm.status}
                onValueChange={(value) => setBlockForm(prev => ({ ...prev, status: value as 'blocked' | 'maintenance' }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blocked">
                    <div className="flex items-center gap-2">
                      <Ban className="h-4 w-4 text-red-600" />
                      <span>Blocked</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="maintenance">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-yellow-600" />
                      <span>Maintenance</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                value={blockForm.reason}
                onChange={(e) => setBlockForm(prev => ({ ...prev, reason: e.target.value }))}
                placeholder={blockForm.status === 'maintenance' ? 'e.g., AC repair, Painting' : 'e.g., Private event, Deep cleaning'}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBlockDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBlock}>
              Block Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Debug Panel - Remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-sm">Debug Info</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs whitespace-pre-wrap">{debugInfo}</pre>
            <div className="mt-2 space-y-1 text-xs">
              <p>Rooms loaded: {rooms.length}</p>
              <p>Selected room: {selectedRoom}</p>
              <p>Selected month: {selectedMonth.toISOString()}</p>
              <p>Availability entries: {availability.length}</p>
              <p>Blocked periods: {blockedPeriods.length}</p>
              <p>Active bookings: {bookings.length}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}