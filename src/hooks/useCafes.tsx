import { useState, useEffect, useCallback, useRef } from 'react';

type Cafe = {
  _id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  rating: number;
  review_count: number;
  price_range: string;
  is_open: boolean;
  image_url: string;
  atmosphere: string[];
  amenities: string[];
  specialties: string[];
  wifi_speed: string;
  crowd_level: string;
  phone: string;
  website: string;
  opening_hours: any;
  distance?: number;
};

interface CafeFilters {
  searchQuery?: string;
  location?: string;
  selectedMoods?: string[];
  selectedBudget?: string;
  maxDistance?: number;
  userLatitude?: number;
  userLongitude?: number;
}

export function useCafes(filters: CafeFilters = {}) {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCafes = async () => {
    try {
      setLoading(true);
      setError(null);

      // Build query parameters
      const queryParams = new URLSearchParams();
      
      if (filters.searchQuery) {
        queryParams.append('search', filters.searchQuery);
      }
      
      if (filters.location) {
        queryParams.append('location', filters.location);
      }
      
      if (filters.selectedMoods && filters.selectedMoods.length > 0) {
        queryParams.append('atmosphere', filters.selectedMoods.join(','));
      }
      
      if (filters.selectedBudget) {
        const budgetMap = {
          'low': '$',
          'medium': '$$',
          'high': '$$$',
          'premium': '$$$$'
        };
        queryParams.append('priceRange', budgetMap[filters.selectedBudget as keyof typeof budgetMap]);
      }
      
      if (filters.userLatitude && filters.userLongitude) {
        queryParams.append('latitude', filters.userLatitude.toString());
        queryParams.append('longitude', filters.userLongitude.toString());
      }
      
      if (filters.maxDistance) {
        queryParams.append('maxDistance', filters.maxDistance.toString());
      }

      // Fetch from MongoDB backend
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/cafes?${queryParams.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch cafes: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // If user location is provided, calculate distances and sort
      if (filters.userLatitude && filters.userLongitude && data) {
        const cafesWithDistance = data.map((cafe: Cafe) => ({
          ...cafe,
          distance: calculateDistance(
            filters.userLatitude!,
            filters.userLongitude!,
            Number(cafe.latitude),
            Number(cafe.longitude)
          )
        })).sort((a: any, b: any) => a.distance - b.distance);

        // Filter by max distance if specified
        if (filters.maxDistance) {
          setCafes(cafesWithDistance.filter((cafe: any) => cafe.distance <= filters.maxDistance!));
        } else {
          setCafes(cafesWithDistance);
        }
      } else {
        setCafes(data || []);
      }
    } catch (err) {
      console.error('Error fetching cafes:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch cafes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCafes();
  }, [
    filters.searchQuery,
    filters.location,
    filters.selectedMoods?.join(','),
    filters.selectedBudget,
    filters.maxDistance,
    filters.userLatitude,
    filters.userLongitude,
  ]);

  return { cafes, loading, error, refetch: fetchCafes };
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function useUserLocation() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isWatching, setIsWatching] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      const errorMsg = 'Geolocation is not supported by this browser';
      setError(errorMsg);
      return Promise.reject(new Error(errorMsg));
    }

    // Check if we're on a secure context
    const isSecure = window.location.protocol === 'https:' || 
                     window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1';
    
    if (!isSecure) {
      const errorMsg = 'Location detection requires HTTPS or localhost';
      setError(errorMsg);
      return Promise.reject(new Error(errorMsg));
    }

    setLoading(true);
    setError(null);
    console.log('Starting location detection...');

    return new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
      // First attempt with high accuracy
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setLocation(newLocation);
          setLoading(false);
          console.log('Location detected successfully:', newLocation);
          resolve(newLocation);
        },
        (error) => {
          console.log('High accuracy location failed, trying fallback:', error.code, error.message);
          
          // Fallback attempt with lower accuracy
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const newLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              };
              setLocation(newLocation);
              setLoading(false);
              console.log('Location detected (fallback):', newLocation);
              resolve(newLocation);
            },
            (fallbackError) => {
              let errorMessage = 'Unable to detect your location';
              
              switch (fallbackError.code) {
                case fallbackError.PERMISSION_DENIED:
                  errorMessage = 'Location access denied. Please enable location permissions in your browser.';
                  break;
                case fallbackError.POSITION_UNAVAILABLE:
                  errorMessage = 'Location service unavailable. Please check your device settings.';
                  break;
                case fallbackError.TIMEOUT:
                  errorMessage = 'Location detection timed out. Please try again.';
                  break;
              }
              
              console.error('Location error:', errorMessage, fallbackError);
              setError(errorMessage);
              setLoading(false);
              reject(new Error(errorMessage));
            },
            {
              enableHighAccuracy: false,
              timeout: 15000,
              maximumAge: 300000, // Accept older location data
            }
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 60000,
        }
      );
    });
  }, []);

  const setManualLocation = useCallback((latitude: number, longitude: number) => {
    const newLocation = { latitude, longitude };
    setLocation(newLocation);
    setError(null);
    console.log('Manual location set:', newLocation);
  }, []);

  const startWatchingLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    if (isWatching) return;

    setIsWatching(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setLocation(newLocation);
        setError(null);
        setLoading(false);
        console.log('Location updated:', newLocation);
      },
      (error) => {
        let errorMessage = 'Failed to track your location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        
        console.error('Location tracking error:', errorMessage, error);
        setError(errorMessage);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }, [isWatching]);

  const stopWatchingLocation = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setIsWatching(false);
      console.log('Stopped watching location');
    }
  }, []);

  useEffect(() => {
    return () => {
      stopWatchingLocation();
    };
  }, [stopWatchingLocation]);

  return {
    location,
    error,
    loading,
    isWatching,
    getCurrentLocation,
    setManualLocation,
    startWatchingLocation,
    stopWatchingLocation,
  };
}