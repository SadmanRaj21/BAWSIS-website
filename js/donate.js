/**
 * BAWSIS — Support & Donate Page Renderer
 * Frictionless small & international donations ($1, $2, custom amount in USD/EUR/SEK/BDT),
 * instant payment method selection (Card/PayPal/Swish/IBAN), and zero dead-end redirects.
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

  function copyText(text, btn) {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      return;
    }
    navigator.clipboard.writeText(text).then(function () {
      var prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(function () {
        btn.textContent = prev;
      }, 1800);
    });
  }

  var CURRENCY_SYMBOLS = {
    USD: "$",
    EUR: "\u20AC",
    SEK: "kr ",
    BDT: "\u09F3"
  };

  function renderDonate(config) {
    var section = document.getElementById("donate-page");
    var data = config && config.donate;
    var contact = (config && config.contact) || {};
    if (!section || !data) {
      return;
    }

    var presetsMap = data.quickPresets || {
      USD: ["1", "2", "5", "10", "25", "50"],
      EUR: ["1", "2", "5", "10", "25", "50"],
      SEK: ["10", "25", "50", "100", "250", "500"],
      BDT: ["100", "250", "500", "1000", "2500", "5000"]
    };
    var paymentLinks = data.paymentLinks || {};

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
      amount: "5",
      method: "card",
      donorName: ""
    };

    var dynamicRefValueEl = null;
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
      var parts = ["BAWSIS", formatAmount()];
      if (state.donorName && state.donorName.trim()) {
        parts.push(state.donorName.trim());
      }
      return parts.join(" — ");
    }

    function syncUI() {
      var amtText = formatAmount();
      selectedSummary.textContent = "Contribution: " + amtText;
      if (dynamicRefValueEl) {
        dynamicRefValueEl.textContent = getTransferReference();
      }
      if (submitBtn) {
        if (state.method === "card") {
          submitBtn.textContent = "Donate " + amtText + " via Card / PayPal";
        } else if (state.method === "swish") {
          submitBtn.textContent = "Donate " + amtText + " via Swish (Sweden)";
        } else {
          submitBtn.textContent = "Get Bank / IBAN Reference for " + amtText;
        }
      }
    }

    function rebuildPresets() {
      if (!presetGrid) {
        return;
      }
      presetGrid.innerHTML = "";
      var list = presetsMap[state.currency] || presetsMap.USD;
      var sym = CURRENCY_SYMBOLS[state.currency] || "";
      list.forEach(function (val) {
        var label = state.currency === "SEK" ? val + " kr" : sym + val;
        var btn = createEl("button", "donate__preset-btn", label);
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(state.amount) === String(val) ? "true" : "false");
        btn.addEventListener("click", function () {
          state.amount = String(val);
          if (customInput) {
            customInput.value = String(val);
          }
          var all = presetGrid.querySelectorAll(".donate__preset-btn");
          all.forEach(function (b) {
            b.setAttribute("aria-pressed", b === btn ? "true" : "false");
          });
          syncUI();
        });
        presetGrid.appendChild(btn);
      });
    }

    /* Main 2-Column Interactive Giving Split */
    var split = createEl("div", "donate__split");

    /* Left Column: Direct Quick Donation Box (supports $1, $2, or any custom amount) */
    var donateBox = createEl("div", "donate__bank-panel");
    donateBox.appendChild(createEl("h2", "donate__section-heading", "Make a Contribution — Any Amount Helps"));
    donateBox.appendChild(
      createEl(
        "p",
        "donate__bank-subtitle",
        "Every contribution—from $1 or $2 to full event sponsorship—directly supports free educational, cultural, health, and employment programs for women in Sweden."
      )
    );

    /* Currency Switcher */
    var currBar = createEl("div", "donate__currency-bar");
    currBar.setAttribute("role", "group");
    currBar.setAttribute("aria-label", "Select currency");
    ["USD", "EUR", "SEK", "BDT"].forEach(function (code) {
      var cBtn = createEl("button", "donate__currency-btn", code);
      cBtn.type = "button";
      cBtn.setAttribute("aria-pressed", code === state.currency ? "true" : "false");
      cBtn.addEventListener("click", function () {
        state.currency = code;
        var defaults = presetsMap[code] || ["5"];
        state.amount = defaults[1] || defaults[0];
        if (customInput) {
          customInput.value = state.amount;
        }
        var allC = currBar.querySelectorAll(".donate__currency-btn");
        allC.forEach(function (b) {
          b.setAttribute("aria-pressed", b === cBtn ? "true" : "false");
        });
        rebuildPresets();
        syncUI();
      });
      currBar.appendChild(cBtn);
    });
    donateBox.appendChild(currBar);

    /* Quick Small-Amount Presets ($1, $2, $5, $10, $25, $50) */
    presetGrid = createEl("div", "donate__preset-grid");
    rebuildPresets();
    donateBox.appendChild(presetGrid);

    /* Always-Visible Custom Amount Input */
    var customWrap = createEl("div", "donate__custom-inline");
    var customLabel = createEl("label", "donate__custom-label", "Or type any custom amount");
    customLabel.htmlFor = "donate-custom-amount";
    customWrap.appendChild(customLabel);

    customInput = createEl("input", "donate__input");
    customInput.id = "donate-custom-amount";
    customInput.type = "number";
    customInput.min = "1";
    customInput.step = "any";
    customInput.value = state.amount;
    customInput.placeholder = "Enter any amount (e.g. 1, 2, 15, 100)";
    customInput.addEventListener("input", function () {
      state.amount = customInput.value;
      var all = presetGrid.querySelectorAll(".donate__preset-btn");
      all.forEach(function (b) {
        b.setAttribute("aria-pressed", "false");
      });
      syncUI();
    });
    customWrap.appendChild(customInput);
    donateBox.appendChild(customWrap);

    /* Payment Method Selector */
    var methodLabel = createEl("span", "donate__custom-label", "Choose Payment Method");
    donateBox.appendChild(methodLabel);

    var methodBar = createEl("div", "donate__method-grid");
    [
      { id: "card", label: "Card / PayPal (International)" },
      { id: "swish", label: "Swish (Sweden)" },
      { id: "bank", label: "Bank / IBAN Wire" }
    ].forEach(function (m) {
      var mBtn = createEl("button", "donate__method-btn", m.label);
      mBtn.type = "button";
      mBtn.setAttribute("aria-pressed", m.id === state.method ? "true" : "false");
      mBtn.addEventListener("click", function () {
        state.method = m.id;
        var allM = methodBar.querySelectorAll(".donate__method-btn");
        allM.forEach(function (b) {
          b.setAttribute("aria-pressed", b === mBtn ? "true" : "false");
        });
        syncUI();
      });
      methodBar.appendChild(mBtn);
    });
    donateBox.appendChild(methodBar);

    /* Optional Donor Name + Instant Donate Action (Right on this page — NO redirect!) */
    var form = createEl("form", "donate__inline-form");

    var nameLabel = createEl("label", "donate__custom-label", "Your Name (Optional — for transfer reference)");
    nameLabel.htmlFor = "donate-donor-name";
    var nameInput = createEl("input", "donate__input");
    nameInput.id = "donate-donor-name";
    nameInput.type = "text";
    nameInput.placeholder = "Your name or leave blank to give anonymously";
    nameInput.addEventListener("input", function () {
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
    feedback.hidden = true;
    form.appendChild(feedback);

    form.addEventListener("submit", function (event) {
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
        window.open(paymentLinks.stripeCheckoutUrl, "_blank", "noopener,noreferrer");
        return;
      }
      if (state.method === "card" && paymentLinks.paypalMeUrl) {
        window.open(paymentLinks.paypalMeUrl + "/" + encodeURIComponent(state.amount + state.currency), "_blank", "noopener,noreferrer");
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
            "Your " + amtText + " donation is ready! Online Stripe/PayPal instant checkout is being linked to BAWSIS's Swedish non-profit account (Org. nr. 802558-3322). In the meantime, you can copy the transfer reference below or notify the committee:"
          )
        );
      } else {
        feedback.appendChild(
          createEl(
            "p",
            "donate__inline-feedback-text",
            "Bank transfer reference generated for " + amtText + ": \"" + ref + "\". Use the IBAN / SWIFT details on the right to complete your transfer."
          )
        );
      }

      var actionRow = createEl("div", "donate__feedback-actions");
      var copyRefBtn = createEl("button", "editorial-btn editorial-btn--primary", "Copy Reference: " + ref);
      copyRefBtn.type = "button";
      copyRefBtn.addEventListener("click", function () {
        copyText(ref, copyRefBtn);
      });
      actionRow.appendChild(copyRefBtn);

      var mailTarget = contact.email || "contact@bawsis-placeholder.org";
      var mailBtn = createEl("a", "editorial-btn editorial-btn--outline", "Email Committee for Receipt");
      mailBtn.href =
        "mailto:" +
        mailTarget +
        "?subject=" +
        encodeURIComponent("BAWSIS Donation — " + amtText) +
        "&body=" +
        encodeURIComponent("Hello BAWSIS Committee,\n\nI would like to donate " + amtText + " (" + state.method.toUpperCase() + ").\nReference: " + ref + "\n");
      actionRow.appendChild(mailBtn);

      feedback.appendChild(actionRow);
    });

    donateBox.appendChild(form);
    split.appendChild(donateBox);

    /* Right Column: Direct Bank / IBAN & Swish Credentials Panel */
    var bankCol = createEl("aside", "donate__sponsor-card");
    bankCol.appendChild(createEl("h2", "donate__sponsor-heading", "Direct Bank & Swish Details"));
    bankCol.appendChild(selectedSummary);

    if (data.bankTransfer && Array.isArray(data.bankTransfer.fields)) {
      var list = createEl("ul", "donate__bank-list donate__bank-list--dark");
      data.bankTransfer.fields.forEach(function (field) {
        var row = createEl("li", "donate__bank-row donate__bank-row--dark");
        row.appendChild(createEl("span", "donate__bank-label donate__bank-label--dark", field.label));

        var valWrap = createEl("div", "donate__bank-value-wrap");
        var valSpan = createEl("span", "donate__bank-value donate__bank-value--dark", field.value);
        if (String(field.label).toLowerCase().indexOf("reference") !== -1) {
          dynamicRefValueEl = valSpan;
        }
        valWrap.appendChild(valSpan);

        var copyBtn = createEl("button", "donate__copy-btn donate__copy-btn--dark", "Copy");
        copyBtn.type = "button";
        copyBtn.addEventListener("click", function () {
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
  }

  function init() {
    if (!window.SITE_CONFIG) {
      return;
    }
    renderDonate(window.SITE_CONFIG);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
