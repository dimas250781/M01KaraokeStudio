
require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 4000;
const YT_KEY = process.env.YOUTUBE_API_KEY;
if (!YT_KEY) {
  console.error('Set YOUTUBE_API_KEY in .env');
  process.exit(1);
}

// Utility: add karaoke heuristics to query
function buildKaraokeQuery(q) {
  // tambahkan kata-kata yang memperbesar peluang menemukan video karaoke
  const karaokeTerms = [
    'karaoke', 'instrumental', 'karaoke version', 'with lyrics', 'official karaoke',
    'playback', 'backing track', 'karaoke instrumental'
  ];
  // gabungkan dan hindari kata remix/cover yang sering bukan karaoke murni
  const blacklist = ['cover', 'remix', 'acoustic', 'live'];
  const qClean = String(q || '').trim();
  // Buat query: "(user query) karaoke OR instrumental ..." tapi kita akan gabungkan jadi 1 string
  return `${qClean} ${karaokeTerms.join(' ')}` + ` -${blacklist.join(' -')}`;
}

app.get('/api/search-youtube', async (req, res) => {
  try {
    const q = req.query.q || '';
    if (!q.trim()) return res.json({ items: [] });
    
    // 1) search.list untuk cari video
    const searchUrl = 'https://www.googleapis.com/youtube/v3/search';
    const searchParams = {
      key: YT_KEY,
      part: 'snippet',
      q: buildKaraokeQuery(q),
      type: 'video',
      maxResults: 12,
      // order: 'relevance', // default
      videoEmbeddable: 'true',
      safeSearch: 'moderate'
    };

    const searchResp = await axios.get(searchUrl, { params: searchParams });
    const items = searchResp.data.items || [];
    
    // 2) Ambil detail video (durasi, definition) dengan videos.list
    const videoIds = items.map(i => i.id.videoId).join(',');
    let videosMap = {};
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
    
    res.json({ items });

  } catch (error) {
    console.error('Error searching YouTube:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to search YouTube' });
  }
});


app.get('/', (req, res) => {
    res.send('Karaoke API server is running.');
});

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
