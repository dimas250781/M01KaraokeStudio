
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

app.get('/', (req, res) => {
    res.send('Karaoke API server is running.');
});

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
