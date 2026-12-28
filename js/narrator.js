// 語音：Web Speech API，優先使用臺灣華語（zh-TW）語音；沒有語音時以字幕計時播放
const synth = window.speechSynthesis;
const TW = /zh[-_]?(TW|Hant[-_]TW)/i, ZH = /^(zh|cmn)/i;
// 較自然的臺灣語音優先
const PREFER = ['HsiaoChen', 'HsiaoYu', 'YunJhe', '曉臻', '曉雨', '雲哲', 'Google 國語', 'Google 台灣', 'Mei-Jia', '美佳', 'Meijia', 'Yating', 'Hanhan', 'Zhiwei'];

export class Narrator {
  constructor() {
    this.rate = 1; this.enabled = true; this.voice = null; this.token = 0; this.voices = []; this.onvoices = null; this.pref = localStorage.getItem('erb.voice');
    if (synth) { const f = () => { this.pick(); this.onvoices && this.onvoices(); }; f(); synth.addEventListener?.('voiceschanged', f); }
  }
  pick() {
    const all = synth.getVoices(), sc = v => (TW.test(v.lang) ? 100 : 0) + (PREFER.findIndex(p => v.name.includes(p)) + 1 ? 40 - PREFER.findIndex(p => v.name.includes(p)) : 0) + (/natural|online/i.test(v.name) ? 5 : 0);
    this.voices = all.filter(v => ZH.test(v.lang)).sort((a, b) => sc(b) - sc(a));
    this.voice = this.voices.find(v => v.voiceURI === this.pref) || this.voices.find(v => TW.test(v.lang)) || null;
  }
  setVoice(uri) { this.pref = uri; localStorage.setItem('erb.voice', uri); this.pick(); }
  get status() { if (!synth) return '這個瀏覽器不支援語音，導覽會以字幕播放。'; if (this.voice && TW.test(this.voice.lang)) return `使用臺灣語音：${this.voice.name}`; if (this.voice) return `使用語音：${this.voice.name}`; return '這臺裝置沒有安裝臺灣華語語音，已向系統要求 zh-TW。若聽不到聲音，字幕仍會照常播放。'; }
  static split(t) { return (t.match(/[^。！？]+[。！？]?/g) || [t]).map(s => s.trim()).filter(Boolean); }
  stop() { this.token++; clearTimeout(this.timer); clearTimeout(this.dog); if (synth) synth.cancel(); }
  // 念一句；onend 保證會被呼叫一次（除非 stop）
  say(text, { pitch = 1, onend } = {}) {
    this.stop(); const k = this.token, est = (text.length / 4.4 / this.rate) * 1000 + 500; let done = false, started = false;
    const fin = () => { if (done || k !== this.token) return; done = true; clearTimeout(this.dog); clearTimeout(this.timer); onend && onend(); };
    if (!this.enabled || !synth) { this.timer = setTimeout(fin, est); return; }
    const u = this.u = new SpeechSynthesisUtterance(text); u.lang = 'zh-TW'; if (this.voice) u.voice = this.voice; u.rate = this.rate; u.pitch = pitch;
    const t0 = performance.now(); u.onstart = () => { started = true; }; u.onend = () => { const left = started ? 0 : est - (performance.now() - t0); this.timer = setTimeout(fin, Math.max(130, left)); };
    u.onerror = e => { if (e.error === 'canceled' || e.error === 'interrupted') return; this.timer = setTimeout(fin, Math.max(200, est - (performance.now() - t0))); };
    setTimeout(() => { if (k === this.token) synth.speak(u); }, 40);
    this.dog = setTimeout(() => { if (!started) { synth.cancel(); fin(); } else this.dog = setTimeout(fin, est * 1.8); }, est + 2200);
  }
}
