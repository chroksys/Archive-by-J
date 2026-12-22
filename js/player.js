/* ==========================================================================
   ARCHIVE BY J — Floating Sticky Conversations with J Podcast Player
   ========================================================================== */

(function () {
  const DATA = window.ARCHIVE_DATA;
  if (!DATA) return;

  const STORAGE_KEY = "archive_by_j_player_v1";
  const SPEEDS = [1, 1.25, 1.5, 1.75];

  const audio = new Audio();
  audio.preload = "metadata";

  let state = {
    episodeId: DATA.episodes[0].id,
    currentTime: 0,
    speedIndex: 0,
    isPlaying: false
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && saved.episodeId && DATA.episodes.some((e) => e.id === saved.episodeId)) {
      state.episodeId = saved.episodeId;
      state.currentTime = Number(saved.currentTime) || 0;
      state.speedIndex = Number(saved.speedIndex) || 0;
    }
  } catch (_) {}

  function getEpisode(id) {
    const list = (window.ARCHIVE_DATA && window.ARCHIVE_DATA.episodes) || DATA.episodes;
    return list.find((e) => e.id === id) || list[0];
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          episodeId: state.episodeId,
          currentTime: Math.floor(audio.currentTime || state.currentTime || 0),
          speedIndex: state.speedIndex
        })
      );
    } catch (_) {}
  }

  const ICON_PLAY =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.4L13.6 8 4 13.6V2.4z"/></svg>';
  const ICON_PAUSE =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.2" y="2.4" width="3.4" height="11.2" rx="1"/><rect x="9.4" y="2.4" width="3.4" height="11.2" rx="1"/></svg>';

  function mountDock() {
    if (document.getElementById("podcast-dock")) return;
    const ep = getEpisode(state.episodeId);
    const dock = document.createElement("aside");
    dock.id = "podcast-dock";
    dock.className = "podcast-dock";
    dock.setAttribute("aria-label", "Conversations with J Podcast Player");
    dock.innerHTML = `
      <div class="dock-inner">
        <div class="dock-track">
          <img class="dock-art" src="${DATA.brand.podcastArtwork}" alt="Conversations with J artwork" />
          <div class="dock-info">
            <span class="dock-show">
              <span class="blink-mark" id="dock-blink" aria-hidden="true"></span>
              Conversations with J · <span id="dock-ep-code">${ep.code}</span>
            </span>
            <div class="dock-title" id="dock-ep-title">${ep.title}</div>
          </div>
        </div>

        <div class="dock-controls">
          <div class="dock-buttons">
            <button type="button" class="dock-btn" id="dock-prev" title="Previous Episode" aria-label="Previous Episode">Prev</button>
            <button type="button" class="dock-btn" id="dock-back15" title="Back 15 seconds" aria-label="Rewind 15 seconds">-15s</button>
            <button type="button" class="dock-play-main" id="dock-play" title="Play / Pause" aria-label="Play or Pause">${ICON_PLAY}</button>
            <button type="button" class="dock-btn" id="dock-fwd15" title="Forward 15 seconds" aria-label="Forward 15 seconds">+15s</button>
            <button type="button" class="dock-btn" id="dock-next" title="Next Episode" aria-label="Next Episode">Next</button>
          </div>
          <div class="dock-progress-row">
            <span class="dock-time" id="dock-current">00:00</span>
            <input type="range" class="dock-range" id="dock-range" min="0" max="100" value="0" aria-label="Seek episode timeline" />
            <span class="dock-time end" id="dock-duration">${ep.duration}</span>
          </div>
        </div>

        <div class="dock-extra">
          <button type="button" class="dock-speed" id="dock-speed" title="Playback speed">${SPEEDS[state.speedIndex]}x</button>
          <a class="dock-btn" id="dock-apple-link" href="${ep.appleUrl}" target="_blank" rel="noopener">Apple</a>
        </div>
      </div>
    `;
    document.body.appendChild(dock);
  }

  function loadEpisode(id, autoplay) {
    const ep = getEpisode(id);
    const isSame = state.episodeId === ep.id && audio.src === ep.audioUrl;

    if (!isSame) {
      state.episodeId = ep.id;
      audio.src = ep.audioUrl;
      audio.playbackRate = SPEEDS[state.speedIndex];
      updateDockMeta(ep);
      if (state.currentTime > 0 && !autoplay) {
        audio.addEventListener(
          "loadedmetadata",
          function restoreOnce() {
            if (state.currentTime < audio.duration) {
              audio.currentTime = state.currentTime;
            }
          },
          { once: true }
        );
      } else {
        state.currentTime = 0;
      }
    }

    if (autoplay) {
      audio.play().catch(() => {});
    }
    syncUI();
    saveState();
  }

  function updateDockMeta(ep) {
    const codeEl = document.getElementById("dock-ep-code");
    const titleEl = document.getElementById("dock-ep-title");
    const durEl = document.getElementById("dock-duration");
    const appleEl = document.getElementById("dock-apple-link");
    if (codeEl) codeEl.textContent = ep.code;
    if (titleEl) titleEl.textContent = ep.title;
    if (durEl) durEl.textContent = ep.duration;
    if (appleEl) appleEl.href = ep.appleUrl;
  }

  function syncUI() {
    const playing = !audio.paused && !audio.ended;
    state.isPlaying = playing;

    const mainBtn = document.getElementById("dock-play");
    if (mainBtn) {
      mainBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      mainBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    const blink = document.getElementById("dock-blink");
    if (blink) {
      blink.style.animationDuration = playing ? "1.1s" : "2.4s";
    }

    document.querySelectorAll("[data-play-episode]").forEach((el) => {
      const targetId = el.getAttribute("data-play-episode");
      const active = targetId === state.episodeId && playing;
      const row = el.closest(".episode-row");
      if (row) row.classList.toggle("is-playing", active);

      if (el.classList.contains("ep-play-btn")) {
        el.innerHTML = active ? ICON_PAUSE : ICON_PLAY;
        el.setAttribute("aria-label", active ? "Pause episode" : "Play episode");
      }
    });
  }

  function toggleEpisode(id) {
    const ep = getEpisode(id);
    if (state.episodeId === ep.id && audio.src === ep.audioUrl) {
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    } else {
      state.currentTime = 0;
      loadEpisode(ep.id, true);
    }
  }

  function stepEpisode(delta) {
    const list = (window.ARCHIVE_DATA && window.ARCHIVE_DATA.episodes) || DATA.episodes;
    const idx = list.findIndex((e) => e.id === state.episodeId);
    const nextIdx = (idx + delta + list.length) % list.length;
    state.currentTime = 0;
    loadEpisode(list[nextIdx].id, true);
  }

  function bindEvents() {
    const playBtn = document.getElementById("dock-play");
    const prevBtn = document.getElementById("dock-prev");
    const nextBtn = document.getElementById("dock-next");
    const back15 = document.getElementById("dock-back15");
    const fwd15 = document.getElementById("dock-fwd15");
    const range = document.getElementById("dock-range");
    const speedBtn = document.getElementById("dock-speed");

    if (playBtn) playBtn.addEventListener("click", () => toggleEpisode(state.episodeId));
    if (prevBtn) prevBtn.addEventListener("click", () => stepEpisode(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepEpisode(1));
    if (back15) {
      back15.addEventListener("click", () => {
        audio.currentTime = Math.max(0, audio.currentTime - 15);
      });
    }
    if (fwd15) {
      fwd15.addEventListener("click", () => {
        audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + 15);
      });
    }
    if (speedBtn) {
      speedBtn.addEventListener("click", () => {
        state.speedIndex = (state.speedIndex + 1) % SPEEDS.length;
        audio.playbackRate = SPEEDS[state.speedIndex];
        speedBtn.textContent = `${SPEEDS[state.speedIndex]}x`;
        saveState();
      });
    }
    if (range) {
      range.addEventListener("input", () => {
        if (isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (Number(range.value) / 100) * audio.duration;
        }
      });
    }

    audio.addEventListener("play", syncUI);
    audio.addEventListener("pause", () => {
      syncUI();
      saveState();
    });
    audio.addEventListener("ended", () => stepEpisode(1));
    audio.addEventListener("timeupdate", () => {
      const curEl = document.getElementById("dock-current");
      const durEl = document.getElementById("dock-duration");
      if (curEl) curEl.textContent = formatTime(audio.currentTime);
      if (isFinite(audio.duration) && audio.duration > 0) {
        if (durEl) durEl.textContent = formatTime(audio.duration);
        if (range) range.value = String((audio.currentTime / audio.duration) * 100);
      }
      if (Math.floor(audio.currentTime) % 5 === 0) saveState();
    });

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-play-episode]");
      if (!trigger) return;
      e.preventDefault();
      toggleEpisode(trigger.getAttribute("data-play-episode"));
    });

    // Adaptive Contrast + Scroll Fade-Out/Fade-In
    let scrollTimer = null;
    const dockEl = document.getElementById("podcast-dock");

    function updateDockContrast() {
      if (!dockEl) return;
      const darkSections = document.querySelectorAll(
        ".hero-video-section, .page-banner, .band-espresso, .site-footer"
      );
      const dockY = window.innerHeight - 53; // Vertical center of the floating player
      let overDark = false;
      darkSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (dockY >= rect.top && dockY <= rect.bottom) {
          overDark = true;
        }
      });
      dockEl.classList.toggle("is-on-dark", overDark);
    }

    if (dockEl) {
      updateDockContrast();
      window.addEventListener("resize", updateDockContrast, { passive: true });
      window.addEventListener(
        "scroll",
        () => {
          updateDockContrast();
          if (!dockEl.matches(":hover")) {
            dockEl.classList.add("is-scrolling-hidden");
          }
          clearTimeout(scrollTimer);
          scrollTimer = setTimeout(() => {
            updateDockContrast();
            dockEl.classList.remove("is-scrolling-hidden");
          }, 420);
        },
        { passive: true }
      );
    }
  }

  window.ArchivePlayer = {
    play: (id) => toggleEpisode(id || state.episodeId),
    syncUI
  };

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.ARCHIVE_READY) {
      await window.ARCHIVE_READY;
    }
    const list = (window.ARCHIVE_DATA && window.ARCHIVE_DATA.episodes) || DATA.episodes;
    if (!list.some((e) => e.id === state.episodeId)) {
      state.episodeId = list[0].id;
    }
    mountDock();
    bindEvents();
    loadEpisode(state.episodeId, false);
  });
})();
