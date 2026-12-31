"""Idempotent Mission Control plan generator and DAG validator.

Validates task IDs, dependency references, cycles, and phase ordering, then
writes public/plan_data.json for the Mission Control single-page dashboard.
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
    "project": "BAWSIS — Official Website & Mission Control",
    "subtitle": "Bangladeshi Academic Women's Society in Sweden • 10-Day Parallel Build (Vercel + Supabase + FastAPI/Redis)",
    "totalDays": 10,
    "members": [
        {
            "id": "Raj",
            "name": "Raj",
            "role": "Lead / Core, Critic QA & Launch",
            "branch": "part-raj-core",
            "color": "#0b4f35",
        },
        {
            "id": "A",
            "name": "Member A",
            "role": "Frontend, SVG Brand & Showcase",
            "branch": "part-a-ui",
            "color": "#1d5c8c",
        },
        {
            "id": "B",
            "name": "Member B",
            "role": "Supabase, Footer/QR & Mission Control",
            "branch": "part-b-backend",
            "color": "#8c4a1d",
        },
    ],
    "phases": [
        {"id": 0, "name": "Phase 0: Setup", "days": "D1–D2", "start": 1, "span": 2, "checkpoint": "Checkpoint A: Core & Repo Locked"},
        {"id": 1, "name": "Phase 1: Parallel Build", "days": "D3–D6", "start": 3, "span": 4, "checkpoint": "Checkpoint B: All Feature Branches Pushed"},
        {"id": 2, "name": "Phase 2: Integration", "days": "D7–D8", "start": 7, "span": 2, "checkpoint": "Checkpoint C: Main Integrated & Green"},
        {"id": 3, "name": "Phase 3: Staging & QA", "days": "D9", "start": 9, "span": 1, "checkpoint": "Checkpoint D: Staging Sign-Off"},
        {"id": 4, "name": "Phase 4: Launch", "days": "D10", "start": 10, "span": 1, "checkpoint": "Checkpoint E: Live Launch Complete"},
    ],
    "checkpoints": [
        {
            "id": "A",
            "phase": 0,
            "title": "Checkpoint A — Core & Repo Locked",
            "criteria": [
                "main branch initialized with AGENTS.md, docs/contracts.md, css/variables.css, js/config.js, index.html.",
                "Supabase schema (events, memberships) + RLS provisioned; vercel.json validated.",
                "assets/branding/logo.svg created without modifying read-only *-ref.* or assets/events/ files.",
            ],
        },
        {
            "id": "B",
            "phase": 1,
            "title": "Checkpoint B — All Feature Branches Pushed",
            "criteria": [
                "Every part-* branch touches only its declared owned files.",
                "Zero hardcoded colors, fonts, or copy outside css/variables.css and js/config.js.",
                "All 8 photos and 2 videos render in #activities with zero 404 errors.",
            ],
        },
        {
            "id": "C",
            "phase": 2,
            "title": "Checkpoint C — Main Integrated & Green",
            "criteria": [
                "Lead (Raj) completed Critic diff review and merged all part-* branches into main.",
                "Mission Control build_plan.py --validate exits 0 and /api/health returns 200.",
            ],
        },
        {
            "id": "D",
            "phase": 3,
            "title": "Checkpoint D — Staging Sign-Off",
            "criteria": [
                "375px mobile and 1280px desktop viewports verified with zero horizontal overflow.",
                "Supabase RLS and Upstash Redis (or memory fallback) persistence verified.",
            ],
        },
        {
            "id": "E",
            "phase": 4,
            "title": "Checkpoint E — Live Launch Complete",
            "criteria": [
                "BAWSIS & Mission Control live on Vercel production.",
                "Live QR code scanned on mobile and final entry recorded in docs/decision_log.md.",
            ],
        },
    ],
    "sharedRules": [
        "Never invent endpoints, Supabase tables, env vars, or packages not declared in docs/contracts.md or requirements.txt.",
        "Work strictly in part-<name> branches and touch only files owned by your active task.",
        "Use var(--*) from css/variables.css and window.SITE_CONFIG from js/config.js—zero inline hardcoding.",
        "Never commit .env or SUPABASE_SERVICE_ROLE_KEY; only SUPABASE_ANON_KEY may appear in client JS.",
        "Keep assets/events/anniversary-2026/ and assets/branding/*-ref.* strictly read-only.",
        "If blocked or a contract is ambiguous, stop immediately and ask Raj (Lead).",
    ],
    "metaPrompts": {
        "STARTER_PROMPT": (
            "Read AGENTS.md and docs/contracts.md completely before writing any code.\n"
            "Check out your assigned branch part-<name> from main and work ONLY on your owned files for <TASK_ID>.\n"
            "Run the validation commands in docs/contracts.md and verify 375px & 1280px viewports for UI work.\n"
            "End your report with:\nPROOF_URL: <branch/preview/screenshot link>\nPROOF_NOTE: <1-2 sentence summary of verified checks>"
        ),
        "FIX_PROMPT": (
            "Read AGENTS.md and docs/contracts.md.\n"
            "On branch part-<name>, fix the following failing check or review comment for <TASK_ID>: <ISSUE>.\n"
            "Do not touch files outside your ownership. Re-run all validation commands and end with PROOF_URL: and PROOF_NOTE:."
        ),
        "REVIEW_PROMPT": (
            "Act as Critic Reviewer (Raj) for <TASK_ID> on branch part-<name>.\n"
            "Inspect git diff main...part-<name> against AGENTS.md and docs/contracts.md:\n"
            "1) Only owned files modified\n2) Zero hardcoded colors/copy\n3) Zero invented APIs/env vars\n4) PROOF_URL & PROOF_NOTE verified.\n"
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
        "title": "Initialize Repo, Shared Core Tokens & SITE_CONFIG",
        "crit": True,
        "needs": [],
        "soft": [],
        "ownedFiles": [".env.example", "css/variables.css", "js/config.js", "index.html"],
        "steps": [
            "Initialize Git repo on main and create .env.example from docs/contracts.md.",
            "Create css/variables.css with BAWSIS green/red/gold tokens, spacing, radii, and fonts.",
            "Create js/config.js (window.SITE_CONFIG) with official copy, roadmap, and media paths.",
            "Create index.html with the 6 mount IDs (#site-header, #hero, #about, #future-roadmap, #activities, #site-footer).",
        ],
        "expect": "index.html loads css/variables.css and js/config.js with zero console errors.",
        "proof_hint": "Commit SHA on main + screenshot of loaded SITE_CONFIG in DevTools.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch main, create .env.example, css/variables.css, "
            "js/config.js (window.SITE_CONFIG), and index.html with #site-header, #hero, #about, #future-roadmap, "
            "#activities, and #site-footer. Verify zero console errors and output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P0-B-01",
        "owner": "B",
        "phase": 0,
        "startDay": 1,
        "spanDays": 2,
        "title": "Provision Supabase Schema, RLS & vercel.json",
        "crit": True,
        "needs": ["P0-RAJ-01"],
        "soft": [],
        "ownedFiles": ["docs/supabase_schema.sql", "vercel.json"],
        "steps": [
            "Write idempotent SQL migration for events and memberships tables matching docs/contracts.md.",
            "Enable Row Level Security (public read on published events, insert-only on memberships).",
            "Create vercel.json routing static files and /api/* to api/index.py.",
        ],
        "expect": "Idempotent SQL runs twice cleanly; vercel.json parses as valid JSON.",
        "proof_hint": "Supabase table screenshot + vercel.json commit link.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-infra, write idempotent Supabase SQL for "
            "events and memberships with RLS, and create vercel.json. Never commit service role keys. "
            "Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P0-A-01",
        "owner": "A",
        "phase": 0,
        "startDay": 1,
        "spanDays": 2,
        "title": "Design Clean BAWSIS SVG Logo & Audit Media",
        "crit": False,
        "needs": [],
        "soft": ["P0-RAJ-01"],
        "ownedFiles": ["assets/branding/logo.svg"],
        "steps": [
            "Inspect assets/branding/logo-poster-ref.jpeg (read-only) for motif inspiration.",
            "Create assets/branding/logo.svg in green/red/gold with crisp vector typography and zero watermarks.",
            "Verify all 8 photos and 2 videos in assets/events/anniversary-2026/ match PROJECT_MEMORY.md.",
        ],
        "expect": "logo.svg renders crisply at 32px and 240px; original ref/event files untouched.",
        "proof_hint": "Preview screenshot of logo.svg on light and dark backgrounds.",
        "prompt": (
            "Read AGENTS.md and PROJECT_MEMORY.md. On branch part-a-brand, create assets/branding/logo.svg "
            "inspired by logo-poster-ref.jpeg (green/red/gold, no watermarks). Do NOT modify *-ref.* or "
            "assets/events/ files. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-A-01",
        "owner": "A",
        "phase": 1,
        "startDay": 3,
        "spanDays": 2,
        "title": "Build Responsive Navbar & Hero Section",
        "crit": True,
        "needs": ["P0-RAJ-01", "P0-A-01"],
        "soft": [],
        "ownedFiles": ["css/header-hero.css", "js/header-hero.js"],
        "steps": [
            "Create css/header-hero.css using only var(--*) tokens from css/variables.css.",
            "Create js/header-hero.js rendering logo.svg, nav links, and hero CTA into #site-header and #hero.",
            "Verify mobile layout at 375px and desktop layout at 1280px.",
        ],
        "expect": "Zero horizontal overflow at 375px; zero hardcoded colors or copy.",
        "proof_hint": "375px and 1280px screenshots + branch part-a-hero.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-hero, create css/header-hero.css and "
            "js/header-hero.js only. Render #site-header and #hero from window.SITE_CONFIG and "
            "assets/branding/logo.svg using var(--*) tokens. Verify 375px & 1280px. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-A-02",
        "owner": "A",
        "phase": 1,
        "startDay": 3,
        "spanDays": 2,
        "title": "Build About, Mission & Future Expansion Cards",
        "crit": False,
        "needs": ["P0-RAJ-01"],
        "soft": [],
        "ownedFiles": ["css/about-roadmap.css", "js/about-roadmap.js"],
        "steps": [
            "Create css/about-roadmap.css using var(--*) tokens.",
            "Create js/about-roadmap.js rendering window.SITE_CONFIG.about into #about and roadmap into #future-roadmap.",
        ],
        "expect": "Accessible headings and responsive card grid at 375px and 1280px.",
        "proof_hint": "Screenshot of About & Roadmap sections + branch part-a-about.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-about, create css/about-roadmap.css and "
            "js/about-roadmap.js only. Populate #about and #future-roadmap from window.SITE_CONFIG. "
            "Verify 375px & 1280px. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-A-03",
        "owner": "A",
        "phase": 1,
        "startDay": 5,
        "spanDays": 2,
        "title": "Build 1st Anniversary 2026 Photo & Video Showcase",
        "crit": True,
        "needs": ["P0-RAJ-01", "P0-A-01"],
        "soft": [],
        "ownedFiles": ["css/activities.css", "js/activities.js"],
        "steps": [
            "Create css/activities.css for responsive photo grid, lightbox modal, and video cards.",
            "Create js/activities.js rendering window.SITE_CONFIG.activities into #activities.",
            "Verify Escape key closes lightbox and all 8 photos + 2 videos load with HTTP 200.",
        ],
        "expect": "All 8 photos and 2 videos play/open cleanly with zero 404 console errors.",
        "proof_hint": "DevTools Network screenshot showing 0 404s + lightbox screenshot.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-a-activities, create css/activities.css and "
            "js/activities.js only. Render #activities from window.SITE_CONFIG.activities referencing read-only "
            "media in assets/events/anniversary-2026/. Verify 0 404s at 375px & 1280px. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-B-01",
        "owner": "B",
        "phase": 1,
        "startDay": 3,
        "spanDays": 3,
        "title": "Build Supabase Client & Membership/Event Sync",
        "crit": True,
        "needs": ["P0-B-01"],
        "soft": [],
        "ownedFiles": ["js/supabase-client.js"],
        "steps": [
            "Create js/supabase-client.js reading window.SITE_CONFIG.supabaseUrl and public SUPABASE_ANON_KEY.",
            "Implement graceful fallback to window.SITE_CONFIG.activities when offline or unconfigured.",
            "Add membership interest form handler posting to memberships table.",
        ],
        "expect": "Works both with live Supabase credentials and in offline static mode without errors.",
        "proof_hint": "Console log / network trace of events fetch and memberships insert.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-supabase, create js/supabase-client.js only. "
            "Use SUPABASE_ANON_KEY only (never service role key) with clean fallback to window.SITE_CONFIG when "
            "offline. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P1-B-02",
        "owner": "B",
        "phase": 1,
        "startDay": 5,
        "spanDays": 2,
        "title": "Build Contact Footer & Downloadable QR Code Card",
        "crit": False,
        "needs": ["P0-RAJ-01"],
        "soft": [],
        "ownedFiles": ["css/footer-qr.css", "js/footer-qr.js"],
        "steps": [
            "Create css/footer-qr.css using var(--*) tokens.",
            "Create js/footer-qr.js rendering window.SITE_CONFIG.contact and a live QR code with Download PNG.",
        ],
        "expect": "QR code encodes active URL and downloads cleanly as PNG.",
        "proof_hint": "Downloaded QR PNG + 375px footer screenshot.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. On branch part-b-footer, create css/footer-qr.css and "
            "js/footer-qr.js only. Render #site-footer from window.SITE_CONFIG.contact and a downloadable QR code "
            "for the live URL. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P2-RAJ-01",
        "owner": "Raj",
        "phase": 2,
        "startDay": 7,
        "spanDays": 2,
        "title": "Critic Audit & Merge All part-* Branches to main",
        "crit": True,
        "needs": ["P1-A-01", "P1-A-02", "P1-A-03", "P1-B-01", "P1-B-02"],
        "soft": [],
        "ownedFiles": ["index.html"],
        "steps": [
            "Inspect git diff of each part-* branch for file-scope violations or hardcoded tokens/copy.",
            "Merge approved branches into main and wire <link>/<script> tags in index.html.",
        ],
        "expect": "main renders the complete BAWSIS site with zero console errors.",
        "proof_hint": "Merge commit SHAs + full-page screenshot on main.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Review all part-* branches for file-scope and zero-hardcoding "
            "compliance, merge into main, and verify full BAWSIS page at 375px and 1280px. "
            "Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P2-B-02",
        "owner": "B",
        "phase": 2,
        "startDay": 7,
        "spanDays": 2,
        "title": "Wire Mission Control Backend & Generator",
        "crit": False,
        "needs": ["P0-B-01"],
        "soft": ["P2-RAJ-01"],
        "ownedFiles": ["build_plan.py", "api/index.py", "requirements.txt", "public/index.html"],
        "steps": [
            "Implement build_plan.py with DAG validation generating public/plan_data.json.",
            "Implement api/index.py (FastAPI + Upstash Redis REST + in-memory fallback) for /api/health, /api/state, /api/action.",
        ],
        "expect": "python build_plan.py --validate exits 0; /api/health returns 200.",
        "proof_hint": "Terminal output of build_plan.py --validate and GET /api/state.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Implement build_plan.py, api/index.py, requirements.txt, and "
            "public/index.html matching all contracts. Ensure Redis falls back to in-memory store when env vars "
            "are absent. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P3-A-01",
        "owner": "A",
        "phase": 3,
        "startDay": 9,
        "spanDays": 1,
        "title": "Responsive QA, Media 404 Audit & Client Revisions",
        "crit": True,
        "needs": ["P2-RAJ-01"],
        "soft": [],
        "ownedFiles": ["css/header-hero.css", "css/about-roadmap.css", "css/activities.css"],
        "steps": [
            "Test 375px mobile and 1280px desktop viewports across all 6 sections.",
            "Verify all 8 photos and 2 videos load with zero 404s and apply up to 2 client revision rounds.",
        ],
        "expect": "Zero layout overflow, zero broken media, client copy confirmed.",
        "proof_hint": "Mobile + desktop screenshots + DevTools console clean capture.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Audit main at 375px and 1280px, confirm zero 404s on "
            "assets/events/anniversary-2026/, and apply approved client copy updates via js/config.js. "
            "Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P3-B-01",
        "owner": "B",
        "phase": 3,
        "startDay": 9,
        "spanDays": 1,
        "title": "Staging Env, Supabase RLS & Mission Control E2E Check",
        "crit": False,
        "needs": ["P2-RAJ-01", "P2-B-02"],
        "soft": [],
        "ownedFiles": ["vercel.json", "api/index.py"],
        "steps": [
            "Verify Vercel preview env vars (SUPABASE_URL, SUPABASE_ANON_KEY, UPSTASH_REDIS_*).",
            "Test Mission Control /api/health, /api/state, and /api/action persistence.",
        ],
        "expect": "All endpoints return 200; state persists across reloads.",
        "proof_hint": "curl / browser network log of /api/action -> /api/state.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Verify Vercel preview env vars, Supabase RLS, and "
            "Mission Control /api/health + /api/state + /api/action roundtrip. Output PROOF_URL and PROOF_NOTE."
        ),
    },
    {
        "id": "P4-RAJ-01",
        "owner": "Raj",
        "phase": 4,
        "startDay": 10,
        "spanDays": 1,
        "title": "Production Vercel Deploy, Live QR Verification & Handover",
        "crit": True,
        "needs": ["P3-A-01", "P3-B-01"],
        "soft": [],
        "ownedFiles": ["js/config.js", "docs/decision_log.md"],
        "steps": [
            "Deploy main to Vercel production and set siteUrl in js/config.js.",
            "Scan live QR code on mobile to confirm it resolves to the production URL.",
            "Log final launch entry in docs/decision_log.md.",
        ],
        "expect": "Live production URLs (BAWSIS + Mission Control) return 200 with zero errors.",
        "proof_hint": "Production URL + mobile QR scan screenshot.",
        "prompt": (
            "Read AGENTS.md and docs/contracts.md. Deploy main to Vercel production, verify live BAWSIS URL "
            "and QR code download/scan, and update docs/decision_log.md. Output PROOF_URL and PROOF_NOTE."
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
        # Also write plan_data.json idempotently so Vercel buildCommand produces it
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

    for rel_file in ("index.html",):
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
