import { NextResponse } from 'next/server';
import axios from 'axios';

const YT_KEY = process.env.YOUTUBE_API_KEY;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let q = searchParams.get('q') || '';

  if (!YT_KEY) {
    console.error('YOUTUBE_API_KEY environment variable not set.');
    return NextResponse.json({ error: 'youtube_search_failed', details: 'Server configuration error: Missing API key.' }, { status: 500 });
  }

  if (!q.trim()) {
    return NextResponse.json({ items: [] });
  }

  try {
    // 🧠 Pembersihan kata pencarian biar lebih akurat
    q = q
      .replace(/official/gi, '')
      .replace(/video/gi, '')
      .replace(/lirik/gi, '')
      .trim();
    
    // ✨ Buat query lebih spesifik ke YouTube
    const finalQuery = `${q} karaoke version instrumental lyrics band audio`;

    // 1) search.list to find videos
    const searchUrl = 'https://www.googleapis.com/youtube/v3/search';
    const searchApiParams = {
      key: YT_KEY,
      part: 'snippet',
      q: finalQuery,
      type: 'video',
      maxResults: 30,
      videoEmbeddable: 'true',
      safeSearch: 'moderate',
      videoCategoryId: '10' // Music category
    };

    const searchResp = await axios.get(searchUrl, { params: searchApiParams });
    const items = searchResp.data.items || [];

    if (!items) {
        return NextResponse.json({ error: 'No results from YouTube API' }, { status: 500 });
    }
    
    // 🎯 Filter hasil biar hanya menampilkan video karaoke asli
    const filtered = items.filter((item: any) => {
      const title = item.snippet.title.toLowerCase();
      return (
        title.includes('karaoke') &&
        !title.includes('cover') &&
        !title.includes('remix') &&
        !title.includes('live') &&
        !title.includes('reaction')
      );
    });

    // Kalau hasil terlalu sedikit, fallback tanpa filter
    const finalItems = filtered.length > 3 ? filtered : items;


    // 2) Get video details (duration, statistics) with videos.list
    const videoIds = finalItems.map((i: any) => i.id.videoId).join(',');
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
    const results = finalItems.map((it: any) => {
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
        embedUrl: `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0&showinfo=0&iv_load_policy=3&enablejsapi=1`
      };
    });

    return NextResponse.json({ items: results });

  } catch (err: any) {
    console.error('❌ Error fetching YouTube data:', err?.response?.data || err.message);
    return NextResponse.json({ error: 'youtube_search_failed', details: err?.response?.data?.error?.message || err.message }, { status: 500 });
  }
}
