#!/usr/bin/env python3
"""Discover possible contests from public listing pages; do not invent deadlines."""
import json, re, urllib.request, urllib.parse
from html.parser import HTMLParser
from pathlib import Path
from datetime import datetime, timezone

ROOT=Path(__file__).resolve().parent.parent
SOURCES=[
 ("ArchDaily Student Competitions","https://www.archdaily.com/student-competitions","archdaily.com","editorial"),
 ("ArchDaily Architecture Competitions","https://www.archdaily.com/architecture-competitions","archdaily.com","editorial"),
 ("iF DESIGN STUDENT AWARD","https://ifdesign.com/en/if-design-student-award","ifdesign.com","official"),
 ("INSPIRELI Awards","https://www.inspireli.com/en/","inspireli.com","official"),
 ("Architecture MasterPrize","https://architectureprize.com/","architectureprize.com","official"),
 ("Holcim Foundation Awards","https://www.holcimfoundation.org/","holcimfoundation.org","official"),
 ("Buildner Competitions","https://www.buildner.com/competitions","buildner.com","official")
]
class Parser(HTMLParser):
 def __init__(self):
  super().__init__(); self.current=None; self.words=[]; self.links=[]
 def handle_starttag(self,tag,attrs):
  if tag=="a":self.current=dict(attrs).get("href","");self.words=[]
 def handle_data(self,data):
  if self.current is not None:self.words.append(data)
 def handle_endtag(self,tag):
  if tag=="a" and self.current is not None:
   label=" ".join(" ".join(self.words).split())
   if label:self.links.append((label[:200],self.current))
   self.current=None
def get(url):
 req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 (compatible; ARCH-Competition-Radar/1.0)","Accept":"text/html"})
 with urllib.request.urlopen(req,timeout=18) as r:
  if "text" not in r.headers.get("content-type","") and "html" not in r.headers.get("content-type",""):
   raise ValueError("not an HTML page")
  return r.read(1600000).decode("utf-8","replace")
def load(name,default):
 p=ROOT/"data"/name
 return json.loads(p.read_text("utf-8")) if p.exists() else default
def write(name,obj):
 (ROOT/"data"/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def good(label,url):
 text=(label+" "+urllib.parse.urlparse(url).path.replace("-"," ")).lower()
 keywords=("competition","contest","award","architect","student","pavilion","design challenge","open call")
 return len(label)>9 and any(x in text for x in keywords) and not re.search(r"\b(201[0-9]|202[0-5])\b",text)
def main():
 now=datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
 existing=load("discoveries.json",{"items":[]})
 saved={x["url"]:x for x in existing.get("items",[]) if x.get("url")}
 ok=0;error=[];new=0
 for name,page,domain,kind in SOURCES:
  try:
   h=get(page);p=Parser();p.feed(h);ok+=1; added=0
   for label,href in p.links:
    parsed=urllib.parse.urlparse(urllib.parse.urljoin(page,href))
    if parsed.scheme!="https" or not (parsed.hostname==domain or (parsed.hostname or "").endswith("."+domain)):continue
    if any(k in parsed.path.lower() for k in ("/login","/privacy","/careers","/cookie","/account")):continue
    u=urllib.parse.urlunparse((parsed.scheme,parsed.netloc.lower(),parsed.path.rstrip("/"),"","",""))
    if u==page.rstrip("/") or not good(label,u) or u in saved or added>=10:continue
    saved[u]={"title":label,"url":u,"publisher":name,"sourceType":kind,"firstSeenAt":now,"verified":False}
    added+=1;new+=1
  except Exception as e:
   error.append({"source":name,"reason":str(e)[:160]})
 write("discoveries.json",{"updatedAt":now,"items":sorted(saved.values(),key=lambda x:x.get("firstSeenAt",""),reverse=True)[:80]})
 write("status.json",{"checkedAt":now,"sourcesChecked":len(SOURCES),"ok":ok,"errors":error,"newCandidates":new,"mode":"discovery_only","note":"Candidate links have not been verified for deadline or eligibility."})
 print("ARCH Competition scan:",ok,"/",len(SOURCES),"sources;",new,"new candidate URLs;",len(error),"errors")
if __name__=="__main__":main()
