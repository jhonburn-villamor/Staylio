import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { roomService, getAmenityName, getRoomTypeName } from "@/services/roomService";
import { Price } from "@/components/ui/price";
import { useNavigate } from "react-router-dom";
import standardRoom from "@/assets/standard-room.jpg";
import deluxeRoom from "@/assets/deluxe-room.jpg";
import suiteRoom from "@/assets/suite-room.jpg";

const roomImages = [standardRoom, deluxeRoom, suiteRoom];

export function RoomShowcaseSimple() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await roomService.getAllRooms();
        setRooms(data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching rooms:', err);
        setError(err.message || 'Failed to load rooms');
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const displayRooms = rooms;

  return (
    <section id="rooms" className="py-20 bg-warm-gray">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Our Premium Rooms
          </h2>
          <p className="text-xl text-text-subtle max-w-2xl mx-auto">
            Choose from our selection of carefully designed rooms and suites, 
            each offering the perfect blend of comfort and luxury
          </p>
          {error && (
            <p className="text-sm text-red-600 mt-2">
              {error}
            </p>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-3 text-center py-12">
              <p className="text-xl text-text-subtle">Loading rooms...</p>
            </div>
          ) : displayRooms.length === 0 ? (
            <div className="col-span-3 text-center py-12">
              <p className="text-xl text-text-subtle">No rooms available at this time.</p>
            </div>
          ) : (
            displayRooms.slice(0, 3).map((room, index) => (
              <Card key={room.id} className="overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300 hover:scale-105 group">
              <div className="relative">
                <img 
                  src={room.images && room.images.length > 0 && room.images[0].url ? room.images[0].url : roomImages[index % roomImages.length]} 
                  alt={room.title}
                  className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = roomImages[index % roomImages.length];
                  }}
                />
                {room.rating && room.rating >= 4.8 && (
                  <Badge className="absolute top-4 left-4 bg-luxury-gold text-accent-foreground">
                    Most Popular
                  </Badge>
                )}
                <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm px-3 py-2 rounded-md">
                  <Price amount={room.price} className="text-lg font-bold text-primary" />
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
                  {room.amenities.slice(0, 4).map((amenity: number, index: number) => (
                    <Badge key={`${room.id}-amenity-${index}`} variant="secondary" className="text-xs">
                      {getAmenityName(amenity)}
                    </Badge>
                  ))}
                </div>
                
                <div className="pt-4">
                  <Button 
                    variant="default" 
                    className="w-full"
                    onClick={() => navigate('/booking', { 
                      state: { 
                        selectedRoom: {
                          id: room.id,
                          name: room.title || getRoomTypeName(room.type),
                          image: room.images && room.images.length > 0 && room.images[0].url ? room.images[0].url : roomImages[index % roomImages.length],
                          price: room.price,
                          description: room.description,
                          amenities: room.amenities.map((a: number) => getAmenityName(a)),
                          size: `${room.size} sqm`,
                          capacity: room.capacity.adults + room.capacity.children,
                          maxAdults: room.capacity.adults,
                          maxChildren: room.capacity.children,
                          features: room.amenities.slice(0, 4).map((a: number) => getAmenityName(a)),
                          popular: room.type >= 1
                        }
                      } 
                    })}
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