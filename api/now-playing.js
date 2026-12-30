const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_ENDPOINT = "https://api.spotify.com/v1/me/player/currently-playing";

async function getAccessToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) return null;
  const data = await response.json();
  return data.access_token || null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=30");

  try {
    const accessToken = await getAccessToken();
    if (!accessToken) {
      return res.status(200).json({ isPlaying: false });
    }

    const response = await fetch(NOW_PLAYING_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (response.status === 204 || response.status > 400) {
      return res.status(200).json({ isPlaying: false });
    }

    const data = await response.json();
    if (!data || !data.item || !data.is_playing) {
      return res.status(200).json({ isPlaying: false });
    }

    const track = data.item;
    const title = track.name || "";
    const artist = Array.isArray(track.artists)
      ? track.artists.map((a) => a.name).join(", ")
      : "";
    const album = track.album?.name || "";
    const albumArtUrl = track.album?.images?.[1]?.url || track.album?.images?.[0]?.url || "";
    const songUrl = track.external_urls?.spotify || "";

    return res.status(200).json({
      isPlaying: true,
      title,
      artist,
      album,
      albumArtUrl,
      songUrl,
    });
  } catch {
    return res.status(200).json({ isPlaying: false });
  }
};
