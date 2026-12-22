// Ranu Kumbolo, built from the real elevation of the lake basin. The camera stands on the west shore and looks east,
// where the valley opens (azimuth ~76 deg) and where the galactic centre and the sun rise.
import * as THREE from 'three';
import { bin, dummyCam, Hdr, pass, runPass, tex } from './engine';
import { BOARDS, type BoardSpec, loadFonts } from './boards';
import { aim, NOISE, PROJ, sharedUniforms, SKY, skyKit, type SkyState, STAR_FRAG, STAR_VERT, type SU, UNPROJ, type View } from './sky';

export type LakeState = { sky: SkyState; view: View; mist?: number; wind?: number; /** all-sky disc: 0 = full frame, 1 = round image */ disc?: number; reveal?: number; black?: number; /** exposure of the land only */ land?: number; warm?: number; boards?: BoardSpec[]; /** light in the tents 0..1: one value, or the big and the small one apart */ lamp?: number | [number, number]; /** the hikers' red torch 0..1 */ red?: number };

const HSCALE = 1.42; // height exaggeration of the relief
const LAMPS = `uniform vec4 uLamp[2]; uniform vec4 uRed;
vec3 lampAt(vec3 wp,vec3 n){ vec3 s=vec3(0.); for(int i=0;i<2;i++){ vec3 q=uLamp[i].xyz-wp; float d2=dot(q,q); s+=uLamp[i].w*mix(vec3(1.,.50,.17),vec3(1.,.74,.36),float(i))*(.30+.70*max(dot(n,q/sqrt(d2+.01)),0.))/(1.+d2*.55); } vec3 q=uRed.xyz-wp; float d2=dot(q,q); s+=uRed.w*vec3(1.,.055,.025)*(.35+.65*max(dot(n,q/sqrt(d2+.01)),0.))/(1.+d2*1.5); return s; }`;
const LIGHT = `${LAMPS}
vec3 lit(vec3 alb,vec3 n,vec3 wp,float dist){
  vec3 up=skyBase(vec3(.12,.93,-.2)); vec3 ho=skyBase(normalize(vec3(.96,.14,-.25)));
  vec3 L=up*mix(vec3(.8,1.25,1.4),vec3(1.),smoothstep(-14.,-2.,uSun))*(.55+.45*n.y)+mix(vec3(dot(ho,vec3(.33))),ho,mix(.45,1.,smoothstep(-14.,-2.,uSun)))*mix(vec3(.75,1.,1.05),vec3(1.),smoothstep(-14.,-2.,uSun))*(.35+.65*clamp(dot(n,normalize(vec3(.9,.35,-.25))),0.,1.));
  float dayk=smoothstep(-5.,7.,uSun); vec3 sd=normalize(vec3(.94,max(.06,sin(uSun*.01745)+.05),-.27)); L+=dayk*vec3(2.6,1.55,.75)*max(dot(n,sd),0.);
  vec3 c=alb*L*uLand+alb*lampAt(wp,n)*uLand; 
  vec3 vd=normalize(wp-uCam); vec3 hz=skyBase(normalize(vec3(vd.x,.045,vd.z))); float f=1.-exp(-dist/mix(11000.,9000.,smoothstep(-14.,0.,uSun)));
  return mix(c,hz*.86,f); }
`;
/** the camp on the west shore: x east, z south, metres from the water's edge; h = height of the picture */
type Camp = { pic: string; x: number; z: number; h: number; ar: number; tent?: boolean; tint?: [number, number, number]; flip?: boolean; sink?: number };
const CAMP: Camp[] = [
  { pic: 'tentA', x: -9.6, z: -5.0, h: 1.36, ar: 1.65, tent: true, sink: 0.12 },
  { pic: 'tentB', x: -4.2, z: -6.1, h: 1.22, ar: 2.2236, tent: true, tint: [1.2, 0.86, 0.72], sink: 0.05 },
  { pic: 'duduk', x: -10.5, z: -0.65, h: 1.2, ar: 1.05, sink: 0.06 },
  { pic: 'foto', x: -8.2, z: 3.1, h: 1.72, ar: 0.6, sink: 0.05 },
];
/** where the camera stands behind the camp */
/** where the red torch lies in the grass (x, z) */
export const TORCH: [number, number] = [-11.0, 0.42];
export const CAMP_CAM: [number, number, number] = [-17, 3.3, 0];
type W = { u: SU & Record<string, THREE.IUniform>; land: THREE.Scene; water: THREE.Scene; mist: THREE.Scene; sky: THREE.Scene; hdr: Hdr; out: THREE.Mesh; grass: THREE.Mesh; camp: THREE.Group; lampAt: THREE.Vector3[]; torchY: number; tents: Record<string, THREE.IUniform>[]; boards: Slot[]; boardScene: THREE.Scene };
type Slot = { c: HTMLCanvasElement; t: THREE.CanvasTexture; m: THREE.Mesh; key: string };

export const loadLake = async (): Promise<W> => {
  const [k, ter, tr, tt, gt, ct] = await Promise.all([skyKit(), bin('lake/terrain.bin'), bin('lake/trees.bin'), tex('lake/trees.png'), tex('lake/grass.png'), Promise.all(CAMP.map((c) => tex(`lake/camp-${c.pic}.png`))), loadFonts()]);
  const u = { ...sharedUniforms(k), uLand: { value: 1 }, uTree: { value: tt }, uGrass: { value: gt }, uRefl: { value: null }, uRes: { value: new THREE.Vector2() }, uMist: { value: 0.5 }, uWind: { value: 1 }, uWarm: { value: 0 }, uLamp: { value: [new THREE.Vector4(0, -50, 0, 0), new THREE.Vector4(0, -50, 0, 0)] }, uLampOn: { value: 0 }, uRed: { value: new THREE.Vector4(0, -50, 0, 0) } } as SU & Record<string, THREE.IUniform>;
  const mat = (vertexShader: string, fragmentShader: string, o: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: u, side: THREE.DoubleSide, ...o });
  const NR = 380;
  const NA = 1441;
  const pos = new Float32Array(NR * NA * 3);
  const nor = new Float32Array(NR * NA * 3);
  for (let i = 0; i < NR * NA; i++) {
    const y = ter[i * 6 + 1];
    pos.set([ter[i * 6], y > 0 ? y * HSCALE : y, ter[i * 6 + 2]], i * 3);
    nor.set([ter[i * 6 + 3], ter[i * 6 + 4], ter[i * 6 + 5]], i * 3);
  }
  const idx = new Uint32Array((NR - 1) * (NA - 1) * 6);
  let q = 0;
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA - 1; j++) { const a = i * NA + j; const b = a + NA; idx.set([a, b, a + 1, a + 1, b, b + 1], q); q += 6; }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  tg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  tg.setIndex(new THREE.BufferAttribute(idx, 1));
  const H = `precision highp float; precision highp int;`;
  const terrain = new THREE.Mesh(tg, mat(
    `out vec3 vP; out vec3 vN; ${PROJ} void main(){ vP=position; vN=normal; gl_Position=proj(position); }`,
    `${H} in vec3 vP; in vec3 vN; out vec4 o; uniform vec3 uCam; uniform float uLand,uMir; ${NOISE}${SKY}${LIGHT}
     void main(){ if(uMir>.5&&vP.y<.02) discard; float d=length(vP-uCam); vec3 n=normalize(vN); float k=exp(-d/420.);
       float b=fbm(vP.xz*.045)*.6+fbm(vP.xz*.21)*.4; float f=mix(.5,vn(vP.xz*3.1)*.5+vn(vP.xz*9.)*.5,k); n=normalize(n+vec3(vn(vP.xz*.35)-.5,0.,vn(vP.xz*.35+7.)-.5)*.55);
       vec3 grass=mix(vec3(.115,.125,.045),vec3(.20,.185,.075),smoothstep(.35,.7,b)); vec3 wood=vec3(.040,.066,.034); vec3 alb=mix(grass,wood,smoothstep(.40,.62,fbm(vP.xz*.012+3.)+clamp((1.-n.y)*1.1,0.,.4)));
       alb*=.62+.75*f; float shore=1.-smoothstep(.02,.55,vP.y); alb=mix(alb,vec3(.055,.05,.036),shore*.7);
       o=vec4(lit(alb,n,vP,d),1.); }`));
  // trees: camera-facing cards, one instanced quad
  const n = tr.length / 6;
  const ig = new THREE.InstancedBufferGeometry();
  ig.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3));
  ig.setIndex([0, 1, 2, 2, 1, 3]);
  const ib = new THREE.InstancedInterleavedBuffer(tr, 6, 1);
  ig.setAttribute('aP', new THREE.InterleavedBufferAttribute(ib, 4, 0));
  ig.setAttribute('aK', new THREE.InterleavedBufferAttribute(ib, 2, 4));
  ig.instanceCount = n;
  const trees = new THREE.Mesh(ig, mat(
    `in vec4 aP; in vec2 aK; out vec2 vT; out vec3 vP; out float vR; out float vD; uniform float uT,uWind; ${PROJ}
     void main(){ vec3 b=vec3(aP.x,aP.y*${HSCALE.toFixed(2)}-.4,aP.z); vec3 d=b-uCam; vec2 r=normalize(vec2(-d.z,d.x)); float w=aP.w*.62; float fl=fract(aK.y*7.3)>.5?-1.:1.;
       float sway=sin(uT*(.7+aK.y*.5)+aK.y*30.+b.x*.02)*.012*uWind*position.y*position.y*aP.w; vec3 p=b+vec3(r.x,0.,r.y)*(position.x*w*fl+sway)+vec3(0.,position.y*aP.w*1.25,0.);
       vT=vec2((aK.x+position.x+.5)/8.,position.y); vP=p; vR=aK.y; vD=length(d); gl_Position=proj(p); }`,
    `${H} in vec2 vT; in vec3 vP; in float vR; in float vD; out vec4 o; uniform sampler2D uTree; uniform vec3 uCam; uniform float uLand,uMir; ${NOISE}${SKY}${LIGHT}
     void main(){ vec4 t=texture(uTree,vT,-.6); float a=t.a; float e=fwidth(a); a=clamp((a-.38)/max(e,.0001)+.5,0.,1.); if(a<.02||(uMir>.5&&vP.y<.02)) discard;
       float s=t.r/max(t.a,.05); s=clamp(s,0.,1.); vec3 alb=mix(vec3(.030,.052,.026),vec3(.088,.108,.052),s*s)*(.7+.6*vR)*mix(.62,1.12,vT.y); vec3 nn=normalize(vec3(.35*(vT.x*8.-floor(vT.x*8.)-.5),.45+.5*s,-.2));
       o=vec4(lit(alb,nn,vP,vD),a); }`, { alphaToCoverage: true }));
  trees.frustumCulled = false;
  terrain.frustumCulled = false;
  const starM = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: true, depthWrite: false, transparent: true });
  const stars = new THREE.Points(k.stars, starM);
  stars.frustumCulled = false;
  stars.renderOrder = 1;
  const skyQ = pass(`${H} in vec2 vUv; out vec4 o; ${UNPROJ}${SKY} void main(){ float th; vec3 d=rayDir(vUv*2.-1.,th); if(d.y<0.){ float k=exp(d.y*7.); d.y=.004; o=vec4(skyBase(normalize(d))*k*.8,1.); return; } o=vec4(skyCol(normalize(d)),1.); }`, u);
  skyQ.renderOrder = -10;
  const sky = new THREE.Scene();
  sky.add(skyQ);
  const land = new THREE.Scene();
  land.add(terrain, trees, stars);
  // water: polar grid at y = 0
  const wr = 220;
  const wa = 720;
  const wp = new Float32Array(wr * (wa + 1) * 3);
  for (let i = 0; i < wr; i++) { const rr = i === 0 ? 0.3 : 1.2 * Math.pow(1500 / 1.2, (i - 1) / (wr - 2)); for (let j = 0; j <= wa; j++) { const a = (j / wa) * Math.PI * 2; wp.set([Math.sin(a) * rr, 0, -Math.cos(a) * rr], (i * (wa + 1) + j) * 3); } }
  const wi: number[] = [];
  for (let i = 0; i < wr - 1; i++) for (let j = 0; j < wa; j++) { const a = i * (wa + 1) + j; const b = a + wa + 1; wi.push(a, b, a + 1, a + 1, b, b + 1); }
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
  wg.setIndex(wi);
  const waterM = new THREE.Mesh(wg, mat(
    `out vec3 vP; ${PROJ} void main(){ vP=position; gl_Position=proj(position); }`,
    `${H} in vec3 vP; out vec4 o; uniform vec3 uCam; uniform float uLand,uMir,uT,uWind; uniform sampler2D uRefl; uniform vec2 uRes; ${NOISE}${SKY}
     vec2 wave(vec2 p,float t){ vec2 g=vec2(0.); float a=1.; for(int i=0;i<4;i++){ vec2 q=p+vec2(t*.35,t*.22)*(1.+float(i)*.3); float e=.35; g+=a*vec2(vn(q+vec2(e,0.))-vn(q-vec2(e,0.)),vn(q+vec2(0.,e))-vn(q-vec2(0.,e))); p=mat2(1.5,1.1,-1.1,1.5)*p+3.7; a*=.62; } return g; }
     void main(){ vec3 v=vP-uCam; float d=length(v); vec3 vd=v/d; float cosv=clamp(-vd.y,0.,1.);
       float gust=.35+.65*smoothstep(.35,.75,fbm(vP.xz*.012+vec2(uT*.02,0.))); float calm=uWind*gust;
       vec2 g=wave(vP.xz*vec2(.55,1.25),uT)*.030*calm+wave(vP.xz*vec2(2.6,4.)+9.,uT*1.6)*.010*calm*exp(-d/60.);
       vec2 uv=gl_FragCoord.xy/uRes; float k=1./(1.+d*.012);
       vec2 off=vec2(g.x*.55,g.y*2.4)*(.35+k); float fr=smoothstep(25.,170.,d); off.y=mix(off.y,-abs(off.y)-.002,fr); vec3 r=vec3(0.); float ws=0.; float bl=(.0016+.010*calm*(1.-exp(-d/160.)));
       for(int i=-3;i<=3;i++){ float fi=float(i); float w=exp(-fi*fi*.18); vec2 s=uv+off+vec2(0.,(fi-3.*fr)*bl); r+=texture(uRefl,clamp(s,.001,.999)).rgb*w; ws+=w; } r/=ws;
       float F=.04+.96*pow(1.-cosv,4.2); vec3 deep=skyBase(vec3(.1,.95,-.2))*vec3(.18,.34,.36)*.55;
       vec3 c=mix(deep,r*vec3(.90,.97,.98),F); o=vec4(c,1.); }`));
  waterM.frustumCulled = false;
  const water = new THREE.Scene();
  water.add(waterM);
  // foreground grass on the shore
  const gN = 5200;
  const ga = new Float32Array(gN * 6);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const at = (x: number, z: number) => { const R = Math.hypot(x, z); const A = (Math.atan2(x, -z) + Math.PI * 2) % (Math.PI * 2); const i = R < 1.5 ? 1 : Math.min(NR - 1, 1 + Math.round((Math.log(R / 1.5) / Math.log(6400 / 1.5)) * (NR - 2))); return pos[(i * NA + Math.round((A / (Math.PI * 2)) * 1440)) * 3 + 1]; };
  let gi = 0;
  for (let tries = 0; gi < gN && tries < 90000; tries++) {
    const A = (-0.35 + rnd() * 3.3);
    const R = 1.8 + Math.pow(rnd(), 1.3) * 34;
    const x = Math.sin(A) * R;
    const z = -Math.cos(A) * R;
    const y = at(x, z);
    if (y < 0.05) continue;
    ga.set([x, y - 0.03, z, 0.28 + 0.5 * Math.pow(rnd(), 1.6), Math.floor(rnd() * 4), rnd()], gi++ * 6);
  }
  const gg = new THREE.InstancedBufferGeometry();
  gg.setAttribute('position', ig.getAttribute('position'));
  gg.setIndex([0, 1, 2, 2, 1, 3]);
  const gb = new THREE.InstancedInterleavedBuffer(ga.slice(0, gi * 6), 6, 1);
  gg.setAttribute('aP', new THREE.InterleavedBufferAttribute(gb, 4, 0));
  gg.setAttribute('aK', new THREE.InterleavedBufferAttribute(gb, 2, 4));
  gg.instanceCount = gi;
  const grass = new THREE.Mesh(gg, mat(
    `in vec4 aP; in vec2 aK; out vec2 vT; out vec3 vP; out float vR; uniform float uT,uWind; ${PROJ}
     void main(){ vec3 b=aP.xyz; vec3 d=b-uCam; vec2 r=normalize(vec2(-d.z,d.x)); float w=aP.w*1.05; float sway=(sin(uT*1.1+b.x*.7+b.z*.4)+.4*sin(uT*2.7+aK.y*20.))*.035*uWind*position.y*position.y*aP.w*2.;
       vec3 p=b+vec3(r.x,0.,r.y)*(position.x*w*(aK.y>.5?1.:-1.)+sway)+vec3(0.,position.y*aP.w,0.); vT=vec2((aK.x+position.x+.5)/4.,position.y); vP=p; vR=aK.y; gl_Position=proj(p); }`,
    `${H} in vec2 vT; in vec3 vP; in float vR; out vec4 o; uniform sampler2D uGrass; uniform vec3 uCam; uniform float uLand,uMir; ${NOISE}${SKY}${LIGHT}
     void main(){ vec4 t=texture(uGrass,vT,-.5); float a=t.a; a=clamp((a-.35)/max(fwidth(a),.0001)+.5,0.,1.); if(a<.02) discard; float s=clamp(t.r/max(t.a,.05),0.,1.);
       vec3 alb=mix(vec3(.05,.055,.02),vec3(.27,.235,.10),s)*(.6+.7*vR)*mix(.35,1.15,vT.y); o=vec4(lit(alb,vec3(0.,.8,-.2),vP,2.),a); }`, { alphaToCoverage: true }));
  grass.frustumCulled = false;
  land.add(grass);
  // grass around the camp
  const cN = 9500;
  const ca = new Float32Array(cN * 6);
  let ci = 0;
  for (let tries = 0; ci < cN - 700 && tries < 90000; tries++) {
    const x = -19 + rnd() * 20;
    const z = -15 + rnd() * 27;
    if (x < -13.5 && Math.abs(z) < 1.5) continue; // the camera's own place
    const y = at(x, z);
    if (y < 0.12) continue;
    const near = CAMP.some((c) => Math.abs(z - c.z) < c.h * c.ar * 0.42 && x > c.x - 0.25 && x < c.x + 1.6);
    if (near) continue;
    const base = CAMP.some((c) => Math.abs(z - c.z) < c.h * c.ar * 0.6 && x > c.x - 1.4 && x <= c.x - 0.25);
    const path = Math.exp(-Math.pow((z + 0.65 - Math.sin(x * 0.5) * 0.4) / 1.1, 2)) * (x > -14 && x < -5 ? 1 : 0);
    if (rnd() < path * 0.25) continue;
    ca.set([x, y - 0.03, z, (base ? 0.13 + 0.12 * rnd() : 0.16 + 0.34 * Math.pow(rnd(), 1.8)) * (1 - 0.5 * path), Math.floor(rnd() * 4), rnd()], ci++ * 6);
  }
  // tufts right in front of every tent and person, so nothing is cut off by the ground
  CAMP.forEach((c) => { for (let i = 0; i < 150 && ci < cN; i++) { const x = c.x - 0.08 - 0.62 * rnd(); const z = c.z + (rnd() - 0.5) * c.h * c.ar * 1.12; ca.set([x, at(x, z) - 0.03, z, 0.12 + (c.tent ? 0.2 : 0.17) * rnd(), Math.floor(rnd() * 4), rnd()], ci++ * 6); } });
  const cgg = new THREE.InstancedBufferGeometry();
  cgg.setAttribute('position', ig.getAttribute('position'));
  cgg.setIndex([0, 1, 2, 2, 1, 3]);
  const cgb = new THREE.InstancedInterleavedBuffer(ca.slice(0, ci * 6), 6, 1);
  cgg.setAttribute('aP', new THREE.InterleavedBufferAttribute(cgb, 4, 0));
  cgg.setAttribute('aK', new THREE.InterleavedBufferAttribute(cgb, 2, 4));
  cgg.instanceCount = ci;
  const campGrass = new THREE.Mesh(cgg, grass.material);
  campGrass.frustumCulled = false;
  // tents and people: pictures that face the camera, lit by the same sky and by the lamps in the tents
  const camp = new THREE.Group();
  camp.add(campGrass);
  const lampPos: THREE.Vector3[] = [];
  const tents: Record<string, THREE.IUniform>[] = [];
  const torchY = at(...TORCH) + 0.16;
  CAMP.forEach((c, i) => {
    const y = at(c.x, c.z) - (c.sink ?? 0);
    if (c.tent) lampPos.push(new THREE.Vector3(c.x, y + c.h * 0.42, c.z));
    ct[i].colorSpace = THREE.NoColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 8, 8), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, alphaToCoverage: true,
      uniforms: { ...u, uPic: { value: ct[i] }, uAt: { value: new THREE.Vector3(c.x, y, c.z) }, uSz: { value: new THREE.Vector2(c.h * c.ar, c.h) }, uTent: { value: c.tent ? 1 : 0 }, uLampOn: { value: 1 }, uTint: { value: new THREE.Vector3(...(c.tint ?? [1, 1, 1])) } },
      vertexShader: `out vec2 vT; out vec3 vP; out vec3 vR; uniform vec3 uAt; uniform vec2 uSz; uniform float uTent,uT; ${PROJ}
        void main(){ vT=vec2(position.x+.5,position.y+.5); vec3 d=uAt-uCam; vec2 r=normalize(vec2(-d.z,d.x)); float br=(1.-uTent)*sin(uT*1.15)*.006; float sw=(1.-uTent)*sin(uT*.42+1.)*.012*vT.y*vT.y;
          vec3 p=uAt+vec3(r.x,0.,r.y)*((vT.x-.5+sw)*uSz.x)+vec3(0.,vT.y*uSz.y*(1.+br*vT.y),0.); vR=vec3(r.x,0.,r.y); vP=p; gl_Position=proj(p); }`,
      fragmentShader: `${H} in vec2 vT; in vec3 vP; in vec3 vR; out vec4 o; uniform sampler2D uPic; uniform vec3 uCam,uTint; uniform float uLand,uMir,uTent,uLampOn; ${NOISE}${SKY}${LIGHT}
        void main(){ vec4 t=texture(uPic,vT,-.5); float a=clamp((t.a-.5)/max(fwidth(t.a),.0001)+.5,0.,1.); if(a<.02||(uMir>.5&&vP.y<.02)) discard; vec3 alb=pow(t.rgb,vec3(2.2))*uTint; float d=length(vP-uCam); vec3 vd=(vP-uCam)/d;
          vec3 n=normalize(vR*(vT.x-.5)*2.2-vd*.55+vec3(0.,.55*vT.y,0.)); vec3 c;
          if(uTent>.5){ c=lit(alb*.75,n,vP,d)+alb*vec3(1.05,.92,.80)*uLampOn*.30*(1.-.45*smoothstep(.55,1.,vT.y)); }
          else { alb=mix(vec3(dot(alb,vec3(.33))),alb,.8)*1.15; c=lit(alb,n,vP,d); }
          o=vec4(c,a); }` }));
    m.frustumCulled = false;
    if (c.tent) tents.push((m.material as THREE.ShaderMaterial).uniforms);
    camp.add(m);
  });
  land.add(camp);
  // mist: soft banks standing on the water, far shore first
  const mist = new THREE.Scene();
  const banks = [620, 470, 340, 230, 140, 80];
  banks.forEach((R, i) => {
    const seg = 260;
    const p = new Float32Array((seg + 1) * 2 * 3);
    const v = new Float32Array((seg + 1) * 2 * 2);
    const id: number[] = [];
    const ma = new Float32Array((seg + 1) * 2);
    const lo: number[] = [];
    for (let j = 0; j <= seg; j++) { const a = (-20 + (j / seg) * 200) * (Math.PI / 180); const h = Math.max(at(Math.sin(a) * R, -Math.cos(a) * R), at(Math.sin(a) * R * 0.93, -Math.cos(a) * R * 0.93)); lo.push(h > 0.2 ? 0 : 1); }
    for (let j = 0; j <= seg; j++) { let q2 = 0; let n2 = 0; for (let k = -16; k <= 16; k++) { const v2 = lo[Math.min(seg, Math.max(0, j + k))]; q2 += v2; n2++; } const v3 = Math.max(0, (q2 / n2 - 0.35) / 0.65); ma[j * 2] = ma[j * 2 + 1] = v3 * v3 * (3 - 2 * v3); }
    for (let j = 0; j <= seg; j++) { const a = (-20 + (j / seg) * 200) * (Math.PI / 180); for (const y of [0, 1]) { const o = (j * 2 + y) * 3; p.set([Math.sin(a) * R, y * (6 + R * 0.028), -Math.cos(a) * R], o); v.set([(a * R) / 60, y], (j * 2 + y) * 2); } if (j < seg) { const b = j * 2; id.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aV', new THREE.BufferAttribute(v, 2));
    g.setAttribute('aM', new THREE.BufferAttribute(ma, 1));
    g.setIndex(id);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, uI: { value: i } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `in vec2 aV; in float aM; out float vM; out vec2 vV; out vec3 vP; ${PROJ} void main(){ vV=aV; vM=aM; vP=position; gl_Position=proj(position); }`,
      fragmentShader: `${H} in vec2 vV; in float vM; in vec3 vP; out vec4 o; uniform vec3 uCam; uniform float uMist,uT,uI; ${NOISE}${SKY}
        void main(){ float n=vn(vec2(vV.x*.34+uT*.018*(1.+uI*.2)+uI*13.,vV.y*1.1-uT*.012))*.65+vn(vec2(vV.x*.9+uI*3.-uT*.02,vV.y*1.6))*.35; float n2=vn(vec2(vV.x*1.7-uT*.03,vV.y*2.2+uI*5.)); float top=.25+.75*n; float a=smoothstep(top,top*.15,vV.y)*smoothstep(0.,.25,vV.y); a*=smoothstep(.36,.78,n*.7+n2*.3); a*=uMist*.42*vM;
          vec3 vd=normalize(vP-uCam); vec3 c=skyBase(normalize(vec3(vd.x,.10,vd.z)))*1.25; o=vec4(c*a,a); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    m.frustumCulled = false;
    m.renderOrder = 20 + i;
    mist.add(m);
  });
  // boards: type and charts that live in the sky, behind the ridges, and show in the water
  const boardScene = new THREE.Scene();
  const boards: Slot[] = [0, 1, 2, 3].map((i) => {
    const c = document.createElement('canvas');
    c.width = c.height = 4;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 8;
    t.premultiplyAlpha = true;
    const g = new THREE.BufferGeometry();
    const seg = 24;
    const p: number[] = [];
    const id: number[] = [];
    for (let y = 0; y <= seg; y++) for (let x = 0; x <= seg; x++) p.push(x / seg, y / seg, 0);
    for (let y = 0; y < seg; y++) for (let x = 0; x < seg; x++) { const a = y * (seg + 1) + x; id.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    g.setIndex(id);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthTest: true, depthWrite: false,
      uniforms: { ...u, uTex: { value: t }, uO: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uGain: { value: 1 }, uOp: { value: 1 } },
      vertexShader: `out vec2 vT; uniform vec3 uO,uR,uU; ${PROJ} void main(){ vT=position.xy; gl_Position=proj(uCam+uO+uR*(position.x-.5)+uU*(position.y-.5)); }`,
      fragmentShader: `${H} in vec2 vT; out vec4 o; uniform sampler2D uTex; uniform float uGain,uOp,uMir; ${NOISE} void main(){ vec4 t=texture(uTex,vT); t=clamp(t+(h21(gl_FragCoord.xy*.731)+h21(gl_FragCoord.yx*.517)-1.)*(1.1/255.)*step(.0025,t.a),0.,1.); vec3 c=t.a>.001?clamp(t.rgb/t.a,0.,1.):vec3(0.); c=pow(c,vec3(2.2))*uGain*(uMir>.5?.55:1.); o=vec4(c*t.a,t.a)*uOp; }`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    m.frustumCulled = false;
    m.renderOrder = 5 + i;
    boardScene.add(m);
    return { c, t, m, key: '' };
  });
  const out = pass(
    `${H} in vec2 vUv; out vec4 o; uniform sampler2D t,b; uniform float uExp,uBloom,uDisc,uAspect,uSd,uReveal,uBlack,uR; uniform vec2 uShift; ${NOISE}
     vec3 tm(vec3 x){ x=max(x,0.); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
     void main(){ vec3 c=texture(t,vUv).rgb+texture(b,vUv).rgb*uBloom; c*=uExp; c=tm(c*.92); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.10);
       c=mix(c,c*vec3(.86,1.0,1.06)+vec3(.004,.012,.018),pow(1.-l,3.)*.85);
       float a=1.; if(uDisc>.001){ vec2 p=(vUv*2.-1.-uShift)*vec2(uAspect,1.); float r=length(p); float e=1.6/ (1080.)*2.; float R=mix(3.2,uR,uDisc); a=1.-smoothstep(R-e,R+e,r); c*=1.-.55*smoothstep(R*.93,R,r)*uDisc; }
       c+=(h21(gl_FragCoord.xy+fract(uSd)*917.)+h21(gl_FragCoord.yx+fract(uSd)*331.)-1.)*(1.35/255.); c*=1.-uBlack; o=vec4(c*a,a); }`,
    { t: { value: null }, b: { value: null }, uExp: { value: 1 }, uBloom: { value: 0.35 }, uDisc: { value: 0 }, uAspect: { value: 1 }, uSd: { value: 0 }, uReveal: { value: 1 }, uBlack: { value: 0 }, uR: { value: 0.93 }, uShift: { value: new THREE.Vector2() } },
  );
  return { u, land, water, mist, sky, hdr: new Hdr(), out, grass, camp, lampAt: lampPos, torchY, tents, boards, boardScene };
};

export type LakeWorld = W;
export const drawLake = (w: W, s: LakeState, r: THREE.WebGLRenderer, pw: number, ph: number, target: THREE.WebGLRenderTarget | null = null) => {
  const { u, hdr } = w;
  hdr.size(pw, ph, true);
  aim(u, s.view, s.sky, pw, ph);
  u.uLand.value = s.land ?? 1;
  u.uMist.value = s.mist ?? 0.5;
  u.uWind.value = s.wind ?? 1;
  const lamp = typeof s.lamp === 'object' ? s.lamp : [s.lamp ?? 1, s.lamp ?? 1];
  w.tents.forEach((q, i) => (q.uLampOn.value = lamp[i]));
  (u.uRed.value as THREE.Vector4).set(TORCH[0], w.torchY, TORCH[1], (s.red ?? 0) * 1.0);
  w.lampAt.forEach((p, i) => (u.uLamp.value as THREE.Vector4[])[i].set(p.x, p.y, p.z, lamp[i] * [0.95, 0.6][i]));
  w.boards.forEach((b, i) => {
    const q = s.boards?.[i];
    b.m.visible = !!q && q.op > 0.001;
    if (!q || q.op <= 0.001) return;
    const k = Math.min(1.34, Math.max(0.5, ph / 1080));
    const cw = Math.round(q.px[0] * k);
    const ch = Math.round(q.px[1] * k);
    const key = JSON.stringify([q.id, q.p, cw, ch]);
    if (key !== b.key) {
      if (b.c.width !== cw || b.c.height !== ch) { b.c.width = cw; b.c.height = ch; b.t.dispose(); }
      const g = b.c.getContext('2d') as CanvasRenderingContext2D;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cw, ch);
      g.scale(k, k);
      BOARDS[q.id](g, q.px[0], q.px[1], q.p);
      b.t.needsUpdate = true;
      b.key = key;
    }
    const bu = (b.m.material as THREE.ShaderMaterial).uniforms;
    const A = (q.az * Math.PI) / 180;
    const E = (q.alt * Math.PI) / 180;
    const D = 30000;
    const wd = 2 * D * Math.tan((q.wide * Math.PI) / 360);
    bu.uO.value.set(Math.sin(A) * Math.cos(E) * D, Math.sin(E) * D, -Math.cos(A) * Math.cos(E) * D);
    bu.uR.value.set(Math.cos(A) * wd, 0, Math.sin(A) * wd);
    bu.uU.value.set(-Math.sin(A) * Math.sin(E), Math.cos(E), Math.cos(A) * Math.sin(E)).multiplyScalar((wd * ch) / cw);
    bu.uGain.value = q.gain ?? 1;
    bu.uOp.value = q.op;
  });
  // mirrored world for the water
  u.uMir.value = 1;
  u.uPx.value = (ph / 1080) * 0.75;
  w.grass.visible = false;
  r.setRenderTarget(hdr.mirror);
  r.clear();
  r.render(w.sky, dummyCam);
  r.render(w.land, dummyCam);
  r.render(w.boardScene, dummyCam);
  u.uMir.value = 0;
  u.uPx.value = ph / 1080;
  w.grass.visible = true;
  u.uRefl.value = hdr.mirror.texture;
  u.uRes.value.set(pw, ph);
  r.setRenderTarget(hdr.main);
  r.clear();
  r.render(w.sky, dummyCam);
  r.render(w.land, dummyCam);
  r.render(w.boardScene, dummyCam);
  r.render(w.water, dummyCam);
  if ((s.mist ?? 0.5) > 0.001) r.render(w.mist, dummyCam);
  const bl = hdr.bloom(r, 0.02);
  const o = (w.out.material as THREE.ShaderMaterial).uniforms;
  o.t.value = hdr.main.texture;
  o.b.value = bl;
  o.uExp.value = s.sky.exposure ?? 6;
  o.uDisc.value = s.disc ?? 0;
  o.uAspect.value = pw / ph;
  o.uShift.value.copy(u.uShift.value);
  o.uSd.value = s.sky.t;
  o.uBlack.value = s.black ?? 0;
  r.setRenderTarget(target);
  r.clear();
  runPass(r, w.out, target);
};
