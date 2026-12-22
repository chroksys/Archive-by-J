/* ==========================================================================
   ARCHIVED BY J — Inline Waveform Podcast Player (No Floating Bar)
   Streams real Conversations with J MP3s directly inside inline players
   and episode rows.
   ========================================================================== */

(function () {
  const audio = new Audio();
  audio.preload = "metadata";

  let currentEpisodeId = null;

  const ICON_PLAY =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.4L13.6 8 4 13.6V2.4z"/></svg>';
  const ICON_PAUSE =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3.2" y="2.4" width="3.4" height="11.2" rx="1"/><rect x="9.4" y="2.4" width="3.4" height="11.2" rx="1"/></svg>';

  function getEpisodes() {
    return (window.ARCHIVE_DATA && window.ARCHIVE_DATA.episodes) || [];
  }

  function findEpisode(id) {
    const list = getEpisodes();
    return list.find((e) => String(e.id) === String(id)) || list[0] || null;
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function buildWaves() {
    document.querySelectorAll("[data-waveform]").forEach((wave) => {
      if (wave.children.length > 0) return;
      for (let i = 0; i < 64; i++) {
        const bar = document.createElement("i");
        bar.style.height = 6 + Math.round(Math.abs(Math.sin(i * 0.42) * 16 + Math.sin(i * 1.2) * 6)) + "px";
        wave.appendChild(bar);
      }
      wave.addEventListener("click", (e) => {
        if (!isFinite(audio.duration) || audio.duration <= 0) return;
        const rect = wave.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audio.currentTime = ratio * audio.duration;
      });
    });
  }

  function syncUI() {
    const playing = !audio.paused && !audio.ended;
    const ep = findEpisode(currentEpisodeId);

    // Sync inline waveform players
    document.querySelectorAll("[data-inline-player]").forEach((box) => {
      const btn = box.querySelector("[data-player-toggle]");
      const titleEl = box.querySelector("[data-player-title]");
      const timeEl = box.querySelector("[data-player-time]");
      if (titleEl && ep) titleEl.textContent = ep.title;
      if (btn) {
        btn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
        btn.setAttribute("aria-label", playing ? "Pause episode" : "Play episode");
      }
      if (timeEl && ep && !isFinite(audio.duration)) {
        timeEl.textContent = `00:00 / ${ep.duration}`;
      }
    });

    // Sync individual row play triggers
    document.querySelectorAll("[data-play-episode]").forEach((el) => {
      const id = el.getAttribute("data-play-episode");
      const active = String(id) === String(currentEpisodeId) && playing;
      el.classList.toggle("is-playing", active);
      if (el.classList.contains("play-circle-sm")) {
        el.innerHTML = active ? ICON_PAUSE : ICON_PLAY;
      }
    });
  }

  function updateProgress() {
    const ratio = isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
    const cur = formatTime(audio.currentTime);
    const dur = isFinite(audio.duration) && audio.duration > 0 ? formatTime(audio.duration) : "--:--";

    document.querySelectorAll("[data-inline-player]").forEach((box) => {
      const timeEl = box.querySelector("[data-player-time]");
      if (timeEl) timeEl.textContent = `${cur} / ${dur}`;
      const bars = box.querySelectorAll("[data-waveform] i");
      const filled = Math.floor(ratio * bars.length);
      bars.forEach((bar, i) => bar.classList.toggle("is-played", i <= filled));
    });
  }

  function playEpisode(id) {
    const ep = findEpisode(id || currentEpisodeId);
    if (!ep) return;

    if (String(currentEpisodeId) === String(ep.id) && audio.src === ep.audioUrl) {
      if (audio.paused) {
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    } else {
      currentEpisodeId = ep.id;
      audio.src = ep.audioUrl;
      audio.play().catch(() => {});
    }
    syncUI();
  }

  document.addEventListener("click", (e) => {
    const epBtn = e.target.closest("[data-play-episode]");
    if (epBtn) {
      e.preventDefault();
      playEpisode(epBtn.getAttribute("data-play-episode"));
      return;
    }
    const toggleBtn = e.target.closest("[data-player-toggle]");
    if (toggleBtn) {
      e.preventDefault();
      const defaultId = toggleBtn.getAttribute("data-default-episode");
      playEpisode(currentEpisodeId || defaultId);
    }
  });

  audio.addEventListener("play", syncUI);
  audio.addEventListener("pause", syncUI);
  audio.addEventListener("ended", syncUI);
  audio.addEventListener("timeupdate", updateProgress);

  window.ArchivePlayer = {
    play: playEpisode,
    syncUI
  };

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.ARCHIVE_READY) await window.ARCHIVE_READY;
    const list = getEpisodes();
    if (list.length && !currentEpisodeId) {
      currentEpisodeId = list[0].id;
    }
    buildWaves();
    syncUI();
  });
})();
