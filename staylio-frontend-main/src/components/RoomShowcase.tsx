import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WifiIcon, CarIcon, CoffeeIcon, ShieldCheckIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { roomService, getRoomTypeName, getAmenityName } from "@/services/roomService";
import { Skeleton } from "@/components/ui/skeleton";
import standardRoom from "@/assets/standard-room.jpg";
import deluxeRoom from "@/assets/deluxe-room.jpg";
import suiteRoom from "@/assets/suite-room.jpg";

const roomImages = [standardRoom, deluxeRoom, suiteRoom];

export function RoomShowcase() {
  const { data: rooms, isLoading, error } = useQuery({
    queryKey: ['rooms'],
    queryFn: roomService.getAllRooms,
  });

  if (error) {
    return (
      <section className="py-20 bg-warm-gray">
        <div className="container mx-auto px-4 text-center">
          <p className="text-red-500">Error loading rooms. Please try again later.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-warm-gray">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Our Premium Rooms
          </h2>
          <p className="text-xl text-text-subtle max-w-2xl mx-auto">
            Choose from our selection of carefully designed rooms and suites, 
            each offering the perfect blend of comfort and luxury
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="w-full h-64" />
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20" />
                </CardContent>
              </Card>
            ))
          ) : (
            rooms?.slice(0, 3).map((room, index) => (
            <Card key={room.id} className="overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300 hover:scale-105 group">
              <div className="relative">
                <img 
                  src={room.images?.[0]?.url || roomImages[index % roomImages.length]} 
                  alt={room.title}
                  className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {room.rating && room.rating >= 4.8 && (
                  <Badge className="absolute top-4 left-4 bg-luxury-gold text-accent-foreground">
                    Most Popular
                  </Badge>
                )}
                <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm px-3 py-2 rounded-md">
                  <span className="text-lg font-bold text-primary">${room.price.toFixed(2)}</span>
                  <span className="text-sm text-text-subtle">/night</span>
                </div>
              </div>
              
              <CardHeader>
                <CardTitle className="text-xl">{room.title}</CardTitle>
                <p className="text-text-subtle">{room.description}</p>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-text-subtle">Size: {room.size} sqm</span>
                  <span className="text-text-subtle">Up to {room.capacity.adults + room.capacity.children} guests</span>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {room.amenities.slice(0, 4).map((amenity) => (
                    <Badge key={amenity} variant="secondary" className="text-xs">
                      {getAmenityName(amenity)}
                    </Badge>
                  ))}
                </div>
                
                <div className="pt-4">
                  <Button 
                    variant="default" 
                    className="w-full"
                    onClick={() => window.location.href = '/booking'}
                  >
                    Book This Room
                  </Button>
                </div>
              </CardContent>
            </Card>
            ))
          )}
        </div>
      </div>
    </section>
  );
}