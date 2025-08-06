import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { optionalBedService, OptionalBed, RoomType } from "@/services/optionalBedService";
import { 
  Plus, 
  Edit, 
  Trash2,
  BedIcon,
  DollarSign,
  Hash,
  Package
} from "lucide-react";

export function OptionalBedsManagement() {
  const [beds, setBeds] = useState<OptionalBed[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingBed, setEditingBed] = useState<OptionalBed | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "Single",
    price: 0,
    maxQuantity: 1,
    isActive: true,
    suitableForRoomTypes: [] as number[]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [bedsData, roomTypesData] = await Promise.all([
        optionalBedService.getAllBeds(),
        optionalBedService.getRoomTypes()
      ]);
      setBeds(bedsData);
      setRoomTypes(roomTypesData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load optional beds",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (bed: OptionalBed) => {
    setEditingBed(bed);
    setFormData({
      name: bed.name,
      description: bed.description,
      type: bed.type,
      price: bed.price,
      maxQuantity: bed.maxQuantity,
      isActive: bed.isActive,
      suitableForRoomTypes: bed.suitableForRoomTypes
    });
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingBed(null);
    setFormData({
      name: "",
      description: "",
      type: "Single",
      price: 0,
      maxQuantity: 1,
      isActive: true,
      suitableForRoomTypes: []
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.type || formData.price < 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields with valid values",
        variant: "destructive"
      });
      return;
    }

    try {
      if (editingBed) {
        await optionalBedService.updateBed(editingBed.id, formData);
        toast({
          title: "Success",
          description: "Optional bed updated successfully"
        });
      } else {
        await optionalBedService.createBed(formData);
        toast({
          title: "Success",
          description: "Optional bed created successfully"
        });
      }

      setIsDialogOpen(false);
      await loadData();
    } catch (error) {
      console.error('Error saving bed:', error);
      toast({
        title: "Error",
        description: "Failed to save optional bed",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (bedId: string) => {
    if (!confirm("Are you sure you want to delete this optional bed?")) return;

    try {
      await optionalBedService.deleteBed(bedId);
      toast({
        title: "Success",
        description: "Optional bed deleted successfully"
      });
      await loadData();
    } catch (error) {
      console.error('Error deleting bed:', error);
      toast({
        title: "Error",
        description: "Failed to delete optional bed",
        variant: "destructive"
      });
    }
  };

  const toggleRoomType = (roomTypeId: number) => {
    setFormData(prev => ({
      ...prev,
      suitableForRoomTypes: prev.suitableForRoomTypes.includes(roomTypeId)
        ? prev.suitableForRoomTypes.filter(id => id !== roomTypeId)
        : [...prev.suitableForRoomTypes, roomTypeId]
    }));
  };

  const getBedTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'single':
        return '🛏️';
      case 'double':
        return '🛏️🛏️';
      case 'crib':
        return '👶';
      case 'rollaway':
        return '🛒';
      default:
        return '🛏️';
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Optional Beds</h1>
          <p className="text-text-subtle">Manage additional bed options for rooms</p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Optional Bed
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-xl text-text-subtle">Loading optional beds...</p>
        </div>
      ) : beds.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <BedIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">No optional beds configured</p>
            <Button onClick={handleCreate}>
              Add Your First Optional Bed
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {beds.map((bed) => (
            <Card key={bed.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getBedTypeIcon(bed.type)}</span>
                    <div>
                      <CardTitle className="text-lg">{bed.name}</CardTitle>
                      <Badge variant={bed.isActive ? "default" : "secondary"}>
                        {bed.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(bed)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(bed.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{bed.description}</p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span>Type: {bed.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold">${bed.price.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span>Max Quantity: {bed.maxQuantity}</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Suitable for:</p>
                  <div className="flex flex-wrap gap-1">
                    {bed.suitableForRoomTypes.length === 0 ? (
                      <Badge variant="outline" className="text-xs">All Rooms</Badge>
                    ) : (
                      bed.suitableForRoomTypes.map(typeId => {
                        const roomType = roomTypes.find(rt => rt.id === typeId);
                        return roomType ? (
                          <Badge key={typeId} variant="outline" className="text-xs">
                            {roomType.name}
                          </Badge>
                        ) : null;
                      })
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingBed ? 'Edit Optional Bed' : 'Create Optional Bed'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name*</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Extra Single Bed"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Bed Type*</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Single">Single Bed</SelectItem>
                    <SelectItem value="Double">Double Bed</SelectItem>
                    <SelectItem value="Crib">Baby Crib</SelectItem>
                    <SelectItem value="Rollaway">Rollaway Bed</SelectItem>
                    <SelectItem value="Sofa">Sofa Bed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the optional bed..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price per Night*</Label>
                <Input
                  id="price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxQuantity">Max Quantity per Room*</Label>
                <Input
                  id="maxQuantity"
                  type="number"
                  value={formData.maxQuantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxQuantity: parseInt(e.target.value) || 1 }))}
                  placeholder="1"
                  min="1"
                  max="5"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Suitable for Room Types</Label>
              <div className="text-sm text-muted-foreground mb-2">
                Leave unchecked to make available for all room types
              </div>
              <div className="space-y-2 border rounded-lg p-4">
                {roomTypes.map(roomType => (
                  <div key={roomType.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`room-type-${roomType.id}`}
                      checked={formData.suitableForRoomTypes.includes(roomType.id)}
                      onCheckedChange={() => toggleRoomType(roomType.id)}
                    />
                    <Label
                      htmlFor={`room-type-${roomType.id}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {roomType.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive" className="font-normal">
                Active (Available for booking)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editingBed ? 'Update' : 'Create'} Optional Bed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}