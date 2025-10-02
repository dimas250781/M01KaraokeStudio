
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
    
    const searchQuery = buildKaraokeQuery(q);
    const url = 'https://www.googleapis.com/youtube/v3/search';
    
    const response = await axios.get(url, {
      params: {
        part: 'snippet',
        q: searchQuery,
        key: YT_KEY,
        type: 'video',
        maxResults: 15,
        videoEmbeddable: 'true',
      },
    });

    res.json(response.data);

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
