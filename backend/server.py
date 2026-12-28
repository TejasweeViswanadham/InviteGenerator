"""InviteCraft backend — FastAPI app.

Sections:
  1. Setup & config
  2. Models
  3. Auth helpers
  4. Auth routes
  5. Invitations CRUD + public share
  6. Guests + RSVP + analytics
  7. Email delivery (Resend)
  8. File uploads (photos, audio)
 8b. Stock photos (Pixabay / Pexels)
  9. AI copywriter (Google Gemini)
 10. App wiring
"""
from __future__ import annotations

import asyncio
import base64
import hashlib
import html
import json
import logging
import os
import re
import time
import uuid
from urllib.parse import quote
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import (
    APIRouter,
    Depends,
    FastAPI,
    File,
    Form,
    Header,
    HTTPException,
    Query,
    Request,
    UploadFile,
)
from fastapi.responses import HTMLResponse, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

from storage import get_object, init_storage, put_object

# --------------------------------------------------------------------------
# 1. Setup
# --------------------------------------------------------------------------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = os.environ.get("JWT_ALGORITHM", "HS256")
JWT_EXPIRES_HOURS = int(os.environ.get("JWT_EXPIRES_HOURS", "168"))
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "").strip()
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
APP_NAME = os.environ.get("APP_NAME", "invitecraft")
APP_PUBLIC_BASE = os.environ.get("APP_PUBLIC_BASE", "").rstrip("/")
# The studio owner (InviteCraft's designer) receives design orders and picks
# which invitations appear on the public "Our work" page. Comma-separated emails.
STUDIO_OWNER_EMAILS = {
    e.strip().lower() for e in os.environ.get("STUDIO_OWNER_EMAIL", "").split(",") if e.strip()
}


def _is_studio_owner(email: Optional[str]) -> bool:
    return bool(email) and email.lower() in STUDIO_OWNER_EMAILS

app = FastAPI(title="InviteCraft API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _clean(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


# --------------------------------------------------------------------------
# 2. Models
# --------------------------------------------------------------------------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=80)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    token: str
    user: dict


class Photo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: uuid.uuid4().hex[:8])
    url: str = ""
    x_pct: float = 50.0
    y_pct: float = 30.0
    w_pct: float = 30.0
    shape: str = "circle"  # circle | rect | rounded
    rotation: float = 0.0
    z_index: int = 1


class InvitationBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str = "Untitled Invitation"
    event_type: str = "wedding"
    subtitle: str = ""
    hosts: str = ""
    date_text: str = ""
    time_text: str = ""
    venue: str = ""
    rsvp: str = ""
    message: str = ""
    background_url: str = ""
    background_data: str = ""
    accent_color: str = "#D97757"
    text_color: str = "#1A1A1A"
    heading_font: str = "'Cormorant Garamond', serif"
    body_font: str = "'Outfit', sans-serif"
    overlay_opacity: float = 0.35
    # New in v2
    photos: List[Photo] = []
    envelope_style: str = "none"  # none | classic | indian | modern
    effects: List[str] = []  # petals | flowers | confetti | sparkles | bells
    music_url: str = ""
    music_label: str = ""
    scratch_reveal: bool = False
    video_url: str = ""
    # Premium wedding website: layout "premium" renders a multi-section site
    # (events, venue, countdown, gallery) from `website` in `theme` colours.
    text_offset: float = 0  # +down / -up, in steps of 1% of card height
    text_x: float = 0  # +right / -left
    layout: str = "card"  # card | premium
    theme: str = ""  # maroon | emerald | rose
    website: Dict[str, Any] = {}
    language: str = "en"  # en | te | hi | ta — fonts and AI wording follow it
    occasion: str = ""  # wedding function or ceremony, e.g. haldi, sangeet, naming
    # Card text layout: classic | arch | frame | monogram | modern, and the panel behind it
    card_style: str = "classic"
    panel_color: str = "#FFFDF8"
    panel_opacity: float = 0.9
    panel_text_color: str = "#3A2A1E"


class InvitationCreate(InvitationBase):
    pass


class InvitationUpdate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: Optional[str] = None
    event_type: Optional[str] = None
    subtitle: Optional[str] = None
    hosts: Optional[str] = None
    date_text: Optional[str] = None
    time_text: Optional[str] = None
    venue: Optional[str] = None
    rsvp: Optional[str] = None
    message: Optional[str] = None
    background_url: Optional[str] = None
    background_data: Optional[str] = None
    accent_color: Optional[str] = None
    text_color: Optional[str] = None
    heading_font: Optional[str] = None
    body_font: Optional[str] = None
    overlay_opacity: Optional[float] = None
    photos: Optional[List[Photo]] = None
    envelope_style: Optional[str] = None
    effects: Optional[List[str]] = None
    music_url: Optional[str] = None
    music_label: Optional[str] = None
    scratch_reveal: Optional[bool] = None
    video_url: Optional[str] = None
    text_offset: Optional[float] = None
    text_x: Optional[float] = None
    layout: Optional[str] = None
    theme: Optional[str] = None
    website: Optional[Dict[str, Any]] = None
    language: Optional[str] = None
    occasion: Optional[str] = None
    card_style: Optional[str] = None
    panel_color: Optional[str] = None
    panel_opacity: Optional[float] = None
    panel_text_color: Optional[str] = None


class Invitation(InvitationBase):
    id: str
    user_id: str
    share_id: str
    created_at: str
    updated_at: str
    # Snapshot shown as the link preview in WhatsApp etc. Set only via
    # POST /invitations/{id}/preview, so autosave can't overwrite it.
    preview_image: str = ""
    preview_version: str = ""
    # Studio portfolio ("Our work"): { show, label, updated_at }.
    portfolio: Dict[str, Any] = Field(default_factory=dict)


class AITextRequest(BaseModel):
    event_type: str
    vibe: str = "elegant"
    details: str = Field(default="", max_length=1000)
    language: str = "en"
    occasion: str = ""


class GuestIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr


class GuestBulkIn(BaseModel):
    guests: List[GuestIn]


class RSVPIn(BaseModel):
    email: EmailStr
    name: Optional[str] = None
    status: str = Field(pattern="^(yes|no|maybe)$")
    note: Optional[str] = None


class SendInvitesRequest(BaseModel):
    subject: Optional[str] = None
    message: Optional[str] = None
    guest_ids: Optional[List[str]] = None  # None = send to all


# --------------------------------------------------------------------------
# 3. Auth helpers
# --------------------------------------------------------------------------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRES_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    payload = _decode_token(creds.credentials)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def _get_user_from_query_or_header(
    authorization: Optional[str] = Header(None),
    auth: Optional[str] = Query(None),
) -> dict:
    """Auth accepting Bearer header OR ?auth= query param (for <img src=...>)."""
    token = None
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(None, 1)[1]
    elif auth:
        token = auth
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = _decode_token(token)
    user = await db.users.find_one({"id": payload.get("sub")}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# --------------------------------------------------------------------------
# 4. Auth routes
# --------------------------------------------------------------------------
@api_router.post("/auth/register", response_model=AuthResponse)
async def register(req: RegisterRequest):
    if await db.users.find_one({"email": req.email.lower()}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    await db.users.insert_one({
        "id": user_id,
        "email": req.email.lower(),
        "name": req.name,
        "password_hash": hash_password(req.password),
        "created_at": _now_iso(),
    })
    return AuthResponse(
        token=create_token(user_id, req.email.lower()),
        user={"id": user_id, "email": req.email.lower(), "name": req.name,
              "studio_owner": _is_studio_owner(req.email)},
    )


@api_router.post("/auth/login", response_model=AuthResponse)
async def login(req: LoginRequest):
    user = await db.users.find_one({"email": req.email.lower()})
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return AuthResponse(
        token=create_token(user["id"], user["email"]),
        user={"id": user["id"], "email": user["email"], "name": user["name"],
              "studio_owner": _is_studio_owner(user["email"])},
    )


@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return {**user, "studio_owner": _is_studio_owner(user.get("email"))}


# --------------------------------------------------------------------------
# 5. Invitations
# --------------------------------------------------------------------------
@api_router.get("/invitations", response_model=List[Invitation])
async def list_invitations(user: dict = Depends(get_current_user)):
    cursor = db.invitations.find({"user_id": user["id"]}, {"_id": 0}).sort("updated_at", -1)
    items = await cursor.to_list(500)
    for it in items:
        it.setdefault("photos", [])
        it.setdefault("effects", [])
        it.setdefault("envelope_style", "none")
        it.setdefault("music_url", "")
        it.setdefault("music_label", "")
        it.setdefault("scratch_reveal", False)
        it.setdefault("video_url", "")
    return items


@api_router.post("/invitations", response_model=Invitation)
async def create_invitation(body: InvitationCreate, user: dict = Depends(get_current_user)):
    now = _now_iso()
    doc = body.model_dump()
    doc.update({
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "share_id": uuid.uuid4().hex[:12],
        "created_at": now,
        "updated_at": now,
        "guests": [],
        "views": [],
    })
    await db.invitations.insert_one(doc)
    return _clean(doc)


@api_router.get("/invitations/{inv_id}", response_model=Invitation)
async def get_invitation(inv_id: str, user: dict = Depends(get_current_user)):
    doc = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Invitation not found")
    doc.setdefault("photos", [])
    doc.setdefault("effects", [])
    return doc


@api_router.patch("/invitations/{inv_id}", response_model=Invitation)
async def update_invitation(
    inv_id: str, body: InvitationUpdate, user: dict = Depends(get_current_user)
):
    updates = {k: v for k, v in body.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = _now_iso()
    result = await db.invitations.update_one(
        {"id": inv_id, "user_id": user["id"]}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Invitation not found")
    doc = await db.invitations.find_one({"id": inv_id}, {"_id": 0})
    doc.setdefault("photos", [])
    doc.setdefault("effects", [])
    return doc


@api_router.delete("/invitations/{inv_id}")
async def delete_invitation(inv_id: str, user: dict = Depends(get_current_user)):
    result = await db.invitations.delete_one({"id": inv_id, "user_id": user["id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return {"success": True}


# --------------------------------------------------------------------------
# 6. Public + Guests + Analytics
# --------------------------------------------------------------------------
def _hash_ip(ip: str) -> str:
    return hashlib.sha256((ip or "unknown").encode()).hexdigest()[:16]


@api_router.get("/public/{share_id}")
async def public_invite(share_id: str, request: Request):
    doc = await db.invitations.find_one(
        {"share_id": share_id},
        {"_id": 0, "user_id": 0, "guests": 0, "views": 0, "blessings": 0},
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Invitation not found")
    doc.setdefault("photos", [])
    doc.setdefault("effects", [])
    # Track view (fire and forget)
    ip = request.client.host if request.client else ""
    ua = request.headers.get("user-agent", "")[:200]
    try:
        await db.invitations.update_one(
            {"share_id": share_id},
            {
                "$push": {
                    "views": {
                        "at": _now_iso(),
                        "ip_hash": _hash_ip(ip),
                        "user_agent": ua,
                    }
                }
            },
        )
    except Exception as e:
        logger.warning("view tracking failed: %s", e)
    return doc


# --- Link previews --------------------------------------------------------
# Chat apps build link previews from Open Graph tags without running
# JavaScript, so the static frontend can't provide per-invite tags. Guests
# are sent to /api/s/{share_id}, which serves those tags and redirects
# straight on to the real invite page.
@api_router.post("/invitations/{inv_id}/preview")
async def save_share_preview(
    inv_id: str,
    file: Optional[UploadFile] = File(None),
    user: dict = Depends(get_current_user),
):
    inv = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0, "share_id": 1})
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found")
    updates: Dict[str, Any] = {"preview_version": uuid.uuid4().hex[:8]}
    if file is not None:
        data = await file.read()
        if len(data) > MAX_IMAGE:
            raise HTTPException(status_code=413, detail="Preview image too large")
        ct = file.content_type or ""
        if ct not in ALLOWED_IMAGE:
            raise HTTPException(status_code=415, detail=f"Unsupported content type: {ct}")
        # One file per invitation, overwritten on every share.
        path = f"{APP_NAME}/previews/{inv_id}.jpg"
        try:
            result = await asyncio.to_thread(put_object, path, data, ct)
        except Exception as e:
            logger.exception("Preview upload failed")
            raise HTTPException(status_code=502, detail=f"Storage error: {e}")
        updates["preview_image"] = result["path"]
    await db.invitations.update_one({"id": inv_id}, {"$set": updates})
    return {"share_id": inv["share_id"], **updates}


def _og_image(url: str) -> str:
    """Pad Cloudinary images to the 1200x630 shape link previews expect."""
    marker = "/image/upload/"
    if "res.cloudinary.com" in url and marker in url:
        return url.replace(marker, f"{marker}c_pad,w_1200,h_630,b_auto,f_jpg,q_auto/", 1)
    return url


def _guest_name(to: Optional[str]) -> str:
    """Name from a personal link (?to=Ravi Uncle & family), tidied and capped."""
    return " ".join((to or "").split())[:80]


@api_router.get("/s/{share_id}", response_class=HTMLResponse)
async def share_link(share_id: str, to: Optional[str] = Query(None)):
    inv = await db.invitations.find_one(
        {"share_id": share_id},
        {"_id": 0, "title": 1, "hosts": 1, "date_text": 1, "time_text": 1, "venue": 1,
         "preview_image": 1, "background_url": 1},
    )
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found")
    guest = _guest_name(to)
    # Personal links carry the guest's name through to the invite page.
    target = f"{APP_PUBLIC_BASE}/i/{share_id}" + (f"?to={quote(guest)}" if guest else "")
    title = inv.get("title") or "You're invited"
    details = [inv.get(k, "").strip() for k in ("date_text", "time_text", "venue")]
    greeting = f"Dear {guest}, you're invited" if guest else "You're invited"
    description = " · ".join([greeting] + [d for d in details if d])
    image = inv.get("preview_image") or ""
    if not image and str(inv.get("background_url", "")).startswith("http"):
        image = inv["background_url"]

    e = lambda v: html.escape(v, quote=True)  # noqa: E731
    tags = [
        '<meta property="og:type" content="website">',
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(description)}">',
        f'<meta name="description" content="{e(description)}">',
    ]
    if image:
        tags += [
            f'<meta property="og:image" content="{e(_og_image(image))}">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            '<meta name="twitter:card" content="summary_large_image">',
        ]
    meta_tags = "\n".join(tags)
    page = f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
{meta_tags}
<meta http-equiv="refresh" content="0;url={e(target)}">
<script>location.replace({json.dumps(target)});</script>
</head><body style="font-family:sans-serif;text-align:center;padding:3rem">
<p>Opening your invitation…</p><p><a href="{e(target)}">Tap here if it doesn't open</a></p>
</body></html>"""
    # Short cache so edits show up; the ?v= in shared links busts app caches.
    return HTMLResponse(page, headers={"Cache-Control": "public, max-age=300"})


# --- Blessings wall --------------------------------------------------------
# Guests leave short wishes on a premium invite; the host can remove any.
class BlessingIn(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    message: str = Field(min_length=1, max_length=300)


MAX_BLESSINGS = 500


@api_router.get("/public/{share_id}/blessings")
async def list_blessings(share_id: str):
    doc = await db.invitations.find_one({"share_id": share_id}, {"_id": 0, "blessings": 1})
    if doc is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    items = list(reversed(doc.get("blessings") or []))[:100]
    return [{k: b.get(k) for k in ("id", "name", "message", "created_at")} for b in items]


@api_router.post("/public/{share_id}/blessings")
async def add_blessing(share_id: str, body: BlessingIn):
    name = " ".join(body.name.split())
    message = " ".join(body.message.split())
    if not name or not message:
        raise HTTPException(status_code=422, detail="Please add your name and a message.")
    doc = await db.invitations.find_one({"share_id": share_id}, {"_id": 0, "blessings": {"$slice": -20}})
    if doc is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    # Ignore an exact repeat (double taps, refreshes).
    if any(b.get("name") == name and b.get("message") == message for b in doc.get("blessings") or []):
        raise HTTPException(status_code=409, detail="You've already shared this blessing.")
    item = {"id": uuid.uuid4().hex[:10], "name": name, "message": message, "created_at": _now_iso()}
    await db.invitations.update_one(
        {"share_id": share_id},
        {"$push": {"blessings": {"$each": [item], "$slice": -MAX_BLESSINGS}}},
    )
    return item


@api_router.get("/invitations/{inv_id}/blessings")
async def owner_blessings(inv_id: str, user: dict = Depends(get_current_user)):
    doc = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0, "blessings": 1})
    if doc is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return list(reversed(doc.get("blessings") or []))


@api_router.delete("/invitations/{inv_id}/blessings/{blessing_id}")
async def delete_blessing(inv_id: str, blessing_id: str, user: dict = Depends(get_current_user)):
    res = await db.invitations.update_one(
        {"id": inv_id, "user_id": user["id"]},
        {"$pull": {"blessings": {"id": blessing_id}}},
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return {"ok": True}


# Guest lists are only ever changed one entry at a time, in a single database
# operation. Reading the list, editing it and writing it all back would lose
# replies that arrive in between.
@api_router.post("/public/{share_id}/rsvp")
async def public_rsvp(share_id: str, body: RSVPIn):
    email = body.email.lower()
    now = _now_iso()
    reply = {"status": body.status, "responded_at": now}
    if body.note:
        reply["note"] = body.note
    if body.name:
        reply["name"] = body.name
    changes = {f"guests.$.{k}": v for k, v in reply.items()}
    new_guest = {
        "id": uuid.uuid4().hex[:8],
        "name": body.name or email.split("@")[0],
        "email": email,
        "status": body.status,
        "note": body.note or "",
        "invited_at": None,
        "responded_at": now,
        "source": "public",
    }
    # The second pass covers the same guest being added between the two updates.
    for _ in range(2):
        res = await db.invitations.update_one(
            {"share_id": share_id, "guests.email": email},
            {"$set": {**changes, "updated_at": now}},
        )
        if res.matched_count:
            return {"success": True, "status": body.status}
        res = await db.invitations.update_one(
            {"share_id": share_id, "guests.email": {"$ne": email}},
            {"$push": {"guests": new_guest}, "$set": {"updated_at": now}},
        )
        if res.matched_count:
            return {"success": True, "status": body.status}
    if not await db.invitations.find_one({"share_id": share_id}, {"_id": 0, "id": 1}):
        raise HTTPException(status_code=404, detail="Invitation not found")
    raise HTTPException(status_code=503, detail="Couldn't save your reply. Please try again.")


@api_router.get("/invitations/{inv_id}/guests")
async def list_guests(inv_id: str, user: dict = Depends(get_current_user)):
    inv = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0, "guests": 1})
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return inv.get("guests", [])


@api_router.post("/invitations/{inv_id}/guests")
async def add_guests(inv_id: str, body: GuestBulkIn, user: dict = Depends(get_current_user)):
    # Retried if one of these guests replies or is added while we're working.
    for _ in range(5):
        inv = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0, "guests": 1})
        if inv is None:
            raise HTTPException(status_code=404, detail="Invitation not found")
        guests = inv.get("guests", [])
        existing = {g["email"].lower() for g in guests}
        added = []
        for g in body.guests:
            em = g.email.lower()
            if em in existing:
                continue
            existing.add(em)
            added.append({
                "id": uuid.uuid4().hex[:8],
                "name": g.name,
                "email": em,
                "status": "pending",
                "invited_at": None,
                "responded_at": None,
                "source": "manual",
            })
        if not added:
            return {"added": [], "total": len(guests)}
        res = await db.invitations.update_one(
            {"id": inv_id, "user_id": user["id"], "guests.email": {"$nin": [g["email"] for g in added]}},
            {"$push": {"guests": {"$each": added}}, "$set": {"updated_at": _now_iso()}},
        )
        if res.matched_count:
            return {"added": added, "total": len(guests) + len(added)}
    raise HTTPException(status_code=503, detail="The guest list is busy. Please try again.")


@api_router.delete("/invitations/{inv_id}/guests/{guest_id}")
async def remove_guest(inv_id: str, guest_id: str, user: dict = Depends(get_current_user)):
    res = await db.invitations.update_one(
        {"id": inv_id, "user_id": user["id"]},
        {"$pull": {"guests": {"id": guest_id}}, "$set": {"updated_at": _now_iso()}},
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return {"success": True}


@api_router.get("/invitations/{inv_id}/analytics")
async def analytics(inv_id: str, user: dict = Depends(get_current_user)):
    inv = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0})
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found")
    views = inv.get("views", [])
    unique = len({v.get("ip_hash") for v in views if v.get("ip_hash")})
    guests = inv.get("guests", [])
    counts = {"yes": 0, "no": 0, "maybe": 0, "pending": 0}
    for g in guests:
        counts[g.get("status", "pending")] = counts.get(g.get("status", "pending"), 0) + 1
    # Last 30 days by day
    from collections import Counter
    by_day = Counter()
    for v in views:
        try:
            d = v.get("at", "")[:10]
            if d:
                by_day[d] += 1
        except Exception:
            pass
    return {
        "views_total": len(views),
        "views_unique": unique,
        "views_by_day": sorted([{"day": d, "count": c} for d, c in by_day.items()], key=lambda x: x["day"]),
        "guests_total": len(guests),
        "rsvp_counts": counts,
    }


# --------------------------------------------------------------------------
# 7. Email (Resend)
# --------------------------------------------------------------------------
def _render_email_html(inv: dict, invite_url: str, custom_message: str = "") -> str:
    title = inv.get("title", "You're invited")
    subtitle = inv.get("subtitle", "")
    date_text = inv.get("date_text", "")
    venue = inv.get("venue", "")
    message = custom_message or inv.get("message", "You are cordially invited to our celebration.")
    accent = inv.get("accent_color", "#D97757")
    hero = inv.get("background_data") or inv.get("background_url") or ""
    hero_html = (
        f'<img src="{hero}" width="600" style="width:100%;max-width:600px;display:block;border:0;" />'
        if hero and hero.startswith("http") else ""
    )
    return f"""<!doctype html><html><body style="margin:0;background:#FAF9F6;font-family:Georgia,serif;color:#1A1A1A;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF9F6;padding:40px 20px;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #E5E5E0;border-radius:16px;overflow:hidden;max-width:600px;">
      {'<tr><td>' + hero_html + '</td></tr>' if hero_html else ''}
      <tr><td style="padding:40px 40px 32px;text-align:center;">
        <div style="letter-spacing:0.32em;text-transform:uppercase;font-size:11px;color:{accent};">You're invited</div>
        <h1 style="font-family:Georgia,serif;font-size:42px;margin:16px 0 8px;font-weight:400;">{title}</h1>
        {f'<p style="font-style:italic;color:#5C5C5C;margin:0 0 24px;">{subtitle}</p>' if subtitle else ''}
        <div style="height:1px;background:{accent};width:60px;margin:24px auto;"></div>
        <p style="font-size:15px;line-height:1.7;color:#333;margin:0 0 24px;">{message}</p>
        {f'<div style="letter-spacing:0.15em;font-size:13px;color:#1A1A1A;margin:16px 0;">{date_text.upper()}</div>' if date_text else ''}
        {f'<div style="font-size:14px;color:#5C5C5C;margin:0 0 24px;">{venue}</div>' if venue else ''}
        <a href="{invite_url}" style="display:inline-block;background:#1A1A1A;color:#ffffff;padding:14px 28px;border-radius:999px;text-decoration:none;font-size:14px;letter-spacing:0.15em;text-transform:uppercase;margin-top:16px;">Open your invitation</a>
        <p style="color:#8b8b8b;font-size:12px;margin-top:32px;">Or copy this link: <br/><span style="color:{accent};">{invite_url}</span></p>
      </td></tr>
    </table>
    <p style="color:#8b8b8b;font-size:11px;margin-top:24px;">Sent with love via InviteCraft</p>
  </td></tr>
</table></body></html>"""


def _send_via_resend(to: str, subject: str, html: str) -> tuple[bool, str]:
    if not RESEND_API_KEY:
        return False, "RESEND_API_KEY not configured"
    try:
        import resend
        resend.api_key = RESEND_API_KEY
        result = resend.Emails.send({
            "from": SENDER_EMAIL,
            "to": [to],
            "subject": subject,
            "html": html,
        })
        return True, str(result.get("id", ""))
    except Exception as e:
        logger.error("Resend send failed: %s", e)
        return False, str(e)


@api_router.post("/invitations/{inv_id}/send-invites")
async def send_invites(
    inv_id: str, body: SendInvitesRequest, user: dict = Depends(get_current_user)
):
    inv = await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0})
    if not inv:
        raise HTTPException(status_code=404, detail="Invitation not found")
    if not RESEND_API_KEY:
        raise HTTPException(
            status_code=400,
            detail="Email sending isn't configured yet. Add RESEND_API_KEY in backend/.env and restart.",
        )
    guests = inv.get("guests", [])
    targets = guests
    if body.guest_ids:
        wanted = set(body.guest_ids)
        targets = [g for g in guests if g.get("id") in wanted]
    if not targets:
        raise HTTPException(status_code=400, detail="No guests to send to")

    base = APP_PUBLIC_BASE or ""
    invite_url = f"{base}/i/{inv['share_id']}"
    subject = body.subject or f"You're invited: {inv.get('title', 'Our celebration')}"
    html = _render_email_html(inv, invite_url, body.message or "")

    sent = 0
    failed = []
    for g in targets:
        ok, info = await asyncio.to_thread(_send_via_resend, g["email"], subject, html)
        if ok:
            # Only this guest's "invited" fields: replies may arrive while we send.
            await db.invitations.update_one(
                {"id": inv_id, "guests.id": g["id"]},
                {"$set": {"guests.$.invited_at": _now_iso(), "guests.$.last_send_id": info}},
            )
            sent += 1
        else:
            failed.append({"email": g["email"], "error": info})

    await db.invitations.update_one({"id": inv_id}, {"$set": {"updated_at": _now_iso()}})
    return {"sent": sent, "failed": failed, "total_targets": len(targets)}


# --------------------------------------------------------------------------
# 8. File uploads (photos + audio)
# --------------------------------------------------------------------------
ALLOWED_IMAGE = {"image/jpeg", "image/png", "image/webp", "image/gif"}
ALLOWED_AUDIO = {"audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/x-m4a", "audio/mp4"}
MAX_IMAGE = 6 * 1024 * 1024  # 6MB
MAX_AUDIO = 12 * 1024 * 1024  # 12MB
# Short opening videos for premium invites (e.g. a 3D or AI-made clip).
ALLOWED_VIDEO = {"video/mp4", "video/webm", "video/quicktime"}
MAX_VIDEO = 40 * 1024 * 1024  # 40MB


async def _do_upload(
    file: UploadFile, user: dict, kind: str, allowed: set[str], max_size: int
) -> dict:
    data = await file.read()
    if len(data) > max_size:
        raise HTTPException(status_code=413, detail=f"File too large (max {max_size // 1024 // 1024}MB)")
    ct = file.content_type or "application/octet-stream"
    if ct not in allowed:
        raise HTTPException(status_code=415, detail=f"Unsupported content type: {ct}")
    ext = (file.filename or "").rsplit(".", 1)[-1].lower() if file.filename and "." in file.filename else "bin"
    return await _store_file(user, kind, data, ct, ext, file.filename)


async def _store_file(user: dict, kind: str, data: bytes, ct: str, ext: str, filename: Optional[str]) -> dict:
    """Save bytes to object storage and register them as one of the user's files."""
    path = f"{APP_NAME}/uploads/{user['id']}/{kind}/{uuid.uuid4().hex}.{ext}"
    try:
        result = await asyncio.to_thread(put_object, path, data, ct)
    except Exception as e:
        logger.exception("Upload failed")
        raise HTTPException(status_code=502, detail=f"Storage error: {e}")
    record = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "kind": kind,
        "storage_path": result["path"],
        "original_filename": filename,
        "content_type": ct,
        "size": result.get("size", len(data)),
        "is_deleted": False,
        "created_at": _now_iso(),
    }
    await db.files.insert_one(record)
    return {"id": record["id"], "path": record["storage_path"], "content_type": ct, "size": record["size"]}


@api_router.post("/upload/photo")
async def upload_photo(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    return await _do_upload(file, user, "photo", ALLOWED_IMAGE, MAX_IMAGE)


@api_router.post("/upload/audio")
async def upload_audio(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    return await _do_upload(file, user, "audio", ALLOWED_AUDIO, MAX_AUDIO)


@api_router.post("/upload/video")
async def upload_video(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    return await _do_upload(file, user, "video", ALLOWED_VIDEO, MAX_VIDEO)


@api_router.get("/files/{path:path}")
async def download_file(
    path: str,
    authorization: Optional[str] = Header(None),
    auth: Optional[str] = Query(None),
):
    """Files are user-scoped. Owner needs a valid token (via header or ?auth=)."""
    record = await db.files.find_one({"storage_path": path, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    # Public curated presets are always readable.
    if record.get("is_public_preset"):
        pass
    else:
        # If the file is referenced by any published invitation of any kind,
        # it's public-readable (needed for public share links).
        referenced = await db.invitations.find_one({
            "$or": [
                {"photos.url": {"$regex": path}},
                {"music_url": {"$regex": path}},
                {"video_url": {"$regex": path}},
            ]
        }, {"_id": 0, "id": 1})
        if not referenced:
            # Otherwise require auth (owner only)
            user = await _get_user_from_query_or_header(authorization, auth)
            if user["id"] != record["user_id"]:
                raise HTTPException(status_code=403, detail="Forbidden")
    try:
        data, ct = await asyncio.to_thread(get_object, path)
    except Exception as e:
        logger.exception("File download failed")
        raise HTTPException(status_code=502, detail=f"Storage error: {e}")
    return Response(content=data, media_type=record.get("content_type") or ct or "application/octet-stream")


# --------------------------------------------------------------------------
# 8b. Stock photos — free photos for the editor's "Photos on canvas"
# --------------------------------------------------------------------------
# Pixabay is used when PIXABAY_API_KEY is set, otherwise Pexels (PEXELS_API_KEY).
# Pixabay doesn't allow permanent hotlinking, so a picked photo is copied into our own
# storage (POST /stock-photos/import) before it goes on the card. Pexels URLs may be
# used directly.
PIXABAY_API_KEY = os.environ.get("PIXABAY_API_KEY", "").strip()
PEXELS_API_KEY = os.environ.get("PEXELS_API_KEY", "").strip()
STOCK_PROVIDER = "pixabay" if PIXABAY_API_KEY else ("pexels" if PEXELS_API_KEY else "")
_STOCK_TTL_SECONDS = 24 * 3600  # Pixabay requires caching searches for 24 hours
_stock_cache: Dict[tuple, tuple] = {}  # (query, page, per_page) -> (expires_at, payload)
_IMPORT_HOSTS = ("pixabay.com", "cdn.pixabay.com")


def _pixabay_search(query: str, page: int, per_page: int, kind: str = "photo", curated: bool = False) -> dict:
    import requests as _req
    params = {"key": PIXABAY_API_KEY, "q": query, "image_type": kind, "safesearch": "true",
              "order": "popular", "min_width": 800, "page": page, "per_page": per_page}
    if curated:
        params["editors_choice"] = "true"  # Pixabay's hand-picked, higher-quality images
    resp = _req.get("https://pixabay.com/api/", params=params, timeout=15)
    resp.raise_for_status()
    raw = resp.json()
    return {
        "photos": [
            {
                "id": h["id"],
                "thumb": h["webformatURL"].replace("_640", "_340"),
                "url": h.get("largeImageURL") or h["webformatURL"],
                "alt": h.get("tags") or "",
                "photographer": h.get("user") or "",
                "photographer_url": f"https://pixabay.com/users/{h.get('user', '')}-{h.get('user_id', '')}/",
                "page_url": h.get("pageURL") or "",
                "avg_color": "#E7E5E4",
                "import": True,
            }
            for h in raw.get("hits", [])
        ],
        "has_more": page * per_page < int(raw.get("totalHits") or 0),
    }


def _pexels_search(query: str, page: int, per_page: int, kind: str = "photo", curated: bool = False) -> dict:
    import requests as _req
    resp = _req.get(
        "https://api.pexels.com/v1/search",
        params={"query": query, "page": page, "per_page": per_page},
        headers={"Authorization": PEXELS_API_KEY},
        timeout=15,
    )
    resp.raise_for_status()
    raw = resp.json()
    return {
        "photos": [
            {
                "id": p["id"],
                "thumb": p["src"]["medium"],
                "url": p["src"]["large"],
                "alt": p.get("alt") or "",
                "photographer": p.get("photographer") or "",
                "photographer_url": p.get("photographer_url") or "",
                "page_url": p.get("url") or "",
                "avg_color": p.get("avg_color") or "#E7E5E4",
                "import": False,
            }
            for p in raw.get("photos", [])
        ],
        "has_more": bool(raw.get("next_page")),
    }


def _upstream_error(e: Exception, what: str) -> HTTPException:
    status = getattr(getattr(e, "response", None), "status_code", None)
    if status == 429:
        return HTTPException(status_code=429, detail="Photo search is busy right now. Please try again shortly.")
    logger.exception("%s failed", what)
    return HTTPException(status_code=502, detail=f"{what} failed. Please try again.")


@api_router.get("/stock-photos")
async def stock_photos(
    query: str = Query(..., min_length=1, max_length=80),
    page: int = Query(1, ge=1, le=50),
    per_page: int = Query(24, ge=3, le=40),
    kind: str = Query("photo", pattern="^(photo|illustration)$"),
    curated: bool = Query(False),
    user: dict = Depends(get_current_user),
):
    """Search free stock photos on the user's behalf so the API key stays on the server.

    `kind` picks photos or illustrations, and `curated` asks for Pixabay's Editor's Choice
    (both Pixabay only). A curated first page with too few results falls back to all
    results; the response's `curated` says which mode was used, for later pages."""
    if not STOCK_PROVIDER:
        raise HTTPException(status_code=503, detail="Photo search isn't configured yet (missing PIXABAY_API_KEY).")
    key = (query.strip().lower(), page, per_page, kind, curated)
    now = datetime.now(timezone.utc).timestamp()
    cached = _stock_cache.get(key)
    if cached and cached[0] > now:
        return cached[1]
    search = _pixabay_search if STOCK_PROVIDER == "pixabay" else _pexels_search
    try:
        result = await asyncio.to_thread(search, key[0], page, per_page, kind, curated)
        if curated and page == 1 and len(result["photos"]) < 6:
            curated = False
            result = await asyncio.to_thread(search, key[0], page, per_page, kind, False)
    except Exception as e:
        raise _upstream_error(e, "Photo search")
    payload = {**result, "page": page, "provider": STOCK_PROVIDER, "curated": curated}
    if len(_stock_cache) > 500:
        _stock_cache.clear()
    _stock_cache[key] = (now + _STOCK_TTL_SECONDS, payload)
    return payload


class StockImportRequest(BaseModel):
    url: str


def _download_stock(url: str) -> tuple:
    import requests as _req
    resp = _req.get(url, timeout=30, stream=True)
    resp.raise_for_status()
    ct = (resp.headers.get("Content-Type") or "").split(";")[0].strip()
    data = resp.raw.read(MAX_IMAGE + 1, decode_content=True)
    return data, ct


@api_router.post("/stock-photos/import")
async def import_stock_photo(req: StockImportRequest, user: dict = Depends(get_current_user)):
    """Copy a picked Pixabay photo into our storage; returns the same shape as /upload/photo."""
    from urllib.parse import urlparse
    host = (urlparse(req.url).hostname or "").lower()
    if urlparse(req.url).scheme != "https" or host not in _IMPORT_HOSTS:
        raise HTTPException(status_code=400, detail="Only photos from the photo search can be imported.")
    try:
        data, ct = await asyncio.to_thread(_download_stock, req.url)
    except Exception as e:
        raise _upstream_error(e, "Photo import")
    if len(data) > MAX_IMAGE:
        raise HTTPException(status_code=413, detail="Photo is too large.")
    if ct not in ALLOWED_IMAGE:
        raise HTTPException(status_code=415, detail=f"Unsupported content type: {ct}")
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(ct, "jpg")
    return await _store_file(user, "photo", data, ct, ext, f"stock-{host}.{ext}")


# --------------------------------------------------------------------------
# 9. AI copywriter (Google Gemini, free tier)
# --------------------------------------------------------------------------
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
# Preferred models, fastest/most available first. Short invitation copy
# doesn't need the big "thinking" models, so Lite models lead. Names missing
# from the key's model list are skipped; other Flash models are tried after.
GEMINI_PREFERRED = [m for m in dict.fromkeys([
    os.environ.get("GEMINI_MODEL", "").strip(),
    "gemini-3.5-flash-lite",
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.5-flash",
    "gemini-flash-latest",
]) if m]
_GEMINI_MAX_MODELS = 5          # models tried per request
_GEMINI_TIMEOUT = 15            # seconds per model call
_GEMINI_BUDGET = 38             # seconds for the whole request
_GEMINI_BUSY_COOLDOWN = 120     # skip a model this long after a 503/429/timeout
_GEMINI_LIST_TTL = 6 * 3600     # re-read the key's model list every 6 hours
_GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta"
_GEMINI_URL = _GEMINI_BASE + "/models/{model}:generateContent"
_gemini_state: Dict[str, Any] = {
    "available": None, "listed_at": 0.0, "last_good": None,
    "retired": set(),      # models Google says are gone for this key (404)
    "busy_until": {},      # model -> time before which we skip it
    "no_thinking_cfg": set(),  # models that reject thinkingConfig
}


def _gemini_mark_busy(model: str) -> None:
    _gemini_state["busy_until"][model] = time.time() + _GEMINI_BUSY_COOLDOWN


def _gemini_available_models() -> Optional[List[str]]:
    """Names of text models this key can call (cached). None if the list can't be read."""
    import requests as _req
    now = time.time()
    if _gemini_state["available"] is not None and now - _gemini_state["listed_at"] < _GEMINI_LIST_TTL:
        return _gemini_state["available"]
    try:
        resp = _req.get(f"{_GEMINI_BASE}/models", headers={"x-goog-api-key": GEMINI_API_KEY},
                        params={"pageSize": 1000}, timeout=15)
        resp.raise_for_status()
        names = [m.get("name", "").removeprefix("models/") for m in resp.json().get("models", [])
                 if "generateContent" in m.get("supportedGenerationMethods", [])]
    except Exception as e:
        logger.error("Couldn't read the Gemini model list: %s", e)
        return _gemini_state["available"]
    logger.info("Gemini text models available to this key: %s", names)
    _gemini_state.update(available=names, listed_at=now)
    return names


def _gemini_candidates() -> List[str]:
    """Ordered models to try: the last one that worked, the preferred list, then other Flash models."""
    available = _gemini_available_models()
    skip = ("image", "tts", "audio", "live", "transcribe", "embedding", "omni", "banana")
    if available is None:
        ordered = list(GEMINI_PREFERRED)
    else:
        extra = [n for n in available if "flash" in n and not any(k in n for k in skip)]
        # Full Flash models before Lite ones; among those, newest version first.
        def rank(n):
            ver = tuple(int(x) for x in re.findall(r"\d+", n.split("flash")[0])) or (0,)
            return ("lite" in n, "preview" in n, tuple(-v for v in ver))
        extra.sort(key=rank)
        ordered = [m for m in GEMINI_PREFERRED if m in available] + extra
    if _gemini_state["last_good"]:
        ordered.insert(0, _gemini_state["last_good"])
    ordered = [m for m in dict.fromkeys(ordered) if m not in _gemini_state["retired"]]
    now = time.time()
    ready = [m for m in ordered if _gemini_state["busy_until"].get(m, 0) <= now]
    cooling = [m for m in ordered if m not in ready]
    # Models on cooldown go last rather than disappearing, in case all are busy.
    return (ready + cooling)[:_GEMINI_MAX_MODELS]


_AI_SYSTEM = (
    "You are InviteCraft's copywriter. You write short, elegant invitation copy. "
    "Match the tone to the event and vibe. Be warm, concise, and free of cliches. "
    "Use any names, dates or places from the user's context exactly as given; never invent them."
)

_AI_TEXT_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "title": {"type": "STRING", "description": "2-4 word hero title"},
        "subtitle": {"type": "STRING", "description": "One-line elegant subtitle"},
        "message": {"type": "STRING", "description": "2-3 sentence invitation body"},
    },
    "required": ["title", "subtitle", "message"],
    "propertyOrdering": ["title", "subtitle", "message"],
}


class _GeminiError(Exception):
    def __init__(self, status: int, detail: str):
        super().__init__(detail)
        self.status = status
        self.detail = detail


def _gemini_generate(prompt: str) -> dict:
    """Calls Gemini's REST API (blocking; run in a thread). Returns the parsed JSON copy.
    Busy (429/5xx) or unknown (404) models are skipped in favour of the next candidate."""
    import requests as _req
    def body_for(model: str, thinking: bool) -> dict:
        gen = {
            "temperature": 0.9,
            "maxOutputTokens": 8192,
            "responseMimeType": "application/json",
            "responseSchema": _AI_TEXT_SCHEMA,
        }
        if thinking:
            # Short copy doesn't need deep reasoning; low thinking is much faster.
            gen["thinkingConfig"] = {"thinkingLevel": "low"}
        return {
            "systemInstruction": {"parts": [{"text": _AI_SYSTEM}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": gen,
        }
    last: Optional[_GeminiError] = None
    saw_quota = False
    started = time.time()
    for model in _gemini_candidates():
        remaining = _GEMINI_BUDGET - (time.time() - started)
        if remaining < 4:
            break  # keep the whole request under the browser's patience
        use_thinking = model.startswith("gemini-3") and model not in _gemini_state["no_thinking_cfg"]
        resp = None
        for _ in range(2):
            try:
                resp = _req.post(
                    _GEMINI_URL.format(model=model),
                    headers={"x-goog-api-key": GEMINI_API_KEY, "Content-Type": "application/json"},
                    json=body_for(model, use_thinking),
                    timeout=min(_GEMINI_TIMEOUT, remaining),
                )
            except _req.RequestException as e:
                logger.warning("Gemini %s request error: %s", model, e)
                resp = None
                break
            if resp.status_code == 400 and use_thinking and "thinking" in resp.text.lower():
                # This model doesn't accept thinkingLevel; remember and retry without it.
                _gemini_state["no_thinking_cfg"].add(model)
                use_thinking = False
                continue
            break
        if resp is None:
            _gemini_mark_busy(model)
            last = _GeminiError(502, "The AI service is slow right now. Please try again in a minute.")
            continue
        if resp.status_code != 200:
            # Record Google's own error text so failures can be diagnosed from the logs.
            logger.warning("Gemini %s returned HTTP %s: %s", model, resp.status_code, resp.text[:500])
        if resp.status_code in (401, 403) or (resp.status_code == 400 and "API key" in resp.text):
            raise _GeminiError(503, "The AI service rejected the request. Check GEMINI_API_KEY on the server.")
        if resp.status_code == 429:
            # Free-tier limits are per model, so another model may still have quota.
            saw_quota = True
            _gemini_mark_busy(model)
            last = _GeminiError(429, "The free AI quota is used up for now. Please try again in a minute.")
            continue
        if resp.status_code == 404:
            _gemini_state["retired"].add(model)  # don't try it again until restart
            last = _GeminiError(502, f"AI model {model} isn't available (Google 404).")
            continue
        if resp.status_code >= 500:
            _gemini_mark_busy(model)
            last = _GeminiError(502, f"The AI service is busy right now (Google {resp.status_code}). Please try again in a minute.")
            continue
        if resp.status_code != 200:
            last = _GeminiError(502, f"The AI service returned an error (Google {resp.status_code}).")
            continue
        data = resp.json()
        cand = (data.get("candidates") or [{}])[0]
        parts = (cand.get("content") or {}).get("parts") or []
        text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
        if not text:
            reason = cand.get("finishReason") or (data.get("promptFeedback") or {}).get("blockReason")
            if reason in ("SAFETY", "BLOCKLIST", "PROHIBITED_CONTENT"):
                raise _GeminiError(422, "The AI couldn't write copy for that request. Try rewording the context.")
            logger.warning("Gemini %s returned no text (finishReason=%s)", model, reason)
            last = _GeminiError(502, "AI returned an empty response. Please try again.")
            continue
        try:
            out = json.loads(text)
        except ValueError:
            logger.error("Gemini returned non-JSON output from %s: %s", model, text[:200])
            last = _GeminiError(502, "AI returned an unexpected response. Please try again.")
            continue
        if _gemini_state["last_good"] != model:
            logger.info("Gemini model in use: %s", model)
        _gemini_state["last_good"] = model
        _gemini_state["busy_until"].pop(model, None)
        logger.info("Gemini %s answered in %.1fs", model, time.time() - started)
        return out
    if saw_quota and (last is None or last.status != 429):
        last = _GeminiError(429, "The free AI quota is used up for now. Please try again in a minute.")
    raise last or _GeminiError(502, "AI text generation failed.")


_AI_OCCASIONS = {
    "engagement": "engagement (ring ceremony) before a wedding",
    "haldi": "haldi ceremony before a wedding (turmeric blessing, playful and festive)",
    "mehendi": "mehendi (henna) celebration before a wedding",
    "sangeet": "sangeet night before a wedding (music and dance)",
    "reception": "wedding reception after the marriage",
    "naming": "baby naming ceremony (namakaranam / naamkaran)",
    "upanayanam": "upanayanam (sacred thread ceremony) of a boy",
    "satyanarayana": "Sri Satyanarayana Swamy pooja / vratam at home",
}

_AI_LANGUAGES = {
    "te": "Telugu (తెలుగు script)",
    "hi": "Hindi (Devanagari script)",
    "ta": "Tamil (தமிழ் script)",
}


@api_router.post("/ai/generate-text")
async def ai_generate_text(req: AITextRequest, user: dict = Depends(get_current_user)):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="AI copywriter isn't configured yet (missing GEMINI_API_KEY).")
    event = _AI_OCCASIONS.get(req.occasion) or f"{req.event_type.replace('_', ' ')} event"
    prompt = (
        f"Write invitation copy for a {event}.\n"
        f"Vibe: {req.vibe}.\n"
        f"Additional context: {req.details.strip() or 'none'}."
    )
    lang = _AI_LANGUAGES.get(req.language)
    if lang:
        prompt += (
            f"\nWrite the title, subtitle and message entirely in {lang}. "
            "Write people's and places' names in that script too (transliterate them), "
            "keep numbers and dates as digits, and use the warm, respectful phrasing "
            "traditionally used on printed invitations in that language."
        )
    try:
        out = await asyncio.to_thread(_gemini_generate, prompt)
    except _GeminiError as e:
        raise HTTPException(status_code=e.status, detail=e.detail)
    return {k: str(out.get(k, "")).strip() for k in ("title", "subtitle", "message")}


# --------------------------------------------------------------------------
# 10. App wiring
# --------------------------------------------------------------------------
# -------- Curated music preset seeding (self-hosted on object storage) ----
CURATED_PRESETS = [
    {"id": "piano",     "label": "Ambient Piano",      "category": "generic",
     "source": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"},
    {"id": "elegant",   "label": "Elegant Strings",    "category": "generic",
     "source": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3"},
    {"id": "cinematic", "label": "Cinematic",          "category": "generic",
     "source": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3"},
    {"id": "uplifting", "label": "Uplifting",          "category": "generic",
     "source": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"},
    # Wikimedia Commons — public domain / CC / CC0.
    # We use Special:FilePath which redirects to the current file URL.
    {"id": "sitar",         "label": "Sitar (Raga Yaman)",  "category": "indian",
     "source": "https://commons.wikimedia.org/wiki/Special:FilePath/Sitar_sample_yaman.ogg"},
    {"id": "bell",          "label": "Ceremonial Bell",     "category": "indian",
     "source": "https://commons.wikimedia.org/wiki/Special:FilePath/Synthetic_bell_sound.ogg"},
    {"id": "temple_bell",   "label": "Temple Bell",         "category": "indian",
     "source": "https://commons.wikimedia.org/wiki/Special:FilePath/Sound_Effect_-_Door_Bell.ogg"},
]

_MIME_BY_EXT = {"mp3": "audio/mpeg", "ogg": "audio/ogg", "wav": "audio/wav", "m4a": "audio/mp4"}


def _seed_one_preset(preset: dict) -> Optional[dict]:
    """Download source URL and upload to object storage. Returns preset record or None on failure."""
    try:
        import requests as _req
        headers = {
            "User-Agent": "InviteCraftBot/1.0 (https://invitecraft.example; contact@invitecraft.example)",
            "Accept": "*/*",
        }
        resp = _req.get(preset["source"], timeout=45, headers=headers, allow_redirects=True)
        resp.raise_for_status()
        data = resp.content
        if len(data) < 1024 or len(data) > 15 * 1024 * 1024:
            logger.warning("Preset %s size %s out of range", preset["id"], len(data))
            return None
        # Use the final URL after redirects to determine the file extension
        final_url = resp.url or preset["source"]
        ext = final_url.rsplit(".", 1)[-1].lower().split("?")[0]
        if ext not in _MIME_BY_EXT:
            ext = "mp3"
        content_type = _MIME_BY_EXT[ext]
        path = f"{APP_NAME}/presets/audio/{preset['id']}.{ext}"
        result = put_object(path, data, content_type)
        return {
            "id": preset["id"],
            "label": preset["label"],
            "category": preset["category"],
            "storage_path": result["path"],
            "content_type": content_type,
            "size": len(data),
            "created_at": _now_iso(),
        }
    except Exception as e:
        logger.warning("Preset %s seed failed: %s", preset["id"], e)
        return None


async def _seed_music_presets():
    """Idempotent — only seeds presets missing from DB.
    Registers each in db.files so the /api/files endpoint can serve them publicly
    when they are referenced by any invitation's music_url."""
    try:
        for preset in CURATED_PRESETS:
            existing = await db.music_presets.find_one({"id": preset["id"]}, {"_id": 0})
            if existing and existing.get("storage_path"):
                continue
            record = await asyncio.to_thread(_seed_one_preset, preset)
            if not record:
                continue
            await db.music_presets.update_one(
                {"id": record["id"]},
                {"$set": record},
                upsert=True,
            )
            # Register as a "system" file so /api/files can serve it.
            # We tag it with a magic user_id so ownership checks can be bypassed
            # when path is referenced by an invitation (public music).
            file_id = str(uuid.uuid4())
            await db.files.update_one(
                {"storage_path": record["storage_path"]},
                {"$setOnInsert": {
                    "id": file_id,
                    "user_id": "__system__",
                    "kind": "audio",
                    "storage_path": record["storage_path"],
                    "original_filename": f"{record['id']}.{record['storage_path'].rsplit('.', 1)[-1]}",
                    "content_type": record["content_type"],
                    "size": record["size"],
                    "is_deleted": False,
                    "is_public_preset": True,
                    "created_at": _now_iso(),
                }},
                upsert=True,
            )
            logger.info("Seeded music preset: %s", record["id"])
    except Exception as e:
        logger.exception("Music preset seeding failed: %s", e)


@api_router.get("/music-presets")
async def music_presets():
    cursor = db.music_presets.find({}, {"_id": 0}).sort("category", 1)
    presets = await cursor.to_list(50)
    return presets


@api_router.get("/")
async def root():
    return {"message": "InviteCraft API", "status": "ok", "resend_configured": bool(RESEND_API_KEY), "ai_configured": bool(GEMINI_API_KEY)}


# --------------------------------------------------------------------------
# 11. Client workspaces (for wedding planners and designers)
# --------------------------------------------------------------------------
# A planner groups a family's invitations in a workspace and sends the client
# one review link. The client sees every attached invitation and can approve
# it or ask for changes; the planner sees that feedback on the workspace.
class WorkspaceIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    client_name: str = Field(min_length=1, max_length=120)
    client_email: Optional[str] = Field(default="", max_length=200)
    notes: Optional[str] = Field(default="", max_length=2000)


class ReviewFeedbackIn(BaseModel):
    invitation_id: str = Field(min_length=1, max_length=64)
    status: str = Field(pattern="^(approved|changes)$")
    comment: Optional[str] = Field(default="", max_length=1000)
    name: Optional[str] = Field(default="", max_length=80)


MAX_FEEDBACK = 300
# Fields a client needs to see an invitation; never the guest list or views.
_REVIEW_HIDDEN = {"_id": 0, "user_id": 0, "guests": 0, "views": 0, "blessings": 0}


async def _owned_workspace(ws_id: str, user: dict) -> dict:
    ws = await db.workspaces.find_one({"id": ws_id, "user_id": user["id"], "archived": {"$ne": True}}, {"_id": 0})
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return ws


@api_router.get("/workspaces")
async def list_workspaces(user: dict = Depends(get_current_user)):
    cursor = db.workspaces.find({"user_id": user["id"], "archived": {"$ne": True}}, {"_id": 0, "user_id": 0})
    items = await cursor.sort("created_at", -1).to_list(200)
    for ws in items:
        ws.setdefault("invitation_ids", [])
        ws["feedback"] = list(reversed(ws.get("feedback") or []))[:50]
    return items


@api_router.post("/workspaces")
async def create_workspace(body: WorkspaceIn, user: dict = Depends(get_current_user)):
    name, client_name = " ".join(body.name.split()), " ".join(body.client_name.split())
    if not name or not client_name:
        raise HTTPException(status_code=422, detail="Please add a workspace name and the client's name.")
    now = _now_iso()
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "name": name,
        "client_name": client_name,
        "client_email": (body.client_email or "").strip(),
        "notes": (body.notes or "").strip(),
        "invitation_ids": [],
        "review_token": uuid.uuid4().hex,
        "feedback": [],
        "archived": False,
        "created_at": now,
        "updated_at": now,
    }
    await db.workspaces.insert_one(doc)
    doc.pop("user_id", None)
    return _clean(doc)


@api_router.delete("/workspaces/{ws_id}")
async def archive_workspace(ws_id: str, user: dict = Depends(get_current_user)):
    await _owned_workspace(ws_id, user)
    # Soft archive: the review link stops working, the data is kept.
    await db.workspaces.update_one({"id": ws_id}, {"$set": {"archived": True, "updated_at": _now_iso()}})
    return {"ok": True}


@api_router.post("/workspaces/{ws_id}/invitations/{inv_id}")
async def attach_invitation(ws_id: str, inv_id: str, user: dict = Depends(get_current_user)):
    await _owned_workspace(ws_id, user)
    if not await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0, "id": 1}):
        raise HTTPException(status_code=404, detail="Invitation not found")
    await db.workspaces.update_one({"id": ws_id}, {"$addToSet": {"invitation_ids": inv_id}, "$set": {"updated_at": _now_iso()}})
    return {"ok": True}


@api_router.delete("/workspaces/{ws_id}/invitations/{inv_id}")
async def detach_invitation(ws_id: str, inv_id: str, user: dict = Depends(get_current_user)):
    await _owned_workspace(ws_id, user)
    await db.workspaces.update_one({"id": ws_id}, {"$pull": {"invitation_ids": inv_id}, "$set": {"updated_at": _now_iso()}})
    return {"ok": True}


async def _review_workspace(token: str) -> dict:
    ws = await db.workspaces.find_one({"review_token": token, "archived": {"$ne": True}}, {"_id": 0})
    if not ws:
        raise HTTPException(status_code=404, detail="This review link is no longer active.")
    return ws


@api_router.get("/client-review/{token}")
async def client_review(token: str):
    ws = await _review_workspace(token)
    ids = ws.get("invitation_ids") or []
    invs = await db.invitations.find({"id": {"$in": ids}, "user_id": ws["user_id"]}, _REVIEW_HIDDEN).to_list(50)
    order = {i: n for n, i in enumerate(ids)}
    invs.sort(key=lambda d: order.get(d.get("id"), 0))
    for d in invs:
        d.setdefault("photos", [])
        d.setdefault("effects", [])
    latest = {}
    for f in ws.get("feedback") or []:
        latest[f.get("invitation_id")] = {k: f.get(k) for k in ("status", "comment", "name", "created_at")}
    return {
        "workspace": {k: ws.get(k) for k in ("name", "client_name")},
        "invitations": invs,
        "feedback": latest,
    }


@api_router.post("/client-review/{token}/feedback")
async def client_review_feedback(token: str, body: ReviewFeedbackIn):
    ws = await _review_workspace(token)
    if body.invitation_id not in (ws.get("invitation_ids") or []):
        raise HTTPException(status_code=404, detail="Invitation not found in this review")
    comment = (body.comment or "").strip()
    if body.status == "changes" and not comment:
        raise HTTPException(status_code=422, detail="Please describe the changes you'd like.")
    item = {
        "id": uuid.uuid4().hex[:10],
        "invitation_id": body.invitation_id,
        "status": body.status,
        "comment": comment,
        "name": " ".join((body.name or "").split()) or ws.get("client_name", ""),
        "created_at": _now_iso(),
    }
    await db.workspaces.update_one(
        {"id": ws["id"]},
        {"$push": {"feedback": {"$each": [item], "$slice": -MAX_FEEDBACK}}, "$set": {"updated_at": _now_iso()}},
    )
    return item


# --------------------------------------------------------------------------
# 12. Growth events (first-party funnel counts)
# --------------------------------------------------------------------------
# The frontend sends a few named funnel events (no personal data). Event IDs
# make the write idempotent, so retries and double sends count once.
GROWTH_EVENTS = {
    "landing_page_view", "template_view", "editor_start", "invitation_save",
    "invitation_download", "invitation_share", "public_invite_view", "rsvp_submit",
}
GROWTH_PARAM_KEYS = {"source", "audience", "template_category", "language", "share_method", "file_type", "status"}


class GrowthEventIn(BaseModel):
    event_id: str = Field(min_length=8, max_length=64)
    name: str = Field(max_length=40)
    params: dict = Field(default_factory=dict)


@api_router.post("/growth-events", status_code=202)
async def growth_event(body: GrowthEventIn, authorization: Optional[str] = Header(None)):
    if body.name not in GROWTH_EVENTS:
        raise HTTPException(status_code=422, detail="Unknown event")
    params = {
        k: str(v)[:60]
        for k, v in (body.params or {}).items()
        if k in GROWTH_PARAM_KEYS and isinstance(v, (str, int, float, bool))
    }
    user_id = None
    if authorization and authorization.lower().startswith("bearer "):
        try:
            user_id = _decode_token(authorization[7:]).get("sub")
        except HTTPException:
            user_id = None
    await db.growth_events.update_one(
        {"event_id": body.event_id},
        {"$setOnInsert": {"event_id": body.event_id, "name": body.name, "params": params,
                          "user_id": user_id, "created_at": _now_iso()}},
        upsert=True,
    )
    return {"ok": True}


# --------------------------------------------------------------------------
# 13. Studio: design orders and the "Our work" portfolio
# --------------------------------------------------------------------------
# Families ask the studio to design their invite (POST /orders); each request
# becomes a client workspace for the studio owner. The owner chooses which
# invitations appear publicly on "Our work", with phone numbers hidden.
ORDER_PACKAGES = {"ready": "Ready design", "website": "Premium website", "signature": "Signature"}
ORDER_STATUSES = ("new", "talking", "designing", "delivered")
_PHONE_RE = re.compile(r"\+?\d[\d\s().-]{7,}\d")


class OrderIn(BaseModel):
    package: str = Field(pattern="^(ready|website|signature)$")
    names: str = Field(min_length=1, max_length=120)
    date: str = Field(default="", max_length=80)
    functions: List[str] = Field(default_factory=list, max_length=12)
    language: str = Field(default="", max_length=30)
    style: str = Field(default="", max_length=80)
    style_label: str = Field(default="", max_length=120)
    city: str = Field(default="", max_length=80)
    notes: str = Field(default="", max_length=1500)
    whatsapp: str = Field(min_length=6, max_length=24)
    email: Optional[str] = Field(default="", max_length=200)
    # Honeypot: hidden from people; bots fill it in.
    website: str = Field(default="", max_length=200)


class OrderStatusIn(BaseModel):
    status: str = Field(pattern="^(new|talking|designing|delivered)$")


class PortfolioIn(BaseModel):
    show: bool
    label: str = Field(default="", max_length=80)


async def _studio_owner_ids() -> List[str]:
    if not STUDIO_OWNER_EMAILS:
        return []
    users = await db.users.find({"email": {"$in": list(STUDIO_OWNER_EMAILS)}}, {"_id": 0, "id": 1}).to_list(10)
    return [u["id"] for u in users]


def _clip(v: str, n: int) -> str:
    return " ".join((v or "").split())[:n]


@api_router.post("/orders")
async def create_order(body: OrderIn, request: Request):
    if body.website:  # bot
        return {"ok": True, "reference": uuid.uuid4().hex[:6].upper()}
    owners = await _studio_owner_ids()
    if not owners:
        raise HTTPException(status_code=503, detail="Online ordering isn't open yet. Please message us on Instagram.")
    phone = re.sub(r"\D", "", body.whatsapp)
    if not 8 <= len(phone) <= 15:
        raise HTTPException(status_code=422, detail="Please enter a valid WhatsApp number.")
    ip = _hash_ip(request.client.host if request.client else "")
    since = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
    if await db.workspaces.count_documents({"order.ip_hash": ip, "created_at": {"$gte": since}}) >= 5:
        raise HTTPException(status_code=429, detail="Too many requests. Please try again later or message us on Instagram.")
    names = _clip(body.names, 120)
    pkg = ORDER_PACKAGES[body.package]
    functions = [_clip(f, 40) for f in body.functions if _clip(f, 40)]
    ref = uuid.uuid4().hex[:6].upper()
    order = {
        "reference": ref,
        "package": body.package,
        "date": _clip(body.date, 80),
        "functions": functions,
        "language": _clip(body.language, 30),
        "style": _clip(body.style, 80),
        "style_label": _clip(body.style_label, 120),
        "city": _clip(body.city, 80),
        "notes": (body.notes or "").strip()[:1500],
        "whatsapp": phone,
        "status": "new",
        "ip_hash": ip,
    }
    now = _now_iso()
    await db.workspaces.insert_one({
        "id": str(uuid.uuid4()),
        "user_id": owners[0],
        "name": f"{names} · {pkg}",
        "client_name": names,
        "client_email": (body.email or "").strip()[:200],
        "notes": order["notes"],
        "invitation_ids": [],
        "review_token": uuid.uuid4().hex,
        "feedback": [],
        "archived": False,
        "order": order,
        "created_at": now,
        "updated_at": now,
    })
    return {"ok": True, "reference": ref}


@api_router.patch("/workspaces/{ws_id}/order-status")
async def set_order_status(ws_id: str, body: OrderStatusIn, user: dict = Depends(get_current_user)):
    ws = await _owned_workspace(ws_id, user)
    if not ws.get("order"):
        raise HTTPException(status_code=400, detail="This workspace isn't an order")
    await db.workspaces.update_one({"id": ws_id}, {"$set": {"order.status": body.status, "updated_at": _now_iso()}})
    return {"ok": True, "status": body.status}


def _hide_phone(m: "re.Match") -> str:
    # Only real phone numbers (10+ digits); dates and times are left alone.
    return "" if len(re.sub(r"\D", "", m.group(0))) >= 10 else m.group(0)


def _scrub(value):
    """Hide phone numbers anywhere in an invitation shown publicly (links untouched)."""
    if isinstance(value, str):
        if "/" in value or value.startswith("data:"):
            return value
        out = _PHONE_RE.sub(_hide_phone, value)
        if out == value:
            return value
        # Tidy what's left around a removed number ("Call  for details", "Rao family ·").
        return re.sub(r"\s{2,}", " ", out).strip().strip("·,:|-–").strip()
    if isinstance(value, list):
        return [_scrub(v) for v in value]
    if isinstance(value, dict):
        return {k: _scrub(v) for k, v in value.items()}
    return value


_PORTFOLIO_HIDDEN = {"_id": 0, "user_id": 0, "guests": 0, "views": 0, "blessings": 0, "share_id": 0,
                     "preview_image": 0, "preview_version": 0}


def _portfolio_item(doc: dict) -> dict:
    doc = _scrub(doc)
    doc["rsvp"] = ""
    if isinstance(doc.get("website"), dict):
        doc["website"]["blessings_wall"] = False
    doc.setdefault("photos", [])
    doc.setdefault("effects", [])
    return doc


@api_router.patch("/invitations/{inv_id}/portfolio")
async def set_portfolio(inv_id: str, body: PortfolioIn, user: dict = Depends(get_current_user)):
    if not _is_studio_owner(user.get("email")):
        raise HTTPException(status_code=403, detail="Only the studio account can manage Our work")
    if not await db.invitations.find_one({"id": inv_id, "user_id": user["id"]}, {"_id": 0, "id": 1}):
        raise HTTPException(status_code=404, detail="Invitation not found")
    portfolio = {"show": body.show, "label": _clip(body.label, 80), "updated_at": _now_iso()}
    await db.invitations.update_one({"id": inv_id}, {"$set": {"portfolio": portfolio}})
    return portfolio


@api_router.get("/portfolio")
async def list_portfolio():
    owners = await _studio_owner_ids()
    if not owners:
        return []
    docs = await db.invitations.find(
        {"user_id": {"$in": owners}, "portfolio.show": True}, _PORTFOLIO_HIDDEN
    ).sort("portfolio.updated_at", -1).to_list(60)
    return [_portfolio_item(d) for d in docs]


@api_router.get("/portfolio/{inv_id}")
async def get_portfolio_item(inv_id: str):
    owners = await _studio_owner_ids()
    doc = await db.invitations.find_one(
        {"id": inv_id, "user_id": {"$in": owners}, "portfolio.show": True}, _PORTFOLIO_HIDDEN
    ) if owners else None
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    return _portfolio_item(doc)


async def _ensure_indexes():
    try:
        await db.workspaces.create_index("id", unique=True)
        await db.workspaces.create_index("review_token", unique=True)
        await db.workspaces.create_index([("user_id", 1), ("created_at", -1)])
        await db.growth_events.create_index("event_id", unique=True)
        await db.growth_events.create_index([("name", 1), ("created_at", -1)])
    except Exception as e:
        logger.warning("Index creation failed: %s", e)


@app.on_event("startup")
async def _startup():
    try:
        init_storage()
    except Exception as e:
        logger.warning("Storage init failed at startup: %s", e)
    # Kick off music preset seeding in the background so startup isn't blocked
    asyncio.create_task(_seed_music_presets())
    asyncio.create_task(_ensure_indexes())


@app.on_event("shutdown")
async def _shutdown():
    client.close()


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
