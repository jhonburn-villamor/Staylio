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
  DialogFooter
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { amenityService, Amenity, AmenityCategory } from "@/services/amenityService";
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Wifi,
  Tv,
  Wine,
  Shield,
  Coffee,
  Wind,
  Shirt,
  Snowflake,
  Flame,
  Square,
  Sun,
  Waves,
  Building,
  Bell,
  Sparkles,
  Eye,
  EyeOff
} from "lucide-react";

// Icon mapping
const iconMap: Record<string, any> = {
  wifi: Wifi,
  tv: Tv,
  wine: Wine,
  shield: Shield,
  coffee: Coffee,
  wind: Wind,
  shirt: Shirt,
  snowflake: Snowflake,
  flame: Flame,
  square: Square,
  sun: Sun,
  waves: Waves,
  building: Building,
  bell: Bell,
  sparkles: Sparkles
};

const iconOptions = [
  { value: 'wifi', label: 'WiFi', icon: Wifi },
  { value: 'tv', label: 'TV', icon: Tv },
  { value: 'wine', label: 'Wine/Mini Bar', icon: Wine },
  { value: 'shield', label: 'Safe/Security', icon: Shield },
  { value: 'coffee', label: 'Coffee', icon: Coffee },
  { value: 'wind', label: 'Hair Dryer', icon: Wind },
  { value: 'shirt', label: 'Iron/Laundry', icon: Shirt },
  { value: 'snowflake', label: 'Air Conditioning', icon: Snowflake },
  { value: 'flame', label: 'Heating', icon: Flame },
  { value: 'square', label: 'Desk/Furniture', icon: Square },
  { value: 'sun', label: 'Balcony/Outdoor', icon: Sun },
  { value: 'waves', label: 'Sea View', icon: Waves },
  { value: 'building', label: 'City View', icon: Building },
  { value: 'bell', label: 'Room Service', icon: Bell },
  { value: 'sparkles', label: 'Special Feature', icon: Sparkles }
];

export function AmenitiesManagement() {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [filteredAmenities, setFilteredAmenities] = useState<Amenity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'sparkles',
    category: AmenityCategory.Other,
    isActive: true,
    displayOrder: 0
  });

  useEffect(() => {
    loadAmenities();
  }, []);

  useEffect(() => {
    filterAmenities();
  }, [amenities, categoryFilter, searchTerm]);

  const loadAmenities = async () => {
    setIsLoading(true);
    try {
      const data = await amenityService.getAllAmenities();
      setAmenities(data.sort((a, b) => a.displayOrder - b.displayOrder));
    } catch (error) {
      console.error('Error loading amenities:', error);
      toast({
        title: "Error",
        description: "Failed to load amenities",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterAmenities = () => {
    let filtered = [...amenities];

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(a => a.category === parseInt(categoryFilter));
    }

    if (searchTerm) {
      filtered = filtered.filter(a => 
        a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredAmenities(filtered);
  };

  const handleCreate = () => {
    setSelectedAmenity(null);
    setFormData({
      name: '',
      description: '',
      icon: 'sparkles',
      category: AmenityCategory.Other,
      isActive: true,
      displayOrder: amenities.length + 1
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (amenity: Amenity) => {
    setSelectedAmenity(amenity);
    setFormData({
      name: amenity.name,
      description: amenity.description || '',
      icon: amenity.icon || 'sparkles',
      category: amenity.category,
      isActive: amenity.isActive,
      displayOrder: amenity.displayOrder
    });
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast({
        title: "Validation Error",
        description: "Amenity name is required",
        variant: "destructive"
      });
      return;
    }

    try {
      if (selectedAmenity) {
        // Update existing amenity
        await amenityService.updateAmenity(selectedAmenity.id, formData);
        toast({
          title: "Success",
          description: "Amenity updated successfully"
        });
      } else {
        // Create new amenity
        await amenityService.createAmenity(formData);
        toast({
          title: "Success",
          description: "Amenity created successfully"
        });
      }

      setIsDialogOpen(false);
      loadAmenities();
    } catch (error) {
      console.error('Error saving amenity:', error);
      toast({
        title: "Error",
        description: "Failed to save amenity",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (amenity: Amenity) => {
    if (!confirm(`Are you sure you want to delete "${amenity.name}"?`)) return;

    try {
      await amenityService.deleteAmenity(amenity.id);
      toast({
        title: "Success",
        description: "Amenity deleted successfully"
      });
      loadAmenities();
    } catch (error) {
      console.error('Error deleting amenity:', error);
      toast({
        title: "Error",
        description: "Failed to delete amenity",
        variant: "destructive"
      });
    }
  };

  const toggleActive = async (amenity: Amenity) => {
    try {
      await amenityService.updateAmenity(amenity.id, {
        isActive: !amenity.isActive
      });
      loadAmenities();
    } catch (error) {
      console.error('Error toggling amenity status:', error);
      toast({
        title: "Error",
        description: "Failed to update amenity status",
        variant: "destructive"
      });
    }
  };

  const handleReorder = async (amenityId: string, direction: 'up' | 'down') => {
    const currentIndex = amenities.findIndex(a => a.id === amenityId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= amenities.length) return;

    const newAmenities = [...amenities];
    [newAmenities[currentIndex], newAmenities[newIndex]] = [newAmenities[newIndex], newAmenities[currentIndex]];

    // Update display order
    const updates = newAmenities.map((amenity, index) => ({
      id: amenity.id,
      displayOrder: index + 1
    }));

    try {
      await amenityService.reorderAmenities(updates);
      loadAmenities();
    } catch (error) {
      console.error('Error reordering amenities:', error);
      toast({
        title: "Error",
        description: "Failed to reorder amenities",
        variant: "destructive"
      });
    }
  };

  const getCategoryColor = (category: AmenityCategory) => {
    const colors: Record<AmenityCategory, string> = {
      [AmenityCategory.RoomFeatures]: 'bg-blue-100 text-blue-800',
      [AmenityCategory.Bathroom]: 'bg-purple-100 text-purple-800',
      [AmenityCategory.Entertainment]: 'bg-pink-100 text-pink-800',
      [AmenityCategory.Connectivity]: 'bg-green-100 text-green-800',
      [AmenityCategory.FoodAndDrink]: 'bg-orange-100 text-orange-800',
      [AmenityCategory.Services]: 'bg-indigo-100 text-indigo-800',
      [AmenityCategory.Accessibility]: 'bg-yellow-100 text-yellow-800',
      [AmenityCategory.Views]: 'bg-cyan-100 text-cyan-800',
      [AmenityCategory.Safety]: 'bg-red-100 text-red-800',
      [AmenityCategory.Other]: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Amenities Management</h1>
          <p className="text-text-subtle">Manage hotel amenities and features</p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Amenity
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="flex flex-col md:flex-row gap-4 pt-6">
          <div className="flex-1">
            <Input
              placeholder="Search amenities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-64">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {Object.values(AmenityCategory).filter(v => typeof v === 'number').map((category) => (
                <SelectItem key={category} value={category.toString()}>
                  {amenityService.getCategoryName(category as AmenityCategory)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Amenities Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Order</TableHead>
              <TableHead className="w-12">Icon</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12">
                  Loading amenities...
                </TableCell>
              </TableRow>
            ) : filteredAmenities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12">
                  No amenities found
                </TableCell>
              </TableRow>
            ) : (
              filteredAmenities.map((amenity, index) => {
                const Icon = iconMap[amenity.icon || 'sparkles'] || Sparkles;
                return (
                  <TableRow key={amenity.id}>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleReorder(amenity.id, 'up')}
                          disabled={index === 0}
                        >
                          ↑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => handleReorder(amenity.id, 'down')}
                          disabled={index === filteredAmenities.length - 1}
                        >
                          ↓
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{amenity.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={getCategoryColor(amenity.category)}>
                        {amenityService.getCategoryName(amenity.category)}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {amenity.description || '-'}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleActive(amenity)}
                        className="h-8 w-8 p-0"
                      >
                        {amenity.isActive ? (
                          <Eye className="h-4 w-4 text-green-600" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(amenity)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(amenity)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedAmenity ? 'Edit Amenity' : 'Create New Amenity'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name*</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Swimming Pool"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of the amenity"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="icon">Icon</Label>
                <Select
                  value={formData.icon}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, icon: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {iconOptions.map(option => {
                      const Icon = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category.toString()}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(AmenityCategory).filter(v => typeof v === 'number').map((category) => (
                      <SelectItem key={category} value={category.toString()}>
                        {amenityService.getCategoryName(category as AmenityCategory)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive" className="font-normal">
                Active (visible when adding suites)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {selectedAmenity ? 'Update' : 'Create'} Amenity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}