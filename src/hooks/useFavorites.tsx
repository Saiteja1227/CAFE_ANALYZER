import { useState, useEffect } from 'react';
import { useAuth } from './useMongoAuth';

export const useFavorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users/favorites`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setFavorites(data.map((fav: any) => fav.cafeId));
      }
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    }
  };

  const toggleFavorite = async (cafeId: string, cafeName: string) => {
    if (!user) return;

    try {
      const token = localStorage.getItem('token');
      const isFavorited = favorites.includes(cafeId);
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          cafeId,
          cafeName,
          action: isFavorited ? 'remove' : 'add'
        })
      });

      if (response.ok) {
        if (isFavorited) {
          setFavorites(favorites.filter(id => id !== cafeId));
        } else {
          setFavorites([...favorites, cafeId]);
        }
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const isFavorited = (cafeId: string) => {
    return favorites.includes(cafeId);
  };

  return {
    favorites,
    toggleFavorite,
    isFavorited
  };
};