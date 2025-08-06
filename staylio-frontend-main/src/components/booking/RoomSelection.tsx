import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WifiIcon, TvIcon, CoffeeIcon, ShieldCheckIcon, Users, Maximize, BedDouble, Minus, Plus, Check, Info, Calendar, ChevronLeft, ChevronDown, ChevronUp, Baby } from "lucide-react";
import { roomService, Room, getRoomTypeName, getAmenityName } from "@/services/roomService";
import { useToast } from "@/hooks/use-toast";
import { Price } from "@/components/ui/price";
import { usePriceCalculation } from "@/hooks/use-currency";
import standardRoom from "@/assets/standard-room.jpg";
import deluxeRoom from "@/assets/deluxe-room.jpg";
import suiteRoom from "@/assets/suite-room.jpg";

interface RoomSelectionProps {
  bookingData: any;
  updateBookingData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

interface RoomGuests {
  adults: number;
  children: number;
}

const fallbackImages = [standardRoom, deluxeRoom, suiteRoom];

export function RoomSelection({ bookingData, updateBookingData, onNext, onBack }: RoomSelectionProps) {
  const [rooms, setRooms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRooms, setSelectedRooms] = useState<Map<string, number>>(new Map());
  const [roomGuests, setRoomGuests] = useState<Map<string, RoomGuests[]>>(new Map());
  const [expandedRooms, setExpandedRooms] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    const fetchAvailableRooms = async () => {
      try {
        setIsLoading(true);
        const availableRooms = await roomService.getAvailableRooms({
          checkIn: bookingData.checkIn.toISOString(),
          checkOut: bookingData.checkOut.toISOString(),
          adults: bookingData.adults || 2,
          children: bookingData.children || 0
        });

        // Transform API rooms to match the component's expected format
        const transformedRooms = availableRooms.map((room, index) => ({
          id: room.id, // Use the actual GUID from backend
          name: room.title || getRoomTypeName(room.type),
          image: room.images?.[0]?.url || fallbackImages[index % fallbackImages.length],
          price: room.price,
          description: room.description,
          amenities: room.amenities.map(a => getAmenityName(a)),
          size: `${room.size} sqm`,
          capacity: room.capacity.adults + room.capacity.children,
          maxAdults: room.capacity.adults,
          maxChildren: room.capacity.children,
          features: room.amenities.slice(0, 4).map(a => getAmenityName(a)), // Use first 4 amenities as features
          popular: room.type >= 1 // Mark deluxe and above as popular
        }));

        setRooms(transformedRooms);
      } catch (error) {
        console.error('Error fetching rooms:', error);
        toast({
          title: "Error",
          description: "Unable to fetch available rooms. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (bookingData.checkIn && bookingData.checkOut) {
      fetchAvailableRooms();
    } else {
      setIsLoading(false);
    }
  }, [bookingData.checkIn, bookingData.checkOut, bookingData.adults, bookingData.children, toast]);
  
  const handleRoomQuantityChange = (room: any, quantity: number) => {
    const newSelectedRooms = new Map(selectedRooms);
    const newRoomGuests = new Map(roomGuests);
    
    if (quantity === 0) {
      newSelectedRooms.delete(room.id);
      newRoomGuests.delete(room.id);
      // Remove from expanded rooms
      const newExpanded = new Set(expandedRooms);
      newExpanded.delete(room.id);
      setExpandedRooms(newExpanded);
    } else {
      const previousQuantity = selectedRooms.get(room.id) || 0;
      newSelectedRooms.set(room.id, quantity);
      
      // Initialize or update guest assignments
      const currentGuests = newRoomGuests.get(room.id) || [];
      const updatedGuests = [...currentGuests];
      
      // Add new guest assignments if quantity increased
      for (let i = currentGuests.length; i < quantity; i++) {
        updatedGuests.push({ adults: 2, children: 0 });
      }
      
      // Remove guest assignments if quantity decreased
      if (quantity < previousQuantity) {
        updatedGuests.splice(quantity);
      }
      
      newRoomGuests.set(room.id, updatedGuests);
      
      // Auto-expand room if newly selected with multiple rooms
      if (previousQuantity === 0 && quantity > 1) {
        const newExpanded = new Set(expandedRooms);
        newExpanded.add(room.id);
        setExpandedRooms(newExpanded);
      }
    }
    
    setSelectedRooms(newSelectedRooms);
    setRoomGuests(newRoomGuests);
    updateBookingDataWithSelections(newSelectedRooms, newRoomGuests);
  };

  const handleGuestChange = (roomId: string, roomIndex: number, type: 'adults' | 'children', value: number) => {
    const newRoomGuests = new Map(roomGuests);
    const guests = newRoomGuests.get(roomId) || [];
    
    // Ensure the array has enough elements
    while (guests.length <= roomIndex) {
      guests.push({ adults: 2, children: 0 });
    }
    
    guests[roomIndex] = {
      ...guests[roomIndex],
      [type]: value
    };
    
    newRoomGuests.set(roomId, [...guests]);
    setRoomGuests(newRoomGuests);
    updateBookingDataWithSelections(selectedRooms, newRoomGuests);
  };

  const updateBookingDataWithSelections = (selectedRoomsMap: Map<string, number>, roomGuestsMap: Map<string, RoomGuests[]>) => {
    const selectedRoomsArray = Array.from(selectedRoomsMap.entries()).map(([roomId, qty]) => ({
      room: rooms.find(r => r.id === roomId),
      quantity: qty,
      guests: roomGuestsMap.get(roomId) || []
    }));
    
    updateBookingData({ 
      selectedRooms: selectedRoomsArray,
      // Keep backward compatibility
      selectedRoom: selectedRoomsArray.length > 0 ? selectedRoomsArray[0].room : null
    });
  };

  const toggleRoomExpansion = (roomId: string) => {
    const newExpanded = new Set(expandedRooms);
    if (newExpanded.has(roomId)) {
      newExpanded.delete(roomId);
    } else {
      newExpanded.add(roomId);
    }
    setExpandedRooms(newExpanded);
  };

  const numberOfNights = bookingData.checkIn && bookingData.checkOut 
    ? Math.ceil((bookingData.checkOut - bookingData.checkIn) / (1000 * 60 * 60 * 24))
    : 0;

  const calculateTotalPrice = () => {
    let total = 0;
    selectedRooms.forEach((quantity, roomId) => {
      const room = rooms.find(r => r.id === roomId);
      if (room) {
        total += room.price * quantity * numberOfNights;
      }
    });
    return total;
  };

  const getTotalGuests = () => {
    let totalAdults = 0;
    let totalChildren = 0;
    
    roomGuests.forEach((guests) => {
      guests.forEach(g => {
        totalAdults += g.adults;
        totalChildren += g.children;
      });
    });
    
    return { totalAdults, totalChildren };
  };

  const totalPrice = calculateTotalPrice();
  const { totalAdults, totalChildren } = getTotalGuests();

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">
          Select Your Accommodation
        </h2>
        <p className="text-lg text-text-subtle">
          Choose from our carefully curated collection of rooms and suites
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Rooms List - Left Side */}
        <div className="lg:col-span-2">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-text-subtle">Finding available rooms for your dates...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {rooms.map((room) => {
                const selectedQuantity = selectedRooms.get(room.id) || 0;
                const roomTotalPrice = room.price * numberOfNights;
                const isExpanded = expandedRooms.has(room.id);
                const guests = roomGuests.get(room.id) || [];
                
                return (
                  <Card 
                    key={room.id} 
                    className={`overflow-hidden transition-all duration-200 ${
                      selectedQuantity > 0
                        ? 'ring-2 ring-primary shadow-lg' 
                        : 'shadow-card hover:shadow-lg'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
                      {/* Room Image - Left */}
                      <div className="relative h-48 md:h-full">
                        <img 
                          src={room.image} 
                          alt={room.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            const roomIndex = rooms.findIndex(r => r.id === room.id);
                            target.src = fallbackImages[roomIndex % fallbackImages.length];
                          }}
                        />
                        {room.popular && (
                          <Badge className="absolute top-4 left-4 bg-luxury-gold text-accent-foreground">
                            Best Value
                          </Badge>
                        )}
                        {selectedQuantity > 0 && (
                          <div className="absolute top-4 right-4 bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center">
                            <Check className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      {/* Room Details - Middle */}
                      <div className="md:col-span-2 p-6">
                        <div className="flex flex-col h-full">
                          {/* Room Header */}
                          <div className="mb-4">
                            <h3 className="text-xl font-semibold mb-2">{room.name}</h3>
                            <p className="text-sm text-text-subtle leading-relaxed">{room.description}</p>
                          </div>
                          
                          {/* Room Info Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div className="flex items-center gap-2">
                              <Maximize className="h-4 w-4 text-text-subtle" />
                              <span className="text-sm">{room.size}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-text-subtle" />
                              <span className="text-sm">Max {room.maxAdults} adults</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Baby className="h-4 w-4 text-text-subtle" />
                              <span className="text-sm">Max {room.maxChildren} children</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <WifiIcon className="h-4 w-4 text-text-subtle" />
                              <span className="text-sm">Free WiFi</span>
                            </div>
                          </div>
                          
                          {/* Amenities */}
                          <div className="mb-4">
                            <div className="flex flex-wrap gap-2">
                              {room.amenities.slice(0, 6).map((amenity, index) => (
                                <span key={`${room.id}-amenity-${index}`} className="text-xs text-text-subtle bg-muted px-2 py-1 rounded">
                                  {amenity}
                                </span>
                              ))}
                              {room.amenities.length > 6 && (
                                <Button variant="ghost" size="sm" className="text-xs h-6 px-2">
                                  <Info className="h-3 w-3 mr-1" />
                                  +{room.amenities.length - 6} more
                                </Button>
                              )}
                            </div>
                          </div>
                          
                          {/* Price and Actions */}
                          <div className="mt-auto">
                            <div className="flex items-end justify-between">
                              <div>
                                <div className="flex items-baseline gap-2">
                                  <Price amount={room.price} className="text-3xl font-bold" />
                                  <span className="text-sm text-text-subtle">per night</span>
                                </div>
                                {numberOfNights > 0 && (
                                  <p className="text-sm text-text-subtle mt-1">
                                    <Price amount={roomTotalPrice} /> for {numberOfNights} night{numberOfNights > 1 ? 's' : ''}
                                  </p>
                                )}
                              </div>
                              
                              {/* Quantity Selector */}
                              <div className="flex items-center gap-3">
                                <span className="text-sm text-text-subtle">Rooms:</span>
                                <div className="flex items-center border rounded-md">
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="h-9 w-9 p-0 hover:bg-muted"
                                    onClick={() => handleRoomQuantityChange(room, Math.max(0, selectedQuantity - 1))}
                                    disabled={selectedQuantity === 0}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </Button>
                                  <div className="w-12 text-center font-medium">
                                    {selectedQuantity}
                                  </div>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="h-9 w-9 p-0 hover:bg-muted"
                                    onClick={() => handleRoomQuantityChange(room, selectedQuantity + 1)}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Guest Assignment Section - Only show for multiple rooms */}
                          {selectedQuantity > 1 && (
                            <div className="mt-4 pt-4 border-t">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="flex items-center gap-2 text-sm font-medium mb-3"
                                onClick={() => toggleRoomExpansion(room.id)}
                              >
                                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                Assign guests to {selectedQuantity} rooms
                              </Button>
                              
                              {isExpanded && (
                                <div className="space-y-3">
                                  {Array.from({ length: selectedQuantity }).map((_, index) => (
                                    <div key={index} className="bg-muted/50 rounded-lg p-3">
                                      <p className="text-sm font-medium mb-2">Room {index + 1}</p>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-xs text-text-subtle">Adults</label>
                                          <div className="flex items-center gap-2 mt-1">
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="h-8 w-8 p-0"
                                              onClick={() => handleGuestChange(room.id, index, 'adults', Math.max(1, (guests[index]?.adults || 2) - 1))}
                                            >
                                              <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="w-8 text-center font-medium">
                                              {guests[index]?.adults || 2}
                                            </span>
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="h-8 w-8 p-0"
                                              onClick={() => handleGuestChange(room.id, index, 'adults', Math.min(room.maxAdults, (guests[index]?.adults || 2) + 1))}
                                              disabled={(guests[index]?.adults || 2) >= room.maxAdults}
                                            >
                                              <Plus className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </div>
                                        <div>
                                          <label className="text-xs text-text-subtle">Children</label>
                                          <div className="flex items-center gap-2 mt-1">
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="h-8 w-8 p-0"
                                              onClick={() => handleGuestChange(room.id, index, 'children', Math.max(0, (guests[index]?.children || 0) - 1))}
                                              disabled={(guests[index]?.children || 0) === 0}
                                            >
                                              <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="w-8 text-center font-medium">
                                              {guests[index]?.children || 0}
                                            </span>
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="h-8 w-8 p-0"
                                              onClick={() => handleGuestChange(room.id, index, 'children', Math.min(room.maxChildren, (guests[index]?.children || 0) + 1))}
                                              disabled={(guests[index]?.children || 0) >= room.maxChildren}
                                            >
                                              <Plus className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Reservation Summary - Right Side */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <Card className="shadow-lg border-2">
              <CardHeader className="bg-primary text-primary-foreground">
                <CardTitle className="text-lg">Reservation Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {/* Date and Guest Info */}
                <div className="space-y-3 pb-4 border-b">
                  <div>
                    <p className="text-xs text-text-subtle uppercase tracking-wide mb-1">Check-in</p>
                    <p className="font-medium">{bookingData.checkIn?.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric' 
                    })}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-subtle uppercase tracking-wide mb-1">Check-out</p>
                    <p className="font-medium">{bookingData.checkOut?.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric' 
                    })}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-subtle uppercase tracking-wide mb-1">Total Guests</p>
                    <p className="font-medium">
                      {totalAdults > 0 ? `${totalAdults} Adult${totalAdults > 1 ? 's' : ''}` : ''}
                      {totalChildren > 0 && `, ${totalChildren} Child${totalChildren > 1 ? 'ren' : ''}`}
                      {totalAdults === 0 && totalChildren === 0 && 'No guests assigned yet'}
                    </p>
                  </div>
                </div>

                {/* Selected Rooms */}
                {selectedRooms.size > 0 ? (
                  <>
                    <div className="space-y-3">
                      <p className="text-xs text-text-subtle uppercase tracking-wide">Selected Rooms</p>
                      {Array.from(selectedRooms.entries()).map(([roomId, quantity]) => {
                        const room = rooms.find(r => r.id === roomId);
                        if (!room) return null;
                        const roomTotal = room.price * quantity * numberOfNights;
                        const guests = roomGuests.get(roomId) || [];
                        
                        return (
                          <div key={roomId} className="bg-muted/50 rounded-lg p-3">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <p className="font-medium text-sm">{room.name}</p>
                                <p className="text-xs text-text-subtle">
                                  {quantity} room{quantity > 1 ? 's' : ''} × {numberOfNights} night{numberOfNights > 1 ? 's' : ''}
                                </p>
                                {guests.length > 0 && (
                                  <div className="mt-1 text-xs text-text-subtle">
                                    {guests.map((g, i) => (
                                      <span key={i} className="block">
                                        Room {i + 1}: {g.adults} adult{g.adults > 1 ? 's' : ''}{g.children > 0 && `, ${g.children} child${g.children > 1 ? 'ren' : ''}`}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 hover:bg-background"
                                onClick={() => handleRoomQuantityChange(room, 0)}
                              >
                                ×
                              </Button>
                            </div>
                            <div className="flex justify-between items-baseline">
                              <span className="text-xs text-text-subtle">
                                <Price amount={room.price} /> × {quantity} × {numberOfNights}
                              </span>
                              <Price amount={roomTotal} className="font-semibold" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Price Breakdown */}
                    <div className="space-y-2 pt-4 border-t">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <Price amount={totalPrice} />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Taxes & Fees</span>
                        <Price amount={totalPrice * 0.12} />
                      </div>
                      <div className="flex justify-between items-baseline pt-2 border-t">
                        <span className="font-semibold">Total</span>
                        <div className="text-right">
                          <Price amount={totalPrice + totalPrice * 0.12} className="text-2xl font-bold text-primary" />
                          <p className="text-xs text-text-subtle">Includes taxes and fees</p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-text-subtle">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <BedDouble className="h-8 w-8" />
                    </div>
                    <p className="font-medium">No rooms selected</p>
                    <p className="text-sm mt-1">Choose your rooms to continue</p>
                  </div>
                )}
                
                {/* Action Buttons */}
                <div className="pt-4 space-y-3">
                  <Button 
                    variant="default" 
                    className="w-full h-12 text-base font-semibold"
                    disabled={selectedRooms.size === 0}
                    onClick={onNext}
                  >
                    Continue to Guest Details
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full"
                    onClick={onBack}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Modify Dates
                  </Button>
                </div>
                
                {/* Trust Elements */}
                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 text-xs text-text-subtle">
                    <ShieldCheckIcon className="h-4 w-4" />
                    <span>Secure booking • No hidden fees</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}