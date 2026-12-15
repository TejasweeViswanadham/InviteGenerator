"""Backend regression checks: photo / music / opening-video uploads.

Storage is replaced by a stand-in, so nothing is sent to Cloudinary.
Run from the backend folder:  python ci/check_uploads.py
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.update(MONGO_URL="mongodb://localhost:1", DB_NAME="t", JWT_SECRET="x" * 32)
import server  # noqa: E402
from mongomock_motor import AsyncMongoMockClient  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

server.db = AsyncMongoMockClient()["t"]
server.init_storage = lambda: None
server._seed_music_presets = lambda *a, **k: __import__("asyncio").sleep(0)
stored = []
server.put_object = lambda path, data, ct: (stored.append((path, ct)), {"path": f"https://res.example/{path}", "size": len(data)})[1]

ok = bad = 0


def chk(c, m):
    global ok, bad
    print("PASS" if c else "FAIL", m)
    ok += bool(c)
    bad += not c


with TestClient(server.app) as c:
    r = c.post("/api/auth/register", json={"email": "u@example.com", "password": "pw123456", "name": "U"})
    A = {"Authorization": "Bearer " + r.json()["token"]}
    up = lambda kind, name, data, ct, h=A: c.post(f"/api/upload/{kind}", files={"file": (name, data, ct)}, headers=h)

    chk(up("video", "open.mp4", b"\x00" * 1000, "video/mp4", {}).status_code in (401, 403), "video upload needs login")
    r = up("video", "open.mp4", b"\x00" * 1000, "video/mp4")
    chk(r.status_code == 200 and r.json()["path"].startswith("https://res.example/") and stored[-1][1] == "video/mp4", "mp4 opening video accepted")
    chk(up("video", "open.webm", b"\x00" * 100, "video/webm").status_code == 200, "webm accepted")
    chk(up("video", "open.mov", b"\x00" * 100, "video/quicktime").status_code == 200, "mov accepted")
    chk(up("video", "notes.txt", b"hello", "text/plain").status_code == 415, "other file types refused")
    chk(up("video", "big.mp4", b"\x00" * (40 * 1024 * 1024 + 1), "video/mp4").status_code == 413, "videos over 40 MB refused")
    chk(up("photo", "a.png", b"\x89PNG" + b"\x00" * 100, "image/png").status_code == 200, "photo upload still works")
    chk(up("audio", "a.mp3", b"\x00" * 100, "audio/mpeg").status_code == 200, "music upload still works")

print(f"{ok} passed, {bad} failed")
sys.exit(1 if bad else 0)
