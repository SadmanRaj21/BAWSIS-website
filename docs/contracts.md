# Contracts — Single Source of Truth (BAWSIS v2 & Team Mission Control)

## 1. Project, Legal Identity & Team Overview
- **Product:** **BAWSIS — Bangladeshi Academic Women Support and Innovation Society** official 5-page website + **Team Mission Control** tracker.
- **Verified Swedish Registration (Skatteverket & *Stadgar*):**
  - **Legal Name:** `BAWSIS — Bangladeshi Academic Women Support and Innovation Society`
  - **Organisationsnummer:** `802558-3322` (`Ideell förening` — non-profit, non-political, non-religious voluntary association, registered `2026-10-07`)
  - **Public Location:** `Sollentuna, Stockholm, Sweden` *(keep personal `c/o` street address private)*
  - **Founder:** **Jakia Parvin**
  - **Membership:** Free of charge (zero annual fees or compulsory payments)
  - **Official Facebook:** `https://www.facebook.com/profile.php?id=61594853261744`
- **3-Critic Design Formula (Non-Negotiable):**
  - **Kvinna till Kvinna Spine (55%)** + **Malala Fund Editorial Storytelling & 2-Click Giving (35%)** + **KAF Sweden Academic Governance Only (10%)**.
  - **Anti-AI-Slop Rules:** Zero synthetic gradients, zero pill-badge eyebrows above every heading, zero symmetrical 3-column stat/icon filler cards, zero redirect-loop donate buttons, and dignity-first scholarly framing (never charity tropes).
  - **Palette:** Warm ivory/linen canvas (`#f7f4ed` / `#fdfcf9`), authentic Bangladesh bottle green (`#006a4e` / `#004734`), Bangladesh crimson heartbeat (`#c8102e`), antique brass hairlines (`#b48a3c`).
  - **Typography:** `Newsreader` (editorial serif) + `Plus Jakarta Sans` (body sans) + `IBM Plex Mono` (governance & archive metadata).
- **Team (3 Members):**
  - **Raj (Lead):** Core tokens & config, 3-Critic QA, branch merges, SEO, and Vercel production launch.
  - **Member A (Editorial Frontend & Brand):** Human-hands unity emblem (`logo-emblem.jpg`), Masthead/Hero/Home (`index.html`), About & Charter (`about.html`), Activities & Cultural Showcase (`activities.html`).
  - **Member B (Donate/Payments, Contact/QR, Supabase & Mission Control):** Frictionless `$1/$2/Custom` Support & Donate page (`donate.html`), Contact & Canonical QR Studio (`contact.html`, `#site-footer`), Supabase schema/client, Mission Control FastAPI/Redis wiring.

## 2. Folder Structure & Active Media
```text
d:\Project\Git uploads\BAWSIS-website\
├── AGENTS.md                  # 10 strict AI agent rules
├── PROJECT_MEMORY.md          # Client requirements, legal facts & asset inventory
├── vercel.json                # Vercel routing (dist/ + /api/* -> FastAPI)
├── requirements.txt           # Python deps (fastapi, httpx, pydantic)
├── build_plan.py              # Validates DAG, writes public/plan_data.json, assembles dist/
├── robots.txt & sitemap.xml   # SEO crawl & sitemap files
├── api/index.py               # FastAPI app (/api/health, /api/state, /api/action)
├── public/                    # Mission Control static dashboard (index.html, plan_data.json)
├── docs/
│   ├── contracts.md           # This file (single source of truth)
│   ├── decision_log.md        # Architecture & scope decisions
│   └── supabase_schema.sql    # Idempotent Supabase schema + RLS
├── assets/
│   ├── branding/
│   │   ├── logo-emblem.jpg    # Active realistic human-hands unity emblem
│   │   └── *-ref.*            # Read-only reference drafts
│   ├── extra/
│   │   ├── 1.jpeg & 2.jpeg    # Read-only Stadgar & Skatteverket originals
│   │   └── You can put on this photo on the logo  please !.jpeg # Founder Jakia Parvin portrait
│   └── events/anniversary-2026/
│       ├── updates pics/      # Active 6 curated landscape photos (encode as updates%20pics/)
│       ├── videos/            # Active 2 videos (speech-clip.mp4, celebration-clip.mp4)
│       └── photos/            # Superseded read-only archive (do NOT use on site)
├── css/                       # variables.css, header-hero.css, about-roadmap.css, activities.css, donate.css, footer-qr.css
├── js/                        # config.js, supabase-client.js, header-hero.js, about-roadmap.js, activities.js, donate.js, footer-qr.js
└── index.html, about.html, activities.html, donate.html, contact.html
```

## 3. Naming Conventions
- **Files & Folders:** `kebab-case` for CSS/JS/HTML; `snake_case` for Python (`build_plan.py`, `plan_data.json`).
- **CSS Tokens:** `--color-*`, `--space-*`, `--radius-*`, `--font-*` defined exclusively in `css/variables.css`.
- **Task IDs:** `P<phase>-<owner>-<seq>` (e.g., `P0-RAJ-01`, `P1-A-01`, `P1-B-01`).
- **Git Branches:** `part-<name>` (e.g., `part-raj-core`, `part-a-editorial`, `part-b-donate-qr`) -> PR/merge to `main` only after Lead (**Raj**) 3-Critic review.

## 4. API, Data & UI Mount Contracts

### 4.1 Mission Control API (`api/index.py`)
- `GET /api/health` -> `200 {"status": "ok", "storage": "redis" | "memory"}`
- `GET /api/state` -> `200 {"tasks": {...}, "activity": [...]}`
- `POST /api/action` -> Body: `{ "type": "set_status" | "toggle_step" | "submit_proof" | "verify_task" | "reset_demo", "actor": "Raj"|"A"|"B", "task_id": str, "payload": object }`

### 4.2 BAWSIS Supabase Contract (Public + Expandable)
- **Env Vars:** `SUPABASE_URL`, `SUPABASE_ANON_KEY` (public read only); `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (server-only).
- **Tables:** `events`, `memberships` (free membership).

### 4.3 Multi-Page UI Mount Points (`window.SITE_CONFIG` in `js/config.js`)
- `index.html` (`data-page="home"`): `#site-header`, `#hero`, `#home-manifesto`, `#home-founder`, `#home-pillars`, `#home-spotlight`, `#site-footer`
- `about.html` (`data-page="about"`): `#site-header`, `#about`, `#future-roadmap`, `#site-footer`
- `activities.html` (`data-page="activities"`): `#site-header`, `#activities`, `#site-footer`
- `donate.html` (`data-page="donate"`): `#site-header`, `#donate-page`, `#site-footer`
- `contact.html` (`data-page="contact"`): `#site-header`, `#contact-page`, `#site-footer`

## 5. Branch Strategy & Merge Protocol
1. `main` is protected: each member works on `part-<name>` and submits `PROOF_URL` + `PROOF_NOTE`.
2. Before merging to `main`, **Raj (Lead)** runs 3-Critic checks: file-scope diff, zero hardcoded colors/copy, zero AI-slop patterns, zero `404` errors, `$1/$2/Custom` donation human flow, and `375px` mobile + `1280px` desktop verification.

## 6. Test, Validation & Build Commands
```powershell
# Validate Mission Control DAG, regenerate public/plan_data.json, and assemble dist/
py build_plan.py --validate

# Verify Python syntax
py -m py_compile build_plan.py api/index.py

# Preview dist/ locally
py -m http.server 8091 -d dist
```
