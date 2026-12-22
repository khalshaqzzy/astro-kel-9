// Night relief of East Java (detail, 143 km) set inside a wide map from Java to Flores. Units: km, origin at Ranu Kumbolo,
// x east, y up, z south. City lights: roads + NASA Black Marble. Relief: SRTM through AWS terrain tiles.
import * as THREE from 'three';
import { dummyCam, Hdr, pass, runPass, tex } from './engine';
import { NOISE, RAD } from './sky';

const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD;
export const RK = { lon: 112.92328, lat: -8.04633 };
const KM = 110.13; // km per degree of longitude (and per mercator degree) near 8 deg S
export const geo = (lon: number, lat: number): [number, number] => [(lon - RK.lon) * KM, -(merc(lat) - merc(RK.lat)) * KM];
export const PLACES = {
  Malang: geo(112.632, -7.978), Batu: geo(112.527, -7.872), Pasuruan: geo(112.907, -7.645), Probolinggo: geo(113.216, -7.754), Lumajang: geo(113.224, -8.133),
  Surabaya: geo(112.74, -7.26), Ruteng: geo(120.46525, -8.60865), Ranupani: geo(112.946, -8.013),
} as const;
const box = (l0: number, l1: number, b0: number, b1: number) => { const [x0, z1] = geo(l0, b0); const [x1, z0] = geo(l1, b1); return [x0, z0, x1 - x0, z1 - z0] as const; };
const DET = box(112.32, 113.62, -8.52, -7.22);
const WID = box(110.0, 122.8, -11.4, -5.6);
const MID = box(111.35, 114.65, -8.95, -6.70);

export type MapView = { x: number; z: number; dist: number; tilt: number; rot: number; fov?: number; shift?: [number, number] };
export type MapState = { view: MapView; t: number; lights?: number; relief?: number; exposure?: number; /** glow of each city's dome 0..1 */ hot?: number[]; /** progress of the light arcs from each city */ arc?: number[]; arcOut?: number;
  /** zone rings: radius km, opacity */ rings?: [number, number][]; ringFill?: number; /** 0..1 how far the outer lamps have been shielded */ shield?: number; /** height of the relief, 1 = as built */ ex?: number; /** small lamps on the ground: x, z, radius of their light in km, strength */ pools?: [number, number, number, number][]; det?: number; parallel?: number; black?: number };

const CIT = ['Malang', 'Batu', 'Pasuruan', 'Probolinggo', 'Lumajang'] as const;
export const mapCamera = (v: MapView, aspect: number) => {
  const c = new THREE.PerspectiveCamera(v.fov ?? 34, aspect, v.dist * 0.02, v.dist * 40);
  const t = v.tilt * RAD;
  const r = v.rot * RAD;
  c.position.set(v.x - Math.sin(r) * Math.sin(t) * v.dist, Math.cos(t) * v.dist, v.z + Math.cos(r) * Math.sin(t) * v.dist);
  c.up.set(Math.sin(r), 0.0001, -Math.cos(r));
  c.lookAt(v.x, 0, v.z);
  if (v.shift) { c.updateProjectionMatrix(); c.projectionMatrix.elements[8] -= v.shift[0]; c.projectionMatrix.elements[9] -= v.shift[1]; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); } else c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return c;
};
/** Ground point (km) to frame px; h = height in km (already exaggerated). */
export const mapPoint = (v: MapView, p: readonly [number, number], h = 0, w = 1920, ht = 1080) => {
  const q = new THREE.Vector3(p[0], h, p[1]).project(mapCamera(v, w / ht));
  return { x: (q.x * 0.5 + 0.5) * w, y: (0.5 - q.y * 0.5) * ht, z: q.z };
};
export const EXAG = 1.9;

type W = { scene: THREE.Scene; hdr: Hdr; out: THREE.Mesh; u: Record<string, THREE.IUniform>; wide: THREE.Mesh; det: THREE.Mesh; fx: THREE.Scene };
const heights = async (p: string, kind: 'rg') => {
  void kind;
  const t = await tex(p, { mip: false });
  const im = t.image as HTMLImageElement;
  const c = document.createElement('canvas');
  c.width = im.width; c.height = im.height;
  const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }) as CanvasRenderingContext2D;
  g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, im.width, im.height).data;
  const f = new Float32Array(im.width * im.height);
  for (let i = 0; i < f.length; i++) f[i] = (((d[i * 4] * 256 + d[i * 4 + 1]) / 65535) * 4000 - 20) / 1000;
  const h = new THREE.DataTexture(f, im.width, im.height, THREE.RedFormat, THREE.FloatType);
  h.minFilter = h.magFilter = THREE.LinearFilter;
  h.needsUpdate = true;
  t.dispose();
  return h;
};
const VERT = `out vec2 vT; out vec3 vP; uniform sampler2D uH; uniform vec4 uBox; uniform float uEx; void main(){ vT=position.xy; float h=max(texture(uH,vec2(vT.x,vT.y)).r,0.); vP=vec3(uBox.x+vT.x*uBox.z,h*uEx,uBox.y+vT.y*uBox.w); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const HEAD = `precision highp float; precision highp int; uniform vec3 uEye; uniform float uEx,uLights,uRelief,uT,uFill,uShield,uPar,uFar; uniform vec2 uRing[3]; uniform vec4 uPool[10]; ${NOISE}
float shut(float d){ return mix(1.,.26,uShield*smoothstep(3.,12.,d)*(1.-smoothstep(50.,66.,d))); }
vec3 pools(vec3 p){ vec3 s=vec3(0.); for(int i=0;i<10;i++){ vec4 q=uPool[i]; if(q.w<.002) continue; float d=length(p.xz-q.xy)/q.z; s+=q.w*(vec3(1.,.56,.20)*exp(-d*d*2.6)*.42+vec3(1.,.80,.50)*exp(-pow(d*q.z/.06,2.))*3.4); } return s; }
vec3 lampCol(float c){ return mix(vec3(1.,.36,.07),vec3(1.,.66,.32),smoothstep(.3,1.,c)); }
vec3 ground(vec3 n,float land,float h){ vec3 L=normalize(vec3(-.55,.62,-.56)); float l=max(dot(n,L),0.); float rim=pow(clamp(1.-n.y,0.,1.),.9);
  vec3 lo=vec3(.0065,.0165,.0205), hi=vec3(.020,.041,.047); vec3 c=mix(lo,hi,smoothstep(0.,2.6,h))*(.25+1.9*l*l+.2*rim); vec3 sea=vec3(.0024,.0072,.0112); return mix(sea,c*uRelief,land); }
vec3 zones(vec3 c,vec3 p,float px){ float d=length(p.xz); for(int i=0;i<3;i++){ float r=uRing[i].x; float a=uRing[i].y; if(a<.001) continue; float w=px*1.25; float line=1.-smoothstep(w*.5,w*1.5,abs(d-r)); float in_=1.-smoothstep(r*.98,r,d); float soft=exp(-max(r-d,0.)/(r*.10))*in_; vec3 k=i==0?vec3(.20,.60,.80):i==1?vec3(.34,.62,.20):vec3(.95,.46,.10); c+=k*a*(line*1.1+soft*.085+in_*uFill*.012); } return c; }
vec3 fogc(vec3 c,float dist){ float f=1.-exp(-pow(dist/uFar,2.2)); return mix(c,vec3(.0052,.0145,.0200),f); }
`;
export const loadMap = async (): Promise<W> => {
  const [dh, dn, dl, dg, dw, wh, wn, wl, mn, ml] = await Promise.all([heights('geo/height.png', 'rg'), tex('geo/normal.png', { aniso: 16 }), tex('geo/lights.png', { aniso: 16 }), tex('geo/glow.png'), tex('geo/water.png'), heights('geo/w-height.png', 'rg'), tex('geo/w-normal.png', { aniso: 16 }), tex('geo/w-lights.png', { aniso: 16 }), tex('geo/m-normal.png', { aniso: 16 }), tex('geo/m-lights.png', { aniso: 16 })]);
  const u: Record<string, THREE.IUniform> = { uEye: { value: new THREE.Vector3() }, uLights: { value: 1 }, uRelief: { value: 1 }, uT: { value: 0 }, uFill: { value: 0 }, uShield: { value: 0 }, uPar: { value: 0 }, uFar: { value: 900 }, uRing: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, uPool: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uEx: { value: EXAG }, uDet: { value: 1 },
    uDB: { value: new THREE.Vector4(...DET) }, uWB: { value: new THREE.Vector4(...WID) }, uMB: { value: new THREE.Vector4(...MID) }, mN: { value: mn }, mL: { value: ml }, wN: { value: wn }, wL: { value: wl }, dN: { value: dn }, dL: { value: dl }, dG: { value: dg }, dW: { value: dw } };
  const grid = (nx: number, ny: number) => { const p = new Float32Array((nx + 1) * (ny + 1) * 3); const id = new Uint32Array(nx * ny * 6); let q = 0; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { p[q++] = x / nx; p[q++] = y / ny; p[q++] = 0; } q = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; id.set([a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2], q); q += 6; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(id, 1)); return g; };
  const WIDEFN = `uniform sampler2D wN,wL,mN,mL; uniform vec4 uWB,uDB,uMB;
    vec3 wideCol(vec3 p,float px,out vec3 li){ vec2 w=(p.xz-uWB.xy)/uWB.zw; vec2 t=vec2(w.x,1.-w.y); vec4 n4=texture(wN,t); vec3 n=normalize(vec3(n4.r*2.-1.,n4.b*2.-1.,n4.g*2.-1.)); vec4 l=texture(wL,t); float tw=.86+.28*vn(p.xz*2.2+uT*.25);
      float gr=mix(1.,.35+1.1*smoothstep(.25,.8,vn(p.xz*1.6))*(.6+.8*vn(p.xz*5.)),smoothstep(700.,260.,uFar*.29)); float near=smoothstep(900.,240.,uFar*.29); li=shut(length(p.xz))*lampCol(l.r*mix(1.,.7,near))*pow(l.r,mix(1.05,1.7,near))*tw*gr*mix(.8,.42,near)+vec3(1.,.42,.12)*l.b*.07;
      // around the detail map: real roads and finer relief, fading into the wide picture
      vec2 q=(p.xz-uMB.xy)/uMB.zw; vec2 e=min(q,1.-q); float mk=smoothstep(.0,.07,min(e.x,e.y))*near; if(mk>.001){ vec2 mt=vec2(q.x,1.-q.y); vec3 m=texture(mN,mt).rgb*2.-1.; n=normalize(mix(n,normalize(vec3(m.x*1.9,m.z,m.y*1.9)),mk)); float k=texture(mL,mt).r; li=mix(li,(lampCol(k)*pow(k,1.35)*tw*1.7+vec3(1.,.42,.12)*l.b*.07)*shut(length(p.xz)),mk); }
      vec3 c=ground(n,n4.a,p.y/uEx); float coast=smoothstep(.12,.5,n4.a)*(1.-smoothstep(.5,.92,n4.a)); c+=vec3(.012,.036,.044)*coast*.9; return c; }`;
  const wide = new THREE.Mesh(grid(1100, 504), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, uH: { value: wh }, uBox: u.uWB }, vertexShader: VERT, side: THREE.DoubleSide,
    fragmentShader: `${HEAD}${WIDEFN} in vec2 vT; in vec3 vP; out vec4 o; uniform float uDet;
      void main(){ vec2 d=(vP.xz-uDB.xy)/uDB.zw; if(uDet>.5&&d.x>.012&&d.x<.988&&d.y>.012&&d.y<.988) discard; float dist=length(vP-uEye); float px=length(fwidth(vP.xz)); vec3 li; vec3 c=wideCol(vP,px,li); c+=li*uLights;
        c+=vec3(.20,.60,.80)*uPar*(1.-smoothstep(px*.5,px*1.5,abs(vP.z-0.)))*0.; c=zones(c,vP,px); vec2 e=min(vT,1.-vT); c=mix(vec3(.0024,.0072,.0112),c,smoothstep(0.,.05,min(e.x,e.y))); o=vec4(fogc(c,dist),1.); }` }));
  const det = new THREE.Mesh(grid(1300, 1300), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, uH: { value: dh }, uBox: u.uDB }, vertexShader: VERT, side: THREE.DoubleSide,
    fragmentShader: `${HEAD}${WIDEFN} in vec2 vT; in vec3 vP; out vec4 o; uniform sampler2D dN,dL,dG,dW;
      void main(){ float dist=length(vP-uEye); vec2 fw=fwidth(vP.xz); float px=length(fw)*.7; vec2 t=vec2(vT.x,1.-vT.y); vec3 n4=texture(dN,t).rgb*2.-1.; vec3 n=normalize(vec3(n4.x*1.9,n4.z,n4.y*1.9)); float wat=texture(dW,t).r; float h=vP.y/uEx; float land=smoothstep(.0005,.004,h);
        float fin=smoothstep(46.,16.,dist); if(fin>.01){ vec2 q=vP.xz*13.; vec2 g=vec2(vn(q+vec2(.6,0.))-vn(q-vec2(.6,0.)),vn(q+vec2(0.,.6))-vn(q-vec2(0.,.6)))*.9; q=vP.xz*31.+7.; g+=vec2(vn(q+vec2(.6,0.))-vn(q-vec2(.6,0.)),vn(q+vec2(0.,.6))-vn(q-vec2(0.,.6)))*.6; n=normalize(n+vec3(g.x,0.,g.y)*fin*(.30+.9*clamp(1.-n.y,0.,1.))*(1.-wat)); }
        vec3 c=ground(n,land,h); c=mix(c,vec3(.0030,.0100,.0150),wat*.85*land);
        float k=texture(dL,t).r; float fine=pow(k,1.35); float tw=.82+.36*vn(vP.xz*3.+uT*.3); float g=texture(dG,t).r; float dl=length(vP.xz); float sh=shut(dl);
        vec3 li=(lampCol(k)*fine*tw*1.7+vec3(1.,.42,.12)*(pow(g,1.25)*.075*mix(1.,.12,uShield)))*sh;
        c+=n.y<.999?vec3(1.,.42,.12)*g*.018*clamp(1.-n.y,0.,1.)*4.*mix(1.,.2,uShield):vec3(0.);
        vec2 e2=min(vT,1.-vT); float b=smoothstep(.012,.10,min(e2.x,e2.y)); vec3 wl; vec3 wc=wideCol(vP,px,wl); c=mix(wc,c,b); li=mix(wl,li,b);
        c+=li*uLights+pools(vP); c=zones(c,vP,px); o=vec4(fogc(c,dist),1.); }` }));
  wide.frustumCulled = det.frustumCulled = false;
  // open sea to the horizon, in the same colour and haze, so the relief has no visible border
  const sg = new THREE.PlaneGeometry(1, 1);
  const sea = new THREE.Mesh(sg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `out vec3 vP; void main(){ vP=vec3(position.x*60000.,0.,position.y*60000.); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `${HEAD} in vec3 vP; out vec4 o; void main(){ o=vec4(fogc(vec3(.0024,.0072,.0112),length(vP-uEye)),1.); }` }));
  sea.frustumCulled = false;
  sea.renderOrder = -10;
  const scene = new THREE.Scene();
  scene.add(sea, det, wide);
  // light domes and arcs
  const fx = new THREE.Scene();
  CIT.forEach((n, i) => {
    const [x, z] = PLACES[n];
    const R = [19, 11, 13, 14, 13][i];
    const g = new THREE.PlaneGeometry(2, 2, 1, 1);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      uniforms: { uC: { value: new THREE.Vector3(x, 0.3, z) }, uR: { value: R }, uK: { value: 0 }, uEye: u.uEye },
      vertexShader: `out vec2 v; uniform vec3 uC; uniform float uR; void main(){ v=position.xy; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); up=normalize(mix(up,vec3(0.,1.,0.),.35)); vec3 p=uC+r*position.x*uR+up*position.y*uR; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `precision highp float; in vec2 v; out vec4 o; uniform float uK; void main(){ float r=length(vec2(v.x,v.y*(v.y>0.?1.25:2.1))); float a=(exp(-r*r*9.)*.8+exp(-r*2.8)*.34)*(1.-smoothstep(.45,1.,r)); o=vec4(vec3(1.,.47,.15)*a*uK*.17,0.); }` }));
    m.frustumCulled = false;
    m.userData = { dome: i };
    fx.add(m);
    const S = 90;
    const p = new Float32Array((S + 1) * 2 * 3);
    const id: number[] = [];
    for (let j = 0; j <= S; j++) { p.set([j / S, -1, 0, j / S, 1, 0], j * 6); if (j < S) { const b = j * 2; id.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } }
    const ag = new THREE.BufferGeometry();
    ag.setAttribute('position', new THREE.BufferAttribute(p, 3));
    ag.setIndex(id);
    const a = new THREE.Mesh(ag, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      uniforms: { uC: { value: new THREE.Vector3(x, 0.6, z) }, uK: { value: 0 }, uB: { value: 0 }, uT: u.uT, uPx: { value: new THREE.Vector2() } },
      vertexShader: `out vec2 v; uniform vec3 uC; uniform vec2 uPx; vec3 q(float t){ vec3 b=vec3(0.,4.7,0.); vec3 p=mix(uC,b,t); p.y+=sin(t*3.14159)*length(uC.xz)*.20; return p; }
        void main(){ v=position.xy; vec4 a=projectionMatrix*viewMatrix*vec4(q(position.x),1.); vec4 c=projectionMatrix*viewMatrix*vec4(q(position.x+.01),1.); vec2 d=normalize((c.xy/c.w-a.xy/a.w)*uPx); a.xy+=vec2(-d.y,d.x)*position.y*4.5/uPx*2.*a.w*(uPx.y/1080.); gl_Position=a; }`,
      fragmentShader: `precision highp float; in vec2 v; out vec4 o; uniform float uK,uB,uT; void main(){ float t=v.x; float w=abs(v.y); float on=step(uB,t)*(1.-step(uK,t)); float core=exp(-w*w*26.); float halo=exp(-w*w*4.)*.16; float head=exp(-pow((uK-t)*22.,2.))*step(t,uK); float flow=.55+.45*pow(.5+.5*sin((t*5.-uT*1.1)*6.2831),3.); vec3 c=mix(vec3(1.,.42,.12),vec3(1.,.72,.42),t); o=vec4(c*(core+halo)*on*(flow*.62+head*2.2)*smoothstep(0.,.05,t),0.); }` }));
    a.frustumCulled = false;
    a.userData = { arc: i };
    fx.add(a);
  });
  const out = pass(
    `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t,b; uniform float uExp,uSd,uBlack; ${NOISE}
     vec3 tm(vec3 x){ x=max(x,0.); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
     void main(){ vec3 c=texture(t,vUv).rgb+texture(b,vUv).rgb*.42; c=tm(c*uExp); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,c*vec3(.9,1.,1.05)+vec3(.004,.010,.015),pow(1.-l,3.)*.8);
       c+=(h21(gl_FragCoord.xy+fract(uSd)*917.)+h21(gl_FragCoord.yx+fract(uSd)*331.)-1.)*(1.35/255.); o=vec4(c*(1.-uBlack),1.); }`,
    { t: { value: null }, b: { value: null }, uExp: { value: 1 }, uSd: { value: 0 }, uBlack: { value: 0 } });
  return { scene, hdr: new Hdr(), out, u, wide, det, fx };
};

export const drawMap = (w: W, s: MapState, r: THREE.WebGLRenderer, pw: number, ph: number) => {
  const { u, hdr } = w;
  hdr.size(pw, ph);
  const cam = mapCamera(s.view, pw / ph);
  u.uEye.value.copy(cam.position);
  u.uLights.value = s.lights ?? 1;
  u.uRelief.value = s.relief ?? 1;
  u.uT.value = s.t;
  u.uFill.value = s.ringFill ?? 1;
  u.uShield.value = s.shield ?? 0;
  u.uEx.value = EXAG * (s.ex ?? 1);
  u.uFar.value = Math.max(300, s.view.dist * 3.4);
  u.uPool.value.forEach((q: THREE.Vector4, i: number) => q.set(...(s.pools?.[i] ?? [0, 0, 1, 0])));
  [0, 1, 2].forEach((i) => u.uRing.value[i].set(...(s.rings?.[i] ?? [1, 0])));
  w.fx.children.forEach((c) => {
    const m = (c as THREE.Mesh).material as THREE.ShaderMaterial;
    if ('dome' in c.userData) { m.uniforms.uK.value = s.hot?.[c.userData.dome] ?? 0; c.visible = m.uniforms.uK.value > 0.001; }
    if ('arc' in c.userData) { m.uniforms.uK.value = s.arc?.[c.userData.arc] ?? 0; m.uniforms.uB.value = s.arcOut ?? 0; m.uniforms.uPx.value.set(pw, ph); c.visible = m.uniforms.uK.value > 0.001; }
  });
  r.setRenderTarget(hdr.main);
  r.setClearColor(new THREE.Color(0.0034, 0.0098, 0.0144), 1);
  r.clear();
  r.render(w.scene, cam);
  r.render(w.fx, cam);
  const bl = hdr.bloom(r, 0.05);
  const o = (w.out.material as THREE.ShaderMaterial).uniforms;
  o.t.value = hdr.main.texture;
  o.b.value = bl;
  o.uExp.value = s.exposure ?? 2.2;
  o.uSd.value = s.t;
  o.uBlack.value = s.black ?? 0;
  r.setClearColor(0x000000, 0);
  runPass(r, w.out, null);
  void dummyCam;
};
