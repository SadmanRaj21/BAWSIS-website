/**
 * BAWSIS — About, Skatteverket Governance, Founder Spotlight & Roadmap Renderer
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

  function findNavItem(config, pageId) {
    var navItems = Array.isArray(config && config.navigation) ? config.navigation : [];
    for (var i = 0; i < navItems.length; i += 1) {
      if (navItems[i] && navItems[i].pageId === pageId) {
        return navItems[i];
      }
    }
    return null;
  }

  function addGovernanceRow(list, label, value) {
    if (!value) {
      return;
    }
    var row = createEl("div", "about__governance-row");
    row.appendChild(createEl("dt", "about__governance-label", label));
    row.appendChild(createEl("dd", "about__governance-value", value));
    list.appendChild(row);
  }

  function renderAbout(config) {
    var section = document.getElementById("about");
    var about = config && config.about;
    var org = (config && config.organization) || {};
    var contact = (config && config.contact) || {};
    if (!section || !about) {
      return;
    }

    section.innerHTML = "";
    var headingId = "about-heading";
    section.setAttribute("aria-labelledby", headingId);

    /* Editorial Page Banner */
    var banner = createEl("div", "page-banner");
    var bannerInner = createEl("div", "page-banner__inner");
    if (about.eyebrow) {
      bannerInner.appendChild(createEl("span", "editorial-kicker", about.eyebrow));
    }
    if (about.heading) {
      var h1 = createEl("h1", "page-banner__heading", about.heading);
      h1.id = headingId;
      bannerInner.appendChild(h1);
    }
    if (about.subtitle) {
      bannerInner.appendChild(createEl("p", "page-banner__subtitle", about.subtitle));
    }
    banner.appendChild(bannerInner);
    section.appendChild(banner);

    var container = createEl("div", "about__container");

    /* Mission + Skatteverket Governance Dossier */
    var spread = createEl("div", "about__spread");

    var missionCol = createEl("div", "about__mission-col");
    if (about.missionTitle) {
      missionCol.appendChild(createEl("h2", "about__section-title", about.missionTitle));
    }
    if (about.missionText) {
      missionCol.appendChild(createEl("p", "about__mission-text", about.missionText));
    }
    spread.appendChild(missionCol);

    var sealBox = createEl("aside", "about__seal-box");
    var sealTop = createEl("div", "about__seal-top");
    if (org.logoPath) {
      var sealImg = createEl("img", "about__seal-img");
      sealImg.src = org.logoPath;
      sealImg.alt = org.logoAlt || org.shortName || "";
      sealTop.appendChild(sealImg);
    }
    var sealMeta = createEl("div", "about__seal-meta");
    if (org.shortName) {
      sealMeta.appendChild(createEl("p", "about__seal-name", org.shortName));
    }
    if (org.orgNumber) {
      sealMeta.appendChild(createEl("p", "about__seal-org", org.orgNumber));
    }
    sealTop.appendChild(sealMeta);
    sealBox.appendChild(sealTop);

    var govList = createEl("dl", "about__governance-list");
    addGovernanceRow(govList, org.shortName || "Association", org.name);
    addGovernanceRow(govList, "Legal Form", org.legalForm);
    addGovernanceRow(
      govList,
      "Registry",
      [org.registryAuthority, org.registeredDate].filter(Boolean).join(" · ")
    );
    addGovernanceRow(govList, "Location", org.location);
    sealBox.appendChild(govList);
    spread.appendChild(sealBox);

    container.appendChild(spread);

    /* Founder Spotlight — Jakia Parvin */
    if (org.founder) {
      var founder = org.founder;
      var founderSpread = createEl("article", "about-founder");
      if (founder.photo) {
        var fig = createEl("figure", "about-founder__media");
        var img = createEl("img", "about-founder__photo");
        img.src = founder.photo;
        img.alt = founder.photoAlt || founder.name || "";
        img.loading = "lazy";
        img.decoding = "async";
        fig.appendChild(img);
        founderSpread.appendChild(fig);
      }

      var fBody = createEl("div", "about-founder__body");
      if (founder.role) {
        fBody.appendChild(createEl("span", "editorial-kicker", founder.role));
      }
      if (founder.quote) {
        fBody.appendChild(createEl("blockquote", "about-founder__quote", "\u201C" + founder.quote + "\u201D"));
      }
      if (founder.bio) {
        fBody.appendChild(createEl("p", "about-founder__bio", founder.bio));
      }
      var sig = createEl("div", "about-founder__signature");
      if (founder.name) {
        sig.appendChild(createEl("span", "about-founder__name", founder.name));
      }
      if (founder.role) {
        sig.appendChild(createEl("span", "about-founder__role", founder.role));
      }
      fBody.appendChild(sig);
      founderSpread.appendChild(fBody);
      container.appendChild(founderSpread);
    }

    /* Official Chartered Aims (all 10 from Stadgar Section 3) */
    if (Array.isArray(about.aims) && about.aims.length > 0) {
      var charterBlock = createEl("div", "charter-block");
      var charterHeader = createEl("div", "charter-block__header");
      if (about.aimsHeading) {
        charterHeader.appendChild(createEl("h2", "about__section-title", about.aimsHeading));
      }
      if (about.aimsSubtitle) {
        charterHeader.appendChild(createEl("p", "charter-block__subtitle", about.aimsSubtitle));
      }
      charterBlock.appendChild(charterHeader);

      var aimsList = createEl("ol", "charter-aims");
      about.aims.forEach(function (aim, idx) {
        var li = createEl("li", "charter-aims__item");
        li.appendChild(createEl("span", "charter-aims__num", formatIndex(idx)));
        li.appendChild(createEl("span", "charter-aims__text", aim));
        aimsList.appendChild(li);
      });
      charterBlock.appendChild(aimsList);

      /* 5 Guiding Principles + Free Membership Split */
      var principlesGrid = createEl("div", "principles-grid");

      if (Array.isArray(about.principles) && about.principles.length > 0) {
        var pCol = createEl("div");
        if (about.principlesHeading) {
          pCol.appendChild(createEl("h3", "about__section-title", about.principlesHeading));
        }
        var pList = createEl("ol", "principles-list");
        about.principles.forEach(function (p, idx) {
          var item = createEl("li", "principles-list__item");
          item.appendChild(createEl("span", "principles-list__num", formatIndex(idx)));
          item.appendChild(createEl("span", "", p));
          pList.appendChild(item);
        });
        pCol.appendChild(pList);
        principlesGrid.appendChild(pCol);
      }

      if (about.membershipTitle || about.membershipText) {
        var mBox = createEl("aside", "membership-callout");
        if (about.membershipTitle) {
          mBox.appendChild(createEl("h3", "membership-callout__title", about.membershipTitle));
        }
        if (about.membershipText) {
          mBox.appendChild(createEl("p", "membership-callout__text", about.membershipText));
        }
        var contactNav = findNavItem(config, "contact");
        var ctaLabel = contact.eyebrow || (contactNav && contactNav.label);
        var ctaHref = (contactNav && contactNav.href) || "contact.html";
        if (ctaLabel) {
          var joinBtn = createEl("a", "editorial-btn editorial-btn--crimson", ctaLabel);
          joinBtn.href = ctaHref;
          mBox.appendChild(joinBtn);
        }
        principlesGrid.appendChild(mBox);
      }

      charterBlock.appendChild(principlesGrid);
      container.appendChild(charterBlock);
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

    var container = createEl("div", "roadmap__container");

    var header = createEl("div", "roadmap__header");
    if (roadmap.eyebrow) {
      header.appendChild(createEl("span", "editorial-kicker", roadmap.eyebrow));
    }
    if (roadmap.heading) {
      var h2 = createEl("h2", "roadmap__heading", roadmap.heading);
      h2.id = headingId;
      header.appendChild(h2);
    }
    if (roadmap.subtitle) {
      header.appendChild(createEl("p", "roadmap__subtitle", roadmap.subtitle));
    }
    container.appendChild(header);

    if (Array.isArray(roadmap.items) && roadmap.items.length > 0) {
      var ledger = createEl("ol", "roadmap__ledger");
      roadmap.items.forEach(function (item, idx) {
        if (!item) {
          return;
        }
        var row = createEl("li", "roadmap__row");

        var meta = createEl("div", "roadmap__meta");
        meta.appendChild(createEl("span", "roadmap__step", formatIndex(idx)));
        if (item.phase) {
          var phase = createEl("span", "roadmap__phase", item.phase);
          phase.setAttribute("data-phase", String(item.phase).toLowerCase().trim());
          meta.appendChild(phase);
        }
        row.appendChild(meta);

        if (item.title) {
          row.appendChild(createEl("h3", "roadmap__title", item.title));
        }
        if (item.description) {
          row.appendChild(createEl("p", "roadmap__desc", item.description));
        }

        ledger.appendChild(row);
      });
      container.appendChild(ledger);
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
