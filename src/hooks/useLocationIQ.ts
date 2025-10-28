 import { useCallback, useState } from 'react';

 type LocationIQPlace = {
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

 // Haversine distance in km
 function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
   const R = 6371;
   const dLat = (lat2 - lat1) * Math.PI / 180;
   const dLon = (lon2 - lon1) * Math.PI / 180;
   const a =
     Math.sin(dLat / 2) * Math.sin(dLat / 2) +
     Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
     Math.sin(dLon / 2) * Math.sin(dLon / 2);
   const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
   return R * c;
 }

 export function useLocationIQ() {
   const [places, setPlaces] = useState<LocationIQPlace[]>([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);

   const API_KEY = (import.meta as any).env?.VITE_LOCATIONIQ_API_KEY as string | undefined;
   const BASE = 'https://us1.locationiq.com/v1';

  const forwardGeocode = useCallback(async (query: string) => {
    if (!API_KEY) throw new Error('LocationIQ API key missing');
    // Prefer autocomplete for better exact match behavior
    const url = `${BASE}/autocomplete?key=${encodeURIComponent(API_KEY)}&q=${encodeURIComponent(query)}&limit=8&tag=place,address,city`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Forward geocoding failed');
    const data = await res.json();
    const items: any[] = Array.isArray(data) ? data : [];
    // Normalize and sort by importance if present
    const normalized = items
      .map((p: any) => ({
        lat: parseFloat(p.lat),
        lon: parseFloat(p.lon),
        display_name: p.display_name || p.address?.name || p.address?.city || p.address?.town || p.address?.village || query,
        importance: p.importance ?? 0,
      }))
      .sort((a, b) => (b.importance ?? 0) - (a.importance ?? 0));
    return normalized as any[];
  }, [API_KEY]);

  const reverseGeocode = useCallback(async (lat: number, lon: number) => {
    if (!API_KEY) throw new Error('LocationIQ API key missing');
    const url = `${BASE}/reverse?key=${encodeURIComponent(API_KEY)}&lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Reverse geocoding failed');
    const data = await res.json();
    return data as any;
  }, [API_KEY]);

   const searchNearbyCafes = useCallback(async (lat: number, lon: number, radiusMeters: number = 3000) => {
     if (!API_KEY) {
       setError('LocationIQ API key missing');
       return;
     }
     setLoading(true);
     setError(null);
     try {
       // Primary: Nearby endpoint
       const nearbyUrl = `${BASE}/nearby?key=${encodeURIComponent(API_KEY)}&lat=${lat}&lon=${lon}&tag=cafe,coffee&radius=${Math.min(Math.max(radiusMeters, 500), 10000)}&format=json`;
       let res = await fetch(nearbyUrl);
       let data: any = [];
       if (res.ok) {
         data = await res.json();
       }

       let items: any[] = Array.isArray(data) ? data : [];

       // Fallback: use search with bounding box if nearby fails or empty
       if (!res.ok || items.length === 0) {
         const rKm = Math.min(Math.max(radiusMeters / 1000, 0.5), 10);
         const dLat = rKm / 111; // ~ km per degree lat
         const dLon = rKm / (111 * Math.cos(lat * Math.PI / 180));
         const minLat = lat - dLat;
         const maxLat = lat + dLat;
         const minLon = lon - dLon;
         const maxLon = lon + dLon;
         const viewbox = `${minLon},${maxLat},${maxLon},${minLat}`; // lon1,lat1,lon2,lat2
         const searchUrl = `${BASE}/search?key=${encodeURIComponent(API_KEY)}&q=${encodeURIComponent('cafe')}&format=json&bounded=1&viewbox=${viewbox}&limit=30`;
         res = await fetch(searchUrl);
         if (!res.ok) throw new Error('Nearby and search fallback failed');
         data = await res.json();
         items = Array.isArray(data) ? data : [];
       }

       const mapped: LocationIQPlace[] = items.map((p: any, idx: number) => {
         const latitude = parseFloat(p.lat);
         const longitude = parseFloat(p.lon);
         const dist = distanceKm(lat, lon, latitude, longitude);
         return {
           id: p.osm_id ? String(p.osm_id) : p.place_id ? String(p.place_id) : String(idx),
           name: p.name || p.display_name || p.address?.coffee || 'Cafe',
           address: p.display_name || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
           latitude,
           longitude,
           distance: dist,
           type: p.type || p.class || 'cafe',
         };
       }).sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

       setPlaces(mapped);
     } catch (e: any) {
       setError(e?.message || 'Failed to search nearby cafes');
       setPlaces([]);
     } finally {
       setLoading(false);
     }
   }, [API_KEY]);

   return {
     places,
     loading,
     error,
     forwardGeocode,
     reverseGeocode,
     searchNearbyCafes,
   };
 }
