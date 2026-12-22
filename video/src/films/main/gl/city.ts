// A city under the same real sky: windows come on, the glow climbs, the limiting magnitude falls and the Milky Way drowns.
import * as THREE from 'three';
import { dummyCam, Hdr, pass, runPass } from './engine';
import { aim, NOISE, PROJ, sharedUniforms, SKY, skyKit, type SkyState, STAR_FRAG, STAR_VERT, type SU, UNPROJ, type View } from './sky';
import { BOARDS, type BoardSpec, loadFonts } from './boards';

export type CityState = { sky: SkyState; view: View; /** 0..1 how much of the city is lit */ on: number; /** strength of the dome over the city */ dome: number; boards?: BoardSpec[]; black?: number };
type W = { u: SU & Record<string, THREE.IUniform>; sky: THREE.Scene; land: THREE.Scene; hdr: Hdr; out: THREE.Mesh; b: { c: HTMLCanvasElement; t: THREE.CanvasTexture; m: THREE.Mesh; key: string }[] };

export const loadCity = async (): Promise<W> => {
  const [k] = await Promise.all([skyKit(), loadFonts()]);
  const u = { ...sharedUniforms(k), uOn: { value: 0 }, uDome: { value: 0 } } as SU & Record<string, THREE.IUniform>;
  const H = `precision highp float; precision highp int; uniform float uOn,uDome;`;
  const DOME = `vec3 dome(vec3 d){ float a=max(d.y,0.); float az=atan(d.x,-d.z)-1.5708; float w=exp(-az*az*.55); return (vec3(1.,.33,.07)*exp(-a*6.5)*1.2+vec3(1.,.40,.13)*exp(-a*2.4)*.62+vec3(.90,.48,.27)*.22)*uDome*(.55+.45*w); }`;
  const skyQ = pass(`${H} in vec2 vUv; out vec4 o; ${UNPROJ}${SKY}${DOME} void main(){ float th; vec3 d=rayDir(vUv*2.-1.,th); if(d.y<0.) d.y=0.; d=normalize(d); o=vec4(skyCol(d)+dome(d),1.); }`, u);
  const sky = new THREE.Scene();
  sky.add(skyQ);
  const land = new THREE.Scene();
  // buildings
  let seed = 11;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const A: number[] = [];
  for (let i = 0; i < 74; i++) for (let j = -46; j <= 46; j++) {
    const x = 150 + i * 40 + (i > 20 ? (i - 20) * 26 : 0);
    const z = j * 38 + (i > 20 ? j * 22 : 0);
    if (rnd() < 0.1) continue;
    const c = Math.exp(-(((x - 900) / 520) ** 2) - ((z + 260) / 420) ** 2) + 0.7 * Math.exp(-(((x - 1500) / 600) ** 2) - ((z - 620) / 380) ** 2);
    let h = 8 + rnd() * 14 + (rnd() < 0.10 + c * 0.55 ? 24 + rnd() * 120 * (0.25 + c) : 0);
    if (x < 260) h = Math.min(h, 16 + rnd() * 10 + (x - 70) * 0.05);
    const X = x + (rnd() - 0.5) * 8;
    const Z = z + (rnd() - 0.5) * 8;
    const w = 13 + rnd() * 13;
    const d = 12 + rnd() * 13;
    const q = rnd();
    A.push(X, Z, w, h, d, q);
    if (h > 46 && rnd() < 0.75) A.push(X, Z, w * (0.5 + rnd() * 0.25), h + 5 + rnd() * 16, d * (0.5 + rnd() * 0.25), q);
    if (h > 96 && rnd() < 0.34) A.push(X + w * 0.1, Z, 0.7, h + 16 + rnd() * 16, 0.7, -1);
  }
  const n = A.length / 6;
  const bg = new THREE.BoxGeometry(1, 1, 1);
  bg.translate(0, 0.5, 0);
  const ig = new THREE.InstancedBufferGeometry();
  ig.setAttribute('position', bg.getAttribute('position'));
  ig.setAttribute('normal', bg.getAttribute('normal'));
  ig.setIndex(bg.getIndex());
  const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(A), 6, 1);
  ig.setAttribute('aA', new THREE.InterleavedBufferAttribute(ib, 3, 0));
  ig.setAttribute('aB', new THREE.InterleavedBufferAttribute(ib, 3, 3));
  ig.instanceCount = n;
  const mat = (vertexShader: string, fragmentShader: string) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms: u, side: THREE.DoubleSide });
  const lamp = `vec3 warm(float h){ return h<.72?mix(vec3(1.,.50,.18),vec3(1.,.68,.36),h/.72):h<.9?vec3(1.,.86,.68):vec3(.72,.86,1.); }`;
  const build = new THREE.Mesh(ig, mat(
    `in vec3 aA; in vec3 aB; out vec3 vP; flat out vec3 vN; out vec2 vW; flat out float vS; flat out float vH; flat out float vL; ${PROJ}
     void main(){ vec3 s=vec3(aA.z,aB.x,aB.y); vec3 p=position*s+vec3(aA.x,0.,aA.y); vP=p; vN=normal; vS=aB.z; vH=aB.x; vL=abs(normal.x)>.5?s.z:s.x; vW=abs(normal.x)>.5?vec2(p.z-aA.y+s.z*.5,p.y):abs(normal.z)>.5?vec2(p.x-aA.x+s.x*.5,p.y):vec2(-1.); gl_Position=proj(p); }`,
    `${H} in vec3 vP; flat in vec3 vN; in vec2 vW; flat in float vS; flat in float vH; flat in float vL; out vec4 o; uniform vec3 uCam; ${NOISE} float h11(float x){ return fract(sin(x*127.1+11.7)*43758.5453); }${SKY}${DOME}${lamp}
     void main(){ vec3 d=vP-uCam; float dist=length(d); vec3 vd=d/dist; vec3 hz=skyBase(normalize(vec3(vd.x,.03,vd.z)))+dome(normalize(vec3(vd.x,.02,vd.z)));
       float top=step(.5,vN.y); float side=.55+.45*abs(vN.x);
       vec3 c=vec3(.0016,.0030,.0042)*(1.+vN.y)*(.7+.6*h11(vS*71.))+(top>.5?1.:.22*side)*vec3(.035,.018,.008)*uDome*.35;
       bool thin=vS<0.;
       if(vW.x>=0.&&!thin){
         // five kinds of facade: punched windows, ribbon floors, tall fins, flats with balconies, dark office blocks
         float kind=floor(h11(vS*913.7+.3)*5.); vec2 cell=kind<1.?vec2(1.9,3.3):kind<2.?vec2(5.2,3.7):kind<3.?vec2(1.15,3.5):kind<4.?vec2(3.6,3.1):vec2(2.6,3.9);
         vec4 fr=kind<1.?vec4(.22,.78,.26,.80):kind<2.?vec4(.02,.98,.34,.78):kind<3.?vec4(.26,.74,.08,.94):kind<4.?vec4(.16,.62,.22,.74):vec4(.10,.90,.20,.84);
         vec2 q=vW/cell; vec2 id=floor(q); vec2 f=fract(q); vec2 w=fwidth(q); float px=max(w.x,w.y);
         float r=h21(id+vS*317.); float r2=h21(id*1.7+vS*91.+3.); float fl=h21(vec2(id.y,vS*57.)); float grp=h21(vec2(floor(id.x/3.),id.y)+vS*133.);
         float dens=kind<1.?.34:kind<2.?.42:kind<3.?.30:kind<4.?.40:.16; dens*=.45+1.1*h11(vS*37.+5.); dens=mix(dens,.92,step(.90,fl)); dens*=step(.13,fl); float pick=kind<1.||kind>2.5?r:mix(r,grp,.8);
         float on=step(pick,dens)*step(r2*.62+dist/3000.*.38,uOn*1.04-.02);
         vec2 e=clamp(w*.7,.015,.4); float m=smoothstep(fr.x-e.x,fr.x+e.x,f.x)*smoothstep(fr.y+e.x,fr.y-e.x,f.x)*smoothstep(fr.z-e.y,fr.z+e.y,f.y)*smoothstep(fr.w+e.y,fr.w-e.y,f.y);
         float avg=dens*(fr.y-fr.x)*(fr.w-fr.z)*clamp((uOn*1.04-.02-dist/3000.*.38)/.62,0.,1.); float v=mix(on*m,avg,smoothstep(.45,1.5,px)); if(vP.y>vH-2.4) v=0.;
         // no light in the last pixel of a wall: multisampling reads past the edge there and draws dotted corners
         float ex=max(.16,fwidth(vW.x)*.9); v*=step(ex,vW.x)*step(vW.x,vL-ex);
         float br=.22+1.05*pow(h21(id+9.+vS*11.),1.8); vec3 k=kind>.5&&kind<2.5?mix(warm(.74+.26*h11(vS*17.)),warm(r2),.35):warm(r2*.72+.2*h11(vS*5.));
         c+=k*v*br*.80;
         float shop=smoothstep(7.,3.,vP.y)*clamp(uOn*1.5-dist/3000.,0.,1.); c+=vec3(1.,.60,.28)*shop*(.25+.75*step(.35,h21(vec2(floor(vW.x/6.),vS*3.))))*.55; }
       // street light climbs the walls and hangs in the air between them
       float str=clamp(uOn*1.5-dist/3000.,0.,1.); c+=vec3(1.,.46,.15)*(exp(-vP.y/7.)*.20+exp(-vP.y/34.)*.055)*str*side*(1.-top);
       if(thin&&vP.y>vH-1.6) c+=vec3(1.,.10,.05)*.55*step(.4,uOn);
       float fog=1.-exp(-pow(dist/2700.,1.5)); o=vec4(mix(c,hz*.85,fog),1.); }`));
  const gg = new THREE.PlaneGeometry(6000, 8000, 60, 80);
  gg.rotateX(-Math.PI / 2);
  gg.translate(2990, 0, 0);
  const ground = new THREE.Mesh(gg, mat(
    `out vec3 vP; ${PROJ} void main(){ vP=position; gl_Position=proj(position); }`,
    `${H} in vec3 vP; out vec4 o; uniform vec3 uCam; ${NOISE}${SKY}${DOME} void main(){ vec3 d=vP-uCam; float dist=length(d); vec3 vd=d/dist; vec3 hz=skyBase(normalize(vec3(vd.x,.03,vd.z)))+dome(normalize(vec3(vd.x,.02,vd.z))); float on=clamp(uOn*1.5-dist/3000.,0.,1.);
      vec3 c=vec3(1.,.46,.15)*(.06+.10*vn(vP.xz*.05))*on+vec3(.002); o=vec4(mix(c,hz*.85,1.-exp(-pow(dist/2700.,1.5))),1.); }`));
  build.frustumCulled = ground.frustumCulled = false;
  const stars = new THREE.Points(k.stars, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: STAR_VERT, fragmentShader: STAR_FRAG, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: true, depthWrite: false, transparent: true }));
  stars.frustumCulled = false;
  stars.renderOrder = 1;
  land.add(build, ground, stars);
  const b = [0, 1, 2].map((i) => {
    const c = document.createElement('canvas');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.premultiplyAlpha = true;
    t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 16, 16), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      uniforms: { ...u, uTex: { value: t }, uO: { value: new THREE.Vector3() }, uR: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uGain: { value: 1 }, uOp: { value: 1 } },
      vertexShader: `out vec2 vT; uniform vec3 uO,uR,uU; ${PROJ} void main(){ vT=uv; gl_Position=proj(uCam+uO+uR*position.x+uU*position.y); }`,
      fragmentShader: `precision highp float; in vec2 vT; out vec4 o; uniform sampler2D uTex; uniform float uGain,uOp; void main(){ vec4 t=texture(uTex,vT); vec3 c=t.a>.001?t.rgb/t.a:vec3(0.); o=vec4(pow(c,vec3(2.2))*uGain*t.a*uOp,0.); }`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    m.frustumCulled = false;
    m.renderOrder = 5 + i;
    land.add(m);
    return { c, t, m, key: '' };
  });
  const out = pass(
    `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t,b; uniform float uExp,uSd,uBlack; ${NOISE}
     vec3 tm(vec3 x){ x=max(x,0.); return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
     void main(){ vec3 c=texture(t,vUv).rgb+texture(b,vUv).rgb*.40; c=tm(c*uExp*.92); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.08); c=mix(c,c*vec3(.86,1.,1.06)+vec3(.004,.012,.018),pow(1.-l,3.)*.85);
       c+=(h21(gl_FragCoord.xy+fract(uSd)*917.)+h21(gl_FragCoord.yx+fract(uSd)*331.)-1.)*(1.35/255.); o=vec4(c*(1.-uBlack),1.); }`,
    { t: { value: null }, b: { value: null }, uExp: { value: 1 }, uSd: { value: 0 }, uBlack: { value: 0 } });
  return { u, sky, land, hdr: new Hdr(), out, b };
};
export const drawCity = (w: W, s: CityState, r: THREE.WebGLRenderer, pw: number, ph: number) => {
  const { u, hdr } = w;
  hdr.size(pw, ph);
  aim(u, s.view, s.sky, pw, ph);
  u.uOn.value = s.on;
  u.uDome.value = s.dome;
  w.b.forEach((b, i) => {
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
  r.setRenderTarget(hdr.main);
  r.clear();
  r.render(w.sky, dummyCam);
  r.render(w.land, dummyCam);
  const bl = hdr.bloom(r, 0.03);
  const o = (w.out.material as THREE.ShaderMaterial).uniforms;
  o.t.value = hdr.main.texture;
  o.b.value = bl;
  o.uExp.value = s.sky.exposure ?? 2;
  o.uSd.value = s.sky.t;
  o.uBlack.value = s.black ?? 0;
  runPass(r, w.out, null);
};
