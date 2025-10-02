import { NextResponse } from 'next/server';
import axios from 'axios';

const YT_KEY = process.env.YOUTUBE_API_KEY;

// Utility: add karaoke heuristics to query
function buildKaraokeQuery(q: string) {
  const karaokeTerms = [
    'karaoke', 'lyrics', 'instrumental', 'karaoke version', 'with lyrics', 'official karaoke',
    'playback', 'backing track'
  ];
  const blacklist = ['cover', 'live', 'remix', 'acoustic'];
  const qClean = String(q || '').trim();
  return `${qClean} ${karaokeTerms.join(' ')} -${blacklist.join(' -')}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let q = searchParams.get('q') || '';

  if (!YT_KEY) {
    console.error('YOUTUBE_API_KEY environment variable not set.');
    return NextResponse.json({ error: 'youtube_search_failed', details: 'Server configuration error: Missing API key.' }, { status: 500 });
  }

  // Keyword mapping
  const keywordMap: { [key: string]: string } = {
    "dewa": "Dewa 19",
    "noah": "Noah Band",
    "slank": "Slank",
    "ungu": "Ungu Band",
    "sheila": "Sheila on 7"
  };

  const qLower = q.toLowerCase();
  if (keywordMap[qLower]) {
    q = keywordMap[qLower];
  }

  if (!q.trim()) {
    return NextResponse.json({ items: [] });
  }

  try {
    // 1) search.list to find videos
    const searchUrl = 'https://www.googleapis.com/youtube/v3/search';
    const searchApiParams = {
      key: YT_KEY,
      part: 'snippet',
      q: buildKaraokeQuery(q),
      type: 'video',
      maxResults: 25,
      videoEmbeddable: 'true',
      safeSearch: 'moderate',
      videoCategoryId: '10' // Music category
    };

    const searchResp = await axios.get(searchUrl, { params: searchApiParams });
    const items = searchResp.data.items || [];
    
    // ✅ Filter hasil biar lebih bersih
    const filteredItems = items.filter((item: any) => {
      const title = item.snippet.title.toLowerCase();
      const channelTitle = item.snippet.channelTitle.toLowerCase();
      const fullText = `${title} ${channelTitle}`;

      const hasKaraokeTerm = title.includes('karaoke') || title.includes('instrumental');
      const isNotBlacklisted = !title.includes('cover') && !title.includes('live') && !title.includes('remix');
      
      // Prioritize official channels
      if (channelTitle.includes('karaoke') && isNotBlacklisted) {
          return true;
      }
      
      return hasKaraokeTerm && isNotBlacklisted;
    });

    // 2) Get video details (duration, statistics) with videos.list
    const videoIds = filteredItems.map((i: any) => i.id.videoId).join(',');
    let videosMap: { [key: string]: any } = {};

    if (videoIds) {
      const vResp = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          key: YT_KEY,
          part: 'contentDetails,statistics',
          id: videoIds
        }
      });
      for (const v of vResp.data.items || []) {
        videosMap[v.id] = v;
      }
    }
    
    // 3) Format response for the frontend
    const results = filteredItems.map((it: any) => {
      const vid = it.id.videoId;
      const snip = it.snippet;
      const vdet = videosMap[vid] || {};
      return {
        id: vid,
        title: snip.title,
        channelTitle: snip.channelTitle,
        description: snip.description,
        thumbnail: snip.thumbnails?.high?.url || snip.thumbnails?.default?.url,
        duration: vdet.contentDetails?.duration || null,
        viewCount: vdet.statistics?.viewCount || null,
        embedUrl: `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0&showinfo=0&iv_load_policy=3`
      };
    });

    return NextResponse.json({ items: results });

  } catch (err: any) {
    console.error('YT search error', err?.response?.data || err.message);
    return NextResponse.json({ error: 'youtube_search_failed', details: err?.response?.data?.error?.message || err.message }, { status: 500 });
  }
}
