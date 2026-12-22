;/* Earth upgrade (visual only). Adapted from earth-upgrade/main.js: Earth, clouds, atmosphere, Sun.
   The page uses 1 unit = 100 km, so these meshes are unit spheres scaled by the Earth radius and the
   shaders work in Earth radii (uCam = camera position / R). Earth is not rotated; the Sun direction is vr. */
var EU_R = rt * _A, EU_SD = 15000;
var EU_U = { uSun: { value: vr.clone() }, uCam: { value: new j(0, 0, 3) }, uR: { value: EU_R }, uExpo: { value: 0.85 }, uAtm: { value: 0.75 }, uCloudNear: { value: 0.45 }, uClouds: { value: 1 }, uLights: { value: 1 },
  uDrift: { value: 0 }, uDetail: { value: me ? 0 : 1 }, uTexel: { value: new hA(1 / 4096, 1 / 2048) },
  tDay: { value: _0 }, tNight: { value: $0 }, tBRC: { value: A5 } };
for (const t of [_0, $0, A5]) t.wrapS = 1000; /* RepeatWrapping */

var EU_COMMON = `
const float PI = 3.14159265;
const float ATM = 1.025;
const vec3 BR = vec3(18.6, 43.0, 106.0);
const float HR = 0.0025, HM = 0.0013, BM = 7.0;
uniform vec3 uCam; uniform float uExpo, uCloudNear, uAtm;
float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
vec3 sunTint(float mu){ float am = 1./(max(mu,0.)+.15*pow(93.9-degrees(acos(clamp(mu,-.05,1.))),-1.253)); return exp(-BR*HR*min(am,38.)*.55); }
#include <logdepthbuf_pars_fragment>
`;
var EU_VERT = `
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vN = normalize(position);  vW = position; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);
#include <logdepthbuf_vertex>
}`;
/* uExpo: close to the exposure earth-upgrade was tuned for (0.9), applied to these materials only so the rest of the page keeps its look. */
var EU_END = `
  gl_FragColor.rgb *= uExpo;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
var EU_CLOUD = `
uniform sampler2D tBRC; uniform float uDrift, uDetail;
float cloudFrom(float c, vec3 n, float fine){
  if (uDetail > .5 && fine > .01) { float d = fbm(n*260.)-.47; c += d*.42*fine*smoothstep(.06,.4,c)*(1.-.5*smoothstep(.7,1.,c)); }
  return smoothstep(.12,.92,c);
}
float cloudAt(vec2 uv, vec3 n, float fine){ return cloudFrom(texture2D(tBRC, uv + vec2(uDrift,0.)).b, n, fine); }`;

var EU_earthMat = new bt({ uniforms: EU_U, vertexShader: EU_VERT, fragmentShader: EU_COMMON + EU_CLOUD + `
uniform sampler2D tDay, tNight; uniform vec3 uSun; uniform vec2 uTexel; uniform float uClouds, uLights;
varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){
#include <logdepthbuf_fragment>
  vec3 n = normalize(vN), v = normalize(uCam - vW);
  float cl = max(length(n.xz), .02);
  vec3 east = vec3(n.z,0.,-n.x)/cl, north = cross(n,east);
  float dist = length(uCam - vW), fine = 1.-smoothstep(.5,2.2,dist);
  vec3 brc = texture2D(tBRC, vUv).rgb;
  float sea = 1.-smoothstep(.25,.6,brc.g);
  vec3 alb = texture2D(tDay, vUv).rgb;
  float grain = 0.;
  if (uDetail > .5 && fine > .01) { grain = fbm(n*420.)-.47; alb *= 1.+grain*.55*fine*(1.-sea); }
  float hE = texture2D(tBRC, vUv+vec2(uTexel.x,0.)).r - texture2D(tBRC, vUv-vec2(uTexel.x,0.)).r;
  float hN = texture2D(tBRC, vUv+vec2(0.,uTexel.y)).r - texture2D(tBRC, vUv-vec2(0.,uTexel.y)).r;
  vec3 nb = normalize(n - (east*hE + north*hN)*3.2*(1.-sea));
  float mu = dot(n,uSun), nl = max(dot(nb,uSun),0.)*smoothstep(-.04,.10,mu);
  vec3 sun = sunTint(mu)*3.0;
  vec2 off = vec2(dot(uSun,east)/(2.*PI*cl), dot(uSun,north)/PI)*.0055/max(mu,.16);
  float sh = cloudAt(vUv+off, n, fine)*uClouds;
  vec3 col = alb*sun*nl*(1.-.72*sh);
  col += alb*vec3(.10,.16,.28)*smoothstep(-.12,.25,mu)*.5;
  vec3 h = normalize(v+uSun); float nh = max(dot(n,h),0.);
  float fr = .02+.98*pow(1.-max(dot(v,h),0.),5.);
  float ripple = uDetail>.5 ? .75+.5*noise(n*300.) : 1.;
  col += sun*sea*fr*(pow(nh,90.)*9.+pow(nh,700.)*30.)*ripple*smoothstep(0.,.1,mu)*(1.-.9*sh);
  float night = 1.-smoothstep(-.16,.04,mu);
  if (night > 0.) {
    float lum = max(textureGrad(tNight, vUv, dFdx(vUv), dFdy(vUv)).r - .010, 0.);
    if (lum > 0.) col += vec3(1.,.66,.33)*(lum*2.2+lum*lum*7.)*night*uLights*(1.-.8*cloudFrom(brc.b,n,fine)*uClouds); /* same texel as above: uDrift is 0 */
  }
  col += (alb+.05)*vec3(.030,.045,.085)*night;
  gl_FragColor = vec4(col,1.);` + EU_END });

var EU_cloudMat = new bt({ uniforms: EU_U, vertexShader: EU_VERT, transparent: true, depthWrite: false, fragmentShader: EU_COMMON + EU_CLOUD + `
uniform vec3 uSun; uniform vec2 uTexel; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
void main(){
#include <logdepthbuf_fragment>
  vec3 n = normalize(vN); float cl = max(length(n.xz),.02);
  vec3 east = vec3(n.z,0.,-n.x)/cl, north = cross(n,east), v = normalize(uCam-vW);
  float fine = 1.-smoothstep(.5,2.2,length(uCam-vW));
  float c = cloudAt(vUv,n,fine); if (c < .004) discard;
  vec2 d = vec2(uDrift,0.), t = uTexel*1.5;
  float gE = texture2D(tBRC,vUv+d+vec2(t.x,0.)).b-texture2D(tBRC,vUv+d-vec2(t.x,0.)).b;
  float gN = texture2D(tBRC,vUv+d+vec2(0.,t.y)).b-texture2D(tBRC,vUv+d-vec2(0.,t.y)).b;
  vec3 nb = normalize(n-(east*gE+north*gN)*1.5);
  float mu = dot(n,uSun);
  float lit = (.35*max(mu+.06,0.)+.65*max(dot(nb,uSun),0.))*smoothstep(-.07,.08,mu);
  float silver = pow(max(dot(-v,uSun),0.),8.)*.5;
  vec3 col = sunTint(mu+.03)*2.7*lit*(1.+silver)*(1.-.18*c) + vec3(.05,.08,.14)*smoothstep(-.12,.2,mu) + vec3(.007,.010,.018);
  /* thinner near the ground (as the page's old 42% clouds) so site markers and ground imagery stay visible */
  float near = mix(uCloudNear, 1., smoothstep(.06, .4, length(uCam) - 1.));
  gl_FragColor = vec4(col, c*.95*near*smoothstep(.0,.16,dot(n,v)));` + EU_END });

var EU_atmFrag = EU_COMMON + `
uniform vec3 uSun; varying vec3 vW;
vec2 hit(vec3 o, vec3 d, float r){ float b=dot(o,d), q=b*b-dot(o,o)+r*r; if(q<0.) return vec2(1.,-1.); q=sqrt(q); return vec2(-b-q,-b+q); }
vec2 dens(vec3 p){ float h=max(length(p)-1.,0.); return vec2(exp(-h/HR),exp(-h/HM)); }
void main(){
#include <logdepthbuf_fragment>
  vec3 o = uCam, d = normalize(vW-o);
  vec2 a = hit(o,d,ATM); if (a.y < 0.) discard; a.x = max(a.x,0.);
  vec2 g = hit(o,d,1.); if (g.x > 0. && g.y > g.x) a.y = g.x;
  float ds = (a.y-a.x)/float(N), j = hash(vec3(gl_FragCoord.xy,1.));
  vec2 od = vec2(0.); vec3 R = vec3(0.), M = vec3(0.);
  for (int i=0;i<N;i++){
    vec3 p = o+d*(a.x+ds*(float(i)+.25+.5*j)); vec2 k = dens(p)*ds; od += k;
    float pm = dot(p,uSun), miss = sqrt(max(dot(p,p)-pm*pm,0.));
    float vis = pm > 0. ? 1. : smoothstep(.998,1.004,miss); if (vis <= 0.) continue;
    float ll = hit(p,uSun,ATM).y/float(L); vec2 lo = vec2(0.);
    for (int q=0;q<L;q++) lo += dens(p+uSun*ll*(float(q)+.5))*ll;
    vec3 T = exp(-(BR*(od.x+lo.x)+BM*1.1*(od.y+lo.y)))*vis;
    R += T*k.x; M += T*k.y;
  }
  float mu = dot(d,uSun), G=.76;
  float pr = 3./(16.*PI)*(1.+mu*mu);
  float ph = 3./(8.*PI)*((1.-G*G)*(1.+mu*mu))/((2.+G*G)*pow(1.+G*G-2.*G*mu,1.5));
  vec3 T = exp(-(BR*od.x+BM*od.y));
  /* earth-upgrade's atmosphere assumes the camera is outside the shell; below it (the page's low launch views) it
     would paint a midday sky orange, so fade it out as the camera descends. */
  float inside = smoothstep(1.003, 1.025, length(uCam));
  gl_FragColor = vec4(8.*uAtm*inside*(R*BR*pr+M*BM*ph), mix(1., dot(T,vec3(.3,.45,.25)), inside));` + EU_END;
/* CustomBlending: one * src + srcAlpha * dst. Front faces from outside the shell, back faces from inside it. */
var EU_atmOpts = side => ({ uniforms: EU_U, vertexShader: EU_VERT, fragmentShader: EU_atmFrag, transparent: true, depthWrite: false, side,
  defines: { N: me ? 6 : 18, L: me ? 2 : 5 }, blending: 5, blendSrc: 201, blendDst: 204, blendEquation: 100 });

/* Swap the page's Earth, clouds and atmosphere for the new ones, keeping the same objects (the clouds toggle and night button still drive them). */
t5.geometry.dispose(); t5.geometry = new Un(1, me ? 256 : 384, me ? 128 : 192); t5.scale.setScalar(EU_R); t5.material = EU_earthMat;
ku.geometry.dispose(); ku.geometry = new Un(1 + 12 / 6371, /* the page's cloud height, 12 km, keeps markers above it */ me ? 192 : 256, me ? 96 : 160); ku.scale.setScalar(EU_R); ku.material = EU_cloudMat;
Iu.geometry.dispose(); Iu.geometry = new Un(1.025, me ? 96 : 192, me ? 48 : 128); Iu.scale.setScalar(EU_R); Iu.material = new bt(EU_atmOpts(0));
var EU_atmIn = new et(Iu.geometry, new bt(EU_atmOpts(1))); EU_atmIn.scale.setScalar(EU_R); EU_atmIn.renderOrder = 3; EU_atmIn.visible = false; ct.add(EU_atmIn);

/* Sun disc and glow, far beyond the stars (camera far plane is 20,000). Same angular size as in earth-upgrade. */
var EU_sun = new et(new Un(0.42 / 85 * EU_SD, 32, 16), new Ss({ color: new FA(1.6, 1.55, 1.45) }));
{ const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 16; i++) { const k = i / 16; g.addColorStop(k, `rgba(255,240,215,${(.75 * Math.pow(1 - k, 3.2)).toFixed(4)})`); }
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const s = new ls(new Ar({ map: new ps(c), blending: 2, depthWrite: false })); s.scale.setScalar(9 / 85 * EU_SD); EU_sun.add(s); }
EU_sun.position.copy(vr).multiplyScalar(EU_SD); ct.add(EU_sun);

/* The page's close-up ground imagery (launch and target areas) used the old Earth's lighting; light it the same way
   as the new Earth (sun colour, terminator, cloud shadows) so it blends in. Same textures, edge fade and layering. */
var EU_patches = ct.children.filter(o => o.isMesh && o.renderOrder === 1 && o.material && o.material.isMeshStandardMaterial && o.material.map && o.material.transparent);
for (const o of EU_patches) {
  const m = new bt({ uniforms: { ...EU_U, tPatch: { value: o.material.map } }, transparent: true, depthWrite: false,
    vertexShader: `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uR; varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz/uR; gl_Position = projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: EU_COMMON + EU_CLOUD + `
uniform sampler2D tPatch; uniform vec3 uSun; uniform float uClouds; varying vec3 vW; varying vec2 vUv;
void main(){
#include <logdepthbuf_fragment>
  vec4 tx = texture2D(tPatch, vUv); vec3 alb = tx.rgb, n = normalize(vW);
  vec2 g = vec2(atan(-n.z, n.x)/(2.*PI)+.5, asin(clamp(n.y,-1.,1.))/PI+.5);
  float cl = max(length(n.xz),.02); vec3 east = vec3(n.z,0.,-n.x)/cl, north = cross(n,east);
  float mu = dot(n,uSun), nl = max(mu,0.)*smoothstep(-.04,.10,mu);
  vec2 off = vec2(dot(uSun,east)/(2.*PI*cl), dot(uSun,north)/PI)*.0055/max(mu,.16);
  float sh = cloudAt(g+off, n, 0.)*uClouds;
  vec3 col = alb*sunTint(mu)*3.0*nl*(1.-.72*sh) + alb*vec3(.10,.16,.28)*smoothstep(-.12,.25,mu)*.5;
  col += (alb+.05)*vec3(.030,.045,.085)*(1.-smoothstep(-.16,.04,mu));
  vec2 q = min(vUv, 1.-vUv);
  gl_FragColor = vec4(col, tx.a*smoothstep(0.,.08,min(q.x,q.y)));` + EU_END });
  o.material.dispose(); o.material = m;
}

function EU_up() {
  const c = EU_U.uCam.value.copy(BA.position).divideScalar(EU_R);
  EU_U.uSun.value.copy(vr); EU_U.uClouds.value = ku.visible ? 1 : 0; EU_sun.position.copy(vr).multiplyScalar(EU_SD);
  /* Below 1.003 radii the atmosphere shader fades to exactly nothing, so skip drawing it. */
  const d = c.length(), inside = d < 1.025; Iu.visible = !inside; EU_atmIn.visible = inside && d > 1.003;
  if (me) EU_phone();
}

/* Phones: half-size night and relief/cloud textures (less memory; the day texture stays full size), and if frames
   are slow, lower the drawing resolution in steps. It only ever steps down, so the picture never flickers between sizes. */
var EU_small = [$0, A5], EU_pr = [1, .85, .7], EU_t = 0, EU_n = 0, EU_sum = 0;
function EU_phone() {
  for (let i = EU_small.length - 1; i >= 0; i--) {
    const t = EU_small[i], im = t.image; if (!im || !im.width) continue;
    EU_small.splice(i, 1); if (im.width <= 2048) continue;
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
    const x = c.getContext('2d'); if (!x) continue; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 2048, 1024);
    t.dispose(); t.image = c; t.needsUpdate = true;
  }
  const now = performance.now(), dt = now - EU_t; EU_t = now;
  if (!EU_pr.length || EU_small.length || dt > 1000 || document.hidden) return; /* loading, or back from another tab */
  EU_sum += dt; if (++EU_n < 45) return;
  const avg = EU_sum / EU_n; EU_sum = EU_n = 0;
  if (avg > 36) { const p = EU_pr.shift(); if (p < Xt.getPixelRatio()) { Xt.setPixelRatio(p); if (Pn) Pn.setPixelRatio(p); } }
}
