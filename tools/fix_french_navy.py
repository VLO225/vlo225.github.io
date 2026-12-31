"""Get the French Navy page ready for the site: facts, source links, the @VLO225 handle and version stamps.

Safe to run twice. Copy the uploaded folder over interactives/french-navy first.
Usage: python3 -I tools/fix_french_navy.py interactives/french-navy
A line saying "not found" means a new upload changed that text: check it by hand.
"""
import sys,os,re,hashlib,json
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
r('blaison:[-5,32]','blaison:[-5,24]')
ship('blaison','The older round-turret version.','The older version, with a housing split around the barrel.')
ship('blaison','[[31,0,20],"Mast above the funnel"','[[37.2,0,14],"Mast above the funnel"')
ship('blaison','One on each side behind the funnel.','Carried behind the funnel, above a cut-out in the side.')
src('blaison','_e.list,','[_e.list,["Mer et Marine, one A69 left","%smarine-nationale-plus-qu-un-ancien-aviso-du-type-a69-en-service"],["Photos of Commandant Blaison, modellmarine.de","https://modellmarine.de/"],]'%MM)
ship('cephee','8 left, six leave by 2030','7 left')
r('fdi:[-7,44],fdi_xl:[-7,44]','fdi:[-7,56],fdi_xl:[-7,56]')
# how many ships there are in each class, from the Navy's list of 17 December 2026
CLASSES={
'cdg':('1 ship','One ship',[('Charles de Gaulle','R91','')]),
'pang':('1 ship','One ship',[('France Libre','R92','being built')]),
'mistral':('3 ships','3 ships in the class',[('Mistral','L9013',''),('Tonnerre','L9014',''),('Dixmude','L9015','')]),
'brf':('4 ships, 2 in service','4 ships in the class',[('Jacques Chevallier','A725',''),('Jacques Stosskopf','A726',''),('Émile Bertin','A727','on trials'),('Gustave Zédé','','on order')]),
'horizon_fr':('2 ships','2 ships in the class',[('Forbin','D620',''),('Chevalier Paul','D621','')]),
'aquitaine':('6 ships','6 ships of this version',[('Aquitaine','D650',''),('Normandie','D651',''),('Provence','D652',''),('Languedoc','D653',''),('Auvergne','D654',''),('Bretagne','D655','')]),
'alsace':('2 ships','2 ships of this version',[('Alsace','D656',''),('Lorraine','D657','')]),
'fdi':('5 ships, 2 on trials','5 ships ordered',[("Amiral Ronarc'h",'D660','on trials'),('Amiral Louzeau','D661','on trials'),('Amiral Castex','D662','being built'),('Amiral Nomy','D663','on order'),('Amiral Cabanier','D664','on order')]),
'fdi_xl':('Concept, none ordered','None ordered',[]),
'lafayette':('5 ships','5 ships in the class',[('La Fayette','F710',''),('Surcouf','F711',''),('Courbet','F712',''),('Aconit','F713',''),('Guépratte','F714','')]),
'floreal':('6 ships','6 ships in the class',[('Floréal','F730',''),('Prairial','F731',''),('Nivôse','F732',''),('Ventôse','F733',''),('Vendémiaire','F734',''),('Germinal','F735','')]),
'epc':('None ordered yet','None ordered by France yet',[]),
'prevaux':('7 ordered, 10 planned','7 ships ordered, 10 planned',[('Trolley de Prévaux','F638','fitting out'),("D'Estienne d'Orves",'','being built'),('Jeanne Bohec','','being built'),('Premier maître Nonen','','on order'),('Jacqueline Carsignol','','on order'),('Commandant Ducuing','','on order'),('Quartier maître Anquetil','','on order')]),
'benebig':('6 ships, 4 in service','6 ships in the class',[('Auguste Bénébig','P779',''),('Teriieroo a Teriierooiterai','P780',''),('Auguste Techer','P781',''),('Jean Tranape','P782',''),('Philippe Bernardino','P783','on trials'),('Félix Éboué','P784','on trials')]),
'confiance':('3 ships','3 ships in the class',[('La Confiance','P733',''),('La Résolue','P734',''),('La Combattante','P735','')]),
'blaison':('1 left of 17','One left of the 17 built for France',[('Commandant Blaison','F793','')]),
'suffren':('6 boats, 4 in service','6 boats planned',[('Suffren','S635',''),('Duguay-Trouin','S636',''),('Tourville','S637',''),('De Grasse','S638',''),('Rubis','S639','being built'),('Casabianca','S640','being built')]),
'amethyste':('1 left of 6','One left of 6',[('Améthyste','S605','')]),
'triomphant':('4 boats','4 boats in the class',[('Le Triomphant','S616',''),('Le Téméraire','S617',''),('Le Vigilant','S618',''),('Le Terrible','S619','')]),
'invincible':('4 planned','4 boats planned',[("L'Invincible",'','first of the class')]),
'bgdm':('6 planned','6 ships planned, none ordered yet',[]),
'protee':('2 chartered','2 ships chartered',[]),
'cephee':('7 left','7 ships left',[('Pégase','M644',''),('Croix du Sud','M646',''),("L'Aigle",'M647',''),('Lyre','M648',''),('Sagittaire','M650',''),('Céphée','M652',''),('Capricorne','M653','')]),
'dentrecasteaux':('4 ships','4 ships in the class',[("D'Entrecasteaux",'A621',''),('Bougainville','A622',''),('Champlain','A623',''),("Dumont d'Urville",'A624','')]),
'loire':('4 ships','4 ships in the class',[('Loire','A602',''),('Rhône','A603',''),('Seine','A604',''),('Garonne','A605','')]),
'dupuy':('1 ship','One ship',[('Dupuy de Lôme','A759','')]),
'beaupre':('1 ship','One ship',[('Beautemps-Beaupré','A758','')])}
a=re.sub(r'^var FNC=.*\n','',a); a='var FNC='+json.dumps(CLASSES,separators=(',',':'))+';\n'+a
a=a.replace('["How many",e.built],','')
r('me("p",{textContent:e.say}),me("div",{className:"acts"}','me("p",{textContent:e.say}),me("div",{className:"sis"},me("b",{textContent:FNC[e.id][1]}),FNC[e.id][2].length>1?me("ul",{},...FNC[e.id][2].map(q=>me("li",{textContent:[q[0],q[1]].filter(Boolean).join(" ")+(q[2]?", "+q[2]:"")}))):null),me("div",{className:"acts"}')
r('me("small",{textContent:`${n.no?n.no+", ":""}${n.L} m`}),me("em")','me("small",{textContent:`${n.no?n.no+", ":""}${n.L} m`}),me("small",{className:"ct",textContent:FNC[n.id][0]}),me("em")')
ship('prevaux','n:"Trolley de Pr\\xE9vaux",no:""','n:"Trolley de Pr\\xE9vaux",no:"F638"')
ship('prevaux','[[56,0,20],"NS54 radar"','[[57.5,0,22],"NS54 radar"')
r('me("p",{textContent:e.say}),me("div",{className:"sis"}','window.FRX?.top?.(s,e)||null,me("p",{textContent:e.say}),me("div",{className:"sis"}')
# hooks for extras.js (copy link, comparison, range map, outlines) and inside.js (cutaways and rooms)
r('function kS(s){if(window.FRW?.cam(s))return;','function kS(s){if(window.FRW?.cam(s))return;if(window.FRX?.cam(s))return;')
r('window.FRW?.step(s),kS(s)','window.FRW?.step(s),window.FRX?.step(s),kS(s)')
r('function bu(s=null){let e=yu()','function bu(s=null){window.FRX?.pre();let e=yu()')
r('qp.g.visible=!t','qp.g.visible=D.env==="under"')
r('window.FRW?.panel(s,e)||null,','window.FRW?.panel(s,e)||null,window.FRX?.panel(s,e)||null,')
r('me("div",{className:"acts"},D.sel.map(a=>dt("Visit "','...(window.FRX?.cmp(D.sel)||[]),me("div",{className:"acts"},D.sel.map(a=>dt("Visit "')
r('history.replaceState(null,"","#"+s)','history.replaceState(null,"","#"+s+(window.FRX?.hash()||""))')
r('function en(s,e){window.FRW?.stop(1);','function en(s,e){window.FRW?.stop(1),window.FRX?.stop(1);')
r('function Oa(s){window.FRW?.stop(1);','function Oa(s){window.FRW?.stop(1),window.FRX?.stop(1);')
r('s&&window.FRW?.free(),','s&&(window.FRW?.free(),window.FRX?.free()),')
r('jt||window.FRW?.on||D.mode','jt||window.FRX?.tags(s)||window.FRW?.on||D.mode')
r('o=D.env==="under"||!a;Pa.project','o=D.env!=="sea"||!a;Pa.project')
r('(uCut>.5&&vL.z>0.)','(uCut>.5&&(uCut>1.5?-vL.z:vL.z)>0.)')
r('if(uCut>.5&&vL.z>-.11-px*1.2)','if(uCut>.5&&(uCut>1.5?-vL.z:vL.z)>-.11-px*1.2)')
r(',ready:1}})();',',me,dt,gl:Yt,cc,load:async p=>Np(await _u(p)),bytes:_u,hash:sm,ready:1}})();')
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
if 'id="cnt"' not in s:
    i=s.index('</style>')+8
    s=s[:i]+'''<style id="cnt">.sh small.ct{display:block;color:inherit;opacity:.92}.sh .nm{min-height:104px}.sis{margin:12px 0;font-size:15px}.sis ul{margin:4px 0 0;padding:0;list-style:none;color:var(--dim);font-size:14px;line-height:1.5}
@media(max-width:820px){.sh .nm{min-height:120px}}</style>'''+s[i:]
if 'src="extras.js' not in s:
    s=re.sub(r'(<script src="weapons\.js[^>]*></script>)',r'\1\n<script src="extras.js"></script>\n<script src="inside.js"></script>',s,count=1)
if 'id="lnk"' not in s:
    s=s.replace('<button id="png" type="button">','<button id="lnk" type="button">Copy link</button><button id="png" type="button">',1)
    s=s.replace('<div id="fb"></div>','<div id="fb"></div><button id="rmb" type="button" style="border:1px solid var(--line)">Range map</button>',1)
s=s.replace(' The inside of the ships is not modelled.',' The inside is modelled for three ships only.')
s=re.sub(r'(<button id="png"[^>]*>)Save picture<',r'\1Save<span class="wd"> picture</span><',s)
if 'id="abin"' not in s:
    s=s.replace('<h3>Guns, missiles and the incoming missile</h3>','<h3 id="abin">Inside the ships</h3><p>Charles de Gaulle, Mistral and Suffren can be opened. Big spaces such as hangar, dock and hospital use published sizes. The control room and the bridges follow published photos and films. Everything between them is our simple version: which room is where, how many there are, and what the machines look like. Reactors are plain shapes, screens show made-up pictures, and ammunition rooms on the surface ships are left out.</p><h3>Range map and comparison</h3><p>Ranges are published figures for one load of fuel at the speed shown. The sea routes are worked out here and are good to a few percent. Coastlines: <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a> (public domain). In the comparison, equipment follows the Navy’s pages, the press and Seaforces, with links under each table.</p><h3>Guns, missiles and the incoming missile</h3>',1)
# share links and banners
import shutil; shutil.copyfile(os.path.join(os.path.dirname(os.path.abspath(__file__)),'navy_share.js'),P('share.js'))
if 'src="share.js' not in s:
    s,k=re.subn(r'(<script src="extras\.js[^>]*></script>)',r'\1\n<script src="share.js"></script>',s,count=1); assert k==1
for f in('share.js','parts.js','app.js','weapons.js','extras.js','inside.js'):
    q=hashlib.sha256(open(P(f),'rb').read()).hexdigest()[:8]
    s,n=re.subn(r'src="%s(?:\?v=\w{8})?"'%re.escape(f),'src="%s?v=%s"'%(f,q),s); assert n==1
wr('index.html',s); print('stamped',v)
