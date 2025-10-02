"use client";

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { songs, Song } from '@/lib/songs';
import { LyricsDisplay } from '@/components/lyrics-display';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useFavorites } from '@/hooks/use-favorites';
import { ArrowLeft, Heart, Mic, Pause, Play, SkipForward, Users, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

export default function NowSingingPage({ params }: { params: { songId: string } }) {
  const router = useRouter();
  const [song, setSong] = useState<Song | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [isDuet, setIsDuet] = useState(false);
  
  const { toggleFavorite, isFavorite } = useFavorites();
  
  useEffect(() => {
    const currentSong = songs.find(s => s.id === params.songId);
    if (!currentSong) {
      notFound();
    }
    setSong(currentSong);
    setIsPlaying(true);
  }, [params.songId]);

  const handleNextSong = useCallback(() => {
    if (!song) return;
    const currentIndex = songs.findIndex(s => s.id === song.id);
    const nextIndex = (currentIndex + 1) % songs.length;
    router.push(`/now-singing/${songs[nextIndex].id}`);
  }, [song, router]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  const handleLyricsFinished = useCallback(() => {
    setIsPlaying(false);
  }, []);

  if (!song) {
    return (
        <div className="w-full h-screen flex items-center justify-center bg-black">
            <Skeleton className="w-full h-full" />
        </div>
    );
  }

  const isFavorited = isFavorite(song.id);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black flex flex-col">
      <Image
        src={song.albumArtUrl}
        alt={song.title}
        fill
        className="object-cover opacity-20 blur-md scale-110"
        data-ai-hint={song.albumArtHint}
        priority
      />

      <header className="absolute top-0 left-0 right-0 z-10 p-4 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent">
        <Button variant="ghost" size="icon" className="h-10 w-10" asChild>
          <Link href="/">
            <ArrowLeft />
          </Link>
        </Button>
        <div className="text-center">
          <h1 className="text-xl font-bold">{song.title}</h1>
          <p className="text-sm text-muted-foreground">{song.artist}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => toggleFavorite(song.id)}>
          <Heart className={cn('transition-colors', isFavorited ? 'fill-red-500 text-red-500' : 'text-white')} />
        </Button>
      </header>

      <main className="flex-grow flex items-center justify-center z-10 p-4">
        <LyricsDisplay lyrics={song.lyrics} isPlaying={isPlaying} onFinished={handleLyricsFinished} />
      </main>

      <footer className="z-10 p-4 bg-gradient-to-t from-black/50 to-transparent">
        <div className="max-w-3xl mx-auto flex flex-col gap-4">
            <div className="flex items-center justify-center gap-6">
                <Button variant="ghost" size="icon" className="h-16 w-16" onClick={handlePlayPause}>
                    {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="h-10 w-10" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-12 w-12 text-muted-foreground hover:text-foreground" onClick={handleNextSong}>
                    <SkipForward className="h-8 w-8" />
                </Button>
            </div>
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-1/3 min-w-[120px]">
                    <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)}>
                        {isMuted || volume === 0 ? <VolumeX /> : <Volume2 />}
                    </Button>
                    <Slider
                        value={[isMuted ? 0 : volume]}
                        onValueChange={(value) => { setVolume(value[0]); setIsMuted(false); }}
                        max={100}
                        step={1}
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <Mic className="text-muted-foreground"/>
                    <Switch id="duet-mode" checked={isDuet} onCheckedChange={setIsDuet} aria-label="Duet Mode" />
                    <Users className={cn("transition-colors", isDuet ? "text-foreground" : "text-muted-foreground")} />
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
}
