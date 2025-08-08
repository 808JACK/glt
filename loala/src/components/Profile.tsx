import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Edit, Save, X, RefreshCw } from 'lucide-react';
import { useAuth, getUserInitials } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Profile = () => {
  const { user, updateProfile, logout, fetchProfile } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    displayName: user?.displayName || '',
    email: user?.email || '',
    bio: user?.bio || '',
    customStatus: user?.customStatus || ''
  });

  const handleSave = () => {
    updateProfile(formData);
    setIsEditing(false);
    toast({
      title: "Profile updated",
      description: "Your profile has been updated successfully."
    });
  };

  const handleCancel = () => {
    setFormData({
      username: user?.username || '',
      displayName: user?.displayName || '',
      email: user?.email || '',
      bio: user?.bio || '',
      customStatus: user?.customStatus || ''
    });
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged out",
      description: "You have been logged out successfully."
    });
  };

  if (!user) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            {user.avatarUrl && (
              <AvatarImage src={`http://localhost:8086${user.avatarUrl}`} alt={user.displayName} />
            )}
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              {getUserInitials(user)}
            </AvatarFallback>
          </Avatar>
          <span className="hidden md:inline">{user.displayName}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Profile Settings
          </DialogTitle>
          <DialogDescription>
            Manage your account information and preferences.
          </DialogDescription>
        </DialogHeader>
        
        <Card>
          <CardHeader className="text-center pb-2">
            <Avatar className="h-20 w-20 mx-auto mb-4">
              {user.avatarUrl && (
                <AvatarImage src={`http://localhost:8086${user.avatarUrl}`} alt={user.displayName} />
              )}
              <AvatarFallback className="text-2xl bg-gradient-primary text-primary-foreground">
                {getUserInitials(user)}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-xl">{user.displayName}</CardTitle>
            <CardDescription>@{user.username}</CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {isEditing ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Username"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    placeholder="Display Name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Input
                    id="bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell us about yourself"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="customStatus">Status</Label>
                  <Input
                    id="customStatus"
                    name="customStatus"
                    value={formData.customStatus}
                    onChange={handleChange}
                    placeholder="What are you up to?"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={handleSave} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button onClick={handleCancel} variant="outline" className="flex-1">
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-muted-foreground">Display Name</div>
                    <div className="font-medium">{user.displayName}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Username</div>
                    <div className="font-medium">@{user.username}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Email</div>
                    <div className="font-medium">{user.email}</div>
                  </div>
                  {user.bio && (
                    <div>
                      <div className="text-muted-foreground">Bio</div>
                      <div className="font-medium">{user.bio}</div>
                    </div>
                  )}
                  {user.customStatus && (
                    <div>
                      <div className="text-muted-foreground">Status</div>
                      <div className="font-medium">{user.customStatus}</div>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={fetchProfile} 
                    variant="outline" 
                    size="sm"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                  <Button 
                    onClick={() => setIsEditing(true)} 
                    variant="outline" 
                    className="flex-1"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                  <Button 
                    onClick={handleLogout} 
                    variant="destructive" 
                    className="flex-1"
                  >
                    Logout
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};

export default Profile;