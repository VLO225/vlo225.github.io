import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
export const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
export async function open(f){const d=await io.read(f);const P=[];for(const o of d.getRoot().listNodes()){const m=o.getMesh();if(!m)continue;const M=o.getWorldMatrix();
 for(const p of m.listPrimitives()){const A=s=>p.getAttribute(s),n=A('POSITION').getCount(),e=[];const v=new Float32Array(n*3),nn=new Float32Array(n*3),uv=new Float32Array(n*2);
  for(let i=0;i<n;i++){A('POSITION').getElement(i,e);for(let k=0;k<3;k++)v[i*3+k]=M[k]*e[0]+M[4+k]*e[1]+M[8+k]*e[2]+M[12+k];A('NORMAL').getElement(i,e);const w=[0,1,2].map(k=>M[k]*e[0]+M[4+k]*e[1]+M[8+k]*e[2]),l=Math.hypot(...w)||1;for(let k=0;k<3;k++)nn[i*3+k]=w[k]/l;if(A('TEXCOORD_0')){A('TEXCOORD_0').getElement(i,e);uv[i*2]=e[0];uv[i*2+1]=e[1]}}
  P.push({node:o,name:o.getName().replace(/_mesh$/,''),mat:p.getMaterial(),mt:p.getMaterial().getName(),prim:p,v,n:nn,uv,t:[...p.getIndices().getArray()],M})}}
 return{d,P}}
export function comps(p,W=200){const N=p.v.length/3,id=new Map(),w=new Int32Array(N);for(let i=0;i<N;i++){const k=Math.round(p.v[i*3]*W)+'_'+Math.round(p.v[i*3+1]*W)+'_'+Math.round(p.v[i*3+2]*W);let q=id.get(k);if(q===undefined)id.set(k,q=i);w[i]=q}
 const u=Int32Array.from({length:N},(_,i)=>i),f=x=>{while(u[x]!==x)x=u[x]=u[u[x]];return x};for(let i=0;i<p.t.length;i+=3){const a=f(w[p.t[i]]);u[f(w[p.t[i+1]])]=a;u[f(w[p.t[i+2]])]=f(a)}
 const g=new Map();for(let i=0;i<p.t.length;i+=3){const r=f(w[p.t[i]]);let c=g.get(r);if(!c)g.set(r,c={t:[],i:new Set(),b:[1e9,1e9,1e9,-1e9,-1e9,-1e9]});for(let k=0;k<3;k++){const j=p.t[i+k];c.t.push(j);c.i.add(j);for(let a=0;a<3;a++){c.b[a]=Math.min(c.b[a],p.v[j*3+a]);c.b[a+3]=Math.max(c.b[a+3],p.v[j*3+a])}}}
 return[...g.values()]}
