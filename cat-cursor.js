/**
 * Original lightweight monochrome cat cursor companion for jat9nn.me.
 * Smoothly chases the pointer across every page, turns left/right,
 * walks while moving, sits + blinks + wags tail when idle, and hops on click.
 */
(() => {
  if (typeof window === "undefined") return;
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (isCoarsePointer) return;

  const STORAGE_KEY = "jat9nn-cat-enabled";
  let enabled = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  })();

  const host = document.createElement("div");
  host.id = "cat-companion";
  host.className = "cat-companion";
  host.setAttribute("aria-hidden", "true");
  host.innerHTML = `
    <div class="cat-flip">
      <svg class="cat-svg" viewBox="0 0 44 38" width="38" height="33" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Wagging tail -->
        <path class="cat-tail" d="M10 25C4 24 3 16 7 13" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Body -->
        <path class="cat-body" d="M11 26C11 20 15.5 17 22 17C28.5 17 32 20.5 32 26V29C32 30.6 30.6 32 29 32H14C12.4 32 11 30.6 11 29V26Z" fill="var(--cat-fill)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <!-- Paws -->
        <circle class="cat-paw cat-paw-l" cx="15.5" cy="32" r="2.6" fill="var(--cat-fill)" stroke="currentColor" stroke-width="1.8"/>
        <circle class="cat-paw cat-paw-r" cx="27.5" cy="32" r="2.6" fill="var(--cat-fill)" stroke="currentColor" stroke-width="1.8"/>
        <!-- Head -->
        <path d="M16.5 18L15 8.5L21.5 13H26.5L32.5 8.5L31.5 18C32.4 19.5 33 21.1 33 22.8C33 26.8 29 29 24 29C19 29 15 26.8 15 22.8C15 21.1 15.6 19.5 16.5 18Z" fill="var(--cat-fill)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <!-- Inner ears -->
        <path d="M17.2 13.4L16.8 10.6L19.5 12.6Z" fill="currentColor" opacity="0.28"/>
        <path d="M30.4 13.4L30.8 10.6L28.1 12.6Z" fill="currentColor" opacity="0.28"/>
        <!-- Eyes -->
        <g class="cat-eyes">
          <ellipse class="cat-eye" cx="20.4" cy="21.4" rx="1.45" ry="1.85" fill="currentColor"/>
          <ellipse class="cat-eye" cx="27.8" cy="21.4" rx="1.45" ry="1.85" fill="currentColor"/>
          <circle cx="20.9" cy="20.7" r="0.55" fill="var(--cat-fill)"/>
          <circle cx="28.3" cy="20.7" r="0.55" fill="var(--cat-fill)"/>
        </g>
        <!-- Tiny nose & mouth -->
        <path d="M23.3 23.8H24.9L24.1 24.8Z" fill="currentColor"/>
        <path d="M22.4 25.4C23.1 26.1 23.8 25.9 24.1 25.1C24.4 25.9 25.1 26.1 25.8 25.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        <!-- Whiskers -->
        <path d="M14.2 22.4L10.8 21.6M14.2 24L10.6 24.4M33.8 22.4L37.2 21.6M33.8 24L37.4 24.4" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" opacity="0.7"/>
      </svg>
    </div>
  `;

  document.body.appendChild(host);

  let targetX = window.innerWidth * 0.72;
  let targetY = window.innerHeight * 0.72;
  let curX = targetX;
  let curY = targetY;
  let facing = 1;
  let lastMoveTime = Date.now();
  let initialized = false;
  let rafId = null;

  function applyVisibility() {
    host.hidden = !enabled || prefersReduced;
    if (enabled && !prefersReduced && !rafId) {
      rafId = requestAnimationFrame(tick);
    } else if ((!enabled || prefersReduced) && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function spawnHeart(x, y) {
    if (!enabled || prefersReduced) return;
    const heart = document.createElement("span");
    heart.className = "cat-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.innerHTML =
      '<svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><path d="M8 14s-5.5-3.4-5.5-7.4A3.2 3.2 0 0 1 8 4.4a3.2 3.2 0 0 1 5.5 2.2C13.5 10.6 8 14 8 14z"/></svg>';
    heart.style.left = `${x}px`;
    heart.style.top = `${y - 14}px`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 750);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX + 26;
      targetY = e.clientY + 20;
      lastMoveTime = Date.now();
      if (!initialized) {
        curX = targetX;
        curY = targetY;
        initialized = true;
        host.classList.add("is-visible");
      }
    },
    { passive: true }
  );

  window.addEventListener("pointerdown", (e) => {
    if (!enabled || e.pointerType === "touch") return;
    host.classList.remove("is-hop");
    void host.offsetWidth;
    host.classList.add("is-hop");
    spawnHeart(curX, curY);
  });

  document.addEventListener("mouseleave", () => {
    host.classList.remove("is-visible");
  });

  document.addEventListener("mouseenter", () => {
    if (initialized && enabled) host.classList.add("is-visible");
  });

  function tick() {
    const dx = targetX - curX;
    const dy = targetY - curY;
    const dist = Math.hypot(dx, dy);

    const ease = dist > 90 ? 0.11 : 0.08;
    curX += dx * ease;
    curY += dy * ease;

    if (Math.abs(dx) > 1.2) {
      facing = dx >= 0 ? 1 : -1;
    }

    const walking = dist > 3.2 && Date.now() - lastMoveTime < 1400;
    host.classList.toggle("is-walking", walking);
    host.classList.toggle("is-idle", !walking);
    host.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%)`;

    const flip = host.querySelector(".cat-flip");
    if (flip) {
      flip.style.transform = `scaleX(${facing})`;
    }

    rafId = requestAnimationFrame(tick);
  }

  window.toggleCatCompanion = function toggleCatCompanion() {
    enabled = !enabled;
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
    } catch {
      // Ignore storage errors
    }
    applyVisibility();
    return enabled;
  };

  applyVisibility();
})();
