// Polarglöd – spelmotor. All rörelse räknas i sekunder, så spelet går lika fort i 60 och 120 Hz.
const $ = q => document.querySelector(q), cv = $('#c'), ctx = cv.getContext('2d'), stage = $('#stage');
const W = 360; let H = 720, K = 1;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), clamp = (v, a, b) => v < a ? a : v > b ? b : v, num = n => Math.round(n).toLocaleString('sv-SE');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('polar_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('polar_' + k, JSON.stringify(v)); } catch (e) {} } };

function resize() {
  const w = innerWidth, h = innerHeight; let sw = w; H = 360 * h / w;
  if (H < 600) { H = 600; sw = h * 360 / H; } else if (H > 800) H = 800;
  const sh = Math.min(h, sw * H / 360);
  stage.style.cssText = `width:${sw}px;height:${sh}px;left:${(w - sw) / 2}px;top:${(h - sh) / 2}px`;
  if (GFX) GFX.size(sw, sh);
  K = Math.min(devicePixelRatio || 1, GFX ? 1.5 : 2.5) * sw / W; cv.width = Math.round(W * K); cv.height = Math.round(H * K);
  if (G) { G.p.x = clamp(G.p.x, 16, W - 16); G.p.y = clamp(G.p.y, 100, H - 36); }
}

// ---------- Banor: [paus före, våg, antal] ----------
const LV = [
  { name: 'Granskogen', song: 'l1', boss: 'plog', bn: 'Plogen', a: [[1, 'sin', 5], [2.6, 'sin', 5], [2.6, 'sida', 6], [3, 'lykta', 2], [3, 'sin', 7], [2.6, 'drake', 3], [3, 'boll', 1], [3, 'sida', 7], [2.6, 'lykta', 3], [3, 'drake', 4], [2, 'sin', 7]], b: [[1, 'tag', 7], [4, 'sin', 7], [2, 'frys', 2], [3, 'drake', 5], [3, 'boll', 2], [3, 'sida', 8], [1, 'istapp', 4], [3.4, 'lykta', 3], [2, 'tag', 8], [4, 'sin', 9]] },
  { name: 'Skärgården', song: 'l2', boss: 'fyr', bn: 'Fyrmästaren', a: [[1, 'istapp', 5], [3, 'sida', 8], [2, 'frys', 2], [2, 'sin', 8], [2.6, 'tag', 9], [3.4, 'lykta', 4], [2.6, 'drake', 5], [2.6, 'boll', 2], [2.6, 'istapp', 6], [2, 'sin', 9], [2, 'frys', 3]], b: [[1, 'sida', 10], [2, 'lykta', 4], [2.6, 'boll', 3], [3, 'tag', 10], [2, 'istapp', 5], [3, 'drake', 7], [2.4, 'frys', 3], [2, 'sin', 10], [2.4, 'lykta', 5], [3, 'tag', 10]] },
  { name: 'Norrskenet', song: 'l3', boss: 'klocka', bn: 'Istidsklockan', a: [[1, 'drake', 6], [2, 'sin', 10], [2, 'lykta', 5], [2.4, 'istapp', 7], [2, 'tag', 11], [3, 'boll', 3], [2, 'sida', 11], [2, 'frys', 3], [2, 'drake', 8], [2.4, 'lykta', 5], [2, 'tag', 11]], b: [[1, 'tag', 12], [1, 'istapp', 6], [3, 'boll', 4], [2, 'lykta', 5], [2, 'drake', 8], [2, 'sida', 12], [1, 'frys', 4], [2, 'sin', 12], [2, 'tag', 12], [2, 'istapp', 9], [2, 'lykta', 6]] }
];
const TY = { flinga: { hp: 1, r: 14, s: 50, e: 1 }, lykta: { hp: 6, r: 17, s: 150, e: 3 }, drake: { hp: 3, r: 15, s: 120, e: 2 }, istapp: { hp: 4, r: 11, s: 90, e: 1 }, boll: { hp: 12, r: 29, s: 180, e: 2 }, slade: { hp: 3, r: 16, s: 80, e: 1 }, lok: { hp: 9, r: 19, s: 250, e: 4 }, frys: { hp: 14, r: 22, s: 260, e: 5 } };
const BOSS = { plog: { hp: 420, c: [[0, -30, 48], [0, 30, 40], [-60, 42, 28], [60, 42, 28]] }, fyr: { hp: 1150, c: [[0, 0, 60]] }, klocka: { hp: 2300, c: [[0, 0, 82]] } };

const ITEMS = [
  { k: 'gun', n: 'Huvudkanon', d: ['Dubbla pipor', 'Hårdare skott', 'Tre pipor', 'Full eld'], p: [400, 900, 1700, 3000] },
  { k: 'side', n: 'Vingskott', d: ['Skott snett ut', 'Tätare snedskott'], p: [500, 1200] },
  { k: 'seek', n: 'Sökargnistor', d: ['Hittar målet själva', 'Fler gnistor', 'Ännu fler'], p: [600, 1300, 2400] },
  { k: 'pal', n: 'Följeslagare', d: ['En liten fågel som skjuter', 'En till på andra sidan'], p: [900, 2000] },
  { k: 'rear', n: 'Stjärtskott', d: ['Skjuter bakåt'], p: [350] },
  { k: 'arm', n: 'Tjockare plåt', d: ['+30 skrov', '+30 skrov', '+30 skrov'], p: [450, 1000, 1800] },
  { k: 'mag', n: 'Glödmagnet', d: ['Drar till sig glöd', 'Når nästan hela skärmen'], p: [300, 800] },
  { k: 'fix', n: 'Varm korv', d: ['Lagar hela skrovet'], p: 150 }, { k: 'bomb', n: 'Bloss', d: ['Ett extra bloss'], p: 250 }, { k: 'life', n: 'Extraliv', d: ['En reserv-Skata'], p: 1500 }
];

let GFX = null, gfxReady = false;
let G = null, mode = 'title', last = 0, bgT = [], keys = {}, demo = 0, best = store.get('best', 0), msgT = 0;
const maxHp = () => 100 + 30 * G.up.arm;
function fresh() { return { lv: 0, half: 0, loop: 0, score: 0, cash: 0, lives: 3, bombs: 2, up: { gun: 0, side: 0, seek: 0, pal: 0, rear: 0, arm: 0, mag: 0 } }; }
function begin(s) {
  G = Object.assign(s, { p: { x: W / 2, y: H - 130, vx: 0, inv: 2 }, hp: 0, en: [], sh: [], eb: [], em: [], fx: [], tx: [], q: [], wi: 0, wt: 0, cd: 0, sc: 0, zc: 0, streak: 0, boss: null, t: 0, shake: 0, nova: 0, leave: 0, done: 0 });
  G.hp = s.keep > 0 ? s.keep : maxHp(); startHalf();
}
function save() { store.set('run', { lv: G.lv, half: G.half, loop: G.loop, score: G.score, cash: G.cash, lives: G.lives, bombs: G.bombs, up: G.up, keep: G.hp }); }
function startHalf() {
  const L = LV[G.lv]; G.waves = G.half ? L.b : L.a; G.wi = 0; G.wt = 1.4; G.boss = null; G.en = []; G.eb = []; G.sh = []; G.q = []; G.em = []; G.leave = 0; G.done = 0; G.p.inv = 2;
  if (GFX) GFX.prep(G.lv); show('play'); Snd.play(L.song); say(G.half ? 'Vidare!' : L.name, G.half ? L.bn + ' väntar längre fram' : !G.lv && !G.loop && matchMedia('(pointer:coarse)').matches ? 'Dra med fingret för att styra' : 'Bana ' + (G.lv + 1 + G.loop * 3)); hud(); save();
}
function say(a, b = '') { const m = $('#msg'); m.textContent = ''; const h = document.createElement('span'); h.textContent = a; m.append(h); if (b) { const s = document.createElement('small'); s.textContent = b; m.append(s); } m.style.opacity = 1; msgT = 2.2; }

// ---------- Fiender ----------
const hard = () => [1, 1.8, 2.8][G.lv] * (1 + G.loop * .9), bspd = () => 118 + G.lv * 18 + G.loop * 25;
function add(ty, o) { const T = TY[ty], hp = Math.ceil(T.hp * hard()); const e = { ty, x: 0, y: -40, t: 0, r: T.r, sc: 1, rot: 0, hit: 0, cd: rnd(2, .8), ...o }; e.hp = e.max = hp * (o.hm || 1); G.en.push(e); return e; }
function wave(k, n) {
  const at = (d, ty, o) => G.q.push([d, ty, o]), side = Math.random() < .5 ? -1 : 1;
  if (k === 'sin') { const x = rnd(230, 130); for (let i = 0; i < n; i++) at(i * .24, 'flinga', { x0: x, m: 0, a: 95 * side }); }
  if (k === 'sida') for (let i = 0; i < n; i++) at(i * .22, 'flinga', { m: 1, side, y0: rnd(150, 100) });
  if (k === 'lykta') for (let i = 0; i < n; i++) at(i * .35, 'lykta', { x: 45 + (i + .5) * 270 / n, y1: 120 + (i % 2) * 65 });
  if (k === 'drake') for (let i = 0; i < n; i++) at(i * .4, 'drake', { x: 40 + ((i * 97 + (side > 0 ? 0 : 130)) % 280) });
  if (k === 'istapp') for (let i = 0; i < n; i++) at(i * .45, 'istapp', { aim: 1 });
  if (k === 'boll') for (let i = 0; i < n; i++) at(i * .8, 'boll', { x: rnd(300, 60), vx: rnd(50, 25) * side * (i % 2 ? 1 : -1), g: 2 });
  if (k === 'tag') for (let i = 0; i < n; i++) at(i * .3, i ? 'slade' : 'lok', { side });
  if (k === 'frys') for (let i = 0; i < n; i++) at(i * .9, 'frys', { x: (i % 2 ? 1 : -1) * side > 0 ? rnd(320, 270) : rnd(90, 40) });
}
function shoot(x, y, a, v = bspd()) { if (G.eb.length < 260) G.eb.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
const aim = e => Math.atan2(G.p.y - e.y, G.p.x - e.x);
function fan(x, y, a, n, w, v) { for (let i = 0; i < n; i++) shoot(x, y, a + (i - (n - 1) / 2) * w, v); }
function ring(x, y, n, off, v, gap = -1, gw = 0) { for (let i = 0; i < n; i++) if (gap < 0 || (i - gap + n) % n >= gw) shoot(x, y, off + i * TAU / n, v); }
const MOVE = {
  flinga(e, d) { e.rot += d * 3; if (e.m) { const u = e.t * .8; e.x = e.side > 0 ? -30 + u * 150 : W + 30 - u * 150; e.y = e.y0 + Math.sin(u * 2.4) * 80 + u * 45; if (u > 3.2) e.dead = 1; } else { e.y += 95 * d; e.x = e.x0 + Math.sin(e.t * 2) * e.a; } if (G.lv + G.loop > 0 && e.t > 1 && !e.s) { e.s = 1; if (Math.random() < .3) shoot(e.x, e.y, aim(e)); } },
  lykta(e, d) { e.rot = Math.sin(e.t * 2) * .15; if (e.t < 7) e.y += (e.y1 - e.y) * 2 * d; else e.y -= 130 * d; if (e.t > 9) e.dead = 1; if ((e.cd -= d) < 0 && e.t < 7) { e.cd = 1.9 - G.lv * .25; G.lv ? fan(e.x, e.y + 8, aim(e), G.lv > 1 ? 3 : 2, .22) : shoot(e.x, e.y + 8, aim(e)); } },
  drake(e, d) { if (!e.dive) { e.y += 85 * d; e.x += Math.sin(e.t * 4) * 40 * d; e.rot = Math.sin(e.t * 4) * .2; if (e.y > 130) { e.dive = 1; const a = aim(e), v = 270 + G.lv * 30; e.vx = Math.cos(a) * v; e.vy = Math.max(120, Math.sin(a) * v); e.rot = a - Math.PI / 2; } } else { e.x += e.vx * d; e.y += e.vy * d; } },
  istapp(e, d) { if (e.aim) { e.x = clamp(G.p.x + rnd(50, -50), 20, 340); e.aim = 0; e.y = 24; } if (e.t < .7) e.x += Math.sin(e.t * 60) * 50 * d; else e.y += (e.v = (e.v || 60) + 620 * d) * d; },
  boll(e, d) { e.x += e.vx * d; e.y += (48 + (2 - e.g) * 25) * d; e.rot = Math.sin(e.t * 2) * .3; if (e.x < e.r || e.x > W - e.r) { e.vx *= -1; e.x = clamp(e.x, e.r, W - e.r); } },
  slade(e, d) { const u = e.t; e.px = e.x; e.py = e.y; e.x = 180 + e.side * Math.sin(u * 1.25) * 138; e.y = -36 + u * 58 + Math.sin(u * 2.5) * 34; e.rot = Math.atan2(e.y - e.py, e.x - e.px) - Math.PI / 2; },
  lok(e, d) { MOVE.slade(e, d); if ((e.cd -= d) < 0) { e.cd = 1.7; fan(e.x, e.y, aim(e), 3, .25); } },
  frys(e, d) { e.y += 46 * d; if ((e.cd -= d) < 0 && e.y > 40) { e.cd = 2.1 - G.lv * .2; fan(e.x, e.y, aim(e), 3 + G.lv, .2, bspd() * .9); } }
};
function bossMove(b, d) {
  const low = b.hp < b.max / 2, p = G.p; b.cd -= d;
  if (b.t < 2) { b.y += (b.y1 - b.y) * 2.4 * d; return; }
  if (b.ty === 'plog') {
    if (b.ram) { b.ram += d; b.x += b.ram < .8 ? Math.sin(b.ram * 70) * 90 * d : 0; if (b.ram > .8 && b.ram < 1.45) b.y += 620 * d; if (b.y > H - 175) { b.y = H - 175; } if (b.ram > 1.7) b.y += (b.y1 - b.y) * 2.2 * d; if (b.ram > 3.4) b.ram = 0; return; }
    b.x = 180 + Math.sin((b.u = (b.u || 0) + d) * .9) * 78;
    if (b.cd < 0) { b.n = (b.n || 0) + 1; b.cd = low ? .85 : 1.15; const m = b.n % 6;
      if (m === 0) { b.ram = .01; Snd.fx('warn'); } else if (m % 2) { fan(b.x - 44, b.y + 10, aim({ x: b.x - 44, y: b.y }), low ? 3 : 2, .16); fan(b.x + 44, b.y + 10, aim({ x: b.x + 44, y: b.y }), low ? 3 : 2, .16); } else if (m === 4) add('boll', { x: b.x, y: b.y + 40, vx: 60, g: 1, sc: .62, r: 18, hm: .5 }); else fan(b.x, b.y + 50, Math.PI / 2 + rnd(.1, -.1), low ? 11 : 9, .24, 125); }
  }
  if (b.ty === 'fyr') {
    b.x = 180 + Math.sin(b.t * .5) * 50; const c = b.t % 9;
    if (c < 4.6) { if (b.beam) b.beam = null; if (b.cd < 0) { b.cd = low ? .62 : .85; b.n = (b.n || 0) + 1; ring(b.x, b.y, 14, b.n * .13, 105); if (b.n % 5 === 0) add('lykta', { x: b.n % 2 ? 50 : 310, y1: 230 }); } b.a = Math.PI / 2 + Math.sin(b.t) * .5; }
    else { if (!b.beam) { b.dir = p.x > b.x ? 1 : -1; b.beam = { t: 0, a: b.dir > 0 ? Math.PI - .15 : .15 }; Snd.fx('warn'); } const q = b.beam; q.t += d; if (q.t > .9) q.a -= b.dir * d * .78; b.a = q.a; q.on = q.t > .9; if (low && b.cd < 0) { b.cd = 1; fan(b.x, b.y, aim(b), 3, .3, 110); } }
  }
  if (b.ty === 'klocka') {
    b.x = 180 + Math.sin(b.t * .4) * 36; const v = low ? -.62 : .45; b.h1 = (b.h1 ?? 0) + v * d; b.h2 = (b.h2 ?? 2.5) - v * .6 * d;
    if (b.cd < 0) { b.cd = low ? .95 : 1.25; b.n = (b.n || 0) + 1; const gap = Math.round((aim(b) / TAU) * 20 + 20 + rnd(4, -4)) % 20; ring(b.x, b.y, 20, 0, 112, (gap - 1 + 20) % 20, 4); if (b.n % 4 === 0) fan(b.x, b.y, aim(b), 3, .12, 185); if (b.n % 7 === 0) wave(low ? 'istapp' : 'sida', 4); }
  }
}
const bossHands = b => b.ty === 'klocka' && b.t > 2 ? [[b.h1, 250], [b.h2, 185]] : [];
function segDist(px, py, x, y, a, l) { const c = Math.cos(a), s = Math.sin(a), k = clamp((px - x) * c + (py - y) * s, 0, l); return Math.hypot(px - x - c * k, py - y - s * k); }

// ---------- Effekter ----------
function pop(x, y, n, col, v = 150) { if (G.fx.length < 220) for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(v, v * .2); G.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, l: rnd(.6, .25), r: rnd(3.4, 1.2), col }); } }
function boom(x, y, r) { if (GFX) GFX.boom(x, y, r); G.fx.push({ x, y, t: 0, l: .35, ring: r * 1.7 }); pop(x, y, 8 + r / 4, '#d9f0f2'); pop(x, y, 5, '#ff8a2b', 200); }
function embers(x, y, n) { while (n > 0) { const v = n >= 8 ? 5 : 1; n -= v; G.em.push({ x, y, vx: rnd(90, -90), vy: rnd(40, -110), v, t: 0 }); } }
function kill(e) {
  if (e.dead) return; e.dead = 1; G.streak++; const m = mult(), s = TY[e.ty].s * m; G.score += s; G.tx.push({ x: e.x, y: e.y, t: 0, s: '' + s });
  boom(e.x, e.y, e.r); Snd.fx('boom'); embers(e.x, e.y, TY[e.ty].e);
  if (e.ty === 'boll' && e.g) for (const s of [-1, 1]) { const c = add('boll', { x: e.x + s * 10, y: e.y, vx: s * 75, g: e.g - 1, sc: e.g > 1 ? .62 : .38, r: e.g > 1 ? 18 : 12, hm: e.g > 1 ? .4 : .15 }); }
}
const mult = () => Math.min(5, 1 + (G.streak / 15 | 0));
function hurt(n) {
  const p = G.p; if (p.inv > 0 || G.leave) return; G.hp -= n; G.streak = 0; p.inv = .8; if (!calm) G.shake = .3; Snd.fx('hurt'); pop(p.x, p.y, 10, '#ff5a4d');
  if (G.hp <= 0) { G.lives--; boom(p.x, p.y, 40); Snd.fx('big'); if (G.lives <= 0) { G.hp = 0; hud(); return end(false); } G.hp = maxHp(); G.eb = []; p.inv = 3; p.x = W / 2; p.y = H - 130; say('Skatan träffad', G.lives === 1 ? 'Sista livet' : G.lives + ' liv kvar'); }
  hud();
}
function nova() { if (mode !== 'play' || G.bombs <= 0 || G.nova > 0) return; G.bombs--; G.nova = .7; G.eb = []; Snd.fx('nova'); G.p.inv = Math.max(G.p.inv, 1.2); for (const e of G.en) if (e.y > -20) damage(e, 22 * hard()); if (G.boss) damage(G.boss, G.boss.max * .07); hud(); }
function damage(e, n) { if (e.boss && e.t < 1.6) return; e.hp -= n; e.hit = .06; if (e.hp <= 0) e.boss ? bossDead(e) : kill(e); }
function bossDead(b) { if (b.dead) return; b.dead = 1; G.done = 3.6; G.eb = []; for (const e of G.en) kill(e); G.score += 5000 * (G.lv + 1) * mult(); embers(b.x, b.y, 60 + G.lv * 30); Snd.fx('big'); if (!calm) G.shake = 1; say(LV[G.lv].bn + ' besegrad'); $('#bossbar').hidden = true; }

// ---------- Uppdatering ----------
function fire(d) {
  const p = G.p, u = G.up, B = (x, y, vx, vy, m, r = 5) => G.sh.push({ x, y, vx, vy, m, r });
  if ((G.cd -= d) < 0) { G.cd = .135; Snd.fx('shot'); const y = p.y - 24;
    if (u.gun === 0) B(p.x, y, 0, -620, 1); else if (u.gun < 3) { const m = u.gun === 1 ? .95 : 1.4; B(p.x - 7, y, 0, -640, m); B(p.x + 7, y, 0, -640, m); } else { const m = u.gun === 3 ? 1.35 : 2; B(p.x, y - 4, 0, -660, m); B(p.x - 11, y + 6, -25, -650, m); B(p.x + 11, y + 6, 25, -650, m); }
    G.alt = !G.alt; if (u.side && (u.side > 1 || G.alt)) for (const s of [-1, 1]) B(p.x + s * 18, p.y, s * 330, -480, 1);
    if (u.rear && G.alt) B(p.x, p.y + 22, 0, 520, 1.5);
    for (let i = 0; i < u.pal; i++) if (G.alt) B(p.x + (i ? 40 : -40), p.y + 4, 0, -600, 1.3); }
  if (u.seek && (G.sc -= d) < 0) { G.sc = .75; for (let i = 0; i < u.seek * 2; i++) G.sh.push({ x: p.x, y: p.y, a: -Math.PI / 2 + (i - u.seek + .5) * .5, m: 1.6, r: 6, sk: 1, t: 0 }); }
}
function update(d) {
  const p = G.p; G.t += d; G.shake = Math.max(0, G.shake - d); G.nova = Math.max(0, G.nova - d); p.inv -= d;
  const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0), ox = p.x;
  if (G.leave) { G.leave += d; p.y -= 420 * G.leave * d; if (G.leave > 1.6) return afterHalf(); }
  else { p.x = clamp(p.x + kx * 270 * d + drag.x, 16, W - 16); p.y = clamp(p.y + ky * 270 * d + drag.y, 100, H - 36); if (!G.done) fire(d); }
  drag.x = drag.y = 0; p.vx += (clamp((p.x - ox) / Math.max(d, .001), -300, 300) - p.vx) * Math.min(1, d * 12);
  // vågor
  if (!G.boss && !G.leave) {
    if (G.wi < G.waves.length) { if ((G.wt -= d) < 0) { const w = G.waves[G.wi++]; wave(w[1], w[2]); G.wt = (G.waves[G.wi] || [0])[0] + w[2] * .12; } }
    else if (!G.en.length && !G.q.length) { G.wt -= d; if (G.wt < -.8) { if (G.half) spawnBoss(); else { G.leave = .01; say('Kiosk i sikte'); } } }
  }
  for (const q of G.q) if ((q[0] -= d) < 0) { add(q[1], q[2]); q.gone = 1; } G.q = G.q.filter(q => !q.gone);
  const b = G.boss; if (b) { b.t += d; b.hit -= d; if (!b.dead) { bossMove(b, d); $('#bossbar u').style.transform = `scaleX(${Math.max(0, b.hp / b.max)})`;
      for (const c of BOSS[b.ty].c) if (Math.hypot(p.x - b.x - c[0], p.y - b.y - c[1]) < c[2] + 6) hurt(26);
      if (b.beam && b.beam.on && segDist(p.x, p.y, b.x, b.y, b.beam.a, 900) < 17) hurt(22);
      for (const [a, l] of bossHands(b)) if (segDist(p.x, p.y, b.x, b.y, a, l) < 12) hurt(20);
    } else { if (G.done > 1.4 && Math.random() < d * 14) { boom(b.x + rnd(70, -70), b.y + rnd(60, -60), 30); Snd.fx('boom'); } if ((G.done -= d) <= 0 && !G.leave) { G.leave = .01; G.done = 1; } } }
  for (const e of G.en) { e.t += d; e.hit -= d; MOVE[e.ty](e, d); if (e.y > H + 50 || e.x < -80 || e.x > W + 80) e.dead = 1; if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 7 && p.inv <= 0) { hurt(22); if (mode !== 'play') return; damage(e, 15); } }
  // skott
  for (const s of G.sh) {
    if (s.sk) { s.t += d; let t = b && !b.dead ? b : null, m = 1e9; for (const e of G.en) { const q = Math.hypot(e.x - s.x, e.y - s.y); if (e.y > 0 && q < m) { m = q; t = e; } } if (t) { let a = Math.atan2(t.y - s.y, t.x - s.x) - s.a; a = Math.atan2(Math.sin(a), Math.cos(a)); s.a += clamp(a, -7 * d, 7 * d); } s.x += Math.cos(s.a) * 380 * d; s.y += Math.sin(s.a) * 380 * d; if (s.t > 2.4) s.dead = 1; } else { s.x += s.vx * d; s.y += s.vy * d; }
    if (s.y < -20 || s.y > H + 20 || s.x < -20 || s.x > W + 20) { s.dead = 1; continue; }
    for (const e of G.en) if (!e.dead && (e.x - s.x) ** 2 + (e.y - s.y) ** 2 < (e.r + s.r) ** 2) { s.dead = 1; damage(e, s.m); break; }
    if (!s.dead && b && !b.dead) for (const c of BOSS[b.ty].c) if (Math.hypot(b.x + c[0] - s.x, b.y + c[1] - s.y) < c[2]) { s.dead = 1; damage(b, s.m); break; }
    if (s.dead) { pop(s.x, s.y, 2, '#ffe9a8', 90); Snd.fx('hit'); }
  }
  for (const s of G.eb) { s.x += s.vx * d; s.y += s.vy * d; if (s.x < -12 || s.x > W + 12 || s.y < -12 || s.y > H + 12) s.dead = 1; else if ((s.x - p.x) ** 2 + (s.y - p.y) ** 2 < 110) { s.dead = 1; hurt(14); if (mode !== 'play') return; } }
  const mr = G.done || G.leave ? 900 : [62, 130, 260][G.up.mag]; let got = 0;
  for (const m of G.em) { m.t += d; const q = Math.hypot(p.x - m.x, p.y - m.y); if (q < mr && m.t > .25) { const v = 360 + m.t * 60; m.x += (p.x - m.x) / q * v * d; m.y += (p.y - m.y) / q * v * d; } else { m.x = clamp(m.x + m.vx * d, 8, W - 8); m.y += m.vy * d; m.vx *= 1 - 2 * d; m.vy += (75 - m.vy) * 2 * d; } if (q < 20) { m.dead = 1; got += m.v; } else if (m.y > H + 12) m.dead = 1; }
  if (got) { G.cash += got * 14; G.score += got * 10; Snd.fx('get'); }
  for (const f of G.fx) { f.t += d; if (!f.ring) { f.x += f.vx * d; f.y += f.vy * d; f.vx *= 1 - 3 * d; f.vy *= 1 - 3 * d; } if (f.t > f.l) f.dead = 1; }
  for (const t of G.tx) { t.t += d; t.y -= 34 * d; if (t.t > .7) t.dead = 1; }
  for (const k of ['en', 'sh', 'eb', 'em', 'fx', 'tx']) { const a = G[k]; let j = 0; for (const o of a) if (!o.dead) a[j++] = o; a.length = j; }
  hud();
}
function spawnBoss() { const L = LV[G.lv]; const hp = BOSS[L.boss].hp * (1 + G.loop * .9); G.boss = { boss: 1, ty: L.boss, x: 180, y: -120, y1: L.boss === 'plog' ? 185 : 205, t: 0, hp, max: hp, hit: 0, cd: 1, a: Math.PI / 2 }; Snd.play('boss'); Snd.fx('warn'); say(L.bn, 'Varning'); $('#bossbar').hidden = false; $('#bossbar span').textContent = L.bn; }
function afterHalf() {
  G.p.x = W / 2; G.p.y = H - 130; if (!G.half) G.half = 1; else { G.half = 0; if (++G.lv > 2) { G.lv = 0; G.loop++; G.boss = null; save(); return end(true); } }
  openShop();
}

// ---------- Kiosk ----------
const LINES = ['Välkommen in i värmen. Vad får det lov att vara?', 'Du har is på vingarna. Ta en korv.', 'Glöd går bra, kort går inte alls.', 'Det blåser upp där framme. Köp plåt.'];
function openShop() { if (GFX) setTimeout(() => GFX.prep(G ? G.lv : 0), 500); Snd.play('shop'); show('shop'); $('#say').textContent = LINES[Math.random() * LINES.length | 0]; $('#items').scrollTop = 0; drawShop(); }
function offer(i) { const n = G.up[i.k]; if (n === undefined) return { p: i.p, d: i.d[0], full: i.k === 'fix' ? G.hp >= maxHp() : i.k === 'bomb' ? G.bombs >= 6 : G.lives >= 6, lab: i.k === 'fix' ? Math.ceil(G.hp) + '/' + maxHp() : 'Har ' + (i.k === 'bomb' ? G.bombs : G.lives) }; return { p: i.p[n], d: i.d[Math.min(n, i.d.length - 1)], full: n >= i.p.length, lab: 'Nivå ' + n + '/' + i.p.length }; }
function drawShop() {
  $('#cash').textContent = num(G.cash) + ' glöd';
  $('#items').innerHTML = ITEMS.map((i, k) => { const o = offer(i); return `<button data-i="${k}" aria-disabled="${o.full || o.p > G.cash}"><strong>${i.n}</strong><span>${o.full ? (i.k === 'fix' ? 'Skrovet är helt' : 'Du har max') : o.d}</span><em><b>${o.full ? '–' : num(o.p)}</b><b>${o.lab}</b></em></button>`; }).join('');
}
$('#items').addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return; const i = ITEMS[t.dataset.i], o = offer(i);
  if (o.full || o.p > G.cash) { Snd.fx('no'); $('#say').textContent = o.full ? 'Mer än så får inte plats på Skatan.' : `Det fattas ${num(o.p - G.cash)} glöd. Kom tillbaka sen.`; return; }
  G.cash -= o.p; if (i.k === 'fix') G.hp = maxHp(); else if (i.k === 'bomb') G.bombs++; else if (i.k === 'life') G.lives++; else { G.up[i.k]++; if (i.k === 'arm') G.hp += 30; }
  Snd.fx('buy'); save(); $('#say').textContent = i.n + ' är din. Flyg försiktigt.'; drawShop(); $(`#items [data-i="${t.dataset.i}"]`).focus({ preventScroll: true });
});

// ---------- Skärmar ----------
function show(m) { mode = m; for (const k of ['title', 'pause', 'end', 'shop']) $('#' + k).hidden = k !== m; $('#hud').hidden = m !== 'play' && m !== 'pause'; if (m === 'shop' || m === 'title') $('#bossbar').hidden = true; drag.id = null; drag.x = drag.y = 0; if (m !== 'play') { $('#msg').style.opacity = 0; msgT = 0; } }
const hv = {};
function set(k, v) { if (hv[k] !== v) { hv[k] = v; return true; } }
function hud() {
  if (set('s', G.score)) $('#score').textContent = num(G.score); const m = mult();
  if (set('i', G.cash + '|' + m)) $('#info').textContent = num(G.cash) + ' glöd' + (m > 1 ? '  ×' + m : '');
  if (set('h', G.hp / maxHp())) $('#hp').style.transform = `scaleX(${Math.max(0, G.hp / maxHp())})`;
  if (set('l', G.lives)) $('#lives').textContent = G.lives + ' liv'; if (set('b', G.bombs)) { $('#bn').textContent = G.bombs; $('#bbtn').classList.toggle('none', !G.bombs); }
}
function end(win) {
  const nb = G.score > best; if (nb) { best = G.score; store.set('best', best); } if (!win) store.set('run', null);
  show('end'); $('#bossbar').hidden = true; Snd.play('title'); $('#end h2').textContent = win ? 'Elden är hemma' : 'Elden slocknade'; $('#end .stat').textContent = `${num(G.score)} poäng${nb ? ', nytt rekord' : ''}. ${win ? 'Nästa vinter blir hårdare, men du behåller utrustningen.' : 'Du kom till ' + LV[G.lv].name + '.'}`;
  $('#again').textContent = win ? 'Nästa vinter' : 'Försök igen'; $('#again').onclick = () => { Snd.init(); if (win) openShop(); else begin(fresh()); };
}
function title() {
  G = null; show('title'); Snd.play('title'); $('#best').textContent = best ? 'Rekord ' + num(best) : ''; const r = store.get('run', null); $('#cont').hidden = !r; if (r) $('#cont').textContent = `Fortsätt på ${LV[r.lv].name}`;
  // Visa hur man sparar som ikon, men bara på telefon och bara om spelet inte redan startats från en ikon
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), touch = ios || /Android/.test(ua);
  const app = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches), inst = touch && !app && self === top;
  $('#inst').hidden = !inst; $('#tip').hidden = inst;
  if (inst) { if (!ios) $('#inst path').setAttribute('d', 'M12 4v3M12 10.5v3M12 17v3'); $('#i1').textContent = ios ? 'Tryck på Dela, ibland under knappen med tre prickar' : 'Öppna webbläsarens meny med tre prickar'; $('#i2').textContent = ios ? 'Välj Lägg till på hemskärmen' : 'Välj Installera app eller Lägg till på startskärmen'; }
  $('#tip').textContent = touch || matchMedia('(pointer:coarse)').matches ? 'Dra var som helst för att styra. Skatan skjuter själv.' : 'Dra med musen eller använd pilarna. B avfyrar bloss, P pausar.';
}
function pause() { if (mode === 'play') { show('pause'); } }
$('#start').onclick = () => { Snd.init(); begin(fresh()); };
$('#cont').onclick = () => { Snd.init(); const r = store.get('run', null); begin(r ? { ...fresh(), ...r, up: { ...fresh().up, ...r.up } } : fresh()); };
$('#resume').onclick = () => { Snd.init(); show('play'); $('#bossbar').hidden = !(G.boss && !G.boss.dead); };
$('#quit').onclick = $('#menu').onclick = title; $('#pbtn').onclick = pause; $('#fly').onclick = () => startHalf();
$('#bbtn').addEventListener('pointerdown', e => { e.preventDefault(); nova(); });
$('#bbtn').addEventListener('click', e => { if (e.detail === 0) nova(); });
function labels() { document.querySelectorAll('.mus').forEach(b => b.textContent = 'Musik ' + (Snd.mus ? 'på' : 'av')); document.querySelectorAll('.sfx').forEach(b => b.textContent = 'Ljud ' + (Snd.sfx ? 'på' : 'av')); Snd.vol(); store.set('snd', [Snd.mus, Snd.sfx]); }
[Snd.mus, Snd.sfx] = store.get('snd', [true, true]);
document.querySelectorAll('.mus').forEach(b => b.onclick = () => { Snd.init(); Snd.mus = !Snd.mus; labels(); }); document.querySelectorAll('.sfx').forEach(b => b.onclick = () => { Snd.init(); Snd.sfx = !Snd.sfx; labels(); });

// ---------- Styrning ----------
const drag = { id: null, x: 0, y: 0, lx: 0, ly: 0 };
cv.addEventListener('pointerdown', e => { Snd.init(); if (drag.id === null) { drag.id = e.pointerId; drag.lx = e.clientX; drag.ly = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (_) {} } });
cv.addEventListener('pointermove', e => { if (e.pointerId !== drag.id) return; const k = 360 / stage.clientWidth * 1.3; if (mode === 'play') { drag.x += (e.clientX - drag.lx) * k; drag.y += (e.clientY - drag.ly) * k; } drag.lx = e.clientX; drag.ly = e.clientY; });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { if (e.pointerId === drag.id) drag.id = null; });
addEventListener('touchmove', e => { if (!e.target.closest('#items')) e.preventDefault(); }, { passive: false });
addEventListener('gesturestart', e => e.preventDefault()); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('touchend', () => Snd.init());
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true; if (e.repeat) return; if (k === 'b') nova(); if (k === 'p' || k === 'Escape') mode === 'play' ? pause() : mode === 'pause' && $('#resume').click(); if (k.startsWith('Arrow') && mode === 'play') e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys = {}; pause(); if (Snd.ac) Snd.ac.suspend().catch(() => {}); } else if (Snd.ac) Snd.ac.resume().catch(() => {}); });
addEventListener('resize', resize);

// ---------- Ritning ----------
function dr(s, x, y, rot = 0, sx = 1, sy = sx, a = 1) { if (a !== 1) ctx.globalAlpha = a; if (rot || sx !== 1 || sy !== 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(s, -s.w / 2, -s.h / 2, s.w, s.h); ctx.restore(); } else ctx.drawImage(s, x - s.w / 2, y - s.h / 2, s.w, s.h); if (a !== 1) ctx.globalAlpha = 1; }
const SNOW = [...Array(46)].map(() => ({ x: rnd(W), y: rnd(800), z: rnd(1, .3) }));
let scroll = 0;
function render(d) {
  if (GFX) return GFX.render(d); if (!gfxReady) return;
  const l = G ? G.lv : 2, sp = mode === 'pause' ? 0 : G && G.leave ? 3 : 1; scroll += d * 46 * sp; ctx.setTransform(K, 0, 0, K, 0, 0);
  if (G && G.shake > 0) ctx.translate(rnd(7, -7) * G.shake, rnd(7, -7) * G.shake);
  const bg = bgT[l] || (bgT[l] = BG[l]()), y = scroll % BH; ctx.drawImage(bg, 0, y - BH, W, BH + .6); ctx.drawImage(bg, 0, y, W, BH + .6);
  const cy = scroll * 1.8 % BH; ctx.drawImage(CLOUD, 0, cy - BH, W, BH); ctx.drawImage(CLOUD, 0, cy, W, BH);
  ctx.fillStyle = '#fff4e6'; for (const s of SNOW) { s.y += d * sp * (60 + 150 * s.z); s.x += d * sp * 14 * Math.sin(scroll / 60 + s.z * 9); if (s.y > H) { s.y = -4; s.x = rnd(W); } ctx.globalAlpha = s.z * .55; ctx.fillRect(s.x, s.y, s.z * 2.2, s.z * 2.2 + (G && G.leave ? 14 : 0)); } ctx.globalAlpha = 1;
  if (!G) { demo += d; const x = 180 + Math.sin(demo * .8) * 26, yy = H * .32 + Math.sin(demo * 1.3) * 12; ctx.globalCompositeOperation = 'lighter'; dr(S.gR, x, yy + 72, 0, 2.6, 3.4 + Math.sin(demo * 30) * .3); dr(S.gW, x, yy, 0, 6, 6, .35); ctx.globalCompositeOperation = 'source-over'; dr(S.flinga, 70, H * .16 + Math.sin(demo) * 8, demo, 1.5); dr(S.lykta, 292, H * .2 + Math.cos(demo) * 9, .15, 1.4); dr(S.drake, 306, H * .42, -.4, 1.1); dr(S.ship, x, yy, Math.cos(demo * .8) * .14, 3.1); return; }
  const p = G.p, b = G.boss; ctx.globalCompositeOperation = 'lighter';
  for (const e of G.eb) dr(S.gP, e.x, e.y, 0, .5); for (const m of G.em) dr(S.gW, m.x, m.y, 0, .5 + m.v * .06);
  if (!p.dead) dr(S.gR, p.x, p.y + 24, 0, .7, .9 + rnd(.4) + (G.leave ? 1 : 0)); if (b && !b.dead) dr(S.gP, b.x, b.y, 0, 5, 5, .3); ctx.globalCompositeOperation = 'source-over';
  for (const e of G.en) { if (e.ty === 'istapp' && e.t < .7) { ctx.fillStyle = '#ff4fa844'; ctx.fillRect(e.x - 7, 40, 14, H); } dr(e.hit > 0 ? S[e.ty].hit : S[e.ty], e.x, e.y, e.rot, e.sc); }
  if (b && !(b.dead && G.done < 1.4)) {
    if (b.beam) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.beam.a); if (b.beam.on) { ctx.fillStyle = '#ff4fa866'; ctx.fillRect(0, -17, 900, 34); ctx.fillStyle = '#ff9bd6'; ctx.fillRect(0, -10, 900, 20); ctx.fillStyle = '#fff'; ctx.fillRect(0, -4, 900, 8); } else { ctx.globalAlpha = .4 + .4 * Math.sin(b.t * 30); ctx.fillStyle = '#ff9bd6'; ctx.fillRect(0, -1.5, 900, 3); } ctx.restore(); ctx.globalAlpha = 1; }
    const br = b.ty === 'fyr' ? b.t * .4 : 0; dr(S[b.ty], b.x + (b.dead ? rnd(4, -4) : 0), b.y, br); if (b.hit > 0 && !b.dead && (b.t * 15 | 0) % 2) dr(S[b.ty].hit, b.x, b.y, br, 1, 1, .28);
    if (b.ty === 'fyr') dr(S.fyrlins, b.x, b.y, b.a); for (const [a, l] of bossHands(b)) dr(S.viska, b.x + Math.cos(a) * l / 2, b.y + Math.sin(a) * l / 2, a + Math.PI / 2, 1, l / 252);
  }
  for (const m of G.em) dr(S.ember, m.x, m.y, 0, (m.v > 1 ? 1.3 : .9) + Math.sin(m.t * 9) * .08);
  for (const s of G.sh) s.sk ? dr(S.seek, s.x, s.y, s.a + Math.PI / 2) : dr(S.shot, s.x, s.y, s.vx ? Math.atan2(s.vy, s.vx) + Math.PI / 2 : 0, s.m > 1.8 ? 1.35 : 1);
  if (mode !== 'end' && (p.inv <= 0 || G.leave || (G.t * 14 | 0) % 2)) { const t = p.vx / 300; dr(S.ship, p.x, p.y, t * .16, 1 - Math.abs(t) * .22, 1); for (let i = 0; i < G.up.pal; i++) dr(S.pal, p.x + (i ? 40 : -40), p.y + 8 + Math.sin(G.t * 5 + i) * 3); }
  for (const f of G.fx) { const q = 1 - f.t / f.l; if (f.ring) { ctx.globalAlpha = q; ctx.strokeStyle = '#fff4e6'; ctx.lineWidth = 7 * q; ctx.beginPath(); ctx.arc(f.x, f.y, f.ring * (1 - q * q) + 3, 0, TAU); ctx.stroke(); } else { ctx.globalAlpha = q; ctx.fillStyle = f.col; const r = f.r * (q + .3); ctx.fillRect(f.x - r, f.y - r, r * 2, r * 2); } } ctx.globalAlpha = 1;
  for (const e of G.eb) dr(S.eb, e.x, e.y);
  ctx.font = '12px "Polar Block",sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9a8'; for (const t of G.tx) { ctx.globalAlpha = 1 - t.t / .7; ctx.fillText(t.s, t.x, t.y); } ctx.globalAlpha = 1;
  if (G.nova > 0) { const q = G.nova / .7; ctx.globalAlpha = q * .8; ctx.fillStyle = '#ffb638'; ctx.beginPath(); ctx.arc(p.x, p.y, (1 - q) * 900, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
}
function frame(t) { const d = Math.min(.04, (t - last) / 1000 || 0); last = t; if (mode === 'play') { update(d); } if (msgT > 0 && (msgT -= d) <= 0) $('#msg').style.opacity = 0; if (GFX || mode !== 'shop') render(d); requestAnimationFrame(frame); }
labels(); title(); resize(); setTimeout(() => { last = performance.now(); requestAnimationFrame(frame); });
if ('serviceWorker' in navigator && self === top && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
