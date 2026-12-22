// The sky over Ranu Kumbolo: real star catalogue, a real Milky Way map, natural airglow, the light domes of the five
// cities at their true azimuths, and twilight. All sets share these GLSL chunks and uniforms.
import * as THREE from 'three';
import { bin, tex } from './engine';

export const RAD = Math.PI / 180;
/** Azimuth (deg from north, clockwise), distance (km) and weight of each city seen from the lake. */
export const CITIES = [
  { name: 'Malang', az: 283, km: 33, amp: 1.0, w: 20 },
  { name: 'Batu', az: 294, km: 47, amp: 0.36, w: 13 },
  { name: 'Pasuruan', az: 358, km: 45, amp: 0.62, w: 19 },
  { name: 'Probolinggo', az: 44, km: 46, amp: 0.66, w: 18 },
  { name: 'Lumajang', az: 106, km: 34, amp: 0.74, w: 20 },
] as const;

export type SkyState = {
  /** local sidereal time in hours: turns the sky */
  lst: number;
  /** seconds, for twinkle and ripples */
  t: number;
  /** city glow, 1 = 2025 level */
  glow: number;
  /** limiting magnitude of the stars drawn */
  lim: number;
  /** Milky Way strength */
  mw: number;
  /** sun altitude in degrees (-30 = full night) */
  sun?: number;
  exposure?: number;
  /** per-city emphasis 0..1 (adds to the lobe) */
  hot?: number[];
};

export const PROJ = `
uniform vec3 uCam; uniform mat3 uView; uniform float uA,uS,uAspect,uMir,uCull; uniform vec2 uShift;
vec4 projDir(vec3 d,float L){
  float z=log2(max(L,.3)/.3)/log2(60000./.3)*2.-1.;
  if(uA>.995){ float w=-d.z; return vec4(d.x*uS/uAspect+uShift.x*w,d.y*uS+uShift.y*w,z*w,w); }
  float th=acos(clamp(-d.z/L,-1.,1.)); 
  if(th>uCull) return vec4(uintBitsToFloat(0x7fc00000u));
  float r=tan(uA*th)/uA*uS; vec2 q=length(d.xy)>1e-6?normalize(d.xy):vec2(0.); vec2 n=vec2(q.x*r/uAspect,q.y*r)+uShift; return vec4(n*L,z*L,L);
}
vec4 proj(vec3 wp){ wp.y*=uMir>.5?-1.:1.; vec3 d=uView*(wp-uCam); return projDir(d,length(d)); }
`;
export const UNPROJ = `
uniform mat3 uView; uniform float uA,uS,uAspect,uMir; uniform vec2 uShift;
vec3 rayDir(vec2 ndc,out float th){
  vec2 p=(ndc-uShift)*vec2(uAspect,1.)/uS; float r=length(p); th=uA>.995?atan(r):atan(uA*r)/uA; vec2 q=r>1e-6?p/r:vec2(0.);
  vec3 d=vec3(sin(th)*q,-cos(th)); vec3 w=transpose(uView)*d; if(uMir>.5) w.y=-w.y; return w;
}
`;
export const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
`;
export const SKY = `
uniform sampler2D uMwTex; uniform float uLst,uGlow,uMw,uSun; uniform float uHot[5]; uniform vec3 uCity[5];
const float LATR=-0.140435;
vec3 toEq(vec3 h){ // x east, y up, z south -> equatorial unit vector (x: RA 0, y: RA 90, z: north pole)
  float sl=sin(LATR),cl=cos(LATR); float n=-h.z,e=h.x,u=h.y;
  float X=-n*sl+u*cl, Y=e, Z=n*cl+u*sl; // hour-angle frame: X towards meridian/equator, Y east
  float a=uLst*0.2617993878; float c=cos(a),s=sin(a); return vec3(X*c-Y*s, X*s+Y*c, Z);
}
vec3 glowAt(vec3 d){
  float alt=max(d.y,0.); float az=atan(d.x,-d.z); vec3 s=vec3(0.);
  for(int i=0;i<5;i++){ float da=az-uCity[i].x; da=atan(sin(da),cos(da)); float w=uCity[i].z; float g=exp(-da*da/(w*w)); float wide=exp(-da*da/(w*w*7.));
    float v=uCity[i].y*(g*exp(-alt*8.5)*(1.+4.2*uHot[i])+.42*wide*exp(-alt*4.2)*(1.+1.9*uHot[i])+.05*exp(-alt*1.6)); s+=v*mix(vec3(1.,.47,.17),vec3(1.,.37,.09),exp(-alt*7.)); }
  return s;
}
vec3 mwCol(vec3 d){
  vec3 q=toEq(d); vec2 uv=vec2(fract(.5-atan(q.y,q.x)/6.2831853),.5+asin(clamp(q.z,-1.,1.))/3.14159265);
  vec2 dx=dFdx(uv),dy=dFdy(uv); dx.x-=round(dx.x); dy.x-=round(dy.x); dx*=1.7; dy*=1.7;
  vec3 m=textureGrad(uMwTex,uv,dx,dy).rgb; m=pow(m,vec3(2.2)); float ml=dot(m,vec3(.3,.5,.2));
  float mp=pow(max(ml-.025,0.),1.7)*1.45; m=min(m,vec3(ml)*vec3(1.5,1.2,1.3))/max(ml,1e-4);
  vec3 cool=vec3(.46,.86,1.10), warm=vec3(1.12,.96,.78); m=mix(m*cool,m*warm,smoothstep(.03,.30,ml));
  return m*mp*uMw*.098*exp(-.13/max(d.y+.02,.05));
}
vec3 skyAny(vec3 d,vec3 mw){
  float alt=d.y; float a=max(alt,0.);
  vec3 n=mix(vec3(.0026,.0112,.0165),vec3(.0014,.0060,.0104),smoothstep(0.,.9,a)); n+=vec3(.0018,.0075,.0085)*exp(-a*5.);
  vec3 c=n+mw;
  c+=glowAt(d)*uGlow*.078+vec3(.0068,.0050,.0044)*uGlow*.5;
  // twilight, sun azimuth ~ 74 deg (where the valley opens)
  float tw=smoothstep(-17.,-1.5,uSun); if(tw>0.){
    float saz=1.29; float az=atan(d.x,-d.z); float da=abs(atan(sin(az-saz),cos(az-saz)))/3.14159; float near=exp(-da*da*9.);
    float hi=smoothstep(-13.,3.,uSun);
    vec3 top=mix(vec3(.012,.045,.085),vec3(.20,.44,.56),hi*hi); vec3 mid=mix(vec3(.05,.09,.13),vec3(.62,.70,.66),hi*hi);
    vec3 hor=mix(mix(vec3(.10,.09,.12),vec3(.62,.24,.09),near),mix(vec3(.80,.66,.56),vec3(1.65,.86,.42),near),hi);
    vec3 g=mix(hor,mid,smoothstep(.0,mix(.13,.24,hi),a)); g=mix(g,top,smoothstep(.10,mix(.42,.75,hi),a));
    c=mix(c,g,tw*tw*(3.-2.*tw)); 
  }
  return c;
}
vec3 skyCol(vec3 d){ return skyAny(d,mwCol(d)); }
vec3 skyBase(vec3 d){ return skyAny(d,vec3(0.)); }
`;

export const STAR_VERT = `
in vec4 aStar; in vec3 aCol; out vec3 vCol; out float vSharp;
uniform float uLst,uLim,uT,uPx,uSun,uStar; 
${PROJ}
void main(){
  float a=uLst*0.2617993878; float c=cos(a),s=sin(a); vec3 q=aStar.xyz; float X=q.x*c+q.y*s, Y=-q.x*s+q.y*c; const float L=-0.140435; float sl=sin(L),cl=cos(L);
  float n=-X*sl+q.z*cl, u=X*cl+q.z*sl; vec3 h=vec3(Y,u,-n);
  float mag=aStar.w; float ext=.18/max(h.y+.03,.05); float m=mag+min(ext,3.);
  float seed=fract(sin(dot(q.xy,vec2(12.9898,78.233)))*43758.5453); float low=1.-smoothstep(.05,.7,h.y);
  float tw=1.+(.10+.32*low)*(sin(uT*(3.1+4.*seed)+seed*40.)*.6+sin(uT*(5.7+3.*seed)+seed*90.)*.4);
  float vis=smoothstep(uLim+.35,uLim-.75,mag)*(1.-smoothstep(-13.,-6.,uSun)); 
  float b=pow(10.,-.4*(m-1.5))*tw; float size=clamp(1.25+2.3*pow(b,.36),1.25,11.);
  float px=max(size*uPx,1.6); float gain=pow(b,.56)*1.7*vis*uStar*(size*uPx/px)*(size*uPx/px);
  vCol=aCol*gain; vSharp=clamp(size/9.,0.,1.);
  if(uMir>.5) h.y=-h.y; vec3 d=uView*h; gl_Position=h.y*(uMir>.5?-1.:1.)<-.02||gain<.002?vec4(2.,2.,2.,1.):projDir(d*50000.,50000.); gl_PointSize=px*2.4;
}`;
export const STAR_FRAG = `precision highp float; in vec3 vCol; in float vSharp; out vec4 o; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); float c=exp(-r*r*9.)+.10*exp(-r*r*2.6)*vSharp; o=vec4(vCol*c*(1.-smoothstep(.85,1.,r)),0.); }`;

const bv = (x: number): [number, number, number] => {
  // colour of a star from its B-V index, kept pale
  const t = Math.min(1, Math.max(0, (x + 0.3) / 2));
  const a: [number, number, number] = t < 0.35 ? [0.72 + t * 0.7, 0.84 + t * 0.42, 1.0] : [1.0, 0.985 - (t - 0.35) * 0.42, 1.0 - (t - 0.35) * 0.95];
  return a;
};

export type SkyKit = { mwTex: THREE.Texture; stars: THREE.BufferGeometry };
let kit: Promise<SkyKit> | null = null;
export const skyKit = () =>
  (kit ??= Promise.all([tex('sky/milkyway.jpg', { aniso: 4 }), bin('sky/stars.bin')]).then(([mwTex, s]) => {
    mwTex.wrapS = THREE.RepeatWrapping;
    const n = s.length / 4;
    const p = new Float32Array(n * 4);
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const ra = s[i * 4] * RAD;
      const de = s[i * 4 + 1] * RAD;
      p.set([Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de), s[i * 4 + 2]], i * 4);
      c.set(bv(s[i * 4 + 3]), i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aStar', new THREE.BufferAttribute(p, 4));
    g.setAttribute('aCol', new THREE.BufferAttribute(c, 3));
    return { mwTex, stars: g };
  }));

export type View = { az: number; alt: number; fov: number; roll?: number; a?: number; shift?: [number, number]; pos?: [number, number, number] };
export const sharedUniforms = (k: SkyKit) => ({
  uCam: { value: new THREE.Vector3() }, uView: { value: new THREE.Matrix3() }, uA: { value: 1 }, uS: { value: 1 }, uAspect: { value: 16 / 9 }, uMir: { value: 0 }, uCull: { value: 1.5 }, uShift: { value: new THREE.Vector2() },
  uMwTex: { value: k.mwTex }, uLst: { value: 17 }, uGlow: { value: 1 }, uMw: { value: 1 }, uSun: { value: -30 }, uHot: { value: [0, 0, 0, 0, 0] },
  uCity: { value: CITIES.map((c) => new THREE.Vector3(c.az * RAD, c.amp, c.w * RAD)) }, uLim: { value: 6.5 }, uT: { value: 0 }, uPx: { value: 1 }, uStar: { value: 1 },
});
export type SU = ReturnType<typeof sharedUniforms>;
/** Points the shared uniforms at a view. `a` 1 = ordinary lens, 0.5 = stereographic, 0.02 = all-sky fisheye. */
export const aim = (u: SU, v: View, s: SkyState, pw: number, ph: number) => {
  const az = v.az * RAD;
  const al = v.alt * RAD;
  const f = new THREE.Vector3(Math.sin(az) * Math.cos(al), Math.sin(al), -Math.cos(az) * Math.cos(al));
  const right = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
  const up = new THREE.Vector3().crossVectors(right, f).normalize();
  const ro = (v.roll ?? 0) * RAD;
  const r2 = right.clone().multiplyScalar(Math.cos(ro)).addScaledVector(up, Math.sin(ro));
  const u2 = up.clone().multiplyScalar(Math.cos(ro)).addScaledVector(right, -Math.sin(ro));
  u.uView.value.set(r2.x, r2.y, r2.z, u2.x, u2.y, u2.z, -f.x, -f.y, -f.z);
  const a = Math.max(0.02, v.a ?? 1);
  u.uA.value = a;
  u.uS.value = a / Math.tan((a * v.fov * RAD) / 2);
  u.uAspect.value = pw / ph;
  const rc = (Math.hypot(pw / ph, 1) * Math.tan((a * v.fov * RAD) / 2)) / a;
  u.uCull.value = Math.min(1.5307 / a, Math.atan(a * rc) / a + 0.55, 2.45);
  u.uShift.value.set(...(v.shift ?? [0, 0]));
  u.uCam.value.set(...(v.pos ?? [0, 2, 0]));
  u.uLst.value = s.lst;
  u.uGlow.value = s.glow;
  u.uMw.value = s.mw;
  u.uSun.value = s.sun ?? -30;
  u.uHot.value = s.hot ?? [0, 0, 0, 0, 0];
  u.uLim.value = s.lim;
  u.uT.value = s.t;
  u.uPx.value = ph / 1080;
  u.uStar.value = 1;
};
/** Where a world direction (az, alt in degrees) lands in the frame, in 0..1 units; null when behind. */
export const toFrame = (v: View, az: number, alt: number, aspect = 16 / 9) => {
  const u = sharedUniforms({ mwTex: null as unknown as THREE.Texture, stars: null as unknown as THREE.BufferGeometry });
  aim(u, v, { lst: 0, t: 0, glow: 0, lim: 0, mw: 0 }, aspect * 1000, 1000);
  const A = az * RAD;
  const E = alt * RAD;
  const d = new THREE.Vector3(Math.sin(A) * Math.cos(E), Math.sin(E), -Math.cos(A) * Math.cos(E)).applyMatrix3(u.uView.value);
  const th = Math.acos(Math.min(1, Math.max(-1, -d.z)));
  const a = u.uA.value;
  if (th > 1.55 / a) return null;
  const r = (Math.tan(a * th) / a) * u.uS.value;
  const l = Math.hypot(d.x, d.y) || 1;
  return { x: 0.5 + ((d.x / l) * r) / aspect / 2 + u.uShift.value.x / 2, y: 0.5 - ((d.y / l) * r) / 2 - u.uShift.value.y / 2 };
};
