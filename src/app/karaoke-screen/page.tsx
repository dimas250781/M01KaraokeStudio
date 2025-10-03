"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function KaraokeScreenContent() {
  const searchParams = useSearchParams();
  const videoId = searchParams.get('videoId');

  if (!videoId) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center text-white">
        Menunggu video...
      </div>
    );
  }
  
  const getEmbedUrl = () => {
    const params = new URLSearchParams({
        autoplay: '1',
        controls: '0',
        rel: '0',
        showinfo: '0',
        iv_load_policy: '3',
        enablejsapi: '1',
        origin: typeof window !== 'undefined' ? window.location.origin : '',
    });
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  }

  return (
    <div className="w-screen h-screen bg-black">
      <iframe
        id="tv-player"
        width="100%"
        height="100%"
        src={getEmbedUrl()}
        title="Karaoke TV Screen"
        frameBorder="0"
        allow="autoplay; encrypted-media"
        allowFullScreen
      ></iframe>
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
