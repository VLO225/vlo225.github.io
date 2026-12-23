"""Turn the one-file frigates page into a small page plus separate model files.

Visitors then download only the ships they pick.
Usage: python3 -I tools/split_frigates.py <uploaded.html> interactives/frigates
"""
import sys,re,json,base64,hashlib,os
src,out=sys.argv[1:3]
s=open(src,encoding='utf8').read()
i=s.index('<script>window.EMBED='); j=s.index('</script>',i)
d=json.loads(s[i+len('<script>window.EMBED='):j].rstrip().rstrip(';'))
h=hashlib.sha256(); tot=0
for k in sorted(d):
    assert re.fullmatch(r'(br|geo|ships|sky)/[a-z0-9_]+\.(glb|json|webp)',k),k
    b=base64.b64decode(d[k],validate=True); tot+=len(b); h.update(k.encode()+b)
    magic={'glb':b[:4]==b'glTF','webp':b[8:12]==b'WEBP','json':b[:1] in b'[{'}[k.rsplit('.',1)[1]]; assert magic,k
    p=os.path.join(out,k); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(b)
v=h.hexdigest()[:8]
s=s[:i]+s[j+9:]
def r(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
r('await fetch(s).then(e=>{if(!e.ok)throw Error(s+" "+e.status)','await fetch(s+"?v=%s").then(e=>{if(!e.ok)throw Error(s+" "+e.status)'%v)
r('s.d.short!==s.d.name&&!s.d.short.endsWith("+")?','s.d.short!==s.d.name&&!s.d.short.endsWith("+")&&!s.d.short.startsWith(s.d.name.split(" ")[0])&&!s.d.name.includes(s.d.short)?')
r('.bare #menu,.bare #tags{display:none}','.bare #menu{display:none}.bare #tags{visibility:hidden}')
D="Fifteen frigates and littoral combat ships in 3D at one scale. Stand on their bridges, fire their weapons, look inside and under water."
U='https://vlo225.github.io/interactives/frigates/'
tags=f'''<meta property="og:title" content="Frigates compared, same scale">
<meta property="og:description" content="{D}">
<meta property="og:type" content="website">
<meta property="og:url" content="{U}">
<meta property="og:image" content="{U}preview.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@VLO225">
<meta name="twitter:title" content="Frigates compared, same scale">
<meta name="twitter:description" content="{D}">
<meta name="twitter:image" content="{U}preview.jpg">
'''
k=s.index('<style>'); s=s[:k]+tags+s[k:]
open(os.path.join(out,'index.html'),'w',encoding='utf8').write(s)
print(len(d),'files',tot,'page',len(s),v)
