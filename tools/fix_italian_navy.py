"""Get the Italian Navy page ready for the site: hooks for extras.js and inside.js, the @VLO225 handle, version stamps.

Safe to run twice. Copy the uploaded folder over interactives/italian-navy first. weapons.js and ops.js are not changed.
Usage: python3 -I tools/fix_italian_navy.py interactives/italian-navy
A line saying "not found" means a new upload changed that text: check it by hand.

After a new upload, first: ppa_island.mjs, fix_bersagliere_gun.mjs, navy_numbers.mjs, navy_repaint.mjs, navy_top.mjs (see the first lines of each), then fix_navy_scenes.py, then this."""
import sys,os,re,hashlib
d=sys.argv[1]; P=lambda f:os.path.join(d,f)
rd=lambda f:open(P(f),encoding='utf8',newline='').read()
def wr(f,s): open(P(f),'w',encoding='utf8',newline='').write(s)
a=rd('app.js')
def r(x,y):
    global a
    if y in a: return
    if a.count(x)!=1: print('not found:',x[:70],a.count(x)); return
    a=a.replace(x,y)
# facts: Fincantieri gave the range and crew of the DDX when the contract was signed on 24 September 2026
i=a.index('{id:"ddx",g:"'); e=a.index('{id:"',i+5); b=a[i:e]
b=b.replace('range:"Not published",crew:"Not published",cr:null','range:"4,000 nmi",rg:4000,crew:"251",cr:251')
if 'rg:4000' not in b or 'ddw-destroyers' not in b:
    b=b.replace('src:[[','src:[["Fincantieri: DDX contract","https://www.fincantieri.com/en/newsroom/press-releases/2026/orizzonte-sistemi-navali-signs-3-7-billion-contract-for-two-ddw-destroyers-for-the-italian-navy"],[',1)
assert 'rg:4000' in b and 'ddw-destroyers' in b
# weapons of the DDX: Naval News, 20 November 2026 (four launchers of four Teseo, 32 cells in the bow and 48 amidships)
for x,y in (('"32 cells in the official drawings."','"32 cells in the bow, planned for a new Italian launcher."'),('"48 cells make up the published total of 80. How they are split is our estimate."','"48 cells. Together with the bow that makes 80."'),
    ('["Teseo_1","Teseo launchers","Anti-ship missiles amidships."]','["Teseo_1","Teseo launchers","Four launchers with four missiles each, 16 in all. Two point to each side."]'),('home port, the split of the cells and small details','home port and small details')):
    if y not in b: assert b.count(x)==1,x; b=b.replace(x,y)
a=a[:i]+b+a[e:]
# hooks for extras.js (copy link, comparison, range map, outlines) and inside.js (cutaways and rooms)
r('function O_(s){if(window.FRW?.cam(s))return;','function O_(s){if(window.FRW?.cam(s))return;if(window.FRX?.cam(s))return;')
r('else Ne.position.y=Math.min(Ne.position.y,-1.6);let t=Ne.position.distanceTo(pt.target);Ne.near=','else I.env==="under"&&(Ne.position.y=Math.min(Ne.position.y,-1.6));let t=Ne.position.distanceTo(pt.target);Ne.near=')
r('window.FRW?.step(s),O_(s)','window.FRW?.step(s),window.FRX?.step(s),O_(s)')
r('function Qh(s=null){let e=su()','function Qh(s=null){window.FRX?.pre();let e=su()')
r('yp.g.visible=!t','yp.g.visible=I.env==="under"')
r('window.FRO?.on?null:window.FRW?.panel(s,e)||null,','window.FRO?.on?null:window.FRW?.panel(s,e)||null,window.FRO?.on||window.FRW?.on?null:window.FRX?.panel(s,e)||null,')
r('ge("p",{textContent:e.say}),ge("div",{className:"acts"},...ry(s,e))','window.FRX?.top?.(s,e)||null,ge("p",{textContent:e.say}),ge("div",{className:"acts"},...ry(s,e))')
r('ge("div",{className:"acts"},st("Lay on top of each other"','...(window.FRX?.cmp(I.sel)||[]).flat(),ge("div",{className:"acts"},st("Lay on top of each other"')
r('history.replaceState(null,"","#"+(e==="page=chart"?"":e))','let x=window.FRX?.hash()||"";history.replaceState(null,"","#"+(e==="page=chart"&&!x?"":e+x))')
r('function cn(s,e){window.FRW?.stop(1);','function cn(s,e){window.FRW?.stop(1),window.FRX?.stop(1);')
r('function vr(s){window.FRW?.stop(1);','function vr(s){window.FRW?.stop(1),window.FRX?.stop(1);')
r('s&&window.FRW?.free(),','s&&(window.FRW?.free(),window.FRX?.free()),')
r('||ln||window.FRW?.on||I.mode==="steer"','||ln||window.FRX?.tags(s)||window.FRW?.on||I.mode==="steer"')
r('o=I.env==="under"||!a;Ai.project','o=I.env!=="sea"||!a;Ai.project')
r('(uCut>.5&&vL.z>0.)','(uCut>.5&&(uCut>1.5?-vL.z:vL.z)>0.)')
r('if(uCut>.5&&vL.z>-.11-px*1.2)','if(uCut>.5&&(uCut>1.5?-vL.z:vL.z)>-.11-px*1.2)')
# the hull of the small submarines may be cut open too
r('/Lid|^VLS|Hangar|RHIB|Boat/.test(g.name)||Math.abs(m.min.z+m.max.z)','/Lid|^VLS|Hangar|RHIB|Boat|^Hull|^Deck_Fittings/.test(g.name)||Math.abs(m.min.z+m.max.z)')
r(',ready:1}})();',',me:ge,dt:st,gl:jt,glb:async p=>R1(await V1(p)),bytes:V1,hash:q1,ready:1}})();')
# painted hull numbers (numbers.js, places in geo/numbers.json from tools/navy_numbers.mjs)
r('si.add(i.root),ti[s]=i;','si.add(i.root),ti[s]=i,window.FRN?.add(i);')
r('if(ke("#ttl").textContent=n?','if(window.FRN?.upd(),ke("#ttl").textContent=n?')
r('a=r&&r!==(I.hull?Jn[I.hull].no:e.no)&&','a=!window.FRN?.has(e.id)&&r&&r!==(I.hull?Jn[I.hull].no:e.no)&&')
x=rd('extras.js'); t='st: "Teseo Mk2/E", gu: "Three 76 mm, 30 mm guns", ra: "New S-band'; n='st: "Sixteen Teseo Mk2/E", gu: "Three 76 mm, 30 mm guns", as: MUH, ra: "New S-band'
if n not in x: assert x.count(t)==1; wr('extras.js',x.replace(t,n))
# version stamps, so visitors never get a mix of old and new files
h=hashlib.sha256()
for root,dirs,files in sorted(os.walk(d)):
    if root!=d:
        for f in sorted(files): h.update(f.encode()+open(os.path.join(root,f),'rb').read())
v=h.hexdigest()[:8]
a,n=re.subn(r'await fetch\(s(?:\+"\?v=\w{8}")?\)\.then\(t=>\{if\(!t\.ok\)','await fetch(s+"?v=%s").then(t=>{if(!t.ok)'%v,a); assert n==1,n
a,n=re.subn(r'!window\.PACK\?`\$\{k\}/\$\{N\}\.webp(?:\?v=\w{8})?`','!window.PACK?`${k}/${N}.webp?v=%s`'%v,a); assert n==1,n
wr('app.js',a)
s=rd('index.html')
if 'id="mark"' not in s:
    css='''<style>#mark{position:fixed;right:380px;top:calc(62px + env(safe-area-inset-top));font-size:13px;line-height:1.3;color:rgba(255,255,255,.72);text-shadow:0 1px 5px rgba(0,0,0,.75);pointer-events:none;white-space:nowrap}
.bare #mark{right:14px;top:14px}
@media(max-width:820px){#mark{right:10px;top:calc(96px + env(safe-area-inset-top));font-size:12px}.bare #mark{top:14px}#mark i{display:none}}
@media(max-height:520px){#mark{top:56px}}
</style>'''
    i=s.index('</style>')+8; s=s[:i]+css+s[i:]
    assert s.count('<div id="fleet"')==1
    s=s.replace('<div id="fleet"','<div id="mark" aria-hidden="true">@VLO225<i style="font-style:normal"> · vlo225.github.io</i></div><div id="fleet"')
if 'src="extras.js' not in s:
    s=re.sub(r'(<script src="ops\.js[^>]*></script>)',r'\1\n<script src="extras.js"></script>\n<script src="inside.js"></script>',s,count=1)
if 'HASH0' not in s:
    s=re.sub(r'(<script src="app\.js)',r'<script>window.HASH0=location.hash</script>\n\1',s,count=1)
if 'id="lnk"' not in s:
    s=s.replace('<button id="png" type="button">','<button id="lnk" type="button">Copy link</button><button id="png" type="button">',1)
    s=s.replace('<div id="fb"></div>','<div id="fb"></div><button id="rmb" type="button" style="border:1px solid var(--line)">Range map</button>',1)
s=re.sub(r'(<button id="png"[^>]*>)Save picture<',r'\1Save<span class="wd"> picture</span><',s)
if 'id="abin"' not in s:
    x='<h3>Not included</h3><p>The inside of the ships is not modelled.</p>'; assert x in s
    s=s.replace(x,'<h3 id="abin">Inside the ships</h3><p>Cavour, Trieste and Todaro can be opened. Big spaces such as hangar, garage and dock use published sizes. Everything between them is our simple version: which room is where, how many there are, and what the machines look like. Screens show made-up pictures, and ammunition rooms on the two big ships are left out. The other ships are not modelled inside.</p><h3>Range map and comparison</h3><p>Ranges are published figures for one load of fuel at the speed shown. The sea routes are worked out here and are good to a few percent. Coastlines: <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a> (public domain). In the comparison, equipment follows the Navy’s pages, the builders and the press, with links under each table.</p>',1)
# share links and banners
import shutil; shutil.copyfile(os.path.join(os.path.dirname(os.path.abspath(__file__)),'navy_share.js'),P('share.js'))
if 'src="share.js' not in s:
    s,k=re.subn(r'(<script src="extras\.js[^>]*></script>)',r'\1\n<script src="share.js"></script>',s,count=1); assert k==1
shutil.copyfile(os.path.join(os.path.dirname(os.path.abspath(__file__)),'navy_numbers.js'),P('numbers.js'))
if 'src="numbers.js' not in s:
    s,k=re.subn(r'(<script src="extras\.js[^>]*></script>)',r'<script src="numbers.js"></script>\n\1',s,count=1); assert k==1
for f in('numbers.js','share.js','parts.js','app.js','weapons.js','ops.js','extras.js','inside.js'):
    q=hashlib.sha256(open(P(f),'rb').read()).hexdigest()[:8]
    s,n=re.subn(r'src="%s(?:\?v=\w{8})?"'%re.escape(f),'src="%s?v=%s"'%(f,q),s); assert n==1
wr('index.html',s); print('stamped',v)
