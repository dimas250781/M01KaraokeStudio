"use client";

import { useState, useMemo } from 'react';
import { songs } from '@/lib/songs';
import { SongCard } from '@/components/song-card';
import { Input } from '@/components/ui/input';
import { Search, Music, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);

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

  const selectedSong = useMemo(() => {
    return songs.find(song => song.id === selectedSongId);
  }, [selectedSongId]);

  const handleSongClick = (songId: string) => {
    setSelectedSongId(songId);
  };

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

      {selectedSong && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedSongId(null)}>
          <Card className="w-full max-w-3xl bg-card overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${selectedSong.youtubeId}?autoplay=1&rel=0`}
                title={selectedSong.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            </div>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold">{selectedSong.title}</h2>
                    <p className="text-muted-foreground">{selectedSong.artist}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedSongId(null)}>
                      <X className="h-6 w-6" />
                  </Button>
              </div>
              <Button asChild className="mt-4">
                <Link href={`/now-singing/${selectedSong.id}`}>Go to Karaoke Room</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {searchTerm.trim() && filteredSongs.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {filteredSongs.map((song) => (
            <div key={song.id} onClick={() => handleSongClick(song.id)} className="cursor-pointer">
              <SongCard song={song} />
            </div>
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
