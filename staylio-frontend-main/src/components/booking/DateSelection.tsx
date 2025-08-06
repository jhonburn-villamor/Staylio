import { useState } from "react";
import { format, addDays, differenceInDays } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";

interface DateSelectionProps {
  bookingData: any;
  updateBookingData: (data: any) => void;
  onNext: () => void;
}

export function DateSelection({ bookingData, updateBookingData, onNext }: DateSelectionProps) {
  const [showCheckInCalendar, setShowCheckInCalendar] = useState(false);
  const [showCheckOutCalendar, setShowCheckOutCalendar] = useState(false);
  
  const hasPreselectedRoom = !!bookingData.selectedRoom;

  const handleCheckInSelect = (date: Date | undefined) => {
    updateBookingData({ 
      checkIn: date,
      checkOut: date ? addDays(date, 1) : undefined 
    });
    setShowCheckInCalendar(false);
  };

  const handleCheckOutSelect = (date: Date | undefined) => {
    updateBookingData({ checkOut: date });
    setShowCheckOutCalendar(false);
  };

  const numberOfNights = bookingData.checkIn && bookingData.checkOut 
    ? differenceInDays(bookingData.checkOut, bookingData.checkIn)
    : 0;

  const canContinue = bookingData.checkIn && bookingData.checkOut && numberOfNights > 0;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Select Your Stay Dates
        </h2>
        <p className="text-xl text-text-subtle">
          Choose your check-in and check-out dates
        </p>
      </div>
      
      {/* Pre-selected Room Display */}
      {hasPreselectedRoom && (
        <Card className="max-w-4xl mx-auto mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img 
                  src={bookingData.selectedRoom.image} 
                  alt={bookingData.selectedRoom.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />
                <div>
                  <h3 className="text-lg font-semibold">{bookingData.selectedRoom.name}</h3>
                  <p className="text-sm text-text-subtle">{bookingData.selectedRoom.size} • Up to {bookingData.selectedRoom.capacity} guests</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Price amount={bookingData.selectedRoom.price} className="text-lg font-bold text-primary" />
                    <span className="text-sm text-text-subtle">/night</span>
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="text-sm">
                Room Selected
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
        {/* Check-in Date */}
        <div className="space-y-2">
          <Label htmlFor="checkin" className="text-sm font-medium">
            Check-in Date
          </Label>
          <Popover open={showCheckInCalendar} onOpenChange={setShowCheckInCalendar}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !bookingData.checkIn && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {bookingData.checkIn ? format(bookingData.checkIn, "MMM dd, yyyy") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={bookingData.checkIn}
                onSelect={handleCheckInSelect}
                disabled={(date) => date < new Date()}
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Check-out Date */}
        <div className="space-y-2">
          <Label htmlFor="checkout" className="text-sm font-medium">
            Check-out Date
          </Label>
          <Popover open={showCheckOutCalendar} onOpenChange={setShowCheckOutCalendar}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !bookingData.checkOut && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {bookingData.checkOut ? format(bookingData.checkOut, "MMM dd, yyyy") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={bookingData.checkOut}
                onSelect={handleCheckOutSelect}
                disabled={(date) => 
                  date < new Date() || 
                  (bookingData.checkIn && date <= bookingData.checkIn)
                }
                initialFocus
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Number of Adults */}
        <div className="space-y-2">
          <Label htmlFor="adults" className="text-sm font-medium">
            Adults
          </Label>
          <Input
            id="adults"
            type="number"
            min="1"
            max="10"
            value={bookingData.adults || 2}
            onChange={(e) => {
              const adults = parseInt(e.target.value) || 1;
              updateBookingData({ 
                adults, 
                guests: adults + (bookingData.children || 0) 
              });
            }}
            className="w-full"
          />
        </div>

        {/* Number of Children */}
        <div className="space-y-2">
          <Label htmlFor="children" className="text-sm font-medium">
            Children
          </Label>
          <Input
            id="children"
            type="number"
            min="0"
            max="5"
            value={bookingData.children || 0}
            onChange={(e) => {
              const children = parseInt(e.target.value) || 0;
              updateBookingData({ 
                children, 
                guests: (bookingData.adults || 2) + children 
              });
            }}
            className="w-full"
          />
        </div>

        {/* Number of Rooms */}
        <div className="space-y-2">
          <Label htmlFor="rooms" className="text-sm font-medium">
            Rooms
          </Label>
          <Input
            id="rooms"
            type="number"
            min="1"
            max="5"
            value={bookingData.rooms}
            onChange={(e) => updateBookingData({ rooms: parseInt(e.target.value) || 1 })}
            className="w-full"
          />
        </div>
      </div>

      {/* Summary */}
      {numberOfNights > 0 && (
        <div className="bg-luxury-gold/10 border border-luxury-gold/20 rounded-lg p-6 max-w-md mx-auto">
          <h3 className="font-semibold text-lg mb-3 text-center">Stay Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Check-in:</span>
              <span className="font-medium">{format(bookingData.checkIn, "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span>Check-out:</span>
              <span className="font-medium">{format(bookingData.checkOut, "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span>Nights:</span>
              <span className="font-medium">{numberOfNights} night{numberOfNights > 1 ? 's' : ''}</span>
            </div>
            <div className="flex justify-between">
              <span>Guests:</span>
              <span className="font-medium">{bookingData.guests}</span>
            </div>
            <div className="flex justify-between">
              <span>Rooms:</span>
              <span className="font-medium">{bookingData.rooms}</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <Button 
          variant="luxury" 
          size="lg" 
          disabled={!canContinue}
          onClick={onNext}
          className="px-8"
        >
          {hasPreselectedRoom ? 'Continue to Guest Information' : 'Continue to Room Selection'}
        </Button>
      </div>
    </div>
  );
}