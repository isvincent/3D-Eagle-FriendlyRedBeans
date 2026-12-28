// 建模工具：材質快取、程序化貼圖、基本幾何、靜態網格合併、場景內顯示器
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const FONT = '"GoRound","PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';

/* ---------- 亂數（固定種子，讓場景每次一致） ---------- */
let seed = 20140917;
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const rr = (a, b) => a + rnd() * (b - a);

/* ---------- 材質 ---------- */
const cache = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o, (k, v) => (v && v.isTexture ? v.uuid : v));
  if (cache.has(key)) return cache.get(key);
  const { r = .82, m = 0, ...rest } = o;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: r, metalness: m, ...rest });
  cache.set(key, mat);
  return mat;
}
export const C = {
  bean: '#8f1a28', kite: '#4a3426', steel: '#aab2b6', dark: '#2b2d2f', wood: '#8a6240',
  white: '#eef0ee', conc: '#b9b6ae', red: '#b3261e', green: '#4d7d39', blue: '#2e6f9e', yellow: '#e0b12f',
};
export const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe6ea', roughness: .08, metalness: 0, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false });
export const beanMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .32, clearcoat: .6, clearcoatRoughness: .25, vertexColors: true });
const matteVC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84 });
const glossVC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .12 });
const metalVC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .75 });

/* ---------- 貼圖 ---------- */
export function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function speckle(g, w, h, n, cols, s0, s1, a = .5) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * rnd(); g.fillStyle = cols[(rnd() * cols.length) | 0];
    const s = rr(s0, s1); g.fillRect(rnd() * w, rnd() * h, s, s * rr(.5, 1.6));
  }
  g.globalAlpha = 1;
}
export const TX = {
  soil: (rx = 6, ry = 6, base = '#6d4f38') => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 9000, ['#3f2b1d', '#8a6a4c', '#55402d', '#a58562'], 1, 6);
  }, [rx, ry]),
  // 畦與溝：深淺條紋，每張貼圖含 4 組畦溝
  beds: (rx, ry, base = '#6b4e38') => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const y = i * 128, gr = g.createLinearGradient(0, y, 0, y + 128);
      gr.addColorStop(0, 'rgba(20,12,6,.75)'); gr.addColorStop(.2, 'rgba(30,18,10,.35)'); gr.addColorStop(.36, 'rgba(255,225,185,.16)');
      gr.addColorStop(.8, 'rgba(255,225,185,.08)'); gr.addColorStop(1, 'rgba(20,12,6,.7)');
      g.fillStyle = gr; g.fillRect(0, y, w, 128);
    }
    speckle(g, w, h, 6000, ['#3b281a', '#94714f', '#c9ad78', '#5a4230'], 1, 5);
    g.strokeStyle = '#c8b071'; // 稻稈碎段
    for (let i = 0; i < 260; i++) { g.globalAlpha = rr(.25, .7); g.lineWidth = rr(1, 2.4); const x = rnd() * w, y = rnd() * h, a = rnd() * 6.3, l = rr(6, 22); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.globalAlpha = 1;
  }, [rx, ry]),
  grass: (rx = 50, ry = 50) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6f8a45'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 12000, ['#4e6c31', '#8da65a', '#5e7b3a', '#a8a562', '#7d9350'], 1, 5, .6);
  }, [rx, ry]),
  rice: (rx, ry, c1 = '#86a63f', c2 = '#5d8130') => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = c2; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 8) { g.fillStyle = c1; g.globalAlpha = rr(.4, 1); g.fillRect(x + rr(-2, 2), y + rr(0, 4), 6, 10); }
    g.globalAlpha = 1;
  }, [rx, ry]),
  concrete: (rx = 2, ry = 2, base = '#b9b6ae') => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); speckle(g, w, h, 2600, ['#8f8c84', '#d4d1c8', '#a19e96'], 1, 3, .16);
  }, [rx, ry]),
  corr: (rx, ry, base = '#8fa9ad') => canvasTex(128, 128, (g, w, h) => {
    for (let x = 0; x < w; x += 16) { const l = g.createLinearGradient(x, 0, x + 16, 0); l.addColorStop(0, '#fff'); l.addColorStop(.5, '#777'); l.addColorStop(1, '#fff'); g.fillStyle = l; g.fillRect(x, 0, 16, h); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; speckle(g, w, h, 160, ['#7a5a3a', '#5d6f72'], 1, 4, .25);
  }, [rx, ry]),
  wood: (rx = 1, ry = 1, base = '#9a7049') => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) { g.strokeStyle = rnd() > .5 ? '#5f3f24' : '#c49a6b'; g.globalAlpha = rr(.08, .35); g.lineWidth = rr(.5, 2.5); const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-6, 6), w * .6, y + rr(-6, 6), w, y + rr(-3, 3)); g.stroke(); }
    g.globalAlpha = .55; g.fillStyle = '#4a301b'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 2); g.globalAlpha = 1;
  }, [rx, ry]),
  brick: (rx, ry) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9b8a6'; g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 16, r++) for (let x = -32; x < w; x += 32) { g.fillStyle = ['#a24b34', '#b0573c', '#93422e', '#ab5138'][(rnd() * 4) | 0]; g.fillRect(x + (r % 2) * 16 + 1, y + 1, 30, 14); }
  }, [rx, ry]),
  tile: (rx, ry, base = '#9c4a35') => canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const l = g.createLinearGradient(x, 0, x + 32, 0); l.addColorStop(0, 'rgba(0,0,0,.5)'); l.addColorStop(.5, 'rgba(255,230,210,.25)'); l.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = l; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 28, 32, 4); }
  }, [rx, ry]),
  asphalt: (rx, ry) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6a6b69'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['#4f504f', '#8b8c88', '#767774'], 1, 3, .5);
  }, [rx, ry]),
};
export const texMat = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: .92, ...o });

/* ---------- 幾何 ---------- */
function put(geo, mat, x, y, z, parent) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? M(mat) : mat);
  m.position.set(x || 0, y || 0, z || 0); m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export const box = (w, h, d, mat, x, y, z, p) => put(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
export const cyl = (rt, rb, h, mat, x, y, z, p, seg = 20, open = false) => put(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat, x, y, z, p);
export const sph = (r, mat, x, y, z, p, sx = 1, sy = 1, sz = 1, a = 20, b = 14) => { const g = new THREE.SphereGeometry(r, a, b); g.scale(sx, sy, sz); return put(g, mat, x, y, z, p); };
export const cap = (r, l, mat, x, y, z, p) => put(new THREE.CapsuleGeometry(r, l, 6, 14), mat, x, y, z, p);
export const torus = (r, t, mat, x, y, z, p, arc = 6.2832) => put(new THREE.TorusGeometry(r, t, 10, 32, arc), mat, x, y, z, p);
export const lathe = (pts, mat, x, y, z, p, seg = 24) => put(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), seg), mat, x, y, z, p);
export const tube = (pts, r, mat, p, seg = 24) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), seg, r, 8), mat, 0, 0, 0, p);
export const plane = (w, d, mat, x, y, z, p) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z, p); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
// 兩點之間的桿件
export function rod(a, b, r, mat, p) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = cyl(r, r, d.length(), mat, 0, 0, 0, p, 10);
  m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
export const grp = (p, x = 0, y = 0, z = 0, dyn = false) => { const g = new THREE.Group(); g.position.set(x, y, z); if (dyn) g.userData.dyn = true; if (p) p.add(g); return g; };

/* ---------- 合併靜態網格，減少 draw call ---------- */
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), buckets = new Map(), gone = [];
  (function walk(o) {
    if (o !== root && o.userData.dyn) return;
    if (o.isMesh && !o.isInstancedMesh && !o.userData.keep && !Array.isArray(o.material) && !o.children.length) {
      const m = o.material, plain = m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && !m.map && !m.transparent && !m.vertexColors && m.emissive.getHex() === 0 && m.side === THREE.FrontSide;
      const mat = plain ? (m.metalness > .5 ? metalVC : m.roughness < .6 ? glossVC : matteVC) : m;
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
      const n = g.attributes.position.count;
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', ...(m.vertexColors ? ['color'] : [])].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      if (plain) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = m.color.r; c[i * 3 + 1] = m.color.g; c[i * 3 + 2] = m.color.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
      const key = mat.uuid + (o.castShadow ? 1 : 0);
      if (!buckets.has(key)) buckets.set(key, { mat, cast: o.castShadow, list: [] });
      buckets.get(key).list.push(g); gone.push(o);
    }
    o.children.forEach(walk);
  })(root);
  gone.forEach(o => o.removeFromParent());
  for (const { mat, cast, list } of buckets.values()) {
    const g = mergeGeometries(list, false);
    if (!g) { console.warn('bake: merge failed', mat); continue; }
    const m = new THREE.Mesh(g, mat); m.castShadow = cast && !mat.transparent; m.receiveShadow = true; root.add(m);
  }
  return root;
}

/* ---------- 場景內的顯示器（畫布貼圖） ---------- */
export class Screen {
  constructor(w, h, draw, { px = 220, every = .25 } = {}) {
    this.cv = document.createElement('canvas'); this.cv.width = Math.round(w * px); this.cv.height = Math.round(h * px);
    this.g = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }));
    this.mesh.userData.keep = true; this.draw = draw; this.every = every; this.t = 0; this.paint(0);
  }
  paint(t) { const { width: w, height: h } = this.cv; this.g.save(); this.draw(this.g, w, h, t); this.g.restore(); this.tex.needsUpdate = true; }
  tick(dt, t) { this.t += dt; if (this.t > this.every) { this.t = 0; this.paint(t); } }
}
export function framed(screen, w, h, x, y, z, parent, ry = 0, rx = 0) {
  const g = grp(parent, x, y, z); g.rotation.set(rx, ry, 0, 'YXZ');
  box(w + .14, h + .14, .08, M('#23282b', { r: .5 }), 0, 0, -.045, g);
  screen.mesh.position.z = .003; g.add(screen.mesh);
  return g;
}
// 靜態看板
export function sign(text, w, h, { bg = '#ffffff', fg = '#33241b', size = .5, sub = '', px = 160 } = {}) {
  const tex = canvasTex(Math.round(w * px), Math.round(h * px), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `800 ${H * size}px ${FONT}`;
    const mw = g.measureText(text).width; if (mw > W * .92) g.font = `800 ${H * size * W * .92 / mw}px ${FONT}`;
    g.fillText(text, W / 2, sub ? H * .4 : H * .53);
    if (sub) { g.font = `500 ${H * .2}px ${FONT}`; g.fillText(sub, W / 2, H * .77); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .38 }));
  m.userData.keep = true; m.receiveShadow = true; return m;
}
