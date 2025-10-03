"use client";

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Search, Plus, Play, Music, X, ListMusic, Mic } from 'lucide-react';
import TVModePlayer from '@/components/tv-mode-player';
import { songs } from '@/lib/songs';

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

const dummyResults: YouTubeVideo[] = songs.map(s => ({
    id: s.youtubeId,
    title: `${s.title} - ${s.artist} (Karaoke)`,
    channelTitle: "Karaoke Channel",
    description: "",
    thumbnail: s.albumArtUrl,
    embedUrl: `https://www.youtube.com/embed/${s.youtubeId}?autoplay=1&rel=0&showinfo=0&iv_load_policy=3&enablejsapi=1`,
    duration: null,
    viewCount: null,
}));

export default function KaraokeHomePage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<YouTubeVideo[]>(dummyResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<YouTubeVideo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showPlayer, setShowPlayer] = useState(false);
  
  const playerRef = useRef<{ enterFullScreen: () => void }>(null);

  async function doSearch(e?: React.FormEvent) {
    e?.preventDefault();
    if (!q.trim()) return;
    
    setLoading(true);
    setError(null);
    setResults([]);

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
  
  const startPlaylist = () => {
    if (playlist.length > 0) {
      setCurrentIndex(0);
      setShowPlayer(true);
      // Give it a moment for the player to render before going fullscreen
      setTimeout(() => {
        playerRef.current?.enterFullScreen();
      }, 100);
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Check if the origin is YouTube
      if (event.origin !== 'https://www.youtube.com') return;

      try {
        const data = JSON.parse(event.data);
        // Video has ended
        if (data.event === "onStateChange" && data.info === 0) {
          if (currentIndex < playlist.length - 1) {
            setCurrentIndex((prev) => prev + 1);
          } else {
            setShowPlayer(false); // All songs finished, exit player
          }
        }
      } catch (error) {
        // Not a JSON message, ignore
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [currentIndex, playlist.length]);
  

  const renderResults = () => {
    if (loading) {
      return Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="flex gap-3 items-center p-2 bg-card/50">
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
      <Card key={r.id} className="p-3 bg-gray-800 rounded-xl flex justify-between items-center hover:bg-gray-700">
        <div className="flex items-center gap-3 overflow-hidden">
            <Image src={r.thumbnail} alt={r.title} width={64} height={42} className="w-16 h-11 object-cover rounded" />
            <span className="font-semibold truncate">{r.title}</span>
        </div>
        <Button onClick={() => addToPlaylist(r)} size="sm" className="bg-green-600 hover:bg-green-500">
            <Plus className="mr-2 h-4 w-4" /> Add
        </Button>
      </Card>
    ));
  }
  
  if (showPlayer) {
      return <TVModePlayer ref={playerRef} videos={playlist} initialIndex={currentIndex} onNext={() => setCurrentIndex(p => p + 1)} onPrev={() => setCurrentIndex(p => p - 1)} />
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-2">
            <Mic className="h-8 w-8 text-primary" /> M01Karaoke Studio Mode
        </h1>
        <p className="text-muted-foreground">Search, build your queue, and start singing.</p>
      </header>

      <form onSubmit={doSearch} className="mb-6 flex items-center gap-2 max-w-lg mx-auto">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search for any song..."
            className="w-full pl-10 h-12 text-base"
          />
        </div>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </form>
      
      {error && (
        <Card className="bg-destructive/20 border-destructive text-destructive-foreground p-4 mb-6 max-w-lg mx-auto">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-8 mt-10">
        <div>
          <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><Music className="h-5 w-5"/> Song List</h2>
          <div className="space-y-3 h-[60vh] overflow-y-auto pr-2 rounded-lg">
            {renderResults()}
          </div>
        </div>
        <div>
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><ListMusic className="h-5 w-5"/> Your Playlist</h2>
            {playlist.length === 0 ? (
                <div className="h-[60vh] flex items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-lg">
                    <p>Your playlist is empty.</p>
                </div>
            ) : (
                <div className="space-y-2 h-[60vh] overflow-y-auto pr-2">
                    {playlist.map((r, index) => (
                        <Card key={`${r.id}-${index}`} className={`p-2 flex gap-3 items-center group transition-colors ${index === currentIndex && showPlayer ? 'bg-primary/20 border-primary' : 'bg-gray-800'}`}>
                            <span className="text-muted-foreground font-bold w-6 text-center">{index + 1}</span>
                            <Image src={r.thumbnail} alt={r.title} width={64} height={42} className="w-16 h-11 object-cover rounded" />
                            <div className="flex-1 overflow-hidden">
                                <div className="font-semibold truncate text-sm">{r.title}</div>
                            </div>
                            <Button onClick={() => removeFromPlaylist(index)} size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                                <X className="h-4 w-4" />
                            </Button>
                        </Card>
                    ))}
                </div>
            )}
        </div>
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm border-t flex justify-center">
        <Button
          onClick={startPlaylist}
          disabled={playlist.length === 0}
          size="lg"
          className="text-xl px-10 py-6 h-auto bg-green-600 hover:bg-green-500 disabled:opacity-40 shadow-lg shadow-green-500/20"
        >
          <Play className="mr-3 h-6 w-6" /> Start Karaoke
        </Button>
      </div>

    </div>
  );
}
