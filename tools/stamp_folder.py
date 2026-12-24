"""Add version stamps to a folder page that keeps its code inside index.html (air-defence-up-close).

Visitors then never get a mix of old and new models after an update. Safe to run twice.
Copy the uploaded folder over interactives/<name> first.
Usage: python3 -I tools/stamp_folder.py interactives/air-defence-up-close
"""
import sys,os,re,hashlib
d=sys.argv[1]; h=hashlib.sha256()
for root,dirs,files in sorted(os.walk(d)):
    if root==d: continue
    for f in sorted(files):
        p=os.path.join(root,f); h.update(os.path.relpath(p,d).encode()+open(p,'rb').read())
p=os.path.join(d,'index.html'); s=open(p,encoding='utf8',newline='').read()
s,n=re.subn(r'await fetch\((\w+)(?:\+"\?v=[0-9a-f]{8}")?\)(?=;if\(!\w+\.ok\)throw Error\("Could not load ")',lambda m:'await fetch(%s+"?v=%s")'%(m[1],h.hexdigest()[:8]),s)
assert n,'no file loader found'
open(p,'w',encoding='utf8',newline='').write(s); print(n,'loaders stamped')
