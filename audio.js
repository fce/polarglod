const TAU2 = Math.PI * 2;
// Ljud: all musik och alla effekter syntetiseras i telefonen. Musiken är egenskriven progressive house.
const Snd = {
  ac: null, mus: true, sfx: true, song: null, step: 0, next: 0,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const a = this.ac = new AC();
    this.build(a);
    this.vol(); setInterval(() => this.tick(), 30); a.resume().catch(() => {});
  },
  vol() { if (this.ac) { this.mg.gain.value = this.mus ? .52 : 0; this.sg.gain.value = this.sfx ? .6 : 0; } },
  tone(o) { // f, f2, t, d, v, type, lp, dest, echo
    const a = this.ac; if (!a) return; const t = o.t || a.currentTime, os = a.createOscillator(), g = a.createGain();
    os.type = o.type || 'square'; os.frequency.setValueAtTime(o.f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(o.v, t); g.gain.exponentialRampToValueAtTime(.0008, t + o.d);
    let n = os; if (o.lp) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 7; f.frequency.setValueAtTime(o.lp, t); f.frequency.exponentialRampToValueAtTime(140, t + o.d); os.connect(f); n = f; }
    n.connect(g); g.connect(o.dest || this.sg); if (o.echo) g.connect(this.dl); os.start(t); os.stop(t + o.d + .02);
  },
  noise(o) {
    const a = this.ac; if (!a) return; const t = o.t || a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.nb; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d);
    g.gain.setValueAtTime(o.v, t); g.gain.exponentialRampToValueAtTime(.0008, t + o.d);
    s.connect(f); f.connect(g); g.connect(o.dest || this.sg); s.start(t, Math.random() * .5); s.stop(t + o.d + .02);
  },
  last: {},
  fx(k) {
    if (!this.ac || !this.sfx) return; const now = this.ac.currentTime; if (now - (this.last[k] || 0) < .05) return; this.last[k] = now;
    ({ shot: () => this.tone({ f: 760, f2: 240, d: .06, v: .05, type: 'triangle' }),
      hit: () => this.tone({ f: 1500, f2: 900, d: .03, v: .05 }),
      boom: () => { this.noise({ f: 1800, f2: 90, d: .32, v: .5 }); this.tone({ f: 150, f2: 40, d: .25, v: .4, type: 'sine' }); },
      big: () => { this.noise({ f: 2600, f2: 50, d: 1.2, v: .9 }); this.tone({ f: 110, f2: 25, d: 1, v: .8, type: 'sine' }); },
      get: () => this.tone({ f: 880 + Math.random() * 200, f2: 1760, d: .08, v: .08, type: 'triangle' }),
      hurt: () => { this.tone({ f: 300, f2: 60, d: .3, v: .3, type: 'sawtooth' }); this.noise({ f: 900, d: .15, v: .3 }); },
      nova: () => { this.noise({ f: 200, f2: 6000, d: .5, v: .6 }); this.tone({ f: 60, f2: 700, d: .5, v: .3, type: 'sawtooth' }); },
      buy: () => [0, 4, 7, 12].forEach((n, i) => this.tone({ f: 440 * 2 ** (n / 12), d: .16, v: .14, type: 'triangle', t: now + i * .06 })),
      no: () => this.tone({ f: 160, f2: 110, d: .18, v: .16 }),
      warn: () => [0, .3, .6].forEach(d => this.tone({ f: 330, f2: 220, d: .22, v: .2, type: 'sawtooth', t: now + d })) })[k]();
  },
  // Kopplingar och instrument. Klangerna räknas ut en gång och spelas sedan upp i olika tonhöjd.
  build(a) {
    const G = (v, to) => { const g = a.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    this.out = a.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.ratio.value = 5; this.out.attack.value = .004; this.out.release.value = .16; const cl = a.createWaveShaper(), cu = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, y = Math.abs(x); cu[i] = Math.sign(x) * (y < .6 ? y : .6 + .36 * Math.tanh((y - .6) / .36)); } cl.curve = cu; this.out.connect(G(.5, cl)); cl.connect(a.destination); // mjuk begränsare, hindrar sprickor
    this.mg = G(1, this.out); this.sg = G(1, this.out); this.drum = G(1, this.mg);
    this.pump = G(1, this.mg); // duckar för varje kick
    this.lp = a.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.lp.Q.value = .8; this.lp.connect(this.pump);
    const R = a.sampleRate, n = this.nb = a.createBuffer(1, R, R), d = n.getChannelData(0); for (let i = 0; i < R; i++) d[i] = Math.random() * 2 - 1;
    const ir = a.createBuffer(2, R * 1.9 | 0, R); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let z = 0; for (let i = 0; i < q.length; i++) { z += (Math.random() * 2 - 1 - z) * .45; q[i] = z * (1 - i / q.length) ** 2.6; } }
    this.rv = a.createConvolver(); this.rv.buffer = ir; this.rv.connect(G(.55, this.pump)); this.rs = G(.3, this.rv);
    this.dl = a.createDelay(1); this.dl.connect(G(.36, this.dl)); this.dl.connect(G(.5, this.lp)); this.dl.connect(this.rs);
    const saw = (m, sec) => { const b = a.createBuffer(2, R * sec | 0, R), f0 = 440 * 2 ** ((m - 69) / 12); [-.19, -.12, -.055, 0, .06, .125, .2].forEach((det, k) => { const dt = f0 * 2 ** (det / 12) / R, pn = .5 + (k % 2 ? 1 : -1) * k * .07; for (let c = 0; c < 2; c++) { const q = b.getChannelData(c), g = (c ? pn : 1 - pn) * .36; let p = (k * .377 + c * .21) % 1; for (let i = 0; i < q.length; i++) { let v = 2 * p - 1; if (p < dt) { const x = p / dt; v -= x + x - x * x - 1; } else if (p > 1 - dt) { const x = (p - 1) / dt; v -= x * x + x + x + 1; } q[i] += v * g; p += dt; if (p >= 1) p--; } } }); return { b, m }; };
    this.saws = [saw(57, 2.4), saw(78, 1.8)];
    const pb = a.createBuffer(1, R * 2, R), pq = pb.getChannelData(0), pf = 440 * 2 ** ((64 - 69) / 12); for (let h = 1; h < 15; h++) { const f = pf * h * Math.sqrt(1 + 4e-4 * h * h), w = f * TAU2 / R, am = (h % 7 ? 1 : .3) / h ** 1.15 * .5, dc = (1.6 + h * .75) / R; for (let i = 0; i < pq.length; i++) pq[i] += Math.sin(w * i) * am * Math.exp(-dc * i); } for (let i = 0; i < 90; i++) pq[i] *= i / 90;
    this.pno = { b: pb, m: 64 };
  },
  // Spela en klang: s = instrument, n = midinot, d = längd, v = volym, f = filter [start, slut], tid
  smp(s, n, t, d, v, o = {}) {
    const a = this.ac, b = a.createBufferSource(), g = a.createGain(); b.buffer = s.b; b.playbackRate.value = 2 ** ((n - s.m) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.at || .006)); if (o.pl) g.gain.exponentialRampToValueAtTime(.0008, t + d); else { g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d + .05); }
    let x = b; if (o.f) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f[0], t); f.frequency.exponentialRampToValueAtTime(o.f[1], t + d); b.connect(f); x = f; }
    x.connect(g); g.connect(this.lp); if (o.rv) g.connect(this.rs); if (o.dl) g.connect(this.dl); b.start(t, .02 + (o.pno ? -.02 : Math.random() * .15)); b.stop(t + d + .08);
  },
  // Låtar. ch = ackordsteg per takt, lead = 64 steg med skalsteg (0-9, a-e), st = ackordrytm, form = [del, takter]
  songs: {
    title: { key: 50, bpm: 120, ch: [5, 3, 1, 4], st: 'x.......x.....x.', lead: 'c...9...7..9....a...7...5..7....8...a...8..5....b.......8..6....', form: [['break', 8], ['verse', 8], ['build', 4], ['drop', 8]] },
    l1: { key: 55, bpm: 126, ch: [1, 3, 0, 4], st: 'x..x..x...x..x..', lead: '5..3..5.8..7.5..7..5..7.9...7.5.4..7..9.b..9.7..8..6..4.6...8.9.', form: [['verse', 4], ['build', 4], ['drop', 16], ['break', 8], ['build', 8], ['drop', 16]] },
    l2: { key: 51, bpm: 124, ch: [3, 0, 4, 5], st: 'x.x...x..x..x...', lead: 'a.7.5...7.a.9...9.7.4...7.9.b...b.8.6...8.b.d...c..b..9...7.8.9.', form: [['verse', 4], ['build', 4], ['drop', 16], ['break', 8], ['build', 8], ['drop', 16]] },
    l3: { key: 54, min: 1, bpm: 128, ch: [0, 5, 3, 6], st: 'x..x...x..x...x.', lead: '7...4.7.9..8..7.9...7.5.7..9..c.a...7.a.c..b..a.d..b..a...8...6.', form: [['verse', 4], ['build', 4], ['drop', 16], ['break', 8], ['build', 8], ['drop', 16]] },
    boss: { key: 48, min: 1, bpm: 132, ch: [0, 5, 0, 6], st: 'x.xx..x.x.xx..x.', lead: '7.7..7.9.7..b.a.5.5..5.7.5..9.7.7.7..7.9.7..b.d.6.6..6.8.6..d.b.', form: [['build', 2], ['drop', 16], ['build', 2], ['drop', 16]] },
    shop: { key: 53, bpm: 104, ch: [0, 5, 1, 4], st: 'x.....x...x.....', lead: '9...7.4...7.....c...9.7...5.....8...a.8...5.....b...8.6...4.....', form: [['lounge', 16]] }
  },
  play(k) { if (this.song !== k) { if (this.rise) { try { this.rise[0].gain.cancelScheduledValues(0); this.rise[0].gain.value = 0; this.rise[1].stop(); } catch (e) {} this.rise = null; } this.song = k; this.step = 0; this.next = 0; } },
  tick() {
    const a = this.ac, s = this.songs[this.song]; if (!a || a.state !== 'running' || !s || !this.mus || document.hidden) { this.next = 0; return; }
    if (this.next < a.currentTime) this.next = a.currentTime + .05;
    while (this.next < a.currentTime + .24) { this.seq(s, this.step++, this.next); this.next += 60 / s.bpm / 4; }
  },
  kick(t, v = 1) { const D = this.drum; this.tone({ f: 190, f2: 46, d: .09, v: .55 * v, type: 'sine', t, dest: D }); this.tone({ f: 56, f2: 41, d: .3, v: .95 * v, type: 'sine', t, dest: D }); this.noise({ f: 5000, type: 'highpass', d: .012, v: .22 * v, t, dest: D }); const g = this.pump.gain; g.setValueAtTime(1 - .8 * v, t); g.linearRampToValueAtTime(1, t + .27); },
  clap(t, v = 1) { for (const o of [0, .011, .022]) this.noise({ f: 1500, type: 'bandpass', d: o === .022 ? .19 : .02, v: .75 * v, t: t + o, dest: this.drum }); },
  seq(s, i, t) {
    const total = s.form.reduce((q, f) => q + f[1], 0) * 16; let k = i % total, part, len; for (const f of s.form) { len = f[1] * 16; if (k < len) { part = f[0]; break; } k -= len; }
    const sc = s.min ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], N = g => s.key + sc[g % 7] + 12 * (g / 7 | 0), q = k % 16, bar = (k >> 4) % 4, pr = k / len, c = s.ch[bar], S = 60 / s.bpm / 4, D = this.drum, put = (n, lo) => { while (n >= lo + 12) n -= 12; while (n < lo) n += 12; return n; };
    if (k === 0) this.dl.delayTime.setValueAtTime(S * 3, t);
    const ld = s.lead[k % 64], ln = ld === '.' ? -1 : N(parseInt(ld, 16)) + 12, root = put(N(c), 33), chord = [c, c + 2, c + 4].map(g => put(N(g), 57)), drop = part === 'drop', fill = drop && pr > .5;
    let hold = 1; while (hold < 6 && s.lead[(k + hold) % 64] === '.') hold++;
    this.lp.frequency.setTargetAtTime(part === 'build' ? 500 * 30 ** pr : part === 'verse' ? 3200 + 3000 * pr : part === 'break' ? 6500 : part === 'lounge' ? 5200 : 18000, t, .04);
    if (drop) {
      if (k === 0) { this.noise({ f: 5200, type: 'highpass', d: 1.0, v: .4, t, dest: D }); this.tone({ f: 90, f2: 28, d: .9, v: .6, type: 'sine', t, dest: D }); }
      if (q % 4 === 0) this.kick(t); if (q % 8 === 4) this.clap(t); if (q % 4 === 2) this.noise({ f: 8000, type: 'highpass', d: .11, v: .24, t, dest: D }); this.noise({ f: 10000, type: 'highpass', d: .025, v: q % 2 ? .05 : .08, t, dest: D }); if (bar === 3 && q > 12) this.clap(t, .45);
      if (q % 4) this.smp(this.saws[0], root, t, S * .9, .34, { f: [900, 260], q: 2 }); if (q % 4 === 2) this.tone({ f: 440 * 2 ** ((root - 69) / 12), d: S * 1.9, v: .4, type: 'sine', t, dest: this.pump });
      if (s.st[q] === 'x') for (const n of [...chord, chord[0] + 12]) this.smp(this.saws[0], n, t, S * 2.2, .15, { f: [9000, 2200], rv: 1 });
      if (ln > 0) { this.smp(this.saws[1], ln, t, S * hold * .92, .27, { rv: 1, dl: 1 }); this.smp(this.saws[0], ln - 12, t, S * hold * .92, .17, {}); if (fill) this.smp(this.pno, ln, t, .7, .22, { pl: 1, pno: 1, rv: 1 }); }
    } else if (part === 'verse') {
      if (q % 4 === 0) this.kick(t, .8); if (q % 4 === 2) this.noise({ f: 8000, type: 'highpass', d: .05, v: .16, t, dest: D }); if (q % 4 === 2) this.smp(this.saws[0], root, t, S * 1.6, .32, { f: [600, 200], q: 2 });
      if (ln > 0) this.smp(this.saws[1], ln, t, .26, .26, { pl: 1, f: [5200, 500], q: 3, rv: 1, dl: 1 }); if (s.st[q] === 'x') for (const n of chord) this.smp(this.saws[0], n, t, .2, .11, { pl: 1, f: [2600, 400], rv: 1 });
    } else if (part === 'break') {
      if (q === 0) for (const n of [root + 12, ...chord]) this.smp(this.saws[0], n, t, S * 15.5, .055, { at: .35, f: [1100, 2400], rv: 1 });
      if (s.st[q] === 'x') for (const n of [root + 12, ...chord]) this.smp(this.pno, n, t, 1.5, .2, { pl: 1, pno: 1, rv: 1 }); if (ln > 0) this.smp(this.pno, ln, t, 1.3, .34, { pl: 1, pno: 1, rv: 1, dl: 1 }); if (pr > .5 && q % 8 === 4) this.clap(t, .4);
    } else if (part === 'build') {
      if (k === 0) { const a = this.ac, L = len * S, b = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); b.buffer = this.nb; b.loop = true; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(9000, t + L); g.gain.setValueAtTime(.004, t); g.gain.exponentialRampToValueAtTime(.42, t + L * .97); g.gain.linearRampToValueAtTime(0, t + L); b.connect(f); f.connect(g); g.connect(D); b.start(t); b.stop(t + L); this.rise = [g, b]; }
      const last = len - k <= 4; if (pr < .75 && q % 4 === 0) this.kick(t, .7); const rate = pr < .5 ? 4 : pr < .75 ? 2 : 1; if (!last && k % rate === 0) { this.noise({ f: 1900 + pr * 1800, type: 'bandpass', d: .09, v: .22 + pr * .42, t, dest: D }); this.tone({ f: 210 + pr * 150, f2: 150, d: .06, v: .12 + pr * .14, type: 'triangle', t, dest: D }); }
      if (!last) { if (q % 2 === 0) for (const n of chord) this.smp(this.saws[0], n, t, S * 1.5, .1 + .05 * pr, { rv: 1 }); if (ln > 0) this.smp(this.saws[1], ln, t, .3, .17 + .08 * pr, { pl: 1, rv: 1, dl: 1 }); }
    } else { // kiosken: lugn klubbkänsla
      if (q % 8 === 0) this.kick(t, .5); if (q % 8 === 4) this.clap(t, .28); if (q % 4 === 2) this.noise({ f: 9000, type: 'highpass', d: .04, v: .1, t, dest: D }); if (q === 0 || q === 6 || q === 10) this.tone({ f: 440 * 2 ** ((root - 69) / 12), d: .4, v: .34, type: 'triangle', t, dest: this.pump });
      if (s.st[q] === 'x') for (const n of chord) this.smp(this.pno, n, t, 1.1, .19, { pl: 1, pno: 1, rv: 1 }); if (ln > 0) this.smp(this.saws[1], ln, t, .24, .15, { pl: 1, f: [3200, 500], rv: 1, dl: 1 });
    }
  }
};
