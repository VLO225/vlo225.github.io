/* Display missiles for launchers whose models have none (air-defence-up-close).
   Outside shapes only, simplified. l = length and d = diameter in metres.
   body/nose/fin colours name a paint in PAINT. fins: [front edge from the nose, root chord, tip chord, reach, sweep back, turn]. */
var dispMissiles=(()=>{
const PAINT={msl_w:[.62,.62,.58,.42,0],msl_dk:[.03,.033,.037,.55,0],msl_g:[.33,.35,.36,.45,0],msl_green:[.0612,.0844,.0423,.55,0],msl_mt:[.42,.42,.41,.3,1],msl_y:[.62,.4,.02,.45,0],stand:[.12,.13,.13,.5,.2]};
const W='msl_w',K='msl_dk',G='msl_g',O='msl_green',M='msl_mt',Y='msl_y';
const barak={l:4.5,d:.225,body:W,nose:.7,tip:G,bands:[[1.35,1.39,Y]],fins:[[2.35,.75,.4,.355,.3,0],[4.02,.36,.24,.24,.12,0]]};
const LIST={
 akash:[{l:5.87,d:.35,body:W,nose:1.1,tip:W,bands:[[1.5,1.55,Y]],tubes:[1.95,5.2,.075],fins:[[2.45,.95,.3,.38,.5,0],[5.2,.5,.3,.3,.18,0]]}],
 buk:[{l:5.55,d:.4,body:O,nose:1.15,tip:W,bands:[[1.5,1.55,Y]],fins:[[2.15,2.2,1.5,.23,.62,0],[4.95,.48,.34,.23,.14,0]]}],
 skyr:[{l:1.53,d:.07,body:O,nose:.07,round:1,tip:K,bands:[[.3,.33,Y],[1.36,1.53,K]],fins:[[.2,.05,.04,.045,.01,0],[1.27,.07,.06,.045,.01,0]]}],
 hq11:[{l:2.9,d:.23,body:G,nose:.45,tip:G,fins:[]}],
 hq19:[{l:7,d:.5,body:G,nose:1.3,tip:G,fins:[]}],
 hq29:[{l:10.5,d:1.2,body:G,nose:2.4,tip:G,fins:[]}],
 avenger:[{l:1.53,d:.07,body:O,nose:.07,round:1,tip:K,bands:[[.3,.33,Y],[1.36,1.53,K]],fins:[[.2,.05,.04,.045,.01,0],[1.27,.07,.06,.045,.01,0]]}],
 stinger:[{l:1.53,d:.07,body:O,nose:.07,round:1,tip:K,bands:[[.3,.33,Y],[1.36,1.53,K]],fins:[[.2,.05,.04,.045,.01,0],[1.27,.07,.06,.045,.01,0]]}],
 stout:[{l:1.63,d:.178,body:O,nose:.14,round:1,tip:K,bands:[[.52,.56,Y]],fins:[[.3,.12,.07,.06,.05,0],[1.27,.32,.22,.076,.1,0]]},
        {l:1.53,d:.07,body:O,nose:.07,round:1,tip:K,bands:[[.3,.33,Y],[1.36,1.53,K]],fins:[[.2,.05,.04,.045,.01,0],[1.27,.07,.06,.045,.01,0]]}],
 ifpc:[{l:3.02,d:.127,body:G,nose:.2,round:1,tip:K,bands:[[.85,.9,Y]],fins:[[.62,.22,.08,.076,.14,0],[2.7,.26,.16,.13,.1,0]]}],
 typhon:[{l:6.55,d:.343,body:W,nose:.85,tip:G,bands:[[1.5,1.55,Y]],boost:[4.83,.533],fins:[[2.1,2.25,2.1,.12,.12,0],[4.4,.36,.24,.3,.12,0],[6.12,.38,.3,.26,.08,0]]},
         {l:6.25,d:.518,body:G,nose:.75,round:1,tip:G,bands:[[1.2,1.25,Y],[5.6,5.64,K]],tail:[5.2,.4],fins:[[5.2,.36,.24,.34,.1,0]]}],
 coyote:[{l:.95,d:.13,body:G,nose:.12,round:1,tip:K,fins:[[.4,.14,.1,.17,.04,0],[.79,.12,.08,.12,.03,0]]}],
 hq16:[{l:5.2,d:.34,body:W,nose:1.05,tip:W,bands:[[1.35,1.4,Y]],fins:[[2.05,2.05,1.35,.18,.7,0],[4.62,.46,.32,.2,.14,0]]}],
 hq22:[{l:5.9,d:.4,body:W,nose:1.25,tip:W,bands:[[1.7,1.75,Y]],fins:[[5.25,.55,.32,.3,.22,0]]}],
 hq17ae:[{l:2.9,d:.23,body:W,nose:.45,tip:K,bands:[[.85,.88,Y]],fins:[[.42,.16,.09,.16,.07,0],[2.42,.38,.26,.21,.12,0]]}],
 mrsam:[barak],barakmx:[barak],
 qrsam:[{l:4.36,d:.225,body:W,nose:.7,tip:K,bands:[[1.3,1.34,Y]],fins:[[1.75,1.85,1.6,.1,.25,0],[3.98,.33,.22,.22,.11,0]]}],
 akashng:[{l:5.1,d:.3,body:W,nose:.85,tip:K,bands:[[1.5,1.54,Y]],fins:[[2.1,2,1.8,.11,.2,0],[4.62,.4,.27,.24,.13,0]]}],
 spyder:[{l:3.1,d:.16,body:W,nose:.13,round:1,tip:K,bands:[[1.05,1.08,Y]],fins:[[.36,.1,.06,.08,.04,0],[.58,.2,.08,.17,.12,0],[2.5,.52,.24,.24,.28,0]]},
         {l:3.62,d:.16,body:W,nose:.42,tip:G,bands:[[1.3,1.33,Y]],fins:[[.75,.24,.08,.15,.16,0],[2.95,.56,.22,.24,.34,0]]}],
 arrow:[{l:7,d:.5,body:W,nose:1.5,tip:G,bands:[[1.9,1.95,Y]],boost:[3.55,.8],fins:[[2.75,.5,.28,.16,.22,0]]}],
 sabre:[{l:3.2,d:.166,body:G,nose:.42,tip:K,bands:[[.95,.98,Y]],fins:[[2.92,.2,.14,.14,.06,0]]}],
 stormer:[{l:1.4,d:.13,body:O,nose:0,tip:O,darts:.42,bands:[[.6,.63,Y]],fins:[[1.26,.12,.09,.06,.03,0]]}],
 mistral:[{l:1.86,d:.09,body:O,nose:.13,tip:K,bands:[[.45,.48,Y]],fins:[[.25,.07,.05,.05,.02,0],[1.62,.08,.06,.05,.02,0]]}],
 rbs70ng:[{l:1.32,d:.106,body:O,nose:.26,tip:K,bands:[[.4,.43,Y]],fins:[[.66,.2,.12,.107,.07,0],[1.15,.09,.07,.06,.02,0]]}]};
const at={typhon:-6.5};
return (rig,Geo,Attr)=>{
 const list=LIST[rig.name];
 if(!list||rig.groups.some(g=>g.id==='display_missile'))return rig.disp;
 const P=[],N=[],C=[],paint=n=>{let i=rig.mats.findIndex(m=>m.n===n);if(i<0){const p=PAINT[n];i=rig.mats.push({n,c:p.slice(0,3),r:p[3],m:p[4],a:1})-1}return i};
 const tri=(a,b,c,m,na,nb,nc)=>{if(!na){const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);na=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...na);if(l<1e-9)return;na=nb=nc=na.map(x=>x/l)}
  [[a,na],[b,nb],[c,nc]].forEach(([p,n])=>{P.push(...p);N.push(...n);C.push(n[1]<-.5?.72:1,m*4/255,172/255,1)})};
 const quad=(a,b,c,d,m)=>{tri(a,b,c,m);tri(a,c,d,m)};
 const hull=(q,r,m)=>{for(let i=0;i<4;i++){const j=(i+1)%4;quad(q[i],q[j],r[j],r[i],m)}quad(q[3],q[2],q[1],q[0],m);quad(...r,m)};
 // A body of revolution along x. prof: [distance from the nose, radius] pairs, sharing one paint.
 const S=24,spin=(x0,y,z,prof,m)=>{for(let i=0;i<prof.length-1;i++){const[a,ra]=prof[i],[b,rb]=prof[i+1],s=(rb-ra)/Math.max(b-a,1e-4),l=Math.hypot(1,s),nx=s/l,nr=1/l;
  for(let k=0;k<S;k++){const f=t=>[Math.cos(t*2*Math.PI/S),Math.sin(t*2*Math.PI/S)],[c,d]=f(k),[e,g]=f(k+1),p=(q,r,u,v)=>[x0-q,y+r*u,z+r*v],n1=[nx,nr*c,nr*d],n2=[nx,nr*e,nr*g];
   if(b-a<1e-4){const h=rb<ra?-1:1,n=[h,0,0];tri(p(a,ra,c,d),p(b,rb,c,d),p(b,rb,e,g),m,n,n,n);tri(p(a,ra,c,d),p(b,rb,e,g),p(a,ra,e,g),m,n,n,n)}
   else{if(rb>0)tri(p(a,ra,c,d),p(b,rb,c,d),p(b,rb,e,g),m,n1,n1,n2);if(ra>0)tri(p(a,ra,c,d),p(b,rb,e,g),p(a,ra,e,g),m,n1,n2,n2)}}}};
 const beam=(a,b,w,m)=>{const v=b.map((x,i)=>x-a[i]),l=Math.hypot(...v),u=v.map(x=>x/l),s=Math.abs(u[0])>.9?[0,0,1]:[1,0,0],t=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],k=(p,i,j)=>p.map((x,q)=>x+(s[q]*i+t[q]*j)*w/2),r=p=>[k(p,-1,-1),k(p,1,-1),k(p,1,1),k(p,-1,1)];hull(r(a),r(b),m)};
 let z=rig.bb[1][2]+2.7+(list[0].d>1?.7:0);
 list.forEach((e,i)=>{
  const R=e.d/2,big=Math.max(R,e.boost?e.boost[1]/2:0),reach=Math.max(...e.fins.map(f=>f[3]*.72))+R,y=Math.max(.92,big+.62,reach+.35);
  if(i)z+=.75+R+list[i-1].d/2;
  const mid=at[rig.name]??Math.min((rig.bb[0][0]+rig.bb[1][0])/2+1.4,rig.bb[1][0]-e.l/2+.6),x0=mid+e.l/2,end=e.boost?e.boost[0]:e.l;
  // nose
  if(e.nose){const n=[],q=e.round?8:12;for(let k=0;k<=q;k++){const t=k/q;n.push(e.round?[e.nose*(1-Math.cos(t*Math.PI/2)),R*Math.sin(t*Math.PI/2)]:[e.nose*t,R*(1-Math.pow(1-t,1.75))])}spin(x0,y,z,n,paint(e.tip))}
  // body, split at the painted bands
  const start=e.darts||e.nose,rad=x=>e.tail&&x>e.tail[0]?R+(e.tail[1]/2-R)*Math.min(1,(x-e.tail[0])/.4):R;
  const cut=[start,...(e.bands||[]).flatMap(b=>[b[0],b[1]]),...(e.tail?[e.tail[0],e.tail[0]+.4]:[]),end].filter(x=>x<=end).sort((a,b)=>a-b);
  for(let k=0;k<cut.length-1;k++){const a=cut[k],b=cut[k+1];if(b-a<1e-3)continue;const g=(e.bands||[]).find(o=>a>=o[0]-1e-6&&b<=o[1]+1e-6);spin(x0,y,z,[[a,rad(a)],[b,rad(b)]],paint(g?g[2]:e.body))}
  if(e.darts){spin(x0,y,z,[[start,0],[start,R]],paint(e.tip));for(let k=0;k<3;k++){const t=k*2*Math.PI/3+Math.PI/2,dy=y+Math.sin(t)*R*.55,dz=z+Math.cos(t)*R*.55;spin(x0,dy,dz,[[0,0],[.12,.011],[start,.011]],paint(M))}}
  if(e.boost){const B=e.boost[1]/2;spin(x0,y,z,[[end-.02,R],[end+(B-R)*1.1,B],[e.l,B]],paint(e.body));spin(x0,y,z,[[e.l-.18,B+.004],[e.l-.1,B+.004]],paint(K))}
  // nozzle end
  {const B=e.boost?e.boost[1]/2:rad(e.l);spin(x0,y,z,[[e.l,B],[e.l,B*.72]],paint(M));spin(x0,y,z,[[e.l,B*.72],[e.l+.0001,B*.7],[e.l-.0,0]].map(([a,b],k)=>k<2?[a+k*.0002,b]:[a+.0004,0]),paint(K))}
  // fins, in an X so the missile can lie on its stands
  for(const[f,cr,ct,sp,sw]of e.fins)for(let k=0;k<4;k++){
   const t=(k+.5)*Math.PI/2,c=Math.cos(t),s=Math.sin(t),r0=(e.boost&&f>=e.boost[0]?e.boost[1]/2:rad(f+cr))-.006,h=Math.max(.004,Math.min(.013,cr*.02)),p=(x,r,o)=>[x0-x,y+c*r-s*o,z+s*r+c*o];
   hull([p(f,r0,-h),p(f+cr,r0,-h),p(f+cr,r0,h),p(f,r0,h)],[p(f+sw,r0+sp,-h*.4),p(f+sw+ct,r0+sp,-h*.4),p(f+sw+ct,r0+sp,h*.4),p(f+sw,r0+sp,h*.4)],paint(e.finPaint||(e.body===O?O:e.body)))}
  if(e.tubes){const[a,b,q]=e.tubes;for(let k=0;k<4;k++){const t=k*Math.PI/2,o=R+q*.75;spin(x0,y+Math.sin(t)*o,z+Math.cos(t)*o,[[a,q*.55],[a+.12,q],[b,q],[b+.12,q*.6]],paint(e.body))}}
  // stands
  const T=paint('stand'),Q=paint(K);
  for(const u of e.l<2?[.3,.72]:[.27,.76]){const x=x0-e.l*u,r=e.boost&&e.l*u>e.boost[0]?e.boost[1]/2:rad(e.l*u),top=y-r-.03,w=e.l<2?.24:.34;
   for(const o of[-1,1]){beam([x-.2,.03,z+o*w],[x,top-.02,z+o*Math.min(.09,r*.7+.03)],.045,T);beam([x+.2,.03,z+o*w],[x,top-.02,z+o*Math.min(.09,r*.7+.03)],.045,T);beam([x-.24,.03,z+o*w],[x+.24,.03,z+o*w],.05,T)}
   beam([x,.3,z-w*.78],[x,.3,z+w*.78],.035,T);
   beam([x-.06,top,z],[x+.06,top,z],.05,Q);for(const o of[-1,1])beam([x,top-.01,z],[x,y-r*.62,z+o*(r*.82+.025)],.05,Q)}
 });
 if(rig.mats.length>26)console.warn('too many paints for '+rig.name);
 const g=new Geo;g.setAttribute('position',new Attr(P,3));g.setAttribute('normal',new Attr(N,3));g.setAttribute('color',new Attr(C,4));
 rig.groups.push({id:'display_missile',type:'fix'});return rig.disp=g}})();
