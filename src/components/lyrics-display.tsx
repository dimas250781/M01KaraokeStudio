"use client";

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface LyricsDisplayProps {
  lyrics: string[];
  isPlaying: boolean;
  onFinished: () => void;
}

export function LyricsDisplay({ lyrics, isPlaying, onFinished }: LyricsDisplayProps) {
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);

  useEffect(() => {
    // Reset when lyrics change
    setCurrentLineIndex(-1);
    if(isPlaying) {
      setCurrentLineIndex(0);
    }
  }, [lyrics, isPlaying]);

  useEffect(() => {
    if (!isPlaying || currentLineIndex >= lyrics.length || currentLineIndex === -1) {
      return;
    }

    const timer = setTimeout(() => {
      setCurrentLineIndex(prev => {
        const nextIndex = prev + 1;
        if (nextIndex >= lyrics.length) {
          onFinished();
          return prev;
        }
        return nextIndex;
      });
    }, 4000); // Simulate line change every 4 seconds

    return () => clearTimeout(timer);
  }, [currentLineIndex, isPlaying, lyrics, onFinished]);

  const prevLine = lyrics[currentLineIndex - 1];
  const currentLine = lyrics[currentLineIndex];
  const nextLine = lyrics[currentLineIndex + 1];

  return (
    <div className="flex flex-col items-center justify-center gap-4 text-center font-bold" style={{textShadow: '0 0 15px hsl(var(--primary) / 0.7)'}}>
      <p className="text-2xl md:text-3xl text-muted-foreground/60 h-9 transition-opacity duration-500">
        {prevLine || ' '}
      </p>
      <p className="text-4xl md:text-6xl text-primary-foreground h-16 transition-opacity duration-500">
        {currentLine || '🎶'}
      </p>
      <p className="text-2xl md:text-3xl text-muted-foreground/60 h-9 transition-opacity duration-500">
        {nextLine || ' '}
      </p>
    </div>
  );
}
