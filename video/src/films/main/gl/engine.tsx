// One shared WebGL2 renderer for every 3D set of the film. A set loads its assets once per tab (delayRender holds the
// frame until they are there), draws into the shared renderer, and the result is copied into the view's own canvas.
import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile } from 'remotion';
import * as THREE from 'three';

let shared: THREE.WebGLRenderer | null = null;
export const renderer = () => {
  if (!shared) {
    shared = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    shared.setClearColor(0x000000, 0);
    shared.toneMapping = THREE.NoToneMapping;
    shared.outputColorSpace = THREE.LinearSRGBColorSpace; // the sets encode sRGB themselves in their last pass
    shared.autoClear = false;
  }
  return shared;
};

/** Wait until the GPU has really done the work so far. Without it a heavy frame (48 sub-renders at 2K) is still running when Chrome
 *  rasters the page, and Chrome then repeats one raster tile over the whole picture. */
const px1 = new Uint8Array(4);
export const settle = (r: THREE.WebGLRenderer) => { const g = r.getContext() as WebGL2RenderingContext; r.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px1); };

const worlds = new Map<string, unknown>();
const loading = new Map<string, Promise<unknown>>();
const getWorld = (id: string, load: () => Promise<unknown>) => {
  if (!loading.has(id)) loading.set(id, load().then((w) => (worlds.set(id, w), w)));
  return loading.get(id) as Promise<unknown>;
};

export function Set3D<W, S>({ id, load, draw, state, width = 1920, height = 1080, ss = 1, style }: {
  id: string;
  load: () => Promise<W>;
  draw: (w: W, s: S, r: THREE.WebGLRenderer, pw: number, ph: number) => void;
  state: S;
  width?: number;
  height?: number;
  ss?: number;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(worlds.has(id));
  const [handle] = useState(() => (worlds.has(id) ? null : delayRender(`set ${id}`, { timeoutInMilliseconds: 90000 })));
  const key = JSON.stringify(state);
  useEffect(() => {
    if (!ready) getWorld(id, load as () => Promise<unknown>).then(() => setReady(true)).catch((e) => cancelRender(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    if (!ready) return;
    const r = renderer();
    const dpr = window.devicePixelRatio || 1;
    const pw = Math.round(width * dpr * ss);
    const ph = Math.round(height * dpr * ss);
    const c = ref.current;
    if (!c) return;
    if (c.width !== pw) c.width = pw;
    if (c.height !== ph) c.height = ph;
    r.setPixelRatio(1);
    r.setSize(pw, ph, false);
    draw(worlds.get(id) as W, state, r, pw, ph);
    settle(r);
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    g.clearRect(0, 0, pw, ph);
    g.drawImage(r.domElement, 0, 0, pw, ph);
    if (handle !== null) continueRender(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready, width, height, ss]);
  return (
    <AbsoluteFill style={style}>
      <canvas ref={ref} style={{ width, height, display: 'block' }} />
    </AbsoluteFill>
  );
}

export const bin = async (p: string) => new Float32Array(await (await fetch(staticFile(p))).arrayBuffer());
export const tex = (p: string, o: { mip?: boolean; repeat?: boolean; aniso?: number; linear?: boolean; nearest?: boolean } = {}) =>
  new THREE.TextureLoader().loadAsync(staticFile(p)).then((t) => {
    t.colorSpace = THREE.NoColorSpace;
    t.generateMipmaps = o.mip ?? true;
    t.minFilter = o.nearest ? THREE.NearestFilter : (o.mip ?? true) ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    t.magFilter = o.nearest ? THREE.NearestFilter : THREE.LinearFilter;
    if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = o.aniso ?? 8;
    return t;
  });

const FS_VERT = `out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const quadGeo = new THREE.BufferGeometry();
quadGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export const pass = (frag: string, uniforms: Record<string, THREE.IUniform>, o: Partial<THREE.ShaderMaterialParameters> = {}) => {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FS_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...o });
  const mesh = new THREE.Mesh(quadGeo, m);
  mesh.frustumCulled = false;
  return mesh;
};
const cam = new THREE.Camera();
const one = new THREE.Scene();
export const runPass = (r: THREE.WebGLRenderer, mesh: THREE.Mesh, target: THREE.WebGLRenderTarget | null, clear = true) => {
  one.children.length = 0;
  one.children.push(mesh);
  r.setRenderTarget(target);
  if (clear) r.clear();
  r.render(one, cam);
};
export const dummyCam = cam;

// HDR target + bloom chain, sized to the view
export class Hdr {
  w = 0;
  h = 0;
  main!: THREE.WebGLRenderTarget;
  mirror!: THREE.WebGLRenderTarget;
  chain: THREE.WebGLRenderTarget[] = [];
  down = pass(
    `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float th;
     void main(){ vec3 c=vec3(0.); float w=0.; for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){ vec2 d=vec2(float(x),float(y))-.5; float k=exp(-dot(d,d)*.45); c+=min(texture(t,vUv+d*px).rgb,vec3(24.))*k; w+=k;} c/=w; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(th*.6,th*1.6+1e-5,l),1.); }`,
    { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } },
  );
  up = pass(
    `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float g;
     void main(){ vec3 c=texture(t,vUv).rgb*4.; c+=2.*(texture(t,vUv+vec2(px.x,0.)).rgb+texture(t,vUv-vec2(px.x,0.)).rgb+texture(t,vUv+vec2(0.,px.y)).rgb+texture(t,vUv-vec2(0.,px.y)).rgb); c+=texture(t,vUv+px).rgb+texture(t,vUv-px).rgb+texture(t,vUv+vec2(px.x,-px.y)).rgb+texture(t,vUv+vec2(-px.x,px.y)).rgb; o=vec4(c/16.*g,1.); }`,
    { t: { value: null }, px: { value: new THREE.Vector2() }, g: { value: 1 } },
    { blending: THREE.AdditiveBlending, transparent: true },
  );
  size(w: number, h: number, mirror = false) {
    if (this.w === w && this.h === h && (!mirror || this.mirror)) return;
    this.main?.dispose();
    this.mirror?.dispose();
    this.chain.forEach((c) => c.dispose());
    const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    this.main = new THREE.WebGLRenderTarget(w, h, { ...o, samples: 4, depthBuffer: true });
    if (mirror) this.mirror = new THREE.WebGLRenderTarget(Math.round(w * 0.75), Math.round(h * 0.75), { ...o, samples: 4, depthBuffer: true });
    this.chain = [];
    let a = w;
    let b = h;
    for (let i = 0; i < 6; i++) {
      a = Math.max(2, Math.round(a / 2));
      b = Math.max(2, Math.round(b / 2));
      this.chain.push(new THREE.WebGLRenderTarget(a, b, { ...o, depthBuffer: false }));
    }
    this.w = w;
    this.h = h;
  }
  bloom(r: THREE.WebGLRenderer, th: number) {
    const d = (this.down.material as THREE.ShaderMaterial).uniforms;
    const u = (this.up.material as THREE.ShaderMaterial).uniforms;
    let src: THREE.WebGLRenderTarget = this.main;
    this.chain.forEach((c, i) => {
      d.t.value = src.texture;
      d.px.value.set(1 / src.width, 1 / src.height);
      d.th.value = i === 0 ? th : 0;
      runPass(r, this.down, c);
      src = c;
    });
    for (let i = this.chain.length - 1; i > 0; i--) {
      const s = this.chain[i];
      u.t.value = s.texture;
      u.px.value.set(1 / s.width, 1 / s.height);
      u.g.value = 0.85;
      runPass(r, this.up, this.chain[i - 1], false);
    }
    return this.chain[0].texture;
  }
}
