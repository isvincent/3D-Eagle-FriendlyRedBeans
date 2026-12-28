// 說明面板、各站儀表板、測驗、設定
import { STATIONS, SOURCES, VARIETIES, KITE_COUNTS, KITE_EVENTS, QUIZ } from './content.js';
import { STAGE } from './world/stations.js';

export const $ = s => document.querySelector(s);
export const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === 'class' ? e.className = v : k === 'html' ? e.innerHTML = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v !== undefined && v !== false && e.setAttribute(k, v === true ? '' : v);
  kids.flat().forEach(k => k != null && e.append(k)); return e;
};
const btn = (t, fn, c = '') => el('button', { type: 'button', class: 'btn sm ' + c, onclick: fn }, t);
const range = (label, min, max, step, val, fmt, fn) => { const id = 'r' + Math.random().toString(36).slice(2, 8), o = el('output', { for: id }, fmt(val)), i = el('input', { type: 'range', id, min, max, step, value: val, oninput: () => { o.textContent = fmt(+i.value); fn(+i.value); } }); const w = el('div', { class: 'fld' }, el('label', { for: id }, label, o), i); w.set = v => { if (document.activeElement !== i || Math.abs(+i.value - v) > step) i.value = v; o.textContent = fmt(v); }; return w; };
const sw = (label, get, fn) => { const b = el('button', { type: 'button', class: 'sw', role: 'switch', onclick: () => { fn(); b.up(); } }, label); b.up = () => b.setAttribute('aria-checked', !!get()); b.up(); return b; };
const bar = (label, v, max, txt, c) => el('div', { class: 'bar' }, el('p', {}, el('span', {}, label), el('b', {}, txt)), el('i', { style: `--v:${Math.max(0, Math.min(100, v / max * 100))}%;${c ? `--c:${c}` : ''}` }));
const kv = rows => el('div', { class: 'kv' }, rows.flatMap(([a, b]) => [el('span', {}, a), el('b', {}, b)]));
const setT = (n, t) => { if (n.textContent !== t) n.textContent = t; };
const say = () => { const p = el('p', { class: 'say', role: 'status' }); p.put = (t, k = '') => { setT(p, t); p.className = 'say ' + k; }; return p; };

export function renderInfo(i) {
  const s = STATIONS[i], box = $('#pinfo'); box.replaceChildren(
    ...s.notes.flatMap(([h, t]) => [el('h3', {}, h), el('p', {}, t)]),
    el('div', { class: 'facts' }, s.facts.map(([a, b]) => el('div', {}, el('b', {}, a), el('span', {}, b)))),
    el('div', { class: 'srcs' }, '本站資料來源', el('ul', {}, s.src.map(k => el('li', {}, el('a', { href: SOURCES[k].url, target: '_blank', rel: 'noopener' }, SOURCES[k].name))))));
}

/* ---------- 各站儀表板：回傳 [節點陣列, 同步函式] ---------- */
export function dashboards(app) {
  const { S, act } = app.stations, D = [];
  D[0] = () => { const g = el('div', { class: 'row' }, [['dawn', '清晨'], ['day', '白天'], ['dusk', '黃昏']].map(([k, t]) => btn(t, () => app.setSky(k))));
    return [[el('h3', {}, '日照時間'), g, el('h3', {}, '換個角度看田區'), el('div', { class: 'row' }, btn('跟著黑鳶飛', () => app.toggleKite()), btn('跟著小貨車走', () => app.followView('truck', [9, 5, -8], [0, 1, 0]))), el('h3', {}, '三項約定'), kv([['不毒鳥', '切斷二次中毒'], ['機器播種', '鳥吃不到種子'], ['不噴落葉劑', '自然乾枯再收']]), el('h3', {}, '你的進度'), el('p', { class: 'note' }, `已看過 ${app.seen.size} / ${STATIONS.length} 站。點下方的翼標編號，可以直接前往任何一站。`)], () => { [...g.children].forEach((b, i) => b.setAttribute('aria-pressed', app.env.name === ['dawn', 'day', 'dusk'][i])); }]; };

  D[1] = () => { const ys = KITE_COUNTS.map(a => a[0]), n = el('p', { class: 'big3' }), ev = say(), r = range('調查年份', 0, ys.length - 1, 1, ys.indexOf(S.year), v => ys[v] + ' 年', v => { clearInterval(act._ci); S.year = ys[v]; app.sync(); }), b = btn('播放歷年變化', () => act.chartPlay(), 'primary'), m = el('i'), sig = el('div', { class: 'meter' }, m), st = el('p', { class: 'note' });
    return [[n, r, ev, el('div', { class: 'row' }, b), el('h3', {}, '無線電追蹤'), el('p', { class: 'note' }, '助理轉動天線，訊號越強，提示音越急促。'), sig, st, el('div', { class: 'row' }, btn('開始追蹤', () => act.antenna()))],
      () => { const y = S.year, v = KITE_COUNTS.find(a => a[0] === y)[1]; setT(n, `${v.toLocaleString()} 隻`); r.set(ys.indexOf(y)); ev.put(KITE_EVENTS[y]); m.parentNode.style.setProperty('--v', (S.antenna > 0 ? S.signal * 100 : 0) + '%'); setT(st, S.antenna > 0 ? `訊號強度 ${Math.round(S.signal * 100)}%` : '尚未開始'); }, true]; };

  D[2] = () => { const o = say(), a = sw('田埂放置加保扶毒餌', () => S.bait, () => { S.bait = !S.bait; app.sync(); }), b = sw('使用老鼠藥', () => S.ratBait, () => { S.ratBait = !S.ratBait; app.sync(); });
    return [[el('p', { class: 'note' }, '切換左邊田區的做法，觀察場景裡的毒物路徑。'), a, b, o, el('h3', {}, '三種做法比一比'), kv([['撒播＋毒餌', '小鳥、黑鳶都受害'], ['撒播＋不放毒', '種子損失較多'], ['機器播種', '種子與鳥都安全']]), el('h3', {}, '想一想'), el('p', {}, '如果只禁止毒餌，卻沒有提供新的播種方法，農民會遇到什麼困難？')],
      () => { a.up(); b.up(); S.bait && S.ratBait ? o.put('兩條路徑同時存在。黑鳶從小鳥和老鼠身上都可能吃到毒。', 'bad') : S.bait ? o.put('毒餌 → 麻雀、斑鳩 → 黑鳶。中毒的小鳥飛不快，最容易被捕食。', 'bad') : S.ratBait ? o.put('老鼠藥 → 老鼠 → 黑鳶。發作要五到七天，不容易被發現。', 'warn') : o.put('兩條路徑都切斷了。小鳥與黑鳶都能在田區安全活動。', 'ok'); }]; };

  D[3] = () => { const o = say(), inp = el('input', { type: 'number', class: 'num', min: 0, max: 40, inputmode: 'numeric', 'aria-label': '你數到幾隻' }), go = btn('開始數鳥', () => { act.countGame(); app.shot('main'); }, 'primary'), ans = btn('送出答案', () => { const g = S.game; if (!g || !g.ask || inp.value === '') return; const d = Math.abs(+inp.value - g.n); g.ask = false; g.res = d === 0 ? [`答對了，正是 ${g.n} 隻。你可以去當調查志工了。`, 'ok'] : d === 1 ? [`很接近，正確是 ${g.n} 隻。`, 'warn'] : [`正確是 ${g.n} 隻。試著盯住樹冠上方，飛進去一隻記一隻。`, 'bad']; app.audio.sfx(d ? 'no' : 'ok'); app.sync(); }); const row = el('div', { class: 'row' }, inp, ans);
    return [[el('h3', {}, '夜棲數鳥挑戰'), el('p', {}, '黃昏時，黑鳶會一隻一隻飛進樹林。數數看總共有幾隻。'), el('div', { class: 'row' }, go), row, o, el('h3', {}, '日照時間'), el('div', { class: 'row' }, btn('切到黃昏', () => app.setSky('dusk')), btn('回到白天', () => app.setSky('day'))), el('h3', {}, '辨認重點'), kv([['尾羽', '中央內凹，像魚尾'], ['翼下', '近翼尖有淺色斑'], ['飛行', '少拍翅，多盤旋']])],
      () => { const g = S.game; row.hidden = !(g && g.ask); go.disabled = !!(g && g.run); if (!g) o.put('準備好就按「開始數鳥」。'); else if (g.run) { inp.value = ''; o.put('黑鳶正在歸巢，專心數…', 'warn'); } else if (g.ask) o.put('都飛進去了。你數到幾隻？'); else o.put(...g.res); }]; };

  D[4] = () => { const pick = el('div', { class: 'row' }, Object.entries(VARIETIES).map(([k, v]) => { const b = btn(`${v.nick}`, () => { act['v' + k.slice(1)](); app.shot(k); }); b.k = k; return b; })), out = el('div');
    return [[el('h3', {}, '選一個品種'), pick, out], () => { [...pick.children].forEach(b => b.setAttribute('aria-pressed', b.k === S.variety)); if (out.k === S.variety) return; out.k = S.variety; const v = VARIETIES[S.variety], t = (x, u) => x ? x.toLocaleString() + u : '無公開資料';
      out.replaceChildren(el('h3', {}, `${v.name}　${v.nick}`), el('p', {}, `${v.size}，種皮${v.color}，葉形${v.leaf}。`), bar('百粒重', v.w100 || 0, 25, t(v.w100, ' 公克')), bar('每公頃產量', v.yield || 0, 4000, t(v.yield, ' 公斤')), bar('結莢高度', v.pod || 0, 15, t(v.pod, ' 公分'), '#4d7d39'), bar('種皮率', v.skin || 0, 12, t(v.skin, '%'), '#4d7d39'), el('p', { class: 'say ok' }, '優點：' + v.good), el('p', { class: 'say warn' }, '注意：' + v.weak), el('p', { class: 'note' }, '產量採高雄10號與9號同場試驗的平均值。不同年份、地點與管理方式，結果會不同。')); }]; };

  D[5] = () => { const run = btn('', () => act.seederToggle(), 'primary'), r = range('株距', 6, 18, 1, S.spacing, v => v + ' 公分', v => { S.spacing = v; app.sync(); }), sp = range('行駛速度', .5, 2, .1, S.speed, v => '×' + v.toFixed(1), v => { S.speed = v; app.sync(); }), res = el('div'), o = say();
    return [[el('div', { class: 'row' }, run, btn('靠近機器', () => app.shot('machine')), btn('重新播種', () => act.seederReset())), sp, r, res, o, el('h3', {}, '怎麼算的'), el('p', { class: 'note' }, '畦寬 60 加溝寬 30，共 90 公分種 2 行，所以每公頃有 22,222 公尺的播種行。除以株距得到種子粒數，再以百粒重 21.5 公克換算重量。'), el('h3', {}, '機械播種與撒播'), bar('機械播種 產量', 2582, 3000, '2,582 公斤'), bar('撒播 產量', 2086, 3000, '2,086 公斤', '#a3968c'), bar('機械播種 成本', 55605, 70000, '55,605 元'), bar('撒播 成本', 63373, 70000, '63,373 元', '#a3968c'), el('p', { class: 'note' }, '每公頃，民國 91、92 年秋裡作平均，高雄區農業改良場。')],
      () => { setT(run, S.seeding ? '停止播種機' : '發動播種機'); r.set(S.spacing); sp.set(S.speed); const n = 22222.2 / (S.spacing / 100), kg = n * .215 / 1000; res.replaceChildren(kv([['每公頃種子粒數', Math.round(n).toLocaleString() + ' 粒'], ['每公頃用種量', kg.toFixed(1) + ' 公斤'], ['本次已播', S.seeds.toLocaleString() + ' 粒']])); S.speed > 1.6 ? o.put('太快了。圓盤來不及吸穩，容易漏播，深度也不均勻。', 'bad') : S.spacing < 8 ? o.put('種太密，植株會搶光、互相遮蔭，也容易倒伏和染病。', 'warn') : S.spacing > 12 ? o.put('種太疏，空隙多，雜草容易長出來，單位產量也會下降。', 'warn') : o.put('接近改良場建議的配置：株距 9 公分、用種約 50 公斤。', 'ok'); }, true]; };

  const GROW = [[0, '種子在土裡吸水膨脹。這幾天最怕鳥害和積水。'], [5, '約第 6 天破土。子葉留在土中，先看到的是一對初生葉。'], [15, '第 20 天左右追第一次氮肥（30%），並處理雜草與再生稻。'], [30, '第 35 到 38 天始花。追最後一次氮肥（35%），開始防花薊馬。'], [45, '花期持續到第 51 至 65 天。灌溉要適量，避免落花、落莢。'], [60, '豆莢拉長、種子充實，養分從葉子送往豆莢。'], [78, '葉片轉黃、陸續脫落。這時不需要再灌水或追肥。'], [90, '豆莢呈淡褐色。全株 80% 以上是乾莢，就能安排採收。']];
  D[6] = () => { const n = el('p', { class: 'big3' }), sg = el('p', { style: 'font-weight:800' }), r = range('播種後天數', 0, 94, 1, Math.round(S.day), v => `第 ${v} 天`, v => { S.dayRun = false; act.setDay(v); app.sync(); }), p = btn('', () => act.growPlay(), 'primary'), ir = btn('開水門灌溉', () => { act.irrigate(); app.shot('gate'); }), o = say(), m = el('div', { class: 'meter' }, el('i')), mt = el('p', { class: 'note' }), w = say();
    return [[n, sg, r, el('div', { class: 'row' }, p, ir), o, el('h3', {}, '土壤濕度（模擬）'), m, mt, w, el('h3', {}, '每公頃施肥'), bar('基肥 氮 35%', 21, 24, '21 公斤', '#4d7d39'), bar('第 20 天 氮 30%', 18, 24, '18 公斤', '#4d7d39'), bar('開花初期 氮 35%', 21, 24, '21 公斤', '#4d7d39'), el('p', { class: 'note' }, '磷酐、氧化鉀各 60 公斤，全部當基肥。實際用量應依土壤檢測調整。')],
      () => { const d = Math.round(S.day); setT(n, `第 ${d} 天`); setT(sg, STAGE(S.day)); r.set(d); setT(p, S.dayRun ? '暫停時間' : '讓時間前進'); ir.disabled = S.irrig > 0; o.put(GROW.filter(g => g[0] <= d).pop()[1]); m.style.setProperty('--v', S.moist + '%'); m.style.setProperty('--c', S.moist < 35 ? '#d08a1c' : S.moist > 85 ? '#8f1a28' : '#2e6f9e'); setT(mt, `${Math.round(S.moist)}%，已灌溉 ${S.irrigCount} 次`); S.irrigCount > 3 ? w.put('灌溉太多次了。低濕田區容易發生根腐病。', 'bad') : S.moist < 35 && d < 78 ? w.put('土壤偏乾，可以安排一次灌溉。', 'warn') : w.put('水分狀況正常。灌水後記得排乾。', 'ok'); }, true]; };

  D[7] = () => { const run = btn('', () => act.harvestToggle(), 'primary'), r = range('乾莢比例', 20, 100, 1, S.maturity, v => v + '%', v => { if (S.harvesting) return; S.maturity = v; app.sync(); }), m = el('div', { class: 'meter' }, el('i'), el('u')), o = say(), k = el('div'); m.style.setProperty('--m', '80%');
    return [[el('h3', {}, '可以收了嗎？'), r, m, el('p', { class: 'note' }, '黑線是 80% 的採收門檻。'), o, el('div', { class: 'row' }, run, btn('靠近機器', () => app.shot('machine')), btn('重新開始', () => { S.harvesting = false; act.harvestReset(); })), k, el('h3', {}, '等待的代價'), el('p', { class: 'note' }, '一分地收成（台斤），受訪農民估計'), bar('慣行', 400, 450, '350–450', '#a3968c'), bar('老鷹紅豆', 300, 450, '250–350'), kv([['採收時間', '晚 20 多天'], ['最大風險', '下雨造成變色、發芽'], ['換來的', '不噴落葉劑']])],
      () => { r.set(Math.round(S.maturity)); setT(run, S.harvesting ? '停下收穫機' : '發動收穫機'); m.style.setProperty('--v', S.maturity + '%'); m.style.setProperty('--c', S.maturity >= 80 ? '#4d7d39' : '#d08a1c'); S.maturity < 80 ? o.put('莖葉還含水，汁液會染汙豆粒。再等等。', 'warn') : S.maturity > 97 ? o.put('可以收，但太乾的豆莢一碰就裂，要盡快。', 'warn') : o.put('進入 R8 乾莢期。等上午十點露水消失後下田。', 'ok'); k.replaceChildren(kv([['本次收成（模擬）', S.yieldKg.toFixed(1) + ' 公斤']])); }, true]; };

  D[8] = () => { const d = btn('', () => act.dryerToggle()), p = btn('倒入一批紅豆', () => { act.pour(); app.shot('sorter'); }, 'primary'), r = range('色選靈敏度', 0, 100, 5, S.sens, v => v + '%', v => { S.sens = v; app.sync(); }), k = el('div'), k2 = el('div'), o = say();
    return [[el('h3', {}, '乾燥機'), k2, el('div', { class: 'row' }, d, btn('看乾燥機', () => app.shot('dryer'))), el('h3', {}, '色彩選別機'), el('p', { class: 'note' }, '每批約有 16% 是變色豆或雜質。調整靈敏度，讓壞豆少一點，也別浪費太多好豆。'), r, el('div', { class: 'row' }, p, btn('清空', () => act.sortReset && act.sortReset())), k, o],
      () => { setT(d, S.dryer ? '停止乾燥機' : '啟動乾燥機'); r.set(S.sens); k2.replaceChildren(kv([['熱風溫度', S.dryT.toFixed(0) + ' °C'], ['含水率', S.dryM.toFixed(1) + '%']])); k.replaceChildren(kv([['合格籃', S.good + ' 粒'], ['剔除籃', S.bad + ' 粒'], ['合格籃混入壞豆', S.wrong + ' 粒'], ['誤剔的好豆', (S.lost || 0) + ' 粒']])); const n = S.good + S.bad; if (n < 25) o.put('倒入紅豆後，這裡會顯示評估結果。'); else { const w = S.wrong / Math.max(1, S.good), l = (S.lost || 0) / n; w > .03 ? o.put(`合格籃仍有 ${(w * 100).toFixed(1)}% 壞豆。可以提高靈敏度。`, 'bad') : l > .08 ? o.put(`誤剔了 ${(l * 100).toFixed(1)}% 的好豆。可以降低靈敏度。`, 'warn') : o.put(`純度 ${((1 - w) * 100).toFixed(1)}%，誤剔率 ${(l * 100).toFixed(1)}%。這個設定很平衡。`, 'ok'); } }, true]; };

  D[9] = () => { const c = { p: 45, a: 400, b: 300 }, o = el('div'), n = el('p', { class: 'big3' }), pr = el('input', { type: 'number', class: 'num', min: 1, max: 300, value: 45, inputmode: 'decimal', id: 'price', oninput: () => { c.p = Math.max(0, +pr.value || 0); calc(); } }), hgt = el('p', { class: 'say' });
    const calc = () => { const be = c.p * c.a / c.b; n.textContent = `每台斤 ${be.toFixed(1)} 元`; o.replaceChildren(bar('慣行 一分地收入', c.p * c.a, c.p * c.a * 1.05, Math.round(c.p * c.a).toLocaleString() + ' 元', '#a3968c'), bar('友善 同樣單價的收入', c.p * c.b, c.p * c.a * 1.05, Math.round(c.p * c.b).toLocaleString() + ' 元'), el('p', { class: 'note' }, `少了 ${Math.round(c.p * (c.a - c.b)).toLocaleString()} 元。單價要是慣行的 ${(c.a / c.b).toFixed(2)} 倍，收入才會一樣。`)); }; calc();
    return [[el('h3', {}, '紅豆要賣多少，農民才不吃虧？'), el('div', { class: 'kv' }, el('label', { for: 'price' }, '慣行收購價（元／台斤）'), pr), range('慣行每分地產量', 350, 450, 10, 400, v => v + ' 台斤', v => { c.a = v; calc(); }), range('友善每分地產量', 250, 350, 10, 300, v => v + ' 台斤', v => { c.b = v; calc(); }), el('p', { style: 'font-weight:700' }, '收入打平的友善收購價'), n, o, el('p', { class: 'note' }, '單價是可調整的假設值，未計入成本差異與獎勵金。'), el('h3', {}, '疊貨挑戰'), el('p', {}, '在廣場拖曳木箱、籃子和紅豆袋，看能疊多高。'), hgt, el('div', { class: 'row' }, btn('走到廣場', () => app.shot('yard')), btn('物品歸位', () => app.phys && app.phys.resetProps())), el('div', { class: 'row' }, btn('挑戰小測驗', () => app.openQuiz(), 'primary'))],
      () => { setT(hgt, app.phys ? `目前高度 ${app.phys.stackHeight().toFixed(2)} 公尺` : '物理引擎載入中…'); }, true]; };
  return D;
}

/* ---------- 測驗 ---------- */
export function quiz(app) {
  const box = $('#quiz'); let i = 0, score = 0;
  const show = () => {
    if (i >= QUIZ.length) { const best = Math.max(score, +(localStorage.getItem('erb.quiz') || 0)); localStorage.setItem('erb.quiz', best); app.audio.sfx('ok'); box.replaceChildren(el('p', { class: 'big3' }, `${score} / ${QUIZ.length}`), el('p', { style: 'margin:.6em 0' }, score === QUIZ.length ? '全部答對。你已經可以向別人解說老鷹紅豆了。' : score >= 5 ? '大部分都掌握了。答錯的題目可以回到對應站點再看一次。' : '再走一次導覽，會更清楚每個做法的原因。'), el('p', { class: 'note' }, `最佳成績 ${best} 題`), el('div', { class: 'row' }, btn('再測一次', () => { i = score = 0; show(); }, 'primary'), btn('回到場景', () => $('#dQuiz').close()))); return; }
    const q = QUIZ[i], ops = el('div', { class: 'qopt' }), after = el('div', { 'aria-live': 'polite' }); q.o.forEach((t, k) => ops.append(el('button', { type: 'button', onclick: () => { const ok = k === q.a; if (ok) score++; app.audio.sfx(ok ? 'ok' : 'no'); [...ops.children].forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); }); after.append(el('p', { class: 'say ' + (ok ? 'ok' : 'bad') }, (ok ? '答對了。' : '再想想。') + q.why), el('div', { class: 'row' }, btn(i === QUIZ.length - 1 ? '看成績' : '下一題', () => { i++; show(); }, 'primary'), ok ? null : btn(`回到「${STATIONS[q.s].title}」`, () => { $('#dQuiz').close(); app.go(q.s); }))); after.querySelector('.btn').focus(); } }, t)));
    box.replaceChildren(el('p', { class: 'note' }, `第 ${i + 1} 題，共 ${QUIZ.length} 題`), el('h3', {}, q.q), ops, after);
  };
  i = score = 0; show(); $('#dQuiz').showModal();
}

/* ---------- 設定 ---------- */
export function settings(app) {
  const nr = app.narrator, box = $('#more'), sel = el('select', { id: 'voiceSel', onchange: () => { nr.setVoice(sel.value); st.textContent = nr.status; } }), st = el('p', { class: 'note' });
  const fill = () => { sel.replaceChildren(...(nr.voices.length ? nr.voices.map(v => el('option', { value: v.voiceURI, selected: v === nr.voice }, `${v.name}（${v.lang}）`)) : [el('option', {}, '系統預設 zh-TW')])); st.textContent = nr.status; }; fill(); nr.onvoices = fill;
  const q = (k, t) => { const b = btn(t, () => { app.setQuality(k); [...qr.children].forEach(c => c.setAttribute('aria-pressed', c === b)); }); b.setAttribute('aria-pressed', app.quality === k); return b; }, qr = el('div', { class: 'row' }, q('auto', '自動'), q('high', '精緻'), q('low', '省電'));
  box.replaceChildren(
    el('h3', {}, '語音導覽'), sw('朗讀旁白', () => nr.enabled, () => { nr.enabled = !nr.enabled; localStorage.setItem('erb.speak', nr.enabled ? 1 : 0); }), sw('說完後自動前往下一站', () => app.auto, () => { app.auto = !app.auto; }),
    el('div', { class: 'fld' }, el('label', { for: 'voiceSel' }, '語音'), sel), st, range('語速', .7, 1.4, .05, nr.rate, v => '×' + v.toFixed(2), v => { nr.rate = v; localStorage.setItem('erb.rate', v); }), el('div', { class: 'row' }, btn('試聽', () => { app.pause(); nr.say('你好，歡迎來到老鷹紅豆的家鄉。'); })),
    el('h3', {}, '聲音與畫面'), sw('背景輕音樂', () => app.audio.music, () => { app.audio.music = !app.audio.music; app.audio.start(); }), el('p', { style: 'margin-top:12px;font-weight:700' }, '畫質'), qr,
    app.installEvt ? el('div', { class: 'row' }, btn('安裝到裝置', () => app.install(), 'primary')) : '',
    el('h3', {}, '操作方式'), kv([['旋轉', '滑鼠拖曳／單指滑動'], ['縮放', '滾輪／雙指開合'], ['平移', '右鍵拖曳／雙指移動'], ['互動', '點選人物、機器或標籤'], ['播放或暫停', '空白鍵'], ['上一站、下一站', '← →'], ['回到全景', 'H']]),
    el('h3', {}, '資料來源'), el('ul', {}, Object.values(SOURCES).map(s => el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.name), el('span', {}, s.note)))), el('p', { class: 'note', style: 'margin-top:12px' }, '場景人物為虛構角色。標示「模擬」的儀表數值僅供教學。用藥與施肥請依主管機關最新公告。本站為教育用途，與「老鷹紅豆」商標權人及各通路無關。'));
  $('#dMore').showModal();
}
