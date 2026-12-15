"""Backend regression checks: workspaces, client review and growth events.

Runs the real FastAPI app against an in-memory MongoDB (mongomock), so no
database, keys or network are needed. Run from the backend folder:
    python ci/check_workspaces.py
Exits with an error if any check fails.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.update(MONGO_URL="mongodb://localhost:1",DB_NAME="t",JWT_SECRET="x"*32)
import server
from mongomock_motor import AsyncMongoMockClient
server.db=AsyncMongoMockClient()["t"]
server.init_storage=lambda:None
server._seed_music_presets=lambda *a,**k: __import__('asyncio').sleep(0)
from fastapi.testclient import TestClient
ok=0;bad=0
def chk(c,m):
    global ok,bad
    print("PASS" if c else "FAIL",m); ok+=bool(c); bad+=not c
with TestClient(server.app) as c:
    def reg(e):
        r=c.post("/api/auth/register",json={"email":e,"password":"pw123456","name":"P"}); return {"Authorization":"Bearer "+r.json()["token"]}
    A=reg("a@example.com"); B=reg("b@example.com")
    inv=c.post("/api/invitations",json={"title":"Meera & Arvind"},headers=A).json()
    inv2=c.post("/api/invitations",json={"title":"Sangeet"},headers=A).json()
    invB=c.post("/api/invitations",json={"title":"B's"},headers=B).json()
    r=c.post("/api/workspaces",json={"name":"Meera wedding","client_name":"Meera"},headers=A); chk(r.status_code==200 and r.json()["review_token"],"create workspace")
    ws=r.json(); chk("user_id" not in ws,"create hides user_id")
    chk(c.post("/api/workspaces",json={"name":" ","client_name":"x"},headers=A).status_code==422,"blank name rejected")
    chk(c.get("/api/workspaces").status_code in (401,403),"list needs login")
    chk(len(c.get("/api/workspaces",headers=B).json())==0,"other user sees none")
    chk(c.post(f"/api/workspaces/{ws['id']}/invitations/{inv['id']}",headers=A).status_code==200,"attach")
    c.post(f"/api/workspaces/{ws['id']}/invitations/{inv['id']}",headers=A)
    c.post(f"/api/workspaces/{ws['id']}/invitations/{inv2['id']}",headers=A)
    chk(c.post(f"/api/workspaces/{ws['id']}/invitations/{invB['id']}",headers=A).status_code==404,"can't attach someone else's invite")
    chk(c.post(f"/api/workspaces/{ws['id']}/invitations/{inv['id']}",headers=B).status_code==404,"other user can't attach to my workspace")
    L=c.get("/api/workspaces",headers=A).json(); chk(L[0]["invitation_ids"]==[inv["id"],inv2["id"]],"attach is idempotent and ordered")
    R=c.get(f"/api/client-review/{ws['review_token']}"); d=R.json()
    chk(R.status_code==200 and [i["title"] for i in d["invitations"]]==["Meera & Arvind","Sangeet"],"review lists invites in order")
    chk(all("guests" not in i and "user_id" not in i and "views" not in i for i in d["invitations"]),"review hides private fields")
    chk(c.get("/api/client-review/nope").status_code==404,"bad token 404")
    chk(c.post(f"/api/client-review/{ws['review_token']}/feedback",json={"invitation_id":inv["id"],"status":"changes"}).status_code==422,"changes need a comment")
    chk(c.post(f"/api/client-review/{ws['review_token']}/feedback",json={"invitation_id":invB["id"],"status":"approved"}).status_code==404,"feedback only for attached invites")
    chk(c.post(f"/api/client-review/{ws['review_token']}/feedback",json={"invitation_id":inv["id"],"status":"maybe"}).status_code==422,"bad status rejected")
    f=c.post(f"/api/client-review/{ws['review_token']}/feedback",json={"invitation_id":inv["id"],"status":"changes","comment":"Lighter pink","name":"Meera"}); chk(f.status_code==200,"request changes")
    c.post(f"/api/client-review/{ws['review_token']}/feedback",json={"invitation_id":inv2["id"],"status":"approved"})
    d=c.get(f"/api/client-review/{ws['review_token']}").json(); chk(d["feedback"][inv["id"]]["status"]=="changes" and d["feedback"][inv2["id"]]["name"]=="Meera","review shows latest feedback (default name = client)")
    L=c.get("/api/workspaces",headers=A).json(); chk(len(L[0]["feedback"])==2 and L[0]["feedback"][0]["invitation_id"]==inv2["id"],"planner sees feedback newest first")
    chk(c.delete(f"/api/workspaces/{ws['id']}/invitations/{inv2['id']}",headers=A).status_code==200 and c.get("/api/workspaces",headers=A).json()[0]["invitation_ids"]==[inv["id"]],"detach")
    chk(c.delete(f"/api/workspaces/{ws['id']}",headers=B).status_code==404,"other user can't archive")
    chk(c.delete(f"/api/workspaces/{ws['id']}",headers=A).status_code==200,"archive")
    chk(c.get("/api/workspaces",headers=A).json()==[] and c.get(f"/api/client-review/{ws['review_token']}").status_code==404,"archived hidden and review link off")
    g=lambda b,h=None:c.post("/api/growth-events",json=b,headers=h or {})
    chk(g({"event_id":"evt-12345678","name":"landing_page_view","params":{"source":"route","email":"x@y.com"}}).status_code==202,"growth event accepted")
    g({"event_id":"evt-12345678","name":"landing_page_view"}); g({"event_id":"evt-87654321","name":"rsvp_submit"},A)
    chk(g({"event_id":"evt-11111111","name":"hack"}).status_code==422,"unknown event rejected")
    chk(g({"event_id":"evt-22222222","name":"template_view"},{"Authorization":"Bearer junk"}).status_code==202,"bad token still accepted (anonymous)")
    import asyncio
    docs=asyncio.get_event_loop().run_until_complete(server.db.growth_events.find({},{"_id":0}).to_list(10)) if False else None
print(f"{ok} passed, {bad} failed")
sys.exit(1 if bad else 0)
