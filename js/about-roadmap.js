/**
 * BAWSIS — About, Mission & Future Expansion Renderer
 * Populates #about and #future-roadmap exclusively from window.SITE_CONFIG.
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

  function formatIndex(index) {
    var num = index + 1;
    return num < 10 ? "0" + num : String(num);
  }

  function buildSectionHeader(data, headingId) {
    var header = createEl("div", "about-roadmap__header");
    if (data.eyebrow) {
      header.appendChild(createEl("span", "about-roadmap__eyebrow", data.eyebrow));
    }
    if (data.heading) {
      var h2 = createEl("h2", "about-roadmap__heading", data.heading);
      h2.id = headingId;
      header.appendChild(h2);
    }
    if (data.subtitle) {
      header.appendChild(createEl("p", "about-roadmap__subtitle", data.subtitle));
    }
    return header;
  }

  function renderAbout(config) {
    var section = document.getElementById("about");
    var about = config && config.about;
    if (!section || !about) {
      return;
    }

    section.innerHTML = "";
    var headingId = "about-heading";
    section.setAttribute("aria-labelledby", headingId);

    var container = createEl("div", "about-roadmap__container");
    container.appendChild(buildSectionHeader(about, headingId));

    /* Mission callout card */
    if (about.missionTitle || about.missionText) {
      var mission = createEl("article", "about__mission");
      if (about.missionTitle) {
        var title = createEl("h3", "about__mission-title");
        var accent = createEl("span", "about__mission-accent");
        accent.setAttribute("aria-hidden", "true");
        title.appendChild(accent);
        title.appendChild(document.createTextNode(about.missionTitle));
        mission.appendChild(title);
      }
      if (about.missionText) {
        mission.appendChild(createEl("p", "about__mission-text", about.missionText));
      }
      container.appendChild(mission);
    }

    /* Pillars grid */
    if (Array.isArray(about.pillars) && about.pillars.length > 0) {
      var pillarsList = createEl("ol", "about__pillars");
      about.pillars.forEach(function (pillar, idx) {
        if (!pillar) {
          return;
        }
        var li = createEl("li", "about__pillar-card");
        var badge = createEl("span", "about__pillar-index", formatIndex(idx));
        badge.setAttribute("aria-hidden", "true");
        li.appendChild(badge);
        if (pillar.title) {
          li.appendChild(createEl("h3", "about__pillar-title", pillar.title));
        }
        if (pillar.description) {
          li.appendChild(createEl("p", "about__pillar-desc", pillar.description));
        }
        pillarsList.appendChild(li);
      });
      container.appendChild(pillarsList);
    }

    section.appendChild(container);
  }

  function renderRoadmap(config) {
    var section = document.getElementById("future-roadmap");
    var roadmap = config && config.roadmap;
    if (!section || !roadmap) {
      return;
    }

    section.innerHTML = "";
    var headingId = "future-roadmap-heading";
    section.setAttribute("aria-labelledby", headingId);

    var container = createEl("div", "about-roadmap__container");
    container.appendChild(buildSectionHeader(roadmap, headingId));

    if (Array.isArray(roadmap.items) && roadmap.items.length > 0) {
      var grid = createEl("ol", "roadmap__grid");
      roadmap.items.forEach(function (item, idx) {
        if (!item) {
          return;
        }
        var card = createEl("li", "roadmap__card");

        var top = createEl("div", "roadmap__card-top");
        if (item.phase) {
          var phase = createEl("span", "roadmap__phase", item.phase);
          phase.setAttribute("data-phase", String(item.phase).toLowerCase().trim());
          top.appendChild(phase);
        }
        var step = createEl("span", "roadmap__step", formatIndex(idx));
        step.setAttribute("aria-hidden", "true");
        top.appendChild(step);
        card.appendChild(top);

        if (item.title) {
          card.appendChild(createEl("h3", "roadmap__title", item.title));
        }
        if (item.description) {
          card.appendChild(createEl("p", "roadmap__desc", item.description));
        }

        grid.appendChild(card);
      });
      container.appendChild(grid);
    }

    section.appendChild(container);
  }

  function init() {
    if (!window.SITE_CONFIG) {
      return;
    }
    renderAbout(window.SITE_CONFIG);
    renderRoadmap(window.SITE_CONFIG);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
