(() => {
  const cfg = window.PORTFOLIO_CONFIG || { profile: {}, live: {}, music: {}, fallbackPosts: {} };
  const root = document.documentElement;

  /* ---------- Inject Shared UI (Toast, Command Palette, Terminal) ---------- */
  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  toastEl.id = "toast";
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  toastEl.hidden = true;
  document.body.appendChild(toastEl);

  const cmdModal = document.createElement("div");
  cmdModal.className = "modal-backdrop";
  cmdModal.id = "cmd-modal";
  cmdModal.hidden = true;
  cmdModal.innerHTML = `
    <div class="modal-dialog cmd-dialog" role="dialog" aria-modal="true" aria-labelledby="cmd-input">
      <div class="cmd-input-wrap">
        <span class="mono-kicker">⌘K</span>
        <input type="text" id="cmd-input" placeholder="Jump to page, run action, or open link..." autocomplete="off" />
        <button type="button" class="icon-btn" id="cmd-close-btn" aria-label="Close Command Palette">✕</button>
      </div>
      <ul class="cmd-list" id="cmd-list"></ul>
    </div>
  `;
  document.body.appendChild(cmdModal);

  const termModal = document.createElement("div");
  termModal.className = "modal-backdrop";
  termModal.id = "term-modal";
  termModal.hidden = true;
  termModal.innerHTML = `
    <div class="modal-dialog term-dialog" role="dialog" aria-modal="true" aria-label="Interactive Terminal">
      <div class="term-header">
        <div class="term-dots" aria-hidden="true"><span></span><span></span><span></span></div>
        <span class="mono-kicker">jat9nn@sit-nagpur:~</span>
        <button type="button" class="icon-btn" id="term-close-btn" aria-label="Close Terminal">✕</button>
      </div>
      <div class="term-output" id="term-output">
        <p><span class="term-prompt">$</span> whoami</p>
        <p class="term-muted">Jatin Shete (@jat9nn) — B.Tech CSE @ SIT Nagpur · Software Dev &amp; Cybersecurity</p>
        <p class="term-muted">Type <code>help</code> for commands (<code>profile</code>, <code>skills</code>, <code>books</code>, <code>music</code>, <code>links</code>, <code>clear</code>).</p>
      </div>
      <form class="term-input-row" id="term-form">
        <span class="term-prompt">$</span>
        <input type="text" id="term-input" placeholder="Type a command..." autocomplete="off" />
      </form>
    </div>
  `;
  document.body.appendChild(termModal);

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  /* ---------- Winter Snowfall Overlay + Toggle ---------- */
  const SNOW_ICON_SVG =
    '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M9 2v14M2 9h14M4 4l10 10M14 4L4 14"/></svg>';
  const SUN_ICON_SVG =
    '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="3.4"/><path d="M9 1.8v1.6M9 14.6v1.6M1.8 9h1.6M14.6 9h1.6M3.9 3.9l1.15 1.15M12.95 12.95l1.15 1.15M14.1 3.9l-1.15 1.15M5.05 12.95L3.9 14.1"/></svg>';
  const MOON_ICON_SVG =
    '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 10.6A5.8 5.8 0 1 1 7.4 3.5a4.6 4.6 0 0 0 7.1 7.1z"/></svg>';

  const snowCanvas = document.createElement("canvas");
  snowCanvas.id = "snow-canvas";
  snowCanvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(snowCanvas);

  const navActions = document.querySelector(".nav-actions");
  const themeToggleEl = document.getElementById("theme-toggle");
  let snowBtn = null;
  if (navActions) {
    snowBtn = document.createElement("button");
    snowBtn.type = "button";
    snowBtn.className = "icon-btn";
    snowBtn.id = "snow-toggle";
    snowBtn.innerHTML = SNOW_ICON_SVG;
    snowBtn.title = "Toggle Winter Snow";
    snowBtn.setAttribute("aria-label", "Toggle Winter Snow");
    navActions.insertBefore(snowBtn, themeToggleEl || null);
  }

  let snowEnabled = (() => {
    try {
      const saved = localStorage.getItem("jat9nn-snow");
      if (saved === "off") return false;
      if (saved === "on") return true;
    } catch {
      // Ignore storage errors
    }
    return cfg.snow?.enabledByDefault !== false;
  })();

  const flakes = [];
  const flakeCount = cfg.snow?.flakeCount || 55;
  let snowRaf = null;

  function initFlakes(w, h) {
    flakes.length = 0;
    for (let i = 0; i < flakeCount; i += 1) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        speedY: 0.35 + Math.random() * 0.85,
        speedX: -0.25 + Math.random() * 0.5,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
    if (flakes.length === 0) {
      initFlakes(snowCanvas.width, snowCanvas.height);
    }
  }

  function renderSnow() {
    snowRaf = null;
    if (!snowEnabled || document.hidden) return;
    const ctx = snowCanvas.getContext("2d");
    const w = snowCanvas.width;
    const h = snowCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const isLight = root.getAttribute("data-theme") === "light";

    for (const f of flakes) {
      f.phase += 0.015;
      f.y += f.speedY;
      f.x += f.speedX + Math.sin(f.phase) * 0.28;

      if (f.y > h + 6) {
        f.y = -6;
        f.x = Math.random() * w;
      }
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = isLight
        ? `rgba(56, 130, 200, ${f.alpha * 0.65})`
        : `rgba(226, 240, 255, ${f.alpha})`;
      ctx.fill();
    }

    snowRaf = requestAnimationFrame(renderSnow);
  }

  function syncSnowState() {
    snowCanvas.hidden = !snowEnabled;
    if (snowBtn) {
      snowBtn.classList.toggle("snow-on", snowEnabled);
      snowBtn.setAttribute("aria-pressed", String(snowEnabled));
    }
    if (snowEnabled && !document.hidden) {
      resizeSnow();
      if (!snowRaf) snowRaf = requestAnimationFrame(renderSnow);
    } else if (snowRaf) {
      cancelAnimationFrame(snowRaf);
      snowRaf = null;
    }
  }

  document.addEventListener("visibilitychange", syncSnowState);

  window.addEventListener("resize", resizeSnow);
  if (snowBtn) {
    snowBtn.addEventListener("click", () => {
      snowEnabled = !snowEnabled;
      try {
        localStorage.setItem("jat9nn-snow", snowEnabled ? "on" : "off");
      } catch {
        // Ignore storage errors
      }
      syncSnowState();
      showToast(snowEnabled ? "Winter snow on" : "Winter snow off");
    });
  }
  syncSnowState();

  /* ---------- Live IST Schedule Status ---------- */
  function parseHHMM(str) {
    const [hh, mm] = String(str || "00:00").split(":").map(Number);
    return (hh % 24) * 60 + (mm || 0);
  }

  function getIstMinutes() {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: cfg.profile?.timezone || "Asia/Kolkata",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
      }).formatToParts(new Date());
      const h = Number(parts.find((p) => p.type === "hour")?.value || 0) % 24;
      const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
      return h * 60 + m;
    } catch {
      const now = new Date();
      return now.getHours() * 60 + now.getMinutes();
    }
  }

  function getCurrentScheduleStatus() {
    const mins = getIstMinutes();
    const entries = Array.isArray(cfg.liveSchedule) ? cfg.liveSchedule : [];
    for (const item of entries) {
      const start = parseHHMM(item.start);
      const end = parseHHMM(item.end);
      const inRange = start <= end
        ? mins >= start && mins < end
        : mins >= start || mins < end;
      if (inRange) return item;
    }
    return cfg.defaultScheduleStatus || { label: "Awake · Building & Learning", state: "active" };
  }

  function updateLiveScheduleStatus() {
    const status = getCurrentScheduleStatus();
    const heroStatusEl = document.getElementById("hero-live-status");
    const heroDotEl = document.getElementById("hero-status-dot");
    if (heroStatusEl) heroStatusEl.textContent = `${status.label} · SIT Nagpur`;
    if (heroDotEl) heroDotEl.dataset.state = status.state;

    const statsStatusEl = document.getElementById("stats-live-status");
    const statsDotEl = document.getElementById("stats-status-dot");
    if (statsStatusEl) statsStatusEl.textContent = `Live Status (IST): ${status.label}`;
    if (statsDotEl) statsDotEl.dataset.state = status.state;

    const contactStatusEl = document.getElementById("contact-live-status");
    const contactDotEl = document.getElementById("contact-status-dot");
    if (contactStatusEl) contactStatusEl.textContent = `${status.label} · Open to collaborations & internships`;
    if (contactDotEl) contactDotEl.dataset.state = status.state;
  }

  updateLiveScheduleStatus();
  setInterval(updateLiveScheduleStatus, 30000);

  /* ---------- Theme Toggle ---------- */
  const THEME_STORAGE_KEY = "jat9nn-portfolio-theme";
  const themeBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");

  function applyTheme(theme) {
    const isLight = theme === "light";
    const nextLabel = `Switch to ${isLight ? "Dark" : "Light"} Mode`;
    root.setAttribute("data-theme", theme);
    if (themeIcon) themeIcon.innerHTML = isLight ? MOON_ICON_SVG : SUN_ICON_SVG;
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(isLight));
      themeBtn.setAttribute("aria-label", nextLabel);
      themeBtn.setAttribute("title", nextLabel);
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }

  function getToggleOrigin(origin) {
    if (origin && typeof origin.x === "number" && typeof origin.y === "number") {
      return { x: origin.x, y: origin.y };
    }
    const target =
      origin && origin.currentTarget instanceof HTMLElement
        ? origin.currentTarget
        : origin instanceof HTMLElement
          ? origin
          : themeBtn;
    if (target) {
      const rect = target.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
    }
    return { x: window.innerWidth - 48, y: 28 };
  }

  function toggleTheme(origin) {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typeof document.startViewTransition !== "function" || prefersReducedMotion) {
      applyTheme(next);
      return;
    }

    const { x, y } = getToggleOrigin(origin);
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      applyTheme(next);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Ignore aborted transitions from rapid clicks
      });
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      return null;
    }
  })();
  applyTheme(savedTheme === "light" ? "light" : "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", (e) => {
      toggleTheme(e);
    });
  }

  /* ---------- Mobile Menu Drawer ---------- */
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const opening = mobileDrawer.hidden;
      mobileDrawer.hidden = !opening;
      mobileMenuBtn.setAttribute("aria-expanded", String(opening));
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Hero Page Features ---------- */
  const canvas = document.getElementById("hero-banner-canvas");
  const pauseBtn = document.getElementById("banner-pause-btn");
  const bannerReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let bannerPaused = bannerReducedMotion;
  let bannerPhase = 0;
  let bannerRaf = null;

  if (canvas) {
    const drawBannerFrame = () => {
      const ctx = canvas.getContext("2d");
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.floor(rect.width * dpr);
      const nextH = Math.floor(rect.height * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const isLight = root.getAttribute("data-theme") === "light";
      const lineColor = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(255, 255, 255, 0.12)";
      const accentColor = isLight ? "rgba(2, 132, 199, 0.35)" : "rgba(56, 189, 248, 0.35)";

      for (let row = 0; row < 5; row += 1) {
        ctx.beginPath();
        ctx.strokeStyle = row === 2 ? accentColor : lineColor;
        ctx.lineWidth = row === 2 ? 1.4 : 1;
        for (let x = 0; x <= w; x += 12) {
          const y =
            h * (0.28 + row * 0.12) +
            Math.sin(x * 0.015 + bannerPhase + row * 0.7) * 14 +
            Math.cos(x * 0.008 - bannerPhase * 0.6) * 6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const tickBanner = () => {
      bannerRaf = null;
      if (bannerPaused || document.hidden) return;
      bannerPhase += 0.014;
      drawBannerFrame();
      bannerRaf = requestAnimationFrame(tickBanner);
    };

    const syncBannerLoop = () => {
      if (bannerPaused || document.hidden) {
        if (bannerRaf) {
          cancelAnimationFrame(bannerRaf);
          bannerRaf = null;
        }
        drawBannerFrame();
      } else if (!bannerRaf) {
        bannerRaf = requestAnimationFrame(tickBanner);
      }
    };

    document.addEventListener("visibilitychange", syncBannerLoop);
    window.addEventListener("resize", drawBannerFrame);
    syncBannerLoop();

    if (pauseBtn) {
      pauseBtn.textContent = bannerPaused ? "▶" : "||";
      pauseBtn.setAttribute("aria-pressed", String(bannerPaused));
      pauseBtn.addEventListener("click", () => {
        bannerPaused = !bannerPaused;
        pauseBtn.textContent = bannerPaused ? "▶" : "||";
        pauseBtn.setAttribute("aria-pressed", String(bannerPaused));
        syncBannerLoop();
      });
    }
  } else if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      bannerPaused = !bannerPaused;
      pauseBtn.textContent = bannerPaused ? "▶" : "||";
      pauseBtn.setAttribute("aria-pressed", String(bannerPaused));
    });
  }

  const avatarBtn = document.getElementById("hero-avatar-btn");
  if (avatarBtn) {
    avatarBtn.addEventListener("click", () => avatarBtn.classList.toggle("flipped"));
  }

  const roleEl = document.getElementById("rotating-role");
  if (roleEl) {
    const roles = cfg.roles?.length ? cfg.roles : ["Software Developer", "Cybersecurity Enthusiast"];
    let roleIndex = 0;
    setInterval(() => {
      if (document.hidden) return;
      roleEl.classList.add("role-switching");
      setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        roleEl.textContent = roles[roleIndex];
        roleEl.classList.remove("role-switching");
      }, 200);
    }, 3000);
  }

  const clockEl = document.getElementById("hero-clock");
  if (clockEl) {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: cfg.profile?.timezone || "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date());
        clockEl.textContent = `${formatted} IST`;
      } catch {
        clockEl.textContent = "IST +5:30";
      }
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ---------- Minimal Apple Music Now Playing ---------- */
  const nowPlayingEl = document.getElementById("now-playing");
  if (nowPlayingEl) {
    const npTitle = document.getElementById("now-playing-title");
    const npSub = document.getElementById("now-playing-sub");
    const npArt = document.getElementById("now-playing-art");
    const npGlyph = document.getElementById("now-playing-glyph");
    const npRow = document.getElementById("now-playing-row");
    const serviceName = cfg.music?.serviceName || "Apple Music";

    function renderNowPlaying(track) {
      const playing = Boolean(track && track.isPlaying && track.title);
      nowPlayingEl.classList.toggle("is-playing", playing);
      if (playing) {
        npTitle.textContent = track.title;
        npSub.textContent = track.artist || serviceName;
        if (track.albumArtUrl && npArt) {
          npArt.src = track.albumArtUrl;
          npArt.hidden = false;
          if (npGlyph) npGlyph.style.display = "none";
        } else if (npArt) {
          npArt.hidden = true;
          if (npGlyph) npGlyph.style.display = "";
        }
        if (track.songUrl && npRow) {
          npRow.style.cursor = "pointer";
          npRow.onclick = () => window.open(track.songUrl, "_blank", "noopener");
        }
      } else {
        npTitle.textContent = "Not Playing";
        npSub.textContent = serviceName;
        if (npArt) npArt.hidden = true;
        if (npGlyph) npGlyph.style.display = "";
        if (npRow) {
          npRow.style.cursor = "";
          npRow.onclick = null;
        }
      }
    }

    async function fetchNowPlaying() {
      if (document.hidden) return;
      const apiUrl = cfg.music?.nowPlayingApiUrl;
      const lfmUser = cfg.music?.lastFmUser;
      const lfmKey = cfg.music?.lastFmApiKey;

      if (apiUrl) {
        try {
          const res = await fetch(apiUrl);
          if (res.ok) {
            const data = await res.json();
            renderNowPlaying(data);
            return;
          }
        } catch {
          // Fall through to idle
        }
      } else if (lfmUser && lfmKey) {
        try {
          const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(
            lfmUser
          )}&api_key=${encodeURIComponent(lfmKey)}&format=json&limit=1`;
          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            const recent = data?.recenttracks?.track?.[0];
            const isNowPlaying = Boolean(recent?.["@attr"]?.nowplaying === "true");
            const art = recent?.image?.find((i) => i.size === "medium")?.["#text"] || "";
            renderNowPlaying(
              isNowPlaying
                ? {
                    isPlaying: true,
                    title: recent.name,
                    artist: recent.artist?.["#text"] || serviceName,
                    albumArtUrl: art,
                    songUrl: recent.url || "",
                  }
                : null
            );
            return;
          }
        } catch {
          // Fall through to idle
        }
      }

      renderNowPlaying(null);
    }

    fetchNowPlaying();
    const pollMs = Math.max(15000, Number(cfg.music?.pollIntervalMs) || 30000);
    setInterval(fetchNowPlaying, pollMs);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) fetchNowPlaying();
    });
  }

  /* ---------- Animesh-Style Vinyl Music UI ("HOME" Real Audio + Spotify Bar) ---------- */
  const musicCard = document.getElementById("music-card");
  const playBtn = document.getElementById("music-play-btn");
  if (musicCard && playBtn) {
    const playIcon = document.getElementById("play-icon");
    const restartBtn = document.getElementById("music-restart-btn");
    const spotifyToggleBtn = document.getElementById("music-spotify-toggle");
    const spotifyWrap = document.getElementById("spotify-embed-wrap");
    const spotifySlot = document.getElementById("spotify-embed-slot");
    const musicStatusLabel = document.getElementById("music-status-label");
    const seekEl = document.getElementById("music-seek");
    const curTimeEl = document.getElementById("music-current-time");
    const durTimeEl = document.getElementById("music-duration");
    const audioEl = document.getElementById("local-audio");

    const primarySrc = cfg.music?.localAudioUrl || cfg.music?.audioStreamUrl || "";
    if (primarySrc) {
      audioEl.src = primarySrc;
      audioEl.preload = "none";
    }

    let isPlaying = false;
    let barCollapsed = false;
    let spotifyController = null;
    let spotifyBarPlaying = false;
    let isSeeking = false;
    let triedRefreshLookup = false;

    const fmtTime = (sec) => {
      if (!Number.isFinite(sec) || sec < 0) return "00:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const setPlayingState = (next) => {
      isPlaying = next;
      musicCard.classList.toggle("is-playing", next);
      playIcon.textContent = next ? "❚❚" : "▶";
      playBtn.setAttribute("aria-pressed", String(next));
      musicStatusLabel.textContent = next ? "Now playing · Home" : "Paused · Favorite";
    };

    async function refreshStreamUrlAndPlay(autoPlay = false) {
      if (triedRefreshLookup || !cfg.music?.itunesLookupUrl) return false;
      triedRefreshLookup = true;
      try {
        const res = await fetch(cfg.music.itunesLookupUrl);
        const data = await res.json();
        const freshUrl = data?.results?.[0]?.previewUrl;
        if (freshUrl) {
          audioEl.src = freshUrl;
          if (autoPlay) await audioEl.play();
          return true;
        }
      } catch {
        // Ignore lookup error
      }
      return false;
    }

    const mountFallbackIframe = () => {
      if (!spotifySlot || spotifySlot.querySelector("iframe")) return;
      const iframe = document.createElement("iframe");
      iframe.src = cfg.music?.spotifyEmbedUrl || "";
      iframe.title = "HOME — Jokhay, Umair, Talha Anjum, Talhah Yunus on Spotify";
      iframe.width = "100%";
      iframe.height = "152";
      iframe.frameBorder = "0";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      spotifySlot.appendChild(iframe);
    };

    // Keep the Spotify Bar mounted cleanly; pause HTML5 audio if user starts Spotify Bar directly
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      if (!spotifySlot || spotifyController) return;
      spotifySlot.innerHTML = "";
      IFrameAPI.createController(
        spotifySlot,
        {
          width: "100%",
          height: "152",
          uri: cfg.music?.spotifyUri || "spotify:track:1lKjz4ecFHCydf5LHuKJyh",
        },
        (controller) => {
          spotifyController = controller;
          controller.addListener("playback_update", (e) => {
            spotifyBarPlaying = Boolean(e?.data && !e.data.isPaused);
            if (spotifyBarPlaying && !audioEl.paused) {
              audioEl.pause();
            }
          });
        }
      );
    };

    const apiScript = document.createElement("script");
    apiScript.src = "https://open.spotify.com/embed/iframe-api/v1";
    apiScript.async = true;
    document.head.appendChild(apiScript);

    setTimeout(() => {
      if (!spotifyController && spotifySlot && !spotifySlot.querySelector("iframe")) {
        mountFallbackIframe();
      }
    }, 4000);

    playBtn.addEventListener("click", async () => {
      if (!audioEl.src) {
        await refreshStreamUrlAndPlay(true);
        return;
      }

      if (audioEl.paused) {
        if (spotifyController && spotifyBarPlaying) {
          Promise.resolve(spotifyController.pause()).catch(() => {});
        }
        try {
          await audioEl.play();
        } catch {
          const recovered = await refreshStreamUrlAndPlay(true);
          if (!recovered) showToast("Unable to play audio stream");
        }
      } else {
        audioEl.pause();
      }
    });

    spotifyToggleBtn.addEventListener("click", () => {
      barCollapsed = !barCollapsed;
      spotifyWrap.classList.toggle("collapsed", barCollapsed);
      spotifyToggleBtn.textContent = barCollapsed ? "Show Bar" : "Hide Bar";
    });

    restartBtn.addEventListener("click", () => {
      audioEl.currentTime = 0;
      seekEl.value = "0";
      curTimeEl.textContent = "00:00";
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
      }
    });

    audioEl.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(audioEl.duration)) {
        durTimeEl.textContent = fmtTime(audioEl.duration);
      }
    });

    audioEl.addEventListener("play", () => setPlayingState(true));
    audioEl.addEventListener("pause", () => setPlayingState(false));
    audioEl.addEventListener("ended", () => {
      setPlayingState(false);
      seekEl.value = "0";
      curTimeEl.textContent = "00:00";
    });

    audioEl.addEventListener("error", () => {
      refreshStreamUrlAndPlay(false);
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!audioEl.duration || isSeeking) return;
      seekEl.value = String((audioEl.currentTime / audioEl.duration) * 100);
      curTimeEl.textContent = fmtTime(audioEl.currentTime);
    });

    seekEl.addEventListener("pointerdown", () => { isSeeking = true; });
    seekEl.addEventListener("pointerup", () => { isSeeking = false; });
    seekEl.addEventListener("input", () => {
      if (!audioEl.duration) return;
      audioEl.currentTime = (Number(seekEl.value) / 100) * audioEl.duration;
      curTimeEl.textContent = fmtTime(audioEl.currentTime);
    });
  }

  /* ---------- Utilities Category Filter + Interactive Synth ---------- */
  const filterTabs = document.querySelectorAll(".filter-tab");
  const filterItems = document.querySelectorAll(".utility-card, .stack-pill");
  const stackGroups = document.querySelectorAll(".stack-group");
  if (filterTabs.length && filterItems.length) {
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.filter;
        filterTabs.forEach((t) => t.classList.toggle("active", t === tab));
        filterItems.forEach((item) => {
          item.hidden = cat !== "all" && item.dataset.category !== cat;
        });
        stackGroups.forEach((group) => {
          group.hidden = cat !== "all" && group.dataset.group !== cat;
        });
      });
    });
  }

  const interactivePills = document.querySelectorAll("button.stack-pill");
  if (interactivePills.length) {
    const soundBtn = document.getElementById("stack-sound-toggle");
    const inspector = document.getElementById("stack-inspector");
    const inspDot = document.getElementById("inspector-dot");
    const inspName = document.getElementById("inspector-name");
    const inspNote = document.getElementById("inspector-note");

    let soundEnabled = true;
    let audioCtx = null;

    function playChime(freq) {
      if (!soundEnabled || !freq) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } catch {
        // Ignore blocked autoplay
      }
    }

    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundBtn.setAttribute("aria-pressed", String(soundEnabled));
        const label = soundBtn.querySelector("span");
        if (label) label.textContent = soundEnabled ? "Sound On" : "Muted";
      });
    }

    function activatePill(pill, withSound) {
      const accent = pill.dataset.accent || "#f4f4f5";
      const name = pill.querySelector("span")?.textContent || pill.textContent.trim();
      const note = pill.dataset.note || "";
      const freq = Number(pill.dataset.freq || 440);

      interactivePills.forEach((p) => p.classList.toggle("is-active", p === pill));
      if (inspDot) {
        inspDot.style.backgroundColor = accent;
        inspDot.style.boxShadow = `0 0 10px ${accent}`;
      }
      if (inspName) inspName.textContent = name;
      if (inspNote) inspNote.textContent = note;
      if (inspector) inspector.style.borderColor = accent;
      if (withSound) playChime(freq);
    }

    interactivePills.forEach((pill) => {
      const accent = pill.dataset.accent;
      if (accent) pill.style.setProperty("--pill-accent", accent);
      pill.addEventListener("mouseenter", () => activatePill(pill, true));
      pill.addEventListener("focus", () => activatePill(pill, false));
      pill.addEventListener("click", () => activatePill(pill, true));
    });
  }

  /* ---------- Live Data Sync (Visitors, GitHub, X, LinkedIn) ---------- */
  const visitorCountEl = document.getElementById("visitor-count");
  const footerVisitorEl = document.getElementById("footer-visitor-count");
  const visitorBadgeEl = document.getElementById("visitor-badge");
  const visitorNoteEl = document.getElementById("visitor-note");

  const ghReposCountEl = document.getElementById("gh-repos-count");
  const ghLatestEventEl = document.getElementById("gh-latest-event");
  const ghBadgeEl = document.getElementById("gh-badge");
  const ghFollowersEl = document.getElementById("gh-followers");
  const ghFollowingEl = document.getElementById("gh-following");
  const ghContribSummaryEl = document.getElementById("gh-contrib-summary");
  const ghHeatmapEl = document.getElementById("gh-heatmap");
  const projectsGridEl = document.getElementById("projects-grid");

  const xCopyEl = document.getElementById("x-copy");
  const xDateEl = document.getElementById("x-date");
  const xBadgeEl = document.getElementById("x-badge");

  const liEmbedWrap = document.getElementById("li-embed-container");
  const liCopyEl = document.getElementById("li-copy");
  const liDateEl = document.getElementById("li-date");
  const liBadgeEl = document.getElementById("li-badge");

  async function fetchJson(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function fetchCachedJson(key, url, ttlMs = 300000) {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.ts < ttlMs) return parsed.data;
      }
    } catch {
      // Ignore cache errors
    }
    const data = await fetchJson(url);
    try {
      sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // Ignore cache write errors
    }
    return data;
  }

  function localVisitCount() {
    try {
      const current = Number(localStorage.getItem("jat9nn_portfolio_visits") || "0");
      if (!sessionStorage.getItem("jat9nn_portfolio_session")) {
        const next = current + 1;
        localStorage.setItem("jat9nn_portfolio_visits", String(next));
        sessionStorage.setItem("jat9nn_portfolio_session", "1");
        return next;
      }
      return Math.max(current, 1);
    } catch {
      return 1;
    }
  }

  let hasHitVisitorApi = false;
  async function syncVisitors() {
    const apiUrl = cfg.live?.visitorApiUrl;
    if (apiUrl) {
      try {
        const url = hasHitVisitorApi ? apiUrl.replace(/\/up$/, "") : apiUrl;
        const data = await fetchJson(url);
        const count = data.count ?? data.value ?? data.visits;
        if (typeof count === "number") {
          hasHitVisitorApi = true;
          if (visitorCountEl) visitorCountEl.textContent = count.toLocaleString();
          if (footerVisitorEl) footerVisitorEl.textContent = count.toLocaleString();
          if (visitorBadgeEl) {
            visitorBadgeEl.textContent = "LIVE API";
            visitorBadgeEl.classList.add("active-live");
          }
          if (visitorNoteEl) visitorNoteEl.textContent = "Global live counter";
          return;
        }
      } catch {
        // Fallback to local session count
      }
    }
    const localCount = localVisitCount();
    if (visitorCountEl) visitorCountEl.textContent = String(localCount);
    if (footerVisitorEl) footerVisitorEl.textContent = String(localCount);
    if (visitorBadgeEl) visitorBadgeEl.textContent = "SESSION";
    if (visitorNoteEl) visitorNoteEl.textContent = "Browser counter (add visitorApiUrl for global)";
  }

  function renderHeatmap(cells) {
    if (!ghHeatmapEl) return;
    ghHeatmapEl.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (const item of cells) {
      const sq = document.createElement("span");
      sq.className = "hm-cell";
      sq.dataset.level = String(item.level ?? 0);
      if (item.date) sq.title = `${item.count ?? 0} contributions on ${item.date}`;
      fragment.appendChild(sq);
    }
    ghHeatmapEl.appendChild(fragment);
  }

  const EXT_ARROW_SVG =
    '<svg class="ext-arrow" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L8.5 3.5M4.5 3.5h4v4"/></svg>';

  const GLOBE_ICON_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  const GH_ICON_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>';

  function renderFeaturedProjects(items) {
    if (!projectsGridEl || !Array.isArray(items) || items.length === 0) return false;
    projectsGridEl.innerHTML = "";

    for (const proj of items) {
      const card = document.createElement("article");
      card.className = "showcase-card";

      const media = document.createElement("a");
      media.className = `showcase-media grad-${proj.gradient || "blue"}`;
      media.href = proj.liveUrl || proj.githubUrl || "#";
      media.target = "_blank";
      media.rel = "noopener noreferrer";
      if (proj.image) {
        const img = document.createElement("img");
        img.src = proj.image;
        img.alt = `${proj.name} preview`;
        img.loading = "lazy";
        media.appendChild(img);
      }

      const body = document.createElement("div");
      body.className = "showcase-body";

      const head = document.createElement("div");
      head.className = "showcase-head";
      const h3 = document.createElement("h3");
      h3.textContent = proj.name;
      const status = document.createElement("span");
      status.className = "live-status";
      status.innerHTML = `<span class="live-dot-sm" aria-hidden="true"></span>${proj.status || "Live"}`;
      head.append(h3, status);

      const sub = document.createElement("p");
      sub.className = "showcase-sub";
      sub.textContent = proj.subtitle || "";

      const desc = document.createElement("p");
      desc.className = "showcase-desc";
      desc.textContent = proj.description || "";

      const foot = document.createElement("div");
      foot.className = "showcase-foot";

      const tagsWrap = document.createElement("div");
      tagsWrap.className = "showcase-tags";
      for (const tag of proj.tags || []) {
        const span = document.createElement("span");
        span.textContent = tag;
        tagsWrap.appendChild(span);
      }

      const icons = document.createElement("div");
      icons.className = "showcase-icons";
      if (proj.liveUrl) {
        const liveA = document.createElement("a");
        liveA.href = proj.liveUrl;
        liveA.target = "_blank";
        liveA.rel = "noopener noreferrer";
        liveA.title = "Live Site";
        liveA.setAttribute("aria-label", `${proj.name} Live`);
        liveA.innerHTML = GLOBE_ICON_SVG;
        icons.appendChild(liveA);
      }
      if (proj.githubUrl) {
        const ghA = document.createElement("a");
        ghA.href = proj.githubUrl;
        ghA.target = "_blank";
        ghA.rel = "noopener noreferrer";
        ghA.title = "GitHub Repository";
        ghA.setAttribute("aria-label", `${proj.name} GitHub`);
        ghA.innerHTML = GH_ICON_SVG;
        icons.appendChild(ghA);
      }

      foot.append(tagsWrap, icons);
      body.append(head, sub, desc, foot);
      card.append(media, body);
      projectsGridEl.appendChild(card);
    }

    return true;
  }

  function renderProjects(repos, user) {
    if (!projectsGridEl) return;
    projectsGridEl.innerHTML = "";
    if (!Array.isArray(repos) || repos.length === 0) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="card-top">
          <span class="mono-kicker">@${user}</span>
          <span class="badge-live">PUBLIC REPOS: 0</span>
        </div>
        <h3>Projects Coming Soon</h3>
        <p>Actively architecting and testing real-world builds in software development and cybersecurity.</p>
      `;
      projectsGridEl.appendChild(card);
      return;
    }

    for (const repo of repos) {
      const card = document.createElement("article");
      card.className = "card";

      const top = document.createElement("div");
      top.className = "card-top";
      const kicker = document.createElement("span");
      kicker.className = "mono-kicker";
      kicker.textContent = repo.language || "Code";
      const stars = document.createElement("span");
      stars.className = "badge-live";
      stars.textContent = `★ ${repo.stargazers_count ?? 0}`;
      top.append(kicker, stars);

      const h3 = document.createElement("h3");
      const link = document.createElement("a");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = repo.name;
      link.insertAdjacentHTML("beforeend", EXT_ARROW_SVG);
      h3.appendChild(link);

      const p = document.createElement("p");
      p.textContent = repo.description || "Repository hosted on GitHub.";

      card.append(top, h3, p);
      projectsGridEl.appendChild(card);
    }
  }

  async function syncGitHub(forceRefresh = false) {
    const hasFeaturedProjects =
      Array.isArray(cfg.featuredProjects) && cfg.featuredProjects.length > 0;
    const needsGhStats = Boolean(ghReposCountEl || ghHeatmapEl);
    const needsProjects = Boolean(projectsGridEl) && !hasFeaturedProjects;

    if (projectsGridEl && hasFeaturedProjects) {
      renderFeaturedProjects(cfg.featuredProjects);
    }

    if (!needsGhStats && !needsProjects) return;

    const user = cfg.profile?.githubUser || "Jat9nnXD";
    const loader = forceRefresh
      ? (k, u) => fetchJson(u).then((d) => { try { sessionStorage.setItem(k, JSON.stringify({ ts: Date.now(), data: d })); } catch {} return d; })
      : fetchCachedJson;

    if (ghReposCountEl || needsProjects) {
      const [profileRes, eventsRes, reposRes] = await Promise.allSettled([
        loader(`gh_profile_${user}`, `https://api.github.com/users/${user}`),
        ghReposCountEl ? loader(`gh_events_${user}`, `https://api.github.com/users/${user}/events/public?per_page=1`) : Promise.resolve([]),
        needsProjects ? loader(`gh_repos_${user}`, `https://api.github.com/users/${user}/repos?sort=updated&per_page=6`) : Promise.resolve([]),
      ]);

      if (profileRes.status === "fulfilled" && ghReposCountEl) {
        const profile = profileRes.value;
        ghReposCountEl.textContent = `${profile.public_repos ?? 0} repos`;
        if (ghFollowersEl) ghFollowersEl.textContent = `${profile.followers ?? 0} followers`;
        if (ghFollowingEl) ghFollowingEl.textContent = `${profile.following ?? 0} following · public`;
        if (ghBadgeEl) {
          ghBadgeEl.textContent = "LIVE API";
          ghBadgeEl.classList.add("active-live");
        }
      } else if (ghReposCountEl) {
        ghReposCountEl.textContent = `@${user}`;
      }

      if (eventsRes.status === "fulfilled" && ghLatestEventEl) {
        const events = eventsRes.value;
        if (Array.isArray(events) && events.length > 0) {
          const ev = events[0];
          const repoName = ev.repo?.name?.split("/")[1] || ev.repo?.name || user;
          ghLatestEventEl.textContent = `Latest: ${ev.type.replace("Event", "")} · ${repoName}`;
        } else {
          ghLatestEventEl.textContent = `Profile synced (@${user})`;
        }
      } else if (ghLatestEventEl) {
        ghLatestEventEl.textContent = "Public GitHub API rate limit or offline";
      }

      if (needsProjects && reposRes.status === "fulfilled") {
        renderProjects(reposRes.value, user);
      } else if (needsProjects && projectsGridEl) {
        renderProjects([], user);
      }
    }

    if (ghHeatmapEl && ghContribSummaryEl) {
      const tpl = cfg.live?.githubContribApiTemplate;
      if (tpl) {
        try {
          const data = await loader(`gh_contrib_${user}`, tpl.replace("{user}", encodeURIComponent(user)));
          const list = Array.isArray(data.contributions) ? data.contributions.slice(-364) : [];
          if (list.length > 0) {
            const total = data.total?.lastYear ?? list.reduce((a, b) => a + (b.count || 0), 0);
            ghContribSummaryEl.textContent = `${total} contributions in the last year`;
            renderHeatmap(list);
            return;
          }
        } catch {
          // Fallback below
        }
      }
      ghContribSummaryEl.textContent = `Recent activity grid (@${user})`;
      renderHeatmap(Array.from({ length: 364 }, () => ({ level: 0 })));
    }
  }

  async function syncX() {
    if (!xCopyEl) return;
    const fb = cfg.fallbackPosts?.x || {};
    if (cfg.live?.xFeedApiUrl) {
      try {
        const data = await fetchJson(cfg.live.xFeedApiUrl);
        const post = Array.isArray(data) ? data[0] : data;
        if (post?.text) {
          xCopyEl.textContent = post.text;
          if (xDateEl) xDateEl.textContent = post.date || "Live";
          if (xBadgeEl) {
            xBadgeEl.textContent = "LIVE API";
            xBadgeEl.classList.add("active-live");
          }
          return;
        }
      } catch {
        // Fallback
      }
    }
    xCopyEl.textContent = fb.text || "";
    xCopyEl.classList.remove("signal-reveal");
    void xCopyEl.offsetWidth;
    xCopyEl.classList.add("signal-reveal");
    if (xDateEl) xDateEl.textContent = fb.date || "@JatinSheteXD";
    if (xBadgeEl) xBadgeEl.textContent = "READY";
  }

  async function syncLinkedIn() {
    if (!liCopyEl) return;
    const fb = cfg.fallbackPosts?.linkedin || {};
    if (cfg.live?.linkedinEmbedUrn && liEmbedWrap) {
      liEmbedWrap.hidden = false;
      liCopyEl.hidden = true;
      if (!liEmbedWrap.querySelector("iframe")) {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.linkedin.com/embed/feed/update/${cfg.live.linkedinEmbedUrn}`;
        iframe.title = "LinkedIn Post Embed";
        iframe.style.width = "100%";
        iframe.style.height = "210px";
        iframe.style.border = "none";
        iframe.style.borderRadius = "8px";
        liEmbedWrap.appendChild(iframe);
      }
      if (liBadgeEl) {
        liBadgeEl.textContent = "LIVE EMBED";
        liBadgeEl.classList.add("active-live");
      }
      if (liDateEl) liDateEl.textContent = "Official LinkedIn Embed";
      return;
    }

    if (cfg.live?.linkedinFeedApiUrl) {
      try {
        const data = await fetchJson(cfg.live.linkedinFeedApiUrl);
        const post = Array.isArray(data) ? data[0] : data;
        if (post?.text) {
          liCopyEl.textContent = post.text;
          if (liDateEl) liDateEl.textContent = post.date || "Live";
          if (liBadgeEl) {
            liBadgeEl.textContent = "LIVE API";
            liBadgeEl.classList.add("active-live");
          }
          return;
        }
      } catch {
        // Fallback
      }
    }

    if (liEmbedWrap) liEmbedWrap.hidden = true;
    liCopyEl.hidden = false;
    liCopyEl.textContent = fb.text || "";
    liCopyEl.classList.remove("signal-reveal");
    void liCopyEl.offsetWidth;
    liCopyEl.classList.add("signal-reveal");
    if (liDateEl) liDateEl.textContent = fb.date || "in/jatinshete";
    if (liBadgeEl) liBadgeEl.textContent = "READY";
  }

  async function syncAll(manual = false) {
    await Promise.all([syncVisitors(), syncGitHub(manual), syncX(), syncLinkedIn()]);
    if (manual) showToast("Synced live signals");
  }

  syncAll(false);
  const syncAllBtn = document.getElementById("sync-all-btn");
  if (syncAllBtn) {
    syncAllBtn.addEventListener("click", () => syncAll(true));
  }

  /* ---------- Command Palette (⌘K) ---------- */
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");

  const cmdActions = [
    { label: "Home (Hero)", hint: "index.html", run: () => { window.location.href = "index.html"; } },
    { label: "About", hint: "about.html", run: () => { window.location.href = "about.html"; } },
    { label: "Stats & Live Signals", hint: "stats.html", run: () => { window.location.href = "stats.html"; } },
    { label: "Utilities & Stack", hint: "utilities.html", run: () => { window.location.href = "utilities.html"; } },
    { label: "Books", hint: "books.html", run: () => { window.location.href = "books.html"; } },
    { label: "Certificates & Trajectory", hint: "certificates.html", run: () => { window.location.href = "certificates.html"; } },
    { label: "Projects", hint: "projects.html", run: () => { window.location.href = "projects.html"; } },
    { label: "Contact / Let's Talk", hint: "contact.html", run: () => { window.location.href = "contact.html"; } },
    { label: "Toggle Light / Dark Theme", hint: "Theme", run: () => themeBtn && themeBtn.click() },
    { label: "Toggle Cat Companion", hint: "Cursor", run: () => { if (typeof window.toggleCatCompanion === "function") { const on = window.toggleCatCompanion(); showToast(on ? "Cat companion on" : "Cat companion off"); } } },
    { label: "Open Terminal", hint: ">_", run: () => openTerminal() },
    { label: "Open GitHub (@Jat9nnXD)", hint: "External", run: () => window.open(cfg.profile.githubUrl, "_blank", "noopener") },
    { label: "Copy Email (jat9nn@gmail.com)", hint: "Clipboard", run: () => copyEmail() },
  ];
  if (playBtn) {
    cmdActions.splice(8, 0, { label: "Play / Open HOME Song", hint: "Music", run: () => playBtn.click() });
  }

  function renderCmdList(query = "") {
    const q = query.trim().toLowerCase();
    const matches = cmdActions.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
    cmdList.innerHTML = "";
    if (matches.length === 0) {
      const li = document.createElement("li");
      li.className = "cmd-empty";
      const p = document.createElement("p");
      p.textContent = `No commands matching "${query.trim()}"`;
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "cmd-empty-btn";
      resetBtn.textContent = "Clear search";
      resetBtn.addEventListener("click", () => {
        cmdInput.value = "";
        renderCmdList("");
        cmdInput.focus();
      });
      li.append(p, resetBtn);
      cmdList.appendChild(li);
      return;
    }
    for (const item of matches) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item";
      btn.innerHTML = `<span>${item.label}</span><span>${item.hint}</span>`;
      btn.addEventListener("click", () => {
        closeCmdModal();
        item.run();
      });
      li.appendChild(btn);
      cmdList.appendChild(li);
    }
  }

  function openCmdModal() {
    cmdModal.hidden = false;
    cmdInput.value = "";
    renderCmdList("");
    setTimeout(() => cmdInput.focus(), 20);
  }

  function closeCmdModal() {
    cmdModal.hidden = true;
  }

  const cmdOpenBtn = document.getElementById("cmd-open-btn");
  if (cmdOpenBtn) cmdOpenBtn.addEventListener("click", openCmdModal);
  document.getElementById("cmd-close-btn").addEventListener("click", closeCmdModal);
  cmdInput.addEventListener("input", () => renderCmdList(cmdInput.value));
  cmdModal.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmdModal();
  });

  /* ---------- Interactive Terminal (>_) ---------- */
  const termOutput = document.getElementById("term-output");
  const termForm = document.getElementById("term-form");
  const termInput = document.getElementById("term-input");

  function openTerminal() {
    termModal.hidden = false;
    setTimeout(() => termInput.focus(), 20);
  }

  function closeTerminal() {
    termModal.hidden = true;
  }

  const termOpenBtn = document.getElementById("terminal-open-btn");
  if (termOpenBtn) termOpenBtn.addEventListener("click", openTerminal);
  document.getElementById("term-close-btn").addEventListener("click", closeTerminal);
  termModal.addEventListener("click", (e) => {
    if (e.target === termModal) closeTerminal();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal.hidden) openCmdModal();
      else closeCmdModal();
    } else if (e.key === "Escape") {
      closeCmdModal();
      closeTerminal();
    }
  });

  function printTerm(text, muted = true) {
    const p = document.createElement("p");
    if (muted) p.className = "term-muted";
    p.textContent = text;
    termOutput.appendChild(p);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  termForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = termInput.value.trim();
    if (!raw) return;
    termInput.value = "";

    const cmdLine = document.createElement("p");
    const promptSpan = document.createElement("span");
    promptSpan.className = "term-prompt";
    promptSpan.textContent = "$";
    cmdLine.append(promptSpan, ` ${raw}`);
    termOutput.appendChild(cmdLine);

    const cmd = raw.toLowerCase();
    if (cmd === "help") {
      printTerm("Commands: help, profile, skills, books, music, links, clear");
    } else if (cmd === "profile") {
      printTerm("Jatin Shete (@jat9nn) · B.Tech CSE @ SIT Nagpur · 0x4A6174696E");
    } else if (cmd === "skills") {
      printTerm("HTML5, CSS3, C Programming, Git & GitHub, Software Dev, Cybersecurity");
    } else if (cmd === "books") {
      printTerm("Ikigai | Don't Believe Everything You Think | Think Straight | Habits of the Disciplined | The Power of Positive Thinking | The Art of Laziness");
    } else if (cmd === "music") {
      printTerm("HOME — Jokhay, Umair, Talha Anjum, Talhah Yunus (DESIGNERR)");
    } else if (cmd === "links") {
      printTerm("GitHub: github.com/Jat9nnXD | LinkedIn: in/jatinshete | X: @JatinSheteXD");
    } else if (cmd === "clear") {
      termOutput.innerHTML = "";
    } else {
      printTerm(`Command not found: ${raw}. Try 'help'.`);
    }
  });

  /* ---------- Particle Burst Helper (09 · Completion feedback) ---------- */
  function spawnParticles(originEl) {
    if (
      !originEl ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const colors = ["var(--green)", "var(--accent)", "var(--verified)"];
    const count = 6;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const dist = 18 + (i % 2) * 8;
      const dot = document.createElement("span");
      dot.className = "ui-particle";
      dot.style.left = `${cx}px`;
      dot.style.top = `${cy}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 380);
    }
  }

  /* ---------- Contact Actions ---------- */
  async function copyEmail(originEl) {
    const email = cfg.profile?.email || "jat9nn@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
      if (originEl) spawnParticles(originEl);
    } catch {
      showToast("Copy unavailable");
    }
  }

  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) copyEmailBtn.addEventListener("click", () => copyEmail(copyEmailBtn));

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const nameInput = document.getElementById("c-name");
    const subjInput = document.getElementById("c-subject");
    const msgInput = document.getElementById("c-msg");
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    /* 04 · Live input feedback before submit */
    if (nameInput && subjInput && msgInput && submitBtn) {
      const feedback = document.createElement("div");
      feedback.className = "form-feedback";
      feedback.setAttribute("aria-live", "polite");
      feedback.innerHTML = `
        <div class="form-strength-track">
          <span class="form-strength-seg"></span>
          <span class="form-strength-seg"></span>
          <span class="form-strength-seg"></span>
        </div>
        <div class="form-checks">
          <span class="form-check" data-check="name">Name</span>
          <span class="form-check" data-check="subject">Subject</span>
          <span class="form-check" data-check="msg">Message (10+ chars)</span>
        </div>
      `;
      contactForm.insertBefore(feedback, submitBtn);

      const segs = feedback.querySelectorAll(".form-strength-seg");
      const checkName = feedback.querySelector('[data-check="name"]');
      const checkSubj = feedback.querySelector('[data-check="subject"]');
      const checkMsg = feedback.querySelector('[data-check="msg"]');

      const updateFormFeedback = () => {
        const hasName = nameInput.value.trim().length >= 2;
        const hasSubj = subjInput.value.trim().length >= 3;
        const hasMsg = msgInput.value.trim().length >= 10;
        const metCount = [hasName, hasSubj, hasMsg].filter(Boolean).length;

        checkName.classList.toggle("is-met", hasName);
        checkSubj.classList.toggle("is-met", hasSubj);
        checkMsg.classList.toggle("is-met", hasMsg);
        segs.forEach((seg, idx) => seg.classList.toggle("is-met", idx < metCount));
      };

      [nameInput, subjInput, msgInput].forEach((el) =>
        el.addEventListener("input", updateFormFeedback)
      );
      updateFormFeedback();
    }

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const subj = subjInput.value.trim();
      const msg = msgInput.value.trim();
      const email = cfg.profile?.email || "jat9nn@gmail.com";
      if (submitBtn) spawnParticles(submitBtn);
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(
        `Hi Jatin,\n\n${msg}\n\n— ${name}`
      )}`;
      showToast("Opening mail client...");
    });
  }

  /* ---------- 02 · Navbar Scroll Progress Hairline ---------- */
  const navbarEl = document.getElementById("navbar");
  if (navbarEl) {
    const progressEl = document.createElement("div");
    progressEl.className = "scroll-progress";
    progressEl.setAttribute("aria-hidden", "true");
    navbarEl.appendChild(progressEl);

    let scrollTicking = false;
    const updateScrollProgress = () => {
      scrollTicking = false;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScrollProgress);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    updateScrollProgress();
  }

  /* ---------- 08 · Floating Text Selection Toolbar ---------- */
  const selToolbar = document.createElement("div");
  selToolbar.className = "sel-toolbar";
  selToolbar.setAttribute("role", "toolbar");
  selToolbar.setAttribute("aria-label", "Selection actions");
  selToolbar.innerHTML = `
    <button type="button" class="sel-toolbar-btn" data-action="copy">Copy</button>
    <button type="button" class="sel-toolbar-btn" data-action="search">Search</button>
  `;
  document.body.appendChild(selToolbar);

  let currentSelectionText = "";
  const hideSelToolbar = () => selToolbar.classList.remove("is-open");

  const updateSelToolbar = () => {
    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : "";
    if (!text || text.length < 2 || !sel.rangeCount) {
      hideSelToolbar();
      return;
    }
    const anchorEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (anchorEl && anchorEl.closest("input, textarea, .modal-dialog")) {
      hideSelToolbar();
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      hideSelToolbar();
      return;
    }
    currentSelectionText = text;
    const x = Math.min(window.innerWidth - 72, Math.max(72, rect.left + rect.width / 2));
    const y = Math.max(12, rect.top - 42);
    selToolbar.style.left = `${x}px`;
    selToolbar.style.top = `${y}px`;
    selToolbar.classList.add("is-open");
  };

  document.addEventListener("mouseup", () => setTimeout(updateSelToolbar, 10));
  document.addEventListener("keyup", (e) => {
    if (e.key === "Escape") hideSelToolbar();
    else updateSelToolbar();
  });
  window.addEventListener("scroll", hideSelToolbar, { passive: true });
  selToolbar.addEventListener("mousedown", (e) => e.preventDefault());
  selToolbar.addEventListener("click", async (e) => {
    const btn = e.target.closest(".sel-toolbar-btn");
    if (!btn || !currentSelectionText) return;
    const action = btn.dataset.action;
    if (action === "copy") {
      try {
        await navigator.clipboard.writeText(currentSelectionText);
        showToast("Copied selection");
        spawnParticles(btn);
      } catch {
        showToast("Copy unavailable");
      }
      hideSelToolbar();
    } else if (action === "search") {
      hideSelToolbar();
      openCmdModal();
      cmdInput.value = currentSelectionText.slice(0, 48);
      renderCmdList(cmdInput.value);
    }
  });
  /* ---------- 3D Bookshelf Filter Tabs (books.html) ---------- */
  const bookshelfRoot = document.getElementById("bookshelf-root");
  if (bookshelfRoot) {
    const shelfTabs = document.querySelectorAll(".shelf-tab");
    const shelfBooks = document.querySelectorAll(".shelf-book");
    const shelfEmpty = document.getElementById("shelf-empty");
    const activeCountEl = document.getElementById("shelf-active-count");
    const activeLabelEl = document.getElementById("shelf-active-label");

    const counts = { all: shelfBooks.length, read: 0, reading: 0, want: 0 };
    shelfBooks.forEach((b) => {
      const s = b.dataset.status;
      if (s === "read") counts.read++;
      else if (s === "reading") counts.reading++;
      else if (s === "want") counts.want++;
    });

    const setCount = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setCount("count-all", counts.all);
    setCount("count-read", counts.read);
    setCount("count-reading", counts.reading);
    setCount("count-want", counts.want);

    const labels = {
      all: "VOLUMES · ALL BOOKS",
      read: "VOLUMES · READ",
      reading: "VOLUMES · READING",
      want: "VOLUMES · WANT TO READ",
    };

    shelfTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.shelfFilter || "all";
        shelfTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        let visible = 0;
        shelfBooks.forEach((book) => {
          const show = filter === "all" || book.dataset.status === filter;
          book.hidden = !show;
          if (show) visible++;
        });
        if (activeCountEl) activeCountEl.textContent = String(visible);
        if (activeLabelEl) activeLabelEl.textContent = labels[filter] || labels.all;
        if (shelfEmpty) shelfEmpty.hidden = visible > 0;
      });
    });
  }

  // Auto-load original monochrome cat companion on every page
  if (!document.getElementById("cat-companion-script")) {
    const catScript = document.createElement("script");
    catScript.id = "cat-companion-script";
    catScript.src = "cat-cursor.js";
    catScript.defer = true;
    document.head.appendChild(catScript);
  }
})();
