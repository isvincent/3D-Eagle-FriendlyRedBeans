// 天空、日照、地形、道路、水圳、遠山與田野背景
import * as THREE from 'three';
import { M, TX, texMat, box, cyl, plane, grp, bake, rnd, rr, rod, tube, sign, canvasTex } from './kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const HILL = { x: -10, z: -66, h: 10, r: 17 };
export function groundY(x, z) {
  const d = Math.hypot(x - HILL.x, z - HILL.z);
  const k = THREE.MathUtils.smoothstep(HILL.r * 1.9 - d, 0, HILL.r * 1.5);
  return HILL.h * k;
}

/* ---------- 天空與日照 ---------- */
const PRESET = {
  dawn:  { el: 16, az: 118, top: '#4f8fc0', hor: '#f3d9bd', sun: '#ffd9a8', si: 2.6, hi: .75, fog: '#e6d8c8', ex: 1.0, cloud: '#fff1e2', env: .55 },
  day:   { el: 50, az: 205, top: '#2f7fc1', hor: '#cfe4ea', sun: '#fff4e0', si: 3.4, hi: .8, fog: '#d3e3e6', ex: .98, cloud: '#ffffff', env: .6 },
  dusk:  { el: 13, az: 236, top: '#40558a', hor: '#f0b283', sun: '#ffc795', si: 2.7, hi: .62, fog: '#d9b196', ex: 1.05, cloud: '#ffcfae', env: .5 },
};
const WARM = new THREE.Color('#fff1dc');
export class Env {
  constructor(scene, renderer, low) {
    this.scene = scene; this.renderer = renderer; this.name = 'day';
    this.u = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() }, uCloud: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uT: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vP; uniform vec3 uTop,uHor,uSunC,uCloud,uSun; uniform float uT;
        float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
        float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }
        void main(){ vec3 d=normalize(vP); float h=max(d.y,0.);
          vec3 c=mix(uHor,uTop,pow(h,.5)); float s=max(dot(d,uSun),0.);
          c+=uSunC*(pow(s,900.)*9.+pow(s,60.)*.32+pow(s,6.)*.12);
          if(d.y>.01){ vec2 p=d.xz/(d.y+.16)*1.15+vec2(uT*.006,uT*.002); float f=fbm(p); float e=fbm(p+uSun.xz*.18);
            float a=smoothstep(.5,.74,f)*smoothstep(.015,.2,d.y); c=mix(c,uCloud*(.82+.4*clamp(f-e+.35,0.,1.)),a*.9); }
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(520, 40, 24), mat); this.dome.frustumCulled = false; scene.add(this.dome);
    this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true;
    const s = this.sun.shadow; s.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); s.bias = -.0004; s.normalBias = .035; s.camera.near = 10; s.camera.far = 260;
    scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#dcecf2', '#7a6a4c', .8); scene.add(this.hemi);
    scene.fog = new THREE.Fog('#d3e3e6', 90, 420);
    this.pm = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene(); this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat));
    const g = new THREE.Mesh(new THREE.CircleGeometry(49, 24), new THREE.MeshBasicMaterial({ color: '#6c6a45' })); g.rotation.x = -Math.PI / 2; g.position.y = -2; this.envScene.add(g);
    this.cur = this.read('day'); this.apply(); this.bakeEnv(); this.span = 30;
  }
  read(n) { const p = PRESET[n]; return { ...p, top: new THREE.Color(p.top), hor: new THREE.Color(p.hor), sun: new THREE.Color(p.sun), fog: new THREE.Color(p.fog), cloud: new THREE.Color(p.cloud) }; }
  apply() {
    const c = this.cur, e = c.el * Math.PI / 180, a = c.az * Math.PI / 180;
    // 方位角：0 為北（-z）、90 為東（+x）、180 為南（+z）
    this.dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
    this.u.uTop.value.copy(c.top); this.u.uHor.value.copy(c.hor); this.u.uSunC.value.copy(c.sun); this.u.uCloud.value.copy(c.cloud); this.u.uSun.value.copy(this.dir);
    this.sun.color.copy(c.sun); this.sun.intensity = c.si; this.hemi.intensity = c.hi; this.hemi.color.copy(c.hor).lerp(WARM, .55);
    this.scene.fog.color.copy(c.fog); this.renderer.toneMappingExposure = c.ex; this.scene.environmentIntensity = c.env;
  }
  bakeEnv() { const old = this.rt; this.rt = this.pm.fromScene(this.envScene, .02, .1, 100); this.scene.environment = this.rt.texture; old && old.dispose(); }
  set(name, gsap, dur = 3) {
    if (this.name === name) return; this.name = name; this.onchange && this.onchange(name);
    const from = this.cur, a = { ...from, top: from.top.clone(), hor: from.hor.clone(), sun: from.sun.clone(), fog: from.fog.clone(), cloud: from.cloud.clone() }, b = this.read(name), k = { v: 0 };
    this.tw && this.tw.kill();
    this.tw = gsap.to(k, { v: 1, duration: dur, ease: 'sine.inOut', onUpdate: () => {
      for (const n of ['el', 'az', 'si', 'hi', 'ex', 'env']) this.cur[n] = a[n] + (b[n] - a[n]) * k.v;
      for (const n of ['top', 'hor', 'sun', 'fog', 'cloud']) this.cur[n].copy(a[n]).lerp(b[n], k.v);
      this.apply();
    }, onComplete: () => this.bakeEnv() });
  }
  update(t, focus, dist) {
    this.u.uT.value = t; this.dome.position.set(focus.x, 0, focus.z);
    this.scene.fog.near = Math.max(90, dist * 1.05); this.scene.fog.far = this.scene.fog.near + 330;
    const want = THREE.MathUtils.clamp(dist * .95, 14, 80);
    if (Math.abs(want - this.span) > this.span * .12) { this.span = want; const c = this.sun.shadow.camera; c.left = c.bottom = -want; c.right = c.top = want; c.updateProjectionMatrix(); }
    const s = this.span / 40, fx = Math.round(focus.x / s) * s, fz = Math.round(focus.z / s) * s;
    this.sun.target.position.set(fx, 0, fz); this.sun.position.set(fx, 0, fz).addScaledVector(this.dir, 130);
  }
}

/* ---------- 地形與田野 ---------- */
export function buildLand(scene, low) {
  const land = grp(scene);
  // 地面
  const g = new THREE.PlaneGeometry(760, 760, 152, 152); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)) - .02);
  g.computeVertexNormals();
  const ground = new THREE.Mesh(g, texMat(TX.grass(110, 110))); ground.receiveShadow = true; scene.add(ground);

  // 田野拼布：遠方的水稻、綠肥、休耕田
  const mats = [texMat(TX.rice(5, 4)), texMat(TX.rice(5, 4, '#c9b04e', '#9c8a3a')), texMat(TX.beds(3, 2, '#7a5c42')), texMat(TX.rice(6, 5, '#7c9b46', '#496b2b')),
    new THREE.MeshStandardMaterial({ color: '#8fa3a4', roughness: .08, metalness: .2 })];
  const patch = grp(land);
  for (let x = -230; x < 260; x += 34) for (let z = -190; z < 190; z += 24) {
    const cx = x + 17, cz = z + 12;
    if (cz > -38 && cz < 46 && cx > -66 && cx < 104) continue;
    if (Math.hypot(cx - HILL.x, cz - HILL.z) < 46) continue;
    if (Math.abs(cz) < 14) continue;
    const m = plane(32, 22, mats[(rnd() * mats.length) | 0], cx, .03, cz, patch); m.receiveShadow = false;
  }
  bake(patch);

  // 農路
  const road = grp(land);
  plane(420, 7, texMat(TX.asphalt(60, 1)), 20, .05, 0, road);
  const line = M('#e9e6d8', { r: .9 });
  for (let x = -185; x < 225; x += 6) box(2.6, .012, .12, line, x, .06, 0, road).castShadow = false;
  const conc = texMat(TX.concrete(60, 1));
  // 水圳
  box(420, .5, .25, conc, 20, .12, 6.2, road); box(420, .5, .25, conc, 20, .12, 8.4, road);
  for (let x of [-38, -2, 34, 70]) box(5, .16, 3, texMat(TX.concrete(2, 1)), x, .42, 7.3, road);
  bake(road);
  const water = plane(420, 2, new THREE.MeshStandardMaterial({ color: '#5f7f7c', roughness: .06, metalness: .35, normalMap: null }), 20, .24, 7.3, land);
  water.userData.keep = true;

  // 遠山（大武山系）
  const mk = (r0, r1, hh, col, sd, a0, a1) => {
    const pts = [], idx = [], N = 220; let s = sd;
    const n = x => Math.sin(x * 3.1 + s) * .5 + Math.sin(x * 7.7 + s * 2) * .26 + Math.sin(x * 17.3 + s * 3) * .13 + Math.sin(x * 41 + s) * .06;
    for (let i = 0; i <= N; i++) {
      const a = a0 + (a1 - a0) * i / N, e = Math.sin(Math.PI * i / N) ** .5, h = hh * e * (.62 + .42 * n(a * 2.2));
      pts.push(Math.cos(a) * r0, -2, Math.sin(a) * r0, Math.cos(a) * (r0 + r1) / 2, h * .55 + Math.sin(a * 90 + s) * hh * .05, Math.sin(a) * (r0 + r1) / 2, Math.cos(a) * r1, Math.max(h, 1), Math.sin(a) * r1);
      if (i < N) { const k = i * 3; idx.push(k, k + 1, k + 3, k + 1, k + 4, k + 3, k + 1, k + 2, k + 4, k + 2, k + 5, k + 4); }
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); G.setIndex(idx); G.computeVertexNormals();
    const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true, side: THREE.DoubleSide })); m.position.set(20, 0, 0); scene.add(m);
  };
  mk(250, 330, 64, '#4f6b54', 1.3, -2.7, .55); mk(320, 400, 104, '#5f7f86', 4.1, -2.35, .7);

  palms(land, low); farmhouse(land, -86, -24, .5); farmhouse(land, 122, 30, -2.5); poles(land); bushes(land, low);
  return { water };
}

// 檳榔樹：屏東平原最有代表性的線條
function palms(parent, low) {
  const trunk = new THREE.CylinderGeometry(.09, .15, 8, 8); trunk.translate(0, 4, 0);
  const parts = [];
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * 6.283, up = .35 + (i % 3) * .28, L = 2.3, g = new THREE.PlaneGeometry(.62, L, 2, 6); g.translate(0, L / 2, 0);
    const q = g.attributes.position; for (let j = 0; j < q.count; j++) { const y = q.getY(j) / L, x = q.getX(j); q.setXYZ(j, x * (1 - y * .75) * Math.min(1, y * 5 + .25), y * L * .9 * up + Math.abs(x) * -.35 * 1, y * L * .82 - 0); q.setY(j, q.getY(j) - y * y * 1.25); }
    g.rotateY(a); g.translate(0, 8.35, 0); parts.push(g);
  }
  const sheath = new THREE.CylinderGeometry(.13, .1, .9, 8); sheath.translate(0, 8.1, 0); parts.push(sheath);
  const crown = mergeGeometries(parts); crown.computeVertexNormals();
  const at = [];
  for (let x = -120; x < 150; x += 7.5) if (![-42, 0, 42, 80].some(s => Math.abs(x - s) < 11.5)) at.push([x + rr(-.6, .6), -8.5 + rr(-.4, .4)]);
  for (let i = 0; i < (low ? 60 : 150); i++) { const x = rr(-210, 250), z = rnd() > .5 ? rr(-150, -100) : rr(60, 150); at.push([x, z]); }
  for (let i = 0; i < 26; i++) at.push([rr(104, 116), rr(-36, 40)], [rr(-78, -68), rr(-36, 44)]);
  const T = new THREE.InstancedMesh(trunk, M('#b7ab95'), at.length), K = new THREE.InstancedMesh(crown, new THREE.MeshStandardMaterial({ color: '#5c8038', roughness: .7, side: THREE.DoubleSide }), at.length), o = new THREE.Object3D();
  at.forEach(([x, z], i) => { o.position.set(x, groundY(x, z), z); o.rotation.set(rr(-.03, .03), rnd() * 6, rr(-.03, .03)); o.scale.setScalar(rr(.8, 1.15)); o.updateMatrix(); T.setMatrixAt(i, o.matrix); K.setMatrixAt(i, o.matrix); });
  T.castShadow = K.castShadow = true; T.frustumCulled = K.frustumCulled = false; parent.add(T, K);
}
function bushes(parent, low) {
  const parts = []; for (let i = 0; i < 6; i++) { const g = new THREE.IcosahedronGeometry(rr(.45, .8), 1); g.translate(rr(-.6, .6), rr(.3, .8), rr(-.6, .6)); parts.push(g); }
  const g = mergeGeometries(parts), n = low ? 50 : 130, m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95, flatShading: true }), n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const x = rr(-110, 140), z = rnd() > .4 ? rr(-46, -38) : rr(46, 56); o.position.set(x, groundY(x, z), z); o.rotation.y = rnd() * 6; o.scale.set(rr(.8, 1.9), rr(.7, 1.5), rr(.8, 1.9)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(rr(.23, .3), rr(.38, .52), rr(.13, .21))); }
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m);
}
// 紅磚三合院
function farmhouse(parent, x, z, ry) {
  const h = grp(parent, x, 0, z); h.rotation.y = ry;
  const brick = texMat(TX.brick(4, 2)), tile = texMat(TX.tile(8, 3)), wing = (w, d, px, pz, r) => {
    const g = grp(h, px, 0, pz); g.rotation.y = r; box(w, 2.8, d, brick, 0, 1.4, 0, g);
    for (const s of [-1, 1]) { const t = box(w + .8, .14, d / 2 + .9, tile, 0, 3.35, s * (d / 4 + .12), g); t.rotation.x = s * .46; }
    box(w + .9, .3, .3, M('#8d3f2c'), 0, 4.0, 0, g);
    for (let i = -1; i <= 1; i++) { box(1, i ? 1 : 2.1, .1, M(i ? '#3f6d75' : '#6b3a26'), i * w * .3, i ? 1.6 : 1.05, d / 2 + .03, g); }
  };
  wing(12, 5, 0, 0, 0); wing(8, 4, -6.6, 6.8, Math.PI / 2); wing(8, 4, 6.6, 6.8, -Math.PI / 2);
  plane(9, 9, texMat(TX.concrete(3, 3)), 0, .06, 7, h);
  bake(h);
}
function poles(parent) {
  const g = grp(parent), m = M('#a7a39a'), w = M('#33363a', { r: .6 });
  let prev = null;
  for (let x = -130; x <= 160; x += 36) {
    cyl(.13, .19, 8.6, m, x, 4.3, 10.2, g, 10); box(.12, .12, 2, m, x, 8, 10.2, g);
    for (const z of [-.8, .8]) cyl(.05, .07, .2, M('#6d4a3b'), x, 8.16, 10.2 + z, g, 8);
    if (prev !== null) for (const z of [-.8, .8]) tube([[prev, 8.25, 10.2 + z], [(prev + x) / 2, 7.5, 10.2 + z], [x, 8.25, 10.2 + z]], .018, w, g, 14);
    prev = x;
  }
  bake(g);
}

/* ---------- 樹木（夜棲林） ---------- */
export function forest(parent, spots) {
  const leaf = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 108; g.save(); g.translate(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); g.rotate(rnd() * 6.3); g.fillStyle = ['#4b6e33', '#5f8540', '#3d5c2b', '#76984a'][(rnd() * 4) | 0]; g.beginPath(); g.ellipse(0, 0, 13, 5, 0, 0, 7); g.fill(); g.restore(); }
  });
  const mat = new THREE.MeshStandardMaterial({ map: leaf, alphaTest: .45, side: THREE.DoubleSide, roughness: .85 });
  const parts = [], tg = [];
  for (let i = 0; i < 46; i++) {
    const a = rnd() * 6.283, y = rr(-1, 1), r = Math.sqrt(1 - y * y) * rr(.55, 1), s = rr(1.7, 2.5), g = new THREE.PlaneGeometry(s, s);
    g.rotateX(rr(-1.2, 1.2)); g.rotateY(rnd() * 6.3); g.translate(Math.cos(a) * r * 2.5, 6.3 + y * 1.9, Math.sin(a) * r * 2.5);
    const n = g.attributes.normal, q = g.attributes.position; for (let j = 0; j < n.count; j++) { const v = new THREE.Vector3(q.getX(j), q.getY(j) - 5.4, q.getZ(j)).normalize(); n.setXYZ(j, v.x, v.y, v.z); }
    parts.push(g);
  }
  const t0 = new THREE.CylinderGeometry(.17, .34, 5.4, 9); t0.translate(0, 2.7, 0); tg.push(t0);
  for (let i = 0; i < 5; i++) { const b = new THREE.CylinderGeometry(.05, .12, 3, 6); b.translate(0, 1.5, 0); b.rotateZ(.75); b.rotateY(i * 1.26); b.translate(0, 3.8 + i * .25, 0); tg.push(b); }
  const L = new THREE.InstancedMesh(mergeGeometries(parts), mat, spots.length), T = new THREE.InstancedMesh(mergeGeometries(tg), M('#6d5a48'), spots.length), o = new THREE.Object3D(), c = new THREE.Color();
  spots.forEach(([x, z, s], i) => { o.position.set(x, groundY(x, z) - .1, z); o.rotation.y = rnd() * 6; o.scale.setScalar(s); o.updateMatrix(); L.setMatrixAt(i, o.matrix); T.setMatrixAt(i, o.matrix); L.setColorAt(i, c.setHSL(.25, .15, rr(.68, .95))); });
  L.castShadow = T.castShadow = L.receiveShadow = true; L.frustumCulled = T.frustumCulled = false; parent.add(L, T);
}
