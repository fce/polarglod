// Ljud: all musik och alla effekter syntetiseras i realtid.
const Snd = {
  ac: null, mus: true, sfx: true, song: null, step: 0, next: 0,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const a = this.ac = new AC();
    this.out = a.createDynamicsCompressor(); this.out.connect(a.destination);
    this.mg = a.createGain(); this.sg = a.createGain(); this.mg.connect(this.out); this.sg.connect(this.out);
    this.dl = a.createDelay(1); this.dl.delayTime.value = .36;
    const fb = a.createGain(); fb.gain.value = .34; this.dl.connect(fb); fb.connect(this.dl); this.dl.connect(this.mg);
    const n = this.nb = a.createBuffer(1, a.sampleRate, a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.vol(); setInterval(() => this.tick(), 30); a.resume().catch(() => {});
  },
  vol() { if (this.ac) { this.mg.gain.value = this.mus ? .5 : 0; this.sg.gain.value = this.sfx ? .6 : 0; } },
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
  // Låtar: ton, tempo, ackordrot per takt, bas (16 steg), melodi (fyra takter i mollskala; . = paus)
  songs: {
    title: { key: 45, bpm: 104, ch: [0, -4, 3, -2], bass: 'x.....x...x.....', kick: 'x.......x.......', hat: '..x...x...x...x.', lead: '4...2.1.0.......2...4.5.4.......7...5.4.2...1...1..2..1.........', arp: 1 },
    l1: { key: 45, bpm: 126, ch: [0, 0, 5, -2], bass: 'x..xx.x..x.xx.x.', kick: 'x...x...x...x...', hat: '..x...x...x...xx', lead: '0.02..4..2.1..0.4.42..5..4.2....3.35..7..5.4..3.1.12..1..6......', arp: 1 },
    l2: { key: 50, bpm: 118, ch: [0, 3, -2, -5], bass: 'x.xx..x.x.x...xx', kick: 'x...x...x..xx...', hat: 'x.x.x.xxx.x.x.x.', lead: '7...4..5..4.2...4..2..1.2.......5...4..2..1.4...1.2.1.0.........', arp: 1 },
    l3: { key: 47, bpm: 134, ch: [0, -4, -2, 3], bass: 'xx.xx.xxx.xx.xx.', kick: 'x...x...x...x.x.', hat: '..xx..x...xx..x.', lead: '0..4..7..6..4.2.5..4..2..0..2...1..4..6..8..6.4.2...4...5.4.2.1.', arp: 1 },
    boss: { key: 43, bpm: 142, ch: [0, 1, 0, -2], bass: 'x.x.xxx.x.x.xx.x', kick: 'x..xx...x..xx.x.', hat: 'x.x.x.x.x.x.x.x.', lead: '0...0.1.0.......5...4.1.0.......0...0.1.4...7...6.5.4.3.1.......', arp: 0 },
    shop: { key: 52, bpm: 96, ch: [3, 0, 5, -2], bass: 'x...x...x...x...', kick: '................', hat: '....x.......x..x', lead: '0.2.4...2.4.5...4.2.0...1.......2.4.7...5.4.2...1.2.1...0.......', arp: 0 }
  },
  play(k) { if (this.song !== k) { this.song = k; this.step = 0; this.next = 0; } },
  tick() {
    const a = this.ac, s = this.songs[this.song]; if (!a || a.state !== 'running' || !s || !this.mus || document.hidden) { this.next = 0; return; }
    if (this.next < a.currentTime) this.next = a.currentTime + .05;
    const mi = [0, 2, 3, 5, 7, 8, 10], hz = n => 440 * 2 ** ((n - 69) / 12), D = this.mg;
    while (this.next < a.currentTime + .16) {
      const t = this.next, i = this.step, q = i % 16, bar = (i >> 4) % 4, root = s.key + s.ch[bar], part = (i >> 6) % 4;
      if (s.kick[q] === 'x') this.tone({ f: 150, f2: 42, d: .2, v: .75, type: 'sine', t, dest: D });
      if (q % 8 === 4 && s.kick[0] === 'x') this.noise({ f: 1700, type: 'bandpass', d: .16, v: .5, t, dest: D });
      if (s.hat[q] === 'x') this.noise({ f: 7500, type: 'highpass', d: .04, v: .14, t, dest: D });
      if (s.bass[q] === 'x') this.tone({ f: hz(root - 12 + (q === 11 || q === 14 ? 12 : 0)), d: .19, v: .34, type: 'sawtooth', lp: 900 + 500 * Math.sin(i / 40), t, dest: D });
      if (s.arp && part !== 0) { const c = [0, 7, 12, 15, 19, 12, 15, 7][i % 8]; if (i % 2 === 0) this.tone({ f: hz(root + 12 + (c === 15 && s.ch[bar] !== 0 && s.ch[bar] !== 5 ? 16 : c)), d: .11, v: .06, type: 'square', lp: 2600, t, dest: D, echo: 1 }); }
      const n = s.lead[i % 64]; if (n !== '.' && part !== 1) { const k = +n; this.tone({ f: hz(s.key + 24 + mi[k % 7] + 12 * (k / 7 | 0)), d: .26, v: .13, type: this.song === 'shop' ? 'triangle' : 'sawtooth', lp: 3200, t, dest: D, echo: 1 }); }
      this.step++; this.next += 60 / s.bpm / 4;
    }
  }
};
