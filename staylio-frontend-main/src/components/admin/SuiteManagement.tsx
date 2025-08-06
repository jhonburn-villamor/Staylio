import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter 
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { roomService, Room, RoomType, RoomStatus } from "@/services/roomService";
import { amenityService, Amenity } from "@/services/amenityService";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Image as ImageIcon,
  BedDouble,
  Users,
  Maximize,
  DollarSign,
  MapPin,
  CheckCircle,
  XCircle
} from "lucide-react";
import { Price } from "@/components/ui/price";

// Fallback images for different room types
const getRoomTypeImage = (roomType: number): string => {
  switch (roomType) {
    case 0: // Standard
      return '/images/rooms/standard-room.jpg';
    case 1: // Deluxe
      return '/images/rooms/deluxe-room.jpg';
    case 2: // Suite
    case 3: // Presidential
    case 4: // Penthouse
      return '/images/rooms/suite-room.jpg';
    default:
      return '/images/rooms/standard-room.jpg';
  }
};

export function SuiteManagement() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    roomNumber: "",
    title: "",
    description: "",
    type: 0,
    status: 0,
    price: 0,
    size: 0,
    floor: 1,
    capacityAdults: 2,
    capacityChildren: 0,
    amenities: [] as string[],
    images: [] as { url: string; isMain: boolean }[],
    imageUrl: "" // For new image input
  });

  useEffect(() => {
    loadRooms();
    loadAmenities();
  }, []);

  const loadAmenities = async () => {
    try {
      const activeAmenities = await amenityService.getActiveAmenities();
      setAmenities(activeAmenities);
    } catch (error) {
      console.error('Error loading amenities:', error);
    }
  };

  const loadRooms = async () => {
    setIsLoading(true);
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
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    // Map numeric amenity IDs to string IDs
    const amenityIds = room.amenities.map(numId => {
      // Try to find amenity by index position
      if (amenities[numId]) {
        return amenities[numId].id;
      }
      return null;
    }).filter(id => id !== null) as string[];
    
    setFormData({
      roomNumber: room.roomNumber,
      title: room.title || "",
      description: room.description,
      type: room.type,
      status: room.status,
      price: room.price,
      size: room.size,
      floor: room.floor,
      capacityAdults: room.capacity.adults,
      capacityChildren: room.capacity.children,
      amenities: amenityIds,
      images: room.images || []
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingRoom(null);
    setFormData({
      roomNumber: "",
      title: "",
      description: "",
      type: 0,
      status: 0,
      price: 0,
      size: 0,
      floor: 1,
      capacityAdults: 2,
      capacityChildren: 0,
      amenities: [],
      images: [],
      imageUrl: ""
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      // Convert string amenity IDs to numeric indices for backward compatibility
      const amenityNumbers = formData.amenities.map(stringId => {
        const index = amenities.findIndex(a => a.id === stringId);
        return index >= 0 ? index : -1;
      }).filter(index => index >= 0);
      
      const roomData = {
        ...formData,
        amenities: amenityNumbers,
        capacity: {
          adults: formData.capacityAdults,
          children: formData.capacityChildren
        }
      };

      if (editingRoom) {
        await roomService.updateRoom(editingRoom.id, roomData);
        toast({
          title: "Success",
          description: "Room updated successfully"
        });
      } else {
        await roomService.createRoom(roomData);
        toast({
          title: "Success",
          description: "Room created successfully"
        });
      }

      setIsDialogOpen(false);
      loadRooms();
    } catch (error) {
      console.error('Error saving room:', error);
      toast({
        title: "Error",
        description: "Failed to save room",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (roomId: string) => {
    if (!confirm("Are you sure you want to delete this room?")) return;

    try {
      await roomService.deleteRoom(roomId);
      toast({
        title: "Success",
        description: "Room deleted successfully"
      });
      loadRooms();
    } catch (error) {
      console.error('Error deleting room:', error);
      toast({
        title: "Error",
        description: "Failed to delete room",
        variant: "destructive"
      });
    }
  };

  const toggleAmenity = (amenityId: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(id => id !== amenityId)
        : [...prev.amenities, amenityId]
    }));
  };

  const getRoomTypeName = (type: number) => {
    const types = ['Standard', 'Deluxe', 'Suite', 'Executive', 'Presidential'];
    return types[type] || 'Unknown';
  };

  const getRoomStatusName = (status: number) => {
    const statuses = ['Available', 'Occupied', 'Maintenance', 'Reserved'];
    return statuses[status] || 'Unknown';
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0: return 'bg-green-100 text-green-800'; // Available
      case 1: return 'bg-blue-100 text-blue-800'; // Occupied
      case 2: return 'bg-yellow-100 text-yellow-800'; // Maintenance
      case 3: return 'bg-purple-100 text-purple-800'; // Reserved
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Suite Management</h1>
          <p className="text-text-subtle">Manage all hotel rooms and suites</p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add New Room
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-xl text-text-subtle">Loading rooms...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <Card key={room.id} className="overflow-hidden">
              <div className="relative h-48 bg-muted">
                <img 
                  src={room.images && room.images.length > 0 ? room.images[0].url : getRoomTypeImage(room.type)} 
                  alt={room.title || room.roomNumber}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = getRoomTypeImage(room.type);
                  }}
                />
                <Badge className={`absolute top-4 right-4 ${getStatusColor(room.status)}`}>
                  {getRoomStatusName(room.status)}
                </Badge>
              </div>
              
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      Room {room.roomNumber}
                      {room.title && <span className="text-sm font-normal text-muted-foreground ml-2">({room.title})</span>}
                    </CardTitle>
                    <Badge variant="secondary" className="mt-2">
                      {getRoomTypeName(room.type)}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(room)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(room.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {room.description}
                </p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <Price amount={room.price} className="font-semibold" />
                    <span>/night</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Maximize className="h-4 w-4 text-muted-foreground" />
                    <span>{room.size} sqm</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{room.capacity.adults + room.capacity.children} guests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>Floor {room.floor}</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1">
                  {room.amenities.slice(0, 3).map((amenityId, index) => {
                    // amenityId is a number (index), get the actual amenity
                    const amenity = amenities[amenityId];
                    return amenity ? (
                      <Badge key={`${room.id}-${index}`} variant="outline" className="text-xs">
                        {amenity.name}
                      </Badge>
                    ) : null;
                  })}
                  {room.amenities.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{room.amenities.length - 3} more
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRoom ? 'Edit Room' : 'Create New Room'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roomNumber">Room Number*</Label>
                <Input
                  id="roomNumber"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
                  placeholder="e.g., 101"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Ocean View Suite"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description*</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the room..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Room Type</Label>
                <Select
                  value={formData.type.toString()}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, type: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Standard</SelectItem>
                    <SelectItem value="1">Deluxe</SelectItem>
                    <SelectItem value="2">Suite</SelectItem>
                    <SelectItem value="3">Executive</SelectItem>
                    <SelectItem value="4">Presidential</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status.toString()}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Available</SelectItem>
                    <SelectItem value="1">Occupied</SelectItem>
                    <SelectItem value="2">Maintenance</SelectItem>
                    <SelectItem value="3">Reserved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price per Night*</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="size">Size (sqm)*</Label>
                <Input
                  id="size"
                  type="number"
                  value={formData.size}
                  onChange={(e) => setFormData(prev => ({ ...prev, size: parseInt(e.target.value) || 0 }))}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="floor">Floor*</Label>
                <Input
                  id="floor"
                  type="number"
                  value={formData.floor}
                  onChange={(e) => setFormData(prev => ({ ...prev, floor: parseInt(e.target.value) || 1 }))}
                  placeholder="1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="adults">Max Adults</Label>
                <Input
                  id="adults"
                  type="number"
                  value={formData.capacityAdults}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacityAdults: parseInt(e.target.value) || 0 }))}
                  min="1"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="children">Max Children</Label>
                <Input
                  id="children"
                  type="number"
                  value={formData.capacityChildren}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacityChildren: parseInt(e.target.value) || 0 }))}
                  min="0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Amenities</Label>
              {amenities.length > 0 ? (
                <div className="max-h-64 overflow-y-auto border rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-3">
                    {amenities.map(amenity => (
                      <div key={amenity.id} className="flex items-center space-x-2">
                        <Switch
                          id={`amenity-${amenity.id}`}
                          checked={formData.amenities.includes(amenity.id)}
                          onCheckedChange={() => toggleAmenity(amenity.id)}
                        />
                        <Label htmlFor={`amenity-${amenity.id}`} className="text-sm font-normal cursor-pointer flex items-center gap-2">
                          {amenity.name}
                          <Badge variant="outline" className="text-xs ml-auto">
                            {amenityService.getCategoryName(amenity.category)}
                          </Badge>
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 border rounded-lg">
                  <p className="text-muted-foreground">No active amenities available</p>
                  <Button
                    variant="link"
                    onClick={() => window.location.href = '/admin/amenities'}
                    className="mt-2"
                  >
                    Manage Amenities
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Images Section */}
          <div className="space-y-4 mt-6">
            <div>
              <Label className="text-base font-semibold mb-2 block">Room Images</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Add image URLs for this room. The first image will be the main image.
              </p>
            </div>

            {/* Current Images */}
            {formData.images.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm">Current Images</Label>
                <div className="grid grid-cols-2 gap-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={image.url}
                        alt={`Room image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = getRoomTypeImage(formData.type);
                        }}
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== index)
                          }));
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                      {index === 0 && (
                        <Badge className="absolute bottom-2 left-2 bg-primary">
                          Main Image
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Image */}
            <div className="space-y-2">
              <Label htmlFor="imageUrl">Add Image URL</Label>
              <div className="flex gap-2">
                <Input
                  id="imageUrl"
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://example.com/image.jpg or /images/rooms/room.jpg"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    if (formData.imageUrl.trim()) {
                      setFormData(prev => ({
                        ...prev,
                        images: [...prev.images, { url: prev.imageUrl.trim(), isMain: prev.images.length === 0 }],
                        imageUrl: ""
                      }));
                    }
                  }}
                  disabled={!formData.imageUrl.trim()}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Use relative paths like "/images/rooms/room-name.jpg" for local images
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingRoom ? 'Update' : 'Create'} Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}