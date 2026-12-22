// Applies the Earth upgrade to the built Golden Dome page by exact, single-occurrence replacements.
// usage: node patch.mjs <orig.html> <earth-upgrade dir> <out.html> [--bloom s,r,t]
import fs from 'fs'; import path from 'path';
const [, , src, eu, out, ...rest] = process.argv;
const here = path.dirname(new URL(import.meta.url).pathname);
let s = fs.readFileSync(src, 'utf8');
const bi = rest.indexOf('--bloom'); const bloom = bi >= 0 ? rest[bi + 1] : '.28,.55,1.15';
const b64 = f => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(eu, 'tex', f)).toString('base64');

function rep(from, to, label) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: expected 1 match, found ${n}`);
  s = s.replace(from, () => to); console.log('ok', label);
}
// Swap texture data in place: ed = day, nd = night, id = bump/relief/clouds (BRC). rd was loaded but never used.
function swapData(name, prefix, data, label) {
  const start = s.indexOf(prefix + name + '="data:'); if (start < 0 || s.indexOf(prefix + name + '="data:', start + 1) >= 0) throw new Error(label + ': anchor');
  const q = start + prefix.length + name.length + 2, end = s.indexOf('"', q);
  s = s.slice(0, q) + data + s.slice(end); console.log('ok', label, ((end - q) / 1e3).toFixed(0) + ' kB ->', (data.length / 1e3).toFixed(0) + ' kB');
}
swapData('ed', 'var ', b64('day.jpg'), 'day texture');
swapData('nd', ',', b64('night.jpg'), 'night texture');
swapData('id', ',', b64('bump.jpg'), 'relief/cloud texture');
swapData('rd', ',', '', 'unused texture removed');
rep('L7=oa(rd,!1)', 'L7=null', 'skip unused texture');

// Composer: HalfFloat render target with MSAA, as in earth-upgrade. Bloom settings from earth-upgrade by default.
rep('Pn=new bl(Xt),', 'Pn=me?new bl(Xt):new bl(Xt,new It(1,1,{type:Zt,samples:4})),', 'composer MSAA');
rep('gu=new gr(new hA(1,1),.55,.45,.82)', `gu=new gr(new hA(1,1),${bloom})`, 'bloom ' + bloom);

rep('Iu.renderOrder=3;ct.add(Iu);', 'Iu.renderOrder=3;ct.add(Iu);' + fs.readFileSync(path.join(here, 'inject-earth.js'), 'utf8').replace(/<\/script/g, '<\\/script') + '\n', 'Earth, clouds, atmosphere, Sun');
rep('ct.add(Fn,Fr);', 'ct.add(Fn,Fr);' + fs.readFileSync(path.join(here, 'inject-sats.js'), 'utf8') + '\n', 'satellite model');
rep('Pn?Pn.render():Xt.render(ct,BA)', 'EU_up(),Pn?Pn.render():Xt.render(ct,BA)', 'per-frame update');

if (rest.includes('--test')) rep('EU_up(),Pn?', 'EU_up(),window.__eu||(window.__eu={BA,vt,Je,wt,ct,Pn,Xt,t5,ku,Iu,Fn,atmIn:EU_atmIn,sun:EU_sun,stop:()=>{Ue=null;Dt.on&&aa(!1)}}),Pn?', 'TEST HOOK (test build only)');
fs.writeFileSync(out, s);
console.log((fs.statSync(src).size / 1e6).toFixed(2), 'MB ->', (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
