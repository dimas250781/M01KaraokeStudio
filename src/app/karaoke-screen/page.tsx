"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';

function KaraokeScreenContent() {
  const searchParams = useSearchParams();
  const videoId = searchParams.get('videoId');
  const title = searchParams.get('title');
  const playerRef = useRef<any>(null);

  useEffect(() => {
    // Function to initialize the YouTube player
    const onYouTubeIframeAPIReady = () => {
      if (videoId && !playerRef.current) {
        playerRef.current = new (window as any).YT.Player('tv-player', {
          videoId: videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            enablejsapi: 1,
            origin: typeof window !== 'undefined' ? window.location.origin : '',
          },
          events: {
            onStateChange: (event: any) => {
              // State 0 is 'ENDED'
              if (event.data === 0) {
                 // Inform the main window that the song has ended
                if (window.opener) {
                    window.opener.postMessage({ type: "NEXT_SONG" }, "*");
                }
              }
            },
          },
        });
      }
    };
    
    // If the YT API is already loaded, use it.
    if ((window as any).YT && (window as any).YT.Player) {
      onYouTubeIframeAPIReady();
    } else {
        // Otherwise, load it.
        const tag = document.createElement('script');
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName('script')[0];
        if(firstScriptTag?.parentNode) {
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        }
        (window as any).onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
    }

    // Cleanup player on component unmount
    return () => {
        if(playerRef.current) {
            playerRef.current.destroy();
            playerRef.current = null;
        }
    }
  }, [videoId]);
  
  useEffect(() => {
    const listener = (e: MessageEvent) => {
        if (e.data?.type === "PLAY_SONG" && e.data?.videoId) {
            playerRef.current?.loadVideoById(e.data.videoId);
        }
        if (e.data?.type === "ENTER_FULLSCREEN") {
            const elem = document.documentElement;
            if (elem.requestFullscreen) {
              elem.requestFullscreen().catch(err => console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`));
            } else if ((elem as any).webkitRequestFullscreen) { /* Safari */
              (elem as any).webkitRequestFullscreen();
            }
        }
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, []);

  
  if (!videoId) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center text-white">
        Menunggu video...
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative">
      <div id="tv-player" className="w-full h-full" />
       {title && (
        <div className="absolute bottom-5 left-0 right-0 w-full text-center text-white text-2xl font-bold p-4 bg-gradient-to-t from-black/70 to-transparent" style={{ textShadow: "2px 2px 8px rgba(0,0,0,0.9)" }}>
          🎤 {decodeURIComponent(title)}
        </div>
      )}
    </div>
  );
}


export default function KaraokeScreenPage() {
    return (
        <Suspense fallback={<div className="w-screen h-screen bg-black flex items-center justify-center text-white">Loading...</div>}>
            <KaraokeScreenContent />
        </Suspense>
    )
}
