"use client";

import { useFavorites } from '@/hooks/use-favorites';
import { songs } from '@/lib/songs';
import { SongCard } from '@/components/song-card';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function FavoritesPage() {
  const { favorites, isLoaded } = useFavorites();
  const favoriteSongs = songs.filter(song => favorites.includes(song.id));

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Favorites</h1>
      </header>
      
      {!isLoaded && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4 mt-2" />
              <Skeleton className="h-3 w-1/2 mt-1" />
            </div>
          ))}
        </div>
      )}

      {isLoaded && favoriteSongs.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {favoriteSongs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      )}

      {isLoaded && favoriteSongs.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center py-16 border-2 border-dashed border-border rounded-lg">
          <Heart className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Favorites Yet</h2>
          <p className="text-muted-foreground mb-4 max-w-sm">
            Click the heart icon on any song to add it to your favorites.
          </p>
          <Button asChild>
            <Link href="/">Browse Songs</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
