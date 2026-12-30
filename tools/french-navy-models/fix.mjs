import {open,comps,io} from './lib.mjs';import {quantize,meshopt,prune,dedup} from '@gltf-transform/functions';import {MeshoptEncoder} from 'meshoptimizer';import fs from 'fs';import {execFileSync} from 'child_process';
// Repairs to the French Navy models, measured from published photos. Run once on a fresh upload, never on repaired files.
// Needs: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer; pip install --target pyl opencv-python-headless pillow
// Usage, from this folder: node fix.mjs <folder with fresh .glb files>/ <output folder> alsace,aquitaine,fdi,fdi_xl,...
// Then copy the output over interactives/french-navy/ships and run tools/fix_french_navy.py.
const SRC=process.argv[2],OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
const pl=A=>x=>{if(x<=A[0][0])return A[0][1]+(x-A[0][0]);for(let i=1;i<A.length;i++)if(x<=A[i][0]){const[a,b]=A[i-1],[c,d]=A[i];return b+(d-b)*(x-a)/(c-a)}const l=A.at(-1);return l[1]+(x-l[0])};
const mul=(m,e)=>[0,1,2].map(k=>m[k]*e[0]+m[4+k]*e[1]+m[8+k]*e[2]+m[12+k]);
function inv(m){const a=m,d=a[0]*(a[5]*a[10]-a[9]*a[6])-a[4]*(a[1]*a[10]-a[9]*a[2])+a[8]*(a[1]*a[6]-a[5]*a[2]),r=new Array(16).fill(0);r[0]=(a[5]*a[10]-a[9]*a[6])/d;r[4]=(a[8]*a[6]-a[4]*a[10])/d;r[8]=(a[4]*a[9]-a[8]*a[5])/d;r[1]=(a[9]*a[2]-a[1]*a[10])/d;r[5]=(a[0]*a[10]-a[8]*a[2])/d;r[9]=(a[8]*a[1]-a[0]*a[9])/d;r[2]=(a[1]*a[6]-a[5]*a[2])/d;r[6]=(a[4]*a[2]-a[0]*a[6])/d;r[10]=(a[0]*a[5]-a[4]*a[1])/d;for(let k=0;k<3;k++)r[12+k]=-(r[k]*a[12]+r[4+k]*a[13]+r[8+k]*a[14]);r[15]=1;return r}
class Ship{
 async load(s){this.s=s;Object.assign(this,await open(SRC+s+'.glb'));this.dirty=new Set();this.log=[];return this}
 uvTris(re,mt,t,sub){const R=[];for(const p of this.get(re))if(mt.test(p.mt))for(let i=0;i<p.t.length;i+=3){const q=[0,1,2].map(k=>{const j=p.t[i+k];return{x:p.v[j*3],y:p.v[j*3+1],z:p.v[j*3+2],n:p.n[j*3+1],u:[p.uv[j*2],p.uv[j*2+1]]}});const n=24,L=(u,v)=>{const w=1-u-v,m=k=>q[0][k]*w+q[1][k]*u+q[2][k]*v;return{x:m('x'),y:m('y'),z:m('z'),n:m('n'),u:[0,1].map(e=>q[0].u[e]*w+q[1].u[e]*u+q[2].u[e]*v)}};if(t(q)){R.push(q);continue}if(!sub)continue;for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const a=[L(i/n,j/n),L((i+1)/n,j/n),L(i/n,(j+1)/n)];if(t(a))R.push(a);if(i+j<n-1){const b=[L((i+1)/n,j/n),L((i+1)/n,(j+1)/n),L(i/n,(j+1)/n)];if(t(b))R.push(b)}}}return R}
 // affine texture fit u,v = a+b*h+c*w on the given faces
 fit(R,ax){const P=[];for(const q of R)for(const o of q)P.push([1,o[ax[0]],o[ax[1]],...o.u]);const M=[[0,0,0],[0,0,0],[0,0,0]],B=[[0,0,0],[0,0,0]];for(const p of P)for(let i=0;i<3;i++){for(let j=0;j<3;j++)M[i][j]+=p[i]*p[j];B[0][i]+=p[i]*p[3];B[1][i]+=p[i]*p[4]}const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D=det(M);const S=B.map(b=>[0,1,2].map(k=>det(M.map((r,i)=>r.map((x,j)=>j===k?b[i]:x)))/D));let e=0;for(const p of P)for(let k=0;k<2;k++)e=Math.max(e,Math.abs(S[k][0]+S[k][1]*p[1]+S[k][2]*p[2]-p[3+k]));this.log.push('fit err px '+(e*3072).toFixed(1));return(a,b)=>S.map(q=>q[0]+q[1]*a+q[2]*b)}
 paint(R,o={}){(this.jobs??=[]).push({tris:R.map(q=>q.map(x=>x.u)),...o})}
 get(re){return this.P.filter(p=>re.test(p.name))}
 move(p,c,f){this.dirty.add(p);for(const i of c.i){const q=f(p.v[i*3],p.v[i*3+1],p.v[i*3+2]);p.v[i*3]=q[0];p.v[i*3+1]=q[1];p.v[i*3+2]=q[2]}}
 drop(re,t){let n=0;for(const p of this.get(re)){const keep=[];let ch=0;for(const c of comps(p))if(t(c.b,p,c)){n++;ch=1}else for(const i of c.t)keep.push(i);if(ch){p.t=keep;this.dirty.add(p)}}this.log.push('removed '+n+' parts');return n}
 // flat paint: the texture spot of an existing plain face
 donor(re,mt,t){for(const p of this.get(re))if(p.mt===mt){let best=null;for(const c of comps(p))if(t(c.b))if(!best||c.t.length>best.t.length)best=c;if(best){const j=best.t[0];return{p,uv:[p.uv[j*2],p.uv[j*2+1]]}}}throw new Error(this.s+' no donor '+mt)}
 add(dn,V,T){ // V points, T triangles (flat shaded)
  const p=dn.p,n0=p.v.length/3,v=[...p.v],n=[...p.n],uv=[...p.uv];let k=n0;for(const t of T){const[a,b,c]=t.map(i=>V[i]),u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);const q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...q);if(l<1e-7)continue;for(const x of[a,b,c]){v.push(...x);n.push(...q.map(y=>y/l));uv.push(...(dn.f?dn.f(x[0],x[2],x[1]):dn.uv));p.t.push(k++)}}
  p.v=Float32Array.from(v);p.n=Float32Array.from(n);p.uv=Float32Array.from(uv);this.dirty.add(p)}
 hullZ(x,y,sd){let z=null;for(const p of this.get(/^Hull$/))for(let i=0;i<p.t.length;i+=3){const[a,b,c]=[0,1,2].map(k=>{const j=p.t[i+k]*3;return[p.v[j],p.v[j+1],p.v[j+2]]});const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(d)<1e-9)continue;const u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d,w=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;if(u<-1e-4||w<-1e-4||u+w>1.0001)continue;const q=a[2]+u*(b[2]-a[2])+w*(c[2]-a[2]);if(q*sd>0&&(z===null||q*sd>z*sd))z=q}return z}
 edge(x){let t=-9,w=0;for(const p of this.get(/^Hull$/))for(let i=0;i<p.t.length;i+=3){const a=[0,1,2].map(k=>p.t[i+k]*3),xs=a.map(j=>p.v[j]);if(Math.min(...xs)>x||Math.max(...xs)<x)continue;for(let k=0;k<3;k++){const j=a[k],q=a[(k+1)%3],d=p.v[q]-p.v[j],u=Math.abs(d)<1e-6?0:(x-p.v[j])/d;if(u<0||u>1)continue;const y=p.v[j+1]+u*(p.v[q+1]-p.v[j+1]),z=Math.abs(p.v[j+2]+u*(p.v[q+2]-p.v[j+2]));if(y>t+.03){t=y;w=z}else if(y>t-.03)w=Math.max(w,z)}}return[t,w]}
 async save(){{const N=new Set([...this.dirty].map(p=>p.node));for(const p of this.P)if(N.has(p.node))this.dirty.add(p)}
  for(const p of this.dirty){ // back to the node's own space, only the used points, normals recomputed from the moved faces where shapes were stretched
   const R=inv(p.node.getWorldMatrix()),map=new Map(),v=[],n=[],uv=[],t=[];const M=p.node.getWorldMatrix(),L=Math.hypot(M[0],M[1],M[2]);
   for(const i of p.t){let j=map.get(i);if(j===undefined){map.set(i,j=map.size);v.push(...mul(R,[p.v[i*3],p.v[i*3+1],p.v[i*3+2]]));const N=[p.n[i*3],p.n[i*3+1],p.n[i*3+2]];const w=[0,1,2].map(k=>(R[k]*N[0]+R[4+k]*N[1]+R[8+k]*N[2])*L),l=Math.hypot(...w)||1;n.push(...w.map(x=>x/l));uv.push(p.uv[i*2],p.uv[i*2+1])}t.push(j)}
   const d=this.d,buf=d.getRoot().listBuffers()[0],mk=(ty,a)=>d.createAccessor().setType(ty).setArray(a).setBuffer(buf);
   if(!t.length){p.prim.dispose();continue}
   p.prim.setAttribute('POSITION',mk('VEC3',Float32Array.from(v))).setAttribute('NORMAL',mk('VEC3',Float32Array.from(n))).setAttribute('TEXCOORD_0',mk('VEC2',Float32Array.from(uv))).setIndices(mk('SCALAR',v.length/3>65535?Uint32Array.from(t):Uint16Array.from(t)))}
  if(this.jobs){const t=this.d.getRoot().listTextures()[0],T=OUT+'/_'+this.s;fs.writeFileSync(T+'.webp',t.getImage());fs.writeFileSync(T+'.json',JSON.stringify(this.jobs));this.log.push('paint '+execFileSync('python3',['paint.py',T+'.webp',T+'.json',T+'2.webp','pyl']).toString().trim());t.setImage(new Uint8Array(fs.readFileSync(T+'2.webp')))}
  await this.d.transform(prune({keepLeaves:true,keepExtras:true}),meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:16,quantizeNormal:8,quantizeTexcoord:16}));
  await io.write(OUT+'/'+this.s+'.glb',this.d);console.log(this.s,this.log.join('; '),fs.statSync(SRC+this.s+'.glb').size,'->',fs.statSync(OUT+'/'+this.s+'.glb').size)}
}
// recompute a stretched face's normal, keeping smooth shading: scale normals by the inverse stretch
const slope=(f,x)=>(f(x+.05)-f(x-.05))/.1;
// a flat plate with a lip: outline pts [x,halfwidth,ytop,halfwidth below], bow last
function plate(S,deck,side,O,th){const V=[],T=[],B=[],BT=[];O.forEach(([x,w,y,wb,xb])=>{V.push([x,y,-w],[x,y,w]);B.push([x,y,-w],[x,y,w],[x,y-.16,-w],[x,y-.16,w],[xb??x,y-th,-wb],[xb??x,y-th,wb])});
 for(let i=0;i<O.length-1;i++){const a=i*2,b=a+2;T.push([a,a+1,b+1],[a,b+1,b]);const p=i*6,q=p+6;for(const[u,l]of[[0,2],[2,4]])BT.push([p+u,q+u,q+l],[p+u,q+l,p+l],[p+u+1,q+l+1,q+u+1],[p+u+1,p+l+1,q+l+1])}
 const e=(O.length-1)*6;BT.push([e,e+1,e+3],[e,e+3,e+2],[e+2,e+3,e+5],[e+2,e+5,e+4]);S.add(deck,V,T);S.add(side,B,BT)}
function rounded(S,x0,x1,tip,ov,h){const O=[],n=60,xa=x1-tip.a,wa=h.f(xa)[1]+ov,wt=tip.w,xc=x1-tip.r;const W=x=>{const u=Math.max(0,Math.min(1,(x-x0)/5));let s=0,c=0;for(let d=-3;d<=3;d+=.5){s+=h.f(Math.min(Math.max(x+d,h.min??x0),h.max))[1];c++}const w=s/c+ov*u;return x>xa?Math.max(w,wa+(wt-wa)*Math.min(1,(x-xa)/(xc-xa))):w};
 const xs=[];for(let i=0;i<=n;i++)xs.push(x0+(xc-x0)*i/n);for(let i=1;i<=14;i++)xs.push(xc+tip.r*Math.sin(i/14*Math.PI/2));for(const x of xs){const[t,w]=h.f(Math.min(x,h.max));const r=x>xc?W(xc)*Math.sqrt(Math.max(0,1-((x-xc)/tip.r)**2)):W(x);O.push([x,Math.max(.04,r),t+h.up,Math.max(.03,Math.min(w,r)),Math.min(x,h.max)])}return O}
function blob(V,T,c,r,n=8){const o=V.length;for(let i=0;i<=n;i++)for(let j=0;j<n*2;j++){const a=i/n*Math.PI,b=j/n*Math.PI;V.push([c[0]+r*Math.sin(a)*Math.cos(b),c[1]+r*Math.cos(a),c[2]+r*Math.sin(a)*Math.sin(b)])}for(let i=0;i<n;i++)for(let j=0;j<n*2;j++){const a=o+i*n*2+j,b=o+i*n*2+(j+1)%(n*2),c2=a+n*2,d=b+n*2;T.push([a,b,d],[a,d,c2])}}
// close the open corners of the simple rubber boats
function boats(S){let k=0;for(const p of S.get(/RHIB|Boat|Lifeb/)){const C=comps(p).filter(c=>c.i.size>=12&&c.i.size<120).map(c=>{const I=[...c.i],m=[0,1,2].map(a=>(c.b[a]+c.b[a+3])/2);let best=0,e=null;for(const i of I)for(const j of I){const d=Math.hypot(...[0,1,2].map(a=>p.v[i*3+a]-p.v[j*3+a]));if(d>best){best=d;e=[i,j]}}const dir=[0,1,2].map(a=>(p.v[e[1]*3+a]-p.v[e[0]*3+a])/best);let ends=[-1,1].map(s=>{let far=-9;for(const i of I)far=Math.max(far,s*[0,1,2].reduce((q,a)=>q+(p.v[i*3+a]-m[a])*dir[a],0));const pts=I.filter(i=>s*[0,1,2].reduce((q,a)=>q+(p.v[i*3+a]-m[a])*dir[a],0)>far-.25*best);const c0=[0,1,2].map(a=>pts.reduce((q,i)=>q+p.v[i*3+a],0)/pts.length);const r=Math.max(...pts.map(i=>Math.hypot(...[0,1,2].map(a=>p.v[i*3+a]-c0[a]))));return{c:c0,r}});return{best,ends,uv:[p.uv[I[0]*2],p.uv[I[0]*2+1]]}}).filter(c=>c.best>.8&&c.ends[0].r<.45&&c.ends[0].r>.12&&c.best/c.ends[0].r>4);
  const add=[];for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)for(const a of C[i].ends)for(const b of C[j].ends){const d=Math.hypot(...a.c.map((x,q)=>x-b.c[q]));if(d<.7&&Math.abs(a.r-b.r)<.12&&!add.some(o=>Math.hypot(...o.c.map((x,q)=>x-a.c[q]))<.3))add.push({c:a.c.map((x,q)=>(x+b.c[q])/2),r:(a.r+b.r)/2*1.0,uv:C[i].uv})}
  for(const o of add){const V=[],T=[];blob(V,T,o.c,o.r);S.add({p,uv:o.uv},V,T);k++}}
 if(k)S.log.push('boat corners '+k)}
// tiny loose pieces: slide each one over to the nearest surface
function snap(S,list){for(const[name,box,d]of list){let n=0;for(const p of S.get(name))for(const c of comps(p))if(box.every((x,i)=>i<3?c.b[i]>=x-.15:c.b[i]<=x+.15)){S.move(p,c,(x,y,z)=>[x+d[0],y+d[1],z+d[2]]);n++}S.log.push('snapped '+n)}}

// a chamfered block: layers [y,x0,x1,halfwidth,chamfer] stacked upwards, closed on top
function block(L){const V=[],T=[];for(const[y,a,b,w,c]of L)V.push([a+c,y,-w],[b-c,y,-w],[b,y,-w+c],[b,y,w-c],[b-c,y,w],[a+c,y,w],[a,y,w-c],[a,y,-w+c]);
 for(let l=0;l<L.length-1;l++)for(let i=0;i<8;i++){const j=(i+1)%8,p=l*8,q=p+8;T.push([p+i,q+i,q+j],[p+i,q+j,p+j])}
 const t=(L.length-1)*8;for(let i=1;i<7;i++)T.push([t,t+i+1,t+i]);return[V,T]}
const flip=T=>T.map(([a,b,c])=>[a,c,b]);

// cut a box out of the model: planes [axis,limit,sign]; what falls inside goes to `to` or is thrown away
function cut(S,re,planes,to){for(const p of S.get(re)){let ch=0;const T=[],pt=j=>[...p.v.slice(j*3,j*3+3),...p.n.slice(j*3,j*3+3),...p.uv.slice(j*2,j*2+2)],nv=[],keepV=[],moved=[];
 for(let i=0;i<p.t.length;i+=3){let poly=[0,1,2].map(k=>pt(p.t[i+k])),outs=[];for(const[a,l,s]of planes){const d=poly.map(q=>(q[a]-l)*s),I=[],O=[];for(let k=0;k<poly.length;k++){const m=(k+1)%poly.length;(d[k]>=0?I:O).push(poly[k]);if(d[k]>=0!==d[m]>=0){const u=d[k]/(d[k]-d[m]),x=poly[k].map((v,e)=>v+(poly[m][e]-v)*u);I.push(x);O.push(x)}}if(O.length>2)outs.push(O);poly=I;if(poly.length<3)break}
  if(poly.length<3){T.push(p.t[i],p.t[i+1],p.t[i+2]);continue}ch++;for(const o of outs)for(let k=1;k<o.length-1;k++)keepV.push(o[0],o[k],o[k+1]);for(let k=1;k<poly.length-1;k++)moved.push(poly[0],poly[k],poly[k+1])}
 if(!ch)continue;const app=(q,L,uv)=>{const n=q.v.length/3;q.v=Float32Array.from([...q.v,...L.flatMap(x=>x.slice(0,3))]);q.n=Float32Array.from([...q.n,...L.flatMap(x=>x.slice(3,6))]);q.uv=Float32Array.from([...q.uv,...L.flatMap(x=>uv??x.slice(6,8))]);for(let k=0;k<L.length;k++)q.t.push(n+k);S.dirty.add(q)};
 p.t=T;S.dirty.add(p);app(p,keepV);if(to)app(to.p,moved,to.uv)}}

const J={
 async prevaux(id){const S=await new Ship().load(id); // Trolley de Prevaux, checked against the Naval Group picture and the show model
  const Y=pl([[0,0],[5,5],[9.3,10.05],[9.9,11],[12.2,13.1],[14.5,15.25],[21,22.3],[26.2,26.9]]),X=pl([[69,69],[75.5,73.5],[81,78.4],[87.5,87.5],[93,93]]);
  S.paint(S.uvTris(/^Hull$/,/Hull_Grey/,q=>q.every(o=>o.x>77&&o.x<88.6&&o.y>1&&o.y<4.9&&Math.abs(o.z)>.6),1),{d:3,k:151}); // shadow of the old anchor box
  const gun=/^RapidFire/;S.drop(/^GunDeck$/,b=>b[0]>70.9&&b[3]<77&&b[1]>6.85&&b[2]>-2&&b[5]<2&&b[4]<8.5&&b[4]>6.95);
  S.drop(/^BowFittings$/,(b,p,c)=>b[0]>82.5&&b[3]<86&&b[1]>1.1&&b[4]<4.55&&(b[3]-b[0])>2); // anchor boxes that stuck out
  const at=(x,y,mast)=>{const k=Math.max(0,Math.min(1,(71-x)/2)),wy=Math.max(0,Math.min(1,(y-1.5)/2)),y2=y+(y>0?(Y(y)-y)*k:0);return[x+(x>69?(X(x)-x)*wy:0)+(mast&&y>14.6?1.3*Math.min(1,(y2-15.3)/7):0),y2]};
  for(const p of S.P){if(gun.test(p.name))continue;const mast=/Mast/.test(p.name);S.dirty.add(p);
   if(p.name==='NavRadar_1'){const q=at(51.6,14.85),r=p.node.getName().endsWith('_mesh')?p.node.getParentNode():p.node;p.nav=[q[0]-51.6,q[1]-14.85];for(let i=0;i<p.v.length;i+=3)p.v[i+1]+=p.nav[1];if(!S.navd){S.navd=1;const t=r.getTranslation();r.setTranslation([t[0],t[1]+p.nav[1],t[2]])}continue}
   for(const c of comps(p)){const b=c.b;if(b[4]<1.5)continue;if(p.name==='BowFittings'&&b[0]>83.4&&b[3]<85.5&&b[1]>1.7&&b[4]<3.9){const sd=Math.sign(b[2]+b[5]);S.move(p,c,(x,y,z)=>[x-1.1,y+.05,z+sd*.62]);continue}
    if(Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])<3.2&&p.name!=='Hull'&&!/^(Bridge|House|GunDeck|HouseDetails|Extra_Sides|Extra_Walls|Extra_Wipers|HullMarks)$/.test(p.name)){const m=(b[0]+b[3])/2,q=at(m,b[1],mast);const d=[q[0]-m,q[1]-b[1]];S.move(p,c,(x,y,z)=>[x+d[0],y+d[1],z])}
    else S.move(p,c,(x,y,z)=>{const q=at(x,y,mast);return[q[0],q[1],z]})}}
  // the RAPIDFire's stepped, angular housing on its sloped plinth, 1.2 m further forward
  const G=1.2,dy=-.75,tr=S.get(/^RapidFire_40mm_Turret$/)[0].node.getParentNode();{const t=tr.getTranslation();tr.setTranslation([t[0]+G,t[1]+dy,t[2]])}
  for(const p of S.get(gun)){S.dirty.add(p);const b=/Base/.test(p.name);for(let i=0;i<p.v.length;i+=3){p.v[i]+=G;p.v[i+1]+=b?dy:dy+(/Barrel/.test(p.name)?.12:0)}}
  S.drop(/^RapidFire_40mm_(Turret|Base)$/,()=>1);
  const gx=74.6,part=(re,mt,L)=>{const p=S.get(re).find(p=>p.mt===mt),d=S.donor(/^House$/,'Hull_Grey',()=>1);const[V,T]=block(L.map(([y,a,b,w,c])=>[y,gx+a,gx+b,w,c]));S.add({p,uv:mt==='Hull_Grey'?d.uv:S.eq},V,T)};
  S.eq=(()=>{const p=S.get(/^RapidFire_40mm_Barrel$/)[0],j=p.t[0];return[p.uv[j*2],p.uv[j*2+1]]})();
  part(/Base$/,'Hull_Grey',[[6.88,-2.05,1.62,1.85,.45],[7.15,-2.05,1.62,1.85,.45],[7.75,-1.62,1.46,1.48,.35]]);
  part(/Turret$/,'Equipment',[[7.75,-1.42,1.42,1.26,.3],[7.83,-1.42,1.42,1.26,.3]]);
  part(/Turret$/,'Hull_Grey',[[7.83,-1.5,1.5,1.34,.32],[8.92,-1.33,1.36,1.16,.3]]);
  part(/Turret$/,'Equipment',[[8.92,-1.24,1.26,1.07,.28],[8.98,-1.24,1.26,1.07,.28]]);
  { // upper half: flat behind, roof falling away towards the gun
   const[V,T]=block([[8.98,-1.3,1.32,1.13,.3],[9.98,-1.12,.92,.86,.26]].map(([y,a,b,w,c])=>[y,gx+a,gx+b,w,c]));for(const i of[10,11])V[i][1]-=.34;for(const i of[9,12])V[i][1]-=.2;S.add({p:S.get(/Turret$/).find(p=>p.mt==='Hull_Grey'),uv:S.donor(/^House$/,'Hull_Grey',()=>1).uv},V,T)}
  part(/Turret$/,'Equipment',[[8.98,.85,1.42,.24,.05],[9.72,.75,1.2,.22,.05]]); // slot for the barrel
  part(/Turret$/,'Equipment',[[9.9,-.62,-.22,.2,.08],[10.32,-.6,-.24,.18,.08]]); // sight
  // anchors in their dark pockets, and the black band at the waterline, as on the real ship afloat in November 2026
  const HG=S.donor(/^House$/,'Hull_Grey',()=>1).uv,BK=S.donor(/./,'Black',()=>1);
  for(const p of S.get(/^BowFittings$/))if(p.mt==='Equipment')for(const c of comps(p))if(c.b[0]>82.5&&c.b[3]<84.3&&c.b[1]>2.3&&c.b[4]<4)for(const i of c.i)p.uv.set(HG,i*2);
  for(const sd of[-1,1]){const P=[[82.5,1.2],[85.75,1.2],[84.85,4.15],[81.75,4.05]],V=[],T=[],n=8;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=i/n,v=j/n,x=(P[0][0]*(1-u)+P[1][0]*u)*(1-v)+(P[3][0]*(1-u)+P[2][0]*u)*v,y=(P[0][1]*(1-u)+P[1][1]*u)*(1-v)+(P[3][1]*(1-u)+P[2][1]*u)*v;V.push([x,y,(S.hullZ(x,y,sd)??0)+sd*.05])}
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;T.push([a,b,b+1],[a,b+1,a+1])}S.add(BK,V,sd>0?T:flip(T))}
  // starboard quarter: open working deck with the folded crane instead of a full-height wall
  const Q=[[0,30,-1],[1,7.9,1],[2,4,1]],zs=x=>S.hullZ(x,7.8,1)??6.8,zr=S.hullZ(30,11.7,1)??6.5,edge=[];for(let x=24.1;x<30.05;x+=.59)edge.push([Math.min(x,30),zs(Math.min(x,30))]);const x0=edge[0][0]-.55;
  S.drop(/^(Extra_Sides|FlightDeck|RoofGear|RoofHouses|HouseDetails|Extra_Walls|Extra_Wipers|Extra_Roofs|Fittings)$/,b=>b[3]<30.6&&b[0]>22&&b[1]>7.5&&b[5]>4.02&&(b[2]>3.2||b[5]-b[2]<1.2)&&b[3]-b[0]<2);
  cut(S,/^(Hull|House|FlightDeck|RoofGear|RoofHouses|Hangar.*)$/,Q);
  {const h={p:S.donor(/^RoofHouses$/,'Hull_Grey',()=>1).p,uv:HG},dkd=S.donor(/^Hull$/,'Deck',()=>1),eqd=S.donor(/^RoofGear$/,'Equipment',()=>1),V=[],T=[];const quad=(d,a,b,c,e)=>S.add(d,[a,b,c,e],[[0,1,2],[0,2,3],[0,2,1],[0,3,2]]);
   for(const[x,z]of edge)V.push([x,7.9,4],[x,7.9,z]);V.unshift([x0,7.9,4],[x0,7.9,edge[0][1]]);for(let i=0;i<V.length/2-1;i++){const a=i*2;T.push([a,a+1,a+3],[a,a+3,a+2],[a,a+3,a+1],[a,a+2,a+3])}S.add(dkd,V,T);
   quad(h,[x0,7.9,4],[30,7.9,4],[30,11.91,4],[x0+.05,11.91,4]);quad(h,[24.5,11.9,4],[30.3,11.9,4],[30.2,13.38,4],[24.6,13.38,4]);quad(h,[30,7.9,4],[30,7.9,zs(30)],[30,11.91,zr],[30,11.91,4]);
   const F=[],G=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2,x=30-1.4*(1-Math.sin(t)),y=7.9+1.4*(1-Math.cos(t));F.push([x,y,(S.hullZ(30.05,y,1)??zs(30))-.01])}F.push([30.01,7.9,zs(30)]);for(let i=0;i<8;i++)G.push([9,i,i+1],[9,i+1,i]);S.add(h,F,G);
   const tube=(d,a,b,r)=>{const D=b.map((x,i)=>x-a[i]),l=Math.hypot(...D),e=D.map(x=>x/l),u=Math.abs(e[1])>.9?[1,0,0]:[0,1,0],p=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]],m=Math.hypot(...p),U=p.map(x=>x/m),W=[e[1]*U[2]-e[2]*U[1],e[2]*U[0]-e[0]*U[2],e[0]*U[1]-e[1]*U[0]],V=[],T=[],n=r>.1?10:5;for(const c of[a,b])for(let i=0;i<n;i++){const t=i/n*6.2832;V.push(c.map((x,k)=>x+r*(U[k]*Math.cos(t)+W[k]*Math.sin(t))))}for(let i=0;i<n;i++){const j=(i+1)%n;T.push([i,j,n+j],[i,n+j,n+i],[i,n+j,j],[i,n+i,n+j])}for(let i=1;i<n-1;i++)T.push([0,i,i+1],[0,i+1,i],[n,n+i,n+i+1],[n,n+i+1,n+i]);S.add(d,V,T)};
   const rail=P=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/1.3));for(let j=0;j<=n;j++){const q=a.map((x,k)=>x+(b[k]-x)*j/n);tube(h,q,[q[0],q[1]+1,q[2]],.025)}for(const f of[.35,.68,1])tube(h,[a[0],a[1]+f,a[2]],[b[0],b[1]+f,b[2]],.017)}};
   rail([[x0+.1,7.9,4.2],[x0+.1,7.9,edge[0][1]-.1],[28.4,7.9,zs(28.4)-.1]]);rail([[x0+.1,11.91,4.05],[30,11.91,4.05],[30,11.91,zr-.05]]);rail([[24.65,13.38,3.95],[30.15,13.38,3.95]]);
   tube(h,[25.2,7.9,5.4],[25.2,9.9,5.4],.24);tube(h,[25.2,9.7,5.4],[24.5,11.1,5.3],.17);tube(eqd,[24.5,11.1,5.3],[24.2,9.3,5.7],.13);tube(h,[25.2,8.7,5.4],[24.75,10.5,5.35],.08);tube(eqd,[25.2,7.9,5.4],[25.2,8.2,5.4],.38);
   const bx=(d,a,b)=>{const[V,T]=block([[a[1],a[0],b[0],(b[2]-a[2])/2,.04],[b[1],a[0],b[0],(b[2]-a[2])/2,.04]]);S.add(d,V.map(v=>[v[0],v[1],v[2]+(a[2]+b[2])/2]),T)};bx(h,[27,7.9,4.05],[28.1,9.2,4.75]);bx(eqd,[28.6,9,4],[29.3,9.6,4.15]);bx(h,[26,7.98,4],[26.8,9.95,4.06])}
  cut(S,/^Hull$/,[[1,1.2,-1],[1,.49,1]],BK);
  S.drop(/^Extra_Roofs$/,b=>b[0]>21.5&&b[3]<21.8&&b[1]>6.9&&b[4]<7.4&&b[2]>4.7&&b[5]<5.5); // left hanging in the air
  for(const p of S.get(/^ForedeckGear$/))for(const c of comps(p))if(c.b[0]>90.3&&c.b[1]>6.4){const t=S.edge(90.6)[0]-.02;if(!S.js)S.js=c.b[1]-t;S.move(p,c,(x,y,z)=>[x,y-Math.max(0,S.js),z])}
  S.log.push('heights, gun, anchors, mooring openings, starboard quarter, waterline band');boats(S);await S.save()},
 async blaison(id){const S=await new Ship().load(id); // A69: hull line corrected and everything above the deck rebuilt from side photos of Commandant Blaison and her sisters
  // --- hull: sheer line, stem and stern
  const E=[];for(let i=0;i<=161;i++)E.push(S.edge(Math.min(80,Math.max(1.5,i/2)))[0]);const at=x=>{const u=Math.max(0,Math.min(160.99,x*2)),i=Math.floor(u);return E[i]+(E[i+1]-E[i])*(u-i)};
  const D=pl([[0,2.55],[33,2.5],[55.7,2.62],[62,2.95],[68.7,3.45],[80.5,4.15]]),cl=v=>Math.max(0,Math.min(1,v));
  const hm=(x,y,z)=>{const k=y>0?1-cl(y/at(x)):1,ks=y>0?k:1-cl(-y);return[x+2*k*cl((x-66)/10.5)-1.6*ks*cl((8-x)/5.5),y>0?y*D(x)/at(x):y,z]};
  for(const p of S.P)if(p.name==='Hull'||p.name==='Hull_Details'&&p.mt==='Markings'){S.dirty.add(p);for(let i=0;i<p.v.length;i+=3){const q=hm(p.v[i],p.v[i+1],p.v[i+2]);p.v.set(q,i)}}
  const WALL=(x,z,y)=>[(286+cl(((y??5)-2)/9)*96)/1000,(765+(x+z*.6)/80*220)/1000],DK=(x,z)=>[(59+z*8)/1000,(345+x/80*205)/1000];
  for(const p of S.get(/^Hull$/)){if(p.mt==='Deck')for(let i=0;i<p.v.length/3;i++)p.uv.set(DK(p.v[i*3],p.v[i*3+2]),i*2);
   if(p.mt==='Hull_Grey')for(let i=0;i<p.v.length/3;i++)if(p.v[i*3+1]>0){p.uv.set([(286+cl(p.v[i*3+1]/4.5)*96)/1000,(765+p.v[i*3]/80*220)/1000],i*2)}}
  // --- clear the old upper works, keep the names
  const white=S.donor(/^NavRadar_1$/,'Markings',()=>1).uv,grey=S.donor(/^Gun_100mm_Turret$/,'Hull_Grey',()=>1).uv,dark=S.donor(/^Gun_100mm_Barrel$/,'Equipment',()=>1).uv,railc=S.donor(/^Rails$/,'Detail_Grey',()=>1).uv,orange=[.012,.07];
  const keep={};for(const p of S.P)keep[p.name+'|'+p.mt]=p;
  for(const p of S.P)if(/^(Superstructure|Superstructure_Upper|Extra_.*|Fittings|Rails|Mast|Director|NavRadar_.|Gun_100mm_(Base|Turret))$/.test(p.name)||p.name==='Hull_Details'&&p.mt!=='Markings'){p.t=[];S.dirty.add(p)}
  // moving parts: shift the node and its geometry together
  const shift=(re,node,d)=>{const n=S.d.getRoot().listNodes().find(n=>n.getName()===node),t=n.getTranslation();n.setTranslation(t.map((v,i)=>v+d[i]));for(const p of S.get(re)){S.dirty.add(p);for(let i=0;i<p.v.length;i++)p.v[i]+=d[i%3]}};
  const K=new Map(),B=(n,mt,f)=>{const k=n+mt+(typeof f==='function'?f.name:f);if(!K.has(k))K.set(k,{p:keep[n+'|'+mt]??(()=>{throw Error(n+mt)})(),f:typeof f==='function'?f:null,uv:f,V:[],T:[]});return K.get(k)};
  const put=(b,V,T)=>{const o=b.V.length;b.V.push(...V);for(const t of T)b.T.push(t.map(i=>i+o))};
  const out=(b,V,T)=>{const c=[0,1,2].map(k=>V.reduce((s,v)=>s+v[k],0)/V.length);put(b,V,T.map(t=>{const[p,q,r]=t.map(i=>V[i]),u=q.map((x,i)=>x-p[i]),w=r.map((x,i)=>x-p[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];return n.reduce((s,x,i)=>s+x*(p[i]-c[i]),0)<0?[t[0],t[2],t[1]]:t}))};
  const box=(b,x0,x1,y0,y1,z0,z1)=>out(b,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[[0,1,2],[0,2,3],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]]);
  const cyl=(b,p,q,r0,r1=r0,n=14)=>{const d=q.map((x,i)=>x-p[i]),l=Math.hypot(...d),e=d.map(x=>x/l),a=Math.abs(e[1])>.9?[1,0,0]:[0,1,0],u=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],m=Math.hypot(...u),U=u.map(x=>x/m),W=[e[1]*U[2]-e[2]*U[1],e[2]*U[0]-e[0]*U[2],e[0]*U[1]-e[1]*U[0]],V=[],T=[];
   for(const[c,r]of[[p,r0],[q,r1]])for(let i=0;i<n;i++){const t=(i+.5)/n*Math.PI*2;V.push(c.map((x,k)=>x+r*(U[k]*Math.cos(t)+W[k]*Math.sin(t))))}for(let i=0;i<n;i++){const j=(i+1)%n;T.push([i,j,n+j],[i,n+j,n+i])}for(let i=1;i<n-1;i++)T.push([0,i,i+1],[n,n+i,n+i+1]);out(b,V,T)};
  const bar=(b,p,q,r=.04,n=5)=>cyl(b,p,q,r,r,n),ball=(b,c,r,n=12)=>{const V=[],T=[];blob(V,T,c,r,n);out(b,V,T)};
  const oct=(b,L,top)=>{const[V,T]=block(L);put(b,V,top?T.slice(0,-6):T);if(top)put(top,V.slice(-8).map(v=>[v[0],v[1]+.004,v[2]]),T.slice(-6).map(t=>t.map(i=>i-(L.length-1)*8)))};
  // a side profile given thickness, with softened edges
  const prof=(b,P,z0,z1,c0=0,c1=0)=>{const n=P.length,m=[0,1].map(k=>P.reduce((s,p)=>s+p[k],0)/n),ins=c=>P.map(p=>{const d=[p[0]-m[0],p[1]-m[1]],l=Math.hypot(...d);return[p[0]-d[0]/l*c,p[1]-d[1]/l*c]}),R=[];
   if(c0)R.push([z0,ins(c0)],[z0+c0*.3,ins(c0*.3)]);R.push([z0+c0,P],[z1-c1,P]);if(c1)R.push([z1-c1*.3,ins(c1*.3)],[z1,ins(c1)]);const V=[],T=[];for(const[z,Q]of R)for(const q of Q)V.push([...q,z]);for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,a=r*n,c=a+n;T.push([a+i,a+j,c+j],[a+i,c+j,c+i])}const e=(R.length-1)*n;for(let i=1;i<n-1;i++)T.push([0,i,i+1],[e,e+i,e+i+1]);out(b,V,T)};
  const W=x=>S.edge(x)[1],wc=new Map(),w=x=>{const k=Math.round(x*10);if(!wc.has(k))wc.set(k,W(k/10));return wc.get(k)};
  // flush sides: follow the hull edge from the deck up
  const loft=(b,top,x0,x1,y0,y1,inset=0)=>{const V=[],T=[],n=Math.max(1,Math.ceil((x1-x0)/1.4));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=w(x)-inset,y=y0??D(x)-.03;V.push([x,y,-z],[x,y1,-z],[x,y,z],[x,y1,z])}
   for(let i=0;i<n;i++){const a=i*4,c=a+4;T.push([a,c+1,c],[a,a+1,c+1],[a+2,c+2,c+3],[a+2,c+3,a+3])}const e=n*4;T.push([0,2,3],[0,3,1],[e,e+3,e+2],[e,e+1,e+3]);put(b,V,T);const Q=[],U=[];for(let i=0;i<n;i++){const a=i*4+1,c=a+4;U.push([a,a+2,c+2],[a,c+2,c])}put(top,V.map(v=>[v[0],v[1]+.003,v[2]]),U)};
  const wa=B('Superstructure','Hull_Grey',WALL),dk=B('Superstructure','Deck',DK),up=B('Superstructure_Upper','Hull_Grey',WALL),gr=B('Superstructure_Upper','Hull_Grey',grey),eq=B('Superstructure_Upper','Equipment',dark),wh=B('Superstructure_Upper','Markings',white),bl=B('Superstructure_Upper','Black',dark),gl=B('Superstructure_Upper','Glass',dark),or=B('Superstructure_Upper','Equipment',orange),ma=B('Mast','Hull_Grey',grey),mb=B('Mast','Black',dark),me=B('Mast','Equipment',dark),ra=B('Rails','Detail_Grey',railc);
  const rail=(P,h=.95,sp=1.5)=>{for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=Math.hypot(...a.map((x,k)=>c[k]-x)),n=Math.max(1,Math.round(l/sp)),L=t=>a.map((x,k)=>x+(c[k]-x)*t);for(let j=0;j<=n;j++){if(j===n&&i<P.length-2)continue;const p=L(j/n);cyl(ra,p,[p[0],p[1]+h,p[2]],.026,.026,4)}for(const f of[.36,.68,1])cyl(ra,[a[0],a[1]+h*f,a[2]],[c[0],c[1]+h*f,c[2]],f===1?.022:.015,f===1?.022:.015,4)}};
  const line=(x0,x1,y,inset,sd,st=1.5)=>{const P=[],n=Math.max(1,Math.round(Math.abs(x1-x0)/st));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;P.push([x,typeof y==='function'?y(x):y,sd*(w(x)-inset)])}return P};
  // --- main walls
  const U1=4.75,U2=7;loft(wa,dk,33,55.7,null,U1);loft(wa,dk,12.3,19.3,null,U1);loft(wa,dk,49.3,55.7,U1-.02,U2);loft(wa,dk,28.2,33.02,U1-.16,U1);loft(wa,dk,19.28,28.2,U1-.16,U1,.95);
  box(wa,19.2,33.1,2.4,U1-.1,-3.5,3.5);
  for(const sd of[-1,1]){const V=[],T=[],n=9;for(let i=0;i<=n;i++){const t=i/n*Math.PI/2,x=33.02-1.5*(1-Math.sin(t)),y=2.45+1.5*(1-Math.cos(t)),xx=33.02-1.5+1.5*Math.sin(t),yy=2.47+1.5*(1-Math.cos(t));V.push([xx,yy,sd*(w(xx)-.01)],[xx,yy,sd*(w(xx)-.12)])}V.push([33.02,2.47,sd*(w(33)-.01)],[33.02,2.47,sd*(w(33)-.12)]);const c=V.length-2;for(let i=0;i<n;i++){const a=i*2,F=[[c,a,a+2],[c+1,a+3,a+1],[a,a+1,a+3],[a,a+3,a+2]];T.push(...F)}for(const t of T){put(wa,t.map(i=>V[i]),[[0,1,2],[0,2,1]])}}
  oct(wa,[[2.5,55.6,59.7,4,.9],[U2,55.6,59.7,4,.9]],dk);{const V=[],T=[];loft(wa,dk,55.65,58.3,U2-.17,U2)}
  // wheelhouse and its windows
  oct(up,[[U2,54.8,59.25,3.75,1.25],[7.28,54.8,59.3,3.8,1.25],[7.85,54.8,59.45,3.95,1.3],[8.02,54.8,59.45,3.95,1.3]],B('Superstructure_Upper','Deck',DK));
  {const at2=(y,k)=>{const u=(y-7.28)/.57;return[59.3+.15*u+k,3.8+.15*u+k,1.25+.05*u]},win=(p,q,n,g=.13)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let i=0;i<n;i++){const a=(i+g/2)/n,c=(i+1-g/2)/n,V=[];for(const[y,s]of[[7.33,0],[7.82,1]])for(const t of[a,c]){const P=p[2](y),Q=q[2](y);V.push([P[0]+(Q[0]-P[0])*t,y,P[1]+(Q[1]-P[1])*t])}put(gl,V,[[0,2,3],[0,3,1],[0,3,2],[0,1,3]])}},o=.03;
   const F=sd=>y=>{const[X,z,c]=at2(y,o);return[X,sd*(z-c)]},C=sd=>y=>{const[X,z,c]=at2(y,o);return[X-c,sd*z]},A=(x,sd)=>y=>{const[X,z]=at2(y,o);return[x,sd*z]};const P=f=>[...f(7.3),f];
   win(P(F(-1)),P(F(1)),5);for(const sd of[-1,1]){win(P(F(sd)),P(C(sd)),2);win(P(C(sd)),P(A(55.3,sd)),3)}}
  box(up,51.1,54.8,U2,8.3,-4.25,4.25);box(dk,51.25,54.7,8.29,8.305,-4.1,4.1);box(up,55,56.8,8.02,9.05,-2.6,-1);box(up,55,56.8,8.02,9.05,1,2.6);
  oct(up,[[U2,47.9,49.8,.75,.3],[8,47.9,49.8,.75,.3],[8.05,47.6,50.1,1.25,.35],[9,47.5,50.2,1.35,.35]],dk);
  // long house with the walkway round it
  box(up,38.1,49.4,U1,U2,-3.35,3.35);box(up,34.7,38.2,U1,U2-.35,-2.6,2.6);for(const sd of[-1,1]){box(dk,38.4,49.35,U2-.1,U2+.02,Math.min(sd*3.3,sd*4.1),Math.max(sd*3.3,sd*4.1));box(up,39.2,42.6,U2-.14,U2+.03,Math.min(sd*3.3,sd*4.9),Math.max(sd*3.3,sd*4.9));for(const x of[39.4,42.4])prof(up,[[x-.03,U2-.1],[x+.03,U2-.1],[x+.03,U2-.12],[x-.03,U2-.12]],sd*3.3,sd*4.8);
   for(const x of[41.6,43.6])cyl(bl,[x,6.4,sd*3.3],[x,6.4,sd*3.375],.13);for(const x of[47.8,46.8,44.9])cyl(bl,[x,4.1,sd*(w(x)-.05)],[x,4.1,sd*(w(x)+.02)],.11);
   for(const[x,y0,z]of[[36.2,U1,2.6],[46,U1,3.35],[30.8,2.55,3.5],[22,2.55,3.5],[25.4,2.55,3.5],[57,2.7,4]]){box(gr,x-.38,x+.38,y0+.12,y0+1.95,Math.min(sd*z,sd*(z+.05)),Math.max(sd*z,sd*(z+.05)));cyl(eq,[x+.25,y0+1.05,sd*z],[x+.25,y0+1.05,sd*(z+.1)],.05)}
   // life rafts and rings
   for(const[x,y,z]of[[53.6,7.75,4.6],[44.4,7.5,3.85],[43,7.5,3.85]]){cyl(wh,[x-.6,y,sd*z],[x+.6,y,sd*z],.33);for(const e of[-.3,.3])cyl(eq,[x+e-.03,y,sd*z],[x+e+.03,y,sd*z],.345);box(gr,x-.5,x+.5,y-.45,y-.3,sd*z-.25,sd*z+.25)}
   for(const[x,y,z]of[[52,7.75,4.25],[45,6.2,3.36],[29.5,3.7,3.5],[6,3.05,w(6)-.3]]){const n=14;for(let i=0;i<n;i++){const a=i/n*6.2832,c=(i+1)/n*6.2832;bar(or,[x+.3*Math.cos(a),y+.3*Math.sin(a),sd*(z+.06)],[x+.3*Math.cos(c),y+.3*Math.sin(c),sd*(z+.06)],.06)}}}
  // funnel and its block
  box(up,38.6,41.9,U2,9.25,-2.1,2.1);prof(up,[[34.2,U1],[34.4,7],[35.6,9.6],[36.3,10.8],[39,10.8],[39,U1]],-1.35,1.35,.35,.35);prof(bl,[[36.35,10.78],[36.15,11.5],[39.1,11.4],[39.05,10.78]],-1.2,1.2,.25,.25);cyl(bl,[37.6,11.3,0],[37.35,12.1,0],.55,.55);
  for(const sd of[-1,1]){for(const[x,y,s]of[[37.8,9.45,.2],[36.3,8.85,.3]])box(bl,x-s,x+s,y-s,y+s,Math.min(sd*1.3,sd*1.37),Math.max(sd*1.3,sd*1.37));cyl(wh,[37.9,10.35,sd*1.3],[37.9,10.35,sd*1.37],.19)}
  // director on its pedestal
  cyl(up,[45.5,U2,0],[45.5,8.6,0],.72,.6);cyl(up,[45.5,8.6,0],[45.5,9.1,0],.6,1.6,18);cyl(dk,[45.5,9.1,0],[45.5,9.18,0],1.65,1.65,18);{const P=[];for(let i=0;i<=14;i++){const a=i/14*6.2832;P.push([45.5+1.6*Math.cos(a),9.18,1.6*Math.sin(a)])}rail(P,.95,.8)}
  {const n=S.d.getRoot().listNodes().find(n=>n.getName()==='Director');n.setTranslation([45.5,9.18,0]);const g=B('Director','Hull_Grey',grey),m=B('Director','Markings',white),q=B('Director','Equipment',dark);cyl(g,[45.5,9.18,0],[45.5,10,0],.32,.3);box(g,44.7,46.1,10,10.85,-.42,.42);cyl(g,[46.1,10.42,0],[46.42,10.42,0],.3,.88,20);cyl(g,[46.42,10.42,0],[46.5,10.42,0],.95,.95,20);cyl(q,[46.5,10.42,0],[47.1,10.42,0],.05,.05,6);box(g,44.8,45.9,10.05,10.6,.42,.8);box(q,45.88,45.95,10.12,10.52,.48,.74)}
  // --- mast
  for(const sd of[-1,1]){const lo=[[38.9,11.3,sd*.95],[36.3,11.3,sd*.95]],hi=[[39.1,14.45,sd*.7],[35.5,14.45,sd*.7]],mid=(a,c,t)=>a.map((x,i)=>x+(c[i]-x)*t);for(const i of[0,1])bar(mb,lo[i],hi[i],.085,6);const m0=mid(lo[0],hi[0],.5),m1=mid(lo[1],hi[1],.5);bar(mb,m0,m1,.05);bar(mb,lo[0],m1,.05);bar(mb,lo[1],m0,.05);bar(mb,m0,hi[1],.05);bar(mb,m1,hi[0],.05)}
  for(const[x,y,z]of[[36.3,11.3,.95],[38.98,12.9,.83],[35.9,12.9,.83],[39.1,14.45,.7],[35.5,14.45,.7]])bar(mb,[x,y,-z],[x,y,z],.05);
  box(ma,34.9,39.7,14.42,14.52,-.95,.95);rail([[39.7,14.52,-.95],[39.7,14.52,.95],[34.9,14.52,.95],[34.9,14.52,-.95],[39.7,14.52,-.95]],.9,1.2);
  for(const z of[-.22,.22])for(const x of[38.75,39.2])bar(ma,[x,9.25,z],[x,16,z],.045);for(let y=9.6;y<16;y+=.55){bar(ma,[38.75,y,-.22],[39.2,y,.22],.025,4);bar(ma,[39.2,y,-.22],[38.75,y,.22],.025,4)}
  for(const sd of[-1,1]){bar(ma,[37.4,15.3,0],[37.4,15.3,sd*4.3],.08,6);bar(ma,[37.4,14.5,sd*.9],[37.4,15.25,sd*3.1],.05);bar(ma,[37.9,14.5,sd*.9],[37.4,15.3,sd*2.2],.04);for(const[z,h]of[[4.2,.75],[3.3,.5],[2.4,.6]]){cyl(me,[37.4,15.3,sd*z],[37.4,15.3+h,sd*z],.05,.05,6);cyl(ma,[37.4,15.3+h,sd*z],[37.4,15.6+h,sd*z],.13,.13,8)}bar(ma,[37.4,15.3,sd*4],[37.4,13.9,sd*4],.03,4)}
  bar(ma,[39.7,14.5,0],[41.2,15.2,0],.06);bar(ma,[41.2,15.2,0],[33.1,15.2,0],.06);bar(ma,[35,14.5,0],[33.2,15.15,0],.05);for(const x of[41.1,33.2])cyl(me,[x,15.2,0],[x,15.75,0],.15,.15,8);
  cyl(ma,[38.1,14.5,0],[38.1,16.3,0],.2,.16,10);cyl(ma,[38.1,15.4,0],[38.1,15.9,0],.42,.3,12);
  { // main radar and navigation radar, on the nodes that already carry them
   const N=n=>S.d.getRoot().listNodes().find(q=>q.getName()===n);N('NavRadar_1').setTranslation([38.1,16.3,0]);const g=B('NavRadar_1','Hull_Grey',grey);cyl(g,[38.1,16.3,0],[38.1,16.55,0],.22,.22,10);box(g,37.9,38.3,16.55,17,-.5,.5);prof(g,[[37.86,16.6],[38.2,16.55],[38.36,16.72],[38.3,16.95],[37.9,16.98]],-2.15,2.15);box(g,37.95,38.25,17,17.3,-.12,.12);prof(g,[[37.9,17.25],[38.2,17.25],[38.25,17.5],[37.95,17.55]],-.9,.9);
   N('NavRadar_2').setTranslation([41.4,11.85,0]);const h=B('NavRadar_2','Hull_Grey',grey),m=B('NavRadar_2','Markings',white);cyl(m,[41.4,11.85,0],[41.4,12.12,0],.24,.2,12);prof(m,[[41.3,12.12],[41.5,12.12],[41.5,12.3],[41.3,12.3]],-1.1,1.1)}
  cyl(ma,[41.4,11.5,0],[41.4,11.85,0],.2,.2,10);for(const z of[-.3,.3]){bar(ma,[39.2,11.5,z],[42.9,11.5,z*.6],.045);bar(ma,[39.2,10.2,z],[41.3,11.5,z],.045);bar(ma,[41.6,9.25,z*2.6],[41.2,11.5,z],.045);bar(ma,[40,9.25,z*2.6],[40.3,11.5,z],.045)}cyl(ma,[42.9,11.3,0],[42.9,11.9,0],.12,.12,8);bar(ma,[39.2,12.6,0],[40.2,13.1,.0],.04);cyl(ma,[40.2,13.1,0],[40.2,13.3,0],.12,.26,10);
  // pole mast stepped at the back
  for(const[x,z]of[[35.7,-.2],[35.7,.2],[35.25,0]])bar(ma,[x,13.8,z],[x,20.2,z*.7],.075,6);for(let y=14.2;y<20;y+=.6){bar(ma,[35.7,y,-.2],[35.7,y,.2],.025,4);bar(ma,[35.25,y,0],[35.7,y+.3,.2],.025,4);bar(ma,[35.25,y,0],[35.7,y+.3,-.2],.025,4)}
  bar(ma,[38,14.5,0],[35.7,16.2,0],.06);bar(ma,[34.9,14.5,.6],[35.3,16.6,0],.05);bar(ma,[34.9,14.5,-.6],[35.3,16.6,0],.05);cyl(ma,[35.5,20,0],[35.5,21.3,0],.13,.1,8);cyl(ma,[35.5,21.3,0],[35.5,21.75,0],.17,.17,10);
  box(ma,34.75,36.25,19.85,19.92,-.75,.75);rail([[36.25,19.92,-.75],[36.25,19.92,.75],[34.75,19.92,.75],[34.75,19.92,-.75],[36.25,19.92,-.75]],.85,.8);
  for(const[a,c]of[[[36.3,19.9,0],[37.9,19.9,0]],[[35.3,18.95,0],[33.6,19.7,0]],[[35.5,19.4,.3],[35.5,19.7,2]],[[35.5,19.4,-.3],[35.5,19.7,-2]]]){bar(ma,a,c,.05);cyl(ma,c,[c[0],c[1]+.45,c[2]],.09,.16,8);cyl(ma,[c[0],c[1]+.45,c[2]],[c[0],c[1]+1.1,c[2]],.16,.16,8)}
  for(const z of[-1,1]){bar(ma,[35.5,18.3,0],[36.6,18.4,z*.9],.04);bar(ma,[36.6,17.4,z*.9],[36.6,19,z*.9],.035);bar(ma,[35.5,17.4,0],[36.6,17.4,z*.9],.03);bar(ma,[35.4,16.9,0],[34.5,16.9,z*.8],.03);bar(ma,[34.5,16.3,z*.8],[34.5,17.9,z*.8],.035)}
  // whip aerials
  for(const[x,z,y0,y1]of[[58.4,-3,8.05,18.2],[57.8,3,8.05,18.3],[49.1,-3.6,7,17.2],[50.7,2.6,8.3,13.2],[28.2,-2,U1,12.2],[27.1,2,U1,12.2]]){cyl(eq,[x,y0,z],[x,y0+.5,z],.09,.07,8);cyl(gr,[x,y0+.5,z],[x+.1,y1,z*1.02],.035,.014,5)}
  for(const z of[-1,1])cyl(gr,[35.2,7.8,z*1.4],[33.7,13,z*2.6],.035,.014,5);
  for(const[x,z,h]of[[56.5,-1.8,1.1],[55.4,1.7,.9],[53,0,1.3],[52.2,-2.8,1],[54.2,2.8,1.1]]){const y=x>54.8?9.05:8.3;cyl(gr,[x,y,z],[x,y+h,z],.05,.04,6);cyl(eq,[x,y+h,z],[x,y+h+.35,z],.14,.14,8)}
  // --- after deck: domes, crane frame, aft gun position
  cyl(up,[24.2,U1,-2.4],[24.2,6.9,-2.4],.1,.1,8);ball(wh,[24.2,7.2,-2.4],.37);cyl(up,[23.1,U1,2],[23.1,6.2,2],.42,.22,12);ball(wh,[23.1,6.75,2],.62,18);cyl(wh,[23.1,6.2,2],[23.1,6.75,2],.5,.62,20);
  box(up,17.9,20.5,U1,5.35,-1.15,1.15);oct(up,[[5.35,18.3,20.1,.95,.3],[6.35,18.65,19.75,.58,.2]]);cyl(up,[19.2,6.3,0],[19.2,6.9,0],.48,.48,16);cyl(wh,[19.2,6.9,0],[19.2,7.9,0],.68,.68,40);ball(wh,[19.2,7.9,0],.68,20);
  cyl(gr,[25.3,U1,-.6],[25.3,10.4,-.6],.07,.05,8);bar(gr,[25.3,9.2,-.6],[24.2,U1,-.6],.035);bar(gr,[25.3,9.2,-.6],[25.3,U1,.8],.035);
  for(const x of[28.6,25.6])for(const z of[-2.2,2.2])bar(gr,[x,U1,z],[x,6.7,z],.06);for(const z of[-2.2,2.2])bar(gr,[28.8,6.7,z],[25.4,6.7,z],.06);box(eq,26,28.4,U1,5.5,-1.2,1.2);box(gr,29.5,31.2,U1,5.7,-1.1,1.1);
  box(up,12.4,15.1,U1,6.05,-1.7,1.7);rail([[12.45,6.05,-1.65],[15.05,6.05,-1.65],[15.05,6.05,1.65],[12.45,6.05,1.65],[12.45,6.05,-1.65]],.95,1.3);cyl(gr,[13.8,6.05,0],[13.8,7,0],.16,.12,10);for(const z of[-.28,.28])cyl(eq,[13,7,z],[14.6,8,z],.09,.09,8);box(gr,13.6,14.1,6.95,7.25,-.35,.35);
  // boats: one on the davit in the cut-out, one on deck
  shift(/^RHIB_Stbd$/,'RHIB_Stbd',[1.2,-2.55,.95]);shift(/^RHIB_Port$/,'RHIB_Port',[6,-2.95,.2]);for(const x of[24.4,27.8]){bar(gr,[x,U1,2.6],[x,7,3],.09,6);bar(gr,[x,7,3],[x,7.25,4.5],.09,6);bar(eq,[x,7.25,4.5],[x,5.6,4.4],.02,4)}
  shift(/^Decoy_Port$/,'Decoy_Port',[-.2,U1-7.35,-.6]);shift(/^Decoy_Stbd$/,'Decoy_Stbd',[-.2,U1-7.35,.6]);
  shift(/^MG_Aft_Port$/,'MG_Aft_Port',[8.2,U1-7.2,-.4]);shift(/^MG_Aft_Stbd$/,'MG_Aft_Stbd',[8.2,U1-7.2,.4]);shift(/^MG_Port$/,'MG_Port',[4.6,U2-13.15,-.9]);shift(/^MG_Stbd$/,'MG_Stbd',[4.6,U2-13.15,.9]);
  for(const s of['Port','Stbd']){const d=[41-44.56,U2+.03+.74-13.64,(s==='Port'?-1:1)*.75];const ps=S.get(new RegExp('^Gun_20mm_'+s+'_Base$'));shift(new RegExp('^Gun_20mm_'+s+'_(Turret|Barrel)$'),'Gun_20mm_'+s+'_Turret',d);for(const p of ps){S.dirty.add(p);for(let i=0;i<p.v.length;i++)p.v[i]+=d[i%3]}}
  // --- 100 mm gun: the older square-shouldered housing with a slot between two cheeks
  {const G=62.3,y0=3.1;shift(/^Gun_100mm_Barrel$/,'Gun_100mm_Turret',[G-56.21,y0+.5-5.9,0]);{const n=S.d.getRoot().listNodes().find(n=>n.getName()==='Gun_100mm_Barrel'),t=n.getTranslation(),d=[-.3,.05,0];n.setTranslation(t.map((v,i)=>v+d[i]));for(const p of S.get(/^Gun_100mm_Barrel$/))for(let i=0;i<p.v.length;i++)p.v[i]+=d[i%3]}
   cyl(B('Gun_100mm_Base','Hull_Grey',grey),[G,2.7,0],[G,y0+.3,0],1.75,1.75,24);cyl(B('Gun_100mm_Base','Equipment',dark),[G,y0+.3,0],[G,y0+.52,0],1.45,1.45,24);
   const h=B('Gun_100mm_Turret','Hull_Grey',grey),k=B('Gun_100mm_Turret','Black',dark),a=y0+.5,P=[[60.55,a],[60.4,a+.25],[60.4,a+2.3],[60.5,a+2.62],[60.75,a+2.8],[61,a+2.86],[62.3,a+2.86],[62.55,a+2.8],[64.35,a+1.55],[64.5,a+1.35],[64.5,a+.45],[64.1,a]];
   prof(h,P,.42,1.6,0,.38);prof(h,P,-1.6,-.42,.38,0);prof(h,[[60.55,a],[60.4,a+.25],[60.4,a+2.3],[60.5,a+2.62],[60.75,a+2.8],[61,a+2.86],[62.3,a+2.86],[62.4,a+2.8],[62.4,a]],-.42,.42);prof(k,[[62.38,a+.02],[62.38,a+2.72],[63.3,a+2.12],[63.3,a+.02]],-.42,.42);
   for(const sd of[-1,1]){box(h,62.55,63.35,a+.25,a+1.75,Math.min(sd*1.55,sd*1.64),Math.max(sd*1.55,sd*1.64));for(let i=0;i<5;i++)box(h,62.75+i*.33,62.82+i*.33,a+2.7-i*.23,a+2.76-i*.23,sd*.55-.06*sd*sd,sd*.55+.35*Math.abs(1))}
   prof(gr,[[66.6,D(66.6)-.05],[66.75,D(66.6)-.05],[66.7,D(66.6)+.5]],-.1,.1);for(const sd of[-1,1]){const V=[[66.8,3.2,0],[66.8,3.85,0],[63.6,2.9,sd*3.1],[63.6,3.25,sd*3.1]];put(gr,V,[[0,1,3],[0,3,2],[0,3,1],[0,2,3]])}}
  // --- foredeck, quarterdeck and rails
  const dy=x=>D(x)-.02,bol=(x,z)=>{for(const e of[-.25,.25])cyl(eq,[x+e,dy(x),z],[x+e,dy(x)+.4,z],.12,.14,10)};for(const sd of[-1,1]){for(const x of[75.5,70.5,9.5,3])bol(x,sd*(w(x)-.7));cyl(eq,[74.2,dy(74),sd*.65],[74.2,dy(74)+.5,sd*.65],.28,.22,12);bar(eq,[74.2,dy(74)+.06,sd*.65],[77.2,dy(77.2)+.06,sd*.75],.06,5)}
  box(gr,71.9,72.9,dy(72),dy(72)+.35,-.5,.5);cyl(gr,[70.2,dy(70),0],[70.2,dy(70)+.55,0],.3,.38,12);cyl(gr,[4.2,dy(4),0],[4.2,dy(4)+.5,0],.3,.36,12);box(B('Superstructure_Upper','Equipment',orange),9.9,11.4,dy(10),dy(10)+.6,-2.6,-1.7);box(gr,7.4,8.6,dy(8),dy(8)+.3,-.6,.6);
  const q=(a,c)=>[a,...c];cyl(gr,[80.1,4.1,0],[80.1,7.2,0],.045,.03,6);for(const z of[-.5,.5])bar(gr,[80.1,6,0],[79.2,4.1,z],.03);cyl(gr,[.4,2.5,0],[.1,5.4,0],.045,.03,6);bar(gr,[.25,4,0],[1.3,2.5,0],.03);
  for(const sd of[-1,1]){rail(line(79.9,55.8,dy,.08,sd),.95,2);rail(line(12.2,.5,dy,.08,sd),.95,2);rail(line(31.4,19.5,dy,.08,sd),.95,2);rail(line(49.2,28.3,U1,.08,sd),.95,2);rail(line(28.2,19.3,U1,1.03,sd),.95,2);rail(line(19.2,12.4,U1,.08,sd),.95,2);rail([[49.3,U2,sd*4],[42.7,U2,sd*4]],.95);rail([[42.55,U2,sd*4],[42.55,U2,sd*4.85],[39.25,U2,sd*4.85],[39.25,U2,sd*4],[38.45,U2,sd*4]],.95,1.2);rail(line(58.2,54.9,U2,.08,sd),.95);rail([[59.3,8.02,sd*2.6],[58,8.02,sd*3.8],[54.9,8.02,sd*3.8]],.8);
   for(let i=0;i<8;i++){const t=i/7;bar(gr,[49.05-1.1*(1-t),U1+.1+2.1*t,sd*3.5],[49.05-1.1*(1-t),U1+.1+2.1*t,sd*4.1],.03,4)}for(const z of[3.5,4.1])bar(gr,[47.95,U1,sd*z],[49.1,U2,sd*z],.035,4)
   for(let y=2.95;y<8;y+=.35)bar(gr,[59.75,y,sd*2.2],[59.75,y,sd*2.65],.02,4);for(const z of[2.2,2.65])bar(gr,[59.75,2.8,sd*z],[59.75,8,sd*z],.025,4)}
  rail([[.35,dy(0),-w(.5)+.1],[.35,dy(0),w(.5)-.1]],.95);rail([[59.3,8.02,-2.6],[59.3,8.02,2.6]],.8);rail([[12.35,U1,-w(12.4)+.1],[12.35,U1,-1.8]],.95);rail([[12.35,U1,1.8],[12.35,U1,w(12.4)-.1]],.95);
  // --- anchors against the bow, and the hull numbers
  const hb=B('Hull_Details','Black',dark),onhull=(P,o0,o1,sd)=>{const V=[];for(const o of[o0,o1])for(const[x,y]of P)V.push([x,y,(S.hullZ(x,y,sd)??0)+sd*o]);const n=P.length,T=[];for(let i=1;i<n-1;i++)T.push([0,i,i+1],[n,n+i,n+i+1]);for(let i=0;i<n;i++){const j=(i+1)%n;T.push([i,j,n+j],[i,n+j,n+i])}out(hb,V,T)};
  for(const sd of[-1,1]){onhull([[76.95,3.55],[77.75,3.7],[78,3.1],[77.2,2.95]],.01,.03,sd);onhull([[77.2,3.3],[77.5,3.42],[78.12,2.4],[77.72,2.2]],.03,.34,sd);onhull([[77,1.95],[78.75,2.85],[78.85,2.55],[78.2,2.05],[77.25,1.62]],.05,.44,sd);onhull([[77,1.98],[77.55,2.26],[77.05,3.02]],.1,.36,sd);onhull([[78.2,2.58],[78.74,2.85],[78.25,3.55]],.1,.36,sd)}
  const GL={F:[[0,0,0,1],[0,1,1,1],[0,.52,.75,.52]],7:[[0,1,1,1],[1,1,.35,0]],9:[[.2,1,.8,1],[.8,1,1,.86],[1,.86,1,.16],[1,.16,.8,0],[.8,0,.2,0],[.2,0,0,.14],[0,.86,.2,1],[0,.86,0,.6],[0,.6,.2,.46],[.2,.46,1,.46]],3:[[0,.86,.2,1],[.2,1,.8,1],[.8,1,1,.86],[1,.86,1,.62],[1,.62,.8,.52],[.35,.52,.8,.52],[.8,.52,1,.4],[1,.4,1,.14],[1,.14,.8,0],[.8,0,.2,0],[.2,0,0,.14]]};
  const text=(str,map,W0,H,t)=>{[...str].forEach((c,i)=>{for(const[a,b2,c2,d]of GL[c]){let p=[a*W0,b2*H],r=[c2*W0,d*H];const l=Math.hypot(r[0]-p[0],r[1]-p[1]),ex=c==='F'||c==='7'?.5:.2,e=[(r[0]-p[0])/l*t/2,(r[1]-p[1])/l*t/2];p=[p[0]-e[0]*2*ex,p[1]-e[1]*2*ex];r=[r[0]+e[0]*2*ex,r[1]+e[1]*2*ex];const n=Math.max(1,Math.ceil(l/.25)),V=[],T=[];for(let k=0;k<=n;k++)for(const s of[-1,1]){const u=k/n;V.push(map(p[0]+(r[0]-p[0])*u-e[1]*s+i*W0*1.36,p[1]+(r[1]-p[1])*u+e[0]*s))}for(let k=0;k<n;k++){const o=k*2;T.push([o,o+1,o+3],[o,o+3,o+2],[o,o+3,o+1],[o,o+2,o+3])}put(hb,V,T)}})};
  for(const sd of[-1,1])text('F793',(u,v)=>{const x=sd<0?73.3-u:67.9+u,y=.95+v;return[x,y,(S.hullZ(x,y,sd)??0)+sd*.045]},1.06,1.6,.2);
  const hullX=(y,z)=>{let m=9;for(const p of S.get(/^Hull$/))for(let i=0;i<p.t.length;i+=3){const[a,b,c]=[0,1,2].map(k=>{const j=p.t[i+k]*3;return[p.v[j],p.v[j+1],p.v[j+2]]});if(Math.min(a[0],b[0],c[0])>4)continue;const d=(b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]);if(Math.abs(d)<1e-9)continue;const u=((z-a[2])*(c[1]-a[1])-(c[2]-a[2])*(y-a[1]))/d,q=((b[2]-a[2])*(y-a[1])-(z-a[2])*(b[1]-a[1]))/d;if(u<-1e-4||q<-1e-4||u+q>1.0001)continue;m=Math.min(m,a[0]+u*(b[0]-a[0])+q*(c[0]-a[0]))}return m>8?.6:m};
  text('F793',(u,v)=>{const z=-1.9+u,y=1+v;return[hullX(y,z)-.03,y,z]},.82,1.05,.14);
  for(const b of K.values())S.add(b.f?{p:b.p,f:b.f}:{p:b.p,uv:b.uv},b.V,b.T);
  S.log.push('hull line, upper works, mast, gun, anchors, numbers');await S.save()},
 async fdi(id){const S=await new Ship().load(id),xl=id==='fdi_xl',o=xl?9:0,OFF=o;const Y=pl([[0,0],[5.2,5.9],[8,9.1],[11.4,13.5],[46.3,54]]);
  const near=pl([[24,24],[26,24.2],[28,26],[54.5,48],[64,58],[70.8,68.5],[78,78]]),roof=pl([[24,24],[28,26],[36,35.5],[42,42]]);
  const DECK=9.1,GX=97.6+o;
  const X=(x,b)=>{if(xl)return x;return b[1]>=11.1?roof(x):near(x)};
  if(!xl)S.drop(/^Hull_Details$/,b=>b[0]>82&&b[3]<89&&b[1]>.8&&b[4]<2.9&&b[3]-b[0]>.9&&b[3]-b[0]<1.8);
  if(!xl)S.paint(S.uvTris(/^Hull$/,/Hull_Grey/,q=>q.every(o=>o.x>76&&o.x<95&&o.y>.6&&o.y<6&&Math.abs(o.z)>5),1),{d:4,k:151}); // the painted number: the finished ship carries none
  const dk=S.uvTris(/^Hull$/,xl?/Equipment/:/Deck/,q=>q.every(o=>o.n>.9&&o.x>97+OFF&&o.y>6)),dmap=null;
  S.drop(/^Foredeck$/,b=>b[0]>104.5+o&&b[4]<7); S.drop(/^Foredeck$/,b=>b[0]>119+o); // old hatches and staff, now under the flat deck
  const lift=(x,y,b)=>{ // foredeck fittings stand on the raised flat deck
   if(b[0]>GX-1.6&&b[1]>6.2)return b[3]<102.6+o?1.45:2.45;return null};
  const byNode=new Map();for(const p of S.P){const root=(()=>{let n=p.node;while(n.getParentNode()&&n.getParentNode().getName()!=='Hull')n=n.getParentNode();return n})();if(!byNode.has(root))byNode.set(root,[]);byNode.get(root).push(p)}
  const rigid=/^(Gun_|MG_|NavRadar|VLS_|Exocet|Decoy|Propeller|Director|Rapid|Rotor|RHIB)/;
  for(const[root,ps]of byNode){const nm=root.getName();if(nm!=='Hull'&&rigid.test(nm)){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const p of ps)for(const c of comps(p))for(let k=0;k<3;k++){b[k]=Math.min(b[k],c.b[k]);b[k+3]=Math.max(b[k+3],c.b[k+3])}
    const l=lift(0,0,b),cx=(b[0]+b[3])/2,dy=l??(b[1]<0?0:Y(b[1])-b[1]),dx=nm.startsWith('Prop')?0:X(cx,b)-cx;for(const p of ps)for(const c of comps(p))p.dl=[dx,dy];const t=root.getTranslation();root.setTranslation([t[0]+dx,t[1]+dy,t[2]]);for(const p of ps)for(let i=0;i<p.v.length;i+=3){p.v[i]+=dx;p.v[i+1]+=dy}continue}
   for(const p of ps){const big=/^(Hull|Superstructure|Bridge|Bridge_Front|Bridge_Wings|Mast_|Deck_|Rails|Hangar_Door|Boat_Door)/;const hull=p.name==='Hull';S.dirty.add(p);
    if(hull){for(let i=0;i<p.v.length;i+=3){let x=p.v[i],y=p.v[i+1];const y0=y;if(y>.01){const xo=x-o;if(xo>91){const t=xo<104?7.95-(xo-91)*.0085:pl([[104,7.85],[108,7.68],[112,7.31],[116,7.12],[120,6.98],[122,6.94]])(xo);y=Y(Math.min(y,t)*(1+(8/t-1)*Math.min(1,Math.max(0,y-1.5)/(t-1.5))))}else y=Y(y)}if(!xl&&y0>.7)x=near(x);const sy=y0>.01?(Y(y0+.05)-Y(y0-.05))/.1:1;p.n[i+1]/=sy;const l=Math.hypot(p.n[i],p.n[i+1],p.n[i+2])||1;p.n[i]/=l;p.n[i+1]/=l;p.n[i+2]/=l;p.v[i]=x;p.v[i+1]=y}continue}
    for(const c of comps(p)){const b=c.b,w=b[3]-b[0],h=b[4]-b[1],d=b[5]-b[2];const l=p.name==='Foredeck'?lift(0,0,b):null;
     if(l!=null){S.move(p,c,(x,y,z)=>[x,y+l,z]);continue}
     const small=!(b[0]>70+OFF&&b[3]<85+OFF&&b[1]>13.5&&b[4]<27)&&h<2.6&&Math.max(w,d)<4.2&&!(big.test(p.name)&&!/^(Mast_|Deck_)/.test(p.name));
     if(b[4]<.2)continue;
     if(small){const cx=(b[0]+b[3])/2,by=b[1]<0?0:Y(b[1])-b[1],dx=X(cx,b)-cx;S.move(p,c,(x,y,z)=>[x+dx,y+by,z])}
     else for(const i of c.i){const y=p.v[i*3+1],sy=(Y(y+.05)-Y(y-.05))/.1;p.v[i*3]=X(p.v[i*3],b);p.v[i*3+1]=y>0?Y(y):y;const q=[p.n[i*3],p.n[i*3+1]/sy,p.n[i*3+2]],e=Math.hypot(...q)||1;for(let k=0;k<3;k++)p.n[i*3+k]=q[k]/e}}}}
  S.drop(/^Extra_Roofs$/,b=>xl?(b[0]>62.8&&b[3]<63.6&&b[1]>15.9&&b[4]<16.6&&b[2]>5.9||b[0]>42.9&&b[3]<43.7&&b[1]>18.3&&b[4]<19&&b[2]>1.4&&b[5]<2.2):(b[0]>46.4&&b[3]<47.2&&b[1]>15.6&&b[4]<16.2&&b[2]>6.3||b[0]>53.7&&b[3]<54.2&&b[1]>15.3&&b[4]<15.9&&b[5]<-5.6));
  // flat foredeck right to the bow, with the overhanging spray rail
  const E=[];for(let x=88;x<=121.9;x+=.5)E.push([x,S.edge(x+o)]);const Q=E.filter(e=>e[0]>=96&&e[0]<=120.5).map(e=>[(e[0]-108)/12,e[1][1]]),N=4,M=[...Array(N)].map((_,i)=>[...Array(N+1)].map((_,j)=>Q.reduce((q,[u,w])=>q+u**i*(j<N?u**j:w),0)));for(let i=0;i<N;i++){for(let k=0;k<N;k++)if(k!==i){const m=M[k][i]/M[i][i];for(let j=i;j<=N;j++)M[k][j]-=m*M[i][j]}}const co=M.map((r,i)=>r[N]/r[i]);
  const f=x=>{const u=(Math.min(x-o,121)-108)/12;return[DECK,Math.max(.1,co.reduce((q,k,i)=>q+k*u**i,0))]};
  const mt=xl?'Equipment':null,deck=S.donor(/^Hull$/,xl?'Equipment':'Deck',b=>b[4]<9.3&&b[1]>5),side=S.donor(/^Hull$/,xl?'Equipment':'Hull_Grey',b=>b[4]-b[1]>6);
  const O=rounded(S,97+o,121.95+o,{r:.9,w:1.25,a:4},.38,{f,max:121.4+o,min:97+o,up:.03});plate(S,deck,side,O,.42);
  S.log.push('foredeck, heights'+(xl?'':', boat bay'));boats(S);await S.save()},
 async fremm(id){const S=await new Ship().load(id); // Alsace and Aquitaine, checked against photos of Alsace and Lorraine
  const dk=S.uvTris(/^Hull$/,/Deck/,q=>q.every(o=>o.n>.9&&o.x>111&&o.y>7)),dmap=S.fit(dk,['x','z']);S.paint(dk,{flat:1,d:4});
  S.paint(S.uvTris(/^Hull$/,/Hull_Grey/,q=>q.every(o=>o.x>125.5&&o.x<137.5&&o.y>.4&&o.y<6.2&&Math.abs(o.z)>.3),1),{d:3,k:151});
  S.drop(/^Anchor_Stem$/,()=>1);S.drop(/^Fittings$/,b=>b[0]>111.9);S.drop(/^Rails$/,b=>b[0]>97);
  S.drop(/^Hull_Details$/,(b,p)=>b[0]>126&&b[3]<136&&b[1]>.8&&b[4]<6.5&&p.mt!=='Markings'&&b[4]-b[1]>.6);
  const E=[];for(let x=96;x<=142;x+=.5)E.push(S.edge(x));for(let i=1;i<E.length-1;i++)if(E[i][1]<.01)E[i]=E[i-1];
  const f=x=>{const u=(x-96)*2,i=Math.max(0,Math.min(E.length-2,Math.floor(u))),k=Math.min(1,Math.max(0,u-i));return[E[i][0]*(1-k)+E[i+1][0]*k,E[i][1]*(1-k)+E[i+1][1]*k]};
  const deck=S.donor(/^Hull$/,'Deck',()=>1),side=S.donor(/^Hull$/,'Hull_Grey',b=>b[4]-b[1]>5),dark=S.donor(/^Hull_Details$/,'Equipment',b=>b[0]>40),blk=S.donor(/^Hull_Details$/,'Black',()=>1),up=S.donor(/^Superstructure_Upper$/,'Hull_Grey',b=>b[4]>27.5&&b[3]<70);deck.f=(x,z)=>dmap(Math.min(x,139),Math.sign(z)*Math.min(Math.abs(z),f(Math.min(x,139))[1]*.86));
  const hull0=(x,y,sd)=>S.hullZ(x,y,sd);
  const quad=(V,T,a,b,c,d)=>{const k=V.length;V.push(a,b,c,d);T.push([k,k+1,k+2],[k,k+2,k+3])};
  // convex box from 8 corners: bottom ring then top ring, both anticlockwise seen from above
  const box=(V,T,b,t)=>{const c=[0,1,2].map(e=>[...b,...t].reduce((q,p)=>q+p[e],0)/8);const face=(...q)=>{const u=[0,1,2].map(e=>q[1][e]-q[0][e]),w=[0,1,2].map(e=>q[2][e]-q[0][e]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],o=[0,1,2].reduce((s,e)=>s+n[e]*(q[0][e]-c[e]),0);quad(V,T,...(o>0?q:q.reverse()))};face(...b);face(...t);for(let i=0;i<4;i++){const j=(i+1)%4;face(b[i],b[j],t[j],t[i])}};
  const rect=(x0,x1,z0,z1,y)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
  // deck running out to a broad, blunt, rounded lip
  const sw=x=>{let q=0;for(let d=-2;d<=2;d+=.5)q+=f(Math.min(141.4,Math.max(97,x+d)))[1];return q/9};
  {const O=[],bl=x=>{const w=sw(x)+.07;if(x<=122)return w;const u=Math.min(1,(142.3-x)/20.3);return Math.max(w,(sw(122)+.07)*(1-(1-u)**1.75)**.8)},R=[];for(let i=0;i<=70;i++)R.push(110+30.6*i/70);for(let i=1;i<=16;i++)R.push(140.6+1.7*Math.sin(i/16*Math.PI/2));
   for(const x of R){const w=x>140.6?bl(140.6)*Math.sqrt(Math.max(0,1-((x-140.6)/1.7)**2)):bl(x),e=f(Math.min(x,141.6));O.push([x,Math.max(.03,w),e[0]+.05,Math.max(.02,Math.min(w,sw(x)*(x<128?.985:.985-.75*((x-128)/14.3)**1.5)-.02)),Math.min(x,141.2)])}plate(S,deck,side,O,.8)}
  {const V=[],T=[];const y=x=>f(x)[0]+.09;const m=(x0,x1,z0,z1)=>quad(V,T,[x0,y(x0),z0],[x0,y(x0),z1],[x1,y(x1),z1],[x1,y(x1),z0]);m(122.6,135,-.05,.05);S.add(dark,V,T);const A=[],B=[];const V2=[],T2=[];box(V2,T2,rect(130.4,133.6,.35,2.1,f(132)[0]),rect(130.45,133.55,.4,2.05,f(132)[0]+.13));S.add(side,V2,T2);const V3=[],T3=[];quad(V3,T3,...rect(131,133,.8,1.65,f(132)[0]+.14).reverse());S.add(dark,V3,T3)}
  // bulwark beside the missile cells, falling to the deck forward of the gun
  for(const sd of[-1,1]){const V=[],T=[],H=x=>.95*Math.min(1,(124-x)/13),L=.35,n=52,at=i=>{const x=98+25.8*i/n,y=f(x)[0],w=sw(x)+.08,h=H(x);return[[x,y-.35,sd*w],[x,y+h,sd*(w-h*L)],[x,y+h,sd*(w-.28-h*L)],[x,y-.05,sd*(w-.45-h*L)]]};for(let i=0;i<n;i++){const p=at(i),q=at(i+1);for(let k=0;k<3;k++){const c=[p[k],p[k+1],q[k+1],q[k]];quad(V,T,...(sd>0?c.reverse():c))}}const e=at(0);quad(V,T,...e);quad(V,T,...at(0).reverse());S.add(side,V,T)}
  // bow pocket on the stem, with the anchor housed in it
  {const st=y=>{let x=128;while(x<142&&hull0(x,y,1)!==null)x+=.05;return x-.05};
   for(const sd of[-1,1]){const V=[],T=[],n=7,m=16;const top=u=>4.95-.35*u,bot=u=>2.75+1.75*Math.max(0,(u-.35)/.65)**1.2,G=[];for(let i=0;i<=m;i++){const u=i/m,r=[];for(let j=0;j<=n;j++){const y=bot(u)+(top(u)-bot(u))*j/n,x=st(y)-.02-u*4.6,z=hull0(x,y,sd);r.push([x,y,(z??0)+sd*.05])}G.push(r)}for(let i=0;i<m;i++)for(let j=0;j<n;j++){const q=[G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]];quad(V,T,...(sd>0?q:q.reverse()))}
    // both windings, so the pocket reads from every side
    const T2=T.map(([a,b,c])=>[a,c,b]);S.add(blk,V,[...T,...T2])}
   const V=[],T=[],x=st(3.6);box(V,T,[[x-1.6,3.3,-.3],[x+.7,2.95,-.3],[x+.7,2.95,.3],[x-1.6,3.3,.3]],[[x-1.6,3.9,-.3],[x+.7,3.5,-.3],[x+.7,3.5,.3],[x-1.6,3.9,.3]]);box(V,T,rect(x+.35,x+1.15,-1.2,1.2,2.75),rect(x+.4,x+1.1,-1.15,1.15,3.45));for(const s of[-1,1])box(V,T,rect(x-.7,x+.5,s*1.02-.12,s*1.02+.12,3.0),rect(x-.4,x+.5,s*1.02-.12,s*1.02+.12,3.3));S.add(dark,V,T);S.log.push('stem '+x.toFixed(1))}
  // slim mast on a base that is wide across the ship and narrow along it
  S.drop(/^Superstructure_Upper$/,b=>b[0]>59.5&&b[3]<70&&b[1]>13.5&&b[4]<21.4&&b[2]>-3&&b[5]<3&&b[3]-b[0]<.6);
  const near=c=>c.b[0]>60.5&&c.b[3]<69.2&&c.b[2]>-5&&c.b[5]<5&&c.b[1]>13,cx=64.95;const g=y=>1-.42*Math.min(1,Math.max(0,(y-13.5)/5))*(1-Math.min(1,Math.max(0,(y-27.6)/1.2)));
  for(const p of S.get(/^(Superstructure_Upper|Mast|Fittings)$/))for(const c of comps(p)){if(near(c)&&c.b[1]<27.4&&c.b[4]>16.5){if(c.b[4]-c.b[1]>3)S.move(p,c,(x,y,z)=>[cx+(x-cx)*g(y),y,z*g(y)]);else{const my=(c.b[1]+c.b[4])/2,mx=(c.b[0]+c.b[3])/2,mz=(c.b[2]+c.b[5])/2,k=g(my),dx=(cx-mx)*(1-k),dz=-Math.sign(mz)*Math.min(Math.abs(mz),2.4)*(1-k);S.move(p,c,(x,y,z)=>[x+dx,y,z+dz])}}
   else if(c.b[1]>27.9&&c.b[0]>58&&c.b[3]<72){const Y=y=>28+(y-28)*1.1;if(c.b[4]-c.b[1]>1.6)S.move(p,c,(x,y,z)=>[x,Y(y),z]);else{const d=Y(c.b[1])-c.b[1];S.move(p,c,(x,y,z)=>[x,y+d,z])}}}
  {const V=[],T=[];box(V,T,rect(cx-2.8,cx+2.8,-4.7,4.7,13.1),rect(cx-2.35,cx+2.35,-2.1,2.1,17.7));box(V,T,rect(cx-2.7,cx+2.7,-2.6,2.6,17.7),rect(cx-2.7,cx+2.7,-2.6,2.6,17.9));S.add(side,V,T)}
  // the two decoy launchers stand level with each other, each against its own housing
  const root=q=>{let n=q.node;while(n.getParentNode()&&n.getParentNode().getName()!=='Hull')n=n.getParentNode();return n},seen=new Set();
  for(const p of S.get(/^Decoy_/)){const n=root(p);if(seen.has(n))continue;seen.add(n);const ps=S.P.filter(q=>root(q)===n);let a=1e9,b=-1e9;for(const q of ps)for(const c of comps(q)){a=Math.min(a,c.b[0]);b=Math.max(b,c.b[3])}const dx=66-(a+b)/2,t=n.getTranslation();n.setTranslation([t[0]+dx,t[1],t[2]]);for(const q of ps)for(let i=0;i<q.v.length;i+=3)q.v[i]+=dx}
  for(const sd of[-1,1]){const V=[],T=[];const z=(a,b)=>sd>0?[a,b]:[-b,-a];box(V,T,rect(63.6,68.4,...z(4.95,6.7),13.1),rect(64.1,67.9,...z(5.2,6.5),17.3));S.add(side,V,T)}
  S.log.push('foredeck, stem anchor, mast base');boats(S);await S.save()},
 async horizon_fr(id){const S=await new Ship().load(id);S.drop(/^Hull_Details$/,b=>b[0]>146&&b[4]<5&&b[1]>3.3);boats(S);await S.save()},
 async protee(id){const S=await new Ship().load(id);let n=0;for(const p of S.get(/^House$/))if(p.mt==='Glass')for(const c of comps(p)){ // push the glass clear of the wall
    let q=[0,0,0],A=0;for(let i=0;i<c.t.length;i+=3){const[a,b,d]=[0,1,2].map(k=>[0,1,2].map(e=>p.v[c.t[i+k]*3+e]));const u=b.map((x,e)=>x-a[e]),w=d.map((x,e)=>x-a[e]),r=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...r);const m=[(c.b[0]+c.b[3])/2-66,0,(c.b[2]+c.b[5])/2];if(l>A&&r[0]*m[0]/9+r[2]*m[2]>0){A=l;q=r.map(x=>x/l)}}
    S.move(p,c,(x,y,z)=>[x+q[0]*.07,y+q[1]*.07,z+q[2]*.07]);n++}S.log.push('windows '+n);S.drop(/^HullMarks$/,b=>b[0]>72.8&&b[3]<79.4&&b[2]>-.3&&b[5]<.3&&b[1]>8);boats(S);await S.save()},
 async loire(id){const S=await new Ship().load(id);S.drop(/^Hull_Details$/,b=>(b[0]>49.8&&b[3]<50.4||b[0]>53.2&&b[3]<53.8)&&b[1]>5.4&&b[4]<6.3);boats(S);await S.save()},
 async confiance(id){const S=await new Ship().load(id);let n=0;for(const p of S.get(/^Hull_Details$/))if(p.mt==='Black')for(const c of comps(p))if(c.b[0]<.01&&c.b[1]<.01){const k=[];for(const i of p.t)k.push(i);const bad=i=>Math.hypot(p.v[i*3],p.v[i*3+1],p.v[i*3+2])<1.2;p.t=[];for(let i=0;i<k.length;i+=3)if(!bad(k[i])&&!bad(k[i+1])&&!bad(k[i+2]))p.t.push(k[i],k[i+1],k[i+2]);S.dirty.add(p);n++}
   for(const p of S.get(/^Hull_Details$/))for(const c of comps(p))if(c.b[0]>55.5&&c.b[3]<58.6&&c.b[4]<3.5&&c.b[1]>1.2){const sd=Math.sign(c.b[2]+c.b[5]),D=1.6;S.move(p,c,(x,y,z)=>{const a=S.hullZ(Math.min(x,58),y,sd),b=S.hullZ(x-D,y,sd);return[x-D,y,b===null?z:b+(p.mt==='Black'?.03*sd:a===null?.08*sd:Math.max(.05,Math.min(.2,(z-a)*sd))*sd)]})}S.log.push('anchor pockets '+n);boats(S);await S.save()},
 async mistral(id){const S=await new Ship().load(id);snap(S,[[/^Underwater$/,[5.5,-8.6,-11.6,14.5,-4.3,11.6],[0,.75,0]]]);boats(S);await S.save()},
 async dentrecasteaux(id){const S=await new Ship().load(id);snap(S,[[/^Crane_Main$/,[32.2,8.4,2.1,32.5,8.9,2.4],[-.25,.2,0]]]);boats(S);await S.save()},
 async dupuy(id){const S=await new Ship().load(id);for(const p of S.get(/^RHIB_Aft$/))for(const c of comps(p))S.move(p,c,(x,y,z)=>[x,y-.45,z]);const d=S.donor(/^Fittings$/,'Equipment',()=>1),V=[],T=[];for(const x of[5.2,7.6]){const k=V.length;for(const y of[5,5.5])for(const[a,b]of[[-.12,-4.75],[.12,-4.75],[.12,-3.65],[-.12,-3.65]])V.push([x+a,y,b]);T.push([k+4,k+6,k+5],[k+4,k+7,k+6]);for(let i=0;i<4;i++){const j=(i+1)%4;T.push([k+i,k+4+j,k+j],[k+i,k+4+i,k+4+j])}}S.add(d,V,T);S.log.push('aft boat seated');boats(S);await S.save()},
 async other(id){const S=await new Ship().load(id);boats(S);if(S.dirty.size)await S.save();else console.log(id,'nothing')}
};
for(const id of process.argv[4].split(','))await(J[id==='fdi_xl'?'fdi':/alsace|aquitaine/.test(id)?'fremm':id]||J.other)(id);
