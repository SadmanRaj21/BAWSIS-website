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
- **`assets/events/anniversary-2026/photos/`** *(Superseded / read-only archive — do NOT use on redesigned site)*
  - `cake-cutting.jpeg`, `gathering-01.jpeg` to `gathering-04.jpeg`, `speaker-01.jpeg` to `speaker-03.jpeg`
- **`assets/events/anniversary-2026/updates pics/`** *(Active curated set — 6 edited landscape photos for redesign)*
  - `IMG-20261231-WA0009.jpeg` — Group cake-cutting portrait (feature lead)
  - `1000355066.jpeg` — Group celebration portrait around cake
  - `1000355021.jpeg` — Speaker at microphone in front of BAWSIS banner
  - `IMG-20261231-WA0000.jpeg` — Wide room gathering view
  - `IMG-20261231-WA0002.jpeg` — Seated members table view
  - `IMG-20261231-WA0004.jpeg` — Guests and families gathered at venue
- **`assets/events/anniversary-2026/videos/`**
  - `speech-clip.mp4` — Speech/recitation clip (13.4 MB)
  - `celebration-clip.mp4` — Group cake celebration clip (1.05 MB)
- **`assets/extra/`** *(Added 2027-01-02 — verified documents & Founder portrait)*
  - `1.jpeg` — Official BAWSIS Articles of Association (*Stadgar*)
  - `2.jpeg` — Official Skatteverket Registration Notice (`Org. nr. 802558-3322`)
  - `You can put on this photo on the logo  please !.jpeg` — Close-up portrait of Founder **Jakia Parvin** (client requested prominent placement alongside/near the logo or Founder Spotlight)

## Gantt-Style Project Plan (10-Day Target)
| Phase | Task | Days 1–2 | Days 3–4 | Days 5–7 | Days 8–9 | Day 10 | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **1. Discovery** | Confirm official name, Skatteverket Org. nr., About text, contacts & socials | ████ | | | | | **Done** |
| **2. Branding** | Design clean unity emblem (`logo-emblem.jpg`) & Nordic + Bangladesh palette | | ████ | | | | **Done** |
| **3. Build** | Code 5-page editorial site + Activities archive + `$1/$2/Custom` Donate + QR | | | ██████ | | | **Done** |
| **4. Review** | 3-Critic audit, `375px`/`1280px` QA, zero 404s & mobile polish | | | | ████ | | **Done** |
| **5. Launch** | Deploy `main` to Vercel production, verify live QR & `/api/health` | | | | | ██ | **Done** |

## Still Needed From Client (Post-Launch Committee Config)
1. Official society email address (currently `contact@bawsis-placeholder.org`)
2. Official Swedish banking details (IBAN, SWIFT/BIC, Bankgiro, Swish number) and Stripe/PayPal checkout URL for `donate.html`
3. Official LinkedIn page URL (official Facebook is live: `https://www.facebook.com/profile.php?id=61594853261744`)
4. Optional custom domain (currently live on `https://bawsis-website.vercel.app`) & live Supabase project keys (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) when ready to activate online membership/event sync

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

---

## Redesign Planning & Decisions (2027-01-01 — Antigravity Website Builder)
### Audit Findings (Why v1 Looked AI-Generated)
- Repetitive SaaS card layout (pill eyebrow badges, uniform white rounded cards, `3px`/`4px` top/left border stripes, monospace `01/02/03` circle icons).
- Flat dark-green gradient hero with boxed logo and 3 generic stat cards (`"1st"`, `"Sweden-Wide"`, `"Open"`).
- Default system fonts (`Georgia` + `Segoe UI`) instead of refined editorial typography.
- Uniform `4:3` cropping of old unedited photos (including duplicates and vertical portraits).
- Over-emphasis on "1st Anniversary 2026" in the header/hero rather than positioning BAWSIS as a permanent academic society.

### Locked-In Redesign Decisions (Phase 1 Complete)
- **Official Legal Identity (Verified via Skatteverket & Stadgar, 2027-01-02):**
  - **Registered Name:** `BAWSIS – Bangladeshi Academic Women Support and Innovation Society` (note: confirm whether to use this exact legal name everywhere over the earlier informal name).
  - **Founder:** **Jakia Parvin**
  - **Swedish Registration:** Skatteverket `Organisationsnummer: 802558-3322` · Legal Form: `Ideell förening` (Non-profit, non-political, non-religious voluntary association) · Registered `2026-10-07` · Sollentuna, Stockholm County, Sweden.
  - **Membership:** Free of charge (no annual membership fee or compulsory payment).
  - **Official Purpose & Principles:** Directly sourced from BAWSIS Articles of Association (*Stadgar*) — empowering & connecting Bangladeshi academic and educated women in Sweden across education, lifelong learning, health/wellbeing, innovation, cultural exchange, and participation in Swedish society.
- **Visual Direction:** **Nordic Academic Editorial + Bangladesh Heritage** — warm ivory/linen canvas (`#f6f3ec` / `#fcfbf8`) anchored in authentic **Bangladesh flag bottle green (`#006a4e` / `#0b4a36`) and crimson red (`#c8102e` / `#b51d32`)** with antique brass hairlines, refined display serif (`Newsreader`) + `Plus Jakarta Sans` + `IBM Plex Mono`, and strong visual emphasis on **female unity and solidarity**. Zero generic SaaS cards or stat boxes.
- **Strategic Positioning:** Timeless, permanent official home of BAWSIS designed to host future seminars, fellowships, publications, and community events. The 1st Anniversary 2026 is treated simply as **Archive Entry #01** inside an expandable Activities & Archive section—not the theme of the whole site.
- **Multi-Page Structure (4 Pages):**
  1. `index.html` — **Home** (Editorial Hero with real community photography, Society Manifesto, hairline 3-column Academic Pillars, Latest Archive Spotlight)
  2. `about.html` — **About & Vision** (Mission & Story, refined emblem presentation, 3 Pillars, Editorial Ledger Roadmap)
  3. `activities.html` — **Activities & Archive** (Scalable archive with category filters; Entry #01 features the **6 curated photos** in `assets/events/anniversary-2026/updates pics/` with magazine layout + Lightbox + the **2 existing videos**)
  4. `contact.html` — **Contact & Share** (Clean committee placeholder email/socials + Shareable Official QR Code card with PNG download)
- **Logo & Assets:** Keep & refine `assets/branding/logo.svg` (keep `*-ref.*` and original `photos/` untouched per `AGENTS.md` Rule 9). Use ONLY the 6 photos in `assets/events/anniversary-2026/updates pics/` (encoded as `updates%20pics/` in `js/config.js`) alongside the 2 existing videos (`speech-clip.mp4`, `celebration-clip.mp4`) with updated posters.
- **SEO & Build:** Add `robots.txt` and `sitemap.xml`; update `build_plan.py` `dist/` copy list so Vercel deploys all 4 HTML pages + SEO files cleanly.

### Completed Phase 2 Build & Verification (2027-01-02)
- **5-Page Multi-Page Site Built & Assembled in `dist/`:**
  1. `index.html` — Editorial Hero (united women lead photo), Skatteverket Manifesto Band (`Org. nr. 802558-3322`), Founder **Jakia Parvin** Spotlight, 3 Hairline Academic Pillars, Latest Archive Spotlight + Sponsor CTA.
  2. `about.html` — Official Skatteverket Institutional Seal, Founder **Jakia Parvin** Story, all 10 Chartered Aims & 5 Principles from *Stadgar*, Free Membership Callout, and Editorial Roadmap Ledger (Cultural Showcase & Employment Support).
  3. `activities.html` — Scalable Archive with category filters (`All`, `Community Milestones`, `Cultural Showcase`, `Career & Upcoming`), Entry #01 featuring ONLY the **6 curated photos** in `updates%20pics/` in an asymmetric magazine essay grid + keyboard Lightbox + **2 videos**.
  4. `donate.html` — Institutional Swedish & International Sponsorship/Donation page with interactive SEK/EUR tier selector, copy-ready IBAN/SWIFT/Bankgiro panel (pending committee banking details), and sponsor contact CTA.
  5. `contact.html` — Official Channels (including live Facebook link `https://www.facebook.com/profile.php?id=61594853261744`), membership/collaboration guide, and canonical Shareable QR Studio card (PNG download + Copy Link).
- **Facebook-Matched Unity Logo (`assets/branding/logo-emblem.jpg`):** Generated clean high-res circular emblem featuring 6 diverse South Asian women's bangle-adorned hands clasped in unity over the Bangladesh crimson sun on deep green, flanked by two Bangladesh flags, bold `BAWSIS`, and curved ribbon accurately reading *Bangladeshi Academic Women Support & Innovation Society*.
- **Workflow Rule (Confirmed 2027-01-02):** **Do NOT build website code directly.** Stay strictly in **design, architecture, and planning mode** — every implementation task will be broken down into **Team Mission Control** so each team member can generate and inspect deliverables one by one.
- **3-Critic Benchmark Verdict (2027-01-02):** **Kvinna till Kvinna Spine (55%) + Malala Fund Storytelling & 2-Click Giving (35%) + KAF Sweden Academic Governance Only (10%).** Reject KAF's dated layout, Malala's US activism theatrics, and all AI-slop patterns (synthetic gradients, pill-badge eyebrows, 3-column icon/stat filler cards, dead-end donation redirects).
- **Verified:** `py build_plan.py --validate` & `py_compile` passed; all 5 pages verified at `1280px` desktop & `375px` mobile with 0 console errors, 0 asset 404s, 0 horizontal overflow, and all 3-Critic polish fixes applied.

### Production Launch & Handover Complete (2027-01-02)
- **All v2 Branches Reviewed & Merged to `main`:**
  - `part-raj-core` (`610041a` → `63179f8`): Locked Nordic Academic Editorial + Bangladesh bottle green (`#006a4e`/`#004734`) & crimson (`#c8102e`) tokens (zero synthetic gradients) and `window.SITE_CONFIG` (Skatteverket `Org. nr. 802558-3322`, Founder **Jakia Parvin**, live Facebook URL, 6 curated `updates%20pics/` photos, 2 videos, Cultural Showcase & Employment Support roadmap, `$1/$2/Custom` donate presets).
  - `part-a-home` (`fb77b99` → `f3a4713`), `part-a-about` (`08f5942` → `57f498b`), `part-a-activities` (`16a7ee1` → `374b3e9`), `part-b-donate` (`b654a17` → `a2d7060`), `part-b-contact-qr` (`49acd0a` → `49aaa09`).
  - SEO & QA polish: Canonical `https://bawsis-website.vercel.app/` URLs in `robots.txt` & `sitemap.xml` (`2ea7fac`), mobile menu X-bar alignment fix `P3-A-01` (`97b0829`), and launch decision log update (`1431539`).
- **Live Production Deployment (Vercel):**
  - **Live BAWSIS Site:** `https://bawsis-website.vercel.app` (`dpl_EVA12GGD7H9WTQGXJeBVucJULTRf`, `READY`, deployed from `97b0829`)
  - **Live Team Mission Control:** `https://bawsis-website.vercel.app/mission-control`
  - **Live API Health:** `https://bawsis-website.vercel.app/api/health` → HTTP `200 OK` (`{"status":"ok","storage":"redis","persistent":true,"state_key":"bawsis:mission_control:state:v2"}`)
- **Live QA Verified (0 Console Errors, 0 404s):**
  - All 5 pages (`index.html`, `about.html`, `activities.html`, `donate.html`, `contact.html`) returned HTTP `200 OK`.
  - All 6 curated `updates%20pics/` photos (`200 OK`) and both videos (`speech-clip.mp4` 1:18, `celebration-clip.mp4` 0:04, `206 Partial Content`) loaded cleanly.
  - Donate presets (`$1`/`$2`/Custom) updated live reference (`BAWSIS — $1 USD`, `BAWSIS — $15 USD`).
  - Contact QR code rendered for `https://bawsis-website.vercel.app/` and cleanly downloaded `bawsis-website-qr.png` (`4,034` bytes).
  - `robots.txt` and `sitemap.xml` returned HTTP `200 OK`; `py build_plan.py --validate` passed (`13 tasks, 0 cycles, 0 invalid/backward links`).
- **Privacy Preserved:** `assets/extra/1.jpeg` and `assets/extra/2.jpeg` remain local/untracked so Founder **Jakia Parvin's** personal `c/o` street address stays private.

### Next Steps (Post-Launch Maintenance)
1. Plug in committee-confirmed email, IBAN/SWIFT/Swish, Stripe/PayPal link, and LinkedIn URL into `js/config.js` once received.
2. Add live `SUPABASE_URL` & `SUPABASE_ANON_KEY` (and run `docs/supabase_schema.sql` in Supabase) when activating online membership registration and dynamic event publishing.
3. Connect a custom domain in Vercel if requested by BAWSIS.
