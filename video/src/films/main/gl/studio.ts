// The paper studio: sheets, prints, a table and a phone under a window. Each frame is the average of many full renders,
// every one with its own point on the lens, on the window, in the sky, in the shutter and in the pixel. That gives real
// depth of field, soft shadows, contact shading, motion blur and clean edges. Units: centimetres, y up, z to the viewer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Hdr, pass, runPass, tex, settle } from './engine';
import { NOISE, RAD } from './sky';

export type Cam = { pos: [number, number, number]; look: [number, number, number]; up?: [number, number, number]; fov: number; focus?: number; lens?: number; roll?: number };
export type Light = { dir: [number, number, number]; key: number; sky: number; warm?: number; gobo?: number; /** window pattern origin */ gx?: number; gz?: number; night?: number; soft?: number };
export type SheetIn = { x?: number; y?: number; z?: number; /** rotation matrix order: yaw (about y), pitch (about x), roll (about z), degrees */ yaw?: number; pitch?: number; rol?: number; w: number; h: number; uv?: [number, number, number, number]; /** curvature 1/cm */ k?: number; phi?: number; lift?: number; corner?: number; wave?: number; ph?: number; /** unrolled length and roll radius */ roll?: [number, number]; ox?: number; oy?: number; tint?: number; alpha?: number; ink?: number; emit?: number; gloss?: number };

const N_AT = 30;
const VSH = `uniform mat4 uVP; uniform vec4 uClipG;`;
const DEFORM = `
vec3 deform(vec2 q,vec2 s,vec4 bend,vec4 rl){ vec3 p=vec3(q.x*s.x,0.,-q.y*s.y);
  if(rl.x>=0.){ float d=(.5-q.y)*s.y; if(d>rl.x){ float e=d-rl.x; float r=rl.y; float a=e/r; r*=1.-.010*a; a=e/r; p.z=-.5*s.y+rl.x+r*sin(a); p.y+=rl.y*1.02-r*cos(a); } }
  float k=bend.x; vec2 dir=vec2(cos(bend.y),sin(bend.y)); if(abs(k)>1e-5){ float u=dot(p.xz,dir); float a=u*k; p.xz+=dir*(sin(a)/k-u); p.y+=(1.-cos(a))/k; }
  float cn=floor(rl.z+.5); vec2 cd=vec2(mod(cn,2.)<.5?1.:-1.,cn<1.5?1.:-1.); float l=clamp((dot(q,cd)-.42)/.58,0.,1.); p.y+=bend.z*l*l*(3.-2.*l);
  p.y+=bend.w*(1.+sin(q.x*3.4+rl.w)*cos(q.y*2.9+rl.w*1.7)+.35*sin(q.x*7.+q.y*5.+rl.w*3.)); return p; }`;
const SHADE = `
uniform vec3 uL,uL0,uD,uEye,uKeyC,uSkyC,uBounce; uniform float uGobo,uPassD,uT,uBias; uniform vec2 uGo; uniform mat4 uMK,uMS; uniform highp sampler2DShadow uSK,uSS; uniform vec4 uLampP,uLampN; uniform vec3 uLampC; uniform float uHaze; uniform vec3 uHazeC; uniform vec4 uDof; uniform vec3 uFwd;
${NOISE}
// out of focus, a print is read from a smaller picture, so the sub-renders never show as stacked copies of its lettering
float soft(vec3 p){ float z=max(dot(p-uEye,uFwd),1.); return max(0.,log2(max(1e-4,uDof.x*abs(z-uDof.y)/uDof.y/(z*uDof.z)*uDof.w))); }
float sh(highp sampler2DShadow m,mat4 M,vec3 p,float r){ vec4 q=M*vec4(p,1.); vec3 c=q.xyz/q.w*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.; float s=0.; float a=h21(gl_FragCoord.xy)*6.2831; for(int i=0;i<4;i++){ float b=a+float(i)*1.5708; s+=texture(m,vec3(c.xy+vec2(cos(b),sin(b))*r,c.z)); } return s*.25; }
// light through a tall window with thin bars and a tree outside
float gobo(vec3 p){ if(uGobo<.001) return 1.; float H=230.; vec2 q=p.xz+uL.xz*(H-p.y)/max(uL.y,.12)-uL0.xz*H/max(uL0.y,.12)-uGo; q=mat2(.94,-.34,.34,.94)*q; vec2 c=q/vec2(74.,112.); vec2 f=abs(fract(c)-.5); float bar=smoothstep(.0,.018,.5-max(f.x*1.,f.y*1.)-.035); vec2 g=abs(c-vec2(0.,0.)); float win=(1.-smoothstep(2.02,2.05,g.x))*(1.-smoothstep(1.51,1.54,g.y));
  vec2 w=q*.021+vec2(uT*.018+.06*sin(uT*.5),.05*sin(uT*.37+1.)); float lf=fbm(w*1.6+3.)*.62+fbm(w*4.3+vec2(.05*sin(uT*.9),0.))*.38; float leaf=smoothstep(.40,.50,lf+.10*clamp((q.x+40.)/170.,-1.,1.)); return mix(1.,bar*win*mix(.14,1.,leaf)*.93+.07,uGobo); }
vec3 shade(vec3 alb,vec3 n,vec3 p,float gloss,float recv){ vec3 v=normalize(uEye-p); if(dot(n,v)<0.) n=-n; float nk=max(dot(n,uL),0.); float s=nk>0.?sh(uSK,uMK,p+n*uBias+uL*uBias*.5,.0009):0.;
  vec3 c=alb*uKeyC*nk*s*gobo(p); float ns=max(dot(n,uD),0.); float ss=ns>0.?sh(uSS,uMS,p+n*uBias*1.6+uD*uBias,.0022):0.; c+=alb*uSkyC*ss*ns/max(uD.y,.24); c+=alb*uBounce*(.5-.5*n.y);
  vec3 h=normalize(uL+v); float sp=pow(max(dot(n,h),0.),mix(24.,220.,gloss))*gloss*nk*s*gobo(p); float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.); c+=uKeyC*sp*.9+uSkyC*gloss*fr*ss*.5;
  if(uLampC.r+uLampC.g+uLampC.b>.0001){ vec3 d=uLampP.xyz-p; float r2=dot(d,d)+uLampP.w; vec3 dn=d/sqrt(r2); float g=max(dot(n,dn),0.)*max(dot(-dn,uLampN.xyz),0.); c+=alb*uLampC*g*uLampN.w/r2; }
  return c; }
vec3 haze(vec3 c,vec3 p){ float d=length(uEye-p); return mix(c,uHazeC,1.-exp(-pow(d*uHaze,3.))); }`;
const H = `precision highp float; precision highp int; precision highp sampler2D;`;

type Group = { mesh: THREE.Mesh; buf: THREE.InstancedInterleavedBuffer; geo: THREE.InstancedBufferGeometry; n: number; max: number; mat: THREE.ShaderMaterial };
type Solid = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial };
export class Studio {
  hdr = new Hdr();
  acc: THREE.WebGLRenderTarget | null = null;
  sk: THREE.WebGLRenderTarget;
  ss: THREE.WebGLRenderTarget;
  none: THREE.WebGLRenderTarget; // stands in for the shadow maps while they are being drawn
  ready = false;
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera();
  u: Record<string, THREE.IUniform>;
  groups: Record<string, Group> = {};
  solids: Record<string, Solid> = {};
  add: THREE.Mesh;
  out: THREE.Mesh;
  white: THREE.DataTexture;
  view!: Cam;
  light!: Light;
  constructor() {
    const dt = (n: number) => { const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true, format: THREE.RedFormat, type: THREE.UnsignedByteType }); t.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; };
    this.sk = dt(3072);
    this.ss = dt(1536);
    this.none = dt(4);
    this.u = { uVP: { value: new THREE.Matrix4() }, uClipG: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector3() }, uL0: { value: new THREE.Vector3() }, uD: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3() }, uKeyC: { value: new THREE.Color() }, uSkyC: { value: new THREE.Color() }, uBounce: { value: new THREE.Color() }, uGobo: { value: 0 }, uPassD: { value: 0 }, uT: { value: 0 }, uBias: { value: 0.1 }, uGo: { value: new THREE.Vector2() }, uMK: { value: new THREE.Matrix4() }, uMS: { value: new THREE.Matrix4() }, uSK: { value: null }, uSS: { value: null }, uLampP: { value: new THREE.Vector4() }, uLampN: { value: new THREE.Vector4() }, uLampC: { value: new THREE.Color(0, 0, 0) }, uHaze: { value: 0.0004 }, uHazeC: { value: new THREE.Color() }, uDof: { value: new THREE.Vector4(0, 1, 1, 0) }, uFwd: { value: new THREE.Vector3(0, 0, -1) } };
    this.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.white.needsUpdate = true;
    this.scene.matrixWorldAutoUpdate = false;
    this.add = pass(`${H} in vec2 vUv; out vec4 o; uniform sampler2D t; uniform float w; void main(){ o=vec4(min(texture(t,vUv).rgb,vec3(18.))*w,1.); }`, { t: { value: null }, w: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.out = pass(
      `${H} in vec2 vUv; out vec4 o; uniform sampler2D t,b; uniform float uE,uBl,uSd,uSat; ${NOISE} vec3 sg(vec3 x){ return mix(x*12.92,1.055*pow(max(x,1e-6),vec3(1./2.4))-.055,step(.0031308,x)); }
       void main(){ vec3 c=(texture(t,vUv).rgb+texture(b,vUv).rgb*uBl)*uE; vec3 k=vec3(.70); c=mix(c,k+(1.-k)*(1.-exp(-(c-k)/(1.-k))),step(k,c)); c=sg(clamp(c,0.,1.)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uSat); c+=(h21(gl_FragCoord.xy+fract(uSd)*917.)+h21(gl_FragCoord.yx+fract(uSd)*331.)-1.)*(1.2/255.); o=vec4(c,1.); }`,
      { t: { value: null }, b: { value: null }, uE: { value: 1 }, uBl: { value: 0.05 }, uSd: { value: 0 }, uSat: { value: 1.04 } });
  }
  /** a family of sheets that share one texture */
  sheets(name: string, t: THREE.Texture, max: number, o: { back?: [number, number, number]; nx?: number; ny?: number; alpha?: boolean; order?: number; noShadow?: boolean } = {}) {
    const nx = o.nx ?? 14;
    const ny = o.ny ?? 18;
    const p: number[] = [];
    const id: number[] = [];
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) p.push(x / nx - 0.5, y / ny - 0.5, 0);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; id.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    geo.setIndex(id);
    const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(max * N_AT), N_AT, 1);
    buf.setUsage(THREE.DynamicDrawUsage);
    const at = (n: string, s: number, off: number) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, s, off));
    at('iA', 4, 0); at('iB', 4, 4); at('iC', 4, 8); at('iS', 2, 12); at('iU', 4, 14); at('iK', 4, 18); at('iR', 4, 22); at('iM', 4, 26);
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: !!o.alpha, depthWrite: !o.alpha, uniforms: { ...this.u, uTex: { value: t }, uBack: { value: new THREE.Vector3(...(o.back ?? [0.80, 0.82, 0.77])) } },
      vertexShader: `in vec4 iA,iB,iC; in vec2 iS; in vec4 iU,iK,iR,iM; out vec3 vP; out vec3 vN; out vec2 vT; out vec4 vM; ${VSH}${DEFORM}
        void main(){ vec2 q=position.xy; vec3 a=deform(q,iS,iK,iR); vec3 b=deform(q+vec2(.012,0.),iS,iK,iR); vec3 c=deform(q+vec2(0.,.012),iS,iK,iR); vec3 n=normalize(cross(b-a,c-a)); mat3 R=mat3(iA.x,iB.x,iC.x,iA.y,iB.y,iC.y,iA.z,iB.z,iC.z); vP=R*a+vec3(iA.w,iB.w,iC.w); vN=R*n; vT=mix(iU.xy,iU.zw,q+.5); vM=iM; gl_Position=uVP*vec4(vP,1.); }`,
      fragmentShader: `${H} in vec3 vP,vN; in vec2 vT; in vec4 vM; out vec4 o; uniform sampler2D uTex; uniform vec3 uBack; ${SHADE}
        void main(){ vec4 t=texture(uTex,vT,soft(vP)); float al=${o.alpha ? 't.a*vM.y' : '1.'}; if(uPassD>.5){ ${o.alpha ? 'if(al<.5) discard;' : ''} o=vec4(1.); return; } if(al<.004) discard; vec3 n=normalize(vN); vec3 v=normalize(uEye-vP); bool fr=dot(n,v)>0.; vec3 a=pow(${o.alpha ? 't.rgb/max(t.a,.001)' : 't.rgb'},vec3(2.2)); if(!fr) a=mix(uBack,a,${o.alpha ? '1.' : '.05'}); vec3 e0=a; a*=vM.x; vec3 c=shade(a,n,vP,vM.w,1.); c+=e0*vM.z; c=haze(c,vP); o=vec4(c*al,al); }`,
      ...(o.alpha ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : {}) });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = o.order ?? 0;
    mesh.userData.noShadow = o.noShadow ?? false;
    this.scene.add(mesh);
    this.groups[name] = { mesh, buf, geo, n: 0, max, mat };
  }
  private e = new THREE.Euler();
  private m = new THREE.Matrix4();
  put(name: string, s: SheetIn) {
    const g = this.groups[name];
    if (g.n >= g.max) return;
    this.e.set((s.pitch ?? 0) * RAD, (s.yaw ?? 0) * RAD, (s.rol ?? 0) * RAD, 'YXZ');
    this.m.makeRotationFromEuler(this.e);
    const e = this.m.elements;
    const ox = (s.ox ?? 0) * s.w;
    const oz = -(s.oy ?? 0) * s.h; // pivot in sheet halves: the point that sits at x,y,z
    const tx = (s.x ?? 0) - (e[0] * ox + e[8] * oz);
    const ty = (s.y ?? 0) - (e[1] * ox + e[9] * oz);
    const tz = (s.z ?? 0) - (e[2] * ox + e[10] * oz);
    const u = s.uv ?? [0, 0, 1, 1];
    (g.buf.array as Float32Array).set([e[0], e[4], e[8], tx, e[1], e[5], e[9], ty, e[2], e[6], e[10], tz, s.w, s.h, u[0], u[1], u[2], u[3], s.k ?? 0, (s.phi ?? 0) * RAD, s.lift ?? 0, s.wave ?? 0, s.roll ? s.roll[0] : -1, s.roll ? s.roll[1] : 1, s.corner ?? 0, s.ph ?? 0, s.tint ?? 1, s.alpha ?? 1, s.emit ?? 0, s.gloss ?? 0], g.n * N_AT);
    g.n++;
  }
  /** a solid with one material; map is drawn on the face that points to +z (local) */
  solid(name: string, geo: THREE.BufferGeometry, o: { color: [number, number, number]; gloss?: number; map?: THREE.Texture; world?: 'wood' | 'none'; scale?: number; ui?: THREE.Texture; scr?: THREE.Texture; frag?: string; uniforms?: Record<string, THREE.IUniform> }) {
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...this.u, uM: { value: new THREE.Matrix4() }, uC: { value: new THREE.Vector3(...o.color) }, uG: { value: o.gloss ?? 0 }, uTex: { value: o.map ?? this.white }, uSc: { value: o.scale ?? 1 }, uEm: { value: 0 }, ...(o.uniforms ?? {}) },
      vertexShader: `out vec3 vP; out vec3 vN; out vec2 vT; out vec3 vL; out vec3 vLN; uniform mat4 uM; ${VSH} void main(){ vL=position; vLN=normal; vP=(uM*vec4(position,1.)).xyz; vN=mat3(uM)*normal; vT=uv; gl_Position=uVP*vec4(vP,1.); }`,
      fragmentShader: `${H} in vec3 vP,vN,vL,vLN; in vec2 vT; out vec4 o; uniform vec3 uC; uniform float uG,uSc,uEm; uniform sampler2D uTex; ${SHADE}
        void main(){ if(uPassD>.5){ o=vec4(1.); return; } vec3 n=normalize(vN); vec3 a=uC; float em=0.; vec3 add=vec3(0.); float gl=uG;
          ${o.world === 'wood' ? 'vec3 w=abs(vLN); vec2 q=w.y>.6?vL.xz:(w.x>w.z?vL.zy:vL.xy); a*=pow(texture(uTex,q/uSc).rgb,vec3(2.2));' : ''}
          ${o.frag ?? ''}
          vec3 c=shade(a,n,vP,gl,1.)+add; o=vec4(haze(c,vP),1.); }` });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.solids[name] = { mesh, mat };
  }
  place(name: string, x: number, y: number, z: number, yaw = 0, pitch = 0, rol = 0, s = 1) {
    const q = this.solids[name];
    q.mesh.visible = true;
    this.e.set(pitch * RAD, yaw * RAD, rol * RAD, 'YXZ');
    (q.mat.uniforms.uM.value as THREE.Matrix4).makeRotationFromEuler(this.e).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z);
  }
  lampOff() { this.u.uLampC.value.setRGB(0, 0, 0); }
  lamp(p: [number, number, number], n: [number, number, number], area: number, c: [number, number, number]) { this.u.uLampP.value.set(p[0], p[1], p[2], area * 0.12); const v = new THREE.Vector3(...n).normalize(); this.u.uLampN.value.set(v.x, v.y, v.z, area); this.u.uLampC.value.setRGB(...c); }

  render(r: THREE.WebGLRenderer, pw: number, ph: number, t: number, build: (t: number, s: Studio) => void, o: { samples?: number; shutter?: number; exposure?: number; focusBox?: [number, number, number, number]; target?: THREE.WebGLRenderTarget | null; bloom?: number }) {
    const { u } = this;
    this.hdr.size(pw, ph);
    if (!this.acc || this.acc.width !== pw || this.acc.height !== ph) { this.acc?.dispose(); this.acc = new THREE.WebGLRenderTarget(pw, ph, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); }
    if (!this.ready) { r.setRenderTarget(this.none); r.clear(); this.ready = true; }
    const N = o.samples ?? 24;
    const PHI = 1.0966; // root for an 8-dimensional low-discrepancy sequence
    const al = Array.from({ length: 9 }, (_, i) => Math.pow(1 / 1.0757660660868371, i + 1));
    void PHI;
    const R = (i: number, d: number) => { const x = 0.5 + (i + 1) * al[d]; return x - Math.floor(x); };
    r.setRenderTarget(this.acc);
    r.setClearColor(0x000000, 1);
    r.clear();
    const L = new THREE.Vector3();
    const D = new THREE.Vector3();
    const lcam = new THREE.OrthographicCamera();
    const lview = (dir: THREE.Vector3, M: THREE.Matrix4) => {
      const [cx, cy, cz, rad] = o.focusBox ?? [0, 0, 0, 120];
      lcam.left = lcam.bottom = -rad; lcam.right = lcam.top = rad; lcam.near = 1; lcam.far = 1400;
      lcam.position.set(cx + dir.x * 700, cy + dir.y * 700, cz + dir.z * 700);
      lcam.up.set(0, Math.abs(dir.y) > 0.96 ? 0 : 1, Math.abs(dir.y) > 0.96 ? 1 : 0);
      lcam.lookAt(cx, cy, cz);
      lcam.updateMatrixWorld(); lcam.updateProjectionMatrix();
      M.multiplyMatrices(lcam.projectionMatrix, lcam.matrixWorldInverse);
    };
    const aspect = pw / ph;
    const P = new THREE.Matrix4();
    const V = new THREE.Matrix4();
    const Sh = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const ti = t + ((R(i, 4) - 0.5) * (o.shutter ?? 0.55)) / 60;
      for (const g of Object.values(this.groups)) g.n = 0;
      for (const s of Object.values(this.solids)) s.mesh.visible = false;
      build(ti, this);
      for (const g of Object.values(this.groups)) { g.mesh.visible = g.n > 0; g.geo.instanceCount = g.n; g.buf.needsUpdate = true; }
      const { light, view } = this;
      // window: the key light comes from a rectangle, not a point
      L.set(...light.dir).normalize();
      u.uL0.value.copy(L);
      const tx = new THREE.Vector3().crossVectors(L, new THREE.Vector3(0, 1, 0)).normalize();
      const ty = new THREE.Vector3().crossVectors(L, tx);
      const sz = light.soft ?? 0.07;
      L.addScaledVector(tx, (R(i, 5) - 0.5) * 2 * sz).addScaledVector(ty, (R(i, 6) - 0.5) * 2 * sz).normalize();
      const a = R(i, 7) * Math.PI * 2;
      const rr = Math.sqrt(R(i, 8)) * 0.985;
      D.set(Math.cos(a) * rr, Math.sqrt(1 - rr * rr), Math.sin(a) * rr);
      u.uL.value.copy(L); u.uD.value.copy(D);
      const warm = light.warm ?? 0.5;
      const night = light.night ?? 0;
      u.uKeyC.value.setRGB(1.04 + 0.05 * warm, 1.0, 0.95 - 0.12 * warm).multiplyScalar(light.key);
      const up = 0.75 + 0.5 * D.y;
      u.uSkyC.value.setRGB(mixn(0.96, 0.42, night), mixn(1.0, 0.72, night), mixn(1.05, 1.0, night)).multiplyScalar(light.sky * up);
      u.uBounce.value.setRGB(0.95, 0.95, 0.9).multiplyScalar(light.sky * 0.34 + light.key * 0.10);
      u.uGobo.value = light.gobo ?? 0;
      u.uGo.value.set(light.gx ?? 0, light.gz ?? 0);
      u.uT.value = ti;
      const [, , , rad] = o.focusBox ?? [0, 0, 0, 120];
      u.uBias.value = Math.max(0.05, rad * 0.0011);
      // depth from the window and from this sky direction
      lview(L, u.uMK.value); lview(D, u.uMS.value);
      u.uPassD.value = 1;
      u.uSK.value = this.none.depthTexture; u.uSS.value = this.none.depthTexture;
      const hide = Object.values(this.groups).filter((g) => g.mesh.userData.noShadow && g.mesh.visible);
      hide.forEach((g) => (g.mesh.visible = false));
      u.uVP.value.copy(u.uMK.value); r.setRenderTarget(this.sk); r.clear(); r.render(this.scene, this.cam);
      u.uVP.value.copy(u.uMS.value); r.setRenderTarget(this.ss); r.clear(); r.render(this.scene, this.cam);
      hide.forEach((g) => (g.mesh.visible = true));
      u.uPassD.value = 0;
      u.uSK.value = this.sk.depthTexture; u.uSS.value = this.ss.depthTexture;
      // camera with this sample's point on the lens and in the pixel
      const c = this.cam;
      c.position.set(...view.pos);
      c.up.set(...(view.up ?? [0, 1, 0]));
      c.lookAt(...view.look);
      if (view.roll) c.rotateZ(view.roll * RAD);
      c.updateMatrixWorld();
      const dist = Math.hypot(view.pos[0] - view.look[0], view.pos[1] - view.look[1], view.pos[2] - view.look[2]);
      const f = view.focus ?? dist;
      const la = R(i, 0) * Math.PI * 2;
      const lr = Math.sqrt(R(i, 1)) * (view.lens ?? 0);
      const lx = Math.cos(la) * lr;
      const ly = Math.sin(la) * lr;
      const near = Math.max(0.5, dist * 0.04);
      c.fov = view.fov; c.aspect = aspect; c.near = near; c.far = 6000; c.updateProjectionMatrix();
      P.copy(c.projectionMatrix);
      P.elements[8] += ((R(i, 2) - 0.5) * 2) / pw;
      P.elements[9] += ((R(i, 3) - 0.5) * 2) / ph;
      Sh.set(1, 0, -lx / f, -lx, 0, 1, -ly / f, -ly, 0, 0, 1, 0, 0, 0, 0, 1);
      V.multiplyMatrices(Sh, c.matrixWorldInverse);
      u.uVP.value.multiplyMatrices(P, V);
      u.uEye.value.set(...view.pos);
      u.uDof.value.set(view.lens ?? 0, f, (2 * Math.tan((view.fov * Math.PI) / 360)) / ph, 2.6 / Math.sqrt(N)); c.getWorldDirection(u.uFwd.value);
      r.setRenderTarget(this.hdr.main);
      r.setClearColor(u.uHazeC.value, 1);
      r.clear();
      r.render(this.scene, this.cam);
      const am = (this.add.material as THREE.ShaderMaterial).uniforms;
      am.t.value = this.hdr.main.texture;
      am.w.value = 1 / N;
      r.setClearColor(0x000000, 0);
      runPass(r, this.add, this.acc, false);
      if (i % 6 === 5) settle(r); // short command buffers
    }
    // bloom reads the averaged picture
    const main = this.hdr.main;
    (this.hdr as unknown as { main: THREE.WebGLRenderTarget }).main = this.acc;
    const bl = this.hdr.bloom(r, 1.0);
    (this.hdr as unknown as { main: THREE.WebGLRenderTarget }).main = main;
    const ou = (this.out.material as THREE.ShaderMaterial).uniforms;
    ou.t.value = this.acc.texture;
    ou.b.value = bl;
    ou.uE.value = o.exposure ?? 1;
    ou.uBl.value = o.bloom ?? 0.05;
    ou.uSd.value = t;
    runPass(r, this.out, o.target ?? null);
  }
}
const mixn = (a: number, b: number, k: number) => a + (b - a) * k;
export const box = (w: number, h: number, d: number, r = 0.4, seg = 4) => new RoundedBoxGeometry(w, h, d, seg, r);
export { tex };
