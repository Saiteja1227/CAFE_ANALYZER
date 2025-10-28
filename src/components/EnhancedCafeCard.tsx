import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Heart, ExternalLink, Clock, Users, Wifi, DollarSign, Eye } from 'lucide-react';
import { useMongoFavorites } from '@/hooks/useMongoFavorites';
import { useNavigate } from 'react-router-dom';
import type { Database } from '@/integrations/supabase/types';

type DatabaseCafe = {
  _id: string;
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  rating: number;
  review_count: number;
  price_range: string;
  is_open: boolean;
  image_url?: string;
  atmosphere: string[];
  amenities: string[];
  specialties: string[];
  wifi_speed: string;
  crowd_level: string;
  phone?: string;
  website?: string;
  opening_hours?: any;
  distance?: number;
  source: string;
  created_at?: string;
  updated_at?: string;
};

// LocationIQ cafe result type
type LocationIQCafe = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
  rating?: number;
  type: string;
  image_url?: string;
  description?: string;
  phone?: string;
  website?: string;
  opening_hours?: string;
};

// Unified cafe type
type Cafe = DatabaseCafe | LocationIQCafe;

// Type guard to check if cafe is from database
function isDatabaseCafe(cafe: Cafe): cafe is DatabaseCafe {
  return '_id' in cafe || 'created_at' in cafe;
}

interface EnhancedCafeCardProps {
  cafe: Cafe;
  userLocation?: { latitude: number; longitude: number };
  showDistance?: boolean;
}

export function EnhancedCafeCard({ cafe, userLocation, showDistance = true }: EnhancedCafeCardProps) {
  const navigate = useNavigate();
  const { toggleFavorite, isFavorited } = useMongoFavorites();
  const cafeId = isDatabaseCafe(cafe) ? cafe._id : cafe.id;
  const isCurrentlyFavorited = isDatabaseCafe(cafe) ? isFavorited(cafeId) : false;

  const handleFavoriteToggle = async () => {
    // Only allow favorites for database cafes
    if (isDatabaseCafe(cafe)) {
      await toggleFavorite(cafeId);
    }
  };

  const handleViewDetails = () => {
    // Only navigate to details for database cafes
    if (isDatabaseCafe(cafe)) {
      navigate(`/cafe/${cafeId}`);
    } else {
      // For LocationIQ cafes, open in maps instead
      handleOpenInMaps();
    }
  };

  const handleOpenInMaps = () => {
    if (userLocation) {
      // Create Google Maps URL with directions
      const directionsUrl = `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${cafe.latitude},${cafe.longitude}`;
      window.open(directionsUrl, '_blank');
    } else {
      // Just show the location
      const locationUrl = `https://www.google.com/maps/search/?api=1&query=${cafe.latitude},${cafe.longitude}`;
      window.open(locationUrl, '_blank');
    }
  };

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const getCrowdColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriceColor = (price: string) => {
    switch (price) {
      case '$': return 'text-green-600';
      case '$$': return 'text-yellow-600';
      case '$$$': return 'text-orange-600';
      case '$$$$': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200 bg-gradient-card border-border">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg text-coffee-bean truncate leading-snug">{cafe.name}</CardTitle>
            <div className="flex items-center text-sm text-muted-foreground mt-1 min-w-0">
              <MapPin className="w-3 h-3 mr-1" />
              <span className="truncate">{cafe.address}</span>
            </div>
          </div>
          {isDatabaseCafe(cafe) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleFavoriteToggle}
              className="shrink-0 ml-2"
            >
              <Heart className={`w-4 h-4 ${isCurrentlyFavorited ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Cafe Image */}
        {((isDatabaseCafe(cafe) && cafe.image_url) || (!isDatabaseCafe(cafe) && cafe.image_url)) && (
          <div className="aspect-video rounded-lg overflow-hidden">
            <img 
              src={cafe.image_url} 
              alt={cafe.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to a local default cafe image if the image fails to load
                const target = e.target as HTMLImageElement;
                target.src = '/cafe-fallback.svg';
              }}
            />
          </div>
        )}

        {/* Distance Display */}
        {showDistance && cafe.distance !== undefined && (
          <div className="flex items-center justify-between p-3 bg-gradient-subtle rounded-lg">
            <div className="flex items-center">
              <Navigation className="w-4 h-4 mr-2 text-primary" />
              <span className="font-medium">{formatDistance(cafe.distance)} away</span>
            </div>
          </div>
        )}

        {/* Cafe Details */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          {isDatabaseCafe(cafe) ? (
            <>
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
                <span className={cafe.is_open ? 'text-green-600' : 'text-red-600'}>
                  {cafe.is_open ? 'Open' : 'Closed'}
                </span>
              </div>
              
              <div className="flex items-center">
                <DollarSign className={`w-4 h-4 mr-1 ${getPriceColor(cafe.price_range)}`} />
                <span className={`font-medium ${getPriceColor(cafe.price_range)}`}>
                  {cafe.price_range}
                </span>
              </div>

              {cafe.crowd_level && (
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-2 text-muted-foreground" />
                  <Badge className={getCrowdColor(cafe.crowd_level)} variant="secondary">
                    {cafe.crowd_level}
                  </Badge>
                </div>
              )}

              {cafe.wifi_speed && (
                <div className="flex items-center">
                  <Wifi className="w-4 h-4 mr-2 text-muted-foreground" />
                  <span className="text-muted-foreground">{cafe.wifi_speed}</span>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center">
                <Badge variant="outline" className="text-xs">
                  {cafe.type}
                </Badge>
              </div>
              
              {cafe.rating && (
                <div className="flex items-center">
                  <span className="text-yellow-500">★</span>
                  <span className="ml-1 font-medium">{cafe.rating.toFixed(1)}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Atmosphere Tags */}
        {isDatabaseCafe(cafe) && cafe.atmosphere && cafe.atmosphere.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {cafe.atmosphere.slice(0, 3).map((mood, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {mood}
              </Badge>
            ))}
            {cafe.atmosphere.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{cafe.atmosphere.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {isDatabaseCafe(cafe) ? (
            <>
              <Button 
                onClick={handleViewDetails}
                className="flex-1 bg-coffee-bean text-cream hover:bg-espresso-dark"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </Button>
              
              <Button 
                onClick={handleOpenInMaps}
                variant="outline"
                className="flex-1 border-border hover:bg-muted"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                See on Map
              </Button>
            </>
          ) : (
            <Button 
              onClick={handleOpenInMaps}
              className="w-full bg-coffee-bean text-cream hover:bg-espresso-dark"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open in Maps
            </Button>
          )}
        </div>

        {/* Description */}
        {cafe.description && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {cafe.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}