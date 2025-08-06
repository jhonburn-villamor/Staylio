import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { UserIcon, MailIcon, PhoneIcon, ShieldIcon, CalendarIcon } from "lucide-react";
import { authService } from "@/services/authService";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  joinedDate?: string;
}

const Profile = () => {
  const { user, refreshAuth } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    id: "",
    name: "",
    email: "",
    phone: "",
    role: "User",
    joinedDate: new Date().toISOString()
  });

  useEffect(() => {
    if (user) {
      // Initialize profile with user data
      setProfile({
        id: user.id || "",
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "User",
        joinedDate: user.joinedDate || new Date().toISOString()
      });
    }
  }, [user]);

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // In a real app, this would call an API to update the user profile
      // For now, we'll just update localStorage and show success
      const updatedUser = {
        ...user,
        name: profile.name,
        phone: profile.phone
      };
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      refreshAuth();
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset to original values
    if (user) {
      setProfile({
        id: user.id || "",
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "User",
        joinedDate: user.joinedDate || new Date().toISOString()
      });
    }
    setIsEditing(false);
  };

  if (!user) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-warm-gray pt-20">
          <div className="container mx-auto px-4 py-8">
            <Card className="max-w-2xl mx-auto shadow-elegant">
              <CardContent className="p-8 text-center">
                <p className="text-xl text-text-subtle">Please log in to view your profile.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-warm-gray pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">My Profile</h1>
              <p className="text-xl text-text-subtle">Manage your account information</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Profile Overview */}
              <Card className="lg:col-span-1 h-fit shadow-elegant">
                <CardHeader>
                  <CardTitle>Account Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-center">
                    <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
                      <UserIcon className="h-12 w-12 text-primary" />
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold text-lg">{profile.name || "Guest User"}</h3>
                    <p className="text-sm text-text-subtle">{profile.email}</p>
                  </div>
                  <div className="pt-4 border-t space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <ShieldIcon className="h-4 w-4 text-text-subtle" />
                      <span className="text-text-subtle">Role:</span>
                      <span className="font-medium">{profile.role}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CalendarIcon className="h-4 w-4 text-text-subtle" />
                      <span className="text-text-subtle">Member since:</span>
                      <span className="font-medium">
                        {new Date(profile.joinedDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Profile Details */}
              <Card className="lg:col-span-2 shadow-elegant">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>Personal Information</CardTitle>
                    {!isEditing ? (
                      <Button onClick={() => setIsEditing(true)} variant="outline">
                        Edit Profile
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button 
                          onClick={handleCancel} 
                          variant="outline"
                          disabled={isLoading}
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleSave}
                          disabled={isLoading}
                        >
                          {isLoading ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="flex items-center gap-2">
                        <UserIcon className="h-4 w-4" />
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        value={profile.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2">
                        <MailIcon className="h-4 w-4" />
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        disabled={true} // Email cannot be changed
                        className="bg-muted"
                      />
                      <p className="text-xs text-text-subtle">Email cannot be changed</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="flex items-center gap-2">
                        <PhoneIcon className="h-4 w-4" />
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        disabled={!isEditing}
                        placeholder="Enter your phone number"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="role" className="flex items-center gap-2">
                        <ShieldIcon className="h-4 w-4" />
                        Account Type
                      </Label>
                      <Input
                        id="role"
                        value={profile.role}
                        disabled={true}
                        className="bg-muted"
                      />
                    </div>
                  </div>

                  {profile.role === 'Admin' && (
                    <div className="pt-6 border-t">
                      <h4 className="font-semibold mb-4">Admin Actions</h4>
                      <div className="flex gap-4">
                        <Button 
                          variant="outline"
                          onClick={() => window.location.href = '/admin'}
                        >
                          Go to Admin Dashboard
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats */}
            <Card className="mt-8 shadow-elegant">
              <CardHeader>
                <CardTitle>Account Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-primary">0</div>
                    <p className="text-sm text-text-subtle">Total Bookings</p>
                  </div>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-primary">0</div>
                    <p className="text-sm text-text-subtle">Nights Stayed</p>
                  </div>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-primary">Member</div>
                    <p className="text-sm text-text-subtle">Loyalty Status</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;