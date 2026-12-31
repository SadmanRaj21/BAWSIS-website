/**
 * BAWSIS — Responsive Header & Hero Renderer
 * Populates #site-header and #hero exclusively from window.SITE_CONFIG.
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

  function renderHeader(config) {
    var header = document.getElementById("site-header");
    if (!header || !config) {
      return;
    }

    var org = config.organization || {};
    var navItems = Array.isArray(config.navigation) ? config.navigation : [];
    var homeHref = navItems.length > 0 && navItems[0].href ? navItems[0].href : "#hero";

    header.innerHTML = "";

    var inner = createEl("div", "site-header__inner");

    /* Brand link */
    var brand = createEl("a", "site-header__brand");
    brand.href = homeHref;
    if (org.name) {
      brand.setAttribute("aria-label", org.name);
    }

    if (org.logoPath) {
      var logo = createEl("img", "site-header__logo");
      logo.src = org.logoPath;
      logo.alt = org.logoAlt || org.shortName || "";
      logo.width = 48;
      logo.height = 48;
      brand.appendChild(logo);
    }

    var brandText = createEl("span", "site-header__brand-text");
    if (org.shortName) {
      brandText.appendChild(createEl("span", "site-header__short-name", org.shortName));
    }
    if (org.anniversaryLabel) {
      brandText.appendChild(createEl("span", "site-header__anniversary", org.anniversaryLabel));
    }
    brand.appendChild(brandText);
    inner.appendChild(brand);

    /* Mobile navigation toggle */
    var navId = "site-header-nav";
    var toggle = createEl("button", "site-header__toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", navId);
    toggle.setAttribute("aria-label", org.shortName ? org.shortName + " navigation" : "Toggle navigation");

    for (var i = 0; i < 3; i += 1) {
      var bar = createEl("span", "site-header__toggle-bar");
      bar.setAttribute("aria-hidden", "true");
      toggle.appendChild(bar);
    }
    inner.appendChild(toggle);

    /* Navigation menu */
    var nav = createEl("nav", "site-header__nav");
    nav.id = navId;
    nav.setAttribute("data-open", "false");
    nav.setAttribute("aria-label", org.shortName ? org.shortName + " sections" : "Primary");

    var list = createEl("ul", "site-header__nav-list");
    navItems.forEach(function (item) {
      if (!item || !item.label || !item.href) {
        return;
      }
      var li = createEl("li", "site-header__nav-item");
      var link = createEl("a", "site-header__nav-link", item.label);
      link.href = item.href;
      li.appendChild(link);
      list.appendChild(li);
    });
    nav.appendChild(list);
    inner.appendChild(nav);

    header.appendChild(inner);

    /* Interactive mobile menu behavior */
    function setMenuOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.setAttribute("data-open", open ? "true" : "false");
    }

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    nav.addEventListener("click", function (event) {
      if (event.target && event.target.closest("a")) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 768 && toggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
      }
    });
  }

  function renderHero(config) {
    var heroSection = document.getElementById("hero");
    if (!heroSection || !config) {
      return;
    }

    var org = config.organization || {};
    var hero = config.hero || {};

    heroSection.innerHTML = "";

    var container = createEl("div", "hero__container");
    var grid = createEl("div", "hero__grid");

    /* Left editorial column */
    var content = createEl("div", "hero__content");

    if (hero.badge) {
      var badge = createEl("div", "hero__badge");
      var dot = createEl("span", "hero__badge-dot");
      dot.setAttribute("aria-hidden", "true");
      badge.appendChild(dot);
      badge.appendChild(createEl("span", "", hero.badge));
      content.appendChild(badge);
    }

    if (hero.headline) {
      content.appendChild(createEl("h1", "hero__headline", hero.headline));
    }

    if (hero.subheadline) {
      content.appendChild(createEl("p", "hero__subheadline", hero.subheadline));
    }

    var actions = createEl("div", "hero__actions");
    if (hero.primaryCta && hero.primaryCta.label && hero.primaryCta.href) {
      var primary = createEl("a", "hero__cta hero__cta--primary", hero.primaryCta.label);
      primary.href = hero.primaryCta.href;
      actions.appendChild(primary);
    }
    if (hero.secondaryCta && hero.secondaryCta.label && hero.secondaryCta.href) {
      var secondary = createEl("a", "hero__cta hero__cta--secondary", hero.secondaryCta.label);
      secondary.href = hero.secondaryCta.href;
      actions.appendChild(secondary);
    }
    if (actions.childNodes.length > 0) {
      content.appendChild(actions);
    }

    grid.appendChild(content);

    /* Right official emblem card */
    var emblemCard = createEl("div", "hero__emblem-card");
    if (org.logoPath) {
      var emblemImg = createEl("img", "hero__emblem-img");
      emblemImg.src = org.logoPath;
      emblemImg.alt = org.logoAlt || org.name || "";
      emblemImg.width = 240;
      emblemImg.height = 240;
      emblemCard.appendChild(emblemImg);
    }
    if (org.tagline) {
      emblemCard.appendChild(createEl("p", "hero__emblem-tagline", org.tagline));
    }
    if (org.anniversaryLabel) {
      emblemCard.appendChild(createEl("span", "hero__emblem-pill", org.anniversaryLabel));
    }
    grid.appendChild(emblemCard);

    container.appendChild(grid);

    /* Highlights strip */
    if (Array.isArray(hero.highlights) && hero.highlights.length > 0) {
      var highlightsList = createEl("ul", "hero__highlights");
      hero.highlights.forEach(function (item) {
        if (!item) {
          return;
        }
        var li = createEl("li", "hero__highlight-item");
        if (item.value) {
          li.appendChild(createEl("span", "hero__highlight-value", item.value));
        }
        if (item.label) {
          li.appendChild(createEl("span", "hero__highlight-label", item.label));
        }
        highlightsList.appendChild(li);
      });
      container.appendChild(highlightsList);
    }

    heroSection.appendChild(container);
  }

  function init() {
    if (!window.SITE_CONFIG) {
      return;
    }
    renderHeader(window.SITE_CONFIG);
    renderHero(window.SITE_CONFIG);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
