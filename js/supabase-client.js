/**
 * BAWSIS Supabase Client & Membership/Event Sync (P1-B-01)
 *
 * Contract: docs/contracts.md (Section 4.2)
 * Security: Uses ONLY public SUPABASE_ANON_KEY via window.SITE_CONFIG.supabaseAnonKey.
 *           Never embeds or references SUPABASE_SERVICE_ROLE_KEY.
 * Fallback: Gracefully falls back to window.SITE_CONFIG.activities when offline
 *           or when Supabase credentials are not configured.
 */
(function initBawsisSupabase(globalScope) {
  "use strict";

  const EVENTS_TABLE = "events";
  const MEMBERSHIPS_TABLE = "memberships";
  const EVENTS_SELECT = "id,title,event_date,summary,media_folder,published";
  const DEFAULT_TIMEOUT_MS = 8000;

  function getSiteConfig() {
    if (globalScope && typeof globalScope.SITE_CONFIG === "object" && globalScope.SITE_CONFIG !== null) {
      return globalScope.SITE_CONFIG;
    }
    return {};
  }

  function normalizeBaseUrl(rawUrl) {
    if (typeof rawUrl !== "string") {
      return "";
    }
    const trimmed = rawUrl.trim().replace(/\/+$/, "");
    if (!/^https?:\/\/[^/\s]+/i.test(trimmed)) {
      return "";
    }
    return trimmed;
  }

  function getCredentials() {
    const config = getSiteConfig();
    const url = normalizeBaseUrl(config.supabaseUrl);
    const anonKey = typeof config.supabaseAnonKey === "string" ? config.supabaseAnonKey.trim() : "";
    return { url, anonKey };
  }

  function isConfigured() {
    const { url, anonKey } = getCredentials();
    return Boolean(url && anonKey);
  }

  function isBrowserOnline() {
    if (typeof globalScope.navigator === "object" && globalScope.navigator !== null) {
      if (typeof globalScope.navigator.onLine === "boolean") {
        return globalScope.navigator.onLine;
      }
    }
    return true;
  }

  function deriveMediaFolderFromPhotos(photos) {
    if (!Array.isArray(photos) || photos.length === 0) {
      return "";
    }
    const firstSrc = photos[0] && typeof photos[0].src === "string"
      ? photos[0].src
      : "";
    const idxPhotos = firstSrc.lastIndexOf("/photos/");
    if (idxPhotos > 0) {
      return firstSrc.slice(0, idxPhotos);
    }
    const idxUpdates = firstSrc.lastIndexOf("/updates%20pics/");
    if (idxUpdates > 0) {
      return firstSrc.slice(0, idxUpdates);
    }
    const lastSlash = firstSrc.lastIndexOf("/");
    return lastSlash > 0 ? firstSrc.slice(0, lastSlash) : "";
  }

  function getFallbackEvents() {
    const config = getSiteConfig();
    const activities = config.activities;
    if (!activities || typeof activities !== "object") {
      return [];
    }

    if (Array.isArray(activities.entries) && activities.entries.length > 0) {
      return activities.entries.map(function mapEntry(entry, idx) {
        return {
          id: typeof entry.id === "string" && entry.id ? entry.id : "site-config-entry-" + idx,
          title: typeof entry.title === "string" ? entry.title : "",
          event_date: typeof entry.date === "string" ? entry.date : "",
          summary: typeof entry.summary === "string" ? entry.summary : "",
          media_folder: deriveMediaFolderFromPhotos(entry.photos),
          published: true,
          source: "site-config"
        };
      });
    }

    const featured = activities.featuredEvent;
    if (!featured || typeof featured !== "object") {
      return [];
    }

    return [
      {
        id: "site-config-featured",
        title: typeof featured.title === "string" ? featured.title : "",
        event_date: typeof featured.date === "string" ? featured.date : "",
        summary: typeof featured.summary === "string" ? featured.summary : "",
        media_folder: deriveMediaFolderFromPhotos(activities.photos),
        published: true,
        source: "site-config"
      }
    ];
  }

  function buildHeaders(anonKey, extraHeaders) {
    return Object.assign(
      {
        apikey: anonKey,
        Authorization: "Bearer " + anonKey,
        Accept: "application/json"
      },
      extraHeaders || {}
    );
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const fetchFn = globalScope.fetch;
    if (typeof fetchFn !== "function") {
      throw new Error("fetch_unavailable");
    }

    const effectiveTimeout = typeof timeoutMs === "number" && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
    if (typeof globalScope.AbortController !== "function") {
      return fetchFn(url, options);
    }

    const controller = new globalScope.AbortController();
    const timerId = globalScope.setTimeout(function onTimeout() {
      controller.abort();
    }, effectiveTimeout);

    try {
      return await fetchFn(url, Object.assign({}, options, { signal: controller.signal }));
    } finally {
      globalScope.clearTimeout(timerId);
    }
  }

  /**
   * Fetch published events from Supabase `events` table, falling back cleanly
   * to window.SITE_CONFIG.activities when offline, unconfigured, or unreachable.
   */
  async function fetchPublishedEvents(options) {
    const fallbackEvents = getFallbackEvents();
    const { url, anonKey } = getCredentials();

    if (!url || !anonKey) {
      return {
        ok: true,
        source: "fallback",
        reason: "unconfigured",
        events: fallbackEvents
      };
    }

    if (!isBrowserOnline()) {
      return {
        ok: true,
        source: "fallback",
        reason: "offline",
        events: fallbackEvents
      };
    }

    const endpoint =
      url +
      "/rest/v1/" +
      EVENTS_TABLE +
      "?select=" +
      encodeURIComponent(EVENTS_SELECT) +
      "&published=eq.true&order=event_date.desc";

    try {
      const response = await fetchWithTimeout(
        endpoint,
        {
          method: "GET",
          headers: buildHeaders(anonKey)
        },
        options && options.timeoutMs
      );

      if (!response.ok) {
        return {
          ok: true,
          source: "fallback",
          reason: "http_" + response.status,
          events: fallbackEvents
        };
      }

      const rows = await response.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        return {
          ok: true,
          source: "fallback",
          reason: "empty_remote",
          events: fallbackEvents
        };
      }

      const normalized = rows.map(function normalizeEvent(row) {
        return {
          id: row.id || "",
          title: typeof row.title === "string" ? row.title : "",
          event_date: typeof row.event_date === "string" ? row.event_date : "",
          summary: typeof row.summary === "string" ? row.summary : "",
          media_folder: typeof row.media_folder === "string" ? row.media_folder : "",
          published: Boolean(row.published),
          source: "supabase"
        };
      });

      return {
        ok: true,
        source: "supabase",
        events: normalized
      };
    } catch (_err) {
      return {
        ok: true,
        source: "fallback",
        reason: "network_error",
        events: fallbackEvents
      };
    }
  }

  function sanitizeMembershipPayload(raw) {
    const input = raw && typeof raw === "object" ? raw : {};
    const full_name = typeof input.full_name === "string" ? input.full_name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim() : "";
    const institution = typeof input.institution === "string" ? input.institution.trim() : "";
    const role = typeof input.role === "string" ? input.role.trim() : "";

    return { full_name, email, institution, role };
  }

  function validateMembershipPayload(record) {
    if (!record.full_name) {
      return "missing_full_name";
    }
    if (!record.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
      return "invalid_email";
    }
    return "";
  }

  /**
   * Insert a membership record into Supabase `memberships` table using public
   * insert-only RLS (`Prefer: return=minimal`). Never throws uncaught errors.
   */
  async function submitMembership(rawPayload, options) {
    const record = sanitizeMembershipPayload(rawPayload);
    const validationError = validateMembershipPayload(record);
    if (validationError) {
      return {
        ok: false,
        source: "validation",
        error: validationError
      };
    }

    const config = getSiteConfig();
    const fallbackEmail =
      config.contact && typeof config.contact.email === "string" ? config.contact.email : "";
    const { url, anonKey } = getCredentials();

    if (!url || !anonKey) {
      return {
        ok: false,
        source: "fallback",
        error: "unconfigured",
        fallbackEmail: fallbackEmail
      };
    }

    if (!isBrowserOnline()) {
      return {
        ok: false,
        source: "fallback",
        error: "offline",
        fallbackEmail: fallbackEmail
      };
    }

    const endpoint = url + "/rest/v1/" + MEMBERSHIPS_TABLE;

    try {
      const response = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: buildHeaders(anonKey, {
            "Content-Type": "application/json",
            Prefer: "return=minimal"
          }),
          body: JSON.stringify({
            full_name: record.full_name,
            email: record.email,
            institution: record.institution || null,
            role: record.role || null
          })
        },
        options && options.timeoutMs
      );

      if (!response.ok) {
        return {
          ok: false,
          source: "supabase",
          status: response.status,
          error: "http_" + response.status,
          fallbackEmail: fallbackEmail
        };
      }

      return {
        ok: true,
        source: "supabase"
      };
    } catch (_err) {
      return {
        ok: false,
        source: "fallback",
        error: "network_error",
        fallbackEmail: fallbackEmail
      };
    }
  }

  /**
   * Bind a membership interest HTML form so submissions post to `memberships`.
   * Expects input names: full_name, email, institution (optional), role (optional).
   */
  function bindMembershipForm(formOrSelector, callbacks) {
    if (typeof globalScope.document === "undefined") {
      return false;
    }
    const form =
      typeof formOrSelector === "string"
        ? globalScope.document.querySelector(formOrSelector)
        : formOrSelector;

    if (!form || form.dataset.bawsisMembershipBound === "true") {
      return false;
    }

    form.dataset.bawsisMembershipBound = "true";
    const hooks = callbacks && typeof callbacks === "object" ? callbacks : {};

    form.addEventListener("submit", async function handleMembershipSubmit(event) {
      event.preventDefault();
      if (typeof hooks.onStart === "function") {
        hooks.onStart(form);
      }

      const formData = new globalScope.FormData(form);
      const payload = {
        full_name: String(formData.get("full_name") || ""),
        email: String(formData.get("email") || ""),
        institution: String(formData.get("institution") || ""),
        role: String(formData.get("role") || "")
      };

      const result = await submitMembership(payload);

      if (result.ok) {
        if (typeof form.reset === "function") {
          form.reset();
        }
        if (typeof hooks.onSuccess === "function") {
          hooks.onSuccess(result, form);
        }
      } else if (typeof hooks.onError === "function") {
        hooks.onError(result, form);
      }

      if (typeof globalScope.CustomEvent === "function") {
        form.dispatchEvent(
          new globalScope.CustomEvent("bawsis:membership-result", {
            bubbles: true,
            detail: result
          })
        );
      }
    });

    return true;
  }

  function autoBindForms() {
    if (typeof globalScope.document === "undefined") {
      return;
    }
    const forms = globalScope.document.querySelectorAll("form[data-bawsis-membership-form]");
    forms.forEach(function bindEach(form) {
      bindMembershipForm(form);
    });
  }

  const api = Object.freeze({
    isConfigured: isConfigured,
    getFallbackEvents: getFallbackEvents,
    fetchPublishedEvents: fetchPublishedEvents,
    submitMembership: submitMembership,
    bindMembershipForm: bindMembershipForm
  });

  if (globalScope && typeof globalScope === "object") {
    globalScope.BAWSIS_SUPABASE = api;
  }

  if (typeof globalScope.document !== "undefined") {
    if (globalScope.document.readyState === "loading") {
      globalScope.document.addEventListener("DOMContentLoaded", autoBindForms);
    } else {
      autoBindForms();
    }
  }

  if (typeof globalScope.dispatchEvent === "function" && typeof globalScope.CustomEvent === "function") {
    globalScope.dispatchEvent(new globalScope.CustomEvent("bawsis:supabase-ready", { detail: api }));
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
