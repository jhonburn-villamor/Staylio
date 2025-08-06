import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, UserPlus, BedDouble } from "lucide-react";
import { Price } from "@/components/ui/price";

interface GuestInformationProps {
  bookingData: any;
  updateBookingData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

interface RoomGuest {
  firstName: string;
  lastName: string;
  adults: number;
  children: number;
}

export function GuestInformation({ bookingData, updateBookingData, onNext, onBack }: GuestInformationProps) {
  console.log('GuestInformation - bookingData:', bookingData);
  console.log('GuestInformation - guestInfo:', bookingData.guestInfo);
  // Initialize room guests if not already set
  const initializeRoomGuests = () => {
    if (!bookingData.roomGuests && bookingData.selectedRooms && bookingData.selectedRooms.length > 0) {
      const roomGuests: { [key: string]: RoomGuest[] } = {};
      
      bookingData.selectedRooms.forEach((roomSelection: any) => {
        const roomGuestList: RoomGuest[] = [];
        for (let i = 0; i < roomSelection.quantity; i++) {
          const guestAssignment = roomSelection.guests?.[i] || { adults: 2, children: 0 };
          roomGuestList.push({
            firstName: '',
            lastName: '',
            adults: guestAssignment.adults,
            children: guestAssignment.children
          });
        }
        roomGuests[roomSelection.room.id] = roomGuestList;
      });
      
      return roomGuests;
    }
    return bookingData.roomGuests || {};
  };

  const [roomGuests, setRoomGuests] = useState<{ [key: string]: RoomGuest[] }>(initializeRoomGuests());

  const handleInputChange = (field: string, value: string) => {
    updateBookingData({
      guestInfo: {
        ...(bookingData.guestInfo || {}),
        [field]: value
      }
    });
  };

  const handleRoomGuestChange = (roomId: string, roomIndex: number, field: string, value: string) => {
    const updatedRoomGuests = { ...roomGuests };
    if (!updatedRoomGuests[roomId]) {
      updatedRoomGuests[roomId] = [];
    }
    if (!updatedRoomGuests[roomId][roomIndex]) {
      updatedRoomGuests[roomId][roomIndex] = {
        firstName: '',
        lastName: '',
        adults: 2,
        children: 0
      };
    }
    updatedRoomGuests[roomId][roomIndex] = {
      ...updatedRoomGuests[roomId][roomIndex],
      [field]: value
    };
    setRoomGuests(updatedRoomGuests);
    updateBookingData({ roomGuests: updatedRoomGuests });
  };

  const canContinue = bookingData.guestInfo?.firstName && 
                     bookingData.guestInfo?.lastName && 
                     bookingData.guestInfo?.email && 
                     bookingData.guestInfo?.phone;

  const numberOfNights = bookingData.checkIn && bookingData.checkOut 
    ? Math.ceil((bookingData.checkOut - bookingData.checkIn) / (1000 * 60 * 60 * 24))
    : 0;


  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Guest Information
        </h2>
        <p className="text-xl text-text-subtle">
          Please provide your contact details for the reservation
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Guest Details and Room Assignments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Primary Guest Details */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Primary Guest Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={bookingData.guestInfo?.firstName || ''}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="John"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={bookingData.guestInfo?.lastName || ''}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={bookingData.guestInfo?.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={bookingData.guestInfo?.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="specialRequests">Special Requests (Optional)</Label>
                <Textarea
                  id="specialRequests"
                  value={bookingData.guestInfo?.specialRequests || ''}
                  onChange={(e) => handleInputChange('specialRequests', e.target.value)}
                  placeholder="Any special requests or dietary requirements..."
                  className="min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Room Guest Assignments - Only show for multiple room bookings */}
          {bookingData.selectedRooms && bookingData.selectedRooms.length > 0 && 
           bookingData.selectedRooms.reduce((total, room) => total + room.quantity, 0) > 1 && (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BedDouble className="h-5 w-5" />
                  Assign Guests to Rooms
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {bookingData.selectedRooms.map((roomSelection: any, selectionIndex: number) => (
                  <div key={`${roomSelection.room.id}-${selectionIndex}`} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-lg">{roomSelection.room.name}</h4>
                      <Badge variant="secondary">
                        {roomSelection.quantity} room{roomSelection.quantity > 1 ? 's' : ''}
                      </Badge>
                    </div>
                    
                    <div className="space-y-4 pl-4">
                      {Array.from({ length: roomSelection.quantity }).map((_, roomIndex) => {
                        const guestAssignment = roomSelection.guests?.[roomIndex] || { adults: 2, children: 0 };
                        const roomGuest = roomGuests[roomSelection.room.id]?.[roomIndex];
                        
                        return (
                          <div key={roomIndex} className="bg-muted/50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <p className="font-medium">Room {roomIndex + 1}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Users className="h-4 w-4" />
                                <span>{guestAssignment.adults} adult{guestAssignment.adults > 1 ? 's' : ''}</span>
                                {guestAssignment.children > 0 && (
                                  <span>, {guestAssignment.children} child{guestAssignment.children > 1 ? 'ren' : ''}</span>
                                )}
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <Label htmlFor={`room-${roomSelection.room.id}-${roomIndex}-first`}>
                                  Guest First Name
                                </Label>
                                <Input
                                  id={`room-${roomSelection.room.id}-${roomIndex}-first`}
                                  value={roomGuest?.firstName || ''}
                                  onChange={(e) => handleRoomGuestChange(
                                    roomSelection.room.id, 
                                    roomIndex, 
                                    'firstName', 
                                    e.target.value
                                  )}
                                  placeholder="First name"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`room-${roomSelection.room.id}-${roomIndex}-last`}>
                                  Guest Last Name
                                </Label>
                                <Input
                                  id={`room-${roomSelection.room.id}-${roomIndex}-last`}
                                  value={roomGuest?.lastName || ''}
                                  onChange={(e) => handleRoomGuestChange(
                                    roomSelection.room.id, 
                                    roomIndex, 
                                    'lastName', 
                                    e.target.value
                                  )}
                                  placeholder="Last name"
                                />
                              </div>
                            </div>
                            
                            <p className="text-xs text-muted-foreground mt-2">
                              If left blank, primary guest name will be used
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Booking Summary */}
        <div className="lg:col-span-1">
          <Card className="shadow-card sticky top-24">
            <CardHeader className="bg-primary text-primary-foreground">
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Check-in:</span>
                  <span className="font-medium">
                    {bookingData.checkIn?.toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Check-out:</span>
                  <span className="font-medium">
                    {bookingData.checkOut?.toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Nights:</span>
                  <span className="font-medium">{numberOfNights}</span>
                </div>
                
                {bookingData.selectedRooms && bookingData.selectedRooms.length > 0 ? (
                  <>
                    <div className="border-t pt-3 space-y-2">
                      <div className="font-medium">Selected Rooms:</div>
                      {bookingData.selectedRooms.map((item: any, index: number) => {
                        const roomTotal = item.room.price * item.quantity * numberOfNights;
                        return (
                          <div key={index} className="space-y-1">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                {item.room.name} × {item.quantity}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground pl-2">
                              <span className="flex items-center gap-1">
                                <Price amount={item.room.price} /> × {item.quantity} × {numberOfNights}
                              </span>
                              <Price amount={roomTotal} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="space-y-2 pt-3 border-t">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <Price amount={bookingData.selectedRooms.reduce((total: number, item: any) => 
                          total + (item.room.price * item.quantity * numberOfNights), 0)} />
                      </div>
                      <div className="flex justify-between">
                        <span>Taxes & Fees (12%):</span>
                        <Price amount={bookingData.selectedRooms.reduce((total: number, item: any) => 
                          total + (item.room.price * item.quantity * numberOfNights), 0) * 0.12} />
                      </div>
                      <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                        <span>Total:</span>
                        <Price 
                          amount={bookingData.selectedRooms.reduce((total: number, item: any) => 
                            total + (item.room.price * item.quantity * numberOfNights), 0) * 1.12} 
                          className="text-primary"
                        />
                      </div>
                    </div>
                  </>
                ) : bookingData.selectedRoom ? (
                  <>
                    <div className="border-t pt-3">
                      <div className="flex justify-between">
                        <span>Room:</span>
                        <span className="font-medium">{bookingData.selectedRoom.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rooms:</span>
                        <span className="font-medium">{bookingData.rooms}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2 pt-3 border-t">
                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <Price amount={bookingData.selectedRoom.price * numberOfNights * bookingData.rooms} />
                      </div>
                      <div className="flex justify-between">
                        <span>Taxes & Fees (12%):</span>
                        <Price amount={bookingData.selectedRoom.price * numberOfNights * bookingData.rooms * 0.12} />
                      </div>
                      <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                        <span>Total:</span>
                        <Price 
                          amount={bookingData.selectedRoom.price * numberOfNights * bookingData.rooms * 1.12}
                          className="text-primary"
                        />
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-between max-w-md mx-auto">
        <Button variant="outline" onClick={onBack}>
          Back to Rooms
        </Button>
        <Button 
          variant="luxury" 
          disabled={!canContinue}
          onClick={onNext}
        >
          Continue to Confirmation
        </Button>
      </div>
    </div>
  );
}