import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { roomService, Room } from "@/services/roomService";
import { bookingService } from "@/services/bookingService";
import { availabilityService, BlockedPeriod, AvailabilityCalendar } from "@/services/availabilityService";
import { 
  CalendarCheck, 
  CalendarX, 
  Ban, 
  RefreshCw,
  Calendar as CalendarIcon,
  Settings
} from "lucide-react";
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";

interface RoomAvailability {
  roomId: string;
  roomNumber: string;
  date: Date;
  status: 'available' | 'booked' | 'blocked' | 'maintenance';
  bookingId?: string;
  guestName?: string;
}

export function AvailabilityManagement() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [availability, setAvailability] = useState<RoomAvailability[]>([]);
  const [calendarData, setCalendarData] = useState<AvailabilityCalendar | null>(null);
  const [blockedPeriods, setBlockedPeriods] = useState<BlockedPeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const { toast } = useToast();

  // Block form state
  const [blockForm, setBlockForm] = useState({
    roomId: '',
    startDate: new Date(),
    endDate: new Date(),
    reason: ''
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
      const roomsData = await roomService.getAllRooms();
      setRooms(roomsData);
    } catch (error) {
      console.error('Error loading rooms:', error);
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
      const calendar = await availabilityService.getCalendarAvailability(year, month);
      setCalendarData(calendar);
      
      // Load blocked periods
      const startDate = startOfMonth(selectedMonth);
      const endDate = endOfMonth(selectedMonth);
      const blocked = await availabilityService.getBlockedPeriods(startDate, endDate);
      setBlockedPeriods(blocked);
      
      // Generate availability data for display
      const days = eachDayOfInterval({ start: startDate, end: endDate });
      const availabilityData: RoomAvailability[] = [];
      const roomsToCheck = selectedRoom === 'all' ? calendar.rooms : calendar.rooms.filter(r => r.id === selectedRoom);
      
      roomsToCheck.forEach(room => {
        days.forEach(day => {
          const dayNum = day.getDate();
          const roomAvailability = calendar.availability[room.id]?.[dayNum] || 'available';
          
          availabilityData.push({
            roomId: room.id,
            roomNumber: room.roomNumber,
            date: day,
            status: roomAvailability as any,
            bookingId: undefined,
            guestName: undefined
          });
        });
      });
      
      setAvailability(availabilityData);
    } catch (error) {
      console.error('Error loading availability:', error);
      toast({
        title: "Error",
        description: "Failed to load availability",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBlockRoom = () => {
    setBlockForm({
      roomId: selectedRoom === 'all' ? '' : selectedRoom,
      startDate: new Date(),
      endDate: addDays(new Date(), 1),
      reason: ''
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
      await availabilityService.blockRoom({
        roomId: blockForm.roomId,
        startDate: blockForm.startDate.toISOString(),
        endDate: blockForm.endDate.toISOString(),
        reason: blockForm.reason
      });
      
      setIsBlockDialogOpen(false);
      
      toast({
        title: "Room Blocked",
        description: `Room ${rooms.find(r => r.id === blockForm.roomId)?.roomNumber} has been blocked`,
      });
      
      await loadAvailability();
    } catch (error) {
      console.error('Error blocking room:', error);
      toast({
        title: "Error",
        description: "Failed to block room",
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
    } catch (error) {
      console.error('Error unblocking room:', error);
      toast({
        title: "Error",
        description: "Failed to unblock room",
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

        <Button
          onClick={handleBlockRoom}
          disabled={selectedRoom === 'all'}
          className="ml-auto"
        >
          <Ban className="h-4 w-4 mr-2" />
          Block Room
        </Button>
      </div>

      {/* Calendar View */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            {format(selectedMonth, 'MMMM yyyy')}
          </CardTitle>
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
                              className={`w-8 h-8 rounded-sm flex items-center justify-center text-xs cursor-pointer transition-colors ${
                                avail ? getStatusColor(avail.status) : 'bg-gray-100'
                              }`}
                              title={avail?.guestName || avail?.status}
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

      {/* Block Periods */}
      {blockPeriods.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Block Periods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {blockPeriods.map(block => {
                const room = rooms.find(r => r.id === block.roomId);
                return (
                  <div key={block.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Room {room?.roomNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(block.startDate, 'MMM d')} - {format(block.endDate, 'MMM d, yyyy')}
                      </p>
                      <p className="text-sm">{block.reason}</p>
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
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                value={blockForm.reason}
                onChange={(e) => setBlockForm(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="e.g., Maintenance, Private event"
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
    </div>
  );
}