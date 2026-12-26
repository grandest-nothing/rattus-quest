import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { DEFS, NODES, svgOf } from '../assets/ratArt';
import type { ArtNode } from '../assets/ratArt';

const S = 0.01;
const RAD = Math.PI / 180;
type Ctl = { amp: number; phase: number; mx: number; my: number };
type Kind = 'svg' | 'layers' | 'relief' | 'pencil' | 'cross';
type Pose = {
  rot: Record<string, number>;
  scl: Record<string, [number, number]>;
  off: Record<string, [number, number]>;
  rootRot: number;
  rootY: number;
  rootSx: number;
  rootSy: number;
};

const FLAT: Record<string, string> = { 'url(#fur)': '#f7edd4', 'url(#furD)': '#e2d0a8', 'url(#cape)': '#d6a54c', 'url(#lin)': '#7b3328' };

function pencilParts(art: string) {
  const flat = art
    .replace(/url\(#(fur|furD|cape|lin)\)/g, (m) => FLAT[m])
    .replace(/<path[^>]*fill="url\(#hatch\)"[^>]*\/>/g, '')
    .replace(/stroke="#3b2819" stroke-width="10"/g, 'stroke="@T" stroke-width="10"');
  const fills = flat
    .replace(/stroke="#3b2819"/g, 'stroke="none"')
    .replace(/stroke="@T"/g, 'stroke="#3b2819"')
    .replace(/fill="(#3b2819|#fff|#fffdf4|#fff3b0)"/g, 'fill="none"');
  const lines = flat
    .replace(/stroke="@T" stroke-width="10"/g, 'stroke="none" stroke-width="10"')
    .replace(/fill="(?!none"|#3b2819"|#fff"|#fffdf4"|#fff3b0")[^"]*"/g, 'fill="none"')
    .replace(/stroke="#ecc9bd"/g, 'stroke="none"')
    .replace(/stroke="#d9a826"/g, 'stroke="none"')
    .replace(/stroke-width="3"/g, 'stroke-width="4.5"');
  const thin = lines.replace(/stroke-width="4.5"/g, 'stroke-width="1.4"');
  return { fills, lines, thin };
}

const FLAT2: Record<string, string> = { 'url(#fur)': '#f5ebd0', 'url(#furD)': '#dccaa0', 'url(#cape)': '#d2a24a', 'url(#lin)': '#6e2b22' };

const CROSS_DEFS =
  '<defs><pattern id="hx1" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="5" stroke="#4a3322" stroke-width="0.9"/></pattern>' +
  '<pattern id="hx2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)"><line x1="0" y1="0" x2="0" y2="6" stroke="#4a3322" stroke-width="0.9"/></pattern>' +
  '<linearGradient id="gx1" x1="1" y1="0" x2="0" y2="1"><stop offset="0.25" stop-color="#000"/><stop offset="0.75" stop-color="#fff"/></linearGradient>' +
  '<linearGradient id="gx2" x1="1" y1="0" x2="0" y2="1"><stop offset="0.6" stop-color="#000"/><stop offset="0.95" stop-color="#fff"/></linearGradient>' +
  '<mask id="shx1" maskContentUnits="objectBoundingBox"><rect x="-0.2" y="-0.2" width="1.4" height="1.4" fill="url(#gx1)"/></mask>' +
  '<mask id="shx2" maskContentUnits="objectBoundingBox"><rect x="-0.2" y="-0.2" width="1.4" height="1.4" fill="url(#gx2)"/></mask></defs>';

function crossArt(art: string) {
  const flat = art
    .replace(/url\(#(fur|furD|cape|lin)\)/g, (m) => FLAT2[m])
    .replace(/<path[^>]*fill="url\(#hatch\)"[^>]*\/>/g, '');
  return flat.replace(
    /<path d="([^"]+)" fill="(?!none"|url|#3b2819"|#fff)([^"]+)"[^>]*\/>/g,
    (m, d) => `${m}<path d="${d}" fill="url(#hx1)" mask="url(#shx1)"/><path d="${d}" fill="url(#hx2)" mask="url(#shx2)"/>`
  );
}

const kidsOf = (id: string | null) => NODES.filter((n) => n.parent === id);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function computePose(c: Ctl, t: number): Pose {
  const a = c.amp;
  const w = Math.PI * 2;
  const psiN = c.phase * w;
  const psiF = psiN + Math.PI;
  const idle = 1 - a;
  const leg = (psi: number) => {
    const thigh = 28 * a * Math.sin(psi);
    const shin = 55 * a * Math.max(0, -Math.cos(psi));
    return [thigh, shin, -(thigh + shin) * 0.9, 1 + 0.1 * a * Math.max(0, -Math.cos(psi))];
  };
  const arm = (psi: number) => [-24 * a * Math.sin(psi) + 2 * Math.sin(t * 1.7), 14 + 24 * a * (0.5 + 0.5 * Math.sin(psi + 1))];
  const [nT, nS, nF, nStr] = leg(psiN);
  const [fT, fS, fF, fStr] = leg(psiF);
  const [naU, naF] = arm(psiN);
  const [faU, faF] = arm(psiF);
  const lag = (k: number) => Math.sin(psiN - k);
  const sway = (k: number) => 5 * Math.sin(t * 1.4 - k);
  const twitch = Math.pow(Math.max(0, Math.sin(t * 0.7)), 18);
  const rot: Record<string, number> = {
    nearThigh: nT, nearShin: nS, nearFoot: nF,
    farThigh: fT, farShin: fS, farFoot: fF,
    nearArm: naU, nearFore: naF, farArm: faU, farFore: faF,
    head: -4 * a * Math.sin(2 * psiN - 0.9) + 2.5 * idle * Math.sin(t * 5) * Math.max(0, Math.sin(t * 0.8)),
    earNear: 12 * a * Math.sin(2 * psiN - 1.7) + 9 * twitch * Math.sin(t * 22) + 2 * Math.sin(t * 1.3),
    earFar: 12 * a * Math.sin(2 * psiN - 1.9) - 7 * twitch * Math.sin(t * 20 + 1) + 2 * Math.sin(t * 1.3 + 1),
    tail1: 12 * lag(0.9) * (0.35 + a) + sway(0),
    tail2: 18 * lag(1.6) * (0.35 + a) + sway(0.8),
    tail3: 24 * lag(2.3) * (0.35 + a) + sway(1.6),
    capeBack: 7 * a + 6 * a * Math.sin(psiN - 1.3) + 2.5 * Math.sin(t * 1.9),
  };
  const scl: Record<string, [number, number]> = {
    nearShin: [1, nStr], farShin: [1, fStr],
    eye: [1, t % 3.6 < 0.13 ? 0.1 : 1],
  };
  const off: Record<string, [number, number]> = { eye: [c.mx * 3.5, c.my * 2.5] };
  const cosv = Math.cos(2 * psiN);
  const breathe = Math.sin(t * 1.7);
  return {
    rot, scl, off,
    rootRot: 2.5 * a + 2 * a * Math.sin(psiN),
    rootY: 7 * a * cosv + breathe * 1.2 * idle,
    rootSx: 1 + 0.04 * a * cosv - 0.006 * breathe * idle,
    rootSy: 1 - 0.05 * a * cosv + 0.012 * breathe * idle,
  };
}

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k;
        if (xx >= 0 && xx < w) { s += src[y * w + xx]; c++; }
      }
      tmp[y * w + x] = s / c;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0, c = 0;
      for (let k = -r; k <= r; k++) {
        const yy = y + k;
        if (yy >= 0 && yy < h) { s += tmp[yy * w + x]; c++; }
      }
      out[y * w + x] = s / c;
    }
  }
  return out;
}

function applyRelief(geo: THREE.PlaneGeometry, canvas: HTMLCanvasElement, bulge: number) {
  const gw = 40, gh = 60;
  const sw = 82, sh = 122;
  const small = document.createElement('canvas');
  small.width = sw;
  small.height = sh;
  const sc = small.getContext('2d')!;
  sc.drawImage(canvas, 0, 0, sw, sh);
  const d = sc.getImageData(0, 0, sw, sh).data;
  let a: Float32Array = new Float32Array(sw * sh);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  for (let p = 0; p < 3; p++) a = boxBlur(a, sw, sh, 3);
  const pos = geo.attributes.position;
  for (let j = 0; j <= gh; j++) {
    for (let i = 0; i <= gw; i++) {
      const sx = Math.min(sw - 1, Math.round((i / gw) * (sw - 1)));
      const sy = Math.min(sh - 1, Math.round((j / gh) * (sh - 1)));
      pos.setZ(j * (gw + 1) + i, Math.pow(a[sy * sw + sx], 0.7) * bulge);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

function buildRig(relief: boolean) {
  const group = new THREE.Group();
  const objs: Record<string, THREE.Group> = {};
  const base: Record<string, THREE.Vector3> = {};
  const disposables: { dispose(): void }[] = [];
  const zs = relief ? 1.1 : 1.0;
  const make = (n: ArtNode, parent: ArtNode | null, parentObj: THREE.Object3D) => {
    const g = new THREE.Group();
    const [px, py] = n.pivot;
    const lift = relief && (n.id === 'eye' || n.id === 'earNear') ? 0.16 : 0;
    if (parent) g.position.set((px - parent.pivot[0]) * S, -(py - parent.pivot[1]) * S, (n.z - parent.z) * zs + lift);
    else g.position.set((px - 200) * S, -(py - 300) * S, n.z * zs);
    parentObj.add(g);
    objs[n.id] = g;
    base[n.id] = g.position.clone();
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 960;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const geo = relief ? new THREE.PlaneGeometry(4, 6, 40, 60) : new THREE.PlaneGeometry(4, 6);
    const mat = relief
      ? new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.95 })
      : new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.04, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((200 - px) * S, (py - 300) * S, 0);
    g.add(mesh);
    const img = new Image();
    img.onload = () => {
      const c = canvas.getContext('2d')!;
      c.clearRect(0, 0, 640, 960);
      c.drawImage(img, 0, 0, 640, 960);
      tex.needsUpdate = true;
      if (relief) applyRelief(geo, canvas, 0.14);
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(n.art));
    disposables.push(geo, mat, tex);
    kidsOf(n.id).forEach((k) => make(k, n, g));
  };
  kidsOf(null).forEach((n) => make(n, null, group));
  return { group, objs, base, disposables };
}

const boilFilter = (id: string, scale: number, freq: number) =>
  `<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="40" width="500" height="580"><feTurbulence id="${id}T" type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;

const RatStage: React.FC<{ kind: Kind; ctl: React.MutableRefObject<Ctl> }> = ({ kind, ctl }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;

    if (kind === 'svg' || kind === 'pencil' || kind === 'cross') {
      const pencil = kind === 'pencil';
      const cross = kind === 'cross';
      const fid = pencil ? 'boilP' : cross ? 'boilE' : 'boilA';
      const nest = (n: ArtNode): string => {
        const ks = kidsOf(n.id);
        const before = ks.filter((k) => k.z < n.z).map(nest).join('');
        const after = ks.filter((k) => k.z >= n.z).map(nest).join('');
        if (cross) return `<g data-n="${n.id}">${before}${crossArt(n.art)}${after}</g>`;
        if (!pencil) return `<g data-n="${n.id}">${before}${n.art}${after}</g>`;
        const pp = pencilParts(n.art);
        return `<g data-n="${n.id}">${before}<g transform="translate(5 4)">${pp.fills}</g>${pp.lines}<g opacity="0.55" transform="translate(-1.8 -1.4)">${pp.thin}</g>${after}</g>`;
      };
      el.innerHTML =
        `<svg viewBox="-10 60 440 540" preserveAspectRatio="xMidYMax meet" style="width:100%;height:100%;overflow:visible">${DEFS}${cross ? CROSS_DEFS : ''}${pencil ? boilFilter('boilP', 4.8, 0.022) : cross ? boilFilter('boilE', 2.6, 0.03) : boilFilter('boilA', 3.2, 0.035)}` +
        `<ellipse data-n="shadow" cx="215" cy="574" rx="150" ry="11" fill="rgba(0,0,0,.45)"/>` +
        `<g data-n="root" filter="url(#${fid})">${kidsOf(null).map(nest).join('')}</g></svg>`;
      const q = (id: string) => el.querySelector(`[data-n="${id}"]`) as SVGGElement;
      const turb = el.querySelector(`#${fid}T`) as SVGElement;
      let lastSeed = -1;
      const tick = (now: number) => {
        const c = ctl.current;
        const p = computePose(c, now / 1000);
        NODES.forEach((n) => {
          const [px, py] = n.pivot;
          const r = p.rot[n.id] ?? 0;
          const [sx, sy] = p.scl[n.id] ?? [1, 1];
          const [dx, dy] = p.off[n.id] ?? [0, 0];
          q(n.id).setAttribute('transform', `translate(${dx} ${dy}) translate(${px} ${py}) rotate(${r}) scale(${sx} ${sy}) translate(${-px} ${-py})`);
        });
        q('root').setAttribute(
          'transform',
          `translate(${c.mx * 8} ${p.rootY}) translate(190 572) rotate(${p.rootRot}) scale(${p.rootSx} ${p.rootSy}) translate(-190 -572)`
        );
        q('shadow').setAttribute('rx', String(150 - p.rootY * 2));
        const seed = Math.floor(now / (pencil ? 125 : 110)) % 8;
        if (seed !== lastSeed) {
          lastSeed = seed;
          turb.setAttribute('seed', String(seed + 1));
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(raf);
        el.innerHTML = '';
      };
    }

    const relief = kind === 'relief';
    const W = () => Math.max(1, el.clientWidth);
    const H = () => Math.max(1, el.clientHeight);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, W() / H(), 0.1, 100);
    camera.position.set(0, 0, 15.5);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W(), H());
    el.appendChild(renderer.domElement);

    const yaw = new THREE.Group();
    const rootG = new THREE.Group();
    yaw.add(rootG);
    scene.add(yaw);
    const rig = buildRig(relief);
    rootG.add(rig.group);

    const sc = document.createElement('canvas');
    sc.width = sc.height = 128;
    const sx = sc.getContext('2d')!;
    const gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    sx.fillStyle = gr;
    sx.fillRect(0, 0, 128, 128);
    const shTex = new THREE.CanvasTexture(sc);
    const shGeo = new THREE.PlaneGeometry(3.6, 1.1);
    shGeo.rotateX(-Math.PI / 2);
    const shadow = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    shadow.position.set(0.15, -2.76, 0);
    yaw.add(shadow);

    let dir: THREE.DirectionalLight | null = null;
    if (relief) {
      scene.add(new THREE.AmbientLight(0xffffff, 0.8));
      dir = new THREE.DirectionalLight(0xfff0d0, 1.5);
      dir.position.set(2, 3, 6);
      scene.add(dir);
    }

    const onResize = () => {
      camera.aspect = W() / H();
      camera.updateProjectionMatrix();
      renderer.setSize(W(), H());
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);

    let yawNow = -0.2;
    const tick = (now: number) => {
      const c = ctl.current;
      const p = computePose(c, now / 1000);
      Object.keys(rig.objs).forEach((id) => {
        const g = rig.objs[id];
        const b = rig.base[id];
        const [sxx, syy] = p.scl[id] ?? [1, 1];
        const [dx, dy] = p.off[id] ?? [0, 0];
        g.rotation.z = -(p.rot[id] ?? 0) * RAD;
        g.scale.set(sxx, syy, 1);
        g.position.set(b.x + dx * S, b.y - dy * S, b.z);
      });
      rootG.rotation.z = -p.rootRot * RAD;
      rootG.scale.set(p.rootSx, p.rootSy, 1);
      rootG.position.y = -p.rootY * S + 2.72 * (p.rootSy - 1);
      yawNow += (clamp(c.mx, -1, 1) * 0.3 - 0.1 - yawNow) * 0.08;
      yaw.rotation.y = yawNow;
      yaw.rotation.x = -c.my * 0.08;
      if (dir) dir.position.set(c.mx * 4, 2 - c.my * 3, 6);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      rig.disposables.forEach((d) => d.dispose());
      shGeo.dispose();
      shTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [kind, ctl]);

  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
};

const CARDS: { kind: Kind; title: string; text: string }[] = [
  { kind: 'svg', title: 'A. Flat cut-out', text: 'Pure 2D vector puppet with hand-drawn line boil, squash and stretch, floppy ears and a whipping tail.' },
  { kind: 'layers', title: 'B. Paper theatre', text: 'The same parts as separate cards at different depths. Real parallax when you move the pointer.' },
  { kind: 'relief', title: 'C. Puffy relief', text: 'Each card is inflated into a soft volume and lit by a lantern that follows your pointer.' },
  { kind: 'pencil', title: 'D. Grease pencil', text: 'Loose double-stroke ink lines over flat colour that sits slightly off the lines, with a wobbling, redrawn feel.' },
  { kind: 'cross', title: 'E. Cross-hatched ink', text: 'Engraving-style shading: one set of hatch lines in the shadows and a second set crossing them in the darkest areas.' },
];

export const RatCompare: React.FC = () => {
  const ctl = useRef<Ctl>({ amp: 1, phase: 0, mx: 0, my: 0 });
  const [amp, setAmp] = useState(1);
  const [auto, setAuto] = useState(true);
  const flags = useRef({ amp: 1, auto: true });
  flags.current = { amp, auto };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = ctl.current;
      const target = flags.current.auto ? flags.current.amp : 0;
      c.amp += (target - c.amp) * (1 - Math.exp(-6 * dt));
      c.phase += dt * 1.0 * c.amp;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onMove = (e: PointerEvent) => {
      ctl.current.mx = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      ctl.current.my = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#0e0d0b', color: '#efe6d2', padding: '24px', fontFamily: 'serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
        <h1 style={{ fontSize: 28, margin: 0 }}>Sir Rattus: five styles</h1>
        <a href="#" style={{ color: '#d9a826' }}>Back to the quest</a>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        {CARDS.map((c) => (
          <div key={c.kind} style={{ border: '1px solid rgba(239,230,210,0.15)', background: '#15130f' }}>
            <div style={{ padding: '12px 14px' }}>
              <div style={{ fontSize: 18, color: '#d9a826' }}>{c.title}</div>
              <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>{c.text}</div>
            </div>
            <div style={{ height: 520 }}>
              <RatStage kind={c.kind} ctl={ctl} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginTop: 20, fontSize: 14 }}>
        <label>
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Walk
        </label>
        <label>
          Pace <input type="range" min={0.2} max={1} step={0.05} value={amp} onChange={(e) => setAmp(parseFloat(e.target.value))} />
        </label>
        <span style={{ opacity: 0.7 }}>Move the pointer across the page to tilt B and C, move the light on C, and make his eyes follow you.</span>
      </div>
    </div>
  );
};

export default RatCompare;
