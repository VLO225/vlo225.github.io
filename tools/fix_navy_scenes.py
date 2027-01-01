#!/usr/bin/env python3
"""Torpedo doors, folding landing gear and a better missile defence view for the French and Italian Navy pages.
Usage: python3 -I tools/fix_navy_scenes.py interactives/french-navy   (or italian-navy)
Safe to run twice. Run it before fix_french_navy.py or fix_italian_navy.py, which add the version stamps."""
import sys,os,re,shutil
root=sys.argv[1]; P=lambda f:os.path.join(root,f); rd=lambda f:open(P(f),encoding='utf-8').read()
def wr(f,s): open(P(f),'w',encoding='utf-8').write(s)
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'navy_parts.js'),P('parts.js'))
s=rd('index.html')
if 'parts.js' not in s:
    s,n=re.subn(r'(<script src="app\.js)',r'<script src="parts.js"></script>\n\1',s,count=1); assert n==1; wr('index.html',s)
a=rd('app.js')
if 'FRP.gear' not in a:
    a,n=re.subn(r'(e\.f\.userData\.P\.Gear)\??\.scale\.setScalar\(Math\.max\((\w),\.001\)\)',r'FRP.gear(\1,\2)',a); assert n==1,n; wr('app.js',a)
if 'italian' in root and 'FRP.near' not in a: # the launch camera stays with the jet
    i=a.index('Ig=(s,e)=>'); k=a.index(';async function Dg(',i)
    a=a[:i]+'Ig=(s,e)=>/*FRP.near*/{let u=un()?1.45:1;return{p:ve(s.x+e.x0+17*u,e.z+5.5*u,s.cz-e.y-18*u),t:ve(s.x+e.x0+1,e.z+2,s.cz-e.y),fov:un()?46:42}}'+a[k:]
    a,n=re.subn(r'(\w)>1\.2&&!e\.fo&&!Sn',r'\1>-.3&&!e.fo&&!Sn',a); assert n==1,n
    a,n=re.subn(r'un\(\)\?62:46',r'un()?40:27',a); assert n==1,n
    wr('app.js',a)
w=rd('weapons.js')
def sub(old,new,n=1):
    global w
    if new in w: return
    assert w.count(old)==n,(w.count(old),old[:80]); w=w.replace(old,new)
if 'gear?.scale' in w:
    sub('gear?.scale.setScalar(Math.max(0.001, 1 - ss(2, 4, u)))','FRP.gear(gear, 1 - ss(2, 4, u))')
    sub('gear.scale.setScalar(1))','FRP.gear(gear, 1))')
# torpedo: a door opens, then the torpedo leaves its tube
if 'FRP.door' not in w:
    sub('let f = null;\n    cap("A submarine is close by.','let f = null; const D = FRP.door(s, a, sg, MU_N[s.id] || 2, mk); W.door = D;\n    cap("A submarine is close by.')
    sub('cut(() => ({ p: wpos(s, [a[0] + 21, a[1] + 2.5, (a[2] + 19) * sg]), t: wpos(s, [a[0], a[1] - 2.5, (a[2] + 4) * sg]), f: 46 }));',
        'cut(() => { const c = wpos(s, [a[0] + 0.5, a[1] - 0.9, (D.z + 1) * sg]); if (f) c.lerp(f.p, 0.6 * ss(0, 0.6, f.t)); return { p: wpos(s, [a[0] + 10, a[1] + 1.8, (D.z + 9) * sg]), t: c, f: 46 }; });')
    sub('const r = run;\n      if (!f && r.t > 1.3) {','const r = run; D.open((r.t - 0.5) / 1.1);\n      if (!f && r.t > 2.1) {')
    sub('const d = out.clone().transformDirection(s.root.matrixWorld), p = wpos(s, at);\n','const L = D.fire(), d = L.d, p = L.p.clone().addScaledVector(d, 3.2);\n')
    sub('p: p.clone().addScaledVector(d, -1.6), d: d.clone()','p: L.p.clone(), d: d.clone()')
    sub('fishes.push(f);\n        for (let i = 0; i < 26','f.o.material = D.mat; f.o.position.copy(f.p); fishes.push(f);\n        for (let i = 0; i < 26')
    sub('cap("Compressed air throws it clear of the side.");','cap("A door in the side is open. Compressed air throws the torpedo out of its tube.");')
    sub('    W.on = 0; document.body.classList.remove("fwon");','    if (W.door) { W.door.close(); W.door = null; }\n    W.on = 0; document.body.classList.remove("fwon");')
    sub('f.u.y -= 9.8 * dt;','if (f.t > 0.2) f.u.y -= 9.8 * dt;')
    sub('  function torpedo() {','  // tubes on each side. FREMM EVO and FDI XL are our guess\n  const MU_N = { horizon_fr: 2, doria: 1, aquitaine: 2, alsace: 2, fdi: 2, fdi_xl: 2, fremm_gp: 3, fremm_asw: 3, bersagliere: 3, ppa_full: 3, ddx: 3 };\n  function torpedo() {')
# missile defence: look down past the climbing missile at the sea, then keep both in the picture until they meet
if 'const meetUp' not in w:
    sub('  function abm() {','''  const lookBack = (q) => { let d = null; return (dt) => { d ? d.lerp(q.d, ease(dt, 4)).normalize() : (d = q.d.clone()); const r = V(-d.z, 0, d.x); r.lengthSq() < 1e-4 ? r.set(1, 0, 0) : r.normalize(); return { p: q.p.clone().addScaledVector(d, 15).addScaledVector(r, 9), t: q.p.clone().addScaledVector(d, -7), f: 52 }; }; };
  const meetUp = (q, t, g) => { let end = null; return () => { if ((q.done || !t.alive) && !end) end = t.p.clone(); const c = end || t.p.clone().addScaledVector(t.v, q.p.distanceTo(t.p) / (q.v + 900)); return { p: c.clone().addScaledVector(g, 92).addScaledVector(t.az, -26).add(V(0, -46, 0)), t: c, f: 54 }; }; };
  function abm() {''')
    sub('if (!q.w1 && q.t > 1.5) { q.w1 = 1; cut(chase(q)); }\n        if (!q.w2 && q.w1 && q.p.distanceTo(t.p) / (q.v + 900) < 0.9)','if (!q.w1 && q.t > 1.5) { q.w1 = 1; cut(lookBack(q)); }\n        if (!q.w2 && q.w1 && q.p.distanceTo(t.p) / (q.v + 900) < 0.6)')
    w,n=re.subn(r'q\.w2 = 1; const g = side\(t\.az\), at = t\.p\.clone\(\).*?, 0\.35\); \}','q.w2 = 1; cut(meetUp(q, t, side(t.az)), 0.35); cap("They meet at almost 2 km a second."); }',w,count=1); assert n==1
if 'async function strike' in w and 'FRP.bay' not in w:
    sub("cut(() => ({ p: wpos(s, [i.x1 + 34, i.z + 7, -i.y - 40]), t: j.position.clone().add(V(0, 1.5, 0)), f: 44 }));",
        "const far = F.phone() ? 1.45 : 1; let low = 0;\n    cut((dt) => { low += ((run.t + 1.6 > T1 + 0.2 ? 1 : 0) - low) * ease(dt, 1.6); const c = j.position; return { p: c.clone().add(V(17 * far, mix(5.5, -1.5, low) * far, -18 * far)), t: c.clone().add(V(1, 1.6, 0)), f: 44 }; });")
    sub('if (k < T1 + 3) {','if (k < T1 + 3.7) {'); sub('FRP.gear(gear, 1 - ss(2, 4, u))','FRP.gear(gear, 1 - ss(0.9, 3.1, u))')
    sub("const e = t.az, x = side(e); return { p: j.position.clone().addScaledVector(e, -14).addScaledVector(x, 21 * sg).add(V(0, -4, 0)), t: j.position.clone().addScaledVector(e, 3), f: 46 };",
        "const e = t.az, x = side(e), c = j.position.clone(); const z = far > 1 ? 1.5 : 1.25; if (b) c.lerp(b.p, 0.3); return { p: j.position.clone().addScaledVector(e, 3.5 * z).addScaledVector(x, 8 * z * sg).add(V(0, -9.5 * z, 0)), t: c.add(V(0, 0.6, 0)), f: 46 };")
    sub("if (!b && u > 2) { b = { o: mk(\"jdam\"), p: j.position.clone().add(V(0, -1.4, 0)), t: 0 };",
        "if (!r.bay) { r.bay = FRP.bay(j, sg); undo.push(() => r.bay.close()); r.held = mk(\"jdam\"); props.push(r.held); }\n        j.updateMatrixWorld(true); r.bay.open(ss(0.3, 1.2, u) * (1 - ss(3.1, 3.9, u))); const seat = r.bay.seat().applyMatrix4(j.matrixWorld); r.held.visible = !b && u > 0.3; r.held.position.copy(seat); along(r.held, V(1, 0, 0).applyQuaternion(j.quaternion));\n        if (!b && u > 2) { b = { o: mk(\"jdam\"), p: seat.clone(), t: -dt };")
    sub("t.p.z - b.p.z) / 235","t.p.z - b.p.z) / 229")
    sub("const cut = (f, slow) => { if (!opt.follow || (dir === null && shot)) return;","const cut = (f, slow) => { if (dir === null && shot && run?.k === \"strike\" && opt.follow) dir = { p: V(), t: V() }; /* after a drag, the next shot picks the jet up again */ if (!opt.follow || (dir === null && shot)) return;")
if 'async function strike' in w:
    sub("if (l > 10.5) finish();\n    };\n","if (l > 10.5) finish();\n    };\n    // dragging to look around: the view still travels with the jet\n    const fly = run.step; run.step = (dt) => { const o = j.position.clone(); fly(dt); if (run === mine && !dir && shot && opt.follow) { o.subVectors(j.position, o); F.cam.position.add(o); F.ctl.target.add(o); } };\n")
if 'ddx: {' in w: # Naval News, November 2026: four launchers of four Teseo, two on each side
    w=w.replace("tubes on each side. DDX, FREMM EVO","tubes on each side. FREMM EVO")
    sub('box: [["Teseo_2"], ["Teseo_1"]], dec: 1, mu: [70, 5.9, 12.4]','box: [["Teseo_2", "Teseo_4"], ["Teseo_1", "Teseo_3"]], dec: 1, mu: [70, 5.9, 12.4]')
    sub('The split shown here is ours."], L_76, L_30, L_TESE, L_MU','Which missile sits where is our choice."], L_76, L_30, ["Teseo Mk2/E", "16 missiles in four launchers. " + L_TESE[1]], L_MU')
# where the doors are. On Doria, FDI and FDI XL they sit on a hatch the model already has (last two numbers: half length, half height)
MU={'french-navy':{'horizon_fr':'77.5, 6.2, 9.9','aquitaine':'69.7, 5.5, 9','alsace':'69.7, 5.5, 9','fdi':'70.47, 4.83, 8, 0.64, 0.75','fdi_xl':'78.95, 5, 8, 1.17, 0.82'},
    'italian-navy':{'horizon_fr':'77.5, 6.2, 9.9','aquitaine':'69.7, 5.5, 9','doria':'76.82, 6.07, 9.9, 1.2, 0.8','bersagliere':'62, 5.7, 9.6','ppa_full':'78, 4.9, 8.2','ddx':'70, 5.9, 12.4'}}[os.path.basename(root.rstrip('/'))]
for k,v in MU.items():
    m=re.search(r'\n    %s: \{.*?\n    \},|\n    %s: \{[^\n]*'%(k,k),w,re.S); assert m and m[0].count('mu: [')==1,k
    w=w.replace(m[0],re.sub(r'mu: \[[^\]]*\]','mu: [%s]'%v,m[0]),1)
w=re.sub(r'(const FREMM = \{.*?mu: )\[62, 6, 9\.4\]',r'\1[62, 5.1, 9.4]',w,flags=re.S)
# guns whose model is stored turned (aft and side mounts): measure the way the gun itself points, not the deck under it
sub('const f = V(o.sg, 0, 0).transformDirection(t.parent.matrixWorld)','const f = V(o.sg, 0, 0).transformDirection(ref.matrixWorld)')
# a shot and the cut to its own camera happen in one step: listen from the new place, or a launch sounds kilometres away
sub('const bang = (f1, f2, dur, g, p) => { const d = far(p); F.snd.burst(f1, f2, dur, Math.min(1.5, (g * 90) / (40 + d)), d / 340); };','const bang = (f1, f2, dur, g, p) => { const q = p.clone(); setTimeout(() => { const d = far(q); F.snd.burst(f1, f2, dur, Math.min(1.5, (g * 90) / (40 + d)), d / 340); }, 30); };')
wr('weapons.js',w); print('scenes ok',root)
