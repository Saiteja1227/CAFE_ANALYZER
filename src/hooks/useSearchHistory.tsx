import { useAuth } from './useMongoAuth';

export const useSearchHistory = () => {
  const { user } = useAuth();

  const addToSearchHistory = async (query: string, location: string, filters: any) => {
    if (!user) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`${import.meta.env.VITE_API_URL}/api/users/search-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query,
          location,
          filters: {
            atmosphere: filters.moods?.join(', '),
            priceRange: filters.budget,
            amenities: filters.amenities || []
          }
        })
      });
    } catch (error) {
      console.error('Failed to add search to history:', error);
    }
  };

  return { addToSearchHistory };
};