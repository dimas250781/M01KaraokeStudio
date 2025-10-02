"use client";

import { useState, useMemo } from 'react';
import { songs } from '@/lib/songs';
import { SongCard } from '@/components/song-card';
import { Input } from '@/components/ui/input';
import { Search, Music } from 'lucide-react';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSongs = useMemo(() => {
    if (!searchTerm.trim()) {
      return [];
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    return songs.filter(
      (song) =>
        song.title.toLowerCase().includes(lowercasedTerm) ||
        song.artist.toLowerCase().includes(lowercasedTerm) ||
        song.genre.toLowerCase().includes(lowercasedTerm)
    );
  }, [searchTerm]);

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Search</h1>
        <div className="relative mt-4">
          <Input
            type="text"
            placeholder="Search by title, artist, or genre..."
            className="pl-10 h-12 text-lg bg-card"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </div>
      </header>

      {searchTerm.trim() && filteredSongs.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {filteredSongs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      )}

      {searchTerm.trim() && filteredSongs.length === 0 && (
        <div className="text-center py-16">
          <p className="text-muted-foreground">No results found for "{searchTerm}".</p>
        </div>
      )}

      {!searchTerm.trim() && (
        <div className="text-center py-16 flex flex-col items-center">
            <Music className="w-16 h-16 text-muted-foreground/50 mb-4"/>
          <p className="text-muted-foreground">Start typing to find your favorite song.</p>
        </div>
      )}
    </div>
  );
}
