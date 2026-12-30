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
  const p=dn.p,n0=p.v.length/3,v=[...p.v],n=[...p.n],uv=[...p.uv];let k=n0;for(const t of T){const[a,b,c]=t.map(i=>V[i]),u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);const q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...q);if(l<1e-7)continue;for(const x of[a,b,c]){v.push(...x);n.push(...q.map(y=>y/l));uv.push(...(dn.f?dn.f(x[0],x[2]):dn.uv));p.t.push(k++)}}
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

const J={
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
