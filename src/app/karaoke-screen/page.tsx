"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';

function KaraokeScreenContent() {
  const searchParams = useSearchParams();
  const videoId = searchParams.get('videoId');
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
                    window.opener.postMessage(
                        JSON.stringify({ event: "onStateChange", info: 0 }),
                        window.location.origin
                    );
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
        if(firstScriptTag.parentNode) {
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        }
        (window as any).onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
    }

    return () => {
        if(playerRef.current) {
            playerRef.current.destroy();
            playerRef.current = null;
        }
    }
  }, [videoId]);
  
  if (!videoId) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center text-white">
        Menunggu video...
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-black">
      <div id="tv-player" className="w-full h-full" />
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
