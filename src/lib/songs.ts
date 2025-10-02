import { PlaceHolderImages } from './placeholder-images';

export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  albumArtUrl: string;
  albumArtHint: string;
  lyrics: string[];
}

const findImage = (id: string) => {
  const img = PlaceHolderImages.find(p => p.id === id);
  return { url: img?.imageUrl || '', hint: img?.imageHint || '' };
};

export const songs: Song[] = [
  {
    id: '1',
    title: "Neon Dreams",
    artist: "The Synthetics",
    genre: "Synthwave",
    albumArtUrl: findImage('song1').url,
    albumArtHint: findImage('song1').hint,
    lyrics: [
      "In the city of a million lights",
      "We chase the neon dreams tonight",
      "Lost in the rhythm, feel the beat",
      "Dancing through the empty street",
      "Oh, the future's calling out our name",
      "In this digital, electric game",
      "Let the music take control",
      "And free your futuristic soul",
    ],
  },
  {
    id: '2',
    title: "Echoes in the Rain",
    artist: "Lost Frequencies",
    genre: "Pop",
    albumArtUrl: findImage('song2').url,
    albumArtHint: findImage('song2').hint,
    lyrics: [
      "Your voice is an echo in the rain",
      "A sweet and melancholic strain",
      "I search for you in every crowd",
      "But only silence speaks aloud",
      "A memory I can't erase",
      "A lonely tear runs down my face",
      "Wishing you were by my side",
      "Nowhere to run, nowhere to hide",
    ],
  },
  {
    id: '3',
    title: "Starlight Rider",
    artist: "Galaxy Runners",
    genre: "Rock",
    albumArtUrl: findImage('song3').url,
    albumArtHint: findImage('song3').hint,
    lyrics: [
      "Riding on a comet's tail",
      "Through the cosmic, starry gale",
      "Starlight rider, fast and free",
      "This is who I'm meant to be",
      "Guitar screaming, loud and clear",
      "Conquering all my doubt and fear",
      "Across the universe I roam",
      "The endless space, I call it home",
    ],
  },
    {
    id: '4',
    title: "Ocean's Heartbeat",
    artist: "Tidal Wave",
    genre: "Ballad",
    albumArtUrl: findImage('song4').url,
    albumArtHint: findImage('song4').hint,
    lyrics: [
      "The ocean's heart beats slow and deep",
      "While the coastal cities are asleep",
      "I hear your name in every wave",
      "A love so strong, I have to save",
      "Under the moon, the tide is high",
      "Reflecting stars up in the sky",
      "Our love is vast, an endless sea",
      "Forever, you belong to me",
    ],
  },
  {
    id: '5',
    title: "Midnight Drive",
    artist: "Night Cruisers",
    genre: "Synthwave",
    albumArtUrl: findImage('song5').url,
    albumArtHint: findImage('song5').hint,
    lyrics: [
        "Headlights cutting through the dark",
        "Leaving a bright, electric spark",
        "On this midnight drive, we feel alive",
        "As into the city night we dive",
        "Streetlights passing in a blur",
        "Just you and me, that's all that were",
        "The engine hums a steady tune",
        "Beneath the pale and silver moon",
    ],
  },
  {
    id: '6',
    title: "King of the World",
    artist: "The Royals",
    genre: "Rock",
    albumArtUrl: findImage('song6').url,
    albumArtHint: findImage('song6').hint,
    lyrics: [
      "I'm standing on the highest hill",
      "The world below is calm and still",
      "I raise my hands, I scream and shout",
      "There is no room left for a doubt",
      "Today I feel, today I know",
      "I'm ready now to steal the show",
      "I am the king of all I see",
      "A crowning moment, finally",
    ],
  },
  {
    id: '7',
    title: "Fading Photograph",
    artist: "Ghost Notes",
    genre: "Ballad",
    albumArtUrl: findImage('song7').url,
    albumArtHint: findImage('song7').hint,
    lyrics: [
      "Just a fading photograph",
      "A bittersweet and silent laugh",
      "Frozen moments of the past",
      "A kind of magic that can't last",
      "Colors fade to gray and white",
      "Disappearing from my sight",
      "But in my heart, the memory stays",
      "Through all my nights and all my days",
    ],
  },
  {
    id: '8',
    title: "Digital Love",
    artist: "Binary Hearts",
    genre: "Pop",
    albumArtUrl: findImage('song8').url,
    albumArtHint: findImage('song8').hint,
    lyrics: [
      "We found love on the world wide web",
      "A connection flowing, ebb and ebb",
      "Sending pixels through the air",
      "A digital love affair",
      "You're my one, my zero, my code",
      "On this information road",
      "Connected through a fragile wire",
      "You are my one true heart's desire",
    ],
  },
    {
    id: '9',
    title: "Heart of Fire",
    artist: "Phoenix",
    genre: "Rock",
    albumArtUrl: findImage('song9').url,
    albumArtHint: findImage('song9').hint,
    lyrics: [
      "I've got a heart made out of fire",
      "Burning with a strong desire",
      "You can't put out this burning flame",
      "You'll always hear me call your name",
      "From the ashes I will rise",
      "Before your very own two eyes",
      "Stronger than I was before",
      "And I'll be coming back for more",
    ],
  },
  {
    id: '10',
    title: "Summer's Last Goodbye",
    artist: "The Sunsets",
    genre: "Pop",
    albumArtUrl: findImage('song10').url,
    albumArtHint: findImage('song10').hint,
    lyrics: [
      "The sun is setting on the bay",
      "The final moments of the day",
      "This is summer's last goodbye",
      "Beneath a painted, orange sky",
      "A gentle breeze, a silent tear",
      "For a season that we hold so dear",
      "But we'll remember all the fun",
      "Until a new summer has begun",
    ],
  },
];
