// 主程式：渲染、鏡頭、導覽流程、點選與拖曳
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STATIONS, PEOPLE } from './content.js';
import { Env, buildLand, groundY } from './world/env.js';
import { buildStations } from './world/stations.js';
import { Audio3 } from './audio.js';
import { Narrator } from './narrator.js';
import { $, el, renderInfo, dashboards, quiz, settings } from './ui.js';

const gsap = window.gsap, V3 = (...a) => new THREE.Vector3(...a);
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760, still = matchMedia('(prefers-reduced-motion: reduce)');
const store = (k, d) => localStorage.getItem('erb.' + k) ?? d;
const LOW = store('quality', 'auto') === 'low' || (store('quality', 'auto') === 'auto' && mobile);

const app = window.erb = { st: 0, seg: 0, sen: 0, playing: false, auto: true, quality: store('quality', 'auto'), seen: new Set(JSON.parse(store('seen', '[]'))), audio: new Audio3(), narrator: new Narrator() };
app.narrator.rate = +store('rate', 1); app.narrator.enabled = store('speak', '1') === '1';

/* ---------- 渲染器 ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: !mobile || devicePixelRatio < 2, powerPreference: 'high-performance' }); }
catch (e) { $('#loadMsg').textContent = '這個瀏覽器無法啟動 WebGL。請更新瀏覽器，或開啟硬體加速後重新整理。'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.ACESFilmicToneMapping;
let ratio = Math.min(devicePixelRatio, app.quality === 'high' ? 2 : LOW ? 1.4 : 1.75);
const lamp = new THREE.PointLight('#ffe9c8', 0, 26, 1.1); // 室內補光，跟著目前站點移動
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, .1, 1200), controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { enableDamping: true, dampingFactor: .07, minDistance: 1.4, maxDistance: 190, maxPolarAngle: 1.54, rotateSpeed: .65, zoomSpeed: .9 }); controls.listenToKeyEvents = () => {};
camera.position.set(-34, 17, 58); controls.target.set(-6, 5, -10);

/* ---------- 版面：讓主體避開說明面板 ---------- */
const off = { x: 0, y: 0 };
function layout() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .85 ? 56 : w / h < 1.2 ? 48 : 42; camera.clearViewOffset(); shift(true);
}
function shift(now) {
  const open = !$('#panel').classList.contains('shut'), intro = document.body.classList.contains('intro'), narrow = innerWidth <= 760; let x = 0, y = 0;
  if (!intro) { if (narrow) y = innerHeight * (open ? .21 : .06); else { x = open ? -($('#panel').offsetWidth + 16) / 2 : 0; y = innerHeight < 480 ? 20 : 36; } }
  const set = () => { camera.setViewOffset(innerWidth, innerHeight, off.x, off.y, innerWidth, innerHeight); }; gsap.killTweensOf(off); if (now) { off.x = x; off.y = y; set(); } else gsap.to(off, { x, y, duration: .5, onUpdate: set });
}
addEventListener('resize', layout);

/* ---------- 鏡頭 ---------- */
let flight = null, follow = null, kiteCam = false, lastTouch = 0;
function fly(P, T, dur = 2.6) { // P、T 可為向量或函式
  flight && flight.kill(); const p0 = camera.position.clone(), t0 = controls.target.clone(), k = { v: 0 }, gp = typeof P === 'function' ? P : () => P, gt = typeof T === 'function' ? T : () => T, a = V3(), b = V3(), lift = Math.min(9, p0.distanceTo(gp(a)) * .09);
  const step = () => { camera.position.lerpVectors(p0, gp(a), k.v); camera.position.y += Math.sin(k.v * Math.PI) * lift; controls.target.lerpVectors(t0, gt(b), k.v); };
  flight = gsap.to(k, { v: 1, duration: still.matches ? .01 : dur, ease: 'power2.inOut', onUpdate: step, onComplete: () => { flight = null; } });
}
const spread = () => { const a = innerWidth / innerHeight, side = innerWidth > 760 && !$('#panel').classList.contains('shut') ? 1.2 : 1; return (a < .85 ? 1.32 : a < 1.2 ? 1.15 : 1) * side; };
app.shot = (name, dur) => {
  endKite(); const s = STATIONS[app.st], v = s.views[name] || s.views.main;
  if (typeof v === 'string') { const n = v.split(':')[1]; return app.followView(n, n === 'seeder' ? [5.2, 5.4, 6.2] : [6.4, 5, 7], [0, .9, 0]); }
  follow = null; const o = V3(...s.origin), t = V3(v[3], v[4], v[5]).add(o), p = V3(v[0], v[1], v[2]).add(o); p.sub(t).multiplyScalar(spread()); if (!app.st && name === 'main') { const eff = Math.max(.5, (innerWidth - (innerWidth > 760 && !$('#panel').classList.contains('shut') ? $('#panel').offsetWidth : 0)) / innerHeight); p.setLength(THREE.MathUtils.clamp(168 / eff, 100, 178)); } p.add(t); p.y = Math.max(p.y, groundY(p.x, p.z) + .8); fly(p, t, dur ?? (camera.position.distanceTo(p) > 40 ? 3.6 : 2.4));
};
app.followView = (n, offp, look) => { endKite(); const obj = app.stations.follow[n], w = V3(), q = V3(...offp).multiplyScalar(spread()), l = V3(...look); fly(o => o.copy(obj.getWorldPosition(w)).add(q), o => o.copy(obj.getWorldPosition(w)).add(l), 2.6); follow = { obj, last: obj.getWorldPosition(V3()) }; };
app.toggleKite = () => { if (kiteCam) { endKite(); app.shot('main'); } else { follow = null; flight && flight.kill(); kiteCam = true; controls.enabled = false; app.toast('正在跟著黑鳶飛。再按一次「老鷹視角」就會離開。'); app.audio.kite(); } $('[data-t=kite]').setAttribute('aria-pressed', kiteCam); };
function endKite() { if (!kiteCam) return; kiteCam = false; controls.enabled = true; $('[data-t=kite]').setAttribute('aria-pressed', false); const d = V3(); camera.getWorldDirection(d); controls.target.copy(camera.position).addScaledVector(d, 20); }

/* ---------- 導覽 ---------- */
const sentences = STATIONS.map(s => s.segments.map(g => Narrator.split(g.text)));
app.go = (i, { play = app.playing, dur } = {}) => {
  closeTalk(); app.narrator.stop(); app.st = i = (i + STATIONS.length) % STATIONS.length; app.seg = app.sen = 0; const s = STATIONS[i];
  app.seen.add(i); localStorage.setItem('erb.seen', JSON.stringify([...app.seen])); if (i !== 3) app.setSky('day'); if (i === 7) app.stations.act.harvestReady();
  $('#pnum').textContent = i || '全'; $('#ptitle').textContent = s.title; $('#plead').textContent = s.lead; renderInfo(i); mountDash(i); $('#pbody').scrollTop = 0; $('#caption').textContent = '';
  [...$('#strip').children].forEach((li, k) => { const b = li.firstChild; b.setAttribute('aria-current', k === i); b.classList.toggle('seen', app.seen.has(k)); if (k === i) { const sp = $('#strip'); sp.scrollTo({ left: li.offsetLeft - sp.clientWidth / 2 + li.clientWidth / 2, behavior: 'smooth' }); } });
  const ind = { 1: [0, 3.6, 0], 4: [0, 4.2, 2], 8: [0, 5.6, 1.5], 9: [0, 3.2, 1] }[i]; lamp.intensity = ind ? 26 : 0; if (ind) lamp.position.set(...ind).add(V3(...s.origin));
  mountHots(i); progress(); app.playing = play; document.body.classList.toggle('playing', play); if (play) speak(); else app.shot('main', dur);
};
function speak() {
  const segs = STATIONS[app.st].segments, seg = segs[app.seg], list = sentences[app.st][app.seg];
  if (app.sen === 0) { if (performance.now() - lastTouch > 7000 || app.seg === 0) app.shot(seg.view); if (seg.act) { const f = app.stations.act[seg.act]; f && f(); } }
  $('#caption').textContent = list[app.sen]; progress(); app.audio.duck(true);
  app.narrator.say(list[app.sen], { onend: () => {
    if (!app.playing) return; if (++app.sen < list.length) return speak(); app.sen = 0; if (++app.seg < segs.length) return speak();
    app.seg = 0; app.audio.duck(false); $('#caption').textContent = '';
    if (app.auto && app.st < STATIONS.length - 1) { app.wait = setTimeout(() => app.playing && app.go(app.st + 1), 900); } else { app.pause(); progress(1); if (app.st === STATIONS.length - 1) { app.toast('導覽完成。按「測驗」看看你記得多少。'); app.audio.sfx('ok'); } }
  } });
}
app.play = () => { closeTalk(true); app.audio.start(); app.playing = true; document.body.classList.add('playing'); $('#play').setAttribute('aria-label', '暫停導覽'); speak(); };
app.pause = () => { clearTimeout(app.wait); app.playing = false; document.body.classList.remove('playing'); $('#play').setAttribute('aria-label', '播放導覽'); app.narrator.stop(); app.audio.duck(false); };
function progress(f) { const s = sentences[app.st], tot = s.reduce((a, b) => a + b.length, 0), n = s.slice(0, app.seg).reduce((a, b) => a + b.length, 0) + app.sen; $('#prog i').style.width = (f ?? n / tot) * 100 + '%'; }

/* ---------- 人物對話 ---------- */
let talkWho = null;
app.talk = id => {
  const wasPlaying = app.playing; app.pause(); closeTalk(true); const d = PEOPLE[id], p = app.stations.people[id]; talkWho = p; p.resume = wasPlaying; p.wave(); endKite();
  const w = p.root.getWorldPosition(V3()), s = p.root.scale.x, dir = camera.position.clone().sub(w).setY(0); if (dir.lengthSq() < .01) dir.set(0, 0, 1); dir.normalize(); if (!['watcher'].includes(id) && dir.z < .25) dir.set(dir.x * .6, 0, .8).normalize();
  p.face(w.x + dir.x * 3, w.z + dir.z * 3); follow = null; const side = V3(dir.z, 0, -dir.x).multiplyScalar(innerWidth > 760 ? .35 : 0); fly(w.clone().addScaledVector(dir, 3.3 * spread()).add(V3(0, 1.75 * s, 0)), w.clone().add(V3(0, 1.08 * s, 0)).add(side), 1.5);
  const say = t => { $('#talkText').textContent = t; p.talking = true; app.audio.duck(true); app.narrator.say(t, { pitch: d.pitch, onend: () => { p.talking = false; app.audio.duck(false); } }); };
  $('#talkName').textContent = d.name; $('#talkQ').replaceChildren(...d.qa.map(([q, a]) => { const b = el('button', { type: 'button', onclick: () => { b.classList.add('did'); say(a); } }, q); return b; }));
  $('#talk').hidden = false; document.body.classList.add('talking'); say(d.hello); if (d.act && d.act !== 'dusk' && !d.act.endsWith('Toggle')) app.stations.act[d.act]?.();
  if (d.act && d.act.endsWith('Toggle')) $('#talkQ').prepend(el('button', { type: 'button', onclick: () => { app.stations.act[d.act](); closeTalk(true); app.shot('machine'); } }, '發動／停止機器'));
};
function closeTalk(quiet) { if (!talkWho) return; talkWho.talking = false; talkWho.unface(); app.narrator.stop(); app.audio.duck(false); $('#talk').hidden = true; document.body.classList.remove('talking'); const r = talkWho.resume; talkWho = null; if (quiet !== true && r === true && quiet === 'btn') app.play(); }
$('#talkClose').onclick = () => { const r = talkWho && talkWho.resume; closeTalk(true); if (r) app.play(); else app.shot('main'); };

/* ---------- 面板 ---------- */
let dash = [], dashSync = null, dashLive = false, tab = 'info';
function mountDash(i) { const r = dash[i](); $('#pdash').replaceChildren(...r[0]); dashSync = r[1]; dashLive = !!r[2]; dashSync && dashSync(); }
app.sync = () => { app._dirty = true; };
app.openPanel = t => { tab = t; for (const [k, a, b] of [['info', '#tabInfo', '#pinfo'], ['dash', '#tabDash', '#pdash']]) { $(a).setAttribute('aria-selected', k === t); $(b).hidden = k !== t; } $('#pbody').scrollTop = 0; dashSync && dashSync(); setPanel(true); };
function setPanel(open) { $('#panel').classList.toggle('shut', !open); document.body.classList.toggle('noside', !open); $('#grip').setAttribute('aria-expanded', open); $('#pbody').inert = !open; shift(); }
let tt; app.toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600 + m.length * 90); };
const SKY = { dawn: '清晨', day: '白天', dusk: '黃昏' }; app.setSky = n => app.env.set(n, gsap); app.openQuiz = () => { app.pause(); quiz(app); };
app.setQuality = q => { app.quality = q; localStorage.setItem('erb.quality', q); ratio = Math.min(devicePixelRatio, q === 'high' ? 2 : q === 'low' ? 1 : LOW ? 1.4 : 1.75); layout(); app.toast('已套用解析度。植株密度會在重新整理後調整。'); };
app.install = async () => { app.installEvt.prompt(); await app.installEvt.userChoice; app.installEvt = null; $('#dMore').close(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); app.installEvt = e; });

/* ---------- 場景標籤 ---------- */
let hotEls = []; const tmp = V3();
function mountHots(i) { const box = $('#hots'); hotEls = app.stations.hots[i].map(h => { const e = el('button', { type: 'button', class: 'hot ' + h.kind, 'aria-label': h.label, onclick: () => { app.audio.sfx('click'); h.fn(); } }, h.kind === 'stn' ? [el('span', { class: 'wtag' }, h.num), h.label] : h.label); return { h, e, w: 0 }; }); box.replaceChildren(...hotEls.map(o => o.e)); }
function placeHots() {
  const w = innerWidth, h = innerHeight, done = [], top = 62;
  for (const o of hotEls) { o.h.pos(tmp); const d = tmp.distanceTo(camera.position); tmp.project(camera); const x = (tmp.x * .5 + .5) * w, y = (-tmp.y * .5 + .5) * h; if (tmp.z > 1 || x < 0 || x > w || y < top || y > h - 80 || kiteCam || talkWho || d < 1.5) { if (o.v !== 0) { o.e.style.visibility = 'hidden'; o.v = 0; } continue; }
    if (o.v !== 1) { o.e.style.visibility = ''; o.v = 1; } if (!o.w) o.w = o.e.offsetWidth; const hit = done.some(q => Math.abs(q.x - x) < (q.w + o.w) / 2 + 4 && Math.abs(q.y - y) < 36); if (o.m !== hit) { o.e.classList.toggle('mini', hit); o.m = hit; } done.push({ x, y, w: hit ? 26 : o.w }); o.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
}

/* ---------- 指標：點選、拖曳物件 ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null; const cv = renderer.domElement;
const aim = e => { ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera); };
const pick = () => { const l = app.stations.hits; const r = ray.intersectObjects(l, false)[0]; return r && r.distance < 75 && app.st ? r : null; };
cv.addEventListener('pointerdown', e => { lastTouch = performance.now(); down = { x: e.clientX, y: e.clientY, t: lastTouch, id: e.pointerId }; if (flight && !kiteCam) { flight.kill(); flight = null; } cv.classList.add('drag');
  if (app.phys && app.st === 9) { aim(e); const r = ray.intersectObjects(app.phys.meshes, true)[0]; if (r && r.object.userData.prop) { app.phys.grab(r.object.userData.prop); controls.enabled = false; cv.setPointerCapture(e.pointerId); } } }, true);
cv.addEventListener('pointermove', e => { if (!app.stations) return; if (app.phys && app.phys.holding) { if (e.pointerId === down.id) { aim(e); app.phys.move(ray.ray); } return; } if (down) lastTouch = performance.now(); else if (e.pointerType === 'mouse') { aim(e); const h = pick(), pr = app.phys && app.st === 9 && ray.intersectObjects(app.phys.meshes, true)[0]; cv.classList.toggle('hit', !!(h || pr)); cv.title = pr ? '拖曳搬動' : h ? h.object.userData.label : ''; } });
const up = e => { cv.classList.remove('drag'); if (app.phys && app.phys.holding) { app.phys.release(); controls.enabled = true; down = null; return; } if (down && e.type === 'pointerup' && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && performance.now() - down.t < 500) { aim(e); const h = pick(); if (h) { app.audio.sfx('click'); h.object.userData.fn(); } } down = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', () => { lastTouch = performance.now(); if (flight) { flight.kill(); flight = null; } }, { passive: true });

/* ---------- 迴圈 ---------- */
const clock = new THREE.Clock(); let time = 0, fT = 0, fN = 0, warm = 0;
const f1 = V3(), f2 = V3(), f3 = V3();
function frame() {
  const dt = Math.min(clock.getDelta(), .06); time += dt; const st = app.stations;
  st.update(dt, time, app.st); app.phys && app.phys.update(dt, app.st);
  if (follow && !flight) { follow.obj.getWorldPosition(f1); f2.copy(f1).sub(follow.last); camera.position.add(f2); controls.target.add(f2); } if (follow) follow.obj.getWorldPosition(follow.last);
  if (kiteCam) { const k = app.ctx.kites[0].root; k.getWorldPosition(f1); f2.set(0, 0, 1).applyQuaternion(k.quaternion).setY(0).normalize(); f3.copy(f1).addScaledVector(f2, -4.4); f3.y += 1.5; camera.position.lerp(f3, 1 - Math.exp(-dt * 3.2)); f1.addScaledVector(f2, 7); f1.y -= 1.4; controls.target.lerp(f1, 1 - Math.exp(-dt * 4)); camera.lookAt(controls.target); }
  else { if (document.body.classList.contains('intro') && !still.matches) { const a = time * .022 - .55; camera.position.set(Math.sin(a) * 62 - 4, 15 + Math.sin(time * .1) * 1.5, Math.cos(a) * 62 - 6); } controls.update(); const g = groundY(camera.position.x, camera.position.z) + .45; if (camera.position.y < g) camera.position.y = g; }
  app.env.update(time, controls.target, camera.position.distanceTo(controls.target)); app.audio.listener = camera.position;
  if (app._dirty || (dashLive && (app._lt = (app._lt || 0) + dt) > .25)) { app._dirty = false; app._lt = 0; if (tab === 'dash' && dashSync) dashSync(); }
  if (fN % 2 === 0) renderer.shadowMap.needsUpdate = true; // 陰影隔幀更新，減輕負擔
  renderer.render(scene, camera); placeHots();
  fT += dt; fN++; if (fT > 2.5) { const fps = fN / fT; app.fps = fps; if (app.quality === 'auto' && ++warm > 1 && document.visibilityState === 'visible' && fps < 26 && ratio > .8) { ratio = Math.max(.8, ratio - .25); layout(); } fT = fN = 0; }
}

/* ---------- 啟動 ---------- */
async function boot() {
  const msg = $('#loadMsg'), tick = () => new Promise(r => setTimeout(r, 0));
  try { await Promise.race([Promise.all(['500', '800', '900'].map(w => document.fonts.load(`${w} 20px GoRound`, '老鷹紅豆鳥類生態研究站品種館乾燥選別場農會市集慣行撒播0123456789'))), new Promise(r => setTimeout(r, 3500))]); } catch { /* 使用系統字型 */ }
  scene.add(lamp); app.env = new Env(scene, renderer, LOW); app.env.onchange = n => { $('#skyName').textContent = SKY[n]; app.sync(); }; await tick(); buildLand(scene, LOW); await tick();
  const ctx = app.ctx = { gsap, low: LOW, env: app.env, audio: app.audio, sync: app.sync, talk: id => app.talk(id), toast: m => app.toast(m), openPanel: t => app.openPanel(t), engine: (n, k, o) => app.audio.engine(n, k, o) };
  app.stations = buildStations(scene, ctx); STATIONS.forEach((s, i) => { if (i) app.stations.hots[0].push({ label: s.title, num: i, kind: 'stn', pos: v => v.set(s.origin[0], i === 3 ? 21 : [1, 4, 8, 9].includes(i) ? 8.2 : 3.4, s.origin[2]), fn: () => app.go(i) }); });
  dash = dashboards(app); STATIONS.forEach((s, i) => $('#strip').append(el('li', {}, el('button', { type: 'button', 'aria-label': `${i ? '第 ' + i + ' 站 ' : ''}${s.title}`, onclick: () => { app.audio.sfx('click'); app.go(i); } }, el('span', { class: 'wtag' }, i ? String(i) : '全'), el('span', {}, s.short)))));
  app.openPanel('info'); layout(); renderer.compile(scene, camera); renderer.setAnimationLoop(frame); await tick();
  msg.textContent = mobile ? '單指旋轉，雙指縮放。建議開啟聲音。' : '拖曳旋轉，滾輪縮放。建議開啟聲音。'; $('#startTour').disabled = $('#startFree').disabled = false;
  import('./physics.js').then(m => m.createPhysics(scene, app.stations, ctx)).then(p => { app.phys = p; app.sync(); }).catch(e => { console.error(e); app.toast('物理引擎沒有載入，物品暫時不能拖曳。'); });
}
const enter = play => { document.body.classList.remove('intro'); app.audio.start(); if (innerWidth <= 760 && !play) setPanel(true); shift(); app.go(0, { play, dur: 3 }); $('#stage').focus({ preventScroll: true }); };
$('#startTour').onclick = () => enter(true); $('#startFree').onclick = () => enter(false);
$('#play').onclick = () => app.playing ? app.pause() : app.play(); $('#prev').onclick = () => app.go(app.st - 1); $('#next').onclick = () => app.go(app.st + 1); $('#brand').onclick = () => app.go(0);
$('#tabInfo').onclick = () => app.openPanel('info'); $('#tabDash').onclick = () => app.openPanel('dash'); $('#grip').onclick = () => setPanel($('#panel').classList.contains('shut'));
const TOOL = {
  home: () => app.go(0), kite: () => app.toggleKite(), sky: () => { const k = Object.keys(SKY); app.setSky(k[(k.indexOf(app.env.name) + 1) % 3]); }, quiz: () => app.openQuiz(), more: () => { app.pause(); settings(app); },
  sound: b => { app.audio.start(); app.audio.setOn(!app.audio.on); b.setAttribute('aria-pressed', app.audio.on); },
  map: async () => { app.pause(); $('#dMap').showModal(); try { const m = await import('./map.js'); await m.openMap($('#map'), $('#mapList'), $('#mapNote')); let ph = false; document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.dataset.m === 'photo') { ph = !ph; m.setBase(ph ? 'photo' : 'emap'); b.setAttribute('aria-pressed', ph); } else b.dataset.m === 'tw' ? m.wholeTaiwan() : m.pingtung(); }); } catch (e) { console.error(e); $('#mapNote').textContent = '地圖沒有載入。請確認網路後重新開啟。'; } },
};
$('#tools').onclick = e => { const b = e.target.closest('button'); if (b) { app.audio.sfx('click'); TOOL[b.dataset.t](b); } };
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.x').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
addEventListener('keydown', e => { if (document.body.classList.contains('intro') || document.querySelector('dialog[open]') || /INPUT|SELECT/.test(e.target.tagName)) return; const onBtn = e.target.tagName === 'BUTTON'; if (e.key === ' ' && !onBtn) { e.preventDefault(); $('#play').click(); } else if (e.key === 'ArrowRight') app.go(app.st + 1); else if (e.key === 'ArrowLeft') app.go(app.st - 1); else if (/^[hH]$/.test(e.key)) app.go(0); else if (e.key === 'Escape' && talkWho) $('#talkClose').click(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && app.playing) app.pause(); });
if ('serviceWorker' in navigator && isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('離線功能未啟用', e)));
boot().catch(e => { console.error(e); $('#loadMsg').textContent = '場景沒有載入完成。請重新整理；若仍失敗，請改用新版 Chrome、Edge 或 Safari。'; });
