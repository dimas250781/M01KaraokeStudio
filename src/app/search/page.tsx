"use client";
import React, { useEffect, useState, useRef } from "react";
import { useFavorites } from '@/hooks/use-favorites';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, getDocs, orderBy, limit, where } from "firebase/firestore";

// --- CONFIG: This will be populated by a setup step ---
const FIREBASE_CONFIG = {
  // Your Firebase config will be automatically set up here in a future step
};

// ------------------ Firebase init ------------------
let firebaseApp;
let db;
try {
  if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "YOUR_FIREBASE_API_KEY") {
    firebaseApp = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(firebaseApp);
  }
} catch (err) {
  console.warn("Firebase init error:", err, "Please set up Firebase configuration.");
}

// ------------------ Helpers ------------------
function parseLRC(lrcText) {
  if (!lrcText) return [];
  // Returns array [{time: seconds, text}]
  const lines = lrcText.split(/\r?\n/);
  const result = [];
  const timeRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
  for (const line of lines) {
    let match;
    const texts = [];
    while ((match = timeRegex.exec(line)) !== null) {
      const min = Number(match[1]);
      const sec = Number(match[2]);
      const ms = match[3] ? Number(match[3].padEnd(3, "0")) : 0;
      const time = min * 60 + sec + ms / 1000;
      texts.push({ time });
    }
    if (texts.length) {
      const lyricText = line.slice(timeRegex.lastIndex).trim();
      for (const t of texts) result.push({ time: t.time, text: lyricText });
    }
  }
  result.sort((a, b) => a.time - b.time);
  return result;
}


// ------------------ Main component ------------------
export default function SearchPage() {
  const [queryText, setQueryText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const {favorites, toggleFavorite, isLoaded} = useFavorites();

  const videoRef = useRef(null);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  const [lyrics, setLyrics] = useState([]); // {time, text}

  useEffect(() => {
    // initial load: fetch some popular songs from Firestore as landing content
    (async () => {
      try {
        if (!db) return;
        const col = collection(db, "songs");
        const q = query(col, orderBy("popularity", "desc"), limit(12));
        const snap = await getDocs(q);
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setSongs(data);
      } catch (e) {
        console.warn("Could not fetch popular songs. Firestore might not be set up.", e);
        setSongs([]);
      }
    })();
  }, []);

  // ------------------ Search handler (real-time suggestions) ------------------
  useEffect(() => {
    const handle = setTimeout(async () => {
      if (!queryText) {
        setSuggestions([]);
        return;
      }
      
      // Firestore fallback: requires each song doc to have a `keywords` array field
      try {
        if (db) {
          // simple strategy: split query into tokens and attempt array-contains
          const tokens = queryText.toLowerCase().split(/\s+/).filter(Boolean);
          if (tokens.length === 0) return setSuggestions([]);
          // We can only use one array-contains per query, so we do a naive fetch & client filter
          const col = collection(db, "songs");
          const snap = await getDocs(query(col, limit(50)));
          const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          const filtered = all.filter(song => {
            const haystack = `${song.title} ${song.artist} ${song.genre || ""} ${(song.keywords||[]).join(" ")}`.toLowerCase();
            return tokens.every(t => haystack.includes(t));
          });
          setSuggestions(filtered.slice(0, 8));
        }
      } catch (err) {
        console.warn(err);
      }
    }, 220); // debounce
    return () => clearTimeout(handle);
  }, [queryText]);

  async function doSearchExecute(q) {
    // full search execution when user presses enter or clicks search
    setQueryText(q);
    setSuggestions([]);
    try {
      if (db) {
        const snap = await getDocs(collection(db, "songs"));
        const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
        if(tokens.length === 0) {
            // if search is empty, show popular songs again
            const col = collection(db, "songs");
            const q = query(col, orderBy("popularity", "desc"), limit(12));
            const snap = await getDocs(q);
            const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setSongs(data);
            return;
        }
        const filtered = all.filter(song => {
          const haystack = `${song.title} ${song.artist} ${song.genre || ""} ${(song.keywords||[]).join(" ")}`.toLowerCase();
          return tokens.every(t => haystack.includes(t));
        });
        setSongs(filtered);
      }
    } catch (err) { console.warn(err); }
  }


  // ------------------ Player & lyrics sync ------------------
  useEffect(() => {
    if (!selectedSong) return;
    setCurrentLyricIndex(-1);
    setLyrics([]);

    // load lyrics: prefer vttUrl (will be shown from video textTracks), else try lrc stored in doc
    (async () => {
      try {
        if (selectedSong.lrc) {
          const parsed = parseLRC(selectedSong.lrc);
          setLyrics(parsed);
        } else if (selectedSong.lrcUrl) {
          const r = await fetch(selectedSong.lrcUrl);
          const txt = await r.text();
          setLyrics(parseLRC(txt));
        } else {
          setLyrics([]);
        }
      } catch (e) {
        console.warn(e);
        setLyrics([]);
      }
    })();
  }, [selectedSong]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !lyrics.length) return;
    function onTime() {
      const t = video.currentTime;
      if (lyrics.length === 0) return;
      // find latest index <= t
      let idx = -1;
      for (let i = 0; i < lyrics.length; i++) {
        if (t >= lyrics[i].time) idx = i;
        else break;
      }
      if (idx !== currentLyricIndex) setCurrentLyricIndex(idx);
    }
    video.addEventListener("timeupdate", onTime);
    return () => video.removeEventListener("timeupdate", onTime);
  }, [videoRef, lyrics, currentLyricIndex]);

  return (
      <div className="container mx-auto px-4 py-8">
        {/* Search box */}
        <div className="mb-6 relative">
          <div className="flex items-center gap-4">
            <Input
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") doSearchExecute(queryText); }}
              placeholder="Search all karaoke videos: title, artist, genre..."
              className="flex-1 h-12 text-lg pl-10"
            />
            <Button onClick={() => doSearchExecute(queryText)} size="lg">Search</Button>
          </div>
          {suggestions.length > 0 && (
            <div className="absolute top-full mt-2 w-full max-w-xl z-20 bg-card border border-border rounded-md shadow-lg">
              {suggestions.map(s => (
                <div key={s.id} className="py-2 px-4 hover:bg-accent rounded cursor-pointer" onClick={() => { setSelectedSong(s); setSongs([s]); setSuggestions([]); setQueryText(s.title); }}>
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-sm text-muted-foreground">{s.artist}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Songs grid */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">
            {queryText ? `Results for "${queryText}"` : "Popular Songs"}
          </h2>
          {!db && <div className="text-center text-muted-foreground py-10">Please configure Firebase to load songs.</div>}
          {db && songs.length === 0 && queryText && <div className="text-center text-muted-foreground py-10">No songs found for "{queryText}".</div>}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {songs.map(song => (
              <div key={song.id} className="group cursor-pointer" onClick={() => setSelectedSong(song)}>
                <div className="relative aspect-square w-full bg-card rounded-lg overflow-hidden transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-primary/20">
                  <img src={song.thumbnailUrl} alt={song.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <Button onClick={(e) => { e.stopPropagation(); toggleFavorite(song.id);}} variant="ghost" size="icon" className="absolute right-2 top-2 h-8 w-8 bg-black/30 text-white hover:bg-black/50 hover:text-white">
                     <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill={favorites.includes(song.id) ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="2"
                      className={`w-5 h-5 transition-colors ${favorites.includes(song.id) ? 'text-red-500' : 'text-white'}`}
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </Button>
                </div>
                 <div className="mt-2">
                    <h3 className="font-semibold text-foreground truncate">{song.title}</h3>
                    <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                 </div>
              </div>
            ))}
          </div>
        </section>

        {/* Player area Modal */}
        {selectedSong && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setSelectedSong(null)}>
            <div className="bg-card rounded-lg overflow-hidden shadow-2xl w-full max-w-4xl relative" onClick={(e) => e.stopPropagation()}>
               <Button variant="ghost" size="icon" className="absolute top-2 right-2 z-10" onClick={() => setSelectedSong(null)}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
               </Button>
              <div className="md:flex md:gap-6 p-4">
                <div className="md:flex-1">
                  <div className="bg-black rounded-md overflow-hidden aspect-video">
                    <video
                      ref={videoRef}
                      src={selectedSong.videoUrl}
                      controls
                      autoPlay
                      className="w-full h-full bg-black"
                    >
                      {/* if vtt available, attach track */}
                      {selectedSong.vttUrl && (
                        <track kind="subtitles" src={selectedSong.vttUrl} default />
                      )}
                    </video>
                   </div>
                    {/* Lyrics overlay (if we have parsed LRC) */}
                    {lyrics.length > 0 ? (
                      <div className="mt-3 bg-background/50 p-3 rounded">
                        <div className="text-xs text-muted-foreground">Lyrics (synced)</div>
                        <div className="h-24 overflow-auto mt-2 p-2 bg-background rounded">
                          {lyrics.map((l, i) => (
                            <div key={i} className={"py-1 " + (i === currentLyricIndex ? "text-primary font-bold text-lg" : "text-foreground/70")}>{l.text || "♪"}</div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 p-3 bg-background/50 rounded text-muted-foreground text-sm">No synchronized lyrics (LRC) available for this song.</div>
                    )}
                </div>

                <div className="md:w-80 mt-4 md:mt-0">
                  <h3 className="text-2xl font-bold">{selectedSong.title}</h3>
                  <p className="text-muted-foreground">{selectedSong.artist}</p>
                   <div className="mt-4 flex gap-2">
                    <Button onClick={() => { videoRef.current?.play(); }}>Play</Button>
                    <Button onClick={() => { videoRef.current?.pause(); }} variant="secondary">Pause</Button>
                  </div>

                  <div className="mt-6">
                    <div className="text-sm font-semibold text-muted-foreground">Details</div>
                    <div className="mt-2 text-foreground text-sm space-y-1">
                      <div><strong>Genre:</strong> {selectedSong.genre || "—"}</div>
                      <div><strong>Year:</strong> {selectedSong.year || "—"}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
  );
}
