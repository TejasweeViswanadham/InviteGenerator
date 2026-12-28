"""Backend regression checks: guest replies are never lost.

Runs the real FastAPI app against an in-memory MongoDB (mongomock), with a
small delay on every read so overlapping requests really overlap, as they do
with a database on the network. No email is sent. Run from the backend folder:
    python ci/check_rsvp.py
Exits with an error if any check fails.
"""
import asyncio
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.update(MONGO_URL="mongodb://localhost:1", DB_NAME="t", JWT_SECRET="x" * 32, RESEND_API_KEY="fake")
import httpx  # noqa: E402
from mongomock_motor import AsyncMongoMockClient  # noqa: E402

import server  # noqa: E402

ok = bad = 0


def chk(c, m):
    global ok, bad
    print("PASS" if c else "FAIL", m)
    ok += bool(c)
    bad += not c


class SlowReads:
    """The invitations collection, with network-like delay after each read."""
    def __init__(self, coll):
        self._coll = coll

    def __getattr__(self, name):
        return getattr(self._coll, name)

    async def find_one(self, *a, **k):
        doc = await self._coll.find_one(*a, **k)
        await asyncio.sleep(0.05)
        return doc


class SlowDb:
    def __init__(self, db):
        self._db = db
        self.invitations = SlowReads(db.invitations)

    def __getattr__(self, name):
        return getattr(self._db, name)


def fake_send(*_):
    time.sleep(0.2)
    return True, "send-id"


async def main():
    server.db = SlowDb(AsyncMongoMockClient()["t"])
    server._send_via_resend = fake_send
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url="http://t") as c:
        async def account(email):
            r = await c.post("/api/auth/register", json={"email": email, "password": "pw123456", "name": "A"})
            return {"Authorization": "Bearer " + r.json()["token"]}

        owner, other = await account("a@example.com"), await account("b@example.com")
        inv = (await c.post("/api/invitations", json={"title": "T"}, headers=owner)).json()
        base, rsvp = f"/api/invitations/{inv['id']}", f"/api/public/{inv['share_id']}/rsvp"

        async def guests():
            return {g["email"]: g for g in (await c.get(base + "/guests", headers=owner)).json()}

        def reply(email, status="yes", **extra):
            return c.post(rsvp, json={"email": email, "status": status, **extra})

        # Many replies at once
        rs = await asyncio.gather(*[reply(f"n{i}@example.com") for i in range(10)])
        g = await guests()
        chk(all(r.status_code == 200 for r in rs) and len(g) == 10, f"10 replies at once are all saved ({len(g)})")

        # The same guest, twice at once and then changing their mind
        await asyncio.gather(*[reply("Twice@Example.com") for _ in range(5)])
        lst = (await c.get(base + "/guests", headers=owner)).json()
        chk(sum(x["email"] == "twice@example.com" for x in lst) == 1, "double tap adds the guest once")
        await reply("twice@example.com", "no", name="Ravi", note="Sorry!")
        t = (await guests())["twice@example.com"]
        chk((t["status"], t["name"], t["note"]) == ("no", "Ravi", "Sorry!"), "a second reply updates the first")
        await reply("twice@example.com", "maybe")
        t = (await guests())["twice@example.com"]
        chk((t["status"], t["name"], t["note"]) == ("maybe", "Ravi", "Sorry!"), "name and note kept when left out")

        # Replying while the host adds guests
        r, _ = await asyncio.gather(
            c.post(base + "/guests", headers=owner, json={"guests": [
                {"name": "G0", "email": "g0@example.com"}, {"name": "G1", "email": "g1@example.com"},
                {"name": "Again", "email": "G1@example.com"}, {"name": "Known", "email": "n0@example.com"}]}),
            reply("late@example.com"))
        g = await guests()
        chk([x["email"] for x in r.json()["added"]] == ["g0@example.com", "g1@example.com"], "repeats are skipped when adding")
        chk({"g0@example.com", "g1@example.com", "late@example.com"} <= set(g) and len(g) == 14, "reply while adding guests is kept")

        # Replying while invitations are being emailed
        ids = [g["g0@example.com"]["id"], g["g1@example.com"]["id"]]
        sending = asyncio.create_task(c.post(base + "/send-invites", json={"guest_ids": ids}, headers=owner))
        await asyncio.sleep(0.15)
        await asyncio.gather(reply("g0@example.com"), reply("during@example.com"))
        out = (await sending).json()
        g = await guests()
        chk(out["sent"] == 2 and g["g0@example.com"]["status"] == "yes", "reply while emails are sending is kept")
        chk("during@example.com" in g, "new guest replying while emails are sending is kept")
        chk(all(g[f"g{i}@example.com"]["invited_at"] for i in (0, 1)) and not g["n1@example.com"]["invited_at"],
            "only emailed guests are marked invited")

        # Removing a guest while another replies
        await asyncio.gather(c.delete(f"{base}/guests/{ids[1]}", headers=owner), reply("last@example.com"))
        g = await guests()
        chk("g1@example.com" not in g and "last@example.com" in g, "reply while removing a guest is kept")

        # Limits
        chk((await c.delete(f"{base}/guests/{ids[0]}", headers=other)).status_code == 404, "others can't remove guests")
        chk((await c.post(base + "/guests", json={"guests": [{"name": "X", "email": "x@example.com"}]}, headers=other)).status_code == 404,
            "others can't add guests")
        chk((await c.post("/api/public/nope/rsvp", json={"email": "a@example.com", "status": "yes"})).status_code == 404, "unknown invitation 404")
        chk((await reply("ravi@gmail")).status_code == 422, "incomplete email 422")


asyncio.run(main())
print(f"{ok} passed, {bad} failed")
sys.exit(1 if bad else 0)
