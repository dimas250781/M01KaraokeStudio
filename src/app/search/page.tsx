"use client";

import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Search } from 'lucide-react';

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

export default function SearchYouTubePage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<YouTubeVideo[]>([]);
  const [selected, setSelected] = useState<YouTubeVideo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function doSearch(e?: React.FormEvent) {
    e?.preventDefault();
    if (!q.trim()) return;
    
    setLoading(true);
    setError(null);
    setSelected(null);
    setResults([]);

    try {
      const resp = await axios.get('/api/search-youtube', { params: { q } });
      const items: YouTubeVideo[] = resp.data.items || [];
      setResults(items);
      if (items.length > 0) {
        setSelected(items[0]);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch search results. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  }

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
        return null;
    }

    return results.map(r => (
      <Card key={r.id} className="p-2 flex gap-3 items-center hover:bg-accent transition-colors">
        <Image src={r.thumbnail} alt={r.title} width={96} height={64} className="w-24 h-16 object-cover rounded" />
        <div className="flex-1 overflow-hidden">
          <div className="font-semibold truncate">{r.title}</div>
          <div className="text-sm text-muted-foreground truncate">{r.channelTitle}</div>
        </div>
        <Button onClick={() => setSelected(r)} size="sm">Play</Button>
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
          {selected ? (
            <Card>
              <CardContent className="p-4">
                <div className="aspect-video mb-4 bg-black rounded-md overflow-hidden">
                    <iframe
                      title={selected.title}
                      src={selected.embedUrl}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                </div>
                <h2 className="text-xl font-bold">{selected.title}</h2>
                <p className="text-muted-foreground">{selected.channelTitle}</p>
              </CardContent>
            </Card>
          ) : (
            !loading && (
              <Card className="md:col-span-2 flex items-center justify-center aspect-video border-dashed">
                <div className="text-center text-muted-foreground">
                  <p>Search and select a song to play.</p>
                </div>
              </Card>
            )
          )}
          {loading && (
            <div className="md:col-span-2">
              <Skeleton className="w-full aspect-video mb-4"/>
              <Skeleton className="h-6 w-3/4 mb-2"/>
              <Skeleton className="h-4 w-1/2"/>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-xl font-semibold">Results</h3>
          <div className="space-y-2 h-[60vh] overflow-y-auto pr-2">
            {renderResults()}
          </div>
        </div>
      </div>
    </div>
  );
}
