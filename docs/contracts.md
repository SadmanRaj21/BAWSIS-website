# Contracts — Single Source of Truth

## 1. Project & Team Overview
- **Product:** Bangladeshi Academic Women's Society in Sweden (**BAWSIS**) official website + **Team Mission Control** tracker.
- **Stack:**
  - **BAWSIS Site:** Static HTML/CSS/ES6 JS (`css/variables.css`, `js/config.js`, modular section CSS/JS) + **Supabase** (Postgres, Auth, Storage) for dynamic member/event expansion, hosted on **Vercel**.
  - **Mission Control Tracker:** Python generator (`build_plan.py`) -> `public/index.html` + `public/plan_data.json`, backed by **FastAPI** (`api/index.py`) + **Upstash Redis** REST API (with in-memory fallback), deployed via `vercel.json`.
- **Team (3 Members):**
  - **Raj (Lead):** Architecture, shared core, Supabase schema, Critic QA, branch merges, final Vercel deploy.
  - **A (Frontend & Brand):** SVG logo, Hero/Navbar, About & Future Expansion UI, 1st Anniversary 2026 photo/video showcase.
  - **B (Backend, Integrations & Deploy):** Supabase client/auth & API integration, Footer + dynamic QR code, Mission Control backend/frontend wiring, Vercel config.

## 2. Folder Structure
```text
d:\Project\WEB\
├── AGENTS.md                  # 10 strict AI agent rules
├── PROJECT_MEMORY.md          # Client requirements & asset inventory
├── vercel.json                # Vercel routing (static + /api/* -> FastAPI)
├── requirements.txt           # Python deps (fastapi, httpx, pydantic)
├── build_plan.py              # Generates public/plan_data.json & validates DAG
├── api/
│   └── index.py               # FastAPI app (/api/health, /api/state, /api/action)
├── public/                    # Mission Control static dashboard output
│   ├── index.html
│   └── plan_data.json
├── docs/
│   ├── contracts.md           # This file (single source of truth)
│   └── decision_log.md        # Architecture & scope decisions
├── assets/
│   ├── branding/              # logo.svg (new) + *-ref.* (read-only)
│   └── events/anniversary-2026/ # Read-only photos & videos
├── css/                       # BAWSIS modular stylesheets (variables.css + per-section)
├── js/                        # BAWSIS modular scripts (config.js + per-section)
└── index.html                 # BAWSIS main entry page
```

## 3. Naming Conventions
- **Files & Folders:** `kebab-case` for CSS/JS/HTML/assets (`header-hero.css`, `logo-poster-ref.jpeg`); `snake_case` for Python (`build_plan.py`, `plan_data.json`).
- **CSS Tokens:** `--color-*`, `--space-*`, `--radius-*`, `--font-*` defined exclusively in `css/variables.css`.
- **Task IDs:** `P<phase>-<owner>-<seq>` (e.g., `P0-RAJ-01`, `P1-A-01`, `P1-B-01`).
- **Git Branches:** `part-<name>` (e.g., `part-raj-core`, `part-a-brand-ui`, `part-b-backend-qr`) -> PR/merge to `main` only after Lead (**Raj**) Critic review.

## 4. API & Data Contracts

### 4.1 Mission Control API (`api/index.py`)
- `GET /api/health` -> `200 {"status": "ok", "storage": "redis" | "memory"}`
- `GET /api/state` -> `200 {"tasks": { "<task_id>": { "status": "todo"|"in_progress"|"review"|"done", "steps": [bool], "proof_url": str, "proof_note": str, "verified": bool } }, "activity": [ { "ts": str, "actor": str, "action": str, "task_id": str, "detail": str } ] }`
- `POST /api/action` -> Body: `{ "type": "set_status" | "toggle_step" | "submit_proof" | "verify_task" | "reset_demo", "actor": "Raj"|"A"|"B", "task_id": str, "payload": object }` -> `200 {"ok": true, "state": <State>}`

### 4.2 BAWSIS Supabase Contract (Public + Expandable)
- **Env Vars (Vercel / `.env.local`):**
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY` (safe for public read)
  - `SUPABASE_SERVICE_ROLE_KEY` (server-only, never in `js/`)
  - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (server-only for Mission Control)
- **Tables (Phase 1+ expansion):**
  - `events (id uuid pk, title text, event_date date, summary text, media_folder text, published bool)`
  - `memberships (id uuid pk, full_name text, email text, institution text, role text, created_at timestamptz)`

### 4.3 UI Mount Points (`index.html` for BAWSIS)
- `#site-header`, `#hero`, `#about`, `#future-roadmap`, `#activities`, `#site-footer`
- Config object: `window.SITE_CONFIG` in `js/config.js`

## 5. Branch Strategy & Merge Protocol
1. `main` is protected: no direct feature commits once Phase 0 is locked.
2. Each member works on `part-<name>` (optionally in an isolated git worktree).
3. Before merging to `main`, **Raj (Lead)** runs Critic checks: file-scope diff check, zero hardcoded colors/copy, zero `404` media errors, and mobile (`375px`) + desktop (`1280px`) verification.

## 6. Test, Validation & Build Commands
```powershell
# Validate Mission Control DAG & rebuild public/plan_data.json
python build_plan.py --validate

# Run Mission Control locally (FastAPI + static)
uvicorn api.index:app --reload --port 8000

# Verify no forbidden secrets or syntax errors in JS/Python
python -m py_compile build_plan.py api/index.py
```
