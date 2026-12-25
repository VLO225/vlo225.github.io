"""Add version stamps to a ship page folder (After NFR-90, Frigates), so an update never mixes old and new files.

Copy the uploaded folder over interactives/<name> first. On Frigates it also re-applies the label fixes.
Usage: python3 -I tools/stamp_after_nfr90.py interactives/<name>
"""
import sys,os,hashlib
d=sys.argv[1]
def one(p,a,b):
    s=open(p,encoding='utf8').read(); assert s.count(a)==1,(p,a,s.count(a))
    open(p,'w',encoding='utf8').write(s.replace(a,b))
h=hashlib.sha256()
for sub in ('br','geo','ships','sky','tree'):
    if sub=='tree' and not os.path.isdir(os.path.join(d,sub)): continue
    for f in sorted(os.listdir(os.path.join(d,sub))): h.update(f.encode()+open(os.path.join(d,sub,f),'rb').read())
js=os.path.join(d,'app.js')
# the July 2026 deal is between governments; the building contract was still to follow. Drop this once it is signed.
if 'Portugal has ordered three' in open(js,encoding='utf8').read(): one(js,'Portugal has ordered three','Portugal has agreed to buy three')
one(js,'(await fetch(i).then(e=>{if(!e.ok)throw Error(i+" "+e.status)','(await fetch(i+"?v=%s").then(e=>{if(!e.ok)throw Error(i+" "+e.status)'%h.hexdigest()[:8])
if os.path.basename(os.path.normpath(d))=='frigates':
    # do not repeat a ship's name in its label; keep labels measurable while the controls are hidden
    one(js,'i.d.short!==i.d.name&&!i.d.short.endsWith("+")?','i.d.short!==i.d.name&&!i.d.short.endsWith("+")&&!i.d.short.startsWith(i.d.name.split(" ")[0])&&!i.d.name.includes(i.d.short)?')
    one(os.path.join(d,'index.html'),'.bare #menu,.bare #tags{display:none}','.bare #menu{display:none}.bare #tags{visibility:hidden}')
one(os.path.join(d,'index.html'),'<script src="app.js">','<script src="app.js?v=%s">'%hashlib.sha256(open(js,'rb').read()).hexdigest()[:8])
