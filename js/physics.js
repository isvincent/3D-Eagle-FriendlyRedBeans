// Rapier 物理：色彩選別機的豆粒、市集可拖曳的木箱與籃子
import * as THREE from 'three';
import { beanGeometry } from './world/models.js';
import { beanMat } from './world/kit.js';

const MAX = 170;
export async function createPhysics(scene, stations, ctx) {
  const R = (await import('../vendor/rapier/rapier.es.js')).default; await R.init();
  const world = new R.World({ x: 0, y: -9.81, z: 0 }), S = stations.S;
  const fixed = (hx, hy, hz, x, y, z, rz = 0, fr = .7) => world.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setRotation({ x: 0, y: 0, z: Math.sin(rz / 2), w: Math.cos(rz / 2) }).setFriction(fr));
  // 地面、市集地坪與牆
  fixed(200, 1, 200, 0, -1, 0);
  const m = stations.G[9].position; fixed(6.5, .1, 5, m.x, .1, m.z); fixed(5.8, 2, .1, m.x, 2, m.z - 4.2); fixed(1.5, .42, .55, m.x + 2.7, .6, m.z + 1.4); for (const x of [-5.7, -1.9, 1.9, 5.7]) fixed(.11, 1.8, .11, m.x + x, 1.9, m.z + 3);
  // 色選機
  const s = stations.G[8].position, ox = s.x + 3.6, oy = .2, oz = s.z, f = (hx, hy, hz, x, y, z, r, fr) => fixed(hx, hy, hz, ox + x, oy + y, oz + z, r, fr);
  f(.875, .025, .5, 1.02, 2.56, 0, .5, .12); for (const k of [-1, 1]) { f(.95, .3, .02, 1.02, 2.75, k * .52, .5, .05); f(.75, .6, .02, 1.68, 3.75, k * .56, 0, .05); f(1.1, .5, .02, -.4, .82, k * .54, 0, .1); f(1.6, 1.2, .02, -.6, 2.3, k * .56, 0, .05); }
  f(.025, .5, .6, 1.06, 3.75, 0, .35, .05); f(.025, .55, .6, 2.3, 3.75, 0, -.35, .05); f(.03, .4, .6, 1.98, 3.1, 0, 0, .05);
  for (const x of [-.47, 1.03, -.605, -1.955]) f(.025, .475, .55, x, .82, 0, 0, .1); f(2.1, .05, .6, -.4, .33, 0, 0, .9);

  /* ---------- 豆粒 ---------- */
  const mk = c => { const q = new THREE.InstancedMesh(beanGeometry(c, false), beanMat, MAX); q.castShadow = true; q.frustumCulled = false; q.count = 0; scene.add(q); return q; };
  const gm = mk('#9a1c2b'), bm = mk('#57483d'), beans = [], o = new THREE.Object3D(); let queue = 0, qt = 0;
  const kill = b => { world.removeRigidBody(b.body); };
  stations.act._pour = () => { queue = Math.min(queue + 60, 120); ctx.audio.sfx('pour'); };
  stations.act.sortReset = () => { beans.splice(0).forEach(kill); queue = 0; S.good = S.bad = S.wrong = 0; S.lost = 0; ctx.sync(); };
  S.lost = 0;
  const spawn = () => {
    if (beans.length >= MAX) kill(beans.shift());
    const bad = Math.random() < .16, r = bad ? .038 + Math.random() * .012 : .045 + Math.random() * .006;
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(ox + 1.68 + (Math.random() - .5) * .5, oy + 4.1 + Math.random() * .2, oz + (Math.random() - .5) * .8).setLinearDamping(.55).setAngularDamping(.6).setCcdEnabled(true));
    body.setRotation({ x: Math.random(), y: Math.random(), z: Math.random(), w: 1 }, true);
    world.createCollider(R.ColliderDesc.capsule(r * .32, r * .95).setRotation({ x: 0, y: 0, z: .7071, w: .7071 }).setRestitution(.22).setFriction(.3).setDensity(1.2), body);
    beans.push({ body, bad, r, st: 0 });
  };
  function judge(b) {
    const lv = b.body.linvel(); b.body.setLinvel({ x: -.5 - Math.random() * .25, y: Math.max(lv.y, -1.2), z: lv.z * .5 }, true); // 出料口限速
    const p = S.sens / 100, hit = b.bad ? Math.random() < .5 + .5 * Math.pow(p, .6) : Math.random() < Math.pow(Math.max(0, (p - .55) / .45), 2) * .32;
    if (hit) { const v = b.body.linvel(); b.body.setLinvel({ x: -3.3, y: v.y + .4, z: v.z * .4 }, true); S.jet = 1; }
  }

  /* ---------- 可拖曳物件 ---------- */
  const props = ctx.props.map(p => {
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...p.pos).setAngularDamping(1.2).setLinearDamping(.2));
    const c = p.cyl ? R.ColliderDesc.cylinder(p.cyl[0], p.cyl[1]) : R.ColliderDesc.cuboid(...p.half); world.createCollider(c.setMass(p.mass).setFriction(.8).setRestitution(.05), body);
    p.mesh.traverse(q => q.userData.prop = p); return Object.assign(p, { body, h: p.cyl ? p.cyl[0] : p.half[1] });
  });
  let held = null; const target = new THREE.Vector3();
  const api = {
    meshes: props.map(p => p.mesh),
    grab(prop) { held = prop; prop.body.wakeUp(); target.copy(prop.mesh.position); target.y += .25; ctx.audio.sfx('pop'); },
    move(ray) {
      if (!held) return; const hit = world.castRay(new R.Ray(ray.origin, ray.direction), 60, true, undefined, undefined, undefined, held.body); if (!hit) return;
      const t = hit.timeOfImpact ?? hit.toi, p = ray.origin.clone().addScaledVector(ray.direction, t);
      target.set(THREE.MathUtils.clamp(p.x, m.x - 5, m.x + 11), Math.min(p.y, 2.6) + held.h + .14, THREE.MathUtils.clamp(p.z, m.z - 3, m.z + 12));
    },
    release() { if (held) { const v = held.body.linvel(); held.body.setLinvel({ x: v.x * .25, y: 0, z: v.z * .25 }, true); held = null; ctx.audio.sfx('drop'); } },
    resetProps() { props.forEach(p => { p.body.setTranslation({ x: p.pos[0], y: p.pos[1], z: p.pos[2] }, true); p.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); p.body.setLinvel({ x: 0, y: 0, z: 0 }, true); p.body.setAngvel({ x: 0, y: 0, z: 0 }, true); }); },
    stackHeight() { let top = 0; props.forEach(p => { const y = p.body.translation().y + p.h; const v = p.body.linvel(); if (p !== held && Math.abs(v.y) < .05) top = Math.max(top, y); }); return top; },
    get holding() { return !!held; }, update,
  };
  let acc = 0, warm = 40;
  function update(dt, active) {
    if (active !== 8 && active !== 9 && active !== 0 && warm <= 0) return; if (warm > 0) warm--;
    if (queue > 0) { qt -= dt; if (qt <= 0) { qt = .045; queue--; spawn(); } }
    acc = Math.min(acc + dt, .06); let changed = false;
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      if (held) { const p = held.body.translation(), v = new THREE.Vector3(target.x - p.x, target.y - p.y, target.z - p.z).multiplyScalar(11).clampLength(0, 9), q = held.body.rotation(); held.body.setLinvel(v, true); held.body.setAngvel({ x: -q.x * 9 * Math.sign(q.w || 1), y: held.body.angvel().y * .8, z: -q.z * 9 * Math.sign(q.w || 1) }, true); }
      world.step();
      for (const b of beans) { if (b.st === 2) continue; const p = b.body.translation(), x = p.x - ox, y = p.y - oy;
        if (b.st === 0 && x < .22 && y < 2.12) { b.st = 1; judge(b); }
        if (b.st === 1 && y < 1.15) { b.st = 2; changed = true; if (x > -.54) { S.good++; if (b.bad) S.wrong++; } else { S.bad++; if (!b.bad) S.lost++; } } }
    }
    if (changed) ctx.sync(true);
    let g = 0, n = 0; for (const b of beans) { const p = b.body.translation(), q = b.body.rotation(); o.position.set(p.x, p.y, p.z); o.quaternion.set(q.x, q.y, q.z, q.w); o.scale.setScalar(b.r); if (b.bad) o.scale.y *= .8; o.updateMatrix(); b.bad ? bm.setMatrixAt(n++, o.matrix) : gm.setMatrixAt(g++, o.matrix); }
    gm.count = g; bm.count = n; gm.instanceMatrix.needsUpdate = bm.instanceMatrix.needsUpdate = true;
    for (const p of props) { const a = p.body.translation(), q = p.body.rotation(); p.mesh.position.set(a.x, a.y, a.z); p.mesh.quaternion.set(q.x, q.y, q.z, q.w); }
  }
  return api;
}
