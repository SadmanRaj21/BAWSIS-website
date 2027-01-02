"""FastAPI backend for BAWSIS Mission Control.

Provides /api/health, /api/state, and /api/action backed by Upstash Redis REST
with an automatic in-memory fallback for local development and testing.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal

try:
    import httpx
except ImportError:  # pragma: no cover
    httpx = None

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

STATE_KEY = "bawsis:mission_control:state:v2"
PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"

app = FastAPI(title="BAWSIS Mission Control API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory fallback store when Upstash Redis env vars are absent.
_MEMORY_STORE: dict[str, Any] = {"tasks": {}, "activity": []}


def _redis_config() -> tuple[str, str]:
    url = (
        os.getenv("UPSTASH_REDIS_REST_URL", "").strip()
        or os.getenv("KV_REST_API_URL", "").strip()
        or os.getenv("BAWSIS_REDIS_KV_REST_API_URL", "").strip()
    )
    token = (
        os.getenv("UPSTASH_REDIS_REST_TOKEN", "").strip()
        or os.getenv("KV_REST_API_TOKEN", "").strip()
        or os.getenv("BAWSIS_REDIS_KV_REST_API_TOKEN", "").strip()
    )
    if not (url and token):
        for k, v in os.environ.items():
            if k.endswith("_KV_REST_API_URL") and v.strip():
                prefix = k[: -len("_KV_REST_API_URL")]
                tok = os.getenv(f"{prefix}_KV_REST_API_TOKEN", "").strip()
                if tok:
                    url, token = v.strip(), tok
                    break
    return url.rstrip("/"), token


def _use_redis() -> bool:
    url, token = _redis_config()
    return bool(url and token and httpx is not None)


async def _load_state() -> dict[str, Any]:
    url, token = _redis_config()
    if not (url and token and httpx is not None):
        return _MEMORY_STORE

    headers = {"Authorization": f"Bearer {token}"}
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(f"{url}/get/{STATE_KEY}", headers=headers)
            if resp.status_code != 200:
                return _MEMORY_STORE
            data = resp.json()
    except httpx.HTTPError:
        return _MEMORY_STORE

    raw = data.get("result")
    if not raw:
        return {"tasks": {}, "activity": []}
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            parsed.setdefault("tasks", {})
            parsed.setdefault("activity", [])
            return parsed
    except json.JSONDecodeError:
        pass
    return {"tasks": {}, "activity": []}


async def _save_state(state: dict[str, Any]) -> None:
    url, token = _redis_config()
    if not (url and token and httpx is not None):
        _MEMORY_STORE["tasks"] = state.get("tasks", {})
        _MEMORY_STORE["activity"] = state.get("activity", [])
        return

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    payload = json.dumps(state)
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(
                url,
                headers=headers,
                json=["SET", STATE_KEY, payload],
            )
            if resp.status_code >= 400:
                raise HTTPException(status_code=502, detail="Failed to persist state to Redis")
    except httpx.HTTPError:
        _MEMORY_STORE["tasks"] = state.get("tasks", {})
        _MEMORY_STORE["activity"] = state.get("activity", [])


class ActionRequest(BaseModel):
    type: Literal["set_status", "toggle_step", "submit_proof", "verify_task", "reset_demo"]
    actor: Literal["Raj", "A", "B"]
    task_id: str = ""
    payload: dict[str, Any] = Field(default_factory=dict)


def _ensure_task(state: dict[str, Any], task_id: str) -> dict[str, Any]:
    tasks = state.setdefault("tasks", {})
    if task_id not in tasks:
        tasks[task_id] = {
            "status": "todo",
            "steps": [],
            "proof_url": "",
            "proof_note": "",
            "verified": False,
        }
    return tasks[task_id]


def _append_activity(state: dict[str, Any], actor: str, action: str, task_id: str, detail: str) -> None:
    log = state.setdefault("activity", [])
    log.insert(
        0,
        {
            "ts": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
            "actor": actor,
            "action": action,
            "task_id": task_id,
            "detail": detail,
        },
    )
    del log[100:]


@app.get("/api/health")
async def health(response: Response) -> dict[str, Any]:
    response.headers["Cache-Control"] = "no-store, max-age=0"
    redis_ok = _use_redis()
    return {
        "status": "ok",
        "storage": "redis" if redis_ok else "memory",
        "persistent": redis_ok,
        "state_key": STATE_KEY,
    }


@app.get("/api/state")
async def get_state(response: Response) -> dict[str, Any]:
    response.headers["Cache-Control"] = "no-store, max-age=0"
    return await _load_state()


@app.post("/api/action")
async def post_action(req: ActionRequest, response: Response) -> dict[str, Any]:
    response.headers["Cache-Control"] = "no-store, max-age=0"
    state = await _load_state()

    if req.type == "reset_demo":
        if req.actor != "Raj":
            raise HTTPException(status_code=403, detail="Only Lead (Raj) can reset state")
        state = {"tasks": {}, "activity": []}
        _append_activity(state, req.actor, "reset_demo", "-", "Reset Mission Control state")
        await _save_state(state)
        return {"ok": True, "state": state}

    if not req.task_id:
        raise HTTPException(status_code=400, detail="task_id is required")

    task = _ensure_task(state, req.task_id)

    if req.type == "set_status":
        status = req.payload.get("status")
        if status not in {"todo", "in_progress", "review", "done"}:
            raise HTTPException(status_code=400, detail="Invalid status")
        task["status"] = status
        _append_activity(state, req.actor, "set_status", req.task_id, f"Status -> {status}")

    elif req.type == "toggle_step":
        idx = req.payload.get("index")
        done = bool(req.payload.get("done", False))
        if not isinstance(idx, int) or idx < 0:
            raise HTTPException(status_code=400, detail="Invalid step index")
        steps = task.setdefault("steps", [])
        while len(steps) <= idx:
            steps.append(False)
        steps[idx] = done
        _append_activity(state, req.actor, "toggle_step", req.task_id, f"Step {idx + 1} -> {'done' if done else 'open'}")

    elif req.type == "submit_proof":
        proof_url = str(req.payload.get("proof_url", "")).strip()
        proof_note = str(req.payload.get("proof_note", "")).strip()
        if not proof_url and not proof_note:
            raise HTTPException(status_code=400, detail="Provide proof_url or proof_note")
        task["proof_url"] = proof_url
        task["proof_note"] = proof_note
        if task["status"] in {"todo", "in_progress"}:
            task["status"] = "review"
        _append_activity(state, req.actor, "submit_proof", req.task_id, f"Submitted proof ({proof_url or 'note'})")

    elif req.type == "verify_task":
        if req.actor != "Raj":
            raise HTTPException(status_code=403, detail="Only Lead (Raj) can verify tasks")
        verified = bool(req.payload.get("verified", True))
        task["verified"] = verified
        if verified:
            task["status"] = "done"
        _append_activity(
            state,
            req.actor,
            "verify_task",
            req.task_id,
            "Verified & marked Done" if verified else "Verification cleared",
        )

    await _save_state(state)
    return {"ok": True, "state": state}


if PUBLIC_DIR.exists():
    @app.get("/")
    @app.get("/mission-control")
    @app.get("/team")
    async def serve_index() -> FileResponse:
        return FileResponse(PUBLIC_DIR / "index.html")

    app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
