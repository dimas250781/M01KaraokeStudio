import { songs } from '@/lib/songs';
import { SongCard } from '@/components/song-card';

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-400 to-pink-500">
          M01Karaoke
        </h1>
        <p className="text-muted-foreground mt-2">Your Professional Karaoke Studio</p>
      </header>
      
      <h2 className="text-2xl font-semibold mb-6">Popular Songs</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
        {songs.map((song) => (
          <SongCard key={song.id} song={song} />
        ))}
      </div>
    </div>
  );
}
