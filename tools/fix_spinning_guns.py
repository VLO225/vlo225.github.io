"""Fast guns (Phalanx, Goalkeeper, CIWS-II): spin only the barrels, not the housing and radar dome.

In the ship models the "Barrel" part also holds the housing. This finds the pieces that sit close
round the barrel axis and turns only those. The whole part still aims up and down.
Safe to run twice. Usage: python3 -I tools/fix_spinning_guns.py interactives/<name>/<index.html or app.js>
"""
import sys,re,os,hashlib
p=sys.argv[1]; s=open(p,encoding='utf8',newline='').read()
if 'spinOnly' in s: sys.exit('already there: '+p)
H='''window.spinOnly=(b,dir)=>{b.updateWorldMatrix(true,true);const inv=b.matrixWorld.clone().invert(),L=[];let tip=-1e9;b.traverse(m=>{if(!m.isMesh||!m.geometry.index)return;const a=m.geometry.attributes.position,M=inv.clone().multiply(m.matrixWorld),v=b.position.clone(),V=[];for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);V.push([v.x,v.y,v.z]);tip=Math.max(tip,v.x*dir)}L.push({m,M,V})});let r=0;for(const {V} of L)for(const q of V)if(q[0]*dir>tip-.05)r=Math.max(r,Math.hypot(q[1],q[2]));r*=1.25;const g=new b.constructor;for(const {m,M,V} of L){const ix=m.geometry.index,u=V.map((_,i)=>i),f=a=>{while(u[a]!==a)a=u[a]=u[u[a]];return a},k={},R=[];V.forEach((q,i)=>{const n=q.map(x=>x.toFixed(3)).join();n in k?u[f(i)]=f(k[n]):k[n]=i});for(let i=0;i<ix.count;i+=3){u[f(ix.getX(i+1))]=f(ix.getX(i));u[f(ix.getX(i+2))]=f(ix.getX(i))}V.forEach((q,i)=>{const c=f(i);R[c]=Math.max(R[c]||0,Math.hypot(q[1],q[2]))});const A=[],B=[];for(let i=0;i<ix.count;i+=3)(R[f(ix.getX(i))]<=r?A:B).push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));if(!A.length)continue;const mk=a=>{const o=new m.geometry.constructor;for(const n in m.geometry.attributes)o.setAttribute(n,m.geometry.attributes[n]);o.setIndex(new ix.constructor(new ix.array.constructor(a),1));o.computeBoundingSphere();o.computeBoundingBox();return o},c=new m.constructor(mk(A),m.material);Object.defineProperty(c,"material",{get:()=>m.material,set(){}});for(const n of ["castShadow","receiveShadow","renderOrder","frustumCulled","customDepthMaterial"])c[n]=m[n];c.layers.mask=m.layers.mask;c.name=m.name+"_spin";M.decompose(c.position,c.quaternion,c.scale);c.updateMatrix();g.add(c);m.geometry=mk(B);B.length||(m.visible=false)}b.add(g);return g};'''
def sub(rx,fn):
    global s
    n=len(re.findall(rx,s)); assert n==1,(rx,n); s=re.sub(rx,fn,s)
I=r'[A-Za-z0-9_$]+'
# setup: t = turret, b = barrel part, ld = which way it points
sub(r'return\{t:(%s),b:(%s),ld:(%s),q0:'%(I,I,I),lambda m:'return{t:%s,b:%s,ld:%s,sg:%s&&SPINRATE>3e3?spinOnly(%s,%s):null,q0:'%(m[1],m[2],m[3],m[2],m[2],m[3]))
i=s.index('SPINRATE'); m=list(re.finditer(r'\|\|\[\]\)\.map\((%s)=>\(\{\.\.\.\1,m:'%I,s[:i]))[-1]; assert i-m.start()<1500
s=s.replace('SPINRATE',m[1]+'.G[1]')
# every frame
sub(r'(%s)\.spin&&\1\.b\.quaternion\.multiply\(new %s\(\)\.setFromAxisAngle\(%s\(1,0,0\),\1\.spin%%6\.2832\)\)'%(I,I,I),lambda m:'%s.sg&&(%s.sg.rotation.x=%s.spin%%6.2832)'%(m[1],m[1],m[1]))
if p.endswith('.html'):
    j=s.index('<script>(()=>{')+8; s=s[:j]+H+s[j:]
else: s=H+s
open(p,'w',encoding='utf8',newline='').write(s)
if p.endswith('app.js'):
    q=os.path.join(os.path.dirname(p),'index.html'); t=open(q,encoding='utf8',newline='').read()
    t,n=re.subn(r'app\.js\?v=[0-9a-f]{8}','app.js?v='+hashlib.sha256(open(p,'rb').read()).hexdigest()[:8],t); assert n==1
    open(q,'w',encoding='utf8',newline='').write(t)
