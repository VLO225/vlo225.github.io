"""Get the French Navy page ready for the site: facts, source links, the @VLO225 handle and version stamps.

Safe to run twice. Copy the uploaded folder over interactives/french-navy first.
Usage: python3 -I tools/fix_french_navy.py interactives/french-navy
A line saying "not found" means a new upload changed that text: check it by hand.
"""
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
def ship(i,x,y):
    global a
    s=a.index('{id:"%s",g:"'%i); e=a.find('{id:"',s+5); b=a[s:e if e>0 else s+5000]
    if y in b: return
    if b.count(x)!=1: print('not found:',i,x[:60],b.count(x)); return
    a=a[:s]+b.replace(x,y)+a[s+len(b):]
# facts
ship('pang','n:"France Libre",no:""','n:"France Libre",no:"R92"')
ship('suffren','4,700 t surfaced, 5,100 t dived','4,700 t surfaced, 5,200 to 5,300 t dived')
ship('suffren','built:"6 planned"','built:"6 planned, 4 in service"')
ship('bgdm','built:"6 planned by 2036"','built:"6 planned, none ordered yet"')
ship('bgdm','[2026,"Ordered","no"],[2030,"In service","on"]','[2026,"Planned, not ordered yet","no"],[2031,"In service","on","est"]')
ship('bgdm','Same ship as the Belgian and Dutch City class.','Based on the Belgian and Dutch City class.')
ship('protee','[2029,"In service","on"]','[2028,"In service","on"]')
# sources that only opened a front page
MM='https://www.meretmarine.com/fr/defense/'; NN='https://www.navalnews.com/naval-news/'
r('inv1:["Mer et Marine, 3 March 2026","https://www.meretmarine.com/"]','inv1:["Naval Group, the third-generation missile submarine","https://naval-group.com/en/ssbn-3g-key-program-long-term-deterrence"]')
r('inv2:["Naval News, 2 March 2026","https://www.navalnews.com/"]','inv2:["Naval News, March 2026","%s2026/03/future-french-ballistic-missile-submarines-will-be-named-invincible-class/"]'%NN)
r('usni:["USNI News, 27 November 2026","https://news.usni.org/"]','usni:["USNI News, 27 November 2026","https://news.usni.org/2026/11/27/80000-tons-of-liberte"]')
L=lambda *x:'['+','.join('["%s","%s"]'%t for t in x)+']'
def src(i,x,y): ship(i,'src:[%s'%x,'src:%s'%y[:-1])
src('pang','_e.ng,',L(('Naval News, March 2026',NN+'2026/03/frances-next-generation-aircraft-carrier-officially-named-france-libre/'))[:-1]+',]')
src('invincible','_e.inv1,_e.inv2,_e.ng','[_e.inv1,_e.inv2]')
src('epc','_e.nn,_e.mm,',L(('Naval News, December 2026',NN+'2026/12/mmpc-patrol-corvette-stage-2-development/'),('EDR Magazine, the French long-range version','https://www.edrmagazine.eu/the-french-navy-long-range-version'))[:-1]+',]')
src('prevaux','_e.mm,_e.nn,',L(('Mer et Marine, December 2026',MM+'la-premiere-sortie-en-mer-du-ph-trolley-de-prevaux-reportee-de-quelques-semaines'),('Naval News, February 2026',NN+'2026/02/france-launches-first-of-seven-new-offshore-patrol-vessels/'))[:-1]+',]')
src('benebig','_e.list,_e.mm,','[_e.list,["Seaforces, POM class","https://www.seaforces.org/marint/French-Navy/Patrol-Vessel/Patrouilleur-Outre-mer-POM-OPV.htm"],]')
src('bgdm','_e.nn,_e.mm,',L(('Mer et Marine, French mine warfare drones and motherships',MM+'thales-ou-en-sont-les-livraisons-d-usv-de-guerre-des-mines-francais'),('Naval News, February 2025',NN+'2025/02/belgian-dutch-and-french-ink-agreement-to-adjust-rmcm-vessel-to-french-needs/'))[:-1]+',]')
src('protee','_e.mm',L(('Mer et Marine, November 2026',MM+'guerre-des-mines-la-marine-nationale-va-affreter-aux-abeilles-deux-navires-equipes-du-lars-des'),('Mer et Marine, first ship expected from 2027',MM+'guerre-des-mines-la-marine-nationale-attend-son-premier-porte-drones-civil-des-2027')))
# positions that follow the repaired models (tools/french-navy-models)
r('fdi:[["caiman",13,0,5.15,0]],fdi_xl:[["caiman",13,0,5.15,0]]','fdi:[["caiman",13,0,5.86,0]],fdi_xl:[["caiman",13,0,5.86,0]]')
r('[[77.5,0,20],"Sea Fire radar"','[[77.5,0,23.4],"Sea Fire radar"')
r('[[100,0,8.6],"16 Sylver A50 cells"','[[100,0,10.1],"16 Sylver A50 cells"')
r('[[59,8,8.5],"Boat bay"','[[53,8,9.7],"Boat bay"')
r('[[71,0,12],"New middle section"','[[71,0,14.2],"New middle section"')
r('he(Nt(l,30,96),12.2,6.4)','he(Nt(l,30,96),14.3,6.4)')
r('fdi:[-7,44],fdi_xl:[-7,44]','fdi:[-7,56],fdi_xl:[-7,56]')
# version stamps, so visitors never get a mix of old and new files
h=hashlib.sha256()
for root,dirs,files in sorted(os.walk(d)):
    if root!=d:
        for f in sorted(files): h.update(f.encode()+open(os.path.join(root,f),'rb').read())
v=h.hexdigest()[:8]
a,n=re.subn(r'await fetch\(s(?:\+"\?v=\w{8}")?\)\.then\(t=>\{if\(!t\.ok\)','await fetch(s+"?v=%s").then(t=>{if(!t.ok)'%v,a); assert n==1,n
a,n=re.subn(r'else s\.src=`fleet/\$\{e\}\.webp(?:\?v=\w{8})?`','else s.src=`fleet/${e}.webp?v=%s`'%v,a); assert n==1,n
wr('app.js',a)
# handle in every ship view
s=rd('index.html')
if 'id="mark"' not in s:
    css='''<style>#mark{position:fixed;right:380px;top:calc(62px + env(safe-area-inset-top));font-size:13px;line-height:1.3;color:rgba(255,255,255,.72);text-shadow:0 1px 5px rgba(0,0,0,.75);pointer-events:none;white-space:nowrap}
.bare #mark{right:14px;top:14px}
@media(max-width:820px){#mark{right:10px;font-size:12px}#mark i{display:none}}
@media(max-height:520px){#mark{top:56px}}
</style>'''
    i=s.index('</style>')+8; s=s[:i]+css+s[i:]
    assert s.count('<div id="fleet">')==1
    s=s.replace('<div id="fleet">','<div id="mark" aria-hidden="true">@VLO225<i style="font-style:normal"> · vlo225.github.io</i></div><div id="fleet">')
for f in('app.js','weapons.js'):
    q=hashlib.sha256(open(P(f),'rb').read()).hexdigest()[:8]
    s,n=re.subn(r'src="%s(?:\?v=\w{8})?"'%re.escape(f),'src="%s?v=%s"'%(f,q),s); assert n==1
wr('index.html',s); print('stamped',v)
