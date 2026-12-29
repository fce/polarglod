// Grafik: allt ritas en gång till dolda dukar och stämplas sedan ut varje bildruta.
const SS = 3, S = {}, TAU = Math.PI * 2;
function mk(w, h, fn, k = SS) { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = 'round'; fn(g); c.w = w; c.h = h; return c; }
function flash(s) { const c = mk(s.w, s.h, g => { g.drawImage(s, -s.w / 2, -s.h / 2, s.w, s.h); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); }); return c; }
function P(g, d, fill, stroke, w = 1.5) { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(p); } }
function C(g, x, y, r, f) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); }
function glow(r, col) { return mk(r * 2, r * 2, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, col); q.addColorStop(.35, col + '66'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }, 1); }
function lin(g, y0, y1, a, b) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; }
const INK = '#1c0f2b';
S.ship = mk(56, 60, g => { // Skatan: en liten röd fågelmaskin
  P(g, 'M-3 12L-9 27L-2 22L0 28L2 22L9 27L3 12Z', '#2d6f7c', INK);
  P(g, 'M-5-6C-16-4-24 4-26 15C-18 9-10 9-5 11Z', lin(g, -6, 15, '#ff7a5e', '#d9304a'), INK); P(g, 'M5-6C16-4 24 4 26 15C18 9 10 9 5 11Z', lin(g, -6, 15, '#ff7a5e', '#d9304a'), INK);
  P(g, 'M-24 12C-20 5-15 2-10 1L-9 5C-15 6-19 8-24 12ZM24 12C20 5 15 2 10 1L9 5C15 6 19 8 24 12Z', '#fff4e6');
  P(g, 'M0-27C5-18 8-8 7 4C6 12 4 17 0 20C-4 17-6 12-7 4C-8-8-5-18 0-27Z', lin(g, -27, 20, '#fff4e6', '#e6c7bd'), INK);
  P(g, 'M0-27C2-23 4-19 4.6-16H-4.6C-4-19-2-23 0-27Z', '#ffb638', INK, 1); P(g, 'M0-11C4-8 4 0 0 4C-4 0-4-8 0-11Z', '#1d5a66', INK, 1.2); P(g, 'M-1-8C-2.6-6-2.6-3-1.6-1', null, '#9fe3dc', 1.4);
});
S.pal = mk(20, 20, g => { P(g, 'M0-8L7 5L0 2L-7 5Z', '#ff7a5e', INK); C(g, 0, -1, 2, '#ffe9a8'); });
S.shot = mk(8, 20, g => { P(g, 'M0-9C3-4 3 4 0 9C-3 4-3-4 0-9Z', '#ffb638'); P(g, 'M0-7C1.4-3 1.4 2 0 5C-1.4 2-1.4-3 0-7Z', '#fffbe0'); });
S.seek = mk(12, 14, g => { P(g, 'M0-6L4 4L0 2L-4 4Z', '#ffe9a8', '#ff5a4d', 1.2); });
S.eb = mk(16, 16, g => { C(g, 0, 0, 7, '#8a1458'); C(g, 0, 0, 5.6, '#ff4fa8'); C(g, 0, 0, 2.8, '#fff'); });
S.ember = mk(16, 18, g => { P(g, 'M0-8C5-3 6 0 6 3A6 6 0 0 1-6 3C-6 0-3-2 0-8Z', '#ff8a2b', '#7a2408', 1.2); P(g, 'M0-2C2 1 3 2 3 4A3 3 0 0 1-3 4C-3 2-1 1 0-2Z', '#fff0a8'); });
S.life = mk(28, 28, g => { C(g, 0, 0, 12, '#fff4e6'); P(g, 'M-7 2H7M0-5V9', null, '#ff5a4d', 5); });
const ICE = '#d9f0f2', ICE2 = '#7fb6c6';
S.flinga = mk(36, 36, g => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); P(g, 'M0-3V-15M-4-13L0-9L4-13', null, INK, 5.5); P(g, 'M0-3V-15M-4-13L0-9L4-13', null, i % 2 ? ICE2 : ICE, 3); g.restore(); } C(g, 0, 0, 7, INK); C(g, 0, 0, 5.4, '#a96bd6'); C(g, 0, 0, 2.6, '#ffd9f3'); });
S.lykta = mk(44, 56, g => { P(g, 'M-6-22Q0-28 6-22', null, ICE, 2.4); P(g, 'M-11-14L-7-21H7L11-14Z', '#3b6d80', INK); P(g, 'M-13-13H13L10 15H-10Z', lin(g, -13, 15, '#f7c8f0', '#c052b8'), INK); P(g, 'M-5-13L-4 15M5-13L4 15', null, INK, 1.6); C(g, 0, 2, 6, '#fff'); C(g, 0, 3, 2.8, INK); P(g, 'M-12 15H12L7 22H-7Z', '#3b6d80', INK); });
S.drake = mk(44, 52, g => { P(g, 'M0 24L-17-6L0-22L17-6Z', ICE, INK); P(g, 'M0 24L-17-6L0-3Z', '#8dc3cf'); P(g, 'M0-22L17-6L0-3Z', '#b5dde2'); P(g, 'M0 24L-17-6L0-22L17-6ZM-17-6H17M0-22V24', null, INK, 1.4); P(g, 'M-9-3L-2 0L-7 3ZM9-3L2 0L7 3Z', '#d63a8e'); });
S.istapp = mk(24, 56, g => { P(g, 'M0 26L-9-14Q-9-24 0-24T9-14Z', lin(g, -24, 26, '#5f9fb3', '#f4ffff'), INK); P(g, 'M-3-16L-1 10', null, '#fff', 2); });
S.boll = mk(68, 68, g => { C(g, 0, 0, 31, INK); C(g, 0, 0, 29, '#a9cfd9'); C(g, -4, -5, 24, '#e3f3f4'); P(g, 'M-14 12Q-2 20 12 12M6-16Q15-12 17-4', null, '#8fb9c8', 3); P(g, 'M-12-4L-4 0M12-4L4 0', null, INK, 3); C(g, -7, 3, 3, INK); C(g, 7, 3, 3, INK); });
S.slade = mk(42, 40, g => { P(g, 'M-17-12V12Q-17 18-11 18M17-12V12Q17 18 11 18', null, INK, 6); P(g, 'M-17-12V12Q-17 18-11 18M17-12V12Q17 18 11 18', null, '#e8d2f0', 3); P(g, 'M-12-14H12V13H-12Z', '#5a7f9e', INK); P(g, 'M-12-5H12M-12 4H12', null, INK, 1.4); C(g, 0, 0, 5, '#ff9bd6'); });
S.lok = mk(52, 52, g => { P(g, 'M0 24L-20 8V-16L-10-22H10L20-16V8Z', '#7c4aa3', INK); P(g, 'M0 24L-20 8H20Z', ICE, INK); C(g, -8, -5, 5, '#fff'); C(g, 8, -5, 5, '#fff'); C(g, -8, -3, 2.4, INK); C(g, 8, -3, 2.4, INK); });
S.frys = mk(60, 50, g => { P(g, 'M-26-10H26V20H-26Z', '#dfeceb', INK); P(g, 'M-26 6H26', null, '#9bbdc4', 3); P(g, 'M-26-12L-21-22H21L26-12Z', '#9bbdc4', INK); P(g, 'M-20-8H20V2H-20Z', INK); C(g, -9, -3, 3.4, '#ff4fa8'); C(g, 9, -3, 3.4, '#ff4fa8'); P(g, 'M-6 13H6', null, '#4c7787', 3); });
S.plog = mk(230, 170, g => {
  P(g, 'M-46-76H46V20H-46Z', '#5b3f86', INK, 2.5); P(g, 'M-38-68H38V-34H-38Z', '#3a2660', INK); P(g, 'M-34-58H34M-34-46H34', null, '#9a78c9', 3);
  P(g, 'M-58-60H-46V-20H-58ZM46-60H58V-20H46ZM-58-10H-46V22H-58ZM46-10H58V22H46Z', '#2a1a3c', INK, 2);
  P(g, 'M-34-22H34L38 8H-38Z', '#bfe6ea', INK, 2); P(g, 'M-20-18L-28 4M-10-18L-16 4', null, '#fff', 4); P(g, 'M-24-30H24V-26H-24Z', '#ffb638', INK);
  P(g, 'M-106 34Q-60 14 0 14T106 34L98 70Q50 46 0 46T-98 70Z', lin(g, 14, 70, '#f1fbfb', '#6ea6b8'), INK, 2.5); P(g, 'M-98 70Q-50 46 0 46T98 70L92 76Q50 54 0 54T-92 76Z', '#d63a8e', INK, 2);
  P(g, 'M-70 30L-64 52M-35 22L-32 46M35 22L32 46M70 30L64 52', null, '#5b8fa3', 3); C(g, -44, 8, 9, INK); C(g, 44, 8, 9, INK); C(g, -44, 8, 6.5, '#fff3b8'); C(g, 44, 8, 6.5, '#fff3b8');
});
S.fyr = mk(160, 160, g => { for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * TAU / 10); P(g, 'M-16-56L0-76L16-56Z', i % 2 ? ICE : ICE2, INK, 2); g.restore(); } C(g, 0, 0, 60, INK); C(g, 0, 0, 57, '#e4edf0'); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 57, i * TAU / 6, (i + .5) * TAU / 6); g.fillStyle = '#7a3f9c'; g.fill(); } C(g, 0, 0, 38, INK); C(g, 0, 0, 35, '#2f5d70'); });
S.fyrlins = mk(80, 80, g => { P(g, 'M-20-16L30-26V26L-20 16Z', '#ffd2ef', INK, 2); C(g, -4, 0, 17, INK); C(g, -4, 0, 15, '#ff4fa8'); C(g, -4, 0, 7, '#fff'); });
S.klocka = mk(200, 200, g => { for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); P(g, 'M-12-80L0-97L12-80Z', i % 3 ? ICE2 : '#ff9bd6', INK, 2); g.restore(); } C(g, 0, 0, 84, INK); C(g, 0, 0, 81, '#6b4496'); C(g, 0, 0, 68, INK); C(g, 0, 0, 66, '#e8f5f4'); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); P(g, i % 3 ? 'M0-61V-54' : 'M0-61V-47', null, '#3a2660', i % 3 ? 3 : 6); g.restore(); } P(g, 'M-34-22L-14-14M34-22L14-14', null, INK, 6); C(g, -23, -4, 8, INK); C(g, 23, -4, 8, INK); C(g, -21, -6, 2.6, '#ff4fa8'); C(g, 25, -6, 2.6, '#ff4fa8'); P(g, 'M-22 32Q0 18 22 32', null, INK, 5); });
S.viska = mk(30, 260, g => { P(g, 'M-5 126L-7-70L0-126L7-70L5 126Z', '#d63a8e', INK, 2); P(g, 'M0 110V-100', null, '#ffc9e6', 2.5); });
for (const k of ['flinga', 'lykta', 'drake', 'istapp', 'boll', 'slade', 'lok', 'frys', 'plog', 'fyr', 'klocka']) S[k].hit = flash(S[k]);
S.gW = glow(32, '#ffb638'); S.gP = glow(32, '#ff4fa8'); S.gR = glow(32, '#ff6a3d'); S.gB = glow(32, '#8fe3e0');
// Bakgrunder: sömlösa brickor, 360 x 800
const BH = 800;
function tile(col, fn) {
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  return mk(360, BH, g => { g.translate(-180, -BH / 2); if (col) { g.fillStyle = col; g.fillRect(0, 0, 360, BH); }
    const wrap = (y, h, f) => { for (const o of [-BH, 0, BH]) if (y + o > -h && y + o < BH + h) { g.save(); g.translate(0, y + o); f(); g.restore(); } }; fn(g, R, wrap); }, 2);
}
function gran(g, x, s, a, b) { g.save(); g.translate(x, 0); g.scale(s, s); C(g, 5, 7, 17, '#0004'); for (let k = 0; k < 3; k++) { const r = 17 - k * 5.4; g.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? r * .66 : r, t = i * TAU / 16 + k * .3; g.lineTo(Math.cos(t) * q, Math.sin(t) * q); } g.closePath(); g.fillStyle = k % 2 ? b : a; g.fill(); } C(g, 0, 0, 2.4, '#b9ced2'); g.restore(); }
const BG = [
  () => tile('#34304f', (g, R, W) => { // Granskogen
    for (let i = 0; i < 26; i++) { const x = R() * 360, y = R() * BH, r = 40 + R() * 70; W(y, r, () => { g.globalAlpha = .22; C(g, x, 0, r, i % 2 ? '#4b4a70' : '#2a2543'); g.globalAlpha = 1; }); }
    g.lineWidth = 34; g.strokeStyle = '#233f55'; g.beginPath(); for (let y = 0; y <= BH; y += 10) g.lineTo(180 + Math.sin(y / BH * TAU) * 80 + Math.sin(y / BH * TAU * 2) * 30, y); g.stroke(); g.lineWidth = 22; g.strokeStyle = '#2c5267'; g.stroke();
    for (let i = 0; i < 7; i++) { const y = 60 + i * 113, x = R() < .5 ? 40 + R() * 50 : 270 + R() * 50; W(y, 50, () => { g.save(); g.translate(x, 0); g.rotate(R() * .8 - .4); const q = g.createRadialGradient(0, 0, 4, 0, 0, 46); q.addColorStop(0, '#ffb63855'); q.addColorStop(1, '#ffb63800'); g.fillStyle = q; g.fillRect(-46, -46, 92, 92); g.fillStyle = '#6d6a90'; g.fillRect(-14, -10, 28, 10); g.fillStyle = '#56537a'; g.fillRect(-14, 0, 28, 10); g.fillStyle = '#ffcf70'; g.fillRect(-9, 10, 5, 3); g.fillRect(4, 10, 5, 3); g.restore(); }); }
    for (let i = 0; i < 95; i++) { const e = R(), x = e < .42 ? R() * 90 : e < .84 ? 270 + R() * 90 : R() * 360, y = R() * BH, s = .6 + R() * .8; W(y, 30, () => gran(g, x, s, '#1b3a45', '#2b525a')); }
  }),
  () => tile('#143b4c', (g, R, W) => { // Skärgården
    g.strokeStyle = '#1f5164'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = R() * 360, y = R() * BH; W(y, 10, () => { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 14, -7, x + 28, 0); g.stroke(); }); }
    for (let i = 0; i < 34; i++) { const x = R() * 360, y = R() * BH, r = 14 + R() * 34, n = 6 + (R() * 3 | 0), a = [...Array(n)].map(() => .7 + R() * .4); W(y, 60, () => { for (const [d, c] of [[5, '#0c2937'], [0, '#4d7f90'], [-3, '#6b9aa7']]) { g.beginPath(); a.forEach((q, k) => g.lineTo(x + Math.cos(k * TAU / n) * r * q * (d < 0 ? .84 : 1), d + Math.sin(k * TAU / n) * r * q * (d < 0 ? .84 : 1))); g.closePath(); g.fillStyle = c; g.fill(); } }); }
    for (let i = 0; i < 6; i++) { const x = i % 2 ? 20 + R() * 60 : 280 + R() * 60, y = 50 + i * 130; W(y, 80, () => { g.beginPath(); g.ellipse(x, 0, 48, 36, .4, 0, TAU); g.fillStyle = '#5a4a5c'; g.fill(); g.beginPath(); g.ellipse(x - 2, -3, 40, 28, .4, 0, TAU); g.fillStyle = '#7a6a7d'; g.fill(); g.fillStyle = '#a63a46'; g.fillRect(x - 12, -12, 22, 15); g.fillStyle = '#c4525a'; g.fillRect(x - 12, -12, 22, 7); g.fillStyle = '#ffcf70'; g.fillRect(x - 6, 3, 5, 3); gran(g, x + 22, .7, '#1b3a45', '#2b525a'); }); }
  }),
  () => tile('#25123c', (g, R, W) => { // Norrskenet
    for (let i = 0; i < 120; i++) { g.globalAlpha = .3 + R() * .6; C(g, R() * 360, R() * BH, .5 + R() * 1.1, '#fff4e6'); } g.globalAlpha = 1;
    for (const [c, x0, a, p] of [['#2f9e86', 90, 60, 0], ['#a83b86', 250, 70, 2], ['#3b8fa0', 180, 110, 4]]) for (let y = 0; y < BH; y++) { const q = y / BH * TAU, x = x0 + Math.sin(q + p) * a + Math.sin(q * 3 + p) * 14, l = 60 + Math.sin(q * 5 + p) * 24, f = g.createLinearGradient(x, 0, x + l, 0); f.addColorStop(0, c + 'aa'); f.addColorStop(.2, c + '55'); f.addColorStop(1, c + '00'); g.fillStyle = f; g.fillRect(x, y, l, 1); }
  })
];
const CLOUD = tile(null, (g, R, W) => { for (let i = 0; i < 9; i++) { const x = R() * 360, y = R() * BH; W(y, 110, () => { for (let k = 0; k < 6; k++) { const a = x + (k - 2.5) * 26, r = 34 + ((k * 37) % 23), q = g.createRadialGradient(a, 0, 0, a, 0, r); q.addColorStop(0, '#cfd3ea1f'); q.addColorStop(1, '#cfd3ea00'); g.fillStyle = q; g.fillRect(a - r, -r, r * 2, r * 2); } }); } });
