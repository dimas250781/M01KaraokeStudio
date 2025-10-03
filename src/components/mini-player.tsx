"use client";
import React from "react";

export default function MiniPlayer({ videoId }: { videoId: string | null }) {
  if (!videoId) return null;
  
  const getEmbedUrl = () => {
    const params = new URLSearchParams({
        autoplay: '1',
        rel: '0',
        showinfo: '0',
        iv_load_policy: '3',
        enablejsapi: '1',
        origin: typeof window !== 'undefined' ? window.location.origin : '',
    });
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  }

  return (
    <div className="fixed bottom-20 right-4 w-80 h-48 shadow-2xl border-2 border-primary rounded-lg bg-black z-50 animate-in fade-in zoom-in-95 md:bottom-4">
      <iframe
        width="100%"
        height="100%"
        src={getEmbedUrl()}
        title="Mini Karaoke Player"
        frameBorder="0"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className="rounded-md"
      ></iframe>
    </div>
  );
}

    