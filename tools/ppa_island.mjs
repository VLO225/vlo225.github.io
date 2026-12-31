// PPA: rebuild the front island (bridge block) after photos of P430 to P436. Removes the old tapered tower and adds the real shape:
// a lower block flush with the hull, long angled faces with the bridge windows, and an upper block with a radar pair at each corner.
// Run once after a new upload, from the repo root (needs @gltf-transform, meshoptimizer and sharp):  node tools/ppa_island.mjs
import fs from 'fs';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import {createRequire} from 'module';const sharp=createRequire(import.meta.url)('sharp');
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const D='interactives/italian-navy/',DROP=3.65,DK=8.88,RY=22.7;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),zs=y=>8.1-.145*(y-8.9);
// corners, starboard side (x from the stern, y above the water, z to starboard)
const q1=(x,y)=>(61.08-.1453*(y-8.9)-.619*x)/.785,C={SC0:[88.4,DK,8.1],SC1:[87.9,18.95,zs(18.95)],SC2:[86.6,RY,zs(RY)],SA0:[79,DK,8.1],SA2:[81.6,RY,zs(RY)],F0:[96.2,DK,q1(96.2,DK)],W0:[95.8,14.5,q1(95.8,14.5)],W1:[94,16.05,q1(94,16.05)],U0:[94,16.8,q1(94,16.8)],R0:[92.2,RY,1.15],A0:[73.7,DK,2.8],A2:[76.2,RY,.7]};
const M=p=>[p[0],p[1],-p[2]];
function build(io_,full,lo){ // -> {material:{pos,nor,uv,idx}}
  const out={},G=m=>out[m]??={p:[],n:[],u:[],i:[]};
  const poly=(m,pts,n,uv)=>{const g=G(m),b=g.p.length/3;let k=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]));const f=dot(k,n)<0;pts.forEach((p,i)=>{g.p.push(...p);g.n.push(...n);g.u.push(...(uv?uv(p):io_.dot[m]||[0,0]))});for(let i=1;i<pts.length-1;i++)f?g.i.push(b,b+i+1,b+i):g.i.push(b,b+i,b+i+1)};
  // oriented box: centre, axes (unit), half sizes
  const box=(m,c,a,b,n,ha,hb,hn)=>{for(const[u,v,w,hu,hv,hw]of[[a,b,n,ha,hb,hn],[b,n,a,hb,hn,ha],[n,a,b,hn,ha,hb]])for(const s of[-1,1]){const o=add(c,w,s*hw);poly(m,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>add(add(o,u,x*hu),v,y*hv)),w.map(q=>q*s))}};
  const rod=(m,a,b,r,k=6)=>{const w=nrm(sub(b,a)),u=nrm(Math.abs(w[1])<.9?cross(w,[0,1,0]):cross(w,[1,0,0])),v=cross(w,u);for(let i=0;i<k;i++){const q=[i,i+1].map(j=>{const t=j/k*2*Math.PI;return u.map((x,l)=>x*Math.cos(t)+v[l]*Math.sin(t))});poly(m,[add(a,q[0],r),add(a,q[1],r),add(b,q[1],r),add(b,q[0],r)],nrm(add(q[0],q[1])))}};
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  for(const s of[1,-1]){const S=s>0?p=>p:M,P=Object.fromEntries(Object.entries(C).map(([k,v])=>[k,S(v)]));
    const inside=[84,15,0];
    // a wall face with its own drawing space: u along the horizontal, v up the slope; t = place in the texture
    const face=(name,pts,hdir)=>{let n=nrm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));if(dot(n,sub(pts[0],inside))<0)n=n.map(v=>-v);let u=nrm(cross(Y,n)),v=cross(n,u);const o=pts[0],T=io_.tex[name],us=pts.map(p=>dot(sub(p,o),u)),vs=pts.map(p=>dot(sub(p,o),v)),u0=Math.min(...us),v0=Math.min(...vs);
      const flip=s<0?-1:1,w=Math.max(...us)-u0;poly('Island',pts,n,p=>{let a=dot(sub(p,o),u)-u0;if(s<0)a=w-a;const b=dot(sub(p,o),v)-v0;return[(T[0]+a*T[2])/io_.W,1-(T[1]+b*T[2])/io_.H].map((q,i)=>i?1-q:q)});
      return{n,u,v,at:(p,d=0)=>add(p,n,d)}};
    const Q1=face('q1',[P.SC0,P.F0,P.W0,P.W1,P.U0,P.SC1]),Q2=face('q2',[P.SC1,P.U0,P.R0,P.SC2]),SD=face('side',[P.SA0,P.SC0,P.SC1,P.SC2,P.SA2]),QA=face('qa',[P.A0,P.SA0,P.SA2,P.A2]);
    // point on a quad by fractions
    const on=(a,b,c,d,x,y)=>lerp(lerp(a,b,x),lerp(d,c,x),y);
    // flat panel with a raised frame on a face
    const panel=(F,c,w,h,m,fr='Black',r=.05,d=.06,skew)=>{const e=F.u,f=F.v,pts=(k)=>[[-w/2-k,-h/2-k],[w/2+k,-h/2-k],[w/2+k,h/2+k],[-w/2-k,h/2+k]].map(([x,y])=>add(add(add(c,e,x),f,y),F.n,k>0?d*.6:d));if(fr)poly(fr,pts(r),F.n);poly(m,pts(0),F.n)};
    const win=(F,pts)=>{const c=pts.reduce((a,p)=>add(a,p),[0,0,0]).map(v=>v/pts.length);poly('Black',pts.map(p=>add(add(c,sub(p,c),1.07),F.n,.02)),F.n);poly('Glass',pts.map(p=>add(p,F.n,.045)),F.n);if(!lo){const t=lerp(pts[2],pts[3],.5),b=lerp(pts[0]===pts[1]?pts[2]:pts[0],pts[1],.6);rod('Black',add(t,F.n,.09),add(lerp(t,b,.72),F.n,.09),.018,4)}};
    // bridge windows on the long face: three square ones, then the triangle; two slanted ones on the front
    {const at=(x,y)=>{const p=S([x,y,0]);p[2]=s*q1(x,y);return p},y0=14.62,y1=15.92;for(const[a,b]of[[88.85,89.92],[90.24,91.31],[91.63,92.7]])win(Q1,[at(a,y0),at(b,y0),at(b-.02,y1),at(a-.02,y1)]);
     win(Q1,[at(93.0,y0),at(95.35,y0),at(94.02,y1),at(92.95,y1)].map((p,i)=>i===2?at(93.72,y1):p));}
    // two sensor boxes above the windows, small fittings
    for(const x of[89.6,91.4]){const y=17.35,c=S([x,y,q1(x,y)]);box('Paint',add(c,Q1.n,.14),Q1.u,Q1.v,Q1.n,.36,.42,.14)}
    for(const[x,y,r]of[[89.2,13.6,.12],[91.6,17.95,.07],[92.6,12.2,.07],[90.4,11.1,.09]]){const c=S([x,y,q1(x,y)]);box('Dark',add(c,Q1.n,.1),Q1.u,Q1.v,Q1.n,r,r,.12)}
    // radars: C-band (large) and X-band on the Full, X-band alone on the Light
    const ra=(F,a,b,c,d,big)=>{const sz=(x,y,w,h,m)=>{const p=on(a,b,c,d,x,y);if(m){panel(F,p,w,h,'Panel','Dark',.09,.12)}else if(!lo){for(const k of[-1,1]){box('Seam',add(add(p,F.u,k*w/2),F.n,.01),F.u,F.v,F.n,.025,h/2,.012);box('Seam',add(add(p,F.v,k*h/2),F.n,.01),F.u,F.v,F.n,w/2,.025,.012)}}};return sz};
    {const r=ra(Q2,P.SC1,P.U0,P.R0,P.SC2);r(.28,.6,2.55,2.6,full?1:0);r(.67,.66,1.95,2.2,1);
     const top=P.SA2,mid=lerp(P.SA0,P.SA2,.73),am=lerp(P.A0,P.A2,.73),r2=ra(QA,am,mid,top,P.A2);r2(.72,.56,2.3,2.6,full?1:0);r2(.32,.6,1.8,2.2,1)}
    // side: black camera box high up, louvre outlines and fittings low down, ladder rungs
    const sd=(x,y)=>S([x,y,zs(y)]);
    box('Dark',add(sd(84.2,21.4),SD.n,.12),SD.u,SD.v,SD.n,.32,.32,.16);box('Black',add(sd(84.2,21.4),SD.n,.29),SD.u,SD.v,SD.n,.2,.2,.02);
    if(!lo){for(const[x,y,w,h]of[[81,11.6,.5,1.1],[82.6,10.6,.35,.8],[86.6,10.4,.35,.6]]){for(const k of[-1,1]){box('Seam',add(add(sd(x,y),SD.u,k*w/2),SD.n,.012),SD.u,SD.v,SD.n,.02,h/2,.012);box('Seam',add(add(sd(x,y),SD.v,k*h/2),SD.n,.012),SD.u,SD.v,SD.n,w/2,.02,.012)}}
      for(const[x,y]of[[82.4,19.6],[85.9,20.2],[80.9,17.6],[86.9,17.2],[83.6,16.5]])box('Dark',add(sd(x,y),SD.n,.12),SD.u,SD.v,SD.n,.12,.1,.14);
      for(let i=0;i<9;i++)rod('Dark',add(add(sd(79.8,9.4+i*.35),SD.n,.1),SD.u,-.22),add(add(sd(79.8,9.4+i*.35),SD.n,.1),SD.u,.22),.02,4)}
    // red board and door at the foot of the long face
    {const c=S([94.6,DK+1.05,q1(94.6,DK+1.05)]);box('RedPaint',add(c,Q1.n,.05),Q1.u,Q1.v,Q1.n,.5,1,.05);if(!lo)for(const k of[-1,1])box('Seam',add(add(S([92.9,DK+1.05,q1(92.9,DK+1.05)]),Q1.u,k*.42),Q1.n,.015),Q1.u,Q1.v,Q1.n,.025,1,.015),box('Seam',add(add(S([92.9,DK+1.05,q1(92.9,DK+1.05)]),Q1.v,k*1),Q1.n,.015),Q1.u,Q1.v,Q1.n,.42,.025,.015)}
    // bridge wing
    {const x0=77.4,x1=88.35,yt=13.9,zo=9.3,p=(x,y,z)=>S([x,y,z]),zi=5.6;
     poly('WingDeck',[p(x0,yt,zi),p(x1,yt,zi),p(x1,yt,zo),p(x0,yt,zo)],Y);poly('Paint',[p(x0,yt,zo),p(x1,yt,zo),p(x1,yt-.75,zo),p(x0,yt-.75,zo)],[0,0,s]);
     const n1=nrm([0,-(zo-7.5),s*.6]);poly('Paint',[p(x0,yt-.75,zo),p(x1,yt-.75,zo),p(x1,yt-1.35,7.45),p(x0,yt-1.35,7.45)],n1);
     for(const[x,k]of[[x0,-1],[x1,1]])poly('Paint',[p(x,yt,zi),p(x,yt,zo),p(x,yt-.75,zo),p(x,yt-1.35,7.45),p(x,yt-1.35,zi)],[k,0,0]);
     poly('Paint',[p(x0,yt-1.35,zi),p(x1,yt-1.35,zi),p(x1,yt-1.35,7.45),p(x0,yt-1.35,7.45)],[0,-1,0]);
     box('Black',p(x1+.02,yt-.42,8.75),Z,Y,X,.28,.24,.03);box('Black',p(x1-.6,yt-.4,zo+.02),X,Y,Z,.34,.22,.03);
     if(!lo){for(const y of[.38,.75,1.1]){rod('Dark',p(x0,yt+y,zo-.05),p(x1-1.6,yt+y,zo-.05),.02,4);rod('Dark',p(x0,yt+y,zo-.05),p(x0,yt+y,7.4),.02,4)}for(let x=x0;x<x1-1.5;x+=1.55)rod('Dark',p(x,yt,zo-.05),p(x,yt+1.1,zo-.05),.025,4);
       // wind screen at the front end, instruments and a searchlight
       box('Paint',p(x1-.8,yt+.55,zo-.05),X,Y,Z,.8,.55,.03);box('Paint',p(x1-.03,yt+.55,8.35),Z,Y,X,.95,.55,.03);
       for(const x of[80.6,83.1,85.6]){box('Paint',p(x,yt+.5,8.85),X,Y,Z,.16,.5,.16);box('Dark',p(x,yt+1.1,8.85),X,Y,Z,.26,.14,.2)}rod('Dark',p(87.2,yt,8.4),p(87.2,yt+1.3,8.4),.06);rod('Paint',p(87,yt+1.45,8.4),p(87.45,yt+1.45,8.4),.24,10)}}
  }
  // front, aft and roof run across the ship
  const both=(m,a,b,n,t)=>poly(m,[M(a),a,b,M(b)],n,t);const fr=(a,b)=>{let n=nrm(cross(sub(a,M(a)),sub(b,a)));return n[0]<0?n.map(v=>-v):n};
  const ft=(p)=>{const T=io_.tex.front;return[(T[0]+(p[2]+3)*T[2])/io_.W,(T[1]+(p[1]-DK)*T[2])/io_.H]};
  const N0=fr(C.F0,C.W0),N1=fr(C.W0,C.W1),N2=fr(C.W1,C.U0),N3=fr(C.U0,C.R0);both('Island',C.F0,C.W0,N0,ft);both('Island',C.W0,C.W1,N1,ft);poly('Island',[M(C.W1),C.W1,C.U0,M(C.U0)],[1,0,0],ft);both('Island',C.U0,C.R0,N3,ft);
  {const n=fr(C.A0,C.A2).map((v,i)=>i===0?-Math.abs(v):Math.abs(v));both('Island',C.A0,C.A2,n,ft)}
  for(const s of[1,-1]){const S=s>0?p=>p:M,g=(x,t)=>{const a=lerp(C.W0,C.W1,t);return S([a[0],a[1],a[2]*x])},F={n:N1};const q=[g(.05,.08),g(.94,.08),g(.94,.9),g(.05,.9)],c=q.reduce((a,p)=>add(a,p),[0,0,0]).map(v=>v/4);poly('Black',q.map(p=>add(add(c,sub(p,c),1.07),N1,.02)),N1);poly('Glass',q.map(p=>add(p,N1,.045)),N1);if(!lo)rod('Black',add(lerp(q[2],q[3],.5),N1,.09),add(lerp(q[0],q[2],.3),N1,.09),.018,4)}
  poly('Roof',[M(C.A2),C.A2,C.SA2,C.SC2,C.R0,M(C.R0),M(C.SC2),M(C.SA2)].map(p=>[p[0],RY,p[2]]),Y);
  // wedge shelf under the front face with a navigation radar, and the small shelf above it
  {const y=16.95,a=[94,y,2.35],t=[95.9,y,0],b=[94.3,y-.75,0];poly('Paint',[M(a),t,a],Y);for(const s of[1,-1]){const S=s>0?p=>p:M,n=nrm(cross(sub(t,S(a)),sub(b,S(a))));poly('Paint',[S(a),t,b],n[1]>0?n.map(v=>-v):n)}
   rod('Dark',[94.7,y,0],[94.7,y+.55,0],.1);box('Paint',[94.7,y+.75,0],Z,Y,X,.32,.22,.3);box('Dark',[94.7,y+1.08,0],Z,Y,X,1.25,.1,.1);
   const c=[93.05,19.4,0];box('Paint',add(c,[.55,0,0]),Z,Y,X,.85,.08,.6);box('Dark',add(c,[.7,.3,.2]),Z,Y,X,.14,.24,.14);box('Dark',add(c,[.7,.25,-.35]),Z,Y,X,.1,.18,.1);
   const f=(yy)=>{const k=(yy-C.U0[1])/(RY-C.U0[1]);return lerp([94,16.8,0],[92.2,RY,0],k)};box('Dark',add(f(21.6),N3,.04),Z,cross(N3,Z),N3,.42,.42,.08);box('Black',add(f(21.6),N3,.12),Z,cross(N3,Z),N3,.3,.3,.01)}
  // roof rail
  if(!lo){const R=[C.A2,C.SA2,C.SC2,C.R0].map(p=>[p[0],RY,p[2]*.985]),L=[...R,...R.map(M).reverse()];for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],n=Math.max(1,Math.round(Math.hypot(...sub(b,a))/1.5));for(const y of[.5,1])rod('Dark',add(a,Y,y),add(b,Y,y),.02,4);for(let k=0;k<n;k++){const p=lerp(a,b,k/n);rod('Dark',p,add(p,Y,1),.022,4)}}}
  return out}
// drawing for the walls: seams, faint streaks and dirt, 48 px a metre
const TX={W:2048,H:704,tex:{q1:[8,6,48],side:[520,6,48],q2:[1000,6,48],qa:[1420,6,48],front:[1740,6,48]}};
async function skin(rgb){const {W,H}=TX,c=(k)=>`rgb(${rgb.map(v=>Math.round(Math.min(255,v*k))).join()})`;let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${c(1)}"/>`;
  for(let i=0;i<60;i++)s+=`<rect x="${R()*W}" y="${R()*H}" width="${60+R()*220}" height="${40+R()*160}" fill="${c(R()<.5?.95:1.05)}" opacity=".22"/>`;
  for(let y=6;y<H;y+=48*2.4)s+=`<rect x="0" y="${y}" width="${W}" height="1.4" fill="${c(.8)}" opacity=".7"/>`;
  for(let x=8;x<W;x+=48*3.1)s+=`<rect x="${x}" y="0" width="1.3" height="${H}" fill="${c(.82)}" opacity=".55"/>`;
  for(let i=0;i<230;i++){const y=R()*H*.9,h=20+R()*90;s+=`<rect x="${R()*W}" y="${H-y-h}" width="${1+R()*2.2}" height="${h}" fill="${R()<.35?'rgb(120,96,74)':c(.7)}" opacity="${.05+R()*.13}"/>`}
  s+=`<defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs><rect y="${H-90}" width="${W}" height="90" fill="url(#g)"/></svg>`;
  return sharp(Buffer.from(s)).blur(.5).webp({quality:82}).toBuffer()}
for(const id of(process.argv[2]||'ppa_light,ppa_full').split(','))for(const kind of['ships','lod']){
  const f=D+kind+'/'+id+'.glb',d=await io.read(f),root=d.getRoot(),lo=kind==='lod';if(root.listNodes().some(n=>n.getName()==='Island_mesh')||root.listMaterials().some(m=>m.getExtras().island)){console.log('already done',f);continue}
  const tex=root.listTextures()[0],im=await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({resolveWithObject:true}),px=(u,v)=>{const x=Math.min(im.info.width-1,Math.max(0,Math.floor(u*im.info.width))),y=Math.min(im.info.height-1,Math.max(0,Math.floor(v*im.info.height))),o=(y*im.info.width+x)*3;return[im.data[o],im.data[o+1],im.data[o+2]]};
  const spots={},wall=[0,0,0,0];let cut=0,moved=0,parent=null;
  for(const n of root.listNodes()){const m=n.getMesh();if(!m)continue;const nm=n.getName();if(nm==='Superstructure_Upper_mesh'||lo)parent=n;
    if(/^NavRadar_1/.test(nm)||/^MG_(Port|Stbd)/.test(nm)||/^(Teseo|VLS|Hull|Gun|Crane)/.test(nm))continue;
    const W=n.getWorldMatrix(),e=[];
    for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices(),N=P.getCount(),mat=p.getMaterial().getName(),par=[...Array(N).keys()],fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},pt=[],k=new Map();
      for(let i=0;i<N;i++){P.getElement(i,e);const w=[0,1,2].map(r=>W[r]*e[0]+W[4+r]*e[1]+W[8+r]*e[2]+W[12+r]);pt.push(w);const q=w.map(v=>Math.round(v*200)).join();k.has(q)?par[fd(i)]=fd(k.get(q)):k.set(q,i);
        if(U&&w[0]>74&&w[0]<96){U.getElement(i,e);(spots[mat]??=[]).push([e[0],e[1],px(e[0],e[1])])}}
      for(let i=0;i<I.getCount();i+=3){const a=fd(I.getScalar(i));par[fd(I.getScalar(i+1))]=a;par[fd(I.getScalar(i+2))]=fd(a)}
      const bb={};for(let i=0;i<N;i++){const b=bb[fd(i)]??={a:[1e9,1e9,1e9],b:[-1e9,-1e9,-1e9]};for(let j=0;j<3;j++){b.a[j]=Math.min(b.a[j],pt[i][j]);b.b[j]=Math.max(b.b[j],pt[i][j])}}
      const act={};for(const r in bb){const b=bb[r],c=[0,1,2].map(j=>(b.a[j]+b.b[j])/2);let a='';
        if(process.env.DBG&&!lo&&c[0]>72&&c[0]<97&&c[1]>8.9&&Math.max(...sub(b.b,b.a))>1.2)console.log(nm,mat,b.a.map(v=>v.toFixed(1)).join(),b.b.map(v=>v.toFixed(1)).join());
        if(/^Fittings/.test(nm)){if(c[0]>86&&c[0]<90.2&&c[1]>8.8&&c[1]<10)a='raft'}
        else if(b.a[1]>=(/Mast/.test(nm)&&!/Extra/.test(nm)?20:26.1)&&c[0]>74&&c[0]<94)a='drop';
        else if(c[0]>74.4&&c[0]<96.45&&b.a[1]>8.6&&c[1]>9&&b.a[0]>71.9&&b.b[0]<97.2)a='cut';
        else if(c[0]>72.9&&c[0]<=74.4&&b.b[0]<76&&b.a[1]>8.8&&Math.abs(c[2])>6.2)a='cut'; // doors and boxes that stood on the old wall and wing
        act[r]=a}
      if(!Object.values(act).some(Boolean))continue;
      // rails along the deck are one long part each: cut triangle by triangle
      const keep=[],arr=P.getArray().slice(),mvd=new Set();for(let i=0;i<I.getCount();i+=3){const t=[0,1,2].map(j=>I.getScalar(i+j)),a=act[fd(t[0])],c=t.reduce((q,j)=>add(q,pt[j]),[0,0,0]).map(v=>v/3);let del=a==='cut';if(!a&&/Rails/.test(nm)&&c[1]>8.95&&c[1]<26&&c[0]>73.6&&c[0]<88.6)del=true;if(del){cut++;continue}keep.push(...t);if(a==='drop'||a==='raft')for(const j of t)mvd.add(j+(a==='raft'?'r':''))}
      if(mvd.size){moved+=mvd.size;const inv=(w)=>[0,1,2].map(j=>(w[j]-W[12+j])/W[j*5]);if([1,2,4,6,8,9].some(j=>Math.abs(W[j])>1e-6))throw Error('turned node '+nm);const A=new Float32Array(N*3);for(let i=0;i<N;i++){let w=pt[i];if(mvd.has(i+'r'))w=[w[0]+4.6,w[1],w[2]-Math.sign(w[2])*.25];else if(mvd.has(i+''))w=[w[0],w[1]-DROP,w[2]];A.set(inv(w),i*3)}
        // keep the stored number format when the moved points still fit in it
        P.getArray() instanceof Float32Array?P.setArray(A):P.setArray(A).setNormalized(false)}
      I.setArray(N>65535?new Uint32Array(keep):new Uint16Array(keep))}
  }
  for(const n of root.listNodes()){const t=n.getTranslation(),nm=n.getName();if(nm==='NavRadar_1')n.setTranslation([t[0],t[1]-DROP,t[2]]);if(/^MG_(Port|Stbd)$/.test(nm))n.setTranslation([t[0]+2.6,t[1]-.9,t[2]])}
  // colours: a wall grey for the new drawing and one good spot per material in the ship's own picture
  const H=spots.Hull_Grey.map(s=>s[2]).sort((a,b)=>a[1]-b[1]),g=H[Math.floor(H.length*.62)];const near=(m,t)=>{let b=null,q=1e9;for(const s of spots[m]||[]){const e=Math.abs(s[2][0]-t[0])+Math.abs(s[2][1]-t[1])+Math.abs(s[2][2]-t[2]);if(e<q){q=e;b=s}}return b.slice(0,2)};
  const MAP={Paint:['Hull_Grey',g],Dark:['Equipment',g.map(v=>v*.42)],Panel:['Markings',g.map(v=>v*1.12)],RedPaint:['Markings',[196,40,34]],Seam:['Equipment',g.map(v=>v*.55)],WingDeck:['Deck',[92,92,96]],Roof:['Deck',[92,92,96]]},cfg={...TX,dot:Object.fromEntries(Object.entries(MAP).map(([k,[m,c]])=>[k,near(m,c)]))};
  const geo=build(cfg,id==='ppa_full',lo),buf=root.listBuffers()[0],mesh=d.createMesh('Island_mesh'),mats=Object.fromEntries(root.listMaterials().map(m=>[m.getName(),m]));
  const t2=d.createTexture('island').setMimeType('image/webp').setImage(new Uint8Array(await skin(g))),im2=mats.Hull_Grey.clone().setName('Hull_Grey').setBaseColorTexture(t2).setExtras({island:1});
  const by={};for(const[k,v]of Object.entries(geo)){const m=k==='Island'?im2:mats[MAP[k]?.[0]||k];let q=by[k==='Island'?k:m.getName()]??={m,p:[],n:[],u:[],i:[]};const b=q.p.length/3;for(const j of'pnu')q[j].push(...v[j]);q.i.push(...v.i.map(x=>x+b))}
  let tri=0;const Wp=lo?parent.getWorldMatrix():null;for(const q of Object.values(by)){tri+=q.i.length/3;const mk=(a,t)=>d.createAccessor().setType(t).setArray(new Float32Array(a)).setBuffer(buf);const pr=d.createPrimitive().setMaterial(q.m).setAttribute('POSITION',mk(q.p,'VEC3')).setAttribute('NORMAL',mk(q.n,'VEC3')).setAttribute('TEXCOORD_0',mk(q.u,'VEC2')).setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint16Array(q.i)).setBuffer(buf));mesh.addPrimitive(pr)}
  const node=d.createNode('Island_mesh').setMesh(mesh);if(lo)root.listScenes()[0].addChild(node);else{const up=root.listNodes().find(n=>n.getName()==='Superstructure_Upper'),w=up.getWorldMatrix();node.setTranslation([-w[12],-w[13],-w[14]]);up.addChild(node)}
  const b0=fs.statSync(f).size;if(process.env.DRY){console.log('dry',f,cut,moved,tri,g);continue}await io.write(f,d);console.log(f,'old triangles removed',cut,'points moved',moved,'new triangles',tri,'grey',g.join(),Math.round(b0/1024)+' -> '+Math.round(fs.statSync(f).size/1024)+' KB')}
