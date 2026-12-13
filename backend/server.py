import asyncio
import hashlib
import json
import logging
import os
import re
import uuid
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional
from urllib.parse import quote

import requests
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, File, HTTPException, UploadFile
from fastapi.responses import HTMLResponse, Response
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel
from pymongo import ASCENDING, DESCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from concepts import CATALOG, IDS, initial_statuses  # noqa: E402
from seed_assignments import SEED  # noqa: E402
import ai  # noqa: E402

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]
logger = logging.getLogger("devlab")
logging.basicConfig(level=logging.INFO)

INDEXES = {
    "assignments": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "attempts": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("updated_at", DESCENDING)], name="upd")],
    "ai_cache": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
    "assets": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "drafts": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "jobs": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
}

app = FastAPI()
api = APIRouter(prefix="/api")
now = lambda: datetime.now(timezone.utc).isoformat()
HIDDEN = {"_id": 0, "solution_files": 0, "broken_files": 0}

DEFAULT_SETTINGS = {
    "language": "en", "theme": "dark", "font_size": 14, "word_wrap": False, "minimap": False, "emmet": True,
    "auto_test_delay": 800, "ai_auto": True, "ai_delay": 5000, "hints_disabled": False, "ai_completion": False,
}

# ---------------- object storage ----------------
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
_storage_key = None


def init_storage(force=False):
    global _storage_key
    if _storage_key and not force:
        return _storage_key
    r = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": os.environ["EMERGENT_LLM_KEY"]}, timeout=30)
    r.raise_for_status()
    _storage_key = r.json()["storage_key"]
    return _storage_key


def put_object(path, data, ctype):
    r = requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(), "Content-Type": ctype}, data=data, timeout=120)
    r.raise_for_status()
    return r.json()


def get_object(path):
    r = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    if r.status_code == 404:
        r = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(True)}, timeout=60)
    r.raise_for_status()
    return r.content


# ---------------- models ----------------
class AttemptCreate(BaseModel):
    assignment_id: str
    no_hints: bool = False
    support: str = "guided"


class AttemptUpdate(BaseModel):
    files: Optional[dict] = None
    assets: Optional[dict] = None
    results: Optional[dict] = None
    hints_used: Optional[int] = None
    checklist: Optional[dict] = None
    name: Optional[str] = None


class CompleteReq(BaseModel):
    results: dict
    design_confirmed: bool = False


class AIReq(BaseModel):
    attempt_id: str
    mode: str = "review"
    hint_level: int = 1
    code_hash: str
    files: dict
    results: Any = None
    errors: list = []
    question: Optional[str] = None


class GenReq(BaseModel):
    technology: str = "js"
    concepts: list = []
    difficulty: int = 1
    assignment_type: str = "complete-missing-code"
    category: str = ""
    duration: int = 30
    starter_amount: str = "auto"
    guidance: str = "auto"
    visual: bool = True
    design_mode: str = "exact"
    max_concepts: int = 6
    free_text: str = ""
    base_assignment_id: Optional[str] = None
    allow_stretch: bool = False
    series: Optional[str] = None


class RepairReq(BaseModel):
    report: dict


class PublishReq(BaseModel):
    report: dict


# ---------------- helpers ----------------
async def get_settings():
    s = await db.settings.find_one({"id": "me"}, {"_id": 0})
    if not s:
        s = {"id": "me", "concepts": initial_statuses(), "custom_concepts": [], **DEFAULT_SETTINGS}
        await db.settings.insert_one(dict(s))
    for k, v in DEFAULT_SETTINGS.items():
        s.setdefault(k, v)
    return s


def enabled_ids(s):
    return [k for k, v in s["concepts"].items() if v in ("available", "studying")]


def concept_names(ids):
    m = {c["id"]: c["name"] for c in CATALOG}
    return [m.get(i, i) for i in ids]


def resolve(base_dir, ref):
    parts = [] if not base_dir else base_dir.split("/")
    for p in ref.split("/"):
        if p in ("", "."):
            continue
        if p == "..":
            parts = parts[:-1]
        else:
            parts.append(p)
    return "/".join(parts)


def bundle_reference(files, entry="index.html"):
    html = files.get(entry, "")
    base = "/".join(entry.split("/")[:-1])

    def css_repl(m):
        p = resolve(base, m.group(1))
        return f"<style>{files.get(p, '')}</style>" if p in files else m.group(0)

    def js_repl(m):
        p = resolve(base, m.group(1))
        return f"<script>{files.get(p, '')}</script>" if p in files else m.group(0)

    def asset_repl(m):
        p = resolve(base, m.group(2))
        if p.endswith(".svg") and p in files:
            return f'{m.group(1)}="data:image/svg+xml;charset=utf-8,{quote(files[p])}"'
        return m.group(0)

    html = re.sub(r'<link[^>]*href="([^"]+\.css)"[^>]*>', css_repl, html)
    html = re.sub(r'<script[^>]*src="([^"]+\.js)"[^>]*>\s*</script>', js_repl, html)
    html = re.sub(r'(src|href)="([^"]+\.svg)"', asset_repl, html)
    shim = ("<script>(function(){function S(){var d={};return{getItem:function(k){return k in d?d[k]:null},setItem:function(k,v){d[k]=String(v)},"
            "removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}"
            "try{window.localStorage.length}catch(e){Object.defineProperty(window,'localStorage',{value:S()});Object.defineProperty(window,'sessionStorage',{value:S()})}})();</script>")
    m = re.search(r"<head[^>]*>", html, re.I)
    return html[:m.end()] + shim + html[m.end():] if m else shim + html


async def assignment_or_404(aid, full=False):
    a = await db.assignments.find_one({"id": aid}, {"_id": 0} if full else HIDDEN)
    if not a:
        raise HTTPException(404, "Assignment not found")
    return a


async def ai_quota():
    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    doc = await db.ai_usage.find_one_and_update({"day": day}, {"$inc": {"count": 1}}, upsert=True, return_document=True)
    if doc["count"] > int(os.environ["AI_DAILY_LIMIT"]):
        raise HTTPException(429, "Daily AI request limit reached. Adjust AI_DAILY_LIMIT to raise it.")


# ---------------- routes ----------------
@api.get("/")
async def root():
    return {"app": "FxSika DevLab", "ai_configured": bool(os.environ.get("EMERGENT_LLM_KEY"))}


@api.get("/concepts")
async def concepts():
    s = await get_settings()
    return {"catalog": CATALOG + s.get("custom_concepts", []), "statuses": s["concepts"]}


@api.get("/settings")
async def read_settings():
    return await get_settings()


@api.put("/settings")
async def write_settings(body: dict):
    s = await get_settings()
    allowed = set(DEFAULT_SETTINGS) | {"concepts", "custom_concepts"}
    upd = {k: v for k, v in body.items() if k in allowed}
    if "concepts" in upd:
        upd["concepts"] = {k: v for k, v in upd["concepts"].items() if v in ("not_studied", "studying", "available")}
    await db.settings.update_one({"id": "me"}, {"$set": upd})
    return {**s, **upd}


@api.get("/assignments")
async def list_assignments():
    items = await db.assignments.find({"archived": {"$ne": True}}, {"_id": 0, "solution_files": 0, "broken_files": 0, "starter_files": 0, "instructions": 0, "tests": 0, "hints": 0}).to_list(2000)
    attempts = await db.attempts.find({"archived": {"$ne": True}}, {"_id": 0, "assignment_id": 1, "status": 1}).to_list(5000)
    st = {}
    for at in attempts:
        cur = st.get(at["assignment_id"])
        if at["status"] == "completed" or cur is None:
            st[at["assignment_id"]] = at["status"]
    for a in items:
        a["progress"] = st.get(a["id"], "not_started")
    return items


@api.get("/assignments/{aid}")
async def get_assignment(aid: str):
    return await assignment_or_404(aid)


@api.get("/assignments/{aid}/reference", response_class=HTMLResponse)
async def reference(aid: str, page: str = "index.html"):
    a = await assignment_or_404(aid, full=True)
    if not a.get("visual") and a.get("design_mode") == "none":
        raise HTTPException(404, "No visual reference for this assignment")
    return HTMLResponse(bundle_reference(a["solution_files"], page), headers={"Content-Security-Policy": "sandbox allow-scripts"})


@api.post("/attempts/{atid}/reveal")
async def reveal(atid: str):
    at = await db.attempts.find_one({"id": atid}, {"_id": 0})
    if not at:
        raise HTTPException(404, "Attempt not found")
    a = await assignment_or_404(at["assignment_id"], full=True)
    await db.attempts.update_one({"id": atid}, {"$set": {"solution_revealed": True, "hints_used": 5}})
    return {"files": a["solution_files"]}


def strip_comments(path, code):
    if path.endswith(".js"):
        code = "\n".join(l for l in code.split("\n") if not l.strip().startswith("//"))
    elif path.endswith(".css"):
        code = re.sub(r"/\*.*?\*/", "", code, flags=re.S)
    elif path.endswith(".html"):
        code = re.sub(r"\s*<!--.*?-->", "", code, flags=re.S)
    return re.sub(r"\n{3,}", "\n\n", code).lstrip("\n")


BOILERPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <link rel="stylesheet" href="index.css">
</head>
<body>

{script}</body>
</html>
"""


def files_for_support(a, support):
    starter = a["starter_files"]
    if support == "starter":
        return {p: strip_comments(p, c) if isinstance(c, str) else c for p, c in starter.items()}
    if support == "instructions":
        sol = set(a.get("solution_files", {})) | set(starter)
        out = {p: c for p, c in starter.items() if p.startswith("assets/")}
        out["index.html"] = BOILERPLATE.format(title=a["title"], script='    <script src="index.js"></script>\n' if "index.js" in sol else "")
        out["index.css"] = ""
        if "index.js" in sol:
            out["index.js"] = ""
        return out
    return starter


@api.post("/attempts")
async def create_attempt(body: AttemptCreate):
    a = await assignment_or_404(body.assignment_id, full=True)
    support = body.support if body.support in ("guided", "starter", "instructions") else "guided"
    n = await db.attempts.count_documents({"assignment_id": a["id"]})
    doc = {"id": str(uuid.uuid4()), "assignment_id": a["id"], "assignment_version": a["version"], "title": a["title"], "name": f"Attempt {n + 1}", "support": support,
           "files": files_for_support(a, support), "assets": {}, "status": "in_progress", "results": None, "hints_used": 0, "ai_feedback": [],
           "checklist": {}, "solution_revealed": False, "no_hints": body.no_hints or support == "instructions", "archived": False, "created_at": now(), "updated_at": now()}
    await db.attempts.insert_one(dict(doc))
    return doc


@api.get("/attempts")
async def list_attempts(archived: bool = False):
    q = {"archived": True} if archived else {"archived": {"$ne": True}}
    return await db.attempts.find(q, {"_id": 0, "files": 0, "ai_feedback": 0, "assets": 0}).sort("updated_at", -1).to_list(1000)


@api.get("/attempts/{atid}")
async def get_attempt(atid: str):
    at = await db.attempts.find_one({"id": atid}, {"_id": 0})
    if not at:
        raise HTTPException(404, "Attempt not found")
    return at


@api.put("/attempts/{atid}")
async def update_attempt(atid: str, body: AttemptUpdate):
    upd = {k: v for k, v in body.model_dump().items() if v is not None}
    if "files" in upd and sum(len(v) for v in upd["files"].values() if isinstance(v, str)) > 2_000_000:
        raise HTTPException(413, "Project too large")
    upd["updated_at"] = now()
    if "results" in upd and any(t.get("mandatory", True) and t.get("status") != "passed" for t in upd["results"].get("tests", [])):
        await db.attempts.update_one({"id": atid, "status": "completed"}, {"$set": {"status": "in_progress"}})
    if "files" in upd:
        await db.activity.update_one({"day": upd["updated_at"][:10]}, {"$inc": {"saves": 1}, "$addToSet": {"attempts": atid}}, upsert=True)
    r = await db.attempts.update_one({"id": atid}, {"$set": upd})
    if not r.matched_count:
        raise HTTPException(404, "Attempt not found")
    return {"ok": True, "updated_at": upd["updated_at"]}


@api.post("/attempts/{atid}/complete")
async def complete_attempt(atid: str, body: CompleteReq):
    at = await get_attempt(atid)
    a = await assignment_or_404(at["assignment_id"])
    by_id = {r["id"]: r for r in body.results.get("tests", [])}
    missing = [t["id"] for t in a["tests"] if t.get("mandatory", True) and by_id.get(t["id"], {}).get("status") != "passed"]
    if missing:
        raise HTTPException(400, f"Mandatory tests not passed: {', '.join(missing)}")
    if a.get("design_mode") == "exact" and not body.design_confirmed:
        raise HTTPException(400, "Confirm the visual comparison with the reference first")
    await db.attempts.update_one({"id": atid}, {"$set": {"status": "completed", "completed_at": now(), "results": body.results, "updated_at": now()}})
    await db.activity.update_one({"day": now()[:10]}, {"$inc": {"completed": 1}, "$addToSet": {"attempts": atid}}, upsert=True)
    return {"ok": True}


@api.post("/attempts/{atid}/archive")
async def archive_attempt(atid: str, archived: bool = True):
    await db.attempts.update_one({"id": atid}, {"$set": {"archived": archived}})
    return {"ok": True}


@api.delete("/attempts/{atid}")
async def delete_attempt(atid: str):
    await db.attempts.delete_one({"id": atid})
    return {"ok": True}


@api.post("/assets")
async def upload_asset(file: UploadFile = File(...)):
    data = await file.read()
    if len(data) > 5_000_000:
        raise HTTPException(413, "Max 5 MB per asset")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "bin"
    aid = str(uuid.uuid4())
    res = await asyncio.to_thread(put_object, f"fxsika-devlab/assets/{aid}.{ext}", data, file.content_type or "application/octet-stream")
    await db.assets.insert_one({"id": aid, "storage_path": res["path"], "filename": file.filename, "content_type": file.content_type, "size": len(data), "is_deleted": False, "created_at": now()})
    return {"id": aid, "url": f"/api/assets/{aid}", "content_type": file.content_type, "size": len(data)}


@api.get("/assets/{aid}")
async def read_asset(aid: str):
    rec = await db.assets.find_one({"id": aid, "is_deleted": False})
    if not rec:
        raise HTTPException(404, "Asset not found")
    data = await asyncio.to_thread(get_object, rec["storage_path"])
    return Response(data, media_type=rec.get("content_type") or "application/octet-stream", headers={"Cache-Control": "public, max-age=31536000", "Access-Control-Allow-Origin": "*"})


# ---------------- AI ----------------
@api.post("/ai/review")
async def ai_review(req: AIReq):
    return await start_job(lambda: _review(req))


async def _review(req: AIReq):
    at = await get_attempt(req.attempt_id)
    a = await assignment_or_404(at["assignment_id"], full=True)
    s = await get_settings()
    if req.mode == "hint" and (s.get("hints_disabled") or at.get("no_hints")):
        raise HTTPException(403, "Hints are disabled in Settings")
    key = hashlib.sha256(json.dumps([req.attempt_id, req.mode, req.hint_level, req.code_hash, req.question, s["language"]], sort_keys=True).encode()).hexdigest()
    cached = await db.ai_cache.find_one({"key": key}, {"_id": 0})
    if cached:
        return {**cached["value"], "cached": True}
    await ai_quota()
    prev = [f["summary"] for f in at.get("ai_feedback", [])[-3:] if f.get("summary")]
    try:
        text = await ai.review(a, req.model_dump(), concept_names(enabled_ids(s)), s["language"], prev)
    except Exception as e:
        logger.exception("ai review failed")
        raise HTTPException(502, f"AI service error: {str(e)[:200]}")
    value = {"text": text, "mode": req.mode, "code_hash": req.code_hash, "created_at": now(), "hint_level": req.hint_level}
    await db.ai_cache.insert_one({"key": key, "value": value})
    if req.mode == "hint":
        await db.attempts.update_one({"id": req.attempt_id}, {"$max": {"hints_used": req.hint_level}})
    await db.attempts.update_one({"id": req.attempt_id}, {"$push": {"ai_feedback": {"$each": [{**value, "summary": text[:300]}], "$slice": -20}}})
    return value


async def start_job(coro_fn):
    jid = uuid.uuid4().hex
    await db.jobs.insert_one({"id": jid, "status": "running", "created_at": now()})

    async def runner():
        try:
            result = await coro_fn()
            await db.jobs.update_one({"id": jid}, {"$set": {"status": "done", "result": result}})
        except HTTPException as e:
            await db.jobs.update_one({"id": jid}, {"$set": {"status": "error", "error": e.detail}})
        except Exception as e:
            logger.exception("job failed")
            await db.jobs.update_one({"id": jid}, {"$set": {"status": "error", "error": str(e)[:300]}})

    asyncio.create_task(runner())
    return {"job_id": jid}


@api.get("/jobs/{jid}")
async def get_job(jid: str):
    j = await db.jobs.find_one({"id": jid}, {"_id": 0})
    if not j:
        raise HTTPException(404, "Job not found")
    return j


@api.post("/ai/generate")
async def ai_generate(req: GenReq):
    return await start_job(lambda: _generate(req))


async def _generate(req: GenReq):
    s = await get_settings()
    await ai_quota()
    base = await assignment_or_404(req.base_assignment_id, full=True) if req.base_assignment_id else None
    enabled = enabled_ids(s)
    valid = IDS | {c["id"] for c in s.get("custom_concepts", [])}
    focus = [c for c in req.concepts if c in valid]
    blocked = [c for c in focus if c not in enabled]
    if blocked and not req.allow_stretch:
        raise HTTPException(400, f"Not enabled in your knowledge settings: {', '.join(concept_names(blocked))}. Enable them or allow a stretch challenge.")
    allowed = list(dict.fromkeys(focus + enabled))
    params = {**req.model_dump(), "focus": [f"{k} ({v})" for k, v in zip(focus, concept_names(focus))]}
    try:
        names = dict(zip(allowed, concept_names(allowed)))
        draft = await ai.generate(params, [f"{k} ({v})" for k, v in names.items()], concept_names(enabled_ids(s)), base)
    except Exception as e:
        logger.exception("generate failed")
        raise HTTPException(502, f"AI generation failed: {str(e)[:200]}")
    draft.update({"id": "gen-" + uuid.uuid4().hex[:10], "version": 1, "source": "generated", "technology": req.technology, "difficulty": req.difficulty,
                  "visual": req.visual, "design_mode": req.design_mode if req.visual else "none", "allowed_concepts": allowed,
                  "required_concepts": focus or [c for c in draft.get("required_concepts_ids", []) if c in allowed] or [c for c in allowed if c.startswith(req.technology + ":")][:4] or allowed[:3], "series": req.series or (base.get("series") if base else None),
                  "prerequisites": [], "assets": [], "kind": draft.get("kind", "project"), "duration": req.duration, "type": req.assignment_type})
    await db.drafts.insert_one({"id": draft["id"], "draft": dict(draft), "params": req.model_dump(), "created_at": now(), "repairs": 0})
    draft.pop("_id", None)
    return draft


@api.post("/drafts/{did}/repair")
async def repair_draft(did: str, req: RepairReq):
    return await start_job(lambda: _repair(did, req))


async def _repair(did: str, req: RepairReq):
    d = await db.drafts.find_one({"id": did}, {"_id": 0})
    if not d:
        raise HTTPException(404, "Draft not found")
    if d["repairs"] >= 3:
        raise HTTPException(400, "Repair limit reached – generate a new assignment")
    await ai_quota()
    s = await get_settings()
    try:
        fixed = await ai.repair(d["draft"], req.report, concept_names(d["draft"]["allowed_concepts"]), concept_names(enabled_ids(s)))
    except Exception as e:
        raise HTTPException(502, f"AI repair failed: {str(e)[:200]}")
    keep = {k: d["draft"][k] for k in ("id", "version", "source", "technology", "difficulty", "visual", "design_mode", "allowed_concepts", "required_concepts", "series", "prerequisites", "assets", "kind", "duration", "type")}
    new = {**fixed, **keep}
    await db.drafts.update_one({"id": did}, {"$set": {"draft": new}, "$inc": {"repairs": 1}})
    return new


@api.post("/drafts/{did}/publish")
async def publish_draft(did: str, req: PublishReq):
    d = await db.drafts.find_one({"id": did}, {"_id": 0})
    if not d:
        raise HTTPException(404, "Draft not found")
    r = req.report
    if not (r.get("reference_all_pass") and r.get("starter_fails") and r.get("broken_fails") and r.get("concepts_ok") and r.get("tests_valid")):
        raise HTTPException(400, "Validation incomplete – the assignment cannot be published")
    doc = {**d["draft"], "validation": {**r, "validated_at": now()}, "created_at": now()}
    doc.pop("required_concepts_ids", None)
    await db.assignments.insert_one(dict(doc))
    await db.drafts.delete_one({"id": did})
    doc.pop("_id", None)
    return {"id": doc["id"]}


@api.delete("/assignments/{aid}")
async def archive_assignment(aid: str):
    await db.assignments.update_one({"id": aid, "source": "generated"}, {"$set": {"archived": True}})
    return {"ok": True}


@api.get("/progress")
async def progress():
    from datetime import timedelta
    today = datetime.now(timezone.utc).date()
    days = {d["day"]: d for d in await db.activity.find({}, {"_id": 0}).to_list(2000)}
    streak, d = 0, today
    if d.isoformat() not in days:
        d -= timedelta(days=1)
    while d.isoformat() in days:
        streak += 1
        d -= timedelta(days=1)
    heat = [{"day": (today - timedelta(days=i)).isoformat(), "saves": days.get((today - timedelta(days=i)).isoformat(), {}).get("saves", 0),
             "completed": days.get((today - timedelta(days=i)).isoformat(), {}).get("completed", 0)} for i in range(27, -1, -1)]
    attempts = await db.attempts.find({"archived": {"$ne": True}}, {"_id": 0, "files": 0, "ai_feedback": 0, "assets": 0}).to_list(5000)
    amap = {a["id"]: a for a in await db.assignments.find({}, {"_id": 0, "id": 1, "required_concepts": 1, "title": 1, "difficulty": 1}).to_list(5000)}
    stats = {}
    for at in attempts:
        a = amap.get(at["assignment_id"])
        if not a:
            continue
        tests = (at.get("results") or {}).get("tests") or []
        struggled = at.get("solution_revealed") or (at.get("hints_used") or 0) >= 3 or (at["status"] != "completed" and any(t["status"] != "passed" for t in tests))
        for c in a["required_concepts"]:
            s = stats.setdefault(c, {"id": c, "attempts": 0, "completed": 0, "struggles": 0, "last": ""})
            s["attempts"] += 1
            s["completed"] += at["status"] == "completed"
            s["struggles"] += bool(struggled)
            s["last"] = max(s["last"], at["updated_at"])
    cutoff = (today - timedelta(days=7)).isoformat()
    for s in stats.values():
        s["reasons"] = [r for r, ok in [("never completed", not s["completed"]), ("needed lots of help", s["struggles"] > s["completed"]), ("not practised for 7+ days", s["last"][:10] < cutoff)] if ok]
    st = await get_settings()
    enabled = enabled_ids(st)
    practised = sorted(stats.values(), key=lambda x: x["last"], reverse=True)
    return {"streak": streak, "active_days": len(days), "heat": heat, "total_attempts": len(attempts),
            "completed": sum(1 for a in attempts if a["status"] == "completed"), "practised": practised,
            "repeat": [s for s in practised if s["reasons"]], "untouched": [c for c in enabled if c not in stats and c.startswith("js:")][:24],
            "names": dict(zip(list(stats) + enabled, concept_names(list(stats) + enabled)))}


@api.get("/backup")
async def backup():
    return {"exported_at": now(), "settings": await get_settings(),
            "attempts": await db.attempts.find({}, {"_id": 0}).to_list(5000),
            "generated_assignments": await db.assignments.find({"source": "generated"}, {"_id": 0}).to_list(2000)}


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","), allow_methods=["*"], allow_headers=["*"])


async def seed():
    for a in SEED:
        existing = await db.assignments.find_one({"id": a["id"]}, {"_id": 0, "version": 1})
        if not existing or existing.get("version", 0) <= a["version"]:
            await db.assignments.replace_one({"id": a["id"]}, dict(a), upsert=True)


@app.on_event("startup")
async def startup():
    for col, models in INDEXES.items():
        for m in models:
            with suppress(Exception):
                await db[col].create_indexes([m])
    await seed()
    with suppress(Exception):
        await asyncio.to_thread(init_storage)


@app.on_event("shutdown")
async def shutdown():
    client.close()
