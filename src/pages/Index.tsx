import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SearchFilters } from "@/components/SearchFilters";
import { CafeCard } from "@/components/CafeCard";
import { EnhancedCafeCard } from "@/components/EnhancedCafeCard";
import { LocationPermission } from "@/components/LocationPermission";
import { AutoLocationDetector } from "@/components/AutoLocationDetector";
import { NearbyCafesDisplay } from "@/components/NearbyCafesDisplay";
import { useAuth } from "@/hooks/useMongoAuth";
import { useMongoCafes, useUserLocation } from "@/hooks/useMongoCafes";
import { useLocationIQ } from "@/hooks/useLocationIQ";
import { toast } from "@/hooks/use-toast";
import { Coffee, MapPin, Star, Users, ArrowRight, Sparkles, User, LogOut, Heart, Navigation, AlertCircle } from "lucide-react";
import { LoadingSpinner, SkeletonGrid } from "@/components/LoadingSpinner";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { Footer } from "@/components/Footer";

import heroImage from "@/assets/hero-cafe.jpg";

const Index = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { location, setManualLocation, startWatchingLocation, stopWatchingLocation, isWatching, error: locationError } = useUserLocation();
  const { places: locationIQPlaces, searchNearbyCafes, loading: locationIQLoading, error: locationIQError } = useLocationIQ();
  const [filters, setFilters] = useState<any>({});

  // Map filters from SearchFilters to useCafes format
  const mappedFilters = {
    searchQuery: filters.query,
    location: filters.location,
    selectedMoods: filters.moods,
    selectedBudget: filters.budget,
    userLatitude: location?.latitude,
    userLongitude: location?.longitude,
  };
  const [showLocationSelector, setShowLocationSelector] = useState(false);
  const [useRealtimePlaces, setUseRealtimePlaces] = useState(false);
  const [selectedLocationName, setSelectedLocationName] = useState<string>('');
  
  // Use real cafe data from MongoDB
  const { cafes: dbCafes, loading, error } = useMongoCafes(mappedFilters);

  const shouldUseRealtime = useRealtimePlaces;
  const hasMoodBudget = !!(filters.moods?.length) || !!filters.budget;
  const distanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };
  const norm = (s: string) => s?.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // Apply simple keyword filtering for nearby results (LocationIQ)
  const filteredNearby = (locationIQPlaces || []).filter((cafe: any) => {
    const q = (filters.query || '').toString().toLowerCase().trim();
    if (!q) return true;
    return (
      (cafe.name || '').toLowerCase().includes(q) ||
      (cafe.address || '').toLowerCase().includes(q)
    );
  });
  const matchedIds = new Set<string>();
  if (shouldUseRealtime && location) {
    for (const p of filteredNearby) {
      const pName = norm(p.name || '');
      let best: any = null;
      let bestDist = Number.POSITIVE_INFINITY;
      for (const d of dbCafes) {
        const dist = distanceKm(location.latitude, location.longitude, Number(d.latitude), Number(d.longitude));
        if (dist < 0.35) {
          const dName = norm(d.name || '');
          if (pName && dName && (pName.includes(dName) || dName.includes(pName))) {
            if (dist < bestDist) { best = d; bestDist = dist; }
          }
        }
      }
      if (best?.id) matchedIds.add(best.id);
    }
  }
  const filteredDbNearby = dbCafes.filter((d: any) => matchedIds.has(d.id));
  const cafes = shouldUseRealtime
    ? (hasMoodBudget
        ? (filteredDbNearby.length > 0 ? filteredDbNearby : filteredNearby)
        : filteredNearby)
    : dbCafes;

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out successfully",
      description: "Come back soon!",
    });
  };

  const handleFindNearMe = () => {
    console.log('Find Near Me clicked');
    setShowLocationSelector(true);
  };

  const handleLocationSelected = async (latitude: number, longitude: number, address?: string) => {
    console.log('Location selected:', { latitude, longitude, address });
    setShowLocationSelector(false);
    setUseRealtimePlaces(true);
    setSelectedLocationName(address || 'Selected Location');
    
    try {
      // Set the location manually
      setManualLocation(latitude, longitude);
      
      // Start real-time location tracking if it's current location
      if (address?.includes('Current Location')) {
        startWatchingLocation();
      }
      
      // Search for nearby cafes using LocationIQ
      await searchNearbyCafes(latitude, longitude, 5000); // 5km radius for better results
      
      toast({
        title: "Location set successfully",
        description: `Now showing cafes near ${address || 'your selected location'}`,
      });
    } catch (error) {
      console.error('Error setting location:', error);
      toast({
        title: "Location Error",
        description: "Failed to search for nearby cafes. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLocationError = (error: string) => {
    console.error('Location error:', error);
    // Show a less intrusive error message
    toast({
      title: "Search Tip",
      description: "Try searching for a specific city like 'San Francisco' or 'New York'",
      variant: "default",
    });
  };

  const handleLocationDenied = () => {
    setShowLocationSelector(false);
    toast({
      title: "Location access denied",
      description: "You can still search for cafes by entering a location manually",
      variant: "destructive",
    });
  };

  // Update LocationIQ search when location changes
  useEffect(() => {
    if (location && useRealtimePlaces) {
      searchNearbyCafes(location.latitude, location.longitude, 5000); // 5km radius
    }
  }, [location, useRealtimePlaces, searchNearbyCafes]);

  // Start watching location when using real-time places (only once)
  useEffect(() => {
    if (shouldUseRealtime && location && !isWatching) {
      startWatchingLocation();
    }
    return () => {
      if (isWatching) {
        stopWatchingLocation();
      }
    };
  }, [shouldUseRealtime, location]);

  const [showNotification, setShowNotification] = useState(true);

  return (
    <div className="min-h-screen bg-background">
      {/* Interactive notification div */}
      {showNotification && (
        <div className="bg-gradient-to-r from-amber-700 to-amber-500 text-white p-4 shadow-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coffee className="h-5 w-5" />
              <span className="text-lg font-bold">Welcome to Cafe Analyzer</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-amber-600"
              onClick={() => setShowNotification(false)}
            >
              <span className="sr-only">Close</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </Button>
          </div>
        </div>
      )}
      
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-20 p-6 bg-gradient-to-r from-coffee-bean/80 via-coffee-bean/60 to-transparent backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-golden-hour drop-shadow-lg">
            CAFE ANALYZER
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-cream hover:bg-white/20 drop-shadow-md backdrop-blur-sm">
                    <User className="w-4 h-4 mr-2" />
                    {user.email}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card/95 backdrop-blur-sm">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="w-4 h-4 mr-2" />
                    My Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/favorites')}>
                    <Heart className="w-4 h-4 mr-2" />
                    Favorites
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth">
                <Button 
                  variant="outline" 
                  className="border-2 border-golden-hour text-golden-hour hover:bg-golden-hour hover:text-coffee-bean drop-shadow-md backdrop-blur-sm bg-white/10 font-semibold"
                >
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-coffee-bean/80 via-coffee-bean/60 to-transparent" />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <Badge className="mb-6 bg-golden-hour text-coffee-bean text-sm font-medium px-4 py-2 animate-pulse-soft">
            <Sparkles className="w-4 h-4 mr-2" />
            Intelligent Cafe Discovery
          </Badge>
          
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-golden-hour to-cream bg-clip-text text-transparent mb-6 animate-slide-up">
            CAFE ANALYZER
          </h1>
          
          <p className="text-xl md:text-2xl text-cream/90 mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            Discover cafes that match your mood, budget, and atmosphere preferences. 
            From quiet work spots to vibrant social hubs.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.4s" }}>
            <Button 
              size="lg" 
              onClick={handleFindNearMe}
              className="bg-golden-hour text-coffee-bean hover:bg-cream text-lg px-8 py-6 shadow-warm hover:scale-105 transition-all duration-300"
            >
              <MapPin className="w-5 h-5 mr-2" />
              Find Cafes Near Me
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => document.getElementById('search-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-2 border-cream text-cream hover:bg-cream hover:text-coffee-bean text-lg px-8 py-6 backdrop-blur-sm bg-white/10"
            >
              Explore All Cafes
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>

        {/* Floating Stats */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-8 text-cream">
          <div className="text-center">
            <div className="text-2xl font-bold">1,200+</div>
            <div className="text-sm opacity-80">Verified Cafes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">4.8★</div>
            <div className="text-sm opacity-80">Average Rating</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">50K+</div>
            <div className="text-sm opacity-80">Happy Users</div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section id="search-section" className="py-16 px-6 bg-latte-light">
        {/* Location and Search Section */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Auto Location Detection */}
          {!location && (
            <AutoLocationDetector
              onLocationSelected={handleLocationSelected}
              onLocationError={handleLocationError}
              currentLocation={location}
              loading={locationIQLoading}
            />
          )}

          {/* Current Location Status */}
          {location && (
            <div className="bg-gradient-card rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Navigation className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-coffee-bean">
                      {selectedLocationName || 'Location Set'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {useRealtimePlaces ? `Found ${cafes.length} nearby cafes` : 'Showing database cafes'}
                      {isWatching && ' • Live tracking active'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">

                  {isWatching && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={stopWatchingLocation}
                      className="border-red-300 text-red-600 hover:bg-red-50"
                    >
                      Stop Tracking
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Search Filters */}
          <SearchFilters onFiltersChange={setFilters} />
        </div>
      </section>

      {/* Results Section */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          {shouldUseRealtime && !hasMoodBudget ? (
            <NearbyCafesDisplay
              cafes={filteredNearby}
              loading={locationIQLoading}
              error={locationIQError}
              userLocation={location}
              locationName={selectedLocationName}
              onRefresh={() => location && searchNearbyCafes(location.latitude, location.longitude, 5000)}
            />
          ) : (
            <>
              {/* Database Cafes Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-coffee-bean">Featured Cafes</h3>
                  <p className="text-muted-foreground">
                    {loading ? 'Loading...' : `Showing ${cafes.length} curated cafes`}
                  </p>
                </div>
                
                <Button 
                  onClick={handleFindNearMe}
                  className="bg-golden-hour text-coffee-bean hover:bg-cream"
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Find Near Me
                </Button>
              </div>

              {/* Error Messages */}
              {(error || locationError) && (
                <div className="mb-6">
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-red-800">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">
                        {error || locationError}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Database Cafes Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {!loading && !error && cafes.map((cafe) => (
                  <EnhancedCafeCard 
                    key={cafe.id} 
                    cafe={cafe} 
                    userLocation={location} 
                    showDistance={!!location}
                  />
                ))}
              </div>

              {/* Empty State */}
              {!loading && !error && cafes.length === 0 && (
                <Card className="p-8 text-center bg-gradient-card">
                  <CardContent className="pt-6">
                    <Coffee className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h4 className="text-xl font-semibold text-coffee-bean mb-2">
                      Ready to find cafes?
                    </h4>
                    <p className="text-muted-foreground mb-4">
                      Search for a location above to discover amazing cafes nearby
                    </p>
                    <Button 
                      onClick={handleFindNearMe}
                      className="bg-golden-hour text-coffee-bean hover:bg-cream"
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      Start Searching
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </section>



      {/* Real-time Location Status */}
      {isWatching && (
        <div className="fixed bottom-4 right-4 z-40">
          <Card className="bg-green-50 border-green-200 shadow-lg">
            <CardContent className="p-3 flex items-center gap-2">
              <Navigation className="w-4 h-4 text-green-600 animate-pulse" />
              <span className="text-sm text-green-800 font-medium">
                Real-time location active
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  stopWatchingLocation();
                  setUseRealtimePlaces(false);
                  toast({
                    title: "Real-time location disabled",
                    description: "Switched back to database cafes",
                  });
                }}
                className="text-green-600 hover:text-green-800 ml-2"
              >
                Disable
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Features Section */}
      <section className="py-16 px-6 bg-gradient-warm">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-coffee-bean mb-12">
            Why Cafe Analyser?
          </h3>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 bg-card border-border shadow-soft hover:shadow-warm transition-all duration-300">
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-coffee-bean rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-golden-hour" />
                </div>
                <h4 className="text-xl font-semibold text-coffee-bean mb-2">
                  Smart Matching
                </h4>
                <p className="text-muted-foreground">
                  Our AI understands your mood and preferences to suggest the perfect cafe atmosphere.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 bg-card border-border shadow-soft hover:shadow-warm transition-all duration-300">
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-golden-hour rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-coffee-bean" />
                </div>
                <h4 className="text-xl font-semibold text-coffee-bean mb-2">
                  Real-time Location
                </h4>
                <p className="text-muted-foreground">
                  Live tracking with LocationIQ API to find actual nearby cafes in real-time.
                </p>
              </CardContent>
            </Card>

            <Card className="p-6 bg-card border-border shadow-soft hover:shadow-warm transition-all duration-300">
              <CardContent className="pt-6 text-center">
                <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-coffee-bean" />
                </div>
                <h4 className="text-xl font-semibold text-coffee-bean mb-2">
                  Community Insights
                </h4>
                <p className="text-muted-foreground">
                  Verified reviews from coffee lovers, remote workers, and local experts.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Floating Action Button for Mobile */}
      <FloatingActionButton onFindNearMe={handleFindNearMe} />

      {/* Location Selector Dialog */}
      {showLocationSelector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold">Select Location</h2>
              <button 
                onClick={() => setShowLocationSelector(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <AutoLocationDetector
                onLocationSelected={handleLocationSelected}
                onLocationError={handleLocationError}
                currentLocation={location}
                loading={locationIQLoading}
              />
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;