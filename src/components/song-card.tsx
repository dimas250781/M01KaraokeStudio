"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { Song } from '@/lib/songs';
import { cn } from '@/lib/utils';
import { useFavorites } from '@/hooks/use-favorites';
import { Button } from '@/components/ui/button';
import { Skeleton } from './ui/skeleton';

export function SongCard({ song }: { song: Song }) {
  const { toggleFavorite, isFavorite, isLoaded } = useFavorites();
  const favorited = isFavorite(song.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(song.id);
  };

  return (
    <Link href={`/now-singing/${song.id}`} className="group block">
      <div className="relative aspect-square w-full bg-card rounded-lg overflow-hidden transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-primary/20">
        <Image
          src={song.albumArtUrl}
          alt={`Album art for ${song.title}`}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          data-ai-hint={song.albumArtHint}
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        {isLoaded ? (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8 bg-black/30 hover:bg-black/50 text-white hover:text-white"
              onClick={handleFavoriteClick}
              aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={cn('h-5 w-5 transition-all', favorited ? 'fill-red-500 text-red-500' : 'text-white')} />
            </Button>
        ) : (
            <Skeleton className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/30" />
        )}
      </div>
      <div className="mt-2">
        <h3 className="font-semibold text-foreground truncate">{song.title}</h3>
        <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
      </div>
    </Link>
  );
}
