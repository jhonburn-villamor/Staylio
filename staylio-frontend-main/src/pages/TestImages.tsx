import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { roomService } from "@/services/roomService";
import { api } from "@/services/api";

export default function TestImages() {
  const [apiRooms, setApiRooms] = useState<any[]>([]);
  const [debugInfo, setDebugInfo] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testImages = [
    { path: "/images/rooms/standard-room.jpg", name: "Standard Room" },
    { path: "/images/rooms/deluxe-room.jpg", name: "Deluxe Room" },
    { path: "/images/rooms/suite-room.jpg", name: "Suite Room" },
    { path: "/images/rooms/standard-101.jpg", name: "Standard 101" },
    { path: "/images/rooms/deluxe-201.jpg", name: "Deluxe 201" },
    { path: "/images/rooms/suite-301.jpg", name: "Suite 301" },
  ];

  const fetchRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const rooms = await roomService.getAllRooms();
      setApiRooms(rooms);
      
      // Also fetch debug info
      try {
        const debugResponse = await api.get('/debug/room-images');
        setDebugInfo(debugResponse.data);
      } catch (debugErr) {
        console.error('Debug endpoint error:', debugErr);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Image Testing Page</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Public Folder Images</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">Testing images from /public/images/rooms/</p>
          <div className="grid grid-cols-3 gap-4">
            {testImages.map((img) => (
              <div key={img.path} className="text-center">
                <img
                  src={img.path}
                  alt={img.name}
                  className="w-full h-40 object-cover rounded border"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.border = "2px solid red";
                    target.alt = `Failed: ${img.name}`;
                  }}
                  onLoad={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.border = "2px solid green";
                  }}
                />
                <p className="text-sm mt-2">{img.name}</p>
                <p className="text-xs text-gray-500">{img.path}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API Room Images</CardTitle>
          <Button onClick={fetchRooms} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </Button>
        </CardHeader>
        <CardContent>
          {error && <p className="text-red-500 mb-4">Error: {error}</p>}
          
          {apiRooms.length === 0 && !loading && (
            <p className="text-gray-500">No rooms loaded from API</p>
          )}

          <div className="space-y-4">
            {apiRooms.map((room) => (
              <div key={room.id} className="border rounded p-4">
                <h3 className="font-semibold mb-2">{room.title}</h3>
                <p className="text-sm mb-2">
                  Images: {room.images?.length || 0}
                </p>
                {room.images && room.images.length > 0 && (
                  <div className="space-y-2">
                    {room.images.map((img: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-4">
                        <img
                          src={img.url}
                          alt={img.caption || room.title}
                          className="w-32 h-20 object-cover rounded border"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.border = "2px solid red";
                          }}
                          onLoad={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.border = "2px solid green";
                          }}
                        />
                        <div>
                          <p className="text-sm font-mono">{img.url}</p>
                          <p className="text-xs text-gray-500">{img.caption}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {debugInfo.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Debug: Raw Database Content</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-gray-100 p-4 rounded overflow-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
            <Button 
              className="mt-4"
              variant="destructive"
              onClick={async () => {
                if (confirm('This will clear all rooms from the database. Are you sure?')) {
                  try {
                    await api.get('/debug/clear-rooms');
                    alert('Rooms cleared. Restart the backend to reseed.');
                    fetchRooms();
                  } catch (err) {
                    console.error('Failed to clear rooms:', err);
                  }
                }
              }}
            >
              Clear All Rooms (for reseeding)
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}