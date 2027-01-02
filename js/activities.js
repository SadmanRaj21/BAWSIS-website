/**
 * BAWSIS — Activities & Archive Renderer
 * Populates #activities exclusively from window.SITE_CONFIG.activities,
 * featuring scalable archive entries, category filters, magazine photo essays,
 * keyboard-accessible lightbox, and video showcase.
 */
(function () {
  "use strict";

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function renderActivities(config) {
    var section = document.getElementById("activities");
    var data = config && config.activities;
    if (!section || !data) {
      return;
    }

    var entries = Array.isArray(data.entries) ? data.entries : [];
    var categories = Array.isArray(data.categories) ? data.categories : [];

    section.innerHTML = "";
    var headingId = "activities-heading";
    section.setAttribute("aria-labelledby", headingId);

    /* Page Banner */
    var banner = createEl("div", "page-banner");
    var bannerInner = createEl("div", "page-banner__inner");
    if (data.eyebrow) {
      bannerInner.appendChild(createEl("span", "editorial-kicker", data.eyebrow));
    }
    if (data.heading) {
      var h1 = createEl("h1", "page-banner__heading", data.heading);
      h1.id = headingId;
      bannerInner.appendChild(h1);
    }
    if (data.subtitle) {
      bannerInner.appendChild(createEl("p", "page-banner__subtitle", data.subtitle));
    }
    banner.appendChild(bannerInner);
    section.appendChild(banner);

    var container = createEl("div", "activities__container");

    /* Lightbox State */
    var activePhotos = [];
    var activeIndex = -1;
    var lastTrigger = null;

    var lightbox = createEl("div", "activities__lightbox");
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.setAttribute("data-open", "false");

    var dialog = createEl("div", "activities__lightbox-dialog");
    var bar = createEl("div", "activities__lightbox-bar");
    var counter = createEl("span", "activities__lightbox-counter", "");
    var controls = createEl("div", "activities__lightbox-controls");

    var prevBtn = createEl("button", "activities__lightbox-btn", "\u2039");
    prevBtn.type = "button";
    prevBtn.setAttribute("aria-label", "Previous photograph");

    var nextBtn = createEl("button", "activities__lightbox-btn", "\u203A");
    nextBtn.type = "button";
    nextBtn.setAttribute("aria-label", "Next photograph");

    var closeBtn = createEl("button", "activities__lightbox-btn", "\u00D7");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close lightbox");

    controls.appendChild(prevBtn);
    controls.appendChild(nextBtn);
    controls.appendChild(closeBtn);
    bar.appendChild(counter);
    bar.appendChild(controls);

    var stage = createEl("div", "activities__lightbox-stage");
    var lightboxImg = createEl("img", "activities__lightbox-img");
    stage.appendChild(lightboxImg);

    var lightboxCaption = createEl("p", "activities__lightbox-caption", "");

    dialog.appendChild(bar);
    dialog.appendChild(stage);
    dialog.appendChild(lightboxCaption);
    lightbox.appendChild(dialog);

    function showPhotoAt(index) {
      if (activePhotos.length === 0) {
        return;
      }
      var wrapped = ((index % activePhotos.length) + activePhotos.length) % activePhotos.length;
      activeIndex = wrapped;
      var photo = activePhotos[wrapped];
      lightboxImg.src = photo.src || "";
      lightboxImg.alt = photo.alt || photo.caption || "";
      lightboxCaption.textContent = photo.caption || photo.alt || "";
      counter.textContent = (wrapped + 1) + " / " + activePhotos.length;
      lightbox.setAttribute("aria-label", photo.caption || photo.alt || "");
    }

    function openLightbox(photoList, index, triggerEl) {
      activePhotos = photoList;
      lastTrigger = triggerEl || null;
      showPhotoAt(index);
      lightbox.setAttribute("data-open", "true");
      lightbox.setAttribute("aria-hidden", "false");
      closeBtn.focus();
    }

    function closeLightbox() {
      if (lightbox.getAttribute("data-open") !== "true") {
        return;
      }
      lightbox.setAttribute("data-open", "false");
      lightbox.setAttribute("aria-hidden", "true");
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    prevBtn.addEventListener("click", function () {
      showPhotoAt(activeIndex - 1);
    });
    nextBtn.addEventListener("click", function () {
      showPhotoAt(activeIndex + 1);
    });
    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (lightbox.getAttribute("data-open") !== "true") {
        return;
      }
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        showPhotoAt(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        showPhotoAt(activeIndex + 1);
      }
    });

    /* Category Filter Bar */
    var entryNodes = [];
    var upcomingNode = null;

    if (categories.length > 0) {
      var filterBar = createEl("div", "activities__filters");
      filterBar.setAttribute("role", "group");
      filterBar.setAttribute("aria-label", data.eyebrow || "Archive categories");

      categories.forEach(function (cat, idx) {
        var btn = createEl("button", "activities__filter-btn", cat.label);
        btn.type = "button";
        btn.setAttribute("data-filter", cat.id);
        btn.setAttribute("aria-pressed", idx === 0 ? "true" : "false");

        btn.addEventListener("click", function () {
          var allBtns = filterBar.querySelectorAll(".activities__filter-btn");
          allBtns.forEach(function (b) {
            b.setAttribute("aria-pressed", b === btn ? "true" : "false");
          });
          var selected = cat.id;
          entryNodes.forEach(function (item) {
            var match = selected === "all" || item.category === selected;
            item.node.hidden = !match;
          });
          if (upcomingNode) {
            upcomingNode.hidden = selected === "milestone";
          }
        });

        filterBar.appendChild(btn);
      });
      container.appendChild(filterBar);
    }

    /* Archive Entries */
    entries.forEach(function (entry) {
      if (!entry) {
        return;
      }
      var article = createEl("article", "archive-entry");
      article.id = entry.id || "";

      var head = createEl("div", "archive-entry__head");
      var metaBar = createEl("div", "archive-entry__meta-bar");
      if (entry.index) {
        metaBar.appendChild(createEl("span", "", "Entry " + entry.index));
      }
      if (entry.categoryLabel) {
        metaBar.appendChild(createEl("span", "archive-entry__meta-sep", "/"));
        metaBar.appendChild(createEl("span", "", entry.categoryLabel));
      }
      if (entry.date) {
        metaBar.appendChild(createEl("span", "archive-entry__meta-sep", "/"));
        metaBar.appendChild(createEl("span", "", entry.date));
      }
      if (entry.location) {
        metaBar.appendChild(createEl("span", "archive-entry__meta-sep", "/"));
        metaBar.appendChild(createEl("span", "", entry.location));
      }
      head.appendChild(metaBar);

      if (entry.title) {
        head.appendChild(createEl("h2", "archive-entry__title", entry.title));
      }
      if (entry.summary) {
        head.appendChild(createEl("p", "archive-entry__summary", entry.summary));
      }
      article.appendChild(head);

      /* Curated Magazine Photo Essay */
      var photos = Array.isArray(entry.photos) ? entry.photos : [];
      if (photos.length > 0) {
        var photoGrid = createEl("div", "activities__photo-grid");
        photos.forEach(function (photo, pIdx) {
          if (!photo || !photo.src) {
            return;
          }
          var cardClass = photo.featured
            ? "activities__photo-card activities__photo-card--featured"
            : "activities__photo-card";
          var figure = createEl("figure", cardClass);

          var trigger = createEl("button", "activities__photo-trigger");
          trigger.type = "button";
          trigger.setAttribute("aria-label", photo.caption || photo.alt || "Open photograph");

          var img = createEl("img", "activities__photo-img");
          img.src = photo.src;
          img.alt = photo.alt || photo.caption || "";
          img.loading = pIdx === 0 ? "eager" : "lazy";
          img.decoding = "async";

          trigger.appendChild(img);
          trigger.addEventListener("click", function () {
            openLightbox(photos, pIdx, trigger);
          });

          figure.appendChild(trigger);
          if (photo.caption) {
            figure.appendChild(createEl("figcaption", "activities__photo-caption", photo.caption));
          }
          photoGrid.appendChild(figure);
        });
        article.appendChild(photoGrid);
      }

      /* Video Recordings */
      var videos = Array.isArray(entry.videos) ? entry.videos : [];
      if (videos.length > 0) {
        var videosBlock = createEl("div", "activities__videos-block");
        videosBlock.appendChild(createEl("h3", "activities__subhead", "Recorded Moments"));

        var videoGrid = createEl("div", "activities__video-grid");
        videos.forEach(function (vid) {
          if (!vid || !vid.src) {
            return;
          }
          var card = createEl("article", "activities__video-card");
          var frame = createEl("div", "activities__video-frame");

          var videoEl = createEl("video", "activities__video-player");
          videoEl.controls = true;
          videoEl.playsInline = true;
          videoEl.preload = "none";
          if (vid.poster) {
            videoEl.poster = vid.poster;
          }
          if (vid.title) {
            videoEl.setAttribute("aria-label", vid.title);
          }

          var source = document.createElement("source");
          source.src = vid.src;
          source.type = "video/mp4";
          videoEl.appendChild(source);

          frame.appendChild(videoEl);
          card.appendChild(frame);

          var body = createEl("div", "activities__video-body");
          if (vid.title) {
            body.appendChild(createEl("h4", "activities__video-title", vid.title));
          }
          if (vid.caption) {
            body.appendChild(createEl("p", "activities__video-caption", vid.caption));
          }
          card.appendChild(body);
          videoGrid.appendChild(card);
        });
        videosBlock.appendChild(videoGrid);
        article.appendChild(videosBlock);
      }

      container.appendChild(article);
      entryNodes.push({ category: entry.category || "milestone", node: article });
    });

    /* Upcoming Cultural Showcase & Career Support Notice */
    if (data.upcomingNotice) {
      var up = data.upcomingNotice;
      upcomingNode = createEl("aside", "activities__upcoming");
      if (up.kicker) {
        upcomingNode.appendChild(createEl("span", "editorial-kicker", up.kicker));
      }
      if (up.heading) {
        upcomingNode.appendChild(createEl("h2", "activities__upcoming-heading", up.heading));
      }
      if (up.text) {
        upcomingNode.appendChild(createEl("p", "activities__upcoming-text", up.text));
      }
      if (up.ctaLabel && up.ctaHref) {
        var cta = createEl("a", "editorial-btn editorial-btn--primary", up.ctaLabel);
        cta.href = up.ctaHref;
        upcomingNode.appendChild(cta);
      }
      container.appendChild(upcomingNode);
    }

    section.appendChild(container);
    section.appendChild(lightbox);
  }

  function init() {
    if (!window.SITE_CONFIG) {
      return;
    }
    renderActivities(window.SITE_CONFIG);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
