import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';

/*
  Sir Rattus - procedural 3D rat rendered as a living Da Vinci ink sketch.
  Smooth lofted anatomy + hatching shader + inverted-hull ink outline.
  Faces +X, +Y up. Right side (+Z) faces the camera.
*/

// x, centreY, radiusY, radiusZ  (tail-end of body -> nose tip)
const STATIONS: number[][] = [
  [-0.92, 0.50, 0.03, 0.03],
  [-0.80, 0.51, 0.20, 0.19],
  [-0.62, 0.52, 0.32, 0.29],
  [-0.40, 0.52, 0.36, 0.32],
  [-0.12, 0.52, 0.33, 0.29],
  [0.16, 0.54, 0.31, 0.27],
  [0.44, 0.58, 0.29, 0.25],
  [0.64, 0.64, 0.22, 0.19],
  [0.82, 0.68, 0.23, 0.20],
  [1.00, 0.66, 0.17, 0.14],
  [1.18, 0.62, 0.10, 0.085],
  [1.33, 0.58, 0.05, 0.045],
  [1.41, 0.56, 0.022, 0.022],
  [1.44, 0.56, 0.0, 0.0],
];

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

function sampleStations(s: number): number[] {
  const n = STATIONS.length;
  const i = Math.min(n - 2, Math.max(0, Math.floor(s)));
  const t = s - i;
  const out: number[] = [];
  for (let k = 0; k < 4; k++) {
    const a = STATIONS[Math.max(i - 1, 0)][k];
    const b = STATIONS[i][k];
    const c = STATIONS[i + 1][k];
    const d = STATIONS[Math.min(i + 2, n - 1)][k];
    out.push(cr(a, b, c, d, t));
  }
  return out;
}

const PROFILE: number[][] = [];
for (let i = 0; i <= 240; i++) PROFILE.push(sampleStations((i / 240) * (STATIONS.length - 1)));
function profileAtX(x: number): number[] {
  for (let i = 0; i < PROFILE.length - 1; i++) {
    if (PROFILE[i + 1][0] >= x) {
      const a = PROFILE[i], b = PROFILE[i + 1];
      const t = (x - a[0]) / Math.max(1e-6, b[0] - a[0]);
      return a.map((v, k) => v + (b[k] - v) * t);
    }
  }
  return PROFILE[PROFILE.length - 1];
}

function finishGeometry(pos: number[], idx: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const p = g.getAttribute('position'), n = g.getAttribute('normal');
  const c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) c.add(new THREE.Vector3().fromBufferAttribute(p, i));
  c.divideScalar(p.count);
  let score = 0;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i).sub(c);
    score += v.dot(new THREE.Vector3().fromBufferAttribute(n, i));
  }
  if (score < 0) {
    const ix = g.getIndex()!;
    for (let i = 0; i < ix.count; i += 3) {
      const t = ix.getX(i + 1);
      ix.setX(i + 1, ix.getX(i + 2));
      ix.setX(i + 2, t);
    }
    g.computeVertexNormals();
  }
  return g;
}

function ringIndices(rings: number, seg: number): number[] {
  const idx: number[] = [];
  for (let r = 0; r < rings; r++) {
    for (let j = 0; j < seg; j++) {
      const j2 = (j + 1) % seg;
      const a = r * seg + j, b = (r + 1) * seg + j, c = r * seg + j2, d = (r + 1) * seg + j2;
      idx.push(a, b, c, c, b, d);
    }
  }
  return idx;
}

function buildBody(): THREE.BufferGeometry {
  const rings = 96, seg = 32;
  const pos: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const [x, cy, ry, rz] = sampleStations((r / rings) * (STATIONS.length - 1));
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const belly = Math.sin(a) < 0 ? 0.92 : 1;
      pos.push(x, cy + ry * Math.sin(a) * belly, rz * Math.cos(a));
    }
  }
  return finishGeometry(pos, ringIndices(rings, seg));
}

function buildTail(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.84, 0.50, 0),
    new THREE.Vector3(-1.05, 0.40, 0.03),
    new THREE.Vector3(-1.42, 0.27, 0.10),
    new THREE.Vector3(-1.82, 0.22, -0.06),
    new THREE.Vector3(-2.18, 0.30, -0.02),
  ]);
  const rings = 64, seg = 10;
  const frames = curve.computeFrenetFrames(rings, false);
  const pos: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const p = curve.getPointAt(t);
    const rad = 0.045 * (1 - t) + 0.007;
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const n = frames.normals[r], b = frames.binormals[r];
      pos.push(
        p.x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * rad,
        p.y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * rad,
        p.z + (n.z * Math.cos(a) + b.z * Math.sin(a)) * rad
      );
    }
  }
  return finishGeometry(pos, ringIndices(rings, seg));
}

function ellipsoid(rx: number, ry: number, rz: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 28, 20);
  g.scale(rx, ry, rz);
  return g;
}

function tube(rTop: number, rBot: number, len: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, 18, 6);
  g.translate(0, -len / 2, 0);
  return g;
}

const HATCH_VERT = `
varying vec3 vN; varying vec3 vV;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const HATCH_FRAG = `
precision highp float;
uniform vec3 uBase; uniform vec3 uInk; uniform vec3 uLight; uniform float uPx;
varying vec3 vN; varying vec3 vV;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y);
}
float hatch(vec2 p, float ang, float spacing, float w){
  float d = (p.x*cos(ang) + p.y*sin(ang)) / spacing;
  float f = abs(fract(d) - 0.5) * 2.0;
  float aa = fwidth(d) * 2.0 + 0.02;
  return 1.0 - smoothstep(w, w + aa, f);
}
void main(){
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float l = dot(n, normalize(uLight)) * 0.5 + 0.5;
  float shade = clamp(1.0 - l, 0.0, 1.0);
  shade += pow(1.0 - max(dot(n, normalize(vV)), 0.0), 2.5) * 0.35;
  vec2 p = gl_FragCoord.xy / uPx;
  p += (vnoise(p * 0.03) - 0.5) * 7.0;
  float ink = 0.0;
  ink = max(ink, hatch(p, 0.785, 5.0, clamp((shade - 0.30) * 1.8, 0.0, 0.55)));
  ink = max(ink, hatch(p, -0.785, 5.0, clamp((shade - 0.52) * 1.8, 0.0, 0.55)));
  ink = max(ink, hatch(p, 0.18, 4.0, clamp((shade - 0.74) * 2.0, 0.0, 0.6)));
  vec3 col = mix(uBase, uInk, ink * 0.88);
  col *= 0.95 + 0.07 * vnoise(p * 0.6);
  col += vec3(0.05, 0.03, 0.0) * l;
  gl_FragColor = vec4(col, 1.0);
}`;

const OUTLINE_VERT = `
uniform float uThick;
void main(){
  vec3 p = position + normal * uThick;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const OUTLINE_FRAG = `
uniform vec3 uInk;
void main(){ gl_FragColor = vec4(uInk, 1.0); }`;

const damp = (cur: number, target: number, k: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-k * dt));

export const SirRattus3DScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const W = () => Math.max(1, container.clientWidth);
    const H = () => Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, W() / H(), 0.1, 100);
    camera.position.set(0, 0.1, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W(), H());
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const INK = new THREE.Vector3(0.09, 0.07, 0.055);
    const lightVec = new THREE.Vector3(0.5, 0.9, 1);
    const mkHatch = (base: [number, number, number]) =>
      new THREE.ShaderMaterial({
        vertexShader: HATCH_VERT,
        fragmentShader: HATCH_FRAG,
        side: THREE.DoubleSide,
        uniforms: {
          uBase: { value: new THREE.Vector3(...base) },
          uInk: { value: INK },
          uLight: { value: lightVec },
          uPx: { value: dpr },
        },
      });
    const fur = mkHatch([0.96, 0.94, 0.88]);
    const cloth = mkHatch([0.80, 0.55, 0.20]);
    const outlineMat = new THREE.ShaderMaterial({
      vertexShader: OUTLINE_VERT,
      fragmentShader: OUTLINE_FRAG,
      side: THREE.BackSide,
      uniforms: { uThick: { value: 0.013 }, uInk: { value: INK } },
    });
    const inkBasic = new THREE.MeshBasicMaterial({ color: 0x15100c });
    const gold = new THREE.MeshBasicMaterial({ color: 0xd9a826 });

    const root = new THREE.Group();
    const rat = new THREE.Group();
    root.add(rat);
    scene.add(root);

    const geos: THREE.BufferGeometry[] = [];
    const solid = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, outline = true) => {
      geos.push(g);
      const mesh = new THREE.Mesh(g, m);
      parent.add(mesh);
      if (outline) mesh.add(new THREE.Mesh(g, outlineMat));
      return mesh;
    };

    const bodyMesh = solid(buildBody(), fur, rat);
    const tailGroup = new THREE.Group();
    tailGroup.position.set(-0.84, 0.5, 0);
    const tailGeo = buildTail();
    tailGeo.translate(0.84, -0.5, 0);
    solid(tailGeo, fur, tailGroup);
    rat.add(tailGroup);

    for (const s of [-1, 1]) {
      const ear = solid(ellipsoid(0.075, 0.115, 0.03), fur, rat);
      ear.position.set(0.74, 0.90, s * 0.15);
      ear.rotation.set(s * 0.35, 0, s * -0.25);
      const eye = solid(ellipsoid(0.026, 0.026, 0.02), inkBasic, rat, false);
      eye.position.set(1.0, 0.72, s * 0.118);
      const wh: number[] = [];
      for (let k = 0; k < 3; k++) {
        const dy = (k - 1) * 0.045;
        wh.push(1.30, 0.595 + dy * 0.4, s * 0.04, 1.12, 0.62 + dy, s * 0.30);
      }
      const wg = new THREE.BufferGeometry();
      wg.setAttribute('position', new THREE.Float32BufferAttribute(wh, 3));
      geos.push(wg);
      rat.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x15100c })));
    }
    const nose = solid(ellipsoid(0.035, 0.03, 0.03), inkBasic, rat, false);
    nose.position.set(1.43, 0.56, 0);

    const ring = new THREE.TorusGeometry(0.045, 0.009, 10, 24);
    geos.push(ring);
    const earring = new THREE.Mesh(ring, gold);
    earring.position.set(0.74, 0.83, 0.17);
    earring.rotation.y = Math.PI / 2;
    rat.add(earring);

    type Leg = { g: THREE.Group; base: THREE.Vector3; off: number; amp: number };
    const legs: Leg[] = [];
    const addLeg = (x: number, y: number, z: number, hind: boolean, off: number) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      if (hind) {
        solid(tube(0.075, 0.032, 0.36), fur, g);
        const foot = solid(ellipsoid(0.15, 0.03, 0.05), fur, g);
        foot.position.set(0.08, -0.34, 0);
      } else {
        solid(tube(0.06, 0.032, 0.38), fur, g);
        const paw = solid(ellipsoid(0.08, 0.028, 0.045), fur, g);
        paw.position.set(0.04, -0.37, 0);
      }
      rat.add(g);
      legs.push({ g, base: g.position.clone(), off, amp: hind ? 0.5 : 0.45 });
    };
    addLeg(0.50, 0.40, -0.17, false, 0);
    addLeg(0.50, 0.40, 0.17, false, Math.PI);
    addLeg(-0.42, 0.38, 0.20, true, Math.PI * 0.5);
    addLeg(-0.42, 0.38, -0.20, true, Math.PI * 1.5);

    const NU = 30, NV = 18;
    const capePos = new Float32Array(NU * NV * 3);
    const capeGeo = new THREE.BufferGeometry();
    capeGeo.setAttribute('position', new THREE.BufferAttribute(capePos, 3));
    const ci: number[] = [];
    for (let v = 0; v < NV - 1; v++)
      for (let u = 0; u < NU - 1; u++) {
        const a = v * NU + u, b = a + 1, c = a + NU, d = c + 1;
        ci.push(a, c, b, b, c, d);
      }
    capeGeo.setIndex(ci);
    geos.push(capeGeo);
    const cape = new THREE.Mesh(capeGeo, cloth);
    rat.add(cape);

    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), gold);
    geos.push(clasp.geometry);
    clasp.position.set(0.66, 0.41, 0);
    rat.add(clasp);

    const updateCape = (t: number, amp: number, phase: number) => {
      let o = 0;
      for (let vi = 0; vi < NV; vi++) {
        const v = vi / (NV - 1);
        const x = 0.66 - 1.0 * v;
        const [, cy, ry, rz] = profileAtX(x);
        const k = 1.12 + 0.14 * v * v;
        const maxPhi = 2.6 - 0.55 * v;
        for (let ui = 0; ui < NU; ui++) {
          const phi = -maxPhi + (2 * maxPhi * ui) / (NU - 1);
          const fl = Math.sin(t * 2.2 + v * 4 + phi * 2) * (0.012 + 0.02 * amp) * v;
          const lag = -0.07 * v * amp * (0.6 + 0.4 * Math.sin(phase * 2));
          capePos[o++] = x + lag + fl;
          capePos[o++] = cy + ry * k * Math.cos(phi) + fl * 0.5;
          capePos[o++] = rz * k * Math.sin(phi) + fl;
        }
      }
      capeGeo.attributes.position.needsUpdate = true;
      capeGeo.computeVertexNormals();
    };

    const sc = document.createElement('canvas');
    sc.width = sc.height = 128;
    const sx = sc.getContext('2d')!;
    const grd = sx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, 'rgba(10,8,6,0.55)');
    grd.addColorStop(1, 'rgba(10,8,6,0)');
    sx.fillStyle = grd;
    sx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(sc);
    const shadowGeo = new THREE.PlaneGeometry(3.4, 1.0);
    shadowGeo.rotateX(-Math.PI / 2);
    geos.push(shadowGeo);
    const shadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shadow.position.y = 0.005;
    rat.add(shadow);

    rat.scale.setScalar(1.0);
    root.position.set(0, -0.95, 0);

    const onResize = () => {
      camera.aspect = W() / H();
      camera.updateProjectionMatrix();
      renderer.setSize(W(), H());
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let raf = 0;
    let last = performance.now();
    let phase = 0;
    let amp = 0;
    let prevProgress = useQuestStore.getState().scrollProgress;
    let yaw = -0.5, px = 0, py = 0, lx = 0.5, ly = 0.9;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
      last = now;
      const t = now / 1000;
      const st = useQuestStore.getState();
      const prog = st.scrollProgress;
      const dp = prog - prevProgress;
      prevProgress = prog;

      phase += dp * 260;
      const speed = Math.abs(dp) / dt;
      amp = damp(amp, Math.min(1, speed * 10), 6, dt);

      const nx = (st.mousePos.x / W()) * 2 - 1;
      const ny = -(st.mousePos.y / H()) * 2 + 1;
      px = damp(px, nx, 4, dt);
      py = damp(py, ny, 4, dt);
      lx = damp(lx, nx * 1.6, 5, dt);
      ly = damp(ly, 0.5 + ny * 1.2, 5, dt);
      lightVec.set(lx, ly, 1);

      yaw = damp(yaw, -0.5 + px * 0.3 + Math.sin(prog * Math.PI * 2) * 0.15, 3, dt);
      root.rotation.y = yaw;
      root.position.x = (prog - 0.5) * 1.2;

      const bob = Math.abs(Math.sin(phase)) * 0.025 * amp;
      const breath = Math.sin(t * 1.7) * 0.008;
      rat.position.y = bob;
      rat.rotation.z = Math.sin(phase * 2) * 0.02 * amp + py * 0.04;
      rat.rotation.x = Math.sin(phase) * 0.015 * amp;
      bodyMesh.scale.set(1, 1 + breath, 1 + breath);

      for (const L of legs) {
        const a = phase + L.off;
        L.g.rotation.z = Math.sin(a) * L.amp * amp;
        L.g.position.y = L.base.y + Math.max(0, Math.cos(a)) * 0.035 * amp;
      }
      tailGroup.rotation.y = Math.sin(t * 1.3) * 0.12 + Math.sin(phase) * 0.18 * amp;
      tailGroup.rotation.z = Math.sin(t * 0.9) * 0.04;

      updateCape(t, amp, phase);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geos.forEach((g) => g.dispose());
      [fur, cloth, outlineMat, inkBasic, gold].forEach((m) => m.dispose());
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none z-10" />;
};
