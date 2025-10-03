"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search, Plus, X, ListMusic, Music, Mic, Play } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  embedUrl: string;
}

export default function KaraokePage() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playlist, setPlaylist] = useState<YouTubeVideo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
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

  const addToPlaylist = (video: any) => {
    setPlaylist((prev) => [
      ...prev,
      {
        title: video.title,
        id: video.id,
        thumbnail: video.thumbnail,
        embedUrl: video.embedUrl,
      },
    ]);
  };

  const removeFromPlaylist = (index: number) => {
    setPlaylist((prev) => prev.filter((_, i) => i !== index));
    if (index === currentIndex) {
      setIsPlaying(false);
    } else if (index < currentIndex) {
      setCurrentIndex(prev => prev - 1);
    }
  };
  
  const handlePlay = (song: YouTubeVideo, index: number) => {
    if (!song || !song.id) return;

    setCurrentIndex(index);
    setIsPlaying(true);

    const screenUrl = `/karaoke-screen?videoId=${song.id}&title=${encodeURIComponent(song.title)}`;
    
    if (tvWindowRef.current && !tvWindowRef.current.closed) {
      // If window is already open, just send a message to play the new song
      tvWindowRef.current.location.href = screenUrl;
      tvWindowRef.current.focus();
    } else {
      // Otherwise, open a new window
      const newWindow = window.open(screenUrl, "karaokeTV", "width=1920,height=1080,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no");
      tvWindowRef.current = newWindow;
      // Ask the new window to go fullscreen
      setTimeout(() => {
        newWindow?.postMessage({ type: "ENTER_FULLSCREEN" }, "*");
      }, 1000); // Wait a bit for the window to be ready
    }
  };


  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Ensure the message is from our TV window
      if (event.source !== tvWindowRef.current) {
        return;
      }
      
      // Message from karaoke screen that the song has ended
      if (event.data.type === 'NEXT_SONG') {
        const nextIndex = currentIndex + 1;
        if (nextIndex < playlist.length) {
          const nextSong = playlist[nextIndex];
          setCurrentIndex(nextIndex);
          // Send a message to the TV window to play the next song
          tvWindowRef.current?.postMessage({ type: 'PLAY_SONG', videoId: nextSong.id }, '*');
          // Also update the URL to keep the title in sync if the user refreshes
          tvWindowRef.current.location.href = `/karaoke-screen?videoId=${nextSong.id}&title=${encodeURIComponent(nextSong.title)}`;

        } else {
          // Playlist finished
          setIsPlaying(false);
          tvWindowRef.current?.close();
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
      <Card key={r.id} className="p-3 bg-card/80 rounded-xl flex flex-col justify-between hover:bg-card/90 transition-colors group">
        <div className="flex-grow">
            <div className="relative aspect-video w-full overflow-hidden rounded-md mb-2">
                <Image src={r.thumbnail || `https://i.ytimg.com/vi/${r.id}/mqdefault.jpg`} alt={r.title} fill className="object-cover transition-transform group-hover:scale-105" />
            </div>
            <p className="font-semibold truncate text-sm leading-tight">{r.title}</p>
        </div>
        <Button onClick={() => addToPlaylist(r)} size="sm" className="bg-primary/80 hover:bg-primary w-full mt-3">
            <Plus className="mr-2 h-4 w-4" /> Tambah ke Playlist
        </Button>
      </Card>
    ));
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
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
                        <Card key={`${r.id}-${index}`} className={`p-2 flex gap-3 items-center group transition-colors ${index === currentIndex && isPlaying ? 'bg-primary/20 border-primary' : 'bg-card/80'}`}>
                            <span className="text-muted-foreground font-bold w-6 text-center">{index + 1}</span>
                            <Image src={r.thumbnail} alt={r.title} width={64} height={42} className="w-16 h-11 object-cover rounded" />
                            <div className="flex-1 overflow-hidden">
                                <div className="font-semibold truncate text-sm">{r.title}</div>
                            </div>
                            <Button onClick={() => handlePlay(r, index)} size="icon" variant="ghost" className="h-8 w-8 text-primary/80 hover:text-primary">
                                <Play className="h-5 w-5" />
                            </Button>
                            <Button onClick={() => removeFromPlaylist(index)} size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                                <X className="h-4 w-4" />
                            </Button>
                        </Card>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
