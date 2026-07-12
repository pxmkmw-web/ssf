const play = require('play-dl');

let spotifyReady = false;

/** Spotify's API cannot stream audio to third-party bots — this only reads track/playlist
 *  metadata (title, artist) so we can find and stream the matching track from YouTube instead. */
async function ensureSpotifyAuth() {
  if (spotifyReady) return;
  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) {
    throw new Error('Spotify is not configured. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to your .env (from https://developer.spotify.com/dashboard).');
  }
  await play.setToken({
    spotify: {
      client_id: process.env.SPOTIFY_CLIENT_ID,
      client_secret: process.env.SPOTIFY_CLIENT_SECRET,
      market: 'US',
    },
  });
  spotifyReady = true;
}

function isSpotifyUrl(query) {
  return /open\.spotify\.com\/(track|playlist|album)\//i.test(query);
}

/** Returns an array of { title, artist } for a Spotify track/playlist/album URL */
async function resolveSpotifyTracks(url) {
  await ensureSpotifyAuth();
  const data = await play.spotify(url);

  if (data.type === 'track') {
    return [{ title: data.name, artist: data.artists?.[0]?.name || '' }];
  }

  // playlist or album — play-dl exposes paginated track fetching
  const tracks = await data.all_tracks();
  return tracks.map((t) => ({ title: t.name, artist: t.artists?.[0]?.name || '' }));
}

module.exports = { isSpotifyUrl, resolveSpotifyTracks };
