"use client";
import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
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

interface TVModePlayerProps {
    videos?: Video[];
    initialIndex?: number;
    onNext: () => void;
    onPrev: () => void;
}

const TVModePlayer = forwardRef(({ videos = [], initialIndex = 0, onNext, onPrev }: TVModePlayerProps, ref) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const currentIndex = initialIndex;
  const currentVideo = videos[currentIndex];

  useImperativeHandle(ref, () => ({
    enterFullScreen: () => {
        const elem = playerContainerRef.current;
        if (!elem) return;
        if (elem.requestFullscreen) elem.requestFullscreen();
        else if ((elem as any).webkitRequestFullscreen) (elem as any).webkitRequestFullscreen();
    }
  }));

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleNext = () => {
    if (currentIndex < videos.length - 1) {
      onNext();
      setIsPlaying(true); 
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      onPrev();
      setIsPlaying(true);
    }
  };

  const postPlayerCommand = (func: string, args: any = "") => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func: func,
        args: args,
      }),
      "https://www.youtube.com"
    );
  };
  
  const handleTogglePlay = () => {
      if (isPlaying) {
        postPlayerCommand('pauseVideo');
      } else {
        postPlayerCommand('playVideo');
      }
      setIsPlaying(prev => !prev);
  }

  const toggleFullScreen = () => {
    const elem = playerContainerRef.current;
    if (!elem) return;

    if (!document.fullscreenElement) {
        if (elem.requestFullscreen) elem.requestFullscreen();
        else if ((elem as any).webkitRequestFullscreen) (elem as any).webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };
  
  const getEmbedUrl = () => {
      if(!currentVideo?.id) return '';

      // Construct the URL with all necessary parameters
      const params = new URLSearchParams({
          autoplay: '1',
          rel: '0',
          showinfo: '0',
          iv_load_policy: '3',
          enablejsapi: '1',
          origin: typeof window !== 'undefined' ? window.location.origin : '',
          widget_referrer: typeof window !== 'undefined' ? window.location.href : '',
      });
      if(isMuted) params.set('mute', '1');

      return `https://www.youtube.com/embed/${currentVideo.id}?${params.toString()}`;
  }

  if (!videos || videos.length === 0 || !currentVideo) {
    return (
      <div className="aspect-video w-full flex items-center justify-center bg-black text-muted-foreground rounded-lg">
        No video to play.
      </div>
    );
  }

  return (
    <div ref={playerContainerRef} className={cn("relative w-full h-screen bg-black flex flex-col items-center justify-center group/player", isFullScreen ? "tv-mode" : "")}>
        <iframe
            ref={iframeRef}
            key={`${currentVideo.id}-${currentIndex}`} // Key change will re-mount, which is what we want for next/prev
            src={getEmbedUrl()}
            title={currentVideo.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full"
        />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity opacity-0 group-hover/player:opacity-100 flex flex-col justify-end">
        <div className="p-6 text-white w-full">
            <h2 className="font-bold text-2xl drop-shadow-md">{currentVideo?.title}</h2>
            <p className="text-lg text-white/80 drop-shadow-md">{currentIndex + 1} / {videos.length}</p>
        </div>
        <div className="p-4 flex items-center justify-between gap-4 bg-black/30 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handlePrev} disabled={currentIndex === 0}>
              <SkipBack className="h-7 w-7" />
            </Button>
            <Button variant="ghost" size="icon" className="h-14 w-14" onClick={handleTogglePlay}>
              {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="h-10 w-10" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNext} disabled={currentIndex === videos.length - 1}>
              <SkipForward className="h-7 w-7" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setIsMuted(prev => !prev)}>
              {isMuted ? <VolumeX className="h-7 w-7" /> : <Volume2 className="h-7 w-7" />}
            </Button>
          </div>
          <div>
            <Button variant="ghost" size="icon" onClick={toggleFullScreen}>
              {isFullScreen ? <Minimize className="h-7 w-7" /> : <Maximize className="h-7 w-7" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
});
TVModePlayer.displayName = 'TVModePlayer';

export default TVModePlayer;
