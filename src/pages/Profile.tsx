import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useMongoAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Phone, Heart, History, Edit2, Save, X } from 'lucide-react';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  picture?: string;
  favorites: Array<{
    cafeId: string;
    cafeName: string;
    addedAt: string;
  }>;
  searchHistory: Array<{
    query: string;
    location: string;
    filters: {
      atmosphere?: string;
      priceRange?: string;
      amenities?: string[];
    };
    searchedAt: string;
  }>;
}

const Profile = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phone: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setEditForm({
          name: data.name || '',
          phone: data.phone || ''
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
    setLoading(false);
  };

  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        setEditing(false);
        
        // Update user in localStorage
        const updatedUser = { ...user, name: editForm.name };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Failed to load profile</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-page py-responsive">
      <div className="container-narrow">
        {/* Enhanced Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-slide-up">
          <div>
            <h1 className="text-responsive-2xl font-bold text-coffee-bean font-serif">My Profile</h1>
            <p className="text-responsive-sm text-muted-foreground mt-2">
              Manage your account and preferences
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={() => navigate('/')} className="interactive">
              Back to Home
            </Button>
            <Button variant="destructive" onClick={handleSignOut} className="interactive">
              Sign Out
            </Button>
          </div>
        </div>

        {/* Enhanced Profile Card */}
        <Card className="card-enhanced mb-8 animate-scale-in">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative">
                <Avatar className="w-24 h-24 border-4 border-golden-hour/20 shadow-warm">
                  <AvatarImage src={profile.picture} />
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-golden-hour to-caramel text-coffee-bean font-bold">
                    {profile.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-responsive-xl">{profile.name}</CardTitle>
                <CardDescription className="text-responsive-base mt-1">{profile.email}</CardDescription>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Active Member
                  </Badge>
                  <Badge variant="outline">
                    {profile.favorites.length} Favorites
                  </Badge>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(!editing)}
                className="interactive self-start sm:self-center"
              >
                {editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                <span className="ml-2">{editing ? 'Cancel' : 'Edit'}</span>
              </Button>
            </div>
          </CardHeader>
          
          {editing && (
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    placeholder="Enter your phone number"
                  />
                </div>
                <Button onClick={handleUpdateProfile} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Profile Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{profile.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium">{profile.phone || 'Not provided'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <Heart className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">Favorites</p>
                  <p className="font-medium">{profile.favorites.length} cafes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Favorites and History */}
        <Tabs defaultValue="favorites" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="favorites">
              <Heart className="w-4 h-4 mr-2" />
              Favorite Cafes ({profile.favorites.length})
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="w-4 h-4 mr-2" />
              Search History ({profile.searchHistory.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="favorites" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Favorite Cafes</CardTitle>
                <CardDescription>
                  Cafes you've marked as favorites
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profile.favorites.length === 0 ? (
                  <div className="text-center py-8">
                    <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No favorite cafes yet</p>
                    <p className="text-sm text-gray-500">Start exploring and add cafes to your favorites!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {profile.favorites.map((favorite, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{favorite.cafeName}</h3>
                          <p className="text-sm text-gray-600">
                            Added on {formatDate(favorite.addedAt)}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Search History</CardTitle>
                <CardDescription>
                  Your recent cafe searches and filters
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profile.searchHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No search history yet</p>
                    <p className="text-sm text-gray-500">Start searching for cafes to see your history here!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {profile.searchHistory.slice(0, 10).map((search, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">"{search.query}"</h3>
                          <span className="text-sm text-gray-500">
                            {formatDate(search.searchedAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          Location: {search.location}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {search.filters.atmosphere && (
                            <Badge variant="secondary">
                              {search.filters.atmosphere}
                            </Badge>
                          )}
                          {search.filters.priceRange && (
                            <Badge variant="secondary">
                              {search.filters.priceRange}
                            </Badge>
                          )}
                          {search.filters.amenities?.map((amenity, i) => (
                            <Badge key={i} variant="outline">
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Profile;