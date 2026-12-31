# AGENTS.md — AI Coding Agent Guardrails (BAWSIS & Mission Control)

All AI coding agents and human contributors working in `d:\Project\WEB` MUST obey these 10 non-negotiable rules:

1. **No Invented APIs, Env Vars, or Packages:** Never reference an endpoint, database table, environment variable, or npm/pip package that is not explicitly declared in `docs/contracts.md`, `requirements.txt`, or `.env.example`.
2. **Strict File-Scope Boundaries:** Only create or modify files assigned to your active task/branch (`part-<name>`). Never edit another member's owned files or shared core files (`AGENTS.md`, `docs/contracts.md`, `css/variables.css`, `js/config.js`) unless your task explicitly owns them.
3. **Zero Hardcoding of Tokens or Copy:** All UI colors, spacing, radii, and fonts MUST use CSS custom properties (`var(--*)`) from `css/variables.css`. All BAWSIS copy, links, and media paths MUST come from `window.SITE_CONFIG` (`js/config.js`) or Supabase API responses—never hardcoded inline.
4. **Idempotent Scripts & Safe Migrations:** Every build script (`build_plan.py`), seed script, and SQL migration MUST be idempotent (safe to re-run without duplicating rows, breaking state, or failing on existing objects).
5. **Single Source of Truth for Contracts:** Before writing any endpoint, Supabase query, or UI component, read `docs/contracts.md`. If a contract is missing or ambiguous, update `docs/contracts.md` via Lead (**Raj**) approval first—never improvise.
6. **Mandatory Verification Before Claiming Done:** Never report a task complete until you have run the required validation/build/lint/test commands in `docs/contracts.md` and observed zero errors (and checked both `375px` mobile and `1280px` desktop viewports for UI work).
7. **Secrets & Client-Side Safety:** Never commit `.env`, API keys, or `SUPABASE_SERVICE_ROLE_KEY` to git. Only `SUPABASE_ANON_KEY` (public) may appear in client-side JS; all privileged writes and Upstash Redis calls go through server-side FastAPI endpoints (`api/index.py`).
8. **Graceful Offline/Fallback Behavior:** Backend endpoints using Upstash Redis (`api/index.py`) MUST fall back cleanly to an in-memory store when Redis env vars are absent so local dev and tests work without external credentials.
9. **Read-Only Media & Asset Integrity:** Never alter, overwrite, or delete original files in `assets/events/anniversary-2026/` or `assets/branding/*-ref.*`. Reference them read-only via relative paths and verify zero `404` console errors.
10. **Stop-and-Ask Rule:** If a dependency is blocked, a contract conflicts with reality, or a requirement is unclear, **stop immediately** and ask **Raj (Lead)**—never guess, silently skip assertions, or work around a failing check.
