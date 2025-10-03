"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Maximize,
  Minimize,
  Volume2,
  VolumeX
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Video {
    id: string;
    title: string;
    embedUrl: string;
}

export default function TVModePlayer({ videos = [] }: { videos: Video[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  // 🧠 Pantau perubahan fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const currentVideo = videos[currentIndex];

  const handleNext = () => {
    setIsPlaying(true);
    setCurrentIndex((prev) => (prev + 1) % videos.length);
  };

  const handlePrev = () => {
    setIsPlaying(true);
    setCurrentIndex((prev) => (prev - 1 + videos.length) % videos.length);
  };
  
  const handleTogglePlay = () => {
      setIsPlaying(prev => !prev);
  }

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      const elem = playerContainerRef.current;
      if (elem?.requestFullscreen) elem.requestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  };
  
  // Update embedUrl based on isPlaying state
  const embedUrl = currentVideo?.embedUrl ? 
    `${currentVideo.embedUrl}${isPlaying ? '&autoplay=1' : '&autoplay=0'}${isMuted ? '&mute=1' : '&mute=0'}` 
    : '';

  if (!videos || videos.length === 0) {
    return (
      <div className="aspect-video w-full flex items-center justify-center bg-black text-muted-foreground rounded-lg">
        No videos in the playlist.
      </div>
    );
  }

  return (
    <div ref={playerContainerRef} className={cn("relative w-full aspect-video bg-black rounded-lg overflow-hidden group/player", isFullScreen ? "h-screen w-screen" : "")}>
        {currentVideo && (
            <iframe
                key={currentVideo.id + (isPlaying ? '-playing' : '-paused')} // Re-mount iframe to apply autoplay
                src={embedUrl}
                title={currentVideo.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
            />
        )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent transition-opacity opacity-0 group-hover/player:opacity-100 flex flex-col justify-end">
        <div className="p-4 text-white">
            <h2 className="font-bold text-xl">{currentVideo?.title}</h2>
        </div>
        <div className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handlePrev}>
              <SkipBack className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" className="h-12 w-12" onClick={handleTogglePlay}>
              {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNext}>
              <SkipForward className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setIsMuted(prev => !prev)}>
              {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
            </Button>
          </div>
          <div>
            <Button variant="ghost" size="icon" onClick={toggleFullScreen}>
              {isFullScreen ? <Minimize className="h-6 w-6" /> : <Maximize className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
