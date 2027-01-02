"""Idempotent Mission Control v2 plan generator and DAG validator.

Validates task IDs, dependency references, cycles, and phase ordering, then
writes public/plan_data.json for the Mission Control single-page dashboard
and assembles dist/ for Vercel static hosting.
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = ROOT_DIR / "public"
DIST_DIR = ROOT_DIR / "dist"
OUT_FILE = PUBLIC_DIR / "plan_data.json"

PLAN_META: dict[str, Any] = {
    "project": "BAWSIS v2 — Official 5-Page Website & Mission Control",
    "subtitle": "Bangladeshi Academic Women Support and Innovation Society (Org. nr. 802558-3322) • 3-Critic Nordic Editorial Build",
    "totalDays": 10,
    "members": [
        {
            "id": "Raj",
            "name": "Raj",
            "role": "Lead / Core Tokens, 3-Critic QA & Launch",
            "branch": "part-raj-core",
            "color": "#006a4e",
        },
        {
            "id": "A",
            "name": "Member A",
            "role": "Editorial Frontend, Brand & Cultural Archive",
            "branch": "part-a-editorial",
            "color": "#9e0c24",
        },
        {
            "id": "B",
            "name": "Member B",
            "role": "Donate Flow, Contact/QR, Supabase & Mission Control",
            "branch": "part-b-donate-qr",
            "color": "#8c6825",
        },
    ],
    "phases": [
        {"id": 0, "name": "Phase 0: Foundation & Brand", "days": "D1–D2", "start": 1, "span": 2, "checkpoint": "Checkpoint A: Contracts, Tokens & Unity Emblem Locked"},
        {"id": 1, "name": "Phase 1: 5-Page Parallel Build", "days": "D3–D6", "start": 3, "span": 4, "checkpoint": "Checkpoint B: All 5 Pages Built & Pushed"},
        {"id": 2, "name": "Phase 2: 3-Critic Audit & Merge", "days": "D7–D8", "start": 7, "span": 2, "checkpoint": "Checkpoint C: Main Integrated & Anti-Slop Verified"},
        {"id": 3, "name": "Phase 3: Human-Flow QA", "days": "D9", "start": 9, "span": 1, "checkpoint": "Checkpoint D: Mobile, Donate & Committee Sign-Off"},
        {"id": 4, "name": "Phase 4: Live Launch", "days": "D10", "start": 10, "span": 1, "checkpoint": "Checkpoint E: Production Live & QR Verified"},
    ],
    "checkpoints": [
        {
            "id": "A",
            "phase": 0,
            "title": "Checkpoint A — Contracts, Tokens & Unity Emblem Locked",
            "criteria": [
                "docs/contracts.md reflects Skatteverket Org. nr. 802558-3322, Founder Jakia Parvin, and 3-Critic formula.",
                "css/variables.css defines warm ivory canvas + Bangladesh bottle green (#006a4e) & crimson (#c8102e) + editorial fonts.",
                "assets/branding/logo-emblem.jpg verified crisp; read-only originals in assets/events/ and assets/extra/ untouched.",
            ],
        },
        {
            "id": "B",
            "phase": 1,
            "title": "Checkpoint B — All 5 Pages Built & Pushed",
            "criteria": [
                "Every part-* branch touches only its declared owned files with zero hardcoded colors or copy.",
                "All 6 curated photos in updates pics/ + 2 videos render with zero 404 errors and balanced magazine framing.",
                "donate.html supports $1/$2/5/10/25/50 & custom amounts across USD/EUR/SEK/BDT with zero redirect loops.",
            ],
        },
        {
            "id": "C",
            "phase": 2,
            "title": "Checkpoint C — Main Integrated & Anti-Slop Verified",
            "criteria": [
                "Lead (Raj) completed 3-Critic review (Cultural Heritage, Swedish Institutional Trust, Anti-AI-Slop UX).",
                "py build_plan.py --validate exits 0, dist/ contains all 5 HTML pages + SEO files, and /api/health returns 200.",
            ],
        },
        {
            "id": "D",
            "phase": 3,
            "title": "Checkpoint D — Mobile, Donate & Committee Sign-Off",
            "criteria": [
                "375px mobile and 1280px desktop verified across all 5 pages with zero horizontal overflow or console errors.",
                "Committee email, Swish/IBAN/Stripe details, and Founder Jakia Parvin portrait placement signed off.",
            ],
        },
        {
            "id": "E",
            "phase": 4,
            "title": "Checkpoint E — Production Live & QR Verified",
            "criteria": [
                "BAWSIS v2 & Mission Control deployed to Vercel production (vercel --prod).",
                "Canonical homepage QR code scanned on mobile and final entry recorded in docs/decision_log.md.",
            ],
        },
    ],
    "sharedRules": [
        "3-Critic Design Formula: Kvinna till Kvinna Spine (55%) + Malala Fund Editorial & 2-Click Giving (35%) + KAF Sweden Governance (10%).",
        "Zero AI Slop: Ban synthetic gradients, pill-badge eyebrows above headings, 3-column stat/icon filler cards, and redirect-loop donate forms.",
        "Use var(--*) from css/variables.css and window.SITE_CONFIG from js/config.js—zero inline hardcoding.",
        "Work strictly in part-<name> branches and touch only files owned by your active task.",
        "Keep assets/events/anniversary-2026/photos/, assets/branding/*-ref.*, and assets/extra/ strictly read-only.",
        "Never commit .env or SUPABASE_SERVICE_ROLE_KEY; only SUPABASE_ANON_KEY may appear in client JS.",
    ],
    "metaPrompts": {
        "STARTER_PROMPT": (
            "Read AGENTS.md, docs/contracts.md, and PROJECT_MEMORY.md completely before writing any code.\n"
            "Obey the 3-Critic Formula (Kvinna till Kvinna 55% + Malala Fund 35% + KAF Sweden 10%) and 6 Anti-AI-Slop rules.\n"
            "Check out your assigned branch part-<name> from main and edit ONLY your owned files for <TASK_ID>.\n"
            "Verify 375px mobile and 1280px desktop viewports and run `py build_plan.py --validate`.\n"
            "End your report with:\nPROOF_URL: <branch/preview/screenshot link>\nPROOF_NOTE: <1-2 sentence verified summary>"
        ),
        "FIX_PROMPT": (
            "Read AGENTS.md and docs/contracts.md.\n"
            "On branch part-<name>, fix the following failing check or 3-Critic review item for <TASK_ID>: <ISSUE>.\n"
            "Do not touch files outside your ownership or weaken checks. Re-run validation and output PROOF_URL: and PROOF_NOTE:."
        ),
        "REVIEW_PROMPT": (
            "Act as 3-Critic Reviewer (Raj) for <TASK_ID> on branch part-<name>.\n"
            "Audit git diff main...part-<name> against AGENTS.md and docs/contracts.md:\n"
            "1) Only owned files modified\n2) Zero hardcoded colors/copy\n3) Zero AI-slop patterns (pill badges, filler stat cards, synthetic gradients)\n"
            "4) Authentic Bangladesh green/red + Swedish Ideell förening trust\n5) PROOF_URL & PROOF_NOTE verified.\n"
            "Approve for merge or return a FIX_PROMPT."
        ),
        "PROOF_PROMPT": (
            "Summarize completed work for <TASK_ID> strictly from observed tool output and file diffs.\n"
            "Output exact PROOF_URL: and PROOF_NOTE: lines ready to paste into Mission Control."
        ),
    },
}

TASKS: list[dict[str, Any]] = [
    {
        "id": "P0-RAJ-01",
        "owner": "Raj",
        "phase": 0,
        "startDay": 1,
        "spanDays": 2,
        "title": "Lock Nordic-Bangladesh Design Tokens & Master SITE_CONFIG",
        "crit": True,
        "needs": [],
        "soft": [],
        "ownedFiles": [".env.example", "css/variables.css", "js/config.js", "docs/contracts.md"],
        "steps": [
            "Lock css/variables.css with warm ivory canvas (#f7f4ed), Bangladesh bottle green (#006a4e), flag crimson (#c8102e), antique brass (#b48a3c), and Newsreader / Plus Jakarta Sans / IBM Plex Mono.",
            "Lock js/config.js (window.SITE_CONFIG) with Skatteverket Org. nr. 802558-3322, Stadgar aims/principles, Founder Jakia Parvin, live Facebook URL, 6 curated photos (updates%20pics/), 2 videos, and $1/$2/Custom donate config.",
            "Verify zero hardcoded secrets and confirm contracts match all 5 pages.",
        ],
        "expect": "All 5 pages load css/variables.css and window.SITE_CONFIG cleanly with zero console errors.",
        "proof_hint": "Commit SHA on main + DevTools verification of window.SITE_CONFIG.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-raj-core, verify and lock css/variables.css "
            "(Nordic Academic Editorial + Bangladesh bottle green & crimson tokens) and js/config.js (window.SITE_CONFIG "
            "with verified Skatteverket Org. nr. 802558-3322, Founder Jakia Parvin, live Facebook URL, 6 curated photos in "
            "updates%20pics/, 2 videos, Cultural Showcase & Employment Support roadmap, and $1/$2/Custom donate presets). "
            "Run `py build_plan.py --validate` and end with PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P0-A-01",
        "owner": "A",
        "phase": 0,
        "startDay": 1,
        "spanDays": 2,
        "title": "Finalize Human-Hands Unity Emblem & Curated Media Audit",
        "crit": True,
        "needs": [],
        "soft": [],
        "ownedFiles": ["assets/branding/logo-emblem.jpg"],
        "steps": [
            "Verify assets/branding/logo-emblem.jpg (6 diverse South Asian women's hands with bangles clasped over crimson sun, waving Bangladesh flags, BAWSIS, and accurately spelled ribbon).",
            "Audit all 6 curated photos in assets/events/anniversary-2026/updates pics/, 2 videos in videos/, and Founder Jakia Parvin portrait in assets/extra/ without modifying read-only originals.",
            "Confirm crisp readability at 44px navbar size and 160px institutional seal size.",
        ],
        "expect": "Unity emblem is razor-sharp with zero spelling errors or watermarks; all active media paths verified.",
        "proof_hint": "Side-by-side preview of emblem at 44px and 160px + media audit note.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-brand, verify assets/branding/logo-emblem.jpg "
            "(human-hands unity emblem) at both small navbar and large seal sizes, and audit all 6 active photos in "
            "assets/events/anniversary-2026/updates pics/, 2 videos, and Jakia Parvin's portrait in assets/extra/. "
            "Never modify read-only originals. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P0-B-01",
        "owner": "B",
        "phase": 0,
        "startDay": 1,
        "spanDays": 2,
        "title": "Provision Supabase Schema (Free Membership/Events) & Vercel Config",
        "crit": False,
        "needs": [],
        "soft": [],
        "ownedFiles": ["docs/supabase_schema.sql", "vercel.json"],
        "steps": [
            "Verify idempotent docs/supabase_schema.sql for events and memberships tables with public-read RLS and free-membership schema.",
            "Verify vercel.json routes /api/* to api/index.py and serves static dist/ output.",
        ],
        "expect": "SQL migration is idempotent and vercel.json passes validation cleanly.",
        "proof_hint": "Branch commit link + SQL/JSON validation output.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-infra, verify docs/supabase_schema.sql "
            "(idempotent events & memberships tables + RLS) and vercel.json (dist/ + /api/index.py rewrite). "
            "Never commit secrets. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-A-01",
        "owner": "A",
        "phase": 1,
        "startDay": 3,
        "spanDays": 2,
        "title": "Build Home Page, Editorial Masthead & Founder Spotlight",
        "crit": True,
        "needs": ["P0-RAJ-01", "P0-A-01"],
        "soft": [],
        "ownedFiles": ["index.html", "css/header-hero.css", "js/header-hero.js"],
        "steps": [
            "Build sticky editorial masthead (#site-header) with green/crimson heritage hairline, crisp emblem, active-page underline, and mobile drawer.",
            "Build asymmetric Hero (#hero) featuring the curated unity group photo, Skatteverket Org. nr. kicker, and dignified CTAs (zero AI-slop stat boxes).",
            "Build Manifesto Band (#home-manifesto), Founder Jakia Parvin Spotlight (#home-founder using her portrait from assets/extra/), 3 hairline Academic Pillars (#home-pillars), and Archive Spotlight (#home-spotlight).",
        ],
        "expect": "index.html embodies Kvinna till Kvinna + Malala Fund editorial craft with zero overflow at 375px and 1280px.",
        "proof_hint": "Desktop (1280px) & mobile (375px) screenshots of index.html.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-home, implement index.html, css/header-hero.css, "
            "and js/header-hero.js following the 3-Critic Formula (Kvinna till Kvinna 55% + Malala Fund 35% + KAF 10%). "
            "Feature Founder Jakia Parvin's portrait from assets/extra/ prominently in #home-founder, use var(--*) tokens "
            "and window.SITE_CONFIG exclusively, and ban all AI-slop patterns (no pill eyebrows, no 3-column stat boxes). "
            "Verify 375px & 1280px. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-A-02",
        "owner": "A",
        "phase": 1,
        "startDay": 4,
        "spanDays": 2,
        "title": "Build About, Official Charter (Stadgar) & Roadmap Ledger",
        "crit": False,
        "needs": ["P0-RAJ-01", "P0-A-01"],
        "soft": [],
        "ownedFiles": ["about.html", "css/about-roadmap.css", "js/about-roadmap.js"],
        "steps": [
            "Build About page banner, Official Purpose spread, and Skatteverket Institutional Seal box (Org. nr. 802558-3322, Ideell förening, Sollentuna, Stockholm).",
            "Build Founder Jakia Parvin editorial spread, 2-column numbered Chartered Aims (all 10 Stadgar aims), 5 Guiding Principles, and Free Membership callout.",
            "Build Looking Ahead Editorial Ledger (#future-roadmap) featuring Cultural Showcase & Employment Support (no generic 2x2 rounded cards).",
        ],
        "expect": "about.html communicates unmistakable Swedish academic & legal credibility with zero hardcoded copy.",
        "proof_hint": "Desktop & mobile screenshots of about.html.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-about, build about.html, css/about-roadmap.css, "
            "and js/about-roadmap.js rendering official Skatteverket governance, Founder Jakia Parvin spotlight, "
            "all 10 Stadgar aims, 5 principles, free membership, and the horizontal Editorial Ledger roadmap "
            "(including Cultural Showcase & Employment Support). Use var(--*) and window.SITE_CONFIG only. "
            "Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-A-03",
        "owner": "A",
        "phase": 1,
        "startDay": 5,
        "spanDays": 2,
        "title": "Build Activities Archive, Magazine Photo Essay & Cultural Preview",
        "crit": True,
        "needs": ["P0-RAJ-01", "P0-A-01"],
        "soft": [],
        "ownedFiles": ["activities.html", "css/activities.css", "js/activities.js"],
        "steps": [
            "Build scalable Archive page with category filters (All, Community Milestones, Cultural Showcase, Career & Upcoming).",
            "Render Entry #01 with ONLY the 6 curated photos in updates%20pics/ in an equal-height asymmetric magazine grid + keyboard-accessible Lightbox (Esc, Left, Right).",
            "Render the 2 existing videos with preload='none' and updated posters, plus the Cultural Showcase & Employment Support open-call notice.",
        ],
        "expect": "All 6 curated photos and 2 videos load with zero 404s, equal-height row 1, and working lightbox.",
        "proof_hint": "Screenshots of magazine grid, open lightbox, and working category filters.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-activities, build activities.html, css/activities.css, "
            "and js/activities.js rendering scalable archive entries from window.SITE_CONFIG.activities, category filters, "
            "the 6 curated photos in updates%20pics/ with equal-height magazine layout + keyboard lightbox, 2 videos "
            "(preload='none'), and Cultural Showcase / Employment Support preview. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-B-01",
        "owner": "B",
        "phase": 1,
        "startDay": 3,
        "spanDays": 2,
        "title": "Build Frictionless $1/$2/Custom Support & Donate Page",
        "crit": True,
        "needs": ["P0-RAJ-01"],
        "soft": [],
        "ownedFiles": ["donate.html", "css/donate.css", "js/donate.js"],
        "steps": [
            "Build USD/EUR/SEK/BDT currency switcher and small-donor preset buttons ($1, $2, $5, $10, $25, $50) plus an always-visible custom amount input.",
            "Build inline payment method selector (Card/PayPal, Swish Sweden, Bank/IBAN Wire) with live dynamic transfer reference and zero redirect loops to contact.html.",
            "Wire copy-to-clipboard buttons for IBAN/SWIFT/Swish/Reference and configurable Stripe/PayPal checkout links in js/config.js.",
        ],
        "expect": "A real human can enter $1, $2, or any custom amount and complete/copy their transfer in 2 clicks on-page.",
        "proof_hint": "Screenshot of $2 custom flow + live generated transfer reference.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-donate, build donate.html, css/donate.css, "
            "and js/donate.js supporting effortless micro-donations ($1, $2, $5, $10, $25, $50) and always-visible custom "
            "amounts in USD/EUR/SEK/BDT, inline payment method toggle (Card/PayPal, Swish, Bank/IBAN), live copyable "
            "transfer references, and zero redirect loops to contact.html. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-B-02",
        "owner": "B",
        "phase": 1,
        "startDay": 4,
        "spanDays": 2,
        "title": "Build Contact Page, Editorial Footer, Canonical QR Studio & Supabase Client",
        "crit": True,
        "needs": ["P0-RAJ-01", "P0-B-01"],
        "soft": [],
        "ownedFiles": ["contact.html", "css/footer-qr.css", "js/footer-qr.js", "js/supabase-client.js"],
        "steps": [
            "Build Contact page (#contact-page) with official channels ledger (live Facebook link, Org. nr. 802558-3322, Sollentuna Stockholm, committee email placeholder) and membership/partnership guidance.",
            "Ensure QR generator encodes the canonical site root URL (not /contact.html) with crisp PNG download and Copy Link button.",
            "Build shared editorial #site-footer across all 5 pages and verify js/supabase-client.js graceful fallback when keys are absent.",
        ],
        "expect": "QR canvas renders canonical homepage URL, downloads PNG cleanly, and footer works across all 5 pages.",
        "proof_hint": "Screenshot of Contact page QR Studio + downloaded PNG verification.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-contact-qr, build contact.html, css/footer-qr.css, "
            "js/footer-qr.js, and verify js/supabase-client.js. Render official channels (including BAWSIS Facebook), "
            "canonical homepage QR code with PNG download & Copy Link, and shared #site-footer using var(--*) and "
            "window.SITE_CONFIG only. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P2-RAJ-01",
        "owner": "Raj",
        "phase": 2,
        "startDay": 7,
        "spanDays": 2,
        "title": "3-Critic Diff Audit, Branch Merges & SEO Files",
        "crit": True,
        "needs": ["P1-A-01", "P1-A-02", "P1-A-03", "P1-B-01", "P1-B-02"],
        "soft": [],
        "ownedFiles": ["robots.txt", "sitemap.xml", "build_plan.py"],
        "steps": [
            "Run 3-Critic diff review (Cultural Heritage, Swedish Institutional Trust, Anti-AI-Slop UX) on every part-* branch.",
            "Merge approved branches into main and verify robots.txt + sitemap.xml list all 5 pages.",
            "Run `py build_plan.py --validate` and confirm dist/ contains all 5 HTML pages, SEO files, assets, and Mission Control.",
        ],
        "expect": "main is green, zero file-scope or anti-slop violations, and dist/ assembles cleanly.",
        "proof_hint": "Merge commit SHAs + `py build_plan.py --validate` output.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. As Lead (Raj), perform 3-Critic review of all Phase 1 branches, "
            "merge approved PRs to main, verify robots.txt and sitemap.xml, and run `py build_plan.py --validate`. "
            "Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P2-B-01",
        "owner": "B",
        "phase": 2,
        "startDay": 7,
        "spanDays": 2,
        "title": "Verify Mission Control FastAPI + Upstash Redis / Memory Fallback",
        "crit": False,
        "needs": ["P0-B-01"],
        "soft": ["P1-B-02"],
        "ownedFiles": ["api/index.py", "requirements.txt", "public/index.html"],
        "steps": [
            "Verify api/index.py (/api/health, /api/state, /api/action) works with Upstash Redis and falls back cleanly to in-memory store.",
            "Confirm public/index.html renders all 13 v2 tasks from public/plan_data.json with working DAG, Gantt, and Prompt Drawer.",
        ],
        "expect": "`py -m py_compile build_plan.py api/index.py` exits 0 and /api/health returns 200.",
        "proof_hint": "py_compile output + /api/health 200 response.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-mc, verify api/index.py, requirements.txt, "
            "and public/index.html sync cleanly with the updated 13-task public/plan_data.json. Run py_compile "
            "and test /api/health. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P3-A-01",
        "owner": "A",
        "phase": 3,
        "startDay": 9,
        "spanDays": 1,
        "title": "Human-Flow Browser QA (375px Mobile & 1280px Desktop)",
        "crit": True,
        "needs": ["P2-RAJ-01"],
        "soft": [],
        "ownedFiles": ["css/header-hero.css", "css/activities.css", "css/donate.css"],
        "steps": [
            "Test every single page like a real human at 375px mobile and 1280px desktop: navigation, mobile menu, Founder Spotlight, photo lightbox, category filters, and $1/$2/Custom donate flow.",
            "Verify zero console errors, zero 404s, zero horizontal overflow, and crisp emblem/portrait framing.",
        ],
        "expect": "All 5 pages pass human-flow QA on desktop and mobile with zero regressions.",
        "proof_hint": "QA checklist + desktop & mobile screenshots across all 5 pages.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Serve dist/ locally (`py -m http.server 8091 -d dist`) and test "
            "all 5 pages like a real human at 375px and 1280px (including $1/$2/Custom donation flow, lightbox, and QR). "
            "Fix any visual bugs in owned CSS only. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P3-B-01",
        "owner": "B",
        "phase": 3,
        "startDay": 9,
        "spanDays": 1,
        "title": "Committee Real Email, Swish/IBAN/Stripe & Staging Verification",
        "crit": True,
        "needs": ["P2-RAJ-01", "P2-B-01"],
        "soft": [],
        "ownedFiles": ["js/config.js", "vercel.json"],
        "steps": [
            "Plug in confirmed BAWSIS committee email, official IBAN/SWIFT, Swish number, and Stripe/PayPal payment link into js/config.js once provided by Jakia Parvin.",
            "Verify Vercel preview deployment serves all 5 pages, /mission-control, and /api/health with zero errors.",
        ],
        "expect": "All committee placeholders replaced with verified live credentials; preview deployment green.",
        "proof_hint": "Vercel preview URL + /api/health 200 screenshot.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Update js/config.js with committee-confirmed email, IBAN/SWIFT, "
            "Swish, and Stripe/PayPal checkout URL (never commit private keys), and verify Vercel preview deployment "
            "across all 5 pages and /api/health. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P4-RAJ-01",
        "owner": "Raj",
        "phase": 4,
        "startDay": 10,
        "spanDays": 1,
        "title": "Production Vercel Deploy, Live QR Scan & Launch Handover",
        "crit": True,
        "needs": ["P3-A-01", "P3-B-01"],
        "soft": [],
        "ownedFiles": ["js/config.js", "docs/decision_log.md"],
        "steps": [
            "Set production siteUrl in js/config.js, rebuild dist/, and deploy to Vercel production (`vercel --prod`).",
            "Scan the live canonical QR code on a real mobile phone to verify it opens the BAWSIS homepage cleanly.",
            "Record final v2 launch deployment ID and verification summary in docs/decision_log.md.",
        ],
        "expect": "Live production BAWSIS v2 (all 5 pages) & Mission Control return 200 with zero errors.",
        "proof_hint": "Production URL + mobile QR scan proof + decision_log.md entry.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Deploy main to Vercel production (`vercel --prod`), verify all "
            "5 live BAWSIS pages, live QR code scan, and /api/health, and log launch in docs/decision_log.md. "
            "Output PROOF_URL and PROOF_NOTE."
        ),
    },
]


def validate_plan(tasks: list[dict[str, Any]]) -> list[str]:
    """Return a list of validation errors; empty list means the DAG is valid."""
    errors: list[str] = []
    by_id: dict[str, dict[str, Any]] = {}

    for t in tasks:
        tid = t["id"]
        if tid in by_id:
            errors.append(f"Duplicate task ID: {tid}")
        by_id[tid] = t

    adj: dict[str, list[str]] = defaultdict(list)
    indegree: dict[str, int] = {tid: 0 for tid in by_id}

    for t in tasks:
        tid = t["id"]
        t_phase = t["phase"]
        for dep_kind in ("needs", "soft"):
            for dep in t.get(dep_kind, []):
                if dep not in by_id:
                    errors.append(f"{tid}: unknown {dep_kind} dependency '{dep}'")
                    continue
                if dep == tid:
                    errors.append(f"{tid}: self-dependency in {dep_kind}")
                    continue
                dep_phase = by_id[dep]["phase"]
                if dep_phase > t_phase:
                    errors.append(
                        f"{tid} (phase {t_phase}) has backward {dep_kind} link to {dep} (phase {dep_phase})"
                    )
                adj[dep].append(tid)
                indegree[tid] += 1

    # Kahn's algorithm for cycle detection
    q = deque([tid for tid, deg in indegree.items() if deg == 0])
    visited = 0
    while q:
        curr = q.popleft()
        visited += 1
        for nxt in adj[curr]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)

    if visited != len(by_id):
        stuck = [tid for tid, deg in indegree.items() if deg > 0]
        errors.append(f"Cycle detected involving tasks: {', '.join(stuck)}")

    return errors


def build_plan(validate_only: bool = False) -> int:
    errors = validate_plan(TASKS)
    if errors:
        print("PLAN VALIDATION FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"DAG validation passed: {len(TASKS)} tasks, 0 cycles, 0 invalid/backward links.")
    if validate_only:
        pass

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    payload = {
        "meta": PLAN_META,
        "tasks": TASKS,
    }
    OUT_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_FILE.relative_to(ROOT_DIR)} ({len(TASKS)} tasks).")

    # Assemble static output directory (dist/) so Vercel serves BAWSIS + Mission Control
    # while compiling api/index.py as a Python Serverless Function.
    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    for rel_file in ("index.html", "about.html", "activities.html", "donate.html", "contact.html", "robots.txt", "sitemap.xml"):
        src = ROOT_DIR / rel_file
        if src.exists():
            shutil.copy2(src, DIST_DIR / rel_file)

    for rel_dir in ("css", "js", "assets"):
        src_dir = ROOT_DIR / rel_dir
        if src_dir.exists():
            shutil.copytree(src_dir, DIST_DIR / rel_dir)

    shutil.copy2(OUT_FILE, DIST_DIR / "plan_data.json")
    mc_src = PUBLIC_DIR / "index.html"
    if mc_src.exists():
        for mount in ("mission-control", "team"):
            mount_dir = DIST_DIR / mount
            mount_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(mc_src, mount_dir / "index.html")
    print(f"Assembled {DIST_DIR.relative_to(ROOT_DIR)}/ for Vercel static hosting.")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Validate & build Mission Control plan_data.json")
    parser.add_argument("--validate", action="store_true", help="Run validation and regenerate plan_data.json")
    args = parser.parse_args()
    raise SystemExit(build_plan(validate_only=args.validate))
