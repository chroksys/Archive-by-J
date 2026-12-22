/* ==========================================================================
   ARCHIVE BY J — Scroll Reveals, Modals, Archive Filter & Interactive Lists
   ========================================================================== */

(function () {
  const DATA = window.ARCHIVE_DATA;
  if (!DATA) return;

  const ICON_PLAY =
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.4L13.6 8 4 13.6V2.4z"/></svg>';

  /* 1. Floating Nav Adaptive Contrast + Scroll State + Mobile Drawer */
  function initNavigation() {
    const header = document.querySelector(".site-header");
    if (header) {
      const updateNavContrast = () => {
        if (header.classList.contains("is-transparent")) {
          header.classList.toggle("is-scrolled", window.scrollY > 50);
        }
        const darkSections = document.querySelectorAll(
          ".hero-video-section, .page-banner, .band-espresso, .site-footer"
        );
        const navY = 48; // Vertical center of the floating pill navbar
        let overDark = false;
        darkSections.forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          if (navY >= rect.top && navY <= rect.bottom) {
            overDark = true;
          }
        });
        header.classList.toggle("is-on-dark", overDark);
      };

      window.addEventListener("scroll", updateNavContrast, { passive: true });
      window.addEventListener("resize", updateNavContrast, { passive: true });
      updateNavContrast();
    }

    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-nav");
    if (toggle && drawer) {
      toggle.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        toggle.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
      });
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          toggle.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
        });
      });
    }
  }

  /* 2. Smooth Scroll Reveal Choreography */
  let revealObserver = null;
  function initScrollReveals() {
    const targets = document.querySelectorAll(
      ".section-header, .statement-grid, .destination-card, .podcast-cover-box, .episode-row, .note-card, .category-index-item, .pillar-card, .place-story, .country-intro-block, .about-editorial, .film-card, .archive-item, .archival-ornament"
    );

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
      );
    }

    targets.forEach((el, idx) => {
      if (!el.classList.contains("reveal")) {
        el.classList.add("reveal");
        const stagger = idx % 4;
        if (stagger > 0) el.classList.add(`reveal-delay-${stagger}`);
      }
      revealObserver.observe(el);
    });
  }

  /* 3. Render Podcast Episode Lists, Notes & Films Dynamically */
  function initEpisodeLists() {
    const DATA = window.ARCHIVE_DATA;
    document.querySelectorAll("[data-episode-list]").forEach((container) => {
      const mode = container.getAttribute("data-episode-list");
      const list = mode === "featured" ? DATA.episodes.filter((e) => e.featured) : DATA.episodes;

      container.innerHTML = list
        .map(
          (ep) => `
        <article class="episode-row">
          <button type="button" class="ep-play-btn" data-play-episode="${ep.id}" aria-label="Play ${ep.title}">
            ${ICON_PLAY}
          </button>
          <div>
            <div class="ep-title">${ep.title}</div>
            <p class="ep-desc">${ep.description}</p>
          </div>
          <div class="ep-meta">
            <div>${ep.duration} · ${ep.date}</div>
          </div>
        </article>
      `
        )
        .join("");
    });

    if (window.ArchivePlayer) window.ArchivePlayer.syncUI();
  }

  function initNotesLists() {
    const DATA = window.ARCHIVE_DATA;
    document.querySelectorAll("[data-notes-list]").forEach((container) => {
      const limit = Number(container.getAttribute("data-notes-list")) || DATA.notes.length;
      const list = DATA.notes.slice(0, limit);
      container.innerHTML = list
        .map((note) => {
          const footerBtns =
            note.type === "manuscript"
              ? `<button type="button" class="editorial-link" data-open-manuscript>Read Excerpts <span class="btn-arrow">›</span></button>
                 <a href="${note.url}" target="_blank" rel="noopener" class="editorial-link">Full PDF <span class="btn-arrow">›</span></a>`
              : `<a href="${note.url}" target="_blank" rel="noopener" class="editorial-link">Read Essay <span class="btn-arrow">›</span></a>`;
          return `
            <article class="note-card">
              <div class="note-media">
                <img src="${note.image}" alt="${note.title}" loading="lazy" />
              </div>
              <div class="note-body">
                <h3 class="display-sm">${note.title}</h3>
                <p>${note.excerpt}</p>
                <div class="note-footer">${footerBtns}</div>
              </div>
            </article>
          `;
        })
        .join("");
    });
  }

  function initFilmsList() {
    const DATA = window.ARCHIVE_DATA;
    document.querySelectorAll("[data-films-list]").forEach((container) => {
      container.innerHTML = DATA.films
        .map(
          (film) => `
        <article
          class="film-card"
          data-youtube-id="${film.id}"
          data-youtube-title="${film.title}">
          <div class="film-poster">
            <img src="${film.thumbnail}" alt="${film.title}" loading="lazy" />
            <div class="film-play-overlay">
              <div class="film-play-box">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.4L13.6 8 4 13.6V2.4z"/></svg>
              </div>
            </div>
          </div>
          <h3 class="display-sm" style="color:var(--cream-50); margin-top:0.2rem;">${film.title}</h3>
          <p style="color:var(--sand-300); margin-top:0.5rem;">${film.description}</p>
        </article>
      `
        )
        .join("");
    });
  }

  /* 4. Video Theater Modal */
  function initVideoModal() {
    let modal = document.getElementById("video-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "video-modal";
      modal.className = "modal-backdrop";
      modal.innerHTML = `
        <div class="modal-frame" role="dialog" aria-modal="true" aria-label="Film player">
          <div class="modal-header">
            <span class="eyebrow" id="video-modal-title">Film</span>
            <button type="button" class="modal-close" data-close-modal="video-modal" aria-label="Close">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
            </button>
          </div>
          <div class="modal-video-wrap" id="video-modal-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-youtube-id]");
      if (trigger) {
        e.preventDefault();
        const ytId = trigger.getAttribute("data-youtube-id");
        const title = trigger.getAttribute("data-youtube-title") || "Film — Archive by J";
        document.getElementById("video-modal-title").textContent = title;
        document.getElementById("video-modal-body").innerHTML = `
          <iframe
            src="https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1"
            title="${title}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
          </iframe>
        `;
        modal.classList.add("is-open");
      }

      if (e.target.closest('[data-close-modal="video-modal"]') || e.target === modal) {
        modal.classList.remove("is-open");
        document.getElementById("video-modal-body").innerHTML = "";
      }
    });
  }

  /* 5. Purple Haze Manuscript Reader Modal */
  function initManuscriptModal() {
    let modal = document.getElementById("manuscript-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "manuscript-modal";
      modal.className = "modal-backdrop";
      modal.innerHTML = `
        <div class="modal-frame" role="dialog" aria-modal="true" aria-label="Purple Haze Manuscript Excerpts">
          <div class="modal-header">
            <span class="eyebrow">Purple Haze · Selected Excerpts by _J_</span>
            <button type="button" class="modal-close" data-close-modal="manuscript-modal" aria-label="Close">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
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
            <div style="text-align:center; padding-top:1rem;">
              <a class="btn-primary" href="${DATA.brand.links.purpleHazeDrive}" target="_blank" rel="noopener">
                Open Full 62-Page Manuscript <span class="btn-arrow">›</span>
              </a>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-open-manuscript]")) {
        e.preventDefault();
        modal.classList.add("is-open");
      }
      if (e.target.closest('[data-close-modal="manuscript-modal"]') || e.target === modal) {
        modal.classList.remove("is-open");
      }
    });
  }

  /* 6. Archive Page: 9-Category Filter + Lightbox */
  function initArchiveGallery() {
    const DATA = window.ARCHIVE_DATA;
    const filterBar = document.getElementById("archive-filters");
    const grid = document.getElementById("archive-grid");
    if (!filterBar || !grid) return;

    const params = new URLSearchParams(window.location.search);
    let activeCategory = params.get("category") || "all";

    function renderFilters() {
      filterBar.innerHTML = DATA.archiveCategories
        .map(
          (cat) => `
        <button type="button" class="filter-btn ${cat.id === activeCategory ? "active" : ""}" data-filter="${cat.id}">
          ${cat.label}
        </button>
      `
        )
        .join("");
    }

    function renderGrid() {
      const items =
        activeCategory === "all"
          ? DATA.archiveItems
          : DATA.archiveItems.filter((item) => item.category === activeCategory);

      grid.innerHTML = items
        .map(
          (item) => `
        <figure class="archive-item ${item.wide && activeCategory === "all" ? "is-wide" : ""}"
                data-category="${item.category}"
                data-lightbox-code="${item.code}">
          <div class="archive-thumb">
            <img src="${item.image}" alt="${item.title} — ${item.location}" loading="lazy" />
          </div>
          <figcaption class="archive-caption">
            <div class="archive-caption-top">
              <span class="archive-caption-title">${item.title}</span>
              <span class="archive-caption-code">${item.location}</span>
            </div>
            <p class="archive-caption-teaser">${item.teaser}</p>
            <span class="archive-caption-cta">Read Notes ›</span>
          </figcaption>
        </figure>
      `
        )
        .join("");

      initScrollReveals();
    }

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      activeCategory = btn.getAttribute("data-filter");
      renderFilters();
      renderGrid();
    });

    const lb = document.createElement("div");
    lb.id = "archive-lightbox";
    lb.className = "modal-backdrop";
    lb.innerHTML = `
      <div class="modal-frame modal-frame-spread" role="dialog" aria-modal="true" aria-label="Magazine issue reader">
        <div class="magazine-spread">
          <div class="magazine-spread-media">
            <img id="lb-img" src="" alt="" />
          </div>
          <div class="magazine-spread-body">
            <div class="magazine-spread-top">
              <span class="eyebrow" id="lb-volume">Volume</span>
              <button type="button" class="modal-close-light" data-close-modal="archive-lightbox" aria-label="Close">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>
              </button>
            </div>
            <h3 class="display-md" id="lb-title"></h3>
            <blockquote class="magazine-spread-quote" id="lb-quote"></blockquote>
            <div class="magazine-spread-story" id="lb-story"></div>
            <div id="lb-actions" style="margin-top:0.5rem;"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(lb);

    grid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-lightbox-code]");
      if (!card) return;
      const code = card.getAttribute("data-lightbox-code");
      const item = DATA.archiveItems.find((i) => i.code === code);
      if (!item) return;

      document.getElementById("lb-volume").textContent = `${item.volume} · ${item.location}`;
      document.getElementById("lb-img").src = item.image;
      document.getElementById("lb-img").alt = item.title;
      document.getElementById("lb-title").textContent = item.title;
      document.getElementById("lb-quote").textContent = `“${item.quote}”`;
      document.getElementById("lb-story").innerHTML = item.story.map((p) => `<p>${p}</p>`).join("");

      const actionsEl = document.getElementById("lb-actions");
      if (item.episodeId) {
        actionsEl.innerHTML = `<button type="button" class="btn-primary" data-play-episode="${item.episodeId}">${item.ctaLabel} ▸</button>`;
      } else if (item.youtubeId) {
        actionsEl.innerHTML = `<button type="button" class="btn-primary" data-youtube-id="${item.youtubeId}" data-youtube-title="${item.title}">${item.ctaLabel} ▸</button>`;
      } else if (item.destinationUrl) {
        actionsEl.innerHTML = `<a href="${item.destinationUrl}" class="btn-primary">${item.ctaLabel} <span class="btn-arrow">›</span></a>`;
      } else {
        actionsEl.innerHTML = "";
      }

      lb.classList.add("is-open");
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-close-modal="archive-lightbox"]') || e.target === lb) {
        lb.classList.remove("is-open");
      }
    });

    renderFilters();
    renderGrid();
  }

  /* 7. Destinations Country Tabs */
  function initDestinationTabs() {
    const tabs = document.querySelectorAll("[data-country-tab]");
    const panels = document.querySelectorAll("[data-country-panel]");
    if (!tabs.length || !panels.length) return;

    function selectCountry(country) {
      tabs.forEach((t) => t.classList.toggle("active", t.getAttribute("data-country-tab") === country));
      panels.forEach((p) => {
        const match = p.getAttribute("data-country-panel") === country;
        p.style.display = match ? "block" : "none";
      });
      initScrollReveals();
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => selectCountry(tab.getAttribute("data-country-tab")));
    });

    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (["uganda", "kenya", "tanzania"].includes(hash)) {
      selectCountry(hash);
    } else {
      selectCountry("uganda");
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => {
      m.classList.remove("is-open");
      if (m.id === "video-modal") {
        document.getElementById("video-modal-body").innerHTML = "";
      }
    });
  });

  /* 8. Seamless Hero Background Video Fade-In (stays on local poster until video plays) */
  function initHeroVideoReveal() {
    const iframe = document.getElementById("hero-yt-player");
    if (!iframe) return;

    const revealVideo = () => iframe.classList.add("is-playing");

    // Listen to YouTube IFrame API state messages (playerState 1 === PLAYING)
    window.addEventListener("message", (event) => {
      if (!event.origin || !event.origin.includes("youtube.com")) return;
      try {
        const payload = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (
          payload &&
          ((payload.event === "onStateChange" && payload.info === 1) ||
            (payload.event === "infoDelivery" && payload.info && payload.info.playerState === 1))
        ) {
          revealVideo();
        }
      } catch (_) {}
    });

    // Subscribe to YouTube iframe events once the iframe finishes loading
    iframe.addEventListener("load", () => {
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: "listening", id: "hero-yt-player" }),
          "https://www.youtube.com"
        );
      } catch (_) {}
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (window.ARCHIVE_READY) {
      await window.ARCHIVE_READY;
    }
    initNavigation();
    initHeroVideoReveal();
    initEpisodeLists();
    initNotesLists();
    initFilmsList();
    initVideoModal();
    initManuscriptModal();
    initArchiveGallery();
    initDestinationTabs();
    initScrollReveals();
  });
})();
