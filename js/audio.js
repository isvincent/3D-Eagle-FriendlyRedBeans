// Tone.js 音效：環境聲、鳥鳴、黑鳶叫聲、機械聲、介面提示與輕音樂（全部即時合成，不使用錄音檔）
let T = null;
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

export class Audio3 {
  constructor() { this.on = true; this.music = false; this.ready = false; this.eng = {}; this.listener = null; }
  async start() { // 必須由使用者點擊觸發
    if (this.ready || this.loading) return; this.loading = true;
    try {
      if (!window.Tone) await load('vendor/tone/Tone.js'); T = window.Tone; await T.start();
      this.master = new T.Volume(-6).toDestination(); this.duckV = new T.Volume(0).connect(this.master); const rev = new T.Reverb({ decay: 2.6, wet: .3 }).connect(this.duckV);
      // 風聲
      const wind = new T.Noise('pink').start(), wf = new T.AutoFilter({ frequency: .07, baseFrequency: 180, octaves: 2.2 }).start(), wv = new T.Volume(-31).connect(this.duckV); wind.chain(wf, wv);
      // 小鳥與黑鳶
      this.bird = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: .008, decay: .07, sustain: 0, release: .04 }, volume: -25 }).connect(rev);
      this.kiteS = new T.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: .05, decay: .1, sustain: .8, release: .25 }, volume: -17 }); this.kiteV = new T.Vibrato(11, 0).connect(rev); this.kiteS.connect(this.kiteV);
      this.ui = new T.PolySynth(T.Synth, { oscillator: { type: 'sine' }, envelope: { attack: .004, decay: .14, sustain: 0, release: .1 }, volume: -17 }).connect(this.master);
      this.noise = new T.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: .02, decay: .5, sustain: 0, release: .2 }, volume: -16 }).connect(this.master);
      this.pluck = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .01, decay: .9, sustain: .05, release: 1.4 }, volume: -23 }).connect(rev);
      // 機械聲：引擎、水泵、乾燥機風機
      const mk = (freq, type, cut, vol) => { const v = new T.Volume(-60).connect(this.duckV), f = new T.Filter(cut, 'lowpass').connect(v), o = new T.Oscillator(freq, type).connect(f).start(), am = new T.Tremolo(freq / 5, .6).start().connect(f), n = new T.Noise('brown').start().connect(am); return { v, o, base: vol, freq }; };
      this.eng = { seeder: mk(44, 'sawtooth', 260, -20), harvester: mk(37, 'sawtooth', 340, -18), pump: mk(72, 'triangle', 420, -24), dryer: mk(98, 'sine', 700, -25) };
      this.ready = true; this.setOn(this.on); this.loopBirds(); this.loopMusic();
    } catch (e) { console.warn('音效無法啟動', e); } this.loading = false;
  }
  setOn(v) { this.on = v; if (this.ready) this.master.mute = !v; }
  duck(v) { if (this.ready) this.duckV.volume.rampTo(v ? -11 : 0, .4); }
  loopBirds() { const go = () => { if (this.ready && this.on && !document.hidden) { const n = 2 + Math.random() * 4 | 0, b = 2400 + Math.random() * 1900, t = T.now() + .05; for (let i = 0; i < n; i++) { this.bird.triggerAttackRelease(b * (1 + Math.random() * .18), .05, t + i * .12); this.bird.frequency.rampTo(b * (.86 + Math.random() * .3), .05, t + i * .12 + .01); } } setTimeout(go, 1800 + Math.random() * 5200); }; go(); }
  loopMusic() { const N = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'], B = ['C3', 'A2', 'F2', 'G2']; let i = 0, p = 3; const go = () => { if (this.ready && this.on && this.music && !document.hidden) { const t = T.now() + .05; if (i % 8 === 0) this.pluck.triggerAttackRelease(B[(i / 8 | 0) % 4], 2.4, t, .7); if (Math.random() > .32) { p = Math.max(0, Math.min(7, p + [-2, -1, 1, 2][Math.random() * 4 | 0])); this.pluck.triggerAttackRelease(N[p], .8, t, .35 + Math.random() * .35); } i++; } setTimeout(go, 430); }; go(); }
  kite() { if (!this.ready || !this.on) return; const t = T.now() + .05, k = this.kiteS; k.triggerAttack(2300, t); k.frequency.setValueAtTime(2300, t); k.frequency.linearRampToValueAtTime(2750, t + .22); k.frequency.linearRampToValueAtTime(2050, t + 1.5); this.kiteV.depth.setValueAtTime(0, t); this.kiteV.depth.linearRampToValueAtTime(.75, t + .5); k.triggerRelease(t + 1.55); }
  sfx(n) {
    if (!this.ready || !this.on) return; const t = T.now() + .01, u = (f, d = .1, dt = 0, v = .8) => this.ui.triggerAttackRelease(f, d, t + dt, v);
    try { ({ click: () => u('G5', .05, 0, .5), tick: () => u('E5', .05, 0, .45), pop: () => { u('C5'); u('G5', .1, .07); }, beep: () => u(1850, .05, 0, .55), start: () => { u('C4', .12); u('E4', .12, .1); u('G4', .2, .2); }, stop: () => { u('G4', .12); u('C4', .2, .12); }, no: () => { u('E3', .16); u('D#3', .22, .15); }, ok: () => { u('C5', .12); u('E5', .12, .1); u('G5', .12, .2); u('C6', .3, .3); }, water: () => this.noise.triggerAttackRelease(1.6, t, .8), pour: () => this.noise.triggerAttackRelease(1.1, t, .6), drop: () => this.noise.triggerAttackRelease(.12, t, .9) })[n]?.(); } catch (e) { /* 連續觸發時略過 */ }
  }
  engine(n, k, obj) { // 依運轉強度與距離調整音量
    const e = this.eng[n]; if (!this.ready || !e) return; let v = 0; if (k > .03 && this.listener) { const d = obj.getWorldPosition(this._p ||= obj.position.clone()).distanceTo(this.listener); v = Math.min(1, k) * Math.max(0, 1 - d / 60); }
    const db = v < .02 ? -60 : e.base + 20 * Math.log10(v); if (Math.abs((e.last ?? -99) - db) > .7) { e.last = db; e.v.volume.rampTo(db, .25); e.o.frequency.rampTo(e.freq * (.75 + .25 * Math.min(1.6, k)), .3); }
  }
}
