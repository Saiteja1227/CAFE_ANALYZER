import { LocationSelector } from './LocationSelector';

type AutoLocationDetectorProps = {
  onLocationSelected: (lat: number, lon: number, address?: string) => void;
  onLocationError: (error: string) => void;
  currentLocation?: { latitude: number; longitude: number } | null;
  loading?: boolean;
};

export function AutoLocationDetector(props: AutoLocationDetectorProps) {
  return <LocationSelector {...props} />;
}
