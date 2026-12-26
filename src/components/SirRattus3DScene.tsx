import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useQuestStore } from '../store';

/*
  Sir Rattus v3 - cartoon-animated procedural rat as a living Da Vinci ink sketch.
  Faces +X, +Y up, right side (+Z) toward camera.
  Legs use 2-bone IK on a walk-cycle foot path (stance / swing) for real leg motion.
*/

// x, centreY, radiusY, radiusZ  (rump -> nose tip)
const STATIONS: number[][] = [
  [-0.80, 0.50, 0.03, 0.03],
  [-0.72, 0.52, 0.14, 0.13],
  [-0.58, 0.55, 0.28, 0.25],
  [-0.38, 0.57, 0.35, 0.31],
  [-0.15, 0.55, 0.33, 0.29],
  [0.10, 0.54, 0.31, 0.27],
  [0.32, 0.57, 0.28, 0.24],
  [0.50, 0.62, 0.22, 0.19],
  [0.64, 0.66, 0.23, 0.20],
  [0.78, 0.65, 0.22, 0.20],
  [0.90, 0.62, 0.18, 0.17],
  [1.00, 0.58, 0.13, 0.12],
  [1.08, 0.55, 0.10, 0.09],
  [1.15, 0.535, 0.075, 0.065],
  [1.20, 0.525, 0.05, 0.045],
  [1.23, 0.52, 0.025, 0.024],
  [1.245, 0.52, 0.0, 0.0],
];

const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

function sampleStations(s: number): number[] {
  const n = STATIONS.length;
  const i = Math.min(n - 2, Math.max(0, Math.floor(s)));
  const t = s - i;
  const out: number[] = [];
  for (let k = 0; k < 4; k++) {
    out.push(cr(STATIONS[Math.max(i - 1, 0)][k], STATIONS[i][k], STATIONS[i + 1][k], STATIONS[Math.min(i + 2, n - 1)][k], t));
  }
  return out;
}

const PROFILE: number[][] = [];
for (let i = 0; i <= 300; i++) PROFILE.push(sampleStations((i / 300) * (STATIONS.length - 1)));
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
    score += new THREE.Vector3().fromBufferAttribute(p, i).sub(c).dot(new THREE.Vector3().fromBufferAttribute(n, i));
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
  const rings = 110, seg = 36;
  const pos: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const [x, cy, ry, rz] = sampleStations((r / rings) * (STATIONS.length - 1));
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const belly = Math.sin(a) < 0 ? 0.9 : 1;
      pos.push(x, cy + ry * Math.sin(a) * belly, rz * Math.cos(a));
    }
  }
  return finishGeometry(pos, ringIndices(rings, seg));
}

const TAIL_BASE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.74, 0.50, 0),
  new THREE.Vector3(-0.95, 0.42, 0),
  new THREE.Vector3(-1.30, 0.30, 0),
  new THREE.Vector3(-1.68, 0.25, 0),
  new THREE.Vector3(-2.02, 0.32, 0),
]);
const TAIL_RINGS = 56, TAIL_SEG = 10;
const TAIL_PTS: THREE.Vector3[] = [];
for (let r = 0; r <= TAIL_RINGS; r++) TAIL_PTS.push(TAIL_BASE.getPointAt(r / TAIL_RINGS));

function tailPositions(t: number, amp: number, phase: number, out: number[] | Float32Array) {
  const centers: THREE.Vector3[] = [];
  for (let r = 0; r <= TAIL_RINGS; r++) {
    const u = r / TAIL_RINGS;
    const p = TAIL_PTS[r].clone();
    p.z += Math.sin(t * 2.4 - u * 4.5 + phase * 6.28) * 0.13 * u * (0.6 + amp * 0.8);
    p.y += Math.sin(t * 1.9 - u * 3.5 + 1.0) * 0.04 * u + Math.sin(phase * 12.56 - u * 3) * 0.03 * u * amp;
    centers.push(p);
  }
  let o = 0;
  const up = new THREE.Vector3(0, 1, 0);
  for (let r = 0; r <= TAIL_RINGS; r++) {
    const a = centers[Math.max(r - 1, 0)], b = centers[Math.min(r + 1, TAIL_RINGS)];
    const T = b.clone().sub(a).normalize();
    const N = new THREE.Vector3().crossVectors(T, up).normalize();
    const B = new THREE.Vector3().crossVectors(T, N).normalize();
    const u = r / TAIL_RINGS;
    const rad = 0.042 * (1 - u) + 0.006;
    for (let j = 0; j < TAIL_SEG; j++) {
      const ang = (j / TAIL_SEG) * Math.PI * 2;
      const cs = Math.cos(ang) * rad, sn = Math.sin(ang) * rad;
      out[o++] = centers[r].x + N.x * cs + B.x * sn;
      out[o++] = centers[r].y + N.y * cs + B.y * sn;
      out[o++] = centers[r].z + N.z * cs + B.z * sn;
    }
  }
}

function ellipsoid(rx: number, ry: number, rz: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 28, 20);
  g.scale(rx, ry, rz);
  return g;
}

function limb(rTop: number, rBot: number, len: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, 16, 4);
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
uniform vec3 uBase; uniform vec3 uBack; uniform vec3 uInk; uniform vec3 uLight; uniform float uPx;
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
  float shade = clamp((1.0 - l) * 0.95, 0.0, 1.0);
  shade += pow(1.0 - max(dot(n, normalize(vV)), 0.0), 2.5) * 0.30;
  vec2 p = gl_FragCoord.xy / uPx;
  p += (vnoise(p * 0.03) - 0.5) * 7.0;
  float ink = 0.0;
  ink = max(ink, hatch(p, 0.785, 5.5, clamp((shade - 0.40) * 1.7, 0.0, 0.5)));
  ink = max(ink, hatch(p, -0.785, 5.5, clamp((shade - 0.60) * 1.7, 0.0, 0.5)));
  ink = max(ink, hatch(p, 0.18, 4.0, clamp((shade - 0.80) * 2.0, 0.0, 0.6)));
  vec3 col = mix(gl_FrontFacing ? uBase : uBack, uInk, ink * 0.88);
  col *= 0.96 + 0.06 * vnoise(p * 0.6);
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
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Leg = {
  upper: THREE.Group; lower: THREE.Group; foot: THREE.Group;
  hip: THREE.Vector3; l1: number; l2: number; kneeSign: number;
  off: number; rest: number;
};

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
          uBack: { value: new THREE.Vector3(...base) },
          uInk: { value: INK },
          uLight: { value: lightVec },
          uPx: { value: dpr },
        },
      });
    const fur = mkHatch([0.97, 0.95, 0.90]);
    const pink = mkHatch([0.95, 0.76, 0.74]);
    const cloth = mkHatch([0.82, 0.57, 0.21]);
    (cloth.uniforms.uBack.value as THREE.Vector3).set(0.50, 0.13, 0.11);
    const outlineMat = new THREE.ShaderMaterial({
      vertexShader: OUTLINE_VERT,
      fragmentShader: OUTLINE_FRAG,
      side: THREE.BackSide,
      uniforms: { uThick: { value: 0.012 }, uInk: { value: INK } },
    });
    const inkBasic = new THREE.MeshBasicMaterial({ color: 0x15100c });
    const white = new THREE.MeshBasicMaterial({ color: 0xfaf6ea });
    const gold = new THREE.MeshBasicMaterial({ color: 0xd9a826 });
    const noseMat = new THREE.MeshBasicMaterial({ color: 0xd98a86 });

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

    const tailArr: number[] = [];
    tailPositions(0, 0, 0, tailArr);
    const tailGeo = finishGeometry(tailArr, ringIndices(TAIL_RINGS, TAIL_SEG));
    geos.push(tailGeo);
    const tailMesh = new THREE.Mesh(tailGeo, fur);
    tailMesh.add(new THREE.Mesh(tailGeo, outlineMat));
    rat.add(tailMesh);

    const ears: THREE.Mesh[] = [];
    const eyes: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const ear = solid(ellipsoid(0.10, 0.13, 0.024), fur, rat);
      ear.position.set(0.62, 0.90, s * 0.16);
      ear.rotation.set(0, -0.45 * s, 0.25);
      const inner = new THREE.Mesh(ellipsoid(0.07, 0.095, 0.02), pink);
      geos.push(inner.geometry);
      inner.position.set(0.005, -0.008, s * 0.012);
      ear.add(inner);
      ears.push(ear);

      const eye = solid(ellipsoid(0.036, 0.043, 0.024), inkBasic, rat, false);
      eye.position.set(0.86, 0.70, s * 0.165);
      eye.rotation.y = -0.3 * s;
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), white);
      geos.push(glint.geometry);
      glint.position.set(0.014, 0.017, s * 0.018);
      eye.add(glint);
      eyes.push(eye);

      const pad = solid(ellipsoid(0.085, 0.06, 0.055), fur, rat);
      pad.position.set(0.98, 0.56, s * 0.075);

      const wh: number[] = [];
      [-0.10, -0.035, 0.03, 0.095].forEach((dy, k) => {
        wh.push(1.08, 0.545 + k * 0.012, s * 0.09, 0.90, 0.55 + dy, s * 0.42);
      });
      const wg = new THREE.BufferGeometry();
      wg.setAttribute('position', new THREE.Float32BufferAttribute(wh, 3));
      geos.push(wg);
      rat.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x15100c })));

      const tooth = new THREE.Mesh(ellipsoid(0.011, 0.03, 0.011), white);
      geos.push(tooth.geometry);
      tooth.position.set(1.205, 0.488, s * 0.012);
      rat.add(tooth);
    }
    const nose = solid(ellipsoid(0.042, 0.036, 0.038), noseMat, rat, true);
    nose.position.set(1.235, 0.52, 0);

    const ring = new THREE.TorusGeometry(0.04, 0.008, 10, 24);
    geos.push(ring);
    const earring = new THREE.Mesh(ring, gold);
    earring.position.set(0.62, 0.745, 0.185);
    rat.add(earring);

    const legs: Leg[] = [];
    const addLeg = (hx: number, hy: number, hz: number, hind: boolean, off: number) => {
      const l1 = hind ? 0.22 : 0.20, l2 = hind ? 0.22 : 0.20;
      const upper = new THREE.Group();
      upper.position.set(hx, hy, hz);
      solid(limb(hind ? 0.09 : 0.065, hind ? 0.055 : 0.046, l1), fur, upper);
      const hipBall = solid(new THREE.SphereGeometry(hind ? 0.085 : 0.06, 14, 10), fur, upper);
      hipBall.position.set(0, 0, 0);
      const lower = new THREE.Group();
      lower.position.set(0, -l1, 0);
      upper.add(lower);
      const knee = solid(new THREE.SphereGeometry(hind ? 0.05 : 0.04, 12, 8), fur, lower);
      knee.position.set(0, 0, 0);
      solid(limb(hind ? 0.052 : 0.044, 0.034, l2), fur, lower);
      const foot = new THREE.Group();
      foot.position.set(0, -l2, 0);
      lower.add(foot);
      const fl = hind ? 0.14 : 0.075;
      const sole = solid(ellipsoid(fl, 0.03, hind ? 0.045 : 0.04), fur, foot);
      sole.position.set(fl * 0.6, -0.025, 0);
      for (let k = -1; k <= 1; k++) {
        const toe = solid(ellipsoid(0.028, 0.02, 0.014), fur, foot, false);
        toe.position.set(fl * 1.5, -0.03, k * 0.026);
      }
      rat.add(upper);
      legs.push({ upper, lower, foot, hip: upper.position.clone(), l1, l2, kneeSign: hind ? 1 : -1, off, rest: hind ? 0.10 : 0.04 });
    };
    addLeg(0.30, 0.40, -0.17, false, 0.25);
    addLeg(0.30, 0.40, 0.17, false, 0.75);
    addLeg(-0.44, 0.40, -0.21, true, 0.0);
    addLeg(-0.44, 0.40, 0.21, true, 0.5);

    const NU = 36, NV = 26;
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
    rat.add(new THREE.Mesh(capeGeo, cloth));

    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), gold);
    geos.push(clasp.geometry);
    clasp.position.set(0.50, 0.395, 0);
    rat.add(clasp);

    const updateCape = (t: number, amp: number, phase: number) => {
      let o = 0;
      for (let vi = 0; vi < NV; vi++) {
        const v = vi / (NV - 1);
        const maxPhi = 1.35 + 0.95 * Math.pow(Math.max(0, 1 - v * 4), 2);
        for (let ui = 0; ui < NU; ui++) {
          const u = (2 * ui) / (NU - 1) - 1;
          const phi = u * maxPhi;
          const pointed = 1 - 0.32 * Math.abs(u) - 0.05 * Math.cos(u * 9.42);
          const x = 0.46 - 1.05 * v * pointed;
          const [, cy, ry, rz] = profileAtX(x);
          const k = 1.10 + 0.55 * v * v + 0.16 * Math.pow(1 - v, 4);
          const wide = 1 + 0.55 * v;
          const fold = 1 + 0.05 * v * Math.sin(u * 14 + t * 0.9);
          const wave = Math.sin(t * 2.6 + v * 5 + u * 3) * (0.012 + 0.03 * amp) * v;
          const streamX = -0.10 * v * v * (0.4 + amp) * (0.7 + 0.3 * Math.sin(phase * 12.56 + v * 2));
          const streamY = (0.04 + 0.10 * amp) * v * v;
          capePos[o++] = x + streamX + wave * 0.5;
          capePos[o++] = cy + ry * k * fold * Math.cos(phi) + streamY + wave;
          capePos[o++] = rz * k * wide * fold * Math.sin(phi) + wave * (u > 0 ? 1 : -1) * 0.8;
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
    const shadowGeo = new THREE.PlaneGeometry(3.0, 0.9);
    shadowGeo.rotateX(-Math.PI / 2);
    geos.push(shadowGeo);
    const shadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shadow.position.set(0.1, 0.004, 0);
    root.add(shadow);

    rat.position.x = -0.3;
    shadow.position.x = -0.2;
    root.scale.setScalar(1.25);
    root.position.set(0, -1.0, 0);

    const solveLeg = (L: Leg, tx: number, ty: number, footRot: number) => {
      const dx = tx - L.hip.x, dy = ty - L.hip.y;
      const d = clamp(Math.hypot(dx, dy), Math.abs(L.l1 - L.l2) + 0.01, L.l1 + L.l2 - 0.005);
      const base = Math.atan2(dy, dx);
      const a = Math.acos(clamp((L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d), -1, 1));
      const th1 = base + L.kneeSign * a;
      const kx = L.l1 * Math.cos(th1), ky = L.l1 * Math.sin(th1);
      const th2 = Math.atan2(dy - ky, dx - kx);
      L.upper.rotation.z = th1 + Math.PI / 2;
      L.lower.rotation.z = th2 - th1;
      L.foot.rotation.z = footRot - (th2 + Math.PI / 2);
    };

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
    const STANCE = 0.6;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
      last = now;
      const t = now / 1000;
      const st = useQuestStore.getState();
      const prog = st.scrollProgress;
      const dp = Math.abs(prog - prevProgress);
      prevProgress = prog;

      phase += dp * 12;
      const speed = dp / dt;
      amp = damp(amp, Math.min(1, speed * 7), 7, dt);

      const nx = (st.mousePos.x / W()) * 2 - 1;
      const ny = -(st.mousePos.y / H()) * 2 + 1;
      px = damp(px, nx, 4, dt);
      py = damp(py, ny, 4, dt);
      lx = damp(lx, nx * 1.6, 5, dt);
      ly = damp(ly, 0.5 + ny * 1.2, 5, dt);
      lightVec.set(lx, ly, 1);

      yaw = damp(yaw, -0.5 + px * 0.3 + Math.sin(prog * Math.PI * 2) * 0.12, 3, dt);
      root.rotation.y = yaw;
      root.position.x = 0.45 + (prog - 0.5) * 0.8;

      const cyc = phase % 1;
      const w = Math.PI * 2;
      const bob = (0.5 + 0.5 * Math.cos(cyc * w * 2)) * 0.03 * amp;
      const breath = Math.sin(t * 1.7) * 0.01 * (1 - amp * 0.5);
      rat.position.y = bob;
      rat.rotation.x = Math.sin(cyc * w) * 0.04 * amp;
      rat.rotation.y = Math.sin(cyc * w) * 0.06 * amp;
      rat.rotation.z = Math.cos(cyc * w * 2) * 0.025 * amp + py * 0.03 - 0.01 * amp;
      const squash = Math.cos(cyc * w * 2) * 0.03 * amp;
      bodyMesh.scale.set(1 - squash * 0.5, 1 + breath + squash, 1 + breath + squash);

      const stride = 0.34 * amp;
      for (const L of legs) {
        const c = (cyc + L.off) % 1;
        let fx: number, lift: number, rot: number;
        if (c < STANCE) {
          const s = c / STANCE;
          fx = stride * (0.5 - s);
          lift = 0;
          rot = 0;
        } else {
          const s = (c - STANCE) / (1 - STANCE);
          const e = s * s * (3 - 2 * s);
          fx = stride * (-0.5 + e);
          lift = Math.sin(Math.PI * s) * 0.10 * amp;
          rot = -0.5 * Math.sin(Math.PI * s) * amp + 0.25 * Math.sin(Math.PI * Math.min(1, s * 2)) * amp;
        }
        solveLeg(L, L.hip.x + L.rest + fx, 0.045 - rat.position.y + lift, rot);
      }

      tailPositions(t, amp, cyc, tailGeo.attributes.position.array as Float32Array);
      tailGeo.attributes.position.needsUpdate = true;
      tailGeo.computeVertexNormals();

      const twitch = Math.pow(Math.max(0, Math.sin(t * 0.7)), 20);
      ears.forEach((e, i) => {
        e.rotation.z = 0.25 + Math.sin(t * 9 + i) * 0.1 * twitch + Math.sin(cyc * w * 2) * 0.05 * amp;
      });
      const blink = (t % 3.8) < 0.12 ? 0.1 : 1;
      eyes.forEach((e) => e.scale.y = damp(e.scale.y, blink, 40, dt));
      const sniff = 1 + Math.sin(t * 13) * 0.08 * (1 - amp);
      nose.scale.set(sniff, sniff, sniff);

      updateCape(t, amp, cyc);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geos.forEach((g) => g.dispose());
      [fur, pink, cloth, outlineMat, inkBasic, white, gold, noseMat].forEach((m) => m.dispose());
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none z-10" />;
};
