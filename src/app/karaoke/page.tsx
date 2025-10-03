"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search, Plus, X, ListMusic, Music, Mic, Tv } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import MiniPlayer from "@/components/mini-player";
import { openFullscreenOnTV } from "@/lib/open-tv";

interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
}

interface YouTubeSearchResult {
    id: { videoId: string };
    snippet: {
        title: string;
        thumbnails: { medium: { url: string } };
    }
}

export default function KaraokePage() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<YouTubeSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<YouTubeVideo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);
  const tvWindowRef = useRef<Window | null>(null);

  async function doSearch(e?: React.FormEvent) {
    e?.preventDefault();
    if (!q.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const resp = await fetch(`/api/search-youtube?q=${encodeURIComponent(q)}`);
      if (!resp.ok) {
        throw new Error('Search request failed');
      }
      const data = await resp.json();
      setResults(data.items || []);
    } catch (err) {
      console.error(err);
      setError('Gagal mencari lagu. Periksa kunci API Anda dan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  const addToPlaylist = (video: YouTubeSearchResult) => {
    setPlaylist((prev) => [
      ...prev,
      {
        title: video.snippet.title,
        id: video.id.videoId,
        thumbnail: video.snippet.thumbnails?.medium?.url,
      },
    ]);
  };

  const removeFromPlaylist = (index: number) => {
    setPlaylist((prev) => prev.filter((_, i) => i !== index));
  };
  
  const playOnTV = () => {
    if (playlist.length > 0) {
      const firstVideoId = playlist[0].id;
      setCurrentIndex(0);
      setIsPlaying(true);
      setCurrentVideoId(firstVideoId);
      
      if (tvWindowRef.current && !tvWindowRef.current.closed) {
          tvWindowRef.current.location.href = `/karaoke-screen?videoId=${firstVideoId}`;
          tvWindowRef.current.focus();
      } else {
          tvWindowRef.current = openFullscreenOnTV(firstVideoId);
      }
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Check for message from YouTube player
      if (event.origin === 'https://www.youtube.com' && event.data) {
        try {
            const data = JSON.parse(event.data);
            // State 0 means video has ended
            if (data.event === "onStateChange" && data.info === 0) {
              const nextIndex = currentIndex + 1;
              if (nextIndex < playlist.length) {
                  setCurrentIndex(nextIndex);
                  const nextVideoId = playlist[nextIndex].id;
                  setCurrentVideoId(nextVideoId);
                   if (tvWindowRef.current && !tvWindowRef.current.closed) {
                       tvWindowRef.current.location.href = `/karaoke-screen?videoId=${nextVideoId}`;
                   } else {
                       setIsPlaying(false);
                       setCurrentVideoId(null);
                   }
              } else {
                setIsPlaying(false); // All songs finished
                setCurrentVideoId(null);
                tvWindowRef.current?.close();
              }
            }
        } catch(e) {
            // ignore non-json messages
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [currentIndex, playlist]);

  const renderResults = () => {
    if (loading) {
      return Array.from({ length: 9 }).map((_, i) => (
        <div key={i}>
          <Skeleton className="w-full aspect-video rounded-lg" />
          <Skeleton className="h-4 w-5/6 mt-2" />
        </div>
      ));
    }

    if (error) {
        return <p className="text-destructive col-span-full text-center">{error}</p>
    }

    if(results.length === 0 && !loading) {
        return (
            <div className="text-center text-muted-foreground pt-8 col-span-full">
                <p>Cari lagu untuk memulai. Hasil akan muncul di sini.</p>
            </div>
        );
    }

    return results.map((r) => (
      <Card key={r.id.videoId} className="p-3 bg-gray-800 rounded-xl flex flex-col justify-between hover:bg-gray-700 transition-colors group">
        <div className="flex-grow">
            <div className="relative aspect-video w-full overflow-hidden rounded-md mb-2">
                <Image src={r.snippet.thumbnails.medium.url} alt={r.snippet.title} fill className="object-cover transition-transform group-hover:scale-105" />
            </div>
            <p className="font-semibold truncate text-sm leading-tight">{r.snippet.title}</p>
        </div>
        <Button onClick={() => addToPlaylist(r)} size="sm" className="bg-green-600 hover:bg-green-500 w-full mt-3">
            <Plus className="mr-2 h-4 w-4" /> Tambah ke Playlist
        </Button>
      </Card>
    ));
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-2">
            <Mic className="h-8 w-8 text-primary" /> M01Karaoke Studio
        </h1>
        <p className="text-muted-foreground">Cari lagu, buat antrean, dan mulai bernyanyi.</p>
      </header>

      <form onSubmit={doSearch} className="mb-6 flex items-center gap-2 max-w-lg mx-auto">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Cari judul lagu atau nama penyanyi..."
            className="w-full pl-10 h-12 text-base"
          />
        </div>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? 'Mencari...' : 'Cari'}
        </Button>
      </form>
      
      <div className="grid lg:grid-cols-3 gap-8 mt-10">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><Music className="h-5 w-5"/> Hasil Pencarian</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-[60vh] overflow-y-auto pr-2 rounded-lg">
            {renderResults()}
          </div>
        </div>
        <div>
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2"><ListMusic className="h-5 w-5"/> Playlist Kamu</h2>
            {playlist.length === 0 ? (
                <div className="h-[60vh] flex items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-lg">
                    <p>Playlist kamu kosong.</p>
                </div>
            ) : (
                <div className="space-y-2 h-[60vh] overflow-y-auto pr-2">
                    {playlist.map((r, index) => (
                        <Card key={`${r.id}-${index}`} className={`p-2 flex gap-3 items-center group transition-colors ${index === currentIndex && isPlaying ? 'bg-primary/20 border-primary' : 'bg-gray-800'}`}>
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
          onClick={playOnTV}
          disabled={playlist.length === 0}
          size="lg"
          className="text-xl px-10 py-6 h-auto bg-green-600 hover:bg-green-500 disabled:opacity-40 shadow-lg shadow-green-500/20"
        >
          <Tv className="mr-3 h-6 w-6" /> Play on TV
        </Button>
      </div>
      
      {isPlaying && currentVideoId && (
        <MiniPlayer videoId={currentVideoId} />
      )}
    </div>
  );
}
