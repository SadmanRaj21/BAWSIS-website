/**
 * BAWSIS — 1st Anniversary 2026 Photo & Video Showcase Renderer
 * Populates #activities exclusively from window.SITE_CONFIG.activities,
 * referencing read-only media in assets/events/anniversary-2026/.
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

    var photos = Array.isArray(data.photos) ? data.photos : [];
    var videos = Array.isArray(data.videos) ? data.videos : [];
    var featured = data.featuredEvent || null;

    section.innerHTML = "";
    var headingId = "activities-heading";
    section.setAttribute("aria-labelledby", headingId);

    var container = createEl("div", "activities__container");

    /* Section Header */
    var header = createEl("div", "activities__header");
    if (data.eyebrow) {
      header.appendChild(createEl("span", "activities__eyebrow", data.eyebrow));
    }
    if (data.heading) {
      var h2 = createEl("h2", "activities__heading", data.heading);
      h2.id = headingId;
      header.appendChild(h2);
    }
    if (data.subtitle) {
      header.appendChild(createEl("p", "activities__subtitle", data.subtitle));
    }
    container.appendChild(header);

    /* Featured Event Card */
    if (featured && (featured.title || featured.summary)) {
      var featuredCard = createEl("article", "activities__featured");
      var featuredTop = createEl("div", "activities__featured-top");

      if (featured.title) {
        featuredTop.appendChild(createEl("h3", "activities__featured-title", featured.title));
      }

      var metaWrap = createEl("div", "activities__featured-meta");
      if (featured.date) {
        metaWrap.appendChild(createEl("span", "activities__meta-pill", featured.date));
      }
      if (featured.location) {
        metaWrap.appendChild(createEl("span", "activities__meta-pill", featured.location));
      }
      if (metaWrap.childNodes.length > 0) {
        featuredTop.appendChild(metaWrap);
      }

      featuredCard.appendChild(featuredTop);

      if (featured.summary) {
        featuredCard.appendChild(createEl("p", "activities__featured-summary", featured.summary));
      }
      container.appendChild(featuredCard);
    }

    /* Lightbox State & Builders */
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
    prevBtn.setAttribute("aria-label", "Previous");

    var nextBtn = createEl("button", "activities__lightbox-btn", "\u203A");
    nextBtn.type = "button";
    nextBtn.setAttribute("aria-label", "Next");

    var closeBtn = createEl("button", "activities__lightbox-btn", "\u00D7");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");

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
      if (photos.length === 0) {
        return;
      }
      var wrapped = ((index % photos.length) + photos.length) % photos.length;
      activeIndex = wrapped;
      var photo = photos[wrapped];
      lightboxImg.src = photo.src || "";
      lightboxImg.alt = photo.alt || photo.caption || "";
      lightboxCaption.textContent = photo.caption || photo.alt || "";
      counter.textContent = (wrapped + 1) + " / " + photos.length;
      lightbox.setAttribute("aria-label", photo.caption || photo.alt || "");
    }

    function openLightbox(index, triggerEl) {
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

    /* Photo Grid */
    if (photos.length > 0) {
      var photoGrid = createEl("div", "activities__photo-grid");
      photos.forEach(function (photo, idx) {
        if (!photo || !photo.src) {
          return;
        }
        var figure = createEl("figure", "activities__photo-card");
        var trigger = createEl("button", "activities__photo-trigger");
        trigger.type = "button";
        trigger.setAttribute("aria-label", photo.caption || photo.alt || "");

        var img = createEl("img", "activities__photo-img");
        img.src = photo.src;
        img.alt = photo.alt || photo.caption || "";
        img.loading = "lazy";
        img.decoding = "async";

        trigger.appendChild(img);
        trigger.addEventListener("click", function () {
          openLightbox(idx, trigger);
        });

        figure.appendChild(trigger);
        if (photo.caption) {
          figure.appendChild(createEl("figcaption", "activities__photo-caption", photo.caption));
        }
        photoGrid.appendChild(figure);
      });
      container.appendChild(photoGrid);
    }

    /* Video Showcase Grid */
    if (videos.length > 0) {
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
        videoEl.preload = "metadata";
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
          body.appendChild(createEl("h3", "activities__video-title", vid.title));
        }
        if (vid.caption) {
          body.appendChild(createEl("p", "activities__video-caption", vid.caption));
        }
        card.appendChild(body);
        videoGrid.appendChild(card);
      });
      container.appendChild(videoGrid);
    }

    section.appendChild(container);
    if (photos.length > 0) {
      section.appendChild(lightbox);
    }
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
