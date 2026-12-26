/**
 * Central configuration for Jatin Shete (@jat9nn) Portfolio.
 * Public GitHub stats & repositories work live out of the box without any API key.
 * Add serverless endpoints below for global Visitors, X, and LinkedIn live updates.
 */
window.PORTFOLIO_CONFIG = {
  profile: {
    name: "Jatin Shete",
    handle: "jat9nn",
    monogram: "JS",
    hexId: "0x4A6174696E",
    location: "Nagpur, Maharashtra, India",
    timezone: "Asia/Kolkata",
    institute: "Symbiosis Institute of Technology (SIT), Nagpur",
    degree: "B.Tech in Computer Science & Engineering",
    email: "jat9nn@gmail.com",
    githubUser: "Jat9nnXD",
    githubUrl: "https://github.com/Jat9nnXD",
    linkedinUrl: "https://www.linkedin.com/in/jatinshete/",
    xHandle: "@JatinSheteXD",
    xUrl: "https://x.com/JatinSheteXD",
    instagramUrl: "https://www.instagram.com/jat9nn/",
    resumeUrl: "", // Optional: add path or URL to PDF resume when ready
  },

  roles: [
    "Software Developer",
    "Cybersecurity Enthusiast",
    "B.Tech CSE Student",
  ],

  pollIntervalMs: 60000,

  snow: {
    enabledByDefault: true,
    flakeCount: 55,
  },

  liveSchedule: [
    // Times in IST (Asia/Kolkata) 24h HH:MM
    { start: "23:30", end: "07:00", label: "He's Sleeping", state: "sleeping" },
    { start: "09:00", end: "15:00", label: "He's in College", state: "college" },
  ],
  defaultScheduleStatus: { label: "Awake · Building & Learning", state: "active" },

  music: {
    title: "HOME",
    artist: "Jokhay, Umair, Talha Anjum, Talhah Yunus",
    album: "DESIGNERR",
    spotifyUri: "spotify:track:1lKjz4ecFHCydf5LHuKJyh",
    spotifyUrl: "https://open.spotify.com/track/1lKjz4ecFHCydf5LHuKJyh?si=c389f7fcfb534522",
    spotifyEmbedUrl: "https://open.spotify.com/embed/track/1lKjz4ecFHCydf5LHuKJyh?utm_source=generator&theme=0",
    // Direct DRM-free AAC audio stream (official iTunes preview) + auto-refresh lookup
    audioStreamUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/8c/11/d7/8c11d74d-1cdb-22fd-f853-7a9c8c285da6/mzaf_10172745968111173608.plus.aac.p.m4a",
    itunesLookupUrl: "https://itunes.apple.com/search?term=HOME+Jokhay+Umair+Talha+Anjum&entity=song&limit=1",
    // Optional: drop your own full MP3 (e.g. "assets/home.mp3") to play the full track
    localAudioUrl: "",
  },

  live: {
    // 1. GitHub Contributions (public proxy, works without token; falls back to GitHub Events API)
    githubContribApiTemplate: "https://github-contributions-api.jogruber.de/v4/{user}?y=last",

    // 2. Global Visitor Counter endpoint returning { count: number } (e.g. /api/visitors via Upstash Redis)
    visitorApiUrl: "",

    // 3. X (@JatinSheteXD) serverless JSON endpoint returning { text, date, url, likes?, reposts? }
    xFeedApiUrl: "",

    // 4. LinkedIn: either official post URN (e.g. "urn:li:share:7123456789012345678")
    //    or serverless JSON endpoint returning { text, date, url }
    linkedinEmbedUrn: "",
    linkedinFeedApiUrl: "",
  },

  fallbackPosts: {
    x: {
      date: "@JatinSheteXD · X",
      text: "Studying how systems fail and recover—bridging C memory fundamentals, clean web architecture, and defensive cybersecurity.",
      url: "https://x.com/JatinSheteXD",
    },
    linkedin: {
      date: "in/jatinshete · LinkedIn",
      text: "Pursuing B.Tech in Computer Science & Engineering at Symbiosis Institute of Technology (SIT), Nagpur. Building software with a security-first mindset.",
      url: "https://www.linkedin.com/in/jatinshete/",
    },
  },

  featuredProjects: [
    {
      name: "Care Circle",
      kicker: "HEALTHCARE · VOICE-FIRST AI",
      badge: "LIVE API + APK",
      badgeActive: true,
      description:
        "AI-powered, voice-first personal healthcare and caregiving app for senior citizens, families, and caregivers. Supports English, Hindi, and Hinglish voice replies, Gemini function calling for medicines and Emergency SOS, family pairing codes, and real-time SSE sync.",
      tags: ["React", "Vite", "Capacitor", "FastAPI", "Supabase", "Gemini AI", "gTTS"],
      githubUrl: "https://github.com/Jat9nnXD/The-care-circle",
      links: [
        { label: "GitHub ↗", url: "https://github.com/Jat9nnXD/The-care-circle", primary: true },
        { label: "Android APK ↗", url: "https://github.com/Jat9nnXD/The-care-circle/releases/latest" },
        { label: "Live API ↗", url: "https://the-care-circle.onrender.com" },
      ],
    },
    {
      name: "JEE That Easylearns",
      kicker: "EDTECH · CBT PRACTICE PLATFORM",
      badge: "LIVE",
      badgeActive: true,
      description:
        "Independent, free Computer-Based Test (CBT) practice platform for JEE Main Paper 1 (B.E./B.Tech.) aspirants. Built with strict TypeScript, server-side attempt lifecycle, atomic PL/pgSQL scoring RPCs, RLS, KaTeX math rendering, and Edge Functions.",
      tags: ["React 19", "TypeScript", "Vite", "Supabase", "PL/pgSQL", "KaTeX", "Edge Functions"],
      githubUrl: "https://github.com/Jat9nnXD/Project_JEE2027",
      links: [
        { label: "Live Site ↗", url: "https://easylearns.vercel.app", primary: true },
        { label: "GitHub ↗", url: "https://github.com/Jat9nnXD/Project_JEE2027" },
      ],
    },
  ],
};
