// DDX: four launchers of four Teseo (two each side) instead of two. Copies the launchers the model already has.
import fs from 'fs';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import {createRequire} from 'module';const sharp=createRequire(import.meta.url)('sharp');
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
// Run once after a new upload, from the repo root (needs @gltf-transform, meshoptimizer and sharp).
const D='interactives/italian-navy/',NEW=[['Teseo_1',88.5,-4.6],['Teseo_3',90.6,-4.6],['Teseo_2',88.5,4.6],['Teseo_4',90.6,4.6]],SX=.9;
// 1 detailed model: only the scene list changes, meshes and pictures stay byte for byte
{const f=D+'ships/ddx.glb',b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),N=j.nodes,at=k=>N.findIndex(x=>x.name===k);if(at('Teseo_3')<0){
 for(const [k,x,z] of NEW){let i=at(k);if(i<0){const o=N[at(z<0?'Teseo_1':'Teseo_2')],c=N[o.children[0]];N.push({...c,name:k+'_mesh'});i=N.push({...o,name:k,children:[N.length-1]})-1;const src=at(z<0?'Teseo_1':'Teseo_2'),par=N.find(q=>q.children?.includes(src));(par?par.children:j.scenes[0].nodes).push(i)}N[i].translation=[x,N[i].translation[1],z];N[i].scale=[SX,1,1]}
 let s=Buffer.from(JSON.stringify(j));s=Buffer.concat([s,Buffer.alloc((4-s.length%4)%4,32)]);const h=Buffer.from(b.subarray(0,20));h.writeUInt32LE(s.length,12);const rest=b.subarray(20+n);h.writeUInt32LE(20+s.length+rest.length,8);fs.writeFileSync(f,Buffer.concat([h,s,rest]));console.log('ship ok')}}
// 2 light model
{const f=D+'lod/ddx.glb',d=await io.read(f),nd=d.getRoot().listNodes()[0],M=nd.getWorldMatrix(),e=[];let tot=0;
 for(const p of nd.getMesh().listPrimitives()){const P=p.getAttribute('POSITION'),I=p.getIndices(),w=i=>{P.getElement(i,e);return[0,1,2].map(k=>M[k]*e[0]+M[4+k]*e[1]+M[8+k]*e[2]+M[12+k])};const L=[[],[]],keep=[];
  for(let i=0;i<I.getCount();i+=3){const t=[0,1,2].map(k=>I.getScalar(i+k)),q=t.map(w),c=q.reduce((a,b)=>a+b[2],0)/3,inb=q.every(v=>v[0]>87.3&&v[0]<91.7&&v[1]>15.55&&v[1]<19.4&&Math.abs(v[2])<5.15);if(!inb){keep.push(...t);continue}const x=q.reduce((a,b)=>a+b[0],0)/3;L[x<89.5?0:1].push(...t)}
  const c=L.map(l=>l.length/3);if(!c[0]&&!c[1])continue;console.log('lod part',p.getMaterial()?.getName(),c);tot+=c[0]+c[1];
  if(process.argv[2]==='dry')continue;
  const S=p.listSemantics(),A=S.map(s=>[...p.getAttribute(s).getArray()]),sz=S.map(s=>p.getAttribute(s).getElementSize());let cnt=P.getCount();const inv=(v)=>[0,1,2].map(k=>(v[k]-M[12+k])/M[k*5]);
  for(const [k,X,Z] of NEW){const l=L[Z<0?0:1],ox=Z<0?88.6:90.4,oz=Z<0?-1.8:1.8,mp=new Map();for(const v of l){if(!mp.has(v)){mp.set(v,cnt++);S.forEach((s,a)=>{const g=A[a].slice(v*sz[a],v*sz[a]+sz[a]);if(s==='POSITION'){const q=w(v),r=inv([X+(q[0]-ox)*SX,q[1],Z+q[2]-oz]);for(let u=0;u<3;u++)g[u]=Math.round(r[u]*32767)}for(const u of g)A[a].push(u)})}keep.push(mp.get(v))}}
  S.forEach((s,a)=>{const t=p.getAttribute(s);t.setArray(new (t.getArray().constructor)(A[a]))});I.setArray(cnt>65535?new Uint32Array(keep):new Uint16Array(keep))}
 console.log('lod launcher triangles',tot);if(process.argv[2]!=='dry')await io.write(f,d)}
// 3 picture from above
if(process.argv[2]!=='dry'){const f=D+'top/ddx.webp',{data:a,info:q}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true}),W=q.width,H=q.height,s=W/1600*8.5,x0=36*W/1600,o=Buffer.from(a),X=x=>Math.round(x0+x*s),Y=z=>Math.round(H/2+z*s),px=(b,x,y)=>b.subarray((y*W+x)*4,(y*W+x)*4+4);console.log(W,H);
 const md=X(89.45);for(let x=X(87.3);x<=X(91.65);x++)for(let y=Y(-5.6);y<=Y(5.6);y++){const r=x<md?1:-1,z=(y-H/2)/s*r;if(z>1.8)continue;const back=2+((1.8-z)%4.6);px(a,x,Y(back*r)).copy(o,(y*W+x)*4)}
 for(const [k,nx,nz] of NEW){const p=nz<0,ox=p?88.6:90.4,oz=p?-1.8:1.8;for(let i=-Math.round(.95*s);i<=Math.round(.95*s);i++)for(let y=Math.round((p?-3.15:-3.15)*s);y<=Math.round(3.15*s);y++)px(a,X(ox)+i,Y(oz)+y).copy(o,((Y(nz)+y)*W+X(nx)+i)*4)}
 await sharp(o,{raw:{width:W,height:H,channels:4}}).webp({quality:88,alphaQuality:95}).toFile(f+'.new');fs.renameSync(f+'.new',f)}
