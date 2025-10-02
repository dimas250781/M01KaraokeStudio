"use client";

import { useState, useEffect, useCallback } from 'react';

const FAVORITES_KEY = 'm01karaoke_favorites';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(FAVORITES_KEY);
      if (item) {
        setFavorites(JSON.parse(item));
      }
    } catch (error) {
      console.error("Failed to load favorites from localStorage", error);
      setFavorites([]);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const saveFavorites = (newFavorites: string[]) => {
    try {
      setFavorites(newFavorites);
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error("Failed to save favorites to localStorage", error);
    }
  };

  const toggleFavorite = useCallback((songId: string) => {
    setFavorites(prevFavorites => {
      const newFavorites = prevFavorites.includes(songId)
        ? prevFavorites.filter(id => id !== songId)
        : [...prevFavorites, songId];
      
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      } catch (error) {
        console.error("Failed to save favorites to localStorage", error);
      }
      
      return newFavorites;
    });
  }, []);

  const isFavorite = useCallback((songId: string) => {
    return favorites.includes(songId);
  }, [favorites]);

  return { favorites, toggleFavorite, isFavorite, isLoaded };
};
