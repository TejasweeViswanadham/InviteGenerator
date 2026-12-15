"""Backend regression checks: orders, portfolio (Our work) and the studio owner.

Runs the real FastAPI app against an in-memory MongoDB (mongomock), so no
database, keys or network are needed. Run from the backend folder:
    python ci/check_orders.py
Exits with an error if any check fails.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.update(MONGO_URL="mongodb://localhost:1",DB_NAME="t",JWT_SECRET="x"*32,STUDIO_OWNER_EMAIL="Studio@Example.com")
import server
from mongomock_motor import AsyncMongoMockClient
server.db=AsyncMongoMockClient()["t"]; server.init_storage=lambda:None
server._seed_music_presets=lambda *a,**k: __import__('asyncio').sleep(0)
from fastapi.testclient import TestClient
ok=bad=0
def chk(c,m):
    global ok,bad; print("PASS" if c else "FAIL",m); ok+=bool(c); bad+=not c
O=dict(package="website",names="Priya & Rahul",date="14 Feb 2027",functions=["Haldi","Wedding"],language="Telugu",style="work:x",style_label="Royal Palace",city="Hyderabad",notes="Maroon and gold please",whatsapp="+91 98765 43210",email="p@example.com")
with TestClient(server.app) as c:
    chk(c.post("/api/orders",json=O).status_code==503,"no owner account yet -> 503")
    r=c.post("/api/auth/register",json={"email":"studio@example.com","password":"pw123456","name":"S"}); S={"Authorization":"Bearer "+r.json()["token"]}
    chk(r.json()["user"]["studio_owner"] is True,"register says studio_owner")
    U={"Authorization":"Bearer "+c.post("/api/auth/register",json={"email":"u@example.com","password":"pw123456","name":"U"}).json()["token"]}
    chk(c.get("/api/auth/me",headers=S).json()["studio_owner"] and not c.get("/api/auth/me",headers=U).json()["studio_owner"],"/auth/me studio_owner flag")
    chk(c.post("/api/auth/login",json={"email":"STUDIO@example.com","password":"pw123456"}).json()["user"]["studio_owner"],"login flag")
    r=c.post("/api/orders",json=O); chk(r.status_code==200 and len(r.json()["reference"])==6,"order accepted "+str(r.json()))
    ref=r.json()["reference"]
    ws=c.get("/api/workspaces",headers=S).json(); chk(len(ws)==1 and ws[0]["order"]["reference"]==ref and ws[0]["order"]["whatsapp"]=="919876543210" and ws[0]["order"]["status"]=="new","order became studio workspace w/ digits phone")
    chk(ws[0]["name"]=="Priya & Rahul · Premium website" and ws[0]["client_email"]=="p@example.com","workspace name/email")
    chk(c.get("/api/workspaces",headers=U).json()==[],"other user doesn't see orders")
    chk(c.post("/api/orders",json={**O,"whatsapp":"12ab"}).status_code==422,"bad phone 422")
    chk(c.post("/api/orders",json={**O,"package":"gold"}).status_code==422,"bad package 422")
    chk(c.post("/api/orders",json={**O,"names":""}).status_code==422,"empty names 422")
    b=c.post("/api/orders",json={**O,"website":"http://spam"}); chk(b.status_code==200 and len(c.get("/api/workspaces",headers=S).json())==1,"honeypot ignored silently")
    for i in range(4): c.post("/api/orders",json=O)
    chk(c.post("/api/orders",json=O).status_code==429,"6th order in an hour from same IP -> 429")
    wid=ws[0]["id"]
    chk(c.patch(f"/api/workspaces/{wid}/order-status",json={"status":"designing"},headers=S).status_code==200,"status update")
    chk(c.patch(f"/api/workspaces/{wid}/order-status",json={"status":"lost"},headers=S).status_code==422,"bad status")
    chk(c.patch(f"/api/workspaces/{wid}/order-status",json={"status":"talking"},headers=U).status_code==404,"other user can't update")
    chk([w for w in c.get("/api/workspaces",headers=S).json() if w["id"]==wid][0]["order"]["status"]=="designing","status saved")
    # portfolio
    inv=c.post("/api/invitations",json={"title":"Sravani weds Venkatesh","rsvp":"RSVP +91 99887 76655","hosts":"Call 98765-43210 for details","venue":"Hall, Hyderabad","layout":"premium","website":{"countdown_at":"2027-02-14T10:30","date_line":"Saturday · 14 · February · 2027","hero_image":"https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=900","family":"Rao family · 9848012345","blessings_wall":True}},headers=S).json()
    uinv=c.post("/api/invitations",json={"title":"U's"},headers=U).json()
    chk(c.patch(f"/api/invitations/{uinv['id']}/portfolio",json={"show":True},headers=U).status_code==403,"non-studio user can't add to portfolio")
    chk(c.patch(f"/api/invitations/{uinv['id']}/portfolio",json={"show":True},headers=S).status_code==404,"studio can't add someone else's invite")
    chk(c.get("/api/portfolio").json()==[],"portfolio empty at first")
    r=c.patch(f"/api/invitations/{inv['id']}/portfolio",json={"show":True,"label":"Telugu wedding · Hyderabad"},headers=S); chk(r.status_code==200 and r.json()["show"],"add to portfolio")
    chk(c.get("/api/invitations",headers=S).json()[0]["portfolio"]["label"]=="Telugu wedding · Hyderabad","list shows portfolio field")
    P=c.get("/api/portfolio").json(); chk(len(P)==1,"public portfolio lists it")
    p=P[0]
    chk(all(k not in p for k in ("user_id","guests","views","share_id","blessings")),"private fields hidden")
    chk(p["rsvp"]=="" and "98765" not in p["hosts"] and "9848012345" not in p["website"]["family"],"phone numbers removed: "+p["hosts"]+" | "+p["website"]["family"])
    chk(p["website"]["countdown_at"]=="2027-02-14T10:30" and p["website"]["date_line"].endswith("2027") and "1519225421980" in p["website"]["hero_image"],"dates and photo links untouched")
    chk(p["website"]["blessings_wall"] is False,"blessings wall off in portfolio")
    chk(c.get(f"/api/portfolio/{inv['id']}").status_code==200 and c.get(f"/api/portfolio/{uinv['id']}").status_code==404,"single item; non-portfolio 404")
    c.patch(f"/api/invitations/{inv['id']}/portfolio",json={"show":False},headers=S)
    chk(c.get("/api/portfolio").json()==[] and c.get(f"/api/portfolio/{inv['id']}").status_code==404,"removing hides it")
print(f"{ok} passed, {bad} failed")
sys.exit(1 if bad else 0)
