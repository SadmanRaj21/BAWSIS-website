/**
 * BAWSIS — Support & Donate Page Renderer (part-b-donate)
 * Effortless micro-donations ($1, $2, $5, $10, $25, $50) and always-visible custom
 * amounts in USD/EUR/SEK/BDT, inline payment method toggle (Card/PayPal, Swish,
 * Bank/IBAN), live copyable transfer references, and zero redirect loops to contact.html.
 */
(function initDonatePage(globalScope) {
  "use strict";

  var CURRENCY_SYMBOLS = {
    USD: "$",
    EUR: "\u20AC",
    SEK: "kr",
    BDT: "\u09F3"
  };

  var CURRENCY_ORDER = ["USD", "EUR", "SEK", "BDT"];

  function createEl(tag, className, text) {
    var el = globalScope.document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function flashCopied(btn) {
    if (!btn) {
      return;
    }
    var prev = btn.dataset.originalLabel || btn.textContent;
    btn.dataset.originalLabel = prev;
    btn.textContent = "Copied";
    globalScope.setTimeout(function restoreLabel() {
      btn.textContent = prev;
    }, 1800);
  }

  function fallbackCopyText(text) {
    var doc = globalScope.document;
    if (!doc || !doc.body) {
      return false;
    }
    var area = doc.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    doc.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = doc.execCommand("copy");
    } catch (_err) {
      ok = false;
    }
    doc.body.removeChild(area);
    return ok;
  }

  function copyText(text, btn) {
    var nav = globalScope.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
      nav.clipboard.writeText(text).then(
        function onSuccess() {
          flashCopied(btn);
        },
        function onReject() {
          if (fallbackCopyText(text)) {
            flashCopied(btn);
          }
        }
      );
      return;
    }
    if (fallbackCopyText(text)) {
      flashCopied(btn);
    }
  }

  function renderDonate(config) {
    var doc = globalScope.document;
    var section = doc.getElementById("donate-page");
    var data = config && config.donate;
    var org = (config && config.organization) || {};
    var contact = (config && config.contact) || {};
    if (!section || !data) {
      return false;
    }

    var presetsMap = data.quickPresets || {
      USD: ["1", "2", "5", "10", "25", "50"],
      EUR: ["1", "2", "5", "10", "25", "50"],
      SEK: ["10", "25", "50", "100", "250", "500"],
      BDT: ["100", "250", "500", "1000", "2500", "5000"]
    };
    var paymentLinks = data.paymentLinks || {};
    var orgShort = org.shortName || "BAWSIS";
    var orgNumber = org.orgNumber || "";

    section.innerHTML = "";
    var headingId = "donate-heading";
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

    var container = createEl("div", "donate__container");

    if (data.transparencyNote) {
      container.appendChild(createEl("div", "donate__trust-bar", data.transparencyNote));
    }

    /* Interactive State */
    var state = {
      currency: "USD",
      amount: "2",
      method: "card",
      donorName: ""
    };

    var dynamicRefValueEl = null;
    var liveRefCodeEl = null;
    var liveMethodNoteEl = null;
    var currencyPrefixEl = null;
    var submitBtn = null;
    var selectedSummary = createEl("div", "donate__selected-summary", "");
    var customInput = null;
    var presetGrid = null;

    function formatAmount() {
      var raw = String(state.amount || "").trim();
      if (!raw) {
        return "Custom (" + state.currency + ")";
      }
      var sym = CURRENCY_SYMBOLS[state.currency] || "";
      if (state.currency === "SEK") {
        return raw + " SEK";
      }
      return sym + raw + " " + state.currency;
    }

    function getTransferReference() {
      var parts = [orgShort, formatAmount()];
      if (state.donorName && state.donorName.trim()) {
        parts.push(state.donorName.trim());
      }
      return parts.join(" \u2014 ");
    }

    function getMethodNote() {
      var amtText = formatAmount();
      if (state.method === "swish") {
        return "Swish (Sweden): " + (paymentLinks.swishNumber || "Pending activation") + " \u00B7 Message: " + getTransferReference();
      }
      if (state.method === "bank") {
        return "Direct Bank / IBAN Wire for " + amtText + " \u00B7 Paste the reference below into your bank transfer message.";
      }
      if (paymentLinks.stripeCheckoutUrl || paymentLinks.paypalMeUrl) {
        return "Instant international Card / PayPal checkout for " + amtText + ".";
      }
      return "International Card / PayPal for " + amtText + " \u00B7 Copy your reference below or use direct bank/Swish transfer while online checkout finishes linking.";
    }

    function syncPresetHighlights() {
      if (!presetGrid) {
        return;
      }
      var normalized = String(state.amount || "").trim();
      var buttons = presetGrid.querySelectorAll(".donate__preset-btn");
      buttons.forEach(function updateBtn(btn) {
        btn.setAttribute("aria-pressed", btn.dataset.presetValue === normalized ? "true" : "false");
      });
    }

    function syncUI() {
      var amtText = formatAmount();
      var ref = getTransferReference();

      selectedSummary.textContent = "Contribution: " + amtText + " \u00B7 Method: " + state.method.toUpperCase();
      if (currencyPrefixEl) {
        currencyPrefixEl.textContent = state.currency;
      }
      if (liveRefCodeEl) {
        liveRefCodeEl.textContent = ref;
      }
      if (liveMethodNoteEl) {
        liveMethodNoteEl.textContent = getMethodNote();
      }
      if (dynamicRefValueEl) {
        dynamicRefValueEl.textContent = ref;
      }
      if (submitBtn) {
        if (state.method === "card") {
          submitBtn.textContent = "Donate " + amtText + " via Card / PayPal";
        } else if (state.method === "swish") {
          submitBtn.textContent = "Donate " + amtText + " via Swish (Sweden)";
        } else {
          submitBtn.textContent = "Confirm Bank / IBAN Reference for " + amtText;
        }
      }
      syncPresetHighlights();
    }

    function rebuildPresets() {
      if (!presetGrid) {
        return;
      }
      presetGrid.innerHTML = "";
      var list = presetsMap[state.currency] || presetsMap.USD;
      var sym = CURRENCY_SYMBOLS[state.currency] || "";
      list.forEach(function addPreset(val) {
        var label = state.currency === "SEK" ? val + " kr" : sym + val;
        var btn = createEl("button", "donate__preset-btn", label);
        btn.type = "button";
        btn.dataset.presetValue = String(val);
        btn.setAttribute("aria-pressed", String(state.amount) === String(val) ? "true" : "false");
        btn.addEventListener("click", function onPresetClick() {
          state.amount = String(val);
          if (customInput) {
            customInput.value = String(val);
          }
          syncUI();
        });
        presetGrid.appendChild(btn);
      });
    }

    /* Main 2-Column Interactive Giving Split */
    var split = createEl("div", "donate__split");

    /* Left Column: Direct 2-Click Micro-Donation Box */
    var donateBox = createEl("div", "donate__bank-panel");
    donateBox.appendChild(createEl("h2", "donate__section-heading", "Make a Contribution \u2014 Any Amount Helps"));
    donateBox.appendChild(
      createEl(
        "p",
        "donate__bank-subtitle",
        "Every contribution\u2014from $1 or $2 to full event sponsorship\u2014directly supports free educational, cultural, health, and employment programs for women in Sweden."
      )
    );

    /* Currency Switcher (USD / EUR / SEK / BDT) */
    var currBar = createEl("div", "donate__currency-bar");
    currBar.setAttribute("role", "group");
    currBar.setAttribute("aria-label", "Select currency");
    CURRENCY_ORDER.forEach(function addCurrency(code) {
      var cBtn = createEl("button", "donate__currency-btn", code);
      cBtn.type = "button";
      cBtn.dataset.currency = code;
      cBtn.setAttribute("aria-pressed", code === state.currency ? "true" : "false");
      cBtn.addEventListener("click", function onCurrencyClick() {
        state.currency = code;
        var defaults = presetsMap[code] || ["2"];
        state.amount = defaults[1] || defaults[0];
        if (customInput) {
          customInput.value = state.amount;
        }
        currBar.querySelectorAll(".donate__currency-btn").forEach(function toggleC(b) {
          b.setAttribute("aria-pressed", b === cBtn ? "true" : "false");
        });
        rebuildPresets();
        syncUI();
      });
      currBar.appendChild(cBtn);
    });
    donateBox.appendChild(currBar);

    /* Quick Micro-Donation Presets ($1, $2, $5, $10, $25, $50) */
    presetGrid = createEl("div", "donate__preset-grid");
    rebuildPresets();
    donateBox.appendChild(presetGrid);

    /* Always-Visible Custom Amount Input */
    var customWrap = createEl("div", "donate__custom-inline");
    var customLabel = createEl("label", "donate__custom-label", "Or enter any custom amount");
    customLabel.htmlFor = "donate-custom-amount";
    customWrap.appendChild(customLabel);

    var inputShell = createEl("div", "donate__custom-input-wrap");
    currencyPrefixEl = createEl("span", "donate__currency-prefix", state.currency);
    inputShell.appendChild(currencyPrefixEl);

    customInput = createEl("input", "donate__input donate__input--borderless");
    customInput.id = "donate-custom-amount";
    customInput.type = "number";
    customInput.min = "1";
    customInput.step = "any";
    customInput.value = state.amount;
    customInput.placeholder = "1, 2, 15, 100...";
    customInput.addEventListener("input", function onCustomInput() {
      state.amount = customInput.value;
      syncUI();
    });
    inputShell.appendChild(customInput);
    customWrap.appendChild(inputShell);
    donateBox.appendChild(customWrap);

    /* Inline Payment Method Toggle */
    donateBox.appendChild(createEl("span", "donate__custom-label", "Payment Method"));

    var methodBar = createEl("div", "donate__method-grid");
    methodBar.setAttribute("role", "group");
    methodBar.setAttribute("aria-label", "Select payment method");
    [
      { id: "card", label: "Card / PayPal" },
      { id: "swish", label: "Swish (Sweden)" },
      { id: "bank", label: "Bank / IBAN" }
    ].forEach(function addMethod(m) {
      var mBtn = createEl("button", "donate__method-btn", m.label);
      mBtn.type = "button";
      mBtn.dataset.method = m.id;
      mBtn.setAttribute("aria-pressed", m.id === state.method ? "true" : "false");
      mBtn.addEventListener("click", function onMethodClick() {
        state.method = m.id;
        methodBar.querySelectorAll(".donate__method-btn").forEach(function toggleM(b) {
          b.setAttribute("aria-pressed", b === mBtn ? "true" : "false");
        });
        syncUI();
      });
      methodBar.appendChild(mBtn);
    });
    donateBox.appendChild(methodBar);

    /* Live Copyable Transfer Reference & Method Details */
    var liveRefBox = createEl("div", "donate__live-ref-box");
    var liveRefHead = createEl("div", "donate__live-ref-head");
    liveRefHead.appendChild(createEl("span", "donate__custom-label", "Live Transfer Reference"));
    var quickCopyBtn = createEl("button", "donate__copy-btn", "Copy Reference");
    quickCopyBtn.type = "button";
    quickCopyBtn.addEventListener("click", function onQuickCopy() {
      copyText(getTransferReference(), quickCopyBtn);
    });
    liveRefHead.appendChild(quickCopyBtn);
    liveRefBox.appendChild(liveRefHead);

    liveRefCodeEl = createEl("span", "donate__live-ref-code", "");
    liveRefBox.appendChild(liveRefCodeEl);

    liveMethodNoteEl = createEl("p", "donate__live-method-note", "");
    liveRefBox.appendChild(liveMethodNoteEl);
    donateBox.appendChild(liveRefBox);

    /* Optional Donor Name + Direct Inline Action (Zero Redirects to contact.html) */
    var form = createEl("form", "donate__inline-form");

    var nameLabel = createEl("label", "donate__custom-label", "Your Name (Optional \u2014 included in transfer reference)");
    nameLabel.htmlFor = "donate-donor-name";
    var nameInput = createEl("input", "donate__input");
    nameInput.id = "donate-donor-name";
    nameInput.type = "text";
    nameInput.placeholder = "Your name or leave blank to give anonymously";
    nameInput.addEventListener("input", function onNameInput() {
      state.donorName = nameInput.value;
      syncUI();
    });
    form.appendChild(nameLabel);
    form.appendChild(nameInput);

    submitBtn = createEl("button", "editorial-btn editorial-btn--crimson donate__submit-btn", "Donate Now");
    submitBtn.type = "submit";
    form.appendChild(submitBtn);

    var feedback = createEl("div", "donate__inline-feedback");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    feedback.hidden = true;
    form.appendChild(feedback);

    form.addEventListener("submit", function onDonateSubmit(event) {
      event.preventDefault();
      var numeric = Number(state.amount);
      if (!state.amount || isNaN(numeric) || numeric <= 0) {
        feedback.hidden = false;
        feedback.innerHTML = "";
        feedback.appendChild(createEl("p", "donate__inline-feedback-text", "Please enter an amount greater than 0."));
        customInput.focus();
        return;
      }

      var amtText = formatAmount();
      var ref = getTransferReference();

      if (state.method === "card" && paymentLinks.stripeCheckoutUrl) {
        globalScope.open(paymentLinks.stripeCheckoutUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (state.method === "card" && paymentLinks.paypalMeUrl) {
        globalScope.open(
          paymentLinks.paypalMeUrl.replace(/\/+$/, "") + "/" + encodeURIComponent(state.amount + state.currency),
          "_blank",
          "noopener,noreferrer"
        );
        return;
      }

      feedback.hidden = false;
      feedback.innerHTML = "";

      if (state.method === "swish") {
        feedback.appendChild(
          createEl(
            "p",
            "donate__inline-feedback-text",
            "Ready to donate " + amtText + " via Swish. Swish number: " + (paymentLinks.swishNumber || "Pending activation") + ". Reference: " + ref
          )
        );
      } else if (state.method === "card") {
        feedback.appendChild(
          createEl(
            "p",
            "donate__inline-feedback-text",
            "Your " + amtText + " contribution is ready. Instant Stripe/PayPal checkout is being connected to " + orgShort + (orgNumber ? " (Org. nr. " + orgNumber + ")" : "") + ". Copy your transfer reference below or complete a direct bank/Swish transfer right here."
          )
        );
      } else {
        feedback.appendChild(
          createEl(
            "p",
            "donate__inline-feedback-text",
            "Bank / IBAN reference generated for " + amtText + ": \"" + ref + "\". Copy any credential from the panel alongside to complete your transfer."
          )
        );
      }

      var actionRow = createEl("div", "donate__feedback-actions");
      var copyRefBtn = createEl("button", "editorial-btn editorial-btn--primary", "Copy Reference: " + ref);
      copyRefBtn.type = "button";
      copyRefBtn.addEventListener("click", function onCopyConfirm() {
        copyText(ref, copyRefBtn);
      });
      actionRow.appendChild(copyRefBtn);

      if (contact.email) {
        var mailBtn = createEl("a", "editorial-btn editorial-btn--outline", "Email Committee for Receipt");
        mailBtn.href =
          "mailto:" +
          contact.email +
          "?subject=" +
          encodeURIComponent(orgShort + " Donation \u2014 " + amtText) +
          "&body=" +
          encodeURIComponent(
            "Hello " + orgShort + " Committee,\n\nI would like to donate " + amtText + " (" + state.method.toUpperCase() + ").\nReference: " + ref + "\n"
          );
        actionRow.appendChild(mailBtn);
      }

      feedback.appendChild(actionRow);
    });

    donateBox.appendChild(form);
    split.appendChild(donateBox);

    /* Right Column: Direct Bank / IBAN & Swish Credentials Panel */
    var bankCol = createEl("aside", "donate__sponsor-card");
    bankCol.appendChild(
      createEl(
        "h2",
        "donate__sponsor-heading",
        (data.bankTransfer && data.bankTransfer.heading) || "Direct Bank & Swish Details"
      )
    );
    if (data.bankTransfer && data.bankTransfer.statusBadge) {
      bankCol.appendChild(createEl("span", "donate__status-pill", data.bankTransfer.statusBadge));
    }
    bankCol.appendChild(selectedSummary);

    if (data.bankTransfer && Array.isArray(data.bankTransfer.fields)) {
      var list = createEl("ul", "donate__bank-list");
      data.bankTransfer.fields.forEach(function addField(field) {
        var row = createEl("li", "donate__bank-row");
        row.appendChild(createEl("span", "donate__bank-label", field.label));

        var valWrap = createEl("div", "donate__bank-value-wrap");
        var valSpan = createEl("span", "donate__bank-value", field.value);
        if (String(field.label).toLowerCase().indexOf("reference") !== -1) {
          dynamicRefValueEl = valSpan;
        }
        valWrap.appendChild(valSpan);

        var copyBtn = createEl("button", "donate__copy-btn donate__copy-btn--dark", "Copy");
        copyBtn.type = "button";
        copyBtn.setAttribute("aria-label", "Copy " + field.label);
        copyBtn.addEventListener("click", function onCopyField() {
          copyText(valSpan.textContent, copyBtn);
        });
        valWrap.appendChild(copyBtn);
        row.appendChild(valWrap);
        list.appendChild(row);
      });
      bankCol.appendChild(list);
    }

    if (data.bankTransfer && data.bankTransfer.onlineNote) {
      bankCol.appendChild(createEl("p", "donate__sponsor-text", data.bankTransfer.onlineNote));
    }

    split.appendChild(bankCol);
    container.appendChild(split);
    section.appendChild(container);
    syncUI();
    return true;
  }

  function init() {
    if (!globalScope.SITE_CONFIG) {
      return;
    }
    renderDonate(globalScope.SITE_CONFIG);
  }

  if (typeof globalScope.document !== "undefined") {
    if (globalScope.document.readyState === "loading") {
      globalScope.document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
