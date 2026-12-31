# BAWSIS — Stage 2: Team Plan & Dependency DAG

## 1. Ownership Partitions
- **Raj (Lead):** Shared core (`css/variables.css`, `js/config.js`, `index.html`, `.env.example`), Critic QA, branch merges (`part-*` -> `main`), production Vercel launch.
- **A (Frontend & Brand):** `assets/branding/logo.svg`, `css/header-hero.css`, `js/header-hero.js`, `css/about-roadmap.css`, `js/about-roadmap.js`, `css/activities.css`, `js/activities.js`.
- **B (Backend, Integrations & Deploy):** Supabase schema/RLS, `js/supabase-client.js`, `css/footer-qr.css`, `js/footer-qr.js`, `vercel.json`, Mission Control (`api/index.py`, `build_plan.py`).

## 2. Phases & Hard Checkpoints
| Phase | Days | Goal | Hard Checkpoint |
| :--- | :---: | :--- | :--- |
| **Phase 0: Setup** | D1–D2 | Lock shared tokens, config, repo, and Supabase schema | **Checkpoint A:** Core & Repo Locked |
| **Phase 1: Parallel Build** | D3–D6 | Build all UI sections, SVG logo, Supabase client, and QR footer in `part-*` branches | **Checkpoint B:** All Feature Branches Pushed |
| **Phase 2: Integration** | D7–D8 | Critic audit, merge to `main`, and wire Mission Control | **Checkpoint C:** Main Integrated & Green |
| **Phase 3: Staging & QA** | D9 | `375px`/`1280px` visual QA, media 404 check, Supabase & Redis verification | **Checkpoint D:** Staging Sign-Off |
| **Phase 4: Launch** | D10 | Production Vercel deploy, live QR scan test, final handover | **Checkpoint E:** Live Launch Complete |

## 3. Task DAG (13 Tasks)

### Phase 0 — Setup
1. **`P0-RAJ-01`** (`Raj`, `crit: true`, `needs: []`, `soft: []`)
   - **Title:** Initialize Repo, Shared Core Tokens & `SITE_CONFIG`
   - **Steps:**
     1. Initialize Git repo on `main` and create `.env.example` with declared keys from `docs/contracts.md`.
     2. Create `css/variables.css` with BAWSIS palette (`#0b4f35`, `#c8102e`, `#c9a227`), spacing, radii, and font tokens.
     3. Create `js/config.js` (`window.SITE_CONFIG`) with official BAWSIS copy, navigation, roadmap, and read-only media paths.
     4. Create `index.html` mount shell (`#site-header`, `#hero`, `#about`, `#future-roadmap`, `#activities`, `#site-footer`).
   - **Expect:** `index.html` loads `css/variables.css` and `js/config.js` with zero console errors.
   - **Proof Hint:** Commit SHA on `main` + screenshot of empty shell with loaded `SITE_CONFIG`.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch main, initialize .env.example, css/variables.css, js/config.js (window.SITE_CONFIG), and index.html with the 6 mount IDs (#site-header, #hero, #about, #future-roadmap, #activities, #site-footer). Do not invent env vars or hardcode copy in HTML. Verify zero console errors and output PROOF_URL and PROOF_NOTE.`

2. **`P0-B-01`** (`B`, `crit: true`, `needs: ["P0-RAJ-01"]`, `soft: []`)
   - **Title:** Provision Supabase Schema, RLS & `vercel.json`
   - **Steps:**
     1. Create idempotent SQL migration for `events` and `memberships` tables matching `docs/contracts.md`.
     2. Enable Row Level Security (public read on published `events`, insert-only on `memberships`).
     3. Create `vercel.json` routing static assets and `/api/*` to `api/index.py`.
   - **Expect:** Idempotent SQL runs cleanly twice; `vercel.json` passes JSON validation.
   - **Proof Hint:** Supabase table screenshot + `vercel.json` commit link.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch part-b-infra, write idempotent Supabase SQL for events and memberships with RLS, and create vercel.json. Never commit service role keys. Output PROOF_URL and PROOF_NOTE.`

3. **`P0-A-01`** (`A`, `crit: false`, `needs: []`, `soft: ["P0-RAJ-01"]`)
   - **Title:** Design Clean BAWSIS SVG Logo & Audit Media
   - **Steps:**
     1. Inspect `assets/branding/logo-poster-ref.jpeg` (read-only) for motif inspiration.
     2. Create `assets/branding/logo.svg` using green/red/gold palette with crisp vector text and zero watermarks.
     3. Verify all filenames in `assets/events/anniversary-2026/` match `PROJECT_MEMORY.md`.
   - **Expect:** `logo.svg` renders sharply at `32px` and `240px`; original ref/event files untouched.
   - **Proof Hint:** Preview screenshot of `logo.svg` on light and dark backgrounds.
   - **AI Prompt:** `Read AGENTS.md and PROJECT_MEMORY.md. On branch part-a-brand, create assets/branding/logo.svg inspired by logo-poster-ref.jpeg (green/red/gold, no watermarks). Do NOT modify any *-ref.* or assets/events/ files. Output PROOF_URL and PROOF_NOTE.`

### Phase 1 — Parallel Build
4. **`P1-A-01`** (`A`, `crit: true`, `needs: ["P0-RAJ-01", "P0-A-01"]`, `soft: []`)
   - **Title:** Build Responsive Navbar & Hero Section
   - **Steps:**
     1. Create `css/header-hero.css` using only `var(--*)` tokens from `css/variables.css`.
     2. Create `js/header-hero.js` rendering `logo.svg`, nav links, and hero CTA from `window.SITE_CONFIG` into `#site-header` and `#hero`.
     3. Verify mobile hamburger/wrap at `375px` and full layout at `1280px`.
   - **Expect:** Zero horizontal overflow at `375px`; zero hardcoded colors or copy.
   - **Proof Hint:** `375px` and `1280px` screenshots + branch `part-a-hero`.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch part-a-hero, create css/header-hero.css and js/header-hero.js only. Render #site-header and #hero from window.SITE_CONFIG and assets/branding/logo.svg using var(--*) tokens. Verify 375px & 1280px. Output PROOF_URL and PROOF_NOTE.`

5. **`P1-A-02`** (`A`, `crit: false`, `needs: ["P0-RAJ-01"]`, `soft: []`)
   - **Title:** Build About, Mission & Future Expansion Cards
   - **Steps:**
     1. Create `css/about-roadmap.css` using `var(--*)` tokens.
     2. Create `js/about-roadmap.js` rendering `window.SITE_CONFIG.about` into `#about` and `window.SITE_CONFIG.roadmap` into `#future-roadmap`.
   - **Expect:** Accessible semantic headings and responsive grid at `375px` and `1280px`.
   - **Proof Hint:** Screenshot of About & Roadmap sections + branch `part-a-about`.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch part-a-about, create css/about-roadmap.css and js/about-roadmap.js only. Populate #about and #future-roadmap from window.SITE_CONFIG. Verify 375px & 1280px. Output PROOF_URL and PROOF_NOTE.`

6. **`P1-A-03`** (`A`, `crit: true`, `needs: ["P0-RAJ-01", "P0-A-01"]`, `soft: []`)
   - **Title:** Build 1st Anniversary 2026 Photo & Video Showcase
   - **Steps:**
     1. Create `css/activities.css` for responsive photo grid, lightbox modal, and video cards.
     2. Create `js/activities.js` rendering `window.SITE_CONFIG.activities` into `#activities` (8 photos + 2 videos from `assets/events/anniversary-2026/`).
     3. Verify keyboard Escape closes lightbox and all media load with HTTP 200.
   - **Expect:** All 8 photos and 2 videos play/open cleanly with zero `404` console errors.
   - **Proof Hint:** DevTools Network screenshot showing 0 404s + lightbox screenshot.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch part-a-activities, create css/activities.css and js/activities.js only. Render #activities from window.SITE_CONFIG.activities referencing read-only media in assets/events/anniversary-2026/. Verify 0 404s at 375px & 1280px. Output PROOF_URL and PROOF_NOTE.`

7. **`P1-B-01`** (`B`, `crit: true`, `needs: ["P0-B-01"]`, `soft: []`)
   - **Title:** Build Supabase Client & Membership/Event Sync
   - **Steps:**
     1. Create `js/supabase-client.js` reading `window.SITE_CONFIG.supabaseUrl` and public `SUPABASE_ANON_KEY`.
     2. Implement graceful fallback to `window.SITE_CONFIG.activities` when offline or unconfigured.
     3. Add membership interest form handler posting to `memberships` table.
   - **Expect:** Works both with live Supabase credentials and in offline static mode without errors.
   - **Proof Hint:** Console log / network trace of `events` fetch and `memberships` insert.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch part-b-supabase, create js/supabase-client.js only. Use SUPABASE_ANON_KEY only (never service role key) with clean fallback to window.SITE_CONFIG when offline. Output PROOF_URL and PROOF_NOTE.`

8. **`P1-B-02`** (`B`, `crit: false`, `needs: ["P0-RAJ-01"]`, `soft: []`)
   - **Title:** Build Contact Footer & Downloadable QR Code Card
   - **Steps:**
     1. Create `css/footer-qr.css` using `var(--*)` tokens.
     2. Create `js/footer-qr.js` rendering `window.SITE_CONFIG.contact` and a live QR code encoding `window.SITE_CONFIG.siteUrl || window.location.href` with a Download PNG button.
   - **Expect:** QR code scans to the active URL and downloads as a crisp PNG.
   - **Proof Hint:** Downloaded QR PNG + `375px` footer screenshot.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. On branch part-b-footer, create css/footer-qr.css and js/footer-qr.js only. Render #site-footer from window.SITE_CONFIG.contact and a downloadable QR code for the live URL. Output PROOF_URL and PROOF_NOTE.`

### Phase 2 — Integration & Mission Control
9. **`P2-RAJ-01`** (`Raj`, `crit: true`, `needs: ["P1-A-01", "P1-A-02", "P1-A-03", "P1-B-01", "P1-B-02"]`, `soft: []`)
   - **Title:** Critic Audit & Merge All `part-*` Branches to `main`
   - **Steps:**
     1. Inspect `git diff` of each `part-*` branch for file-scope violations or hardcoded tokens/copy.
     2. Merge approved branches into `main` and wire `<link>`/`<script>` tags in `index.html`.
   - **Expect:** `main` renders the complete BAWSIS site with zero console errors.
   - **Proof Hint:** Merge commit SHAs + full-page screenshot on `main`.
   - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. Review all part-* branches for file-scope and zero-hardcoding compliance, merge into main, and verify full BAWSIS page at 375px and 1280px. Output PROOF_URL and PROOF_NOTE.`

10. **`P2-B-02`** (`B`, `crit: false`, `needs: ["P0-B-01"]`, `soft: ["P2-RAJ-01"]`)
    - **Title:** Wire Mission Control Backend & Generator (`build_plan.py` + `api/index.py`)
    - **Steps:**
      1. Implement `build_plan.py` with DAG cycle/phase/ID validation generating `public/plan_data.json` and `public/index.html`.
      2. Implement `api/index.py` (FastAPI + Upstash Redis REST + in-memory fallback) for `/api/health`, `/api/state`, `/api/action`.
    - **Expect:** `python build_plan.py --validate` exits 0; `/api/health` returns `200`.
    - **Proof Hint:** Terminal output of `build_plan.py --validate` and `GET /api/state`.
    - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. Implement build_plan.py, api/index.py, requirements.txt, and public/index.html matching all contracts. Ensure Redis falls back to in-memory store when env vars are absent. Output PROOF_URL and PROOF_NOTE.`

### Phase 3 — Staging QA
11. **`P3-A-01`** (`A`, `crit: true`, `needs: ["P2-RAJ-01"]`, `soft: []`)
    - **Title:** Responsive QA, Media 404 Audit & Client Revisions
    - **Steps:**
      1. Test `375px` mobile and `1280px` desktop viewports across all 6 sections.
      2. Verify all 8 photos and 2 videos load with zero `404`s and apply up to 2 client revision rounds.
    - **Expect:** Zero layout overflow, zero broken media, client copy confirmed.
    - **Proof Hint:** Mobile + desktop screenshots + DevTools console clean capture.
    - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. Audit main at 375px and 1280px, confirm zero 404s on assets/events/anniversary-2026/, and apply approved client copy updates via js/config.js. Output PROOF_URL and PROOF_NOTE.`

12. **`P3-B-01`** (`B`, `crit: false`, `needs: ["P2-RAJ-01", "P2-B-02"]`, `soft: []`)
    - **Title:** Staging Env, Supabase RLS & Mission Control E2E Check
    - **Steps:**
      1. Verify Vercel preview env vars (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `UPSTASH_REDIS_*`).
      2. Test Mission Control `/api/health`, `/api/state`, and `/api/action` persistence.
    - **Expect:** All endpoints return `200`; state persists across page reloads.
    - **Proof Hint:** `curl` / browser network log of `/api/action` -> `/api/state`.
    - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. Verify Vercel preview env vars, Supabase RLS, and Mission Control /api/health + /api/state + /api/action roundtrip. Output PROOF_URL and PROOF_NOTE.`

### Phase 4 — Launch
13. **`P4-RAJ-01`** (`Raj`, `crit: true`, `needs: ["P3-A-01", "P3-B-01"]`, `soft: []`)
    - **Title:** Production Vercel Deploy, Live QR Verification & Handover
    - **Steps:**
      1. Deploy `main` to Vercel production and set `siteUrl` in `js/config.js`.
      2. Scan live QR code on mobile to confirm it resolves to the production URL.
      3. Log final launch entry in `docs/decision_log.md`.
    - **Expect:** Live production URLs (BAWSIS + Mission Control) return `200` with zero errors.
    - **Proof Hint:** Production URL + mobile QR scan screenshot.
    - **AI Prompt:** `Read AGENTS.md and docs/contracts.md. Deploy main to Vercel production, verify live BAWSIS URL and QR code download/scan, and update docs/decision_log.md. Output PROOF_URL and PROOF_NOTE.`

---

## 4. Reusable Meta-Prompts

- **`STARTER_PROMPT`**:
  > Read `AGENTS.md` and `docs/contracts.md` completely before writing any code. Check out your assigned branch `part-<name>` from `main`. Work ONLY on your owned files for task `<TASK_ID>`. Run the validation commands in `docs/contracts.md` and verify `375px` and `1280px` viewports if UI. End your report with:
  > `PROOF_URL: <branch/preview/screenshot link>`
  > `PROOF_NOTE: <1-2 sentence summary of verified checks>`

- **`FIX_PROMPT`**:
  > Read `AGENTS.md` and `docs/contracts.md`. On branch `part-<name>`, fix the following failing check or review comment for `<TASK_ID>`: `<ISSUE>`. Do not touch files outside your ownership. Re-run all validation commands and end with `PROOF_URL:` and `PROOF_NOTE:`.

- **`REVIEW_PROMPT`** (for Lead **Raj**):
  > Act as Critic Reviewer for `<TASK_ID>` on branch `part-<name>`. Inspect `git diff main...part-<name>` against `AGENTS.md` and `docs/contracts.md`: (1) only owned files modified, (2) zero hardcoded colors/copy, (3) zero invented APIs/env vars, (4) proof URL/note verified. Approve for merge or return a `FIX_PROMPT`.

- **`PROOF_PROMPT`**:
  > Summarize completed work for `<TASK_ID>` strictly from observed tool output and file diffs. Output exact `PROOF_URL:` and `PROOF_NOTE:` lines ready to paste into Mission Control.
