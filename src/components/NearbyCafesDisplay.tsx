import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Navigation, RefreshCw, ExternalLink, Eye } from 'lucide-react';

type Cafe = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
  rating?: number;
  type?: string;
  image_url?: string;
  description?: string;
};

export function NearbyCafesDisplay({
  cafes,
  loading,
  error,
  userLocation,
  locationName,
  onRefresh,
}: {
  cafes: Cafe[];
  loading: boolean;
  error: string | null;
  userLocation?: { latitude: number; longitude: number } | null;
  locationName?: string;
  onRefresh?: () => void;
}) {
  const [selected, setSelected] = useState<Cafe | null>(null);
  if (loading) {
    return (
      <div className="text-center text-muted-foreground py-12">Searching nearby cafes...</div>
    );
  }

  if (error) {
    return (
      <Alert className="mb-6">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="text-sm text-muted-foreground">
          Showing {cafes.length} cafes near {locationName || 'selected location'}
        </div>
        {onRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh}>
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cafes.map((cafe) => {
          const openInMaps = () => {
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${cafe.name} ${cafe.latitude},${cafe.longitude}`
            )}`;
            window.open(url, '_blank');
          };

          return (
            <Card key={cafe.id} className="bg-gradient-card border-border">
              <CardContent className="pt-6">
                <div className="font-semibold text-coffee-bean mb-1 truncate" title={cafe.name}>{cafe.name}</div>
                <div className="text-sm text-muted-foreground mb-3 line-clamp-2" title={cafe.address}>{cafe.address}</div>
                {cafe.distance !== undefined && (
                  <div className="flex items-center text-sm mb-3">
                    <Navigation className="w-4 h-4 mr-2" />
                    {cafe.distance < 1 ? `${Math.round(cafe.distance * 1000)}m` : `${cafe.distance.toFixed(1)}km`} away
                  </div>
                )}
                <div className="flex gap-2">
                  <Button onClick={() => setSelected(cafe)} className="flex-1 bg-coffee-bean text-cream hover:bg-espresso-dark">
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                  <Button onClick={openInMaps} variant="outline" className="flex-1 border-border hover:bg-muted">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open in Maps
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Simple modal for nearby cafe details */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className="max-w-md w-full bg-card rounded-lg border border-border shadow-lg" onClick={(e) => e.stopPropagation()}>
            <Card className="bg-gradient-card border-0">
              <CardContent className="p-6 space-y-3">
                <div className="text-xl font-semibold text-coffee-bean truncate" title={selected.name}>{selected.name}</div>
                <div className="text-sm text-muted-foreground truncate" title={selected.address}>{selected.address}</div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {selected.distance !== undefined && (
                    <div className="flex items-center">
                      <Navigation className="w-4 h-4 mr-1" />
                      {selected.distance < 1 ? `${Math.round(selected.distance * 1000)}m` : `${selected.distance.toFixed(1)}km`} away
                    </div>
                  )}
                  {selected.type && (
                    <div className="px-2 py-0.5 rounded border border-border text-muted-foreground text-xs">
                      {selected.type}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button onClick={() => setSelected(null)} variant="outline" className="flex-1 border-border">Close</Button>
                  <Button onClick={() => {
                    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selected.name} ${selected.latitude},${selected.longitude}`)}`;
                    window.open(url, '_blank');
                  }} className="flex-1 bg-coffee-bean text-cream hover:bg-espresso-dark">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open in Maps
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
