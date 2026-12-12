// Teaser reels: when the homepage teaser link is a YouTube playlist, every video in it is shown
// as a swipeable 9:16 reel. The centre reel plays (muted until the visitor turns sound on), the rest pause.
// Uses YouTube's official IFrame Player API (getPlaylist) so new playlist videos appear by themselves.
(() => {
  const HOST = "https://www.youtube-nocookie.com";
  const CACHE_MS = 30 * 60 * 1000;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = !!navigator.connection?.saveData;
  let apiPromise = null;

  const h = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    kids.flat().forEach(k => k != null && n.append(k));
    return n;
  };
  const svg = d => { const s = h("span", { className: "reels-ic" }); s.setAttribute("aria-hidden", "true"); s.innerHTML = `<svg viewBox="0 0 24 24">${d}</svg>`; return s; };
  const ICON = {
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    muted: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>',
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>'
  };

  function loadApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { try { prev?.(); } catch {} resolve(window.YT); };
      const s = h("script", { src: "https://www.youtube.com/iframe_api", async: true });
      s.onerror = () => { apiPromise = null; reject(new Error("YouTube player could not load")); };
      document.head.append(s);
      setTimeout(() => reject(new Error("YouTube player timed out")), 15000);
    });
    return apiPromise;
  }

  const playlistId = url => {
    try { const u = new URL(url, location.href); return /(^|\.)youtu(\.be|be\.com|be-nocookie\.com)$/.test(u.hostname) ? u.searchParams.get("list") : null; }
    catch { return null; }
  };

  function readCache(list) {
    try { const c = JSON.parse(localStorage.getItem("ntc_reels_" + list)); if (c && Date.now() - c.t < CACHE_MS && c.ids?.length) return c.ids; } catch {}
    return null;
  }
  function writeCache(list, ids) { try { localStorage.setItem("ntc_reels_" + list, JSON.stringify({ t: Date.now(), ids })); } catch {} }

  // A hidden, muted player cues the playlist and reports its video ids.
  function fetchIds(YT, list) {
    return new Promise((resolve, reject) => {
      const box = h("div", { className: "reels-probe" }), slot = h("div");
      box.setAttribute("aria-hidden", "true");
      box.append(slot); document.body.append(box);
      let done = false, player;
      const finish = ids => {
        if (done) return; done = true;
        try { player?.destroy(); } catch {}
        box.remove();
        ids?.length ? resolve(ids) : reject(new Error("Playlist is empty or private"));
      };
      player = new YT.Player(slot, {
        host: HOST, width: 2, height: 2,
        playerVars: { listType: "playlist", list, autoplay: 0, mute: 1, controls: 0 },
        events: {
          onReady: e => { let n = 0; const t = setInterval(() => { const ids = e.target.getPlaylist?.(); if (ids?.length || ++n > 50) { clearInterval(t); finish(ids); } }, 150); },
          onError: () => finish(null)
        }
      });
      setTimeout(() => finish(null), 12000);
    });
  }

  // Shorts have a tall "oar" thumbnail; other videos get a wide one and are cropped to fill the card.
  function poster(card, id) {
    const img = h("img", { className: "reel-poster", alt: "", loading: "lazy", decoding: "async", draggable: false });
    img.onload = () => {
      if (img.dataset.step === undefined) {
        if (img.naturalHeight > img.naturalWidth) { card.classList.add("is-short"); }
        else { card.classList.add("is-wide"); img.dataset.step = "1"; img.src = `https://i.ytimg.com/vi/${id}/hq720.jpg`; return; }
      }
      img.classList.add("ready");
    };
    img.onerror = () => {
      if (img.dataset.step === "1") { img.dataset.step = "2"; img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; return; }
      if (img.dataset.step === undefined) { card.classList.add("is-wide"); img.dataset.step = "1"; img.src = `https://i.ytimg.com/vi/${id}/hq720.jpg`; }
    };
    img.src = `https://i.ytimg.com/vi/${id}/oardefault.jpg`;
    return img;
  }

  function fallback(root, list) {
    const frame = h("iframe", {
      src: `${HOST}/embed/videoseries?list=${encodeURIComponent(list)}&playsinline=1&rel=0&modestbranding=1`,
      title: "SCPSC National Tech Carnival 1.0 reels", loading: "lazy", allow: "autoplay; encrypted-media; picture-in-picture", referrerPolicy: "strict-origin-when-cross-origin"
    });
    root.classList.add("reels-fallback");
    root.replaceChildren(h("div", { className: "reels-viewport" }, h("div", { className: "reels-track" }, h("article", { className: "reel is-active is-wide" }, h("div", { className: "reel-media" }, frame)))));
  }

  function build(root, ids) {
    const track = h("div", { className: "reels-track", tabIndex: 0 });
    track.setAttribute("role", "region"); track.setAttribute("aria-roledescription", "carousel"); track.setAttribute("aria-label", "Event reels. Use the arrow keys to move between reels.");
    const dots = h("div", { className: "reels-dots" });
    const prev = h("button", { type: "button", className: "reels-nav", ariaLabel: "Previous reel" }, svg(ICON.prev));
    const next = h("button", { type: "button", className: "reels-nav", ariaLabel: "Next reel" }, svg(ICON.next));
    const soundLabel = h("span", { textContent: "Sound off" });
    const sound = h("button", { type: "button", className: "reels-sound" }, svg(ICON.muted), soundLabel);
    sound.setAttribute("aria-pressed", "false");
    const live = h("p", { className: "reels-live" }); live.setAttribute("aria-live", "polite");

    const cards = ids.map((id, i) => {
      const media = h("div", { className: "reel-media" }, h("div", { className: "reel-player" }));
      const state = h("span", { className: "reel-state" }, svg(ICON.play));
      const tap = h("button", { type: "button", className: "reel-tap", ariaLabel: `Reel ${i + 1} of ${ids.length}` });
      const card = h("article", { className: "reel" }, media, h("span", { className: "reel-index", textContent: String(i + 1).padStart(2, "0") }), state, tap);
      card.setAttribute("aria-roledescription", "slide");
      card.setAttribute("aria-label", `${i + 1} of ${ids.length}`);
      media.prepend(poster(card, id));
      const dot = h("button", { type: "button", className: "reels-dot", ariaLabel: `Go to reel ${i + 1}` });
      dot.onclick = () => go(i);
      dots.append(dot);
      tap.onclick = () => { if (moved) return; if (i !== active) go(i); else toggle(); };
      return card;
    });
    track.append(...cards);

    const ui = h("div", { className: "reels-bar" }, prev, dots, next, sound);
    root.replaceChildren(h("div", { className: "reels-viewport" }, track), ui, live);
    if (ids.length < 2) { prev.hidden = next.hidden = true; dots.hidden = true; }

    let active = -1, soundOn = false, visible = false, userPaused = false, settleT = 0, raf = 0, moved = false;
    const players = new Map();
    const autoplay = () => !reduce.matches && !saveData;

    const centreOf = i => { const c = cards[i]; return c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2; };
    function go(i, instant) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      track.scrollTo({ left: centreOf(i), behavior: instant || reduce.matches ? "auto" : "smooth" });
    }

    function measure() {
      raf = 0;
      const r = track.getBoundingClientRect(), cx = r.left + r.width / 2;
      let best = 0, bestD = Infinity;
      cards.forEach((c, i) => {
        const b = c.getBoundingClientRect(), d = (b.left + b.width / 2 - cx) / (b.width || 1);
        c.style.setProperty("--d", Math.min(Math.abs(d), 1.6).toFixed(3));
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
      });
      if (best !== active) select(best);
      clearTimeout(settleT); settleT = setTimeout(settle, 140);
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };

    function select(i) {
      active = i;
      cards.forEach((c, k) => { c.classList.toggle("is-active", k === i); if (k !== i) c.classList.remove("is-live"); });
      [...dots.children].forEach((d, k) => { d.classList.toggle("on", k === i); d.setAttribute("aria-current", k === i ? "true" : "false"); });
      prev.disabled = i === 0; next.disabled = i === cards.length - 1;
      live.textContent = `Reel ${i + 1} of ${cards.length}`;
      userPaused = false;
    }

    function cmd(i, fn) { const p = players.get(i); try { if (p?.ready) p.player[fn](); } catch {} }
    function applySound(i) { const p = players.get(i); if (!p?.ready) return; try { if (soundOn) { p.player.unMute(); p.player.setVolume(100); } else p.player.mute(); } catch {} }

    function create(i) {
      const YT = window.YT; if (!YT?.Player || players.has(i)) return;
      const card = cards[i], slot = card.querySelector(".reel-player"), holder = h("div");
      slot.replaceChildren(holder);
      const entry = { ready: false, player: null };
      players.set(i, entry);
      entry.player = new YT.Player(holder, {
        host: HOST, videoId: ids[i],
        playerVars: { autoplay: 0, mute: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0, origin: location.origin },
        events: {
          onReady: () => { entry.ready = true; const f = entry.player.getIframe?.(); if (f) { f.title = `Reel ${i + 1}`; f.tabIndex = -1; } applySound(i); if (i === active && visible && !userPaused && autoplay()) cmd(i, "playVideo"); },
          onStateChange: e => {
            if (e.data === 0) { try { entry.player.seekTo(0, true); if (i === active && visible && !userPaused) entry.player.playVideo(); } catch {} return; }
            if (e.data === 1 && i === active && !card.classList.contains("is-live")) { clearTimeout(entry.t); entry.t = setTimeout(() => { if (i === active) card.classList.add("is-live"); }, entry.shown ? 1800 : 4200); entry.shown = true; }
            if (e.data === 1) { card.classList.add("is-playing"); card.classList.remove("is-paused"); if (i !== active || !visible) cmd(i, "pauseVideo"); }
            else if (e.data === 2) { card.classList.remove("is-playing"); if (i === active) card.classList.add("is-paused"); }
          }
        }
      });
    }

    function prune() {
      for (const [i, p] of players) if (Math.abs(i - active) > 2) {
        try { p.player.destroy(); } catch {}
        players.delete(i);
        clearTimeout(p.t);
        cards[i].classList.remove("is-playing", "is-paused", "is-live");
        cards[i].querySelector(".reel-player").replaceChildren();
      }
    }

    function settle() {
      players.forEach((p, i) => { if (i !== active) cmd(i, "pauseVideo"); });
      if (!visible) { cmd(active, "pauseVideo"); return; }
      if (!players.has(active)) create(active);
      else if (!userPaused && autoplay()) { applySound(active); cmd(active, "playVideo"); }
      if (!autoplay() && !cards[active].classList.contains("is-playing")) cards[active].classList.add("is-paused");
      prune();
    }

    function toggle() {
      const card = cards[active];
      if (!players.has(active)) { userPaused = false; create(active); setTimeout(() => cmd(active, "playVideo"), 400); return; }
      if (card.classList.contains("is-playing")) { userPaused = true; cmd(active, "pauseVideo"); }
      else { userPaused = false; applySound(active); cmd(active, "playVideo"); }
    }

    prev.onclick = () => go(active - 1);
    next.onclick = () => go(active + 1);
    sound.onclick = () => {
      soundOn = !soundOn;
      sound.setAttribute("aria-pressed", String(soundOn));
      sound.classList.toggle("on", soundOn);
      sound.querySelector(".reels-ic").replaceWith(svg(soundOn ? ICON.sound : ICON.muted));
      soundLabel.textContent = soundOn ? "Sound on" : "Sound off";
      applySound(active);
      if (soundOn && !cards[active].classList.contains("is-playing")) toggle();
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
      if (e.key === " " || e.key === "Enter") { if (e.target === track) { e.preventDefault(); toggle(); } }
    });

    // Mouse drag (touch already swipes natively).
    let dragX = 0, dragLeft = 0, dragging = false;
    track.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true; moved = false; dragX = e.clientX; dragLeft = track.scrollLeft;
      track.classList.add("dragging");
    });
    addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - dragX;
      if (Math.abs(dx) > 5) moved = true;
      track.scrollLeft = dragLeft - dx;
    });
    addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove("dragging");
      go(active);
      setTimeout(() => { moved = false; }, 0);
    });

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && e.intersectionRatio >= 0.35 && !document.hidden;
      if (visible) { loadApi().then(() => settle()).catch(() => {}); } else cmd(active, "pauseVideo");
    }, { threshold: [0, 0.35, 0.6] }).observe(root);
    document.addEventListener("visibilitychange", () => { if (document.hidden) cmd(active, "pauseVideo"); else if (visible) settle(); });
    addEventListener("resize", () => { go(active, true); onScroll(); });

    requestAnimationFrame(() => { select(0); go(0, true); measure(); });
  }

  async function mount(stage, list) {
    const root = h("div", { className: "reels" });
    root.dataset.reels = list;
    root.append(h("div", { className: "reels-viewport" }, h("div", { className: "reels-track loading" }, [0, 1, 2].map(() => h("div", { className: "reel reel-skel" })))));
    stage.replaceWith(root);
    let ids = readCache(list);
    try {
      const YT = await loadApi();
      if (!ids) { ids = await fetchIds(YT, list); writeCache(list, ids); }
      if (root.isConnected) build(root, ids);
    } catch {
      if (ids?.length && root.isConnected) build(root, ids);
      else if (root.isConnected) fallback(root, list);
    }
  }

  function check() {
    const stage = document.querySelector("[data-teaser-stage]:not([data-reels-checked])");
    if (!stage || window.SITE_CONFIG_READY !== true) return;
    stage.dataset.reelsChecked = "1";
    const list = playlistId(window.SITE_CONFIG?.teaser_video_url || "");
    if (list) mount(stage, list);
  }
  let queued = false;
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; check(); }); } }).observe(document.documentElement, { childList: true, subtree: true });
  const poll = setInterval(() => { check(); if (window.SITE_CONFIG_READY === true) clearInterval(poll); }, 400);
  setTimeout(() => clearInterval(poll), 20000);
})();
