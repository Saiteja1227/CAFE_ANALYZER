import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MapPin, Navigation, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

export function LocationDebugger() {
  const [status, setStatus] = useState<string>('Ready to test');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [permissionState, setPermissionState] = useState<string>('unknown');

  useEffect(() => {
    // Check geolocation support
    if (!navigator.geolocation) {
      setStatus('❌ Geolocation not supported');
      return;
    }

    setStatus('✅ Geolocation supported');

    // Check permission state
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setPermissionState(result.state);
        setStatus(`✅ Geolocation supported, Permission: ${result.state}`);
      }).catch(() => {
        setPermissionState('unknown');
      });
    }
  }, []);

  const testLocation = async () => {
    setLoading(true);
    setError(null);
    setStatus('🔍 Requesting location...');

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000,
          }
        );
      });

      setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      });
      setStatus('✅ Location detected successfully!');
    } catch (err: any) {
      let errorMessage = 'Unknown error';
      
      if (err.code === 1) {
        errorMessage = 'Permission denied - Please allow location access';
      } else if (err.code === 2) {
        errorMessage = 'Position unavailable - GPS/network issue';
      } else if (err.code === 3) {
        errorMessage = 'Timeout - Location request took too long';
      } else {
        errorMessage = err.message || 'Location detection failed';
      }

      setError(errorMessage);
      setStatus(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const testLocationIQ = async () => {
    if (!location) {
      setError('Need location first');
      return;
    }

    setLoading(true);
    setStatus('🔍 Testing LocationIQ API...');

    try {
      const apiKey = import.meta.env.VITE_LOCATIONIQ_API_KEY;
      if (!apiKey) {
        throw new Error('LocationIQ API key missing');
      }

      const response = await fetch(
        `https://us1.locationiq.com/v1/reverse?key=${apiKey}&lat=${location.lat}&lon=${location.lng}&format=json`
      );

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      setStatus(`✅ LocationIQ working! Address: ${data.display_name}`);
    } catch (err: any) {
      setError(`LocationIQ Error: ${err.message}`);
      setStatus(`❌ LocationIQ failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Location Debug Tool
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm font-medium">Status:</div>
          <div className="text-sm bg-gray-100 p-2 rounded">{status}</div>
        </div>

        {permissionState !== 'unknown' && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Permission State:</div>
            <div className={`text-sm p-2 rounded ${
              permissionState === 'granted' ? 'bg-green-100 text-green-800' :
              permissionState === 'denied' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {permissionState}
            </div>
          </div>
        )}

        {location && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Location:</div>
            <div className="text-sm bg-green-100 p-2 rounded">
              Lat: {location.lat.toFixed(6)}<br/>
              Lng: {location.lng.toFixed(6)}
            </div>
          </div>
        )}

        {error && (
          <Alert className="bg-red-50 border-red-200">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Button 
            onClick={testLocation}
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 mr-2" />
                Test Location Detection
              </>
            )}
          </Button>

          {location && (
            <Button 
              onClick={testLocationIQ}
              disabled={loading}
              variant="outline"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing API...
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 mr-2" />
                  Test LocationIQ API
                </>
              )}
            </Button>
          )}
        </div>

        <div className="text-xs text-gray-600 space-y-1">
          <div>• Make sure you're using HTTPS or localhost</div>
          <div>• Check browser location permissions</div>
          <div>• LocationIQ API key: {import.meta.env.VITE_LOCATIONIQ_API_KEY ? '✅ Present' : '❌ Missing'}</div>
        </div>
      </CardContent>
    </Card>
  );
}