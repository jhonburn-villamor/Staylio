import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function TestBookingFlow() {
  const location = useLocation();
  const navigate = useNavigate();
  const [stateInfo, setStateInfo] = useState<any>(null);

  useEffect(() => {
    if (location.state) {
      setStateInfo(location.state);
      console.log("Received state:", location.state);
    }
  }, [location]);

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Test Booking Flow - Debug Page</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Current Path:</h3>
            <Badge variant="secondary">{location.pathname}</Badge>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Navigation State:</h3>
            {stateInfo ? (
              <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
                {JSON.stringify(stateInfo, null, 2)}
              </pre>
            ) : (
              <p className="text-muted-foreground">No state received</p>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-lg mb-2">Test Navigation:</h3>
            
            <Button 
              onClick={() => navigate('/booking', { 
                state: { 
                  selectedRoom: {
                    id: 1,
                    name: "Test Room",
                    image: "/images/rooms/standard-room.jpg",
                    price: 100,
                    description: "A test room",
                    amenities: ["WiFi", "TV"],
                    size: "25 sqm",
                    capacity: 2,
                    maxAdults: 2,
                    maxChildren: 0,
                    features: ["WiFi", "TV"],
                    popular: true
                  }
                } 
              })}
              className="mr-2"
            >
              Navigate to Booking with Pre-selected Room
            </Button>

            <Button 
              onClick={() => navigate('/booking')}
              variant="outline"
              className="mr-2"
            >
              Navigate to Booking (No Pre-selection)
            </Button>

            <Button 
              onClick={() => navigate('/')}
              variant="outline"
            >
              Go to Homepage
            </Button>
          </div>

          {stateInfo?.selectedRoom && (
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">Room Successfully Passed!</h3>
              <div className="text-sm text-green-700">
                <p>Room: {stateInfo.selectedRoom.name}</p>
                <p>Price: ${stateInfo.selectedRoom.price}/night</p>
                <p>Capacity: {stateInfo.selectedRoom.capacity} guests</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}