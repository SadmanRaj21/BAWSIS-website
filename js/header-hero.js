/**
 * BAWSIS — 3-Critic Editorial Masthead, Hero & Home Sections Renderer
 * Populates #site-header (all pages) plus #hero, #home-manifesto, #home-founder,
 * #home-pillars, and #home-spotlight exclusively from window.SITE_CONFIG.
 */
(function () {
  "use strict";

  var FOUNDER_PORTRAIT_FALLBACK =
    "assets/extra/You%20can%20put%20on%20this%20photo%20on%20the%20logo%20%20please%20!.jpeg";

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

  function createHeritageRule() {
    var rule = createEl("div", "heritage-rule");
    rule.setAttribute("aria-hidden", "true");
    rule.appendChild(createEl("span", "heritage-rule__green"));
    rule.appendChild(createEl("span", "heritage-rule__red"));
    return rule;
  }

  function formatIndex(index) {
    var num = index + 1;
    return num < 10 ? "0" + num : String(num);
  }

  function getCurrentPageId() {
    return (document.body && document.body.getAttribute("data-page")) || "home";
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

  function renderHeader(config) {
    var header = document.getElementById("site-header");
    if (!header || !config) {
      return;
    }

    var org = config.organization || {};
    var navItems = Array.isArray(config.navigation) ? config.navigation : [];
    var currentPage = getCurrentPageId();
    var homeNav = findNavItem(config, "home");

    header.innerHTML = "";
    header.appendChild(createHeritageRule());

    var inner = createEl("div", "site-header__inner");

    /* Brand */
    var brand = createEl("a", "site-header__brand");
    brand.href = (homeNav && homeNav.href) || "index.html";
    if (org.name) {
      brand.setAttribute("aria-label", org.shortName ? org.shortName + " — " + org.name : org.name);
    }

    if (org.logoPath) {
      var logo = createEl("img", "site-header__logo");
      logo.src = org.logoPath;
      logo.alt = org.logoAlt || org.shortName || "";
      logo.width = 44;
      logo.height = 44;
      brand.appendChild(logo);
    }

    var brandText = createEl("span", "site-header__brand-text");
    if (org.shortName) {
      brandText.appendChild(createEl("span", "site-header__short-name", org.shortName));
    }
    if (org.subtitle) {
      brandText.appendChild(createEl("span", "site-header__subtitle", org.subtitle));
    }
    brand.appendChild(brandText);
    inner.appendChild(brand);

    /* Mobile Toggle */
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

    /* Navigation */
    var nav = createEl("nav", "site-header__nav");
    nav.id = navId;
    nav.setAttribute("data-open", "false");
    nav.setAttribute("aria-label", org.shortName || "Primary");

    var list = createEl("ul", "site-header__nav-list");
    navItems.forEach(function (item) {
      if (!item || !item.label || !item.href) {
        return;
      }
      var li = createEl("li", "site-header__nav-item");
      var linkClass = "site-header__nav-link";
      if (item.pageId === "donate") {
        linkClass += " site-header__nav-link--donate";
      }
      var link = createEl("a", linkClass, item.label);
      link.href = item.href;
      if (item.pageId && item.pageId === currentPage) {
        link.setAttribute("aria-current", "page");
      }
      li.appendChild(link);
      list.appendChild(li);
    });
    nav.appendChild(list);
    inner.appendChild(nav);

    header.appendChild(inner);

    /* Mobile drawer behavior */
    function setMenuOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.setAttribute("data-open", open ? "true" : "false");
    }

    toggle.addEventListener("click", function () {
      setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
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
      if (toggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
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
    var section = document.getElementById("hero");
    if (!section || !config || !config.hero) {
      return;
    }

    var org = config.organization || {};
    var hero = config.hero;

    section.innerHTML = "";
    var container = createEl("div", "hero__container");
    var grid = createEl("div", "hero__grid");

    /* Editorial Column */
    var content = createEl("div", "hero__content");

    if (hero.kicker) {
      content.appendChild(createEl("span", "editorial-kicker", hero.kicker));
    }
    if (hero.headline) {
      content.appendChild(createEl("h1", "hero__headline", hero.headline));
    }
    if (hero.subheadline) {
      content.appendChild(createEl("p", "hero__subheadline", hero.subheadline));
    }

    var actions = createEl("div", "hero__actions");
    if (hero.primaryCta && hero.primaryCta.label && hero.primaryCta.href) {
      var primary = createEl("a", "editorial-btn editorial-btn--crimson", hero.primaryCta.label);
      primary.href = hero.primaryCta.href;
      actions.appendChild(primary);
    }
    if (hero.secondaryCta && hero.secondaryCta.label && hero.secondaryCta.href) {
      var secondary = createEl("a", "editorial-btn editorial-btn--outline", hero.secondaryCta.label);
      secondary.href = hero.secondaryCta.href;
      actions.appendChild(secondary);
    }
    if (actions.childNodes.length > 0) {
      content.appendChild(actions);
    }

    if (hero.unityNote) {
      content.appendChild(createEl("p", "hero__unity-note", hero.unityNote));
    }

    grid.appendChild(content);

    /* Real Community Unity Photograph Frame */
    if (hero.leadPhoto && hero.leadPhoto.src) {
      var media = createEl("div", "hero__media");
      var figure = createEl("figure", "hero__figure");
      var photoWrap = createEl("div", "hero__photo-wrap");

      var img = createEl("img", "hero__photo");
      img.src = hero.leadPhoto.src;
      img.alt = hero.leadPhoto.alt || "";
      img.decoding = "async";
      photoWrap.appendChild(img);
      figure.appendChild(photoWrap);

      var captionBar = createEl("figcaption", "hero__figcaption");
      captionBar.appendChild(createEl("span", "", hero.leadPhoto.caption || ""));
      if (org.logoPath) {
        var seal = createEl("img", "hero__seal-mini");
        seal.src = org.logoPath;
        seal.alt = "";
        seal.setAttribute("aria-hidden", "true");
        captionBar.appendChild(seal);
      }
      figure.appendChild(captionBar);
      media.appendChild(figure);
      grid.appendChild(media);
    }

    container.appendChild(grid);
    section.appendChild(container);
  }

  function renderHomeManifesto(config) {
    var section = document.getElementById("home-manifesto");
    var data = config && config.homeManifesto;
    if (!section || !data) {
      return;
    }

    section.innerHTML = "";
    var container = createEl("div", "manifesto__container");

    if (data.kicker) {
      container.appendChild(createEl("span", "editorial-kicker manifesto__kicker", data.kicker));
    }
    if (data.quote) {
      container.appendChild(createEl("blockquote", "manifesto__quote", "\u201C" + data.quote + "\u201D"));
    }
    if (data.attribution) {
      container.appendChild(createEl("p", "manifesto__attribution", data.attribution));
    }

    if (Array.isArray(data.facts) && data.facts.length > 0) {
      var ledger = createEl("dl", "manifesto__ledger");
      data.facts.forEach(function (fact) {
        if (!fact) {
          return;
        }
        var row = createEl("div", "manifesto__ledger-row");
        if (fact.label) {
          row.appendChild(createEl("dt", "manifesto__fact-label", fact.label));
        }
        if (fact.value) {
          row.appendChild(createEl("dd", "manifesto__fact-value", fact.value));
        }
        ledger.appendChild(row);
      });
      container.appendChild(ledger);
    }

    section.appendChild(container);
  }

  function renderHomeFounder(config) {
    var section = document.getElementById("home-founder");
    var org = config && config.organization;
    var founder = org && org.founder;
    if (!section || !founder) {
      return;
    }

    section.innerHTML = "";
    var container = createEl("div", "founder__container");
    var spread = createEl("div", "founder-spread");

    /* Prominent Founder Portrait from assets/extra/ (with config override & safe fallback) */
    var portraitSrc = founder.portraitPhoto || founder.portrait || FOUNDER_PORTRAIT_FALLBACK;
    var fig = createEl("figure", "founder-spread__media");
    var img = createEl("img", "founder-spread__photo");
    img.src = portraitSrc;
    img.alt = founder.photoAlt || founder.name || "";
    img.loading = "lazy";
    img.decoding = "async";
    if (founder.photo && founder.photo !== portraitSrc) {
      img.addEventListener("error", function onErr() {
        img.removeEventListener("error", onErr);
        img.src = founder.photo;
      });
    }
    fig.appendChild(img);

    var cap = createEl("figcaption", "founder-spread__caption");
    if (founder.name) {
      cap.appendChild(createEl("span", "founder-spread__caption-name", founder.name));
    }
    if (org.location) {
      cap.appendChild(createEl("span", "founder-spread__caption-meta", org.location));
    }
    fig.appendChild(cap);
    spread.appendChild(fig);

    var body = createEl("div", "founder-spread__body");
    if (founder.role) {
      body.appendChild(createEl("span", "editorial-kicker", founder.role));
    }
    if (founder.quote) {
      body.appendChild(createEl("blockquote", "founder-spread__quote", "\u201C" + founder.quote + "\u201D"));
    }
    if (founder.bio) {
      body.appendChild(createEl("p", "founder-spread__bio", founder.bio));
    }

    var sig = createEl("div", "founder-spread__signature");
    if (founder.name) {
      sig.appendChild(createEl("span", "founder-spread__name", founder.name));
    }
    if (founder.role) {
      sig.appendChild(createEl("span", "founder-spread__role", founder.role));
    }
    body.appendChild(sig);

    var heroPrimary = config.hero && config.hero.primaryCta;
    var aboutNav = findNavItem(config, "about");
    if (heroPrimary && heroPrimary.label && heroPrimary.href) {
      var moreLink = createEl("a", "editorial-btn editorial-btn--outline", heroPrimary.label);
      moreLink.href = (aboutNav && aboutNav.href) || heroPrimary.href;
      body.appendChild(moreLink);
    }

    spread.appendChild(body);
    container.appendChild(spread);
    section.appendChild(container);
  }

  function renderHomePillars(config) {
    var section = document.getElementById("home-pillars");
    var about = config && config.about;
    if (!section || !about || !Array.isArray(about.pillars)) {
      return;
    }

    section.innerHTML = "";
    var container = createEl("div", "home-pillars__container");

    var header = createEl("div", "home-pillars__header");
    if (about.eyebrow) {
      header.appendChild(createEl("span", "editorial-kicker", about.eyebrow));
    }
    if (about.heading) {
      header.appendChild(createEl("h2", "home-pillars__heading", about.heading));
    }
    if (about.subtitle) {
      header.appendChild(createEl("p", "home-pillars__subtitle", about.subtitle));
    }
    container.appendChild(header);

    var list = createEl("ol", "home-pillars__list");
    about.pillars.forEach(function (pillar, idx) {
      if (!pillar) {
        return;
      }
      var li = createEl("li", "home-pillars__item");
      li.appendChild(createEl("span", "home-pillars__num", formatIndex(idx)));
      var itemBody = createEl("div", "home-pillars__item-body");
      if (pillar.title) {
        itemBody.appendChild(createEl("h3", "home-pillars__title", pillar.title));
      }
      if (pillar.description) {
        itemBody.appendChild(createEl("p", "home-pillars__desc", pillar.description));
      }
      li.appendChild(itemBody);
      list.appendChild(li);
    });
    container.appendChild(list);
    section.appendChild(container);
  }

  function renderHomeSpotlight(config) {
    var section = document.getElementById("home-spotlight");
    var data = config && config.homeSpotlight;
    if (!section || !data) {
      return;
    }

    section.innerHTML = "";
    var container = createEl("div", "spotlight__container");

    var top = createEl("div", "spotlight__top");
    var header = createEl("div", "spotlight__header");
    if (data.kicker) {
      header.appendChild(createEl("span", "editorial-kicker", data.kicker));
    }
    if (data.heading) {
      header.appendChild(createEl("h2", "spotlight__heading", data.heading));
    }
    if (data.subtitle) {
      header.appendChild(createEl("p", "spotlight__subtitle", data.subtitle));
    }
    top.appendChild(header);

    var donateNav = findNavItem(config, "donate");
    if (donateNav && donateNav.label && donateNav.href) {
      var donateCta = createEl("a", "editorial-btn editorial-btn--crimson", donateNav.label);
      donateCta.href = donateNav.href;
      top.appendChild(donateCta);
    }
    container.appendChild(top);

    var spread = createEl("article", "spotlight__spread");

    if (Array.isArray(data.previewPhotos) && data.previewPhotos.length > 0) {
      var photosWrap = createEl("div", "spotlight__photos");
      data.previewPhotos.forEach(function (photo) {
        if (!photo || !photo.src) {
          return;
        }
        var img = createEl("img", "spotlight__photo");
        img.src = photo.src;
        img.alt = photo.alt || "";
        img.loading = "lazy";
        photosWrap.appendChild(img);
      });
      spread.appendChild(photosWrap);
    }

    var copy = createEl("div", "spotlight__copy");
    if (data.entryLabel) {
      copy.appendChild(createEl("span", "spotlight__entry-label", data.entryLabel));
    }
    if (data.entryTitle) {
      copy.appendChild(createEl("h3", "spotlight__entry-title", data.entryTitle));
    }
    if (data.entryMeta) {
      copy.appendChild(createEl("p", "spotlight__entry-meta", data.entryMeta));
    }
    if (data.entrySummary) {
      copy.appendChild(createEl("p", "spotlight__entry-summary", data.entrySummary));
    }
    if (data.ctaLabel && data.ctaHref) {
      var cta = createEl("a", "editorial-btn editorial-btn--primary", data.ctaLabel);
      cta.href = data.ctaHref;
      copy.appendChild(cta);
    }
    if (data.futureNote) {
      copy.appendChild(createEl("p", "spotlight__future-note", data.futureNote));
    }

    spread.appendChild(copy);
    container.appendChild(spread);
    section.appendChild(container);
  }

  function init() {
    if (!window.SITE_CONFIG) {
      return;
    }
    renderHeader(window.SITE_CONFIG);
    renderHero(window.SITE_CONFIG);
    renderHomeManifesto(window.SITE_CONFIG);
    renderHomeFounder(window.SITE_CONFIG);
    renderHomePillars(window.SITE_CONFIG);
    renderHomeSpotlight(window.SITE_CONFIG);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
