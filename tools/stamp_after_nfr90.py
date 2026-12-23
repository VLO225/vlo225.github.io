"""Add version stamps to the After NFR-90 page, so an update never mixes old and new files.

Copy the uploaded folder over interactives/after-nfr90 first.
Usage: python3 -I tools/stamp_after_nfr90.py interactives/after-nfr90
"""
import sys,os,hashlib
d=sys.argv[1]
def one(p,a,b):
    s=open(p,encoding='utf8').read(); assert s.count(a)==1,(p,a,s.count(a))
    open(p,'w',encoding='utf8').write(s.replace(a,b))
h=hashlib.sha256()
for sub in ('br','geo','ships','sky','tree'):
    for f in sorted(os.listdir(os.path.join(d,sub))): h.update(f.encode()+open(os.path.join(d,sub,f),'rb').read())
js=os.path.join(d,'app.js')
one(js,'(await fetch(i).then(e=>{if(!e.ok)throw Error(i+" "+e.status)','(await fetch(i+"?v=%s").then(e=>{if(!e.ok)throw Error(i+" "+e.status)'%h.hexdigest()[:8])
one(os.path.join(d,'index.html'),'<script src="app.js">','<script src="app.js?v=%s">'%hashlib.sha256(open(js,'rb').read()).hexdigest()[:8])
