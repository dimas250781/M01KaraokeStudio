"use client";

import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Search, Plus, Play, Music, X } from 'lucide-react';
import TVModePlayer from '@/components/tv-mode-player';

interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  description: string;
  thumbnail: string;
  embedUrl: string;
  duration: string | null;
  viewCount: string | null;
}

const dummyResults: YouTubeVideo[] = [
    { 
        id: "q0aZ1R6rJ0g",
        title: "Dewa 19 - Kangen (Karaoke)", 
        channelTitle: "Karaoke Official",
        description: "",
        thumbnail: "https://i.ytimg.com/vi/q0aZ1R6rJ0g/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/q0aZ1R6rJ0g?autoplay=1&rel=0&showinfo=0&iv_load_policy=3&enablejsapi=1",
        duration: null,
        viewCount: null,
    },
    { 
        id: "l9ZqXlHLyao",
        title: "Noah - Separuh Aku (Karaoke)", 
        channelTitle: "Karaoke Hits",
        description: "",
        thumbnail: "https://i.ytimg.com/vi/l9ZqXlHLyao/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/l9ZqXlHLyao?autoplay=1&rel=0&showinfo=0&iv_load_policy=3&enablejsapi=1",
        duration: null,
        viewCount: null,
    },
    { 
        id: "X2m7p1uHdEk",
        title: "Sheila On 7 - Dan (Karaoke)", 
        channelTitle: "Sing King",
        description: "",
        thumbnail: "https://i.ytimg.com/vi/X2m7p1uHdEk/hqdefault.jpg",
        embedUrl: "https://www.youtube.com/embed/X2m7p1uHdEk?autoplay=1&rel=0&showinfo=0&iv_load_policy=3&enablejsapi=1",
        duration: null,
        viewCount: null,
    },
];

export default function KaraokeHomePage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<YouTubeVideo[]>(dummyResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<YouTubeVideo[]>([]);
  const [initialIndex, setInitialIndex] = useState(0);
  const [showPlayer, setShowPlayer] = useState(false);

  async function doSearch(e?: React.FormEvent) {
    e?.preventDefault();
    if (!q.trim()) return;
    
    setLoading(true);
    setError(null);
    setResults([]);
    // Don't hide the player on new search
    // setShowPlayer(false);

    try {
      const resp = await axios.get('/api/search-youtube', { params: { q } });
      const items: YouTubeVideo[] = resp.data.items || [];
      setResults(items);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch search results. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  }

  const addToPlaylist = (video: YouTubeVideo) => {
    setPlaylist((prev) => [...prev, video]);
  };
  
  const removeFromPlaylist = (index: number) => {
    setPlaylist((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePlayFromPlaylist = (index: number) => {
    setInitialIndex(index);
    setShowPlayer(true);
  };

  const renderResults = () => {
    if (loading) {
      return Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="flex gap-3 items-center p-2">
          <Skeleton className="w-24 h-16 rounded" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-3 w-3/6" />
          </div>
        </Card>
      ));
    }

    if(results.length === 0 && !loading) {
        return (
            <div className="text-center text-muted-foreground pt-8">
                <p>No songs found. Try another keyword.</p>
            </div>
        );
    }

    return results.map((r) => (
      <Card key={r.id} className="p-2 flex gap-3 items-center hover:bg-accent transition-colors">
        <Image src={r.thumbnail} alt={r.title} width={96} height={64} className="w-24 h-16 object-cover rounded" />
        <div className="flex-1 overflow-hidden">
          <div className="font-semibold truncate">{r.title}</div>
          <div className="text-sm text-muted-foreground truncate">{r.channelTitle}</div>
        </div>
        <Button onClick={() => addToPlaylist(r)} size="sm" variant="outline">
            <Plus className="mr-2 h-4 w-4" /> Queue
        </Button>
      </Card>
    ));
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Search Karaoke Songs</h1>
        <p className="text-muted-foreground">Find any song on YouTube and start singing.</p>
      </header>
      
      <form onSubmit={doSearch} className="mb-6 flex items-center gap-2">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search by title, artist, or lyrics..."
            className="w-full pl-10 h-12 text-base"
          />
        </div>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </form>

      {error && (
        <Card className="bg-destructive/20 border-destructive text-destructive-foreground p-4 mb-6">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          {showPlayer ? (
            <TVModePlayer videos={playlist} initialIndex={initialIndex} />
          ) : (
              <Card className="md:col-span-2 flex items-center justify-center aspect-video border-dashed">
                <div className="text-center text-muted-foreground">
                  <Music className="mx-auto h-12 w-12 mb-4" />
                  <h3 className="text-lg font-semibold">Your Karaoke Player</h3>
                  <p>Search for songs and add them to the queue to start singing.</p>
                </div>
              </Card>
          )}
        </div>

        <div className="space-y-3">
            <div className="space-y-2 h-[30vh] overflow-y-auto pr-2">
                <h3 className="text-xl font-semibold">Queue</h3>
                {playlist.length === 0 ? (
                    <div className="text-center text-muted-foreground pt-4">Your queue is empty.</div>
                ) : (
                    playlist.map((r, index) => (
                        <Card key={`${r.id}-${index}`} className="p-2 flex gap-3 items-center hover:bg-accent/50 transition-colors group">
                            <span className="text-muted-foreground font-bold">{index + 1}</span>
                            <Image src={r.thumbnail} alt={r.title} width={64} height={42} className="w-16 h-11 object-cover rounded" />
                            <div className="flex-1 overflow-hidden">
                                <div className="font-semibold truncate text-sm">{r.title}</div>
                            </div>
                            <Button onClick={() => handlePlayFromPlaylist(index)} size="icon" variant="ghost" className="h-8 w-8">
                                <Play className="h-4 w-4" />
                            </Button>
                            <Button onClick={() => removeFromPlaylist(index)} size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                                <X className="h-4 w-4" />
                            </Button>
                        </Card>
                    ))
                )}
            </div>
            <div className="space-y-2 h-[calc(60vh-4rem)] overflow-y-auto pr-2 border-t pt-4">
                <h3 className="text-xl font-semibold">Search Results</h3>
                {renderResults()}
            </div>
        </div>
      </div>
    </div>
  );

    
