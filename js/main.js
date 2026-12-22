/* ==========================================================================
   ARCHIVED BY J — Navigation, Hero Video Fade, Modals & Dynamic Lists
   ========================================================================== */

(function () {
  const ICON_PLAY =
    '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.4L13.6 8 4 13.6V2.4z"/></svg>';

  function initHeader() {
    const header = document.getElementById("siteHeader");
    const btn = document.getElementById("menuBtn");
    if (!header || !btn) return;

    btn.addEventListener("click", () => {
      const open = header.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Close" : "Menu";
    });
  }

  function initHeroVideo() {
    const iframe = document.getElementById("hero-yt-player");
    if (!iframe) return;

    const show = () => iframe.classList.add("is-playing");

    window.addEventListener("message", (event) => {
      if (!event.origin || !event.origin.includes("youtube.com")) return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (
          data &&
          ((data.event === "onStateChange" && data.info === 1) ||
            (data.event === "infoDelivery" && data.info && data.info.playerState === 1))
        ) {
          show();
        }
      } catch (_) {}
    });

    iframe.addEventListener("load", () => {
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: "listening", id: "hero-yt-player" }),
          "https://www.youtube.com"
        );
      } catch (_) {}
    });
  }

  function initEpisodes() {
    const DATA = window.ARCHIVE_DATA;
    if (!DATA) return;

    document.querySelectorAll("[data-conversations-rows]").forEach((box) => {
      const limit = Number(box.getAttribute("data-conversations-rows")) || DATA.episodes.length;
      const list = DATA.episodes.slice(0, limit);
      box.innerHTML = list
        .map(
          (ep) => `
        <div class="r">
          <span class="meta">${ep.date}</span>
          <div>
            <h3>${ep.title}</h3>
            <p class="meta">${ep.description}</p>
          </div>
          <button type="button" class="play-circle-sm" data-play-episode="${ep.id}" aria-label="Play ${ep.title}">
            ${ICON_PLAY}
          </button>
        </div>
      `
        )
        .join("");
    });

    if (window.ArchivePlayer) window.ArchivePlayer.syncUI();
  }

  function initJournalRows() {
    const DATA = window.ARCHIVE_DATA;
    if (!DATA) return;

    document.querySelectorAll("[data-journal-rows]").forEach((box) => {
      const limit = Number(box.getAttribute("data-journal-rows")) || DATA.notes.length;
      const list = DATA.notes.slice(0, limit);
      box.innerHTML = list
        .map((n) => {
          if (n.type === "manuscript") {
            return `
              <a class="r" href="#" data-open-manuscript>
                <span class="meta">${n.date || "2024"}</span>
                <h3>${n.title}</h3>
                <span class="meta">${n.source || "Poetry collection"}</span>
              </a>
            `;
          }
          return `
            <a class="r" href="${n.url}" target="_blank" rel="noopener">
              <span class="meta">${n.date || "Essay"}</span>
              <h3>${n.title}</h3>
              <span class="meta">${n.source || "Essay"}</span>
            </a>
          `;
        })
        .join("");
    });
  }

  function initModals() {
    const DATA = window.ARCHIVE_DATA;
    if (!DATA) return;

    // Video Theater Modal
    const vModal = document.createElement("div");
    vModal.id = "video-modal";
    vModal.className = "modal-backdrop";
    vModal.innerHTML = `
      <div class="modal-frame" role="dialog" aria-modal="true" aria-label="Film player">
        <div class="modal-top">
          <span class="kicker" id="video-modal-title">Film</span>
          <button type="button" class="modal-close-btn" data-close="video-modal" aria-label="Close">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
          </button>
        </div>
        <div class="modal-video-wrap" id="video-modal-body"></div>
      </div>
    `;
    document.body.appendChild(vModal);

    // Purple Haze Manuscript Modal
    const mModal = document.createElement("div");
    mModal.id = "manuscript-modal";
    mModal.className = "modal-backdrop";
    mModal.innerHTML = `
      <div class="modal-frame" role="dialog" aria-modal="true" aria-label="Purple Haze excerpts">
        <div class="modal-top">
          <span class="kicker">Purple Haze · Poetry Collection by J</span>
          <button type="button" class="modal-close-btn" data-close="manuscript-modal" aria-label="Close">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
          </button>
        </div>
        <div class="modal-reader">
          ${DATA.purpleHazeExcerpts
            .map(
              (p) => `
            <div class="poem-block">
              <h4>${p.title}</h4>
              <p>${p.text}</p>
            </div>
          `
            )
            .join("")}
          <div style="text-align:center; padding-top:8px;">
            <a class="btn solid" href="${DATA.brand.links.purpleHazeDrive}" target="_blank" rel="noopener">
              Open Full 62-Page Manuscript
            </a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(mModal);

    document.addEventListener("click", (e) => {
      const yt = e.target.closest("[data-youtube-id]");
      if (yt) {
        e.preventDefault();
        const id = yt.getAttribute("data-youtube-id");
        const title = yt.getAttribute("data-youtube-title") || "Film — Archived by J";
        document.getElementById("video-modal-title").textContent = title;
        document.getElementById("video-modal-body").innerHTML = `
          <iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
        `;
        vModal.classList.add("is-open");
        return;
      }

      if (e.target.closest("[data-open-manuscript]")) {
        e.preventDefault();
        mModal.classList.add("is-open");
        return;
      }

      if (e.target.closest('[data-close="video-modal"]') || e.target === vModal) {
        vModal.classList.remove("is-open");
        document.getElementById("video-modal-body").innerHTML = "";
      }
      if (e.target.closest('[data-close="manuscript-modal"]') || e.target === mModal) {
        mModal.classList.remove("is-open");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      vModal.classList.remove("is-open");
      document.getElementById("video-modal-body").innerHTML = "";
      mModal.classList.remove("is-open");
    });
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("cName").value.trim();
      const topic = document.getElementById("cTopic").value;
      const msg = document.getElementById("cMsg").value.trim();
      const subject = encodeURIComponent(`Archived by J Inquiry — ${topic}`);
      const body = encodeURIComponent(`Hi Joyce,\n\nMy name is ${name || "a visitor"}.\n\n${msg}`);
      window.location.href = `mailto:j.jnalubega1@gmail.com?subject=${subject}&body=${body}`;
      const status = document.getElementById("formMsg");
      if (status) status.textContent = "Opening your email app to send this message to Joyce...";
    });
  }

  function initScrollReveals() {
    const targets = document.querySelectorAll(
      ".intro, .head-row, .part, .quote-row, .pillars > div, .card, .r, .proof > *, .two > *, .part-head, .gallery figure, .inline-player, .next, .pagehead, .offer > div, .contact-form"
    );

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    targets.forEach((el, idx) => {
      if (!el.classList.contains("reveal")) {
        el.classList.add("reveal");
        const stagger = idx % 4;
        if (stagger > 0) el.classList.add(`reveal-delay-${stagger}`);
      }
      observer.observe(el);
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.ARCHIVE_READY) await window.ARCHIVE_READY;
    initHeader();
    initHeroVideo();
    initEpisodes();
    initJournalRows();
    initModals();
    initContactForm();
    initScrollReveals();
  });
})();
