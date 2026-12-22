;/* Earth upgrade: satellite model from earth-upgrade (bus, two solar wings, dish), replacing the page's
   box-and-panel model. Same instance matrices and per-satellite status colours as before:
   local x = cross-track (wings), y = radial, z = along-track. Idle satellites show gold insulation;
   satellites in reach or firing take their status colour and glow so they stay readable in Earth's shadow. */
{
  const part = (g, kind, m) => { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m);
    g.setAttribute('kind', new LA(new Array(g.attributes.position.count).fill(kind), 1)); return g; };
  const at = (x, y, z, rx = 0) => new At().makeRotationX(rx).setPosition(x, y, z);
  const geo = ou([
    part(new ue(1.1, 1.3, 1.5), 0),
    part(new ue(1.14, .12, 1.54), 2, at(0, .6, 0)),
    ...[-1, 1].flatMap(s => [part(new ue(3.6, .05, 1.35), 1, at(s * 2.75, 0, 0, -.75)), part(new ue(.5, .08, .08), 2, at(s * .75, 0, 0))]),
    part(new Un(.62, me ? 8 : 24, me ? 2 : 8, 0, 6.2832, 0, 1.05), 2, new At().makeTranslation(0, -1.2, .1)),
    part(new Mn(.03, .03, .8, me ? 3 : 6), 2, at(0, -1, .1)),
    part(new Mn(.16, .2, .4, me ? 6 : 16), 2, at(.3, -.8, -.5)),
  ]);
  geo.scale(.18, .18, .18); /* about the old model's span: wings reach ~0.8 either side */
  const mat = new bt({ uniforms: EU_U, side: 2,
    vertexShader: `
#include <common>
#include <logdepthbuf_pars_vertex>
attribute float kind; uniform float uR; varying vec3 vN2; varying vec3 vP; varying vec2 vU; varying float vK; varying vec3 vT;
void main(){ vK = kind; vU = uv;
#ifdef USE_INSTANCING_COLOR
  vT = instanceColor;
#else
  vT = vec3(.9,.78,.5);
#endif
  vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vP = w.xyz/uR; vN2 = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
  gl_Position = projectionMatrix*viewMatrix*w;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `
#include <logdepthbuf_pars_fragment>
uniform vec3 uSun; uniform vec3 uCam; uniform float uExpo; varying vec3 vN2; varying vec3 vP; varying vec2 vU; varying float vK; varying vec3 vT;
float inSun(vec3 p){ float a = dot(p,uSun); return a>0. ? 1. : smoothstep(.985,1.01,length(p-uSun*a)); }
void main(){
#include <logdepthbuf_fragment>
  vec3 n = normalize(vN2), v = normalize(uCam-vP), up = normalize(vP); if (dot(n,v)<0.) n=-n;
  vec3 h = normalize(v+uSun); float nl=max(dot(n,uSun),0.), nh=max(dot(n,h),0.), s = inSun(vP);
  float act = step(.06, distance(vT, vec3(.9,.78,.5)));
  vec3 alb; float sp, pw;
  if (vK<.5){ vec2 q=floor(vU*22.); float w=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);
    alb = mix(vec3(.78,.52,.20)*(.85+.25*w), vT*(.75+.3*w), act); sp=.5+.8*w; pw=24.; }
  else if (vK<1.5){ vec2 g=fract(vU*vec2(12.,4.)); vec2 e=smoothstep(vec2(0.),vec2(.07),g)*smoothstep(vec2(0.),vec2(.07),1.-g); alb=mix(vec3(.45,.47,.5),vec3(.018,.035,.12),e.x*e.y); sp=1.4; pw=60.; }
  else { alb=vec3(.72,.73,.76)*.55; sp=.15; pw=20.; }
  float dayBelow = smoothstep(-.1,.4,dot(up,uSun));
  vec3 col = s*(alb*nl*2.6 + vec3(1.,.95,.88)*sp*pow(nh,pw)*step(.001,nl)) + alb*vec3(.35,.5,.8)*max(dot(n,-up)*.5+.5,0.)*.55*dayBelow + alb*.05;
  if (vK<.5) col += act*vT*.45;
  gl_FragColor = vec4(col*uExpo,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  Fn.geometry.dispose(); Fn.geometry = geo; Fn.material = mat; Fr.visible = false;
}
