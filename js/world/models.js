// 人物、鳥類、紅豆植株、農業機械
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, C, TX, texMat, glass, beanMat, canvasTex, box, cyl, sph, cap, torus, lathe, tube, rod, grp, bake, rnd, rr } from './kit.js';

/* =============== 人物 =============== */
export class Person {
  constructor(parent, x, y, z, ry, o = {}) {
    const { skin = '#d9a47c', shirt = '#4f7ea1', pants = '#3d4656', hair = '#1f1a18', hat, vest, coat, apron, scale = 1, sit = false, shoes = '#2c2622', glasses, longHair, grey, sleeves = false, pose = 'idle', item, belly = 1 } = o;
    this.o = o; this.pose = pose; this.root = grp(parent, x, y, z, true); this.root.rotation.y = this.baseRy = this.wantRy = ry; this.root.scale.setScalar(scale);
    this.waveT = 0; this.talking = false; this.ph = rnd() * 6;
    const S = M(skin, { r: .62 }), T = M(coat || shirt), P = M(pants), H = M(grey ? '#a9a49c' : hair, { r: .7 });
    const legs = grp(this.root, 0, 0, 0, true);
    for (const s of [-1, 1]) {
      if (sit) {
        const th = cap(.082, .32, P, s * .1, .56, .2, legs); th.rotation.x = Math.PI / 2; cap(.062, .3, P, s * .1, .32, .42, legs); sph(.075, M(shoes), s * .1, .07, .48, legs, .8, .65, 1.6);
      } else {
        cap(.086, .3, P, s * .1, .68, 0, legs); cap(.066, .3, P, s * .1, .3, .005, legs);
        sph(.078, M(shoes), s * .1, .06, .045, legs, .82, .72, 1.75); box(.12, .03, .26, M('#1c1917'), s * .1, .018, .045, legs);
      }
    }
    bake(legs);
    const b = this.body = grp(this.root, 0, sit ? .56 : .86, 0, true);
    lathe([[0, -.06], [.15 * belly, -.05], [.168 * belly, .02], [.158 * belly, .16], [.172, .34], [.182, .44], [.165, .52], [.09, .57], [.055, .585], [0, .59]], T, 0, 0, 0, b).scale.z = .66;
    for (const s of [-1, 1]) sph(.064, T, s * .168, .485, 0, b, 1, 1, .95);
    box(.335 * belly, .035, .225 * belly, M('#2f2620'), 0, 0, 0, b); box(.05, .04, .01, M('#c7b27a', { m: .6, r: .4 }), 0, 0, .116 * belly, b);
    cyl(.05, .058, .12, S, 0, .61, 0, b, 12);
    if (vest) {
      lathe([[.19, .02], [.183, .16], [.194, .34], [.2, .44], [.18, .5]], M(vest), 0, 0, 0, b).scale.z = .7;
      box(.035, .46, .012, M(shirt), 0, .26, .139, b); for (const s of [-1, 1]) { box(.1, .1, .02, M(vest, { r: .6 }), s * .09, .14, .137, b); box(.09, .07, .02, M(vest, { r: .6 }), s * .085, .34, .14, b); }
    }
    if (coat) {
      lathe([[.21, -.34], [.2, -.1], [.178, .14], [.186, .34], [.196, .45], [.17, .53]], T, 0, 0, 0, b).scale.z = .72;
      box(.012, .8, .012, M('#c8ccca'), 0, .08, .146, b); box(.085, .1, .012, M('#ffffff'), .09, .34, .143, b); box(.012, .07, .014, M('#2e6f9e'), .09, .37, .152, b);
    }
    if (apron) { const a = box(.29, .56, .016, M(apron), 0, .1, .125, b); a.rotation.x = -.02; box(.17, .2, .016, M(apron), 0, .42, .126, b); }
    if (!vest && !coat && !apron) { for (let i = 0; i < 4; i++) sph(.009, M('#e8e4da'), 0, .13 + i * .1, .117 + (i > 1 ? .006 : 0), b); }
    // 頭部
    const h = this.head = grp(b, 0, .755, .012, true);
    { const hd = sph(.118, S, 0, .008, 0, h, .9, 1.14, .98, 32, 26), q = hd.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y < 0) { const k = Math.min(1, -y / .134); q.setX(i, q.getX(i) * (1 - .3 * k * k)); q.setZ(i, q.getZ(i) * (1 - .1 * k) + .012 * k); } } hd.geometry.computeVertexNormals(); }
    sph(.0155, S, 0, -.018, .116, h, .95, .8, .85); sph(.011, S, 0, .004, .114, h, .8, 1.9, .8); for (const s of [-1, 1]) {
      sph(.024, S, s * .103, -.002, -.004, h, .5, 1.25, .9);
      sph(.0165, M('#fbfaf6', { r: .3 }), s * .041, .021, .0985, h, 1.15, .82, .6); sph(.0092, M('#2a1a12', { r: .15 }), s * .041, .021, .1075, h, 1, 1, .5);
      const br = box(.038, .008, .01, H, s * .042, .053, .108, h); br.rotation.z = -s * .12;
    }
    if (glasses) { for (const s of [-1, 1]) torus(.026, .0028, M('#1c1c1c', { r: .4 }), s * .041, .02, .112, h); rod([-.015, .022, .116], [.015, .022, .116], .0025, '#1c1c1c', h); for (const s of [-1, 1]) rod([s * .066, .024, .108], [s * .1, .024, 0], .0022, '#1c1c1c', h); }
    // 頭髮與帽子
    const hg = new THREE.SphereGeometry(.127, 24, 14, 0, 6.2832, 0, 1.62); hg.rotateX(-.42); const hm = new THREE.Mesh(hg, H); hm.position.set(0, .02, -.008); hm.scale.set(.93, 1.06, 1); hm.castShadow = true; h.add(hm);
    if (longHair) { sph(.105, H, 0, -.06, -.055, h, 1, 1.5, .62); for (const s of [-1, 1]) sph(.03, H, s * .1, -.05, .01, h, .6, 2.4, 1); }
    if (hat === 'straw') { // 斗笠
      const st = texMat(TX.wood(6, 1, '#d8bd83')); lathe([[.31, .06], [.2, .125], [.1, .185], [.02, .225], [0, .226]], st, 0, 0, 0, h, 32); lathe([[.302, .058], [.1, .17], [0, .205]], new THREE.MeshStandardMaterial({ color: '#b1935a', side: THREE.BackSide, roughness: 1 }), 0, -.004, 0, h, 32);
      torus(.31, .006, M('#a98650'), 0, .06, 0, h).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) rod([s * .115, .09, .02], [s * .055, -.115, .05], .004, '#a43a3a', h);
    }
    if (hat && hat.startsWith('#')) { const dm = new THREE.SphereGeometry(.133, 26, 12, 0, 6.2832, 0, 1.6); dm.scale(.95, .84, 1.02); const dk = new THREE.Mesh(dm, M(hat)); dk.position.set(0, .066, -.006); dk.castShadow = true; h.add(dk); cyl(.128, .128, .016, M(hat, { r: .6 }), 0, .066, -.006, h, 26).scale.set(.96, 1, 1.03); const v = cyl(.092, .096, .009, M(hat), 0, .064, .098, h, 22); v.scale.z = .95; v.rotation.x = .14; sph(.011, M(hat), 0, .178, -.006, h); }
    this.mouth = grp(h, 0, -.062, .1, true); sph(.019, M('#a5524a', { r: .5 }), 0, 0, 0, this.mouth, 1.05, .2, .32);
    bake(h); bake(this.mouth);
    // 手臂
    this.arms = [-1, 1].map(s => {
      const a = grp(b, s * .2, .5, 0, true); cap(.047, .19, T, 0, -.13, 0, a); sph(.05, T, 0, -.265, 0, a);
      const f = grp(a, 0, -.27, 0, true); cap(.037, .18, sleeves || coat ? T : S, 0, -.12, 0, f);
      sph(.04, S, 0, -.262, .005, f, .72, 1.05, .9); for (let i = 0; i < 4; i++) cap(.0095, .04, S, 0, -.315, -.022 + i * .0155, f); const th = cap(.0105, .032, S, -s * .02, -.275, .038, f); th.rotation.x = -.6;
      if (sleeves) cyl(.045, .042, .15, M(sleeves), 0, -.16, 0, f, 12);
      bake(a); bake(f); a.rotation.z = s * .09; f.rotation.x = -.18; a.userData.f = f; return a;
    });
    if (item) { item.userData.dyn = true; this.arms[1].userData.f.add(item); item.position.set(0, -.29, .02); }
    bake(b);
  }
  setPose(p) { this.pose = p; }
  wave() { this.waveT = 2.6; }
  face(px, pz) { const w = this.root.getWorldPosition(new THREE.Vector3()); let r = 0; this.root.parent.updateWorldMatrix(true, false); r = Math.atan2(px - w.x, pz - w.z) - new THREE.Euler().setFromRotationMatrix(this.root.parent.matrixWorld, 'YXZ').y; this.wantRy = r; }
  unface() { this.wantRy = this.baseRy; }
  update(dt, t) {
    const k = t + this.ph, [L, R] = this.arms, lf = L.userData.f, rf = R.userData.f, e = Math.min(1, dt * 7);
    let d = this.wantRy - this.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (!this.o.sit) this.root.rotation.y += d * Math.min(1, dt * 4);
    let a = { lx: 0, lz: -.09, lf: -.18, rx: 0, rz: .09, rf: -.18, bx: 0, hx: 0, hy: Math.sin(k * .5) * .18 };
    a.lx = Math.sin(k * 1.1) * .03; a.rx = -a.lx;
    if (this.pose === 'type') a = { ...a, lx: -.75, lf: -.85 + Math.sin(k * 9) * .05, rx: -.75, rf: -.85 + Math.cos(k * 8) * .05, hx: .12, bx: .06 };
    if (this.pose === 'antenna') a = { ...a, rx: -1.25, rf: -.35, lx: -.7, lf: -.9, hx: -.08, bx: 0 };
    if (this.pose === 'scope') a = { ...a, lx: -1.0, lf: -1.1, rx: -1.0, rf: -1.1, hx: .1, bx: .16, hy: 0 };
    if (this.pose === 'hoe') { const s = (Math.sin(k * 1.7) + 1) / 2; a = { ...a, lx: -.75 - s * .55, rx: -.6 - s * .65, lf: -.45, rf: -.55, bx: .28 - s * .18, hx: .1 }; }
    if (this.pose === 'drive') a = { ...a, lx: -.95, lf: -.5 + Math.sin(k * 1.4) * .05, rx: -.95, rf: -.5 - Math.sin(k * 1.4) * .05, hy: Math.sin(k * .6) * .3 };
    if (this.pose === 'check') a = { ...a, lx: -.65, lf: -1.05, rx: -.55 + Math.sin(k * 2) * .12, rf: -1.15, hx: .22, bx: .05, hy: 0 };
    if (this.pose === 'serve') a = { ...a, rx: -.7, rf: -.9 + Math.sin(k * 2.4) * .18, rz: .02 + Math.sin(k * 2.4) * .15, hx: .14 };
    if (this.talking) { a.hx = Math.sin(k * 2.6) * .05; a.lx = -.42 + Math.sin(k * 1.8) * .18; a.lf = -1 + Math.sin(k * 2.3) * .22; a.hy = Math.sin(k * 1.3) * .08; }
    if (this.waveT > 0) { this.waveT -= dt; a.rx = 0; a.rz = 2.35; a.rf = 0; rf.rotation.z += ((Math.sin(t * 11) * .45) - rf.rotation.z) * e; } else rf.rotation.z += (0 - rf.rotation.z) * e;
    L.rotation.x += (a.lx - L.rotation.x) * e; L.rotation.z += (a.lz - L.rotation.z) * e; lf.rotation.x += (a.lf - lf.rotation.x) * e;
    R.rotation.x += (a.rx - R.rotation.x) * e; R.rotation.z += (a.rz - R.rotation.z) * e; rf.rotation.x += (a.rf - rf.rotation.x) * e;
    this.body.rotation.x += (a.bx - this.body.rotation.x) * e; this.head.rotation.x += (a.hx - this.head.rotation.x) * e; this.head.rotation.y += (a.hy - this.head.rotation.y) * e;
    this.body.scale.y = 1 + Math.sin(k * 1.6) * .006;
    this.mouth.scale.y = this.talking ? 1 + Math.abs(Math.sin(t * 12) * Math.sin(t * 5.3)) * 3.2 : 1;
  }
}

/* =============== 黑鳶 =============== */
function wingTex(patch) {
  return canvasTex(512, 256, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, '#6d4d36'); l.addColorStop(.55, '#4d3525'); l.addColorStop(1, '#241912'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let x = 0; x < w; x += 15) { // 覆羽
      g.fillStyle = `rgba(${150 - r * 12},${112 - r * 10},${80 - r * 8},.5)`; g.beginPath(); g.ellipse(x + (r % 2) * 8, 28 + r * 22, 8, 15, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(25,14,8,.6)'; g.lineWidth = 1.5; g.stroke();
    }
    for (let x = 0; x < w; x += 19) { g.strokeStyle = 'rgba(18,10,6,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, 105); g.lineTo(x + 5, h); g.stroke(); g.strokeStyle = 'rgba(190,155,120,.25)'; g.lineWidth = 1; for (let y = 125; y < h; y += 17) { g.beginPath(); g.moveTo(x + 3, y); g.lineTo(x + 16, y + 3); g.stroke(); } }
    if (patch) { const q = g.createRadialGradient(345, 145, 6, 345, 145, 74); q.addColorStop(0, 'rgba(240,230,212,.98)'); q.addColorStop(.5, 'rgba(226,210,186,.85)'); q.addColorStop(1, 'rgba(200,180,150,0)'); g.fillStyle = q; g.fillRect(250, 70, 180, 150); }
  });
}
let KG = null;
function kiteParts() {
  if (KG) return KG;
  const shape = (pts, off) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ShapeGeometry(s); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + off) / .8, (p.getY(i) + .25) / .5); g.rotateX(Math.PI / 2); return g; };
  const top = new THREE.MeshStandardMaterial({ map: wingTex(false), roughness: .8, side: THREE.BackSide, shadowSide: THREE.DoubleSide }), bot = new THREE.MeshStandardMaterial({ map: wingTex(true), roughness: .85, side: THREE.FrontSide });
  return KG = { top, bot,
    inner: shape([[0, .15], [.12, .19], [.35, .25], [.35, -.15], [.2, -.17], [0, -.18]], 0),
    outer: shape([[0, .25], [.1, .24], [.24, .16], [.38, .03], [.43, -.06], [.37, -.045], [.4, -.13], [.33, -.09], [.345, -.18], [.27, -.12], [.27, -.2], [.19, -.14], [.1, -.17], [0, -.15]], .35),
    tail: shape([[-.04, 0], [.04, 0], [.075, -.2], [.135, -.37], [.06, -.345], [0, -.3], [-.06, -.345], [-.135, -.37], [-.075, -.2]], .3) };
}
export class Kite {
  constructor(parent, scale = 1.6) {
    const K = kiteParts(), g = this.root = grp(parent, 0, 0, 0, true); g.scale.setScalar(scale); this.s = scale;
    const b = grp(g, 0, 0, 0, true), br = M('#5b4030'), lt = M('#9a7a5c');
    sph(.085, br, 0, 0, 0, b, .95, .88, 2.35); sph(.07, M('#6d4f3a'), 0, -.018, .06, b, .95, .85, 2); sph(.056, lt, 0, .024, .235, b, .92, .92, 1.15); sph(.05, br, 0, .01, .17, b, 1, 1, 1.4);
    const bk = cyl(.003, .02, .06, M('#2b2d2f', { r: .3 }), 0, .012, .31, b, 10); bk.rotation.x = 1.95; sph(.013, M('#d8b84a'), 0, .022, .288, b);
    for (const s of [-1, 1]) { sph(.0095, M('#120b07', { r: .1 }), s * .042, .036, .262, b); rod([s * .03, -.06, -.06], [s * .025, -.085, -.2], .01, '#d8b23c', b); sph(.035, br, s * .03, -.055, -.05, b, .8, .8, 1.5); }
    bake(b);
    const mk = (geo, p) => { for (const m of [K.top, K.bot]) { const q = new THREE.Mesh(geo, m); q.castShadow = m === K.top; p.add(q); } };
    this.wings = [1, -1].map(s => { const w = grp(g, s * .05, .03, .06, true); w.scale.x = s; mk(K.inner, w); const o = grp(w, .35, 0, 0, true); mk(K.outer, o); return { w, o, s }; });
    this.tail = grp(g, 0, .012, -.16, true); mk(K.tail, this.tail);
    this.orbit = null; this.flap = 0; this.ph = rnd() * 10; this.v = new THREE.Vector3(); this.prev = new THREE.Vector3();
  }
  addTag() { for (const { w } of this.wings) { const t = box(.06, .004, .09, M('#ffffff'), .16, .012, .1, w); t.castShadow = false; } }
  circle(cx, cy, cz, r, sp, wob = 1) { this.orbit = { cx, cy, cz, r, sp, wob, a: rnd() * 6.28 }; return this; }
  pose(t) {
    const cyc = (t * .13 + this.ph) % 1, f = Math.max(this.flap, cyc > .86 ? 1 : 0); this.fl = (this.fl || 0) + (f - (this.fl || 0)) * .06;
    const s = Math.sin(t * 9 + this.ph);
    for (const { w, o, s: sd } of this.wings) { w.rotation.z = sd * (.1 + this.fl * s * .5 + Math.sin(t * .9 + this.ph) * .03); o.rotation.z = -.07 + this.fl * Math.sin(t * 9 + this.ph - .9) * .45; }
    this.tail.rotation.z = Math.sin(t * .8 + this.ph) * .28; this.tail.rotation.x = -.05;
  }
  update(dt, t) {
    if (this.orbit) {
      const o = this.orbit; o.a += dt * o.sp; const r = o.r * (1 + .16 * Math.sin(o.a * .37 + this.ph));
      this.prev.copy(this.root.position);
      this.root.position.set(o.cx + Math.cos(o.a) * r, o.cy + Math.sin(t * .21 + this.ph) * 1.6 * o.wob, o.cz + Math.sin(o.a) * r * .8);
      this.aim(-.32 * Math.sign(o.sp));
    }
    this.pose(t);
  }
  aim(bank = 0) {
    this.v.copy(this.root.position).sub(this.prev); if (this.v.lengthSq() < 1e-7) return;
    const yaw = Math.atan2(this.v.x, this.v.z), pit = -Math.atan2(this.v.y, Math.hypot(this.v.x, this.v.z)); this.root.rotation.set(pit * .7, yaw, -bank, 'YXZ');
  }
}

/* =============== 田間小鳥、老鼠 =============== */
export class SmallBird {
  constructor(parent, x, z, kind = 'dove', dead = false) {
    const g = this.root = grp(parent, x, 0, z, true), d = kind === 'dove', b = grp(g, 0, 0, 0, true);
    const c1 = M(d ? '#a78a7a' : '#8c6239'), c2 = M(d ? '#7f6a5e' : '#4d3520'), c3 = M(d ? '#c5aaa0' : '#d5c5ae');
    sph(.075, c1, 0, .12, 0, b, .85, .88, 1.5); sph(.055, c3, 0, .1, .045, b, .9, .9, 1.1); sph(.045, d ? c3 : M('#7b4a26'), 0, .2, .1, b);
    const bk = cyl(.002, .011, .035, M('#3b332c'), 0, .197, .153, b, 6); bk.rotation.x = 1.57; for (const s of [-1, 1]) { sph(.007, M('#120b07', { r: .1 }), s * .035, .21, .122, b); sph(.055, c2, s * .058, .13, -.03, b, .35, .7, 1.75); rod([s * .025, .06, 0], [s * .025, 0, .01], .006, '#b7624e', b); if (!d) sph(.014, M('#201712'), s * .036, .19, .1, b); }
    const tl = box(.06, .012, .16, c2, 0, .13, -.17, b); tl.rotation.x = .15; if (d) torus(.036, .007, M('#2c2320'), 0, .17, .07, b).rotation.x = 1;
    if (kind !== 'dove') b.scale.setScalar(.78); bake(b); g.scale.setScalar(1.7);
    if (dead) { b.rotation.z = 1.45; b.position.set(.08, .07, 0); g.rotation.y = rnd() * 6; }
    this.b = b; this.dead = dead; this.hx = x; this.hz = z; this.n = rnd() * 3; this.ph = rnd() * 9; this.r = 1.1;
  }
  update(dt, t) {
    if (this.dead) return; this.n -= dt; const g = this.root;
    if (this.n < 0) { this.n = rr(1.2, 3.6); this.tx = this.hx + rr(-this.r, this.r); this.tz = this.hz + rr(-this.r, this.r); this.h = 0; }
    if (this.tx !== undefined && this.n > .7) { const dx = this.tx - g.position.x, dz = this.tz - g.position.z, L = Math.hypot(dx, dz); if (L > .06) { g.position.x += dx / L * dt * .75; g.position.z += dz / L * dt * .75; g.rotation.y = Math.atan2(dx, dz); this.b.position.y = Math.abs(Math.sin(t * 13 + this.ph)) * .05; this.b.rotation.x = 0; return; } }
    this.b.position.y = 0; this.b.rotation.x = Math.max(0, Math.sin(t * 6 + this.ph)) * .75;
  }
}
export function rat(parent, x, z) {
  const g = grp(parent, x, 0, z, true), f = M('#6f6257'); sph(.075, f, 0, .08, 0, g, .85, .85, 1.7); sph(.045, f, 0, .09, .14, g, .85, .85, 1.35); for (const s of [-1, 1]) { sph(.02, M('#b98f84'), s * .03, .135, .115, g, 1, 1, .4); sph(.006, M('#0e0a08', { r: .1 }), s * .025, .105, .18, g); }
  tube([[0, .07, -.12], [.05, .04, -.22], [-.04, .02, -.32], [.03, .02, -.42]], .008, M('#b08c80'), g, 12); bake(g); g.scale.setScalar(1.7); return g;
}

/* =============== 紅豆植株 =============== */
// 頂點屬性 part：0 莖、1 葉、2 花、3 莢；以 uniform 控制生長、落葉、著花、結莢與收割
export function cropUniforms(o = {}) {
  const d = { uTime: 0, uGrow: 1, uLeaf: 1, uFlower: 0, uPod: 0, uDry: 0, uPodDry: 0, uWind: 1, ...o }, u = {};
  for (const k in d) u[k] = { value: d[k] };
  u.uCut = { value: new THREE.Vector4(1e6, 0, 0, 1) }; // x 前緣、已完成 z、行程寬、方向
  return u;
}
const VS_HEAD = `attribute vec3 pivot; attribute float rnd; attribute float part; varying float vDead;
uniform float uTime,uGrow,uLeaf,uFlower,uPod,uDry,uPodDry,uWind; uniform vec4 uCut;
`;
const VS_BODY = `vec3 transformed=position;
{ float ir=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); float k=1.;
  if(part>.5&&part<1.5) k=clamp(uLeaf*1.6-(rnd*.35+ir*.25),0.,1.); else if(part>1.5&&part<2.5) k=clamp(uFlower*1.4-rnd*.4,0.,1.); else if(part>2.5) k=clamp(uPod*1.3-rnd*.3,0.,1.);
  transformed=mix(pivot,transformed,k)*(uGrow*(.86+.28*ir));
  float w=sin(uTime*1.7+instanceMatrix[3].x*.7+instanceMatrix[3].z*.4)+.5*sin(uTime*3.9+instanceMatrix[3].z*1.9+ir*6.);
  transformed.x+=w*.02*uWind*transformed.y*(1.+part*.3); transformed.z+=w*.011*uWind*transformed.y;
  float ix=instanceMatrix[3].x, iz=instanceMatrix[3].z;
  bool cut = iz>uCut.y+uCut.z*.5 || (abs(iz-uCut.y)<=uCut.z*.5 && (uCut.w>0.?ix<uCut.x:ix>uCut.x));
  if(uCut.x<9e5 && cut) transformed*=vec3(.8,.16,.8)*step(part,.5);
}`;
const VS_COLOR = `{ float ir=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); float d=clamp(uDry*1.5-(rnd*.3+ir*.2),0.,1.);
  if(part>.5&&part<1.5){ vColor=mix(vColor,vec3(.55,.40,.06),d); vColor=mix(vColor,vec3(.30,.18,.07),clamp(d*2.-1.,0.,1.)); vColor*=.85+.3*ir; }
  else if(part>2.5) vColor=mix(vColor,vec3(.50,.33,.14),clamp(uPodDry*1.3-rnd*.3,0.,1.)); else if(part<.5) vColor=mix(vColor,vec3(.27,.17,.08),d); }`;
function patch(mat, u) { mat.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = VS_HEAD + s.vertexShader.replace('#include <begin_vertex>', VS_BODY).replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\n' + VS_COLOR + '\n#endif'); }; return mat; }

export function cropGeometry({ detail = false, narrow = false, pods = 5, leaves = 6 } = {}) {
  const P = [], N = [], Cc = [], Pv = [], R = [], K = [], col = new THREE.Color();
  const tri = (a, b, c, n, cl, pv, r, k) => { for (const v of [a, b, c]) { P.push(...v); N.push(...n); Cc.push(cl.r, cl.g, cl.b); Pv.push(...pv); R.push(r); K.push(k); } };
  const add = (g, cl, pv, r, k) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); Cc.push(cl.r, cl.g, cl.b); Pv.push(...pv); R.push(r); K.push(k); } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), stemC = new THREE.Color('#6f8a3c'), H = .46;
  const st = new THREE.CylinderGeometry(.006, .011, H, detail ? 8 : 4, 1, true); st.translate(0, H / 2, 0); add(st, stemC, [0, 0, 0], 0, 0);
  for (let i = 0; i < leaves; i++) {
    const f = (i + 1) / leaves, a = i * 2.4 + .4, y = H * (.2 + f * .72), L = .13 + .07 * Math.sin(f * 3.1), dir = V(Math.cos(a), .75 + f * .35, Math.sin(a)).normalize(), base = V(0, y, 0), end = base.clone().addScaledVector(dir, L), rn = 1 - f + rnd() * .1;
    if (detail) { const c = new THREE.CylinderGeometry(.003, .004, L, 6, 1, true); c.translate(0, L / 2, 0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)); c.translate(0, y, 0); add(c, stemC, base.toArray(), rn, 1); }
    else { const s = V(-dir.z, 0, dir.x).normalize().multiplyScalar(.004), q = [base.clone().sub(s), base.clone().add(s), end.clone().add(s), end.clone().sub(s)].map(v => v.toArray()); tri(q[0], q[1], q[2], [0, 1, 0], stemC, base.toArray(), rn, 1); tri(q[0], q[2], q[3], [0, 1, 0], stemC, base.toArray(), rn, 1); }
    for (let j = -1; j <= 1; j++) { // 三出複葉
      const b = a + j * 1.25, fw = V(Math.cos(b), j ? -.12 : .06, Math.sin(b)).normalize(), sd = V(-fw.z, 0, fw.x).normalize(), l = (j ? .105 : .125) * (.8 + f * .35), w = l * (narrow ? .27 : .46), o = end.clone().addScaledVector(fw, .012);
      const seg = detail ? 7 : 2, prof = t => Math.sin(Math.PI * Math.pow(t, .72)) * (1 - t * .12); col.set(['#4f8233', '#5b9040', '#47762f'][(i + j + 1) % 3]);
      let pm = o, pl = o, pr = o;
      for (let s = 1; s <= seg; s++) {
        const t = s / seg, dr = -.35 * l * t * t, m = o.clone().addScaledVector(fw, l * t).add(V(0, dr, 0)), ww = s === seg ? 0 : w * prof(t), le = m.clone().addScaledVector(sd, ww).add(V(0, ww * .28, 0)), ri = m.clone().addScaledVector(sd, -ww).add(V(0, ww * .28, 0));
        const nl = V(0, 1, 0).addScaledVector(sd, -.3).addScaledVector(fw, .3 * t).normalize().toArray(), nr = V(0, 1, 0).addScaledVector(sd, .3).addScaledVector(fw, .3 * t).normalize().toArray(), pv = base.toArray();
        const c2 = col.clone().multiplyScalar(.9 + .2 * t);
        if (s > 1) { tri(pm.toArray(), pl.toArray(), m.toArray(), nl, c2, pv, rn, 1); tri(pm.toArray(), m.toArray(), pr.toArray(), nr, c2, pv, rn, 1); }
        if (ww) { tri(pl.toArray(), le.toArray(), m.toArray(), nl, c2, pv, rn, 1); tri(pr.toArray(), m.toArray(), ri.toArray(), nr, c2, pv, rn, 1); }
        pm = m; pl = le; pr = ri;
      }
    }
  }
  const fc = new THREE.Color('#f0c419'), pc = new THREE.Color('#7fa04a');
  for (let i = 0; i < pods; i++) {
    const a = i * 2.1 + 1, y = H * (.3 + .55 * i / pods), base = V(Math.cos(a) * .02, y, Math.sin(a) * .02);
    const fl = detail ? new THREE.SphereGeometry(.013, 10, 8) : new THREE.OctahedronGeometry(.02); fl.scale(1, .75, 1.2); fl.translate(Math.cos(a) * .06, y + .035, Math.sin(a) * .06); add(fl, fc, [Math.cos(a) * .06, y + .035, Math.sin(a) * .06], rnd(), 2);
    const e = V(Math.cos(a), 0, Math.sin(a)), cv = new THREE.QuadraticBezierCurve3(base, base.clone().addScaledVector(e, .07).add(V(0, .015, 0)), base.clone().addScaledVector(e, .1).add(V(0, -.075, 0)));
    const pg = new THREE.TubeGeometry(cv, detail ? 14 : 2, detail ? .0068 : .0085, detail ? 8 : 3, false); if (detail) { const q = pg.attributes.position; for (let s = 0; s <= 14; s++) { const ce = cv.getPoint(s / 14), k = Math.sin(Math.PI * Math.min(1, s / 14 * .96 + .03)) ** .35 * (1 + .16 * Math.sin(s * 2.6)); for (let r = 0; r <= 8; r++) { const n = s * 9 + r; q.setXYZ(n, ce.x + (q.getX(n) - ce.x) * k, ce.y + (q.getY(n) - ce.y) * k, ce.z + (q.getZ(n) - ce.z) * k); } } }
    add(pg, pc, base.toArray(), rnd(), 3);
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', Cc, 3], ['pivot', Pv, 3], ['rnd', R, 1], ['part', K, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
  return g;
}
export function crop(parent, geo, u, spots, scale = 1, shadow = true) {
  const m = new THREE.InstancedMesh(geo, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: THREE.DoubleSide }), u), spots.length), o = new THREE.Object3D();
  m.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), u);
  spots.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.y = rnd() * 6.28; o.scale.setScalar(scale); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.castShadow = shadow; m.receiveShadow = true; m.userData.keep = true; m.computeBoundingSphere(); parent.add(m); return m;
}

/* =============== 紅豆（單粒、豆莢） =============== */
export function beanGeometry(color = C.bean, hi = true) {
  const g = new THREE.SphereGeometry(1, hi ? 36 : 14, hi ? 24 : 10), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(color), w = new THREE.Color('#f3ead9'), d = new THREE.Color('#4a0d14'), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const e = v => Math.sign(v) * Math.pow(Math.abs(v), .86); x = e(x) * 1.3; y = e(y); z = e(z) * .96;
    const hil = hi && Math.abs(x) < .56 && Math.abs(y) < .15 && z > 0; if (hil) z += .02; p.setXYZ(i, x, y, z);
    q.copy(a); if (hil) q.copy(w); else if (Math.abs(x) < .68 && Math.abs(y) < .25 && z > 0) q.lerp(d, .6); else q.multiplyScalar(.92 + rnd() * .16); c.set([q.r, q.g, q.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
export function bigPod(parent, color, s = 1, n = 6) { // 剖開的放大豆莢
  const g = grp(parent, 0, 0, 0, true), L = 1.9 * s, mat = new THREE.MeshStandardMaterial({ color: '#c2a067', roughness: .8, side: THREE.DoubleSide }), gm = new THREE.CylinderGeometry(.17 * s, .17 * s, L, 18, 40, true, Math.PI / 2, Math.PI), p = gm.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / L + .5, k = Math.pow(Math.sin(Math.PI * THREE.MathUtils.clamp(y, .012, .988)), .3) * (1 + .13 * Math.cos((y * n) * 6.283 + Math.PI)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  gm.rotateZ(Math.PI / 2); gm.computeVertexNormals(); const m = new THREE.Mesh(gm, mat); m.castShadow = m.receiveShadow = true; g.add(m);
  // 讓開口朝向 +z
  m.rotation.x = 0;
  const bg = beanGeometry(color); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(bg, beanMat); b.scale.setScalar(.098 * s); b.position.set(((i + .5) / n - .5) * L * .93, 0, .035 * s); b.rotation.set(rr(-.25, .25), rr(-.2, .2), rr(-.2, .2)); b.castShadow = true; g.add(b); }
  return g;
}

/* =============== 機械 =============== */
export function wheel(parent, x, y, z, r, w, rim = '#d9c04a', lugs = 18) {
  const g = grp(parent, x, y, z, true), T = M('#222326', { r: .95 });
  const t = lathe([[r * .62, -w / 2], [r * .92, -w / 2], [r * .985, -w * .36], [r, 0], [r * .985, w * .36], [r * .92, w / 2], [r * .62, w / 2]], T, 0, 0, 0, g, 36); t.rotation.z = Math.PI / 2;
  for (let i = 0; i < lugs; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / lugs * 6.283, l = box(w * .52, .05 * r + .02, .085 * r, T, s * w * .24, Math.cos(a) * r, Math.sin(a) * r, g); l.rotation.set(a, s * .45, 0, 'XYZ'); l.castShadow = false; }
  for (const s of [-1, 1]) { const d = cyl(r * .63, r * .63, .03, M(rim, { r: .5 }), s * w * .3, 0, 0, g, 24); d.rotation.z = Math.PI / 2; const h = cyl(r * .2, r * .24, .09, M(rim, { r: .4 }), s * w * .4, 0, 0, g, 14); h.rotation.z = Math.PI / 2; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, n = cyl(.02, .02, .03, C.steel, s * (w * .3 + .025), Math.cos(a) * r * .38, Math.sin(a) * r * .38, g, 6); n.rotation.z = Math.PI / 2; } }
  bake(g); return g;
}
function cab(g, w, h, d, y, z, paint) { // 駕駛艙：柱、頂、玻璃
  const P = M('#26292b', { r: .5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rod([sx * w / 2, y, z + sz * d / 2], [sx * w * .46, y + h, z + sz * d * .44], .035, P, g);
  box(w * 1.08, .1, d * 1.06, M(paint, { r: .45 }), 0, y + h + .04, z, g); box(w * .9, .05, d * .9, M('#f2f2ee'), 0, y + h + .11, z, g);
  const gl = (a, b, x, zz, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), glass); m.position.set(x, y + h / 2, zz); m.rotation.y = ry; g.add(m); };
  gl(w * .94, h * .96, 0, z + d * .47, 0); gl(w * .94, h * .96, 0, z - d * .47, 0); gl(d * .92, h * .96, w * .48, z, Math.PI / 2); gl(d * .92, h * .96, -w * .48, z, Math.PI / 2);
}
export function tractor(parent, paint = '#2c6aa0') {
  const g = grp(parent, 0, 0, 0, true), B = M(paint, { r: .4 }), D = M(C.dark, { r: .6 });
  box(.7, .34, 2.5, D, 0, .72, .25, g); box(.74, .5, 1.35, B, 0, 1.13, 1.05, g); const nose = cyl(.37, .37, .5, B, 0, 1.13, 1.72, g, 24); nose.scale.z = .35; box(.72, .1, 1.3, B, 0, 1.4, 1.05, g).rotation.x = .04;
  for (let i = 0; i < 6; i++) { box(.56, .02, .02, M('#8d9498', { m: .7, r: .4 }), 0, .96 + i * .06, 1.86, g); for (const s of [-1, 1]) box(.012, .03, .8, D, s * .374, 1.0 + i * .055, 1.05, g); }
  for (const s of [-1, 1]) { sph(.085, M('#fff7dc', { r: .15, emissive: '#fff0c0', emissiveIntensity: .5 }), s * .25, 1.27, 1.83, g, 1, .8, .5); const f = box(.36, .06, 1.15, B, s * .72, 1.42, -.55, g); box(.36, .5, .06, B, s * .72, 1.2, -1.1, g); f.rotation.x = 0; box(.3, .05, .3, D, s * .58, .62, .25, g); box(.26, .04, .26, D, s * .62, .38, .27, g); rod([s * .52, .38, .27], [s * .5, .95, .2], .02, D, g); }
  cyl(.035, .035, .85, M('#5b5f62', { m: .7, r: .4 }), .28, 1.8, 1.45, g, 12); cyl(.055, .055, .4, D, .28, 1.68, 1.45, g, 12); sph(.07, M('#f08a24', { r: .3, emissive: '#f08a24', emissiveIntensity: .35 }), .45, 2.86, -.7, g, 1, 1.2, 1);
  cab(g, 1.2, 1.5, 1.3, 1.25, -.45, paint); box(.5, .1, .46, D, 0, 1.28, -.62, g); box(.5, .55, .1, D, 0, 1.55, -.86, g);
  rod([0, 1.25, .1], [0, 1.72, -.12], .025, D, g); const sw = torus(.17, .018, D, 0, 1.74, -.13, g); sw.rotation.x = -1.0;
  rod([-.35, .7, -1.05], [-.35, .55, -1.75], .035, D, g); rod([.35, .7, -1.05], [.35, .55, -1.75], .035, D, g); rod([0, 1.1, -1.05], [0, 1.05, -1.75], .03, D, g);
  bake(g);
  const W = [wheel(g, -.72, .82, -.55, .82, .42), wheel(g, .72, .82, -.55, .82, .42), wheel(g, -.6, .5, 1.35, .5, .28, '#d9c04a', 14), wheel(g, .6, .5, 1.35, .5, .28, '#d9c04a', 14)];
  const driver = new Person(g, 0, .77, -.62, 0, { sit: true, shirt: '#e2dfd2', pants: '#3f4c5c', hat: '#3d6b45', pose: 'drive', skin: '#c08a62' });
  return { g, wheels: W, driver, roll(d) { W[0].rotation.x = W[1].rotation.x += d / .82; W[2].rotation.x = W[3].rotation.x += d / .5; } };
}
export function seeder(parent) { // 真空播種機，接在曳引機後方
  const g = grp(parent, 0, 0, -2.3, true), R = M('#c43a2b', { r: .45 }), D = M(C.dark, { r: .6 }), S = M(C.steel, { m: .7, r: .4 }), H = M('#f0d36a', { r: .5 }), spin = [];
  box(2.9, .13, .13, R, 0, .92, .35, g); box(2.9, .1, .1, R, 0, .92, -.1, g); for (const x of [-1.3, -.5, .5, 1.3]) box(.08, .08, .5, R, x, .92, .12, g);
  rod([0, .92, .35], [0, 1.3, .5], .04, R, g); for (const s of [-1, 1]) rod([s * .35, .92, .35], [0, 1.3, .5], .03, R, g);
  for (const x of [-1.35, 0, 1.35]) { rod([x, .9, .35], [x, .3, .4], .035, D, g); for (const s of [-1, 1]) { const pl = box(.34, .3, .03, S, x + s * .13, .2, .38, g); pl.rotation.set(.35, s * .8, 0); } } // 開溝犁
  for (const x of [-.95, -.42, .42, .95]) {
    box(.34, .38, .36, H, x, 1.24, -.1, g); box(.36, .03, .38, D, x, 1.445, -.1, g); box(.3, .02, .3, M(C.bean, { r: .35 }), x, 1.41, -.1, g); cyl(.17, .06, .22, H, x, .98, -.1, g, 4).rotation.y = .785;
    const dk = cyl(.16, .16, .05, S, x + .1, .72, -.1, g, 24); dk.rotation.z = Math.PI / 2; box(.07, .3, .2, D, x, .62, -.1, g); rod([x, .5, -.1], [x, .1, -.05], .028, S, g); rod([x, .55, -.15], [x, .22, -.62], .025, D, g);
    tube([[x + .1, .78, -.12], [x + .1, 1.0, -.38], [x * .4, 1.32, -.42], [0, 1.28, -.3]], .026, M('#1c1d1f', { r: .7 }), g, 20);
    const w = grp(g, x, .2, -.65, true); const c = cyl(.19, .19, .1, D, 0, 0, 0, w, 22); c.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const b = box(.11, .03, .3, S, 0, 0, 0, w); b.rotation.x = i * .628; } bake(w); spin.push(w);
  }
  const fan = cyl(.24, .24, .16, R, 0, 1.36, -.24, g, 26); fan.rotation.x = Math.PI / 2; cyl(.09, .09, .18, D, 0, 1.36, -.25, g, 16).rotation.x = Math.PI / 2;
  bake(g); return { g, spin, roll(d) { spin.forEach(w => w.rotation.x += d / .19); } };
}
export function combine(parent) { // 履帶式豆類聯合收穫機
  const g = grp(parent, 0, 0, 0, true), R = M('#c8452c', { r: .42 }), W = M('#e9e7df', { r: .5 }), D = M(C.dark, { r: .6 }), S = M(C.steel, { m: .7, r: .4 });
  const tt = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f1011'; c.fillRect(0, 0, w, 20); c.fillStyle = '#4a4c50'; c.fillRect(0, 20, w, 5); }, [1, 1]);
  const tm = new THREE.MeshStandardMaterial({ map: tt, roughness: .95 });
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.absarc(-1.05, 0, .33, Math.PI / 2, Math.PI * 1.5); sh.absarc(1.05, 0, .33, -Math.PI / 2, Math.PI / 2); const eg = new THREE.ExtrudeGeometry(sh, { depth: .42, bevelEnabled: false, curveSegments: 14 }); const u = eg.attributes.uv, p = eg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); u.setXY(i, p.getZ(i), Math.abs(x) <= 1.06 ? (y > 0 ? x : -x) * 6 : Math.atan2(y, Math.abs(x) - 1.05) * 2); }
    eg.rotateY(-Math.PI / 2); const m = new THREE.Mesh(eg, tm); m.position.set(s * .72 + .21, .34, -.1); m.castShadow = true; m.userData.keep = true; g.add(m);
    for (let i = -2; i <= 2; i++) { const w = cyl(.17, .17, .46, M('#d9c04a', { r: .5 }), s * .72, .3, -.1 + i * .48, g, 18); w.rotation.z = Math.PI / 2; }
  }
  box(1.75, .2, 2.9, D, 0, .8, -.15, g); box(1.8, 1.0, 2.0, R, 0, 1.4, -.55, g); box(1.82, .12, 2.02, W, 0, 1.55, -.55, g); box(1.4, .55, 1.3, W, -.15, 2.15, -.75, g); // 糧箱
  box(1.3, .03, 1.2, M(C.bean, { r: .35 }), -.15, 2.41, -.75, g); for (const s of [-1, 1]) box(.05, .16, 1.3, W, -.15 + s * .69, 2.48, -.75, g); for (const s of [-1, 1]) box(1.4, .16, .05, W, -.15, 2.48, -.75 + s * .64, g);
  for (let i = 0; i < 7; i++) box(.02, .05, .7, D, .91, 1.15 + i * .09, -.9, g); cyl(.05, .05, .6, D, .7, 2.2, -1.4, g, 12);
  cab(g, .95, 1.25, .95, 1.3, .85, '#c8452c'); box(.46, .1, .4, D, 0, 1.32, .72, g); box(.46, .5, .08, D, 0, 1.56, .5, g);
  const ug = grp(g, -.75, 2.4, -1.25, true); cyl(.11, .11, 2.7, R, 0, .1, 1.2, ug, 14).rotation.x = Math.PI / 2; cyl(.13, .1, .35, D, 0, -.05, 2.55, ug, 14); bake(ug);
  const fd = box(.75, .42, 1.3, R, .1, .78, 1.55, g); fd.rotation.x = .32; // 餵入室
  // 割臺
  box(2.7, .07, .75, S, 0, .24, 2.55, g); box(2.7, .6, .07, R, 0, .5, 2.2, g); for (const s of [-1, 1]) { box(.05, .52, 1.0, R, s * 1.36, .42, 2.6, g); const c = cyl(.01, .09, .55, R, s * 1.36, .24, 3.3, g, 10); c.rotation.x = 1.57; }
  for (let i = 0; i < 27; i++) { const t = cyl(.004, .02, .15, S, -1.3 + i * .1, .2, 2.99, g, 5); t.rotation.x = 1.57; }
  const au = grp(g, 0, .42, 2.45, true); const ac = cyl(.09, .09, 2.6, S, 0, 0, 0, au, 14); ac.rotation.z = 1.57; for (let i = 0; i < 26; i++) { const f = box(.012, .34, .2, S, -1.25 + i * .1, 0, 0, au); f.rotation.x = i * .7 * (i < 13 ? 1 : -1); } bake(au);
  const reel = grp(g, 0, .82, 2.8, true); const ax = cyl(.03, .03, 2.7, D, 0, 0, 0, reel, 10); ax.rotation.z = 1.57;
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, y = Math.cos(a) * .42, z = Math.sin(a) * .42; const b = cyl(.022, .022, 2.62, M('#d9c04a', { r: .5 }), 0, y, z, reel, 8); b.rotation.z = 1.57; for (const s of [-1.25, 0, 1.25]) rod([s, 0, 0], [s, y, z], .014, D, reel); for (let k = 0; k < 14; k++) box(.01, .15, .01, S, -1.24 + k * .19, y - .07, z, reel); }
  bake(reel); for (const s of [-1, 1]) rod([s * 1.4, .7, 2.1], [s * 1.4, .82, 2.8], .03, R, g);
  bake(g);
  const driver = new Person(g, 0, .82, .7, 0, { sit: true, shirt: '#b9c6cc', pants: '#40454d', hat: '#a33a2c', pose: 'drive', skin: '#b98158' });
  return { g, driver, reel, au, ug, roll(d) { tt.offset.y += d * 1.2; }, spin(d) { reel.rotation.x += d; au.rotation.x += d * 3; } };
}
export function truck(parent) { // 藍色小貨車
  const g = grp(parent, 0, 0, 0, true), B = M('#2f67a8', { r: .38 }), D = M(C.dark, { r: .6 });
  box(1.6, .16, 4.3, D, 0, .5, 0, g); box(1.64, .62, 1.35, B, 0, .92, 1.45, g); box(1.56, .66, 1.05, B, 0, 1.5, 1.3, g); const ws = box(1.42, .56, .04, M('#22313a', { r: .1, m: .2 }), 0, 1.5, 1.85, g); ws.rotation.x = -.14;
  for (const s of [-1, 1]) { box(.03, .42, .7, M('#22313a', { r: .1 }), s * .785, 1.55, 1.32, g); box(.36, .18, .05, M('#fff7dc', { r: .12, emissive: '#fff0c0', emissiveIntensity: .4 }), s * .56, .92, 2.13, g); box(.05, .2, .14, D, s * .95, 1.4, 1.78, g); box(.2, .16, .04, M('#b3261e', { r: .3 }), s * .66, .62, -2.13, g); }
  box(1.0, .16, .05, D, 0, .92, 2.14, g); box(1.66, .16, .1, M('#cfd2d2', { r: .4 }), 0, .56, 2.14, g); box(.5, .15, .02, M('#ffffff'), 0, .56, 2.2, g);
  box(1.7, .06, 2.7, texMat(TX.wood(2, 3)), 0, .74, -.75, g); for (const s of [-1, 1]) box(.05, .36, 2.7, B, s * .84, .94, -.75, g); box(1.7, .36, .05, B, 0, .94, -2.1, g); box(1.7, .7, .06, B, 0, 1.1, .62, g);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const k = box(.5, .24, .58, M(['#d9cba8', '#cdbd95', '#e0d4b5'][(i + j) % 3], { r: .95 }), -.54 + i * .54, .9 + (j > 2 ? .24 : 0), -.1 - (j % 3) * .64, g); k.rotation.y = rr(-.05, .05); }
  bake(g); const W = [[-.7, 1.4], [.7, 1.4], [-.7, -1.2], [.7, -1.2]].map(([x, z]) => wheel(g, x, .34, z, .34, .2, '#c9cdcd', 0));
  return { g, roll(d) { W.forEach(w => w.rotation.x += d / .34); } };
}
