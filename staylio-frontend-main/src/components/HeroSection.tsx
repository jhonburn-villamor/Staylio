import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarIcon, MapPinIcon, UsersIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-hotel.jpg";

export function HeroSection() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);

  const handleSearch = () => {
    if (!checkIn || !checkOut) {
      toast({
        title: "Please select dates",
        description: "Both check-in and check-out dates are required",
        variant: "destructive"
      });
      return;
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkInDate >= checkOutDate) {
      toast({
        title: "Invalid dates",
        description: "Check-out date must be after check-in date",
        variant: "destructive"
      });
      return;
    }

    // Navigate to booking page with the data
    navigate('/booking', {
      state: {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests: guests,
        adults: guests, // Default all guests as adults
        children: 0,
        skipToRooms: true // Flag to skip to room selection
      }
    });
  };

  return (
    <div className="relative min-h-screen bg-background">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center text-ivory-soft">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in text-ivory-soft">
            Smart. Sophisticated.
            <span className="block text-luxury-gold">Staylio.</span>
          </h1>
          <p className="text-xl md:text-2xl mb-12 opacity-90 animate-fade-in">
            Experience unparalleled comfort and elegance with our premium hotel booking platform
          </p>
          
          {/* Booking Card */}
          <Card className="max-w-4xl mx-auto shadow-elegant animate-scale-in">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="checkin" className="text-sm font-medium flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    Check-in Date
                  </Label>
                  <Input
                    id="checkin"
                    type="date"
                    className="w-full"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="checkout" className="text-sm font-medium flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    Check-out Date
                  </Label>
                  <Input
                    id="checkout"
                    type="date"
                    className="w-full"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    min={checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="guests" className="text-sm font-medium flex items-center gap-2">
                    <UsersIcon className="h-4 w-4" />
                    Guests
                  </Label>
                  <Input
                    id="guests"
                    type="number"
                    min="1"
                    max="10"
                    value={guests}
                    onChange={(e) => setGuests(parseInt(e.target.value) || 2)}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-sm font-medium flex items-center gap-2">
                    <MapPinIcon className="h-4 w-4" />
                    Location
                  </Label>
                  <Input
                    id="location"
                    placeholder="City or Hotel"
                    className="w-full"
                  />
                </div>
              </div>
              
              <div className="mt-8">
                <Button 
                  variant="hero" 
                  size="lg" 
                  className="w-full md:w-auto"
                  onClick={handleSearch}
                >
                  Search Available Rooms
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}