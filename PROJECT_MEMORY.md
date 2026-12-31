# Association Website Project — Memory & Plan

## Project Goal
- **Client:** **Bangladeshi Academic Women's Society in Sweden (BAWSIS)** (1st Anniversary 2026).
  - *Confirmed Official Name:* `Bangladeshi Academic Women's Society in Sweden` (`BAWSIS`).
- **Main Objective:** Establish a credible, official front-page website (all in English) so the association appears genuine to the public, with room to expand later.
- **Secondary Section:** 1-year activities showcase (1st Anniversary 2026 photos & videos).
- **Deliverables:**
  1. Official front-page website (expandable structure)
  2. Clean new logo design (SVG/PNG, green/red/gold theme—replacing AI-generated drafts with watermarks/garbled text)
  3. 1st Anniversary / 1-year activities showcase section
  4. Shareable QR code pointing to the live URL
  5. Free hosting & subdomain (Vercel requested; note: Cloudflare Pages or Netlify are commercial-friendly free alternatives if needed)

## Developer & Pricing Notes
- **Developer:** Completed 3rd year (starting 4th year, 1st semester in January); first standalone website build.
- **Local Pricing Reference (Bangladesh):** ৳8,000–৳15,000 BDT for a starter 1–3 page site on free hosting/subdomain.
- **Scope Rules:** Confirm if logo design is included or an add-on; take 30%–50% upfront; cap revisions at 2 rounds.

## Organized Assets (`d:\Project\WEB\assets\`)
- **`assets/branding/`**
  - `logo-poster-ref.jpeg` — AI poster ("Bangladeshi Academic Women's Society in Sweden", green/red)
  - `logo-animated-ref.mp4` — AI animated logo ("Bangladeshi Academic Women's Support & Innovation Society", Meta AI watermark)
- **`assets/events/anniversary-2026/photos/`**
  - `cake-cutting.jpeg` — Group cake-cutting photo
  - `gathering-01.jpeg` to `gathering-04.jpeg` — Seated attendees at venue (`02` and `03` are near-duplicates)
  - `speaker-01.jpeg` to `speaker-03.jpeg` — Speaker at mic in front of 1st Anniversary 2026 banner
- **`assets/events/anniversary-2026/videos/`**
  - `speech-clip.mp4` — Speech/recitation clip (13.4 MB)
  - `celebration-clip.mp4` — Group cake celebration clip (1.05 MB)

## Gantt-Style Project Plan (10-Day Target)
| Phase | Task | Days 1–2 | Days 3–4 | Days 5–7 | Days 8–9 | Day 10 | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **1. Discovery** | Confirm official name, About text, contacts & socials | ████ | | | | | **Done** |
| **2. Branding** | Design clean SVG/PNG logo & pick color palette | | ████ | | | | **In Progress** |
| **3. Build** | Code responsive front page + 1-year showcase | | | ██████ | | | Pending |
| **4. Review** | Mobile/desktop testing + up to 2 client revisions | | | | ████ | | Pending |
| **5. Launch** | Deploy to Vercel/Netlify & generate QR code | | | | | ██ | Pending |

## Still Needed From Client
1. Exact official English name (which of the 3 variations) & tagline
2. "About Us" / mission text (2–3 sentences)
3. Official email, social links, and preferred Vercel subdomain
4. Confirmation on which event photos/videos to feature (and any captions)

---

## Session Progress & Current State (2026-12-31)
### Team & Architecture Confirmed
- **Team (3 Members):** **Raj** (Lead — core, Critic QA, merges, launch), **A** (Frontend & SVG Brand), **B** (Supabase, Footer/QR & Mission Control backend).
- **Stack:** BAWSIS static HTML/CSS/JS + **Supabase** (Postgres, Auth, Storage) on **Vercel**; **Team Mission Control** via `build_plan.py` + **FastAPI** (`api/index.py`) + **Upstash Redis REST** (with in-memory/`localStorage` fallback).

### Completed Stages (1–3)
- **Stage 1 (Foundation Contracts):** Created `AGENTS.md`, `docs/contracts.md`, and `docs/decision_log.md`.
- **Stage 2 (Team Plan & DAG):** Created `docs/team_plan.md` (13 dependency-validated tasks across Phases 0–4, Checkpoints A–E, and 4 reusable meta-prompts).
- **Stage 3 (Mission Control App):**
  - Created `build_plan.py`, `api/index.py`, `vercel.json`, `requirements.txt`, `.env.example`, `.gitignore`, `public/index.html`, and generated `public/plan_data.json`.
  - **Verified:** `build_plan.py --validate` passed (13 tasks, 0 cycles, 0 backward/invalid links), `py_compile` passed, and `public/index.html` passed `375px` mobile & `1280px` desktop checks with zero console errors and zero page-level overflow.
- **Git:** Local repository initialized on `main` (`.gitignore` configured, initial commit `bd2d142`) and pushed to `https://github.com/SadmanRaj21/BAWSIS-website.git` (`1187fb3`) from `D:\Project\Git uploads\BAWSIS-website`.

### Next Steps (Resume Here Next Session)
1. **Deploy Mission Control on Vercel:** Import `SadmanRaj21/BAWSIS-website`, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel Environment Variables, deploy, and share the live URL with **A** and **B**.
2. **Execute Phase 0 (Finalized Prompts Ready):**
   - `P0-RAJ-01` (**Raj** on `main`): Create `css/variables.css`, `js/config.js` (`window.SITE_CONFIG`), and `index.html` with the 6 mount IDs (`#site-header`, `#hero`, `#about`, `#future-roadmap`, `#activities`, `#site-footer`).
   - `P0-B-01` (**Member B** on `part-b-infra`): Create idempotent `docs/supabase_schema.sql` (`events` & `memberships` + RLS) and verify `vercel.json`.
   - `P0-A-01` (**Member A** on `part-a-brand`): Create clean vector `assets/branding/logo.svg` (green/red/gold, zero watermarks) and audit read-only media in `assets/events/anniversary-2026/`.
3. **Execute Phase 1+:** Each member copies their task prompt from Mission Control, works in `part-<name>`, and submits `PROOF_URL` + `PROOF_NOTE` for Lead (**Raj**) verification.
