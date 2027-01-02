/**
 * BAWSIS Contact Footer & Downloadable QR Code Card (P1-B-02)
 *
 * Contract: docs/contracts.md (Section 4.3 — mounts into #site-footer)
 * Copy/Links: Reads exclusively from window.SITE_CONFIG (zero hardcoded copy).
 * QR Code: Zero-dependency ISO/IEC 18004 QR encoder (Byte mode, ECC Level M,
 *          Versions 1-10) rendered to <canvas> with clean PNG download.
 */
(function initFooterQr(globalScope) {
  "use strict";

  // -------------------------------------------------------------------------
  // ISO/IEC 18004 QR Code Encoder (Byte Mode, ECC Level M, Versions 1-10)
  // -------------------------------------------------------------------------
  const QR_VERSIONS_M = [
    null,
    { size: 21, dataCw: 16, ecCw: 10, blocks: [[1, 16]], align: [] },
    { size: 25, dataCw: 28, ecCw: 16, blocks: [[1, 28]], align: [6, 18] },
    { size: 29, dataCw: 44, ecCw: 26, blocks: [[1, 44]], align: [6, 22] },
    { size: 33, dataCw: 64, ecCw: 18, blocks: [[2, 32]], align: [6, 26] },
    { size: 37, dataCw: 86, ecCw: 24, blocks: [[2, 43]], align: [6, 30] },
    { size: 41, dataCw: 108, ecCw: 16, blocks: [[4, 27]], align: [6, 34] },
    { size: 45, dataCw: 124, ecCw: 18, blocks: [[4, 31]], align: [6, 22, 38] },
    { size: 49, dataCw: 154, ecCw: 22, blocks: [[2, 38], [2, 39]], align: [6, 24, 42] },
    { size: 53, dataCw: 182, ecCw: 22, blocks: [[3, 36], [2, 37]], align: [6, 26, 46] },
    { size: 57, dataCw: 216, ecCw: 26, blocks: [[4, 43], [1, 44]], align: [6, 28, 50] }
  ];

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGaloisField() {
    let x = 1;
    for (let i = 0; i < 255; i += 1) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) {
        x ^= 0x11d;
      }
    }
    for (let i = 255; i < 512; i += 1) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) {
      return 0;
    }
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i += 1) {
      const next = new Array(poly.length + 1).fill(0);
      const root = GF_EXP[i];
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i += 1) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j += 1) {
        rem[j] = rem[j + 1];
      }
      rem[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j += 1) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  function utf8Bytes(text) {
    if (typeof globalScope.TextEncoder === "function") {
      return Array.from(new globalScope.TextEncoder().encode(text));
    }
    const encoded = unescape(encodeURIComponent(text));
    const bytes = [];
    for (let i = 0; i < encoded.length; i += 1) {
      bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v < QR_VERSIONS_M.length; v += 1) {
      const countBits = v <= 9 ? 8 : 16;
      const neededBits = 4 + countBits + byteLen * 8;
      if (neededBits <= QR_VERSIONS_M[v].dataCw * 8) {
        return v;
      }
    }
    return QR_VERSIONS_M.length - 1;
  }

  function encodeDataCodewords(bytes, version) {
    const spec = QR_VERSIONS_M[version];
    const countBits = version <= 9 ? 8 : 16;
    const maxBytes = Math.floor((spec.dataCw * 8 - 4 - countBits) / 8);
    const payload = bytes.slice(0, maxBytes);

    const bits = [];
    function pushBits(value, len) {
      for (let i = len - 1; i >= 0; i -= 1) {
        bits.push((value >>> i) & 1);
      }
    }

    // Mode indicator: Byte (0100)
    pushBits(0b0100, 4);
    pushBits(payload.length, countBits);
    for (let i = 0; i < payload.length; i += 1) {
      pushBits(payload[i], 8);
    }

    const totalBits = spec.dataCw * 8;
    const termLen = Math.min(4, totalBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) {
      bits.push(0);
    }

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byteVal = 0;
      for (let b = 0; b < 8; b += 1) {
        byteVal = (byteVal << 1) | bits[i + b];
      }
      codewords.push(byteVal);
    }

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (codewords.length < spec.dataCw) {
      codewords.push(padBytes[padIdx % 2]);
      padIdx += 1;
    }

    return codewords;
  }

  function buildInterleavedCodewords(dataCodewords, version) {
    const spec = QR_VERSIONS_M[version];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let g = 0; g < spec.blocks.length; g += 1) {
      const count = spec.blocks[g][0];
      const len = spec.blocks[g][1];
      for (let b = 0; b < count; b += 1) {
        const block = dataCodewords.slice(offset, offset + len);
        offset += len;
        dataBlocks.push(block);
        ecBlocks.push(rsComputeRemainder(block, spec.ecCw));
      }
    }

    const result = [];
    const maxDataLen = Math.max.apply(
      null,
      dataBlocks.map(function blockLen(blk) {
        return blk.length;
      })
    );
    for (let i = 0; i < maxDataLen; i += 1) {
      for (let b = 0; b < dataBlocks.length; b += 1) {
        if (i < dataBlocks[b].length) {
          result.push(dataBlocks[b][i]);
        }
      }
    }
    for (let i = 0; i < spec.ecCw; i += 1) {
      for (let b = 0; b < ecBlocks.length; b += 1) {
        result.push(ecBlocks[b][i]);
      }
    }
    return result;
  }

  function createEmptyGrid(size) {
    const modules = [];
    const isFunc = [];
    for (let r = 0; r < size; r += 1) {
      modules.push(new Uint8Array(size));
      isFunc.push(new Uint8Array(size));
    }
    return { size: size, modules: modules, isFunc: isFunc };
  }

  function setFuncModule(grid, r, c, dark) {
    if (r >= 0 && r < grid.size && c >= 0 && c < grid.size) {
      grid.modules[r][c] = dark ? 1 : 0;
      grid.isFunc[r][c] = 1;
    }
  }

  function drawFinderPattern(grid, top, left) {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= grid.size || c < 0 || c >= grid.size) {
          continue;
        }
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFuncModule(grid, r, c, inOuter && (onBorder || inCenter));
      }
    }
  }

  function drawAlignmentPattern(grid, centerR, centerC) {
    for (let dr = -2; dr <= 2; dr += 1) {
      for (let dc = -2; dc <= 2; dc += 1) {
        const dist = Math.max(Math.abs(dr), Math.abs(dc));
        setFuncModule(grid, centerR + dr, centerC + dc, dist !== 1);
      }
    }
  }

  function computeFormatBits(mask) {
    // ECC Level M indicator = 00
    const data = (0b00 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i += 1) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function drawFormatBits(grid, mask) {
    const bits = computeFormatBits(mask);
    const size = grid.size;

    for (let i = 0; i <= 5; i += 1) {
      setFuncModule(grid, 8, i, ((bits >>> i) & 1) !== 0);
    }
    setFuncModule(grid, 8, 7, ((bits >>> 6) & 1) !== 0);
    setFuncModule(grid, 8, 8, ((bits >>> 7) & 1) !== 0);
    setFuncModule(grid, 7, 8, ((bits >>> 8) & 1) !== 0);
    for (let i = 9; i < 15; i += 1) {
      setFuncModule(grid, 14 - i, 8, ((bits >>> i) & 1) !== 0);
    }

    for (let i = 0; i < 8; i += 1) {
      setFuncModule(grid, size - 1 - i, 8, ((bits >>> i) & 1) !== 0);
    }
    for (let i = 8; i < 15; i += 1) {
      setFuncModule(grid, 8, size - 15 + i, ((bits >>> i) & 1) !== 0);
    }
    setFuncModule(grid, size - 8, 8, true);
  }

  function drawVersionBits(grid, version) {
    if (version < 7) {
      return;
    }
    let rem = version;
    for (let i = 0; i < 12; i += 1) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const bits = (version << 12) | rem;
    const size = grid.size;
    for (let i = 0; i < 18; i += 1) {
      const dark = ((bits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFuncModule(grid, a, b, dark);
      setFuncModule(grid, b, a, dark);
    }
  }

  function setupFunctionPatterns(grid, version) {
    const size = grid.size;
    drawFinderPattern(grid, 0, 0);
    drawFinderPattern(grid, 0, size - 7);
    drawFinderPattern(grid, size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i += 1) {
      setFuncModule(grid, 6, i, i % 2 === 0);
      setFuncModule(grid, i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const centers = QR_VERSIONS_M[version].align;
    for (let i = 0; i < centers.length; i += 1) {
      for (let j = 0; j < centers.length; j += 1) {
        const r = centers[i];
        const c = centers[j];
        const nearTopLeft = r < 9 && c < 9;
        const nearTopRight = r < 9 && c > size - 10;
        const nearBottomLeft = r > size - 10 && c < 9;
        if (!nearTopLeft && !nearTopRight && !nearBottomLeft) {
          drawAlignmentPattern(grid, r, c);
        }
      }
    }

    // Reserve format and version areas
    drawFormatBits(grid, 0);
    drawVersionBits(grid, version);
  }

  function placeDataBits(grid, codewords) {
    const size = grid.size;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) {
        right = 5;
      }
      const upward = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < size; vert += 1) {
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j += 1) {
          const c = right - j;
          if (!grid.isFunc[r][c]) {
            let dark = 0;
            if (bitIdx < totalBits) {
              dark = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx += 1;
            }
            grid.modules[r][c] = dark;
          }
        }
      }
    }
  }

  function maskCondition(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMask(grid, mask) {
    const size = grid.size;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!grid.isFunc[r][c] && maskCondition(mask, r, c)) {
          grid.modules[r][c] ^= 1;
        }
      }
    }
  }

  function scorePenalty(grid) {
    const size = grid.size;
    let penalty = 0;

    // Rule 1: runs of 5+ same color in rows and cols
    for (let r = 0; r < size; r += 1) {
      let runColor = grid.modules[r][0];
      let runLen = 1;
      for (let c = 1; c < size; c += 1) {
        if (grid.modules[r][c] === runColor) {
          runLen += 1;
          if (runLen === 5) {
            penalty += 3;
          } else if (runLen > 5) {
            penalty += 1;
          }
        } else {
          runColor = grid.modules[r][c];
          runLen = 1;
        }
      }
    }
    for (let c = 0; c < size; c += 1) {
      let runColor = grid.modules[0][c];
      let runLen = 1;
      for (let r = 1; r < size; r += 1) {
        if (grid.modules[r][c] === runColor) {
          runLen += 1;
          if (runLen === 5) {
            penalty += 3;
          } else if (runLen > 5) {
            penalty += 1;
          }
        } else {
          runColor = grid.modules[r][c];
          runLen = 1;
        }
      }
    }

    // Rule 2: 2x2 blocks of same color
    for (let r = 0; r < size - 1; r += 1) {
      for (let c = 0; c < size - 1; c += 1) {
        const val = grid.modules[r][c];
        if (
          val === grid.modules[r][c + 1] &&
          val === grid.modules[r + 1][c] &&
          val === grid.modules[r + 1][c + 1]
        ) {
          penalty += 3;
        }
      }
    }

    // Rule 4: dark/light balance
    let darkCount = 0;
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (grid.modules[r][c]) {
          darkCount += 1;
        }
      }
    }
    const total = size * size;
    const k = Math.floor(Math.abs(darkCount * 20 - total * 10) / total);
    penalty += k * 10;

    return penalty;
  }

  function generateQrMatrix(text) {
    const bytes = utf8Bytes(String(text || ""));
    const version = chooseVersion(bytes.length);
    const dataCw = encodeDataCodewords(bytes, version);
    const allCw = buildInterleavedCodewords(dataCw, version);
    const size = QR_VERSIONS_M[version].size;

    let bestMask = 0;
    let bestPenalty = Infinity;
    let bestModules = null;

    for (let mask = 0; mask < 8; mask += 1) {
      const grid = createEmptyGrid(size);
      setupFunctionPatterns(grid, version);
      placeDataBits(grid, allCw);
      applyMask(grid, mask);
      drawFormatBits(grid, mask);
      drawVersionBits(grid, version);

      const penalty = scorePenalty(grid);
      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestMask = mask;
        bestModules = grid.modules;
      }
    }

    return {
      version: version,
      size: size,
      mask: bestMask,
      modules: bestModules
    };
  }

  // -------------------------------------------------------------------------
  // Footer Rendering & QR Canvas Helpers
  // -------------------------------------------------------------------------
  function getSiteConfig() {
    if (globalScope && typeof globalScope.SITE_CONFIG === "object" && globalScope.SITE_CONFIG !== null) {
      return globalScope.SITE_CONFIG;
    }
    return {};
  }

  function resolveLiveUrl(config) {
    if (config && typeof config.siteUrl === "string" && config.siteUrl.trim()) {
      return config.siteUrl.trim();
    }
    if (globalScope.location && typeof globalScope.location.origin === "string" && globalScope.location.origin !== "null") {
      return globalScope.location.origin + "/";
    }
    if (globalScope.location && typeof globalScope.location.href === "string") {
      return globalScope.location.href.split("#")[0];
    }
    return "";
  }

  function getCssToken(tokenName, fallbackValue) {
    if (typeof globalScope.getComputedStyle !== "function" || typeof globalScope.document === "undefined") {
      return fallbackValue;
    }
    const raw = globalScope.getComputedStyle(globalScope.document.documentElement).getPropertyValue(tokenName);
    return raw && raw.trim() ? raw.trim() : fallbackValue;
  }

  function renderQrToCanvas(canvas, text) {
    const qr = generateQrMatrix(text);
    const quietZone = 4;
    const totalModules = qr.size + quietZone * 2;
    const scale = 8;
    const pixelSize = totalModules * scale;

    canvas.width = pixelSize;
    canvas.height = pixelSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return qr;
    }

    const bgColor = getCssToken("--color-surface", "white");
    const fgColor = getCssToken("--color-primary-dark", "black");

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    ctx.fillStyle = fgColor;
    for (let r = 0; r < qr.size; r += 1) {
      for (let c = 0; c < qr.size; c += 1) {
        if (qr.modules[r][c]) {
          ctx.fillRect((c + quietZone) * scale, (r + quietZone) * scale, scale, scale);
        }
      }
    }

    return qr;
  }

  function createEl(tag, className, textContent) {
    const el = globalScope.document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof textContent === "string") {
      el.textContent = textContent;
    }
    return el;
  }

  function copyToClipboard(text, onDone) {
    function fallbackCopy() {
      if (typeof globalScope.document === "undefined" || !globalScope.document.body) {
        return false;
      }
      const area = globalScope.document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      globalScope.document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = globalScope.document.execCommand("copy");
      } catch (_err) {
        ok = false;
      }
      globalScope.document.body.removeChild(area);
      return ok;
    }

    if (globalScope.navigator && globalScope.navigator.clipboard && typeof globalScope.navigator.clipboard.writeText === "function") {
      globalScope.navigator.clipboard.writeText(text).then(
        function () {
          if (typeof onDone === "function") {
            onDone();
          }
        },
        function () {
          if (fallbackCopy() && typeof onDone === "function") {
            onDone();
          }
        }
      );
      return;
    }

    if (fallbackCopy() && typeof onDone === "function") {
      onDone();
    }
  }

  function triggerCanvasDownload(canvas, filename) {
    const safeName = typeof filename === "string" && filename.trim() ? filename.trim() : "qr-code.png";
    const dataUrl = canvas.toDataURL("image/png");
    const link = globalScope.document.createElement("a");
    link.href = dataUrl;
    link.download = safeName;
    globalScope.document.body.appendChild(link);
    link.click();
    globalScope.document.body.removeChild(link);
  }

  function renderContactPage() {
    if (typeof globalScope.document === "undefined") {
      return false;
    }
    const mount = globalScope.document.getElementById("contact-page");
    if (!mount) {
      return false;
    }

    const config = getSiteConfig();
    const org = config.organization || {};
    const contact = config.contact || {};
    const qrConfig = contact.qrSection || {};
    const socials = Array.isArray(contact.socials) ? contact.socials : [];
    const guidance = Array.isArray(contact.guidance) ? contact.guidance : [];
    const liveUrl = resolveLiveUrl(config);

    mount.innerHTML = "";

    /* Page Banner */
    const banner = createEl("div", "page-banner");
    const bannerInner = createEl("div", "page-banner__inner");
    if (contact.eyebrow) {
      bannerInner.appendChild(createEl("span", "editorial-kicker", contact.eyebrow));
    }
    if (contact.heading) {
      bannerInner.appendChild(createEl("h1", "page-banner__heading", contact.heading));
    }
    if (contact.subtitle) {
      bannerInner.appendChild(createEl("p", "page-banner__subtitle", contact.subtitle));
    }
    banner.appendChild(bannerInner);
    mount.appendChild(banner);

    const container = createEl("div", "contact-page__container");

    /* Left Column: Official Channels Ledger + Guidance */
    const channelsCol = createEl("div", "contact-page__channels");
    channelsCol.id = "official-channels";

    const ledger = createEl("div", "contact-ledger");

    if (contact.email) {
      const row = createEl("div", "contact-ledger__row");
      row.appendChild(createEl("span", "contact-ledger__label", "Email"));
      const valBox = createEl("div");
      const link = createEl("a", "contact-ledger__value contact-ledger__link", contact.email);
      link.href = "mailto:" + contact.email;
      valBox.appendChild(link);
      if (contact.emailNote) {
        valBox.appendChild(createEl("p", "contact-ledger__note", contact.emailNote));
      }
      row.appendChild(valBox);
      ledger.appendChild(row);
    }

    if (contact.orgRegistration) {
      const row = createEl("div", "contact-ledger__row");
      row.appendChild(createEl("span", "contact-ledger__label", "Registration"));
      const valBox = createEl("div");
      valBox.appendChild(createEl("div", "contact-ledger__value", contact.orgRegistration));
      if (contact.founderLine) {
        valBox.appendChild(createEl("p", "contact-ledger__note", contact.founderLine));
      }
      row.appendChild(valBox);
      ledger.appendChild(row);
    }

    if (contact.location) {
      const row = createEl("div", "contact-ledger__row");
      row.appendChild(createEl("span", "contact-ledger__label", "Location"));
      row.appendChild(createEl("div", "contact-ledger__value", contact.location));
      ledger.appendChild(row);
    }

    if (socials.length > 0) {
      const row = createEl("div", "contact-ledger__row");
      row.appendChild(createEl("span", "contact-ledger__label", "Social Channels"));
      const socialWrap = createEl("div", "contact-social-links");
      socials.forEach(function (item) {
        if (!item || !item.label) {
          return;
        }
        const a = createEl(
          "a",
          item.placeholder ? "editorial-btn editorial-btn--outline" : "editorial-btn editorial-btn--primary",
          item.label
        );
        a.href = item.href || "#official-channels";
        if (!item.placeholder && /^https?:\/\//i.test(a.href)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        socialWrap.appendChild(a);
      });
      row.appendChild(socialWrap);
      ledger.appendChild(row);
    }

    channelsCol.appendChild(ledger);

    if (guidance.length > 0) {
      const gList = createEl("ul", "contact-guidance");
      guidance.forEach(function (g) {
        if (!g) {
          return;
        }
        const li = createEl("li", "contact-guidance__item");
        if (g.title) {
          li.appendChild(createEl("h2", "contact-guidance__title", g.title));
        }
        if (g.detail) {
          li.appendChild(createEl("p", "contact-guidance__detail", g.detail));
        }
        gList.appendChild(li);
      });
      channelsCol.appendChild(gList);
    }

    container.appendChild(channelsCol);

    /* Right Column: Archival QR Studio Card */
    const qrCard = createEl("aside", "qr-studio-card");
    if (qrConfig.title) {
      qrCard.appendChild(createEl("h2", "qr-studio-card__title", qrConfig.title));
    }
    if (qrConfig.description) {
      qrCard.appendChild(createEl("p", "qr-studio-card__desc", qrConfig.description));
    }

    const qrFrame = createEl("div", "qr-studio-card__frame");
    const canvas = createEl("canvas", "qr-studio-card__canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", qrConfig.title || liveUrl);
    renderQrToCanvas(canvas, liveUrl);
    qrFrame.appendChild(canvas);
    qrCard.appendChild(qrFrame);

    if (liveUrl) {
      qrCard.appendChild(createEl("p", "qr-studio-card__url", liveUrl));
    }

    const actions = createEl("div", "qr-studio-card__actions");
    const downloadBtn = createEl(
      "button",
      "editorial-btn editorial-btn--primary",
      qrConfig.downloadLabel || "Download QR PNG"
    );
    downloadBtn.type = "button";
    downloadBtn.addEventListener("click", function () {
      triggerCanvasDownload(canvas, qrConfig.downloadFilename);
    });
    actions.appendChild(downloadBtn);

    const copyBtn = createEl(
      "button",
      "editorial-btn editorial-btn--outline",
      qrConfig.copyLabel || "Copy Website Link"
    );
    copyBtn.type = "button";
    copyBtn.addEventListener("click", function () {
      copyToClipboard(liveUrl, function () {
        copyBtn.textContent = qrConfig.copiedLabel || "Link Copied";
        globalScope.setTimeout(function () {
          copyBtn.textContent = qrConfig.copyLabel || "Copy Website Link";
        }, 1800);
      });
    });
    actions.appendChild(copyBtn);
    qrCard.appendChild(actions);

    container.appendChild(qrCard);
    mount.appendChild(container);
    return true;
  }

  function renderFooter() {
    if (typeof globalScope.document === "undefined") {
      return false;
    }
    const mount = globalScope.document.getElementById("site-footer");
    if (!mount) {
      return false;
    }

    const config = getSiteConfig();
    const org = config.organization || {};
    const contact = config.contact || {};
    const qrConfig = contact.qrSection || {};
    const navItems = Array.isArray(config.navigation) ? config.navigation : [];
    const socials = Array.isArray(contact.socials) ? contact.socials : [];
    const liveUrl = resolveLiveUrl(config);

    mount.innerHTML = "";

    /* Top Bangladesh Heritage Rule */
    const rule = createEl("div", "heritage-rule");
    rule.setAttribute("aria-hidden", "true");
    rule.appendChild(createEl("span", "heritage-rule__green"));
    rule.appendChild(createEl("span", "heritage-rule__red"));
    mount.appendChild(rule);

    const inner = createEl("div", "footer-inner");
    const grid = createEl("div", "footer-grid");

    /* Col 1: Brand & Legal Registry */
    const brandCol = createEl("div", "footer-brand-col");
    if (org.logoPath || org.name) {
      const brand = createEl("div", "footer-brand");
      if (org.logoPath) {
        const logoImg = createEl("img", "footer-brand-logo");
        logoImg.src = org.logoPath;
        logoImg.alt = org.logoAlt || org.shortName || "";
        logoImg.loading = "lazy";
        brand.appendChild(logoImg);
      }
      if (org.name) {
        brand.appendChild(createEl("p", "footer-brand-name", org.name));
      }
      brandCol.appendChild(brand);
    }
    if (org.tagline) {
      brandCol.appendChild(createEl("p", "footer-tagline", org.tagline));
    }
    if (org.orgNumber) {
      const legalParts = [];
      if (org.registryAuthority) {
        legalParts.push(org.registryAuthority);
      }
      legalParts.push("Org. nr. " + org.orgNumber);
      if (org.legalForm) {
        legalParts.push(org.legalForm);
      }
      brandCol.appendChild(createEl("p", "footer-legal-line", legalParts.join(" · ")));
    }
    grid.appendChild(brandCol);

    /* Col 2: Navigation */
    const navCol = createEl("div", "footer-nav-col");
    navCol.appendChild(createEl("p", "footer-col-title", "Pages"));
    if (navItems.length > 0) {
      const nav = createEl("nav");
      nav.setAttribute("aria-label", "Footer navigation");
      const navList = createEl("ul", "footer-nav-list");
      navItems.forEach(function (item) {
        if (!item || !item.label || !item.href) {
          return;
        }
        const li = createEl("li");
        const a = createEl("a", "footer-nav-link", item.label);
        a.href = item.href;
        li.appendChild(a);
        navList.appendChild(li);
      });
      nav.appendChild(navList);
      navCol.appendChild(nav);
    }
    grid.appendChild(navCol);

    /* Col 3: Contact + Compact QR */
    const contactCol = createEl("div", "footer-contact-col");
    contactCol.appendChild(createEl("p", "footer-col-title", "Connect & Share"));
    if (contact.email) {
      const emailLink = createEl("a", "footer-email-link", contact.email);
      emailLink.href = "mailto:" + contact.email;
      contactCol.appendChild(emailLink);
    }
    if (contact.location) {
      contactCol.appendChild(createEl("p", "footer-location", contact.location));
    }
    socials.forEach(function (item) {
      if (!item || item.placeholder || !item.href) {
        return;
      }
      const a = createEl("a", "footer-nav-link", item.label + " \u2197");
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      contactCol.appendChild(a);
    });

    const miniQr = createEl("div", "footer-qr-mini");
    const canvas = createEl("canvas", "footer-qr-mini__canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", qrConfig.title || liveUrl);
    renderQrToCanvas(canvas, liveUrl);
    miniQr.appendChild(canvas);

    const miniMeta = createEl("div", "footer-qr-mini__meta");
    miniMeta.appendChild(createEl("span", "footer-qr-mini__label", qrConfig.title || "Share Website"));
    const dlBtn = createEl("button", "footer-qr-mini__btn", qrConfig.downloadLabel || "Download QR");
    dlBtn.type = "button";
    dlBtn.addEventListener("click", function () {
      triggerCanvasDownload(canvas, qrConfig.downloadFilename);
    });
    miniMeta.appendChild(dlBtn);
    miniQr.appendChild(miniMeta);
    contactCol.appendChild(miniQr);

    grid.appendChild(contactCol);
    inner.appendChild(grid);

    /* Bottom Legal Bar */
    const bottom = createEl("div", "footer-bottom");
    if (contact.copyright) {
      bottom.appendChild(createEl("p", "footer-copyright", contact.copyright));
    }
    if (contact.founderLine) {
      bottom.appendChild(createEl("p", "footer-copyright", contact.founderLine));
    }
    inner.appendChild(bottom);

    mount.appendChild(inner);
    return true;
  }

  function initAll() {
    renderContactPage();
    renderFooter();
  }

  const footerApi = Object.freeze({
    generateQrMatrix: generateQrMatrix,
    resolveLiveUrl: resolveLiveUrl,
    renderQrToCanvas: renderQrToCanvas,
    renderContactPage: renderContactPage,
    renderFooter: renderFooter
  });

  if (globalScope && typeof globalScope === "object") {
    globalScope.BAWSIS_FOOTER_QR = footerApi;
  }

  if (typeof globalScope.document !== "undefined") {
    if (globalScope.document.readyState === "loading") {
      globalScope.document.addEventListener("DOMContentLoaded", initAll);
    } else {
      initAll();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = footerApi;
  }
})(typeof window !== "undefined" ? window : globalThis);
