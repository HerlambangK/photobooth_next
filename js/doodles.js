// Doodle asli, digambar dengan kanvas. Semua memakai ruang -50..50 dan dipakai
// baik sebagai hiasan frame maupun stiker.
const TAU = Math.PI * 2;
let c, INK = '#4a2c3a', LW = 3;

export const ell = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
export const P = d => new Path2D(d);
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
function f(p, fill, line = true) { if (fill) { c.fillStyle = fill; c.fill(p); } if (line && LW) { c.lineWidth = LW; c.strokeStyle = INK; c.stroke(p); } }
function l(p, color = INK, w = LW || 2.5) { c.lineWidth = w; c.strokeStyle = color; c.stroke(p); }
function shine(x, y, rx, ry = rx, rot = -0.6, a = 0.75) { c.save(); c.globalAlpha *= a; f(ell(x, y, rx, ry, rot), '#fff', false); c.restore(); }
// Wajah imut: mata lebar berjauhan, mulut kecil, pipi merona.
function face(x = 0, y = 0, s = 1, o = {}) {
  const e = o.eye || '#3a2430', gap = (o.gap || 12) * s;
  if (o.happy) { for (const d of [-1, 1]) { const p = new Path2D(); p.arc(x + d * gap, y + 1 * s, 4 * s, Math.PI, 0); l(p, e, 2.6 * s); } }
  else for (const d of [-1, 1]) { f(ell(x + d * gap, y, 3.2 * s, 4 * s), e, false); f(ell(x + d * gap - 1 * s, y - 1.4 * s, 1.2 * s), '#fff', false); }
  if (o.mouth === 'o') f(ell(x, y + 7 * s, 2.6 * s, 3.2 * s), '#c8425a', false);
  else if (o.mouth === 'u') l(P(`M${x - 3.5 * s} ${y + 4 * s}q${3.5 * s} ${5 * s} ${7 * s} 0`), e, 2.2 * s);
  else l(P(`M${x - 5 * s} ${y + 4.5 * s}q${2.5 * s} ${3.6 * s} ${5 * s} 0q${2.5 * s} ${3.6 * s} ${5 * s} 0`), e, 2.1 * s);
  c.save(); c.globalAlpha *= 0.65; for (const d of [-1, 1]) f(ell(x + d * (gap + 8 * s), y + 6 * s, 4.6 * s, 3 * s), o.blush || '#ff8fa8', false); c.restore();
}
const heartPath = P('M0 36C-48 4 -42 -32 -20 -32C-8 -32 0 -22 0 -16C0 -22 8 -32 20 -32C42 -32 48 4 0 36Z');
export function starPath(n = 5, R = 42, r = 22, rot = -Math.PI / 2) {
  const p = new Path2D(), v = [...Array(n * 2)].map((_, i) => { const a = rot + i * Math.PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  p.moveTo(...m(v[v.length - 1], v[0])); v.forEach((q, i) => p.quadraticCurveTo(...q, ...m(q, v[(i + 1) % v.length]))); p.closePath(); return p;
}
const petals = (n, d, rx, ry, col) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); f(ell(0, -d, rx, ry), col); c.restore(); } };

export const DOODLES = {
  pita: (a = '#ff9dbb', b = '#f0709a') => {
    f(P('M-4 6C-14 18 -20 30 -26 42L-13 37L-6 45C-2 30 0 18 2 8Z'), b); f(P('M4 6C14 18 20 30 26 42L13 37L6 45C2 30 0 18 -2 8Z'), b);
    f(P('M0 0C-14 -24 -44 -32 -46 -14C-48 2 -44 22 -30 20C-18 18 -8 8 0 0Z'), a); f(P('M0 0C14 -24 44 -32 46 -14C48 2 44 22 30 20C18 18 8 8 0 0Z'), a);
    l(P('M-12 -4C-20 -8 -28 -8 -34 -5M12 -4C20 -8 28 -8 34 -5M-13 3C-20 6 -26 9 -30 9M13 3C20 6 26 9 30 9'), b, 2.6); f(rr(-9, -10, 18, 19, 7), a); shine(-34, -15, 5, 2.6);
  },
  hati: (a = '#ff6f91') => { f(heartPath, a); shine(-22, -19, 8, 4.6); },
  bintang: (a = '#ffd45e') => { f(starPath(), a); face(0, 2, 0.9, { gap: 9 }); },
  kilau: (a = '#fff3b0') => f(P('M0 -44C4 -12 12 -4 40 0C12 4 4 12 0 44C-4 12 -12 4 -40 0C-12 -4 -4 -12 0 -44Z'), a),
  daisy: (a = '#fff', b = '#ffcf4a') => { petals(9, 27, 10, 17, a); f(ell(0, 0, 14), b); face(0, -1, 0.55); },
  bunga: (a = '#ffb3c8', b = '#fff0a8') => { petals(5, 23, 18, 20, a); f(ell(0, 0, 12), b); },
  tulip: (a = '#ff7f9c', b = '#7fbf7a') => { l(P('M0 0C2 18 0 34 0 48'), b, 5); f(P('M0 40C-22 36 -28 20 -27 8C-12 12 -2 24 0 40Z'), b); f(P('M0 40C20 38 27 24 27 13C13 15 3 26 0 40Z'), b); f(P('M-22 -34C-28 -4 -18 8 0 8C18 8 28 -4 22 -34L10 -20L0 -40L-10 -20Z'), a); shine(-14, -14, 3, 8, 0.1, 0.5); },
  stroberi: (a = '#ff5c74') => { f(P('M0 44C-28 34 -42 6 -32 -14C-24 -28 -8 -24 0 -22C8 -24 24 -28 32 -14C42 6 28 34 0 44Z'), a); for (const [x, y] of [[-22, -6], [22, -6], [-14, 22], [14, 22], [0, 33], [0, -10]]) f(ell(x, y, 1.8, 3), '#ffe9a0', false); f(P('M0 -22C-12 -10 -24 -14 -28 -22C-18 -24 -12 -28 -8 -32C-4 -32 -2 -36 0 -42C2 -36 4 -32 8 -32C12 -28 18 -24 28 -22C24 -14 12 -10 0 -22Z'), '#6fbf73'); face(0, 8, 0.8); },
  ceri: (a = '#f0435f') => { l(P('M-18 12C-14 -12 -2 -28 14 -38M20 16C22 -8 18 -26 14 -38'), '#6a9c5a', 4); f(P('M14 -38C26 -48 42 -42 46 -30C32 -24 20 -28 14 -38Z'), '#7cc47a'); f(ell(-20, 22, 19), a); f(ell(20, 26, 18), a); shine(-27, 14, 5, 3); shine(13, 18, 5, 3); },
  kucing: (a = '#ffb765', b = '#f08f3c') => { f(P('M-38 8L-36 -38C-30 -38 -20 -32 -14 -26C-6 -29 6 -29 14 -26C20 -32 30 -38 36 -38L38 8C40 30 22 38 0 38C-22 38 -40 30 -38 8Z'), a); f(P('M-31 -27L-30 -13L-21 -20ZM31 -27L30 -13L21 -20Z'), '#ff9fb0', false); l(P('M-7 -26L-5 -16M0 -27V-15M7 -26L5 -16M-36 8L-28 9M-34 17L-27 16M36 8L28 9M34 17L27 16'), b, 3.4); face(0, 6, 1.15); },
  beruang: (a = '#c99464', b = '#f3d6b4') => { f(ell(-27, -24, 14), a); f(ell(27, -24, 14), a); f(ell(-27, -24, 7), b, false); f(ell(27, -24, 7), b, false); f(ell(0, 5, 40, 35), a); f(ell(0, 15, 15, 11), b, false); face(0, 4, 1.05, { gap: 16 }); f(ell(0, 9, 4, 3), '#4a2c2a', false); },
  kelinci: (a = '#fff', b = '#ffc2d4') => { for (const d of [-1, 1]) { f(ell(d * 16, -28, 10, 23, d * 0.14), a); f(ell(d * 16, -27, 4.6, 15, d * 0.14), b, false); } f(ell(0, 14, 36, 30), a); face(0, 12, 1.1); },
  kodok: (a = '#8fd17a') => { f(ell(-20, -22, 14), a); f(ell(20, -22, 14), a); f(ell(0, 8, 42, 31), a); for (const d of [-1, 1]) { f(ell(d * 20, -22, 8), '#fff', false); f(ell(d * 19, -22, 5), '#33303a', false); f(ell(d * 19 - 1.5, -24, 1.8), '#fff', false); } l(P('M-16 6Q0 22 16 6'), '#33403a', 3); c.save(); c.globalAlpha *= .7; f(ell(-28, 8, 6, 4), '#ff9aa5', false); f(ell(28, 8, 6, 4), '#ff9aa5', false); c.restore(); },
  bebek: (a = '#ffd84f') => { f(P('M-40 16C-44 2 -34 -2 -28 6C-20 10 -10 6 -10 -2C-20 -14 -12 -38 10 -38C30 -38 38 -22 32 -8C46 8 38 38 4 38C-20 38 -36 32 -40 16Z'), a); f(P('M30 -20C40 -22 48 -18 48 -13C46 -8 36 -8 30 -10Z'), '#ff9140'); f(ell(16, -21, 3.4, 4.2), '#3a2430', false); f(ell(15, -22.5, 1.3), '#fff', false); f(P('M-12 14C-4 8 14 10 18 18C12 30 -8 30 -12 14Z'), '#ffc52e'); c.save(); c.globalAlpha *= .6; f(ell(20, -10, 5, 3), '#ff8a7a', false); c.restore(); },
  anakAyam: (a = '#ffe06b') => { l(P('M-9 36V44M9 36V44M-14 45H-5M5 45H14'), '#f58b3a', 3.4); f(P('M0 -40C-4 -44 2 -48 4 -40C30 -38 38 -16 36 4C34 28 20 38 0 38C-20 38 -34 28 -36 4C-38 -16 -28 -38 0 -40Z'), a); f(ell(-34, 8, 8, 13, .4), '#ffd045'); f(ell(34, 8, 8, 13, -.4), '#ffd045'); for (const d of [-1, 1]) f(ell(d * 14, -8, 3.4, 4.2), '#3a2430', false); f(P('M-7 -2L0 -7L7 -2L0 5Z'), '#ff9140'); c.save(); c.globalAlpha *= .6; f(ell(-22, 1, 5, 3.4), '#ff8a7a', false); f(ell(22, 1, 5, 3.4), '#ff8a7a', false); c.restore(); },
  ikan: (a = '#ff9d5c', b = '#fff') => { f(P('M20 0C32 -20 44 -22 46 -18C42 -6 42 6 46 18C44 22 32 20 20 0Z'), a); f(P('M-8 -22C0 -38 14 -34 18 -18Z'), a); f(ell(-8, 0, 36, 25), a); c.save(); c.clip(ell(-8, 0, 35, 24)); f(P('M-12 -30C-4 -10 -4 10 -12 30L2 30C10 10 10 -10 2 -30Z'), b, false); c.restore(); f(ell(-28, -4, 4, 5), '#3a2430', false); f(ell(-29, -6, 1.6), '#fff', false); l(P('M-38 8Q-33 12 -29 8'), '#3a2430', 2.2); },
  uburubur: (a = '#d9b3ff') => { l(P('M-20 8C-28 20 -12 28 -20 44M-7 8C-14 22 0 30 -7 46M7 8C0 22 14 30 7 46M20 8C12 20 28 28 20 44'), a, 5); f(P('M-34 10C-38 -24 -18 -40 0 -40C18 -40 38 -24 34 10C26 16 22 8 17 10C12 16 5 16 0 10C-5 16 -12 16 -17 10C-22 8 -26 16 -34 10Z'), a); face(0, -10, 1); shine(-18, -27, 6, 3.4); },
  kerang: (a = '#ffc4b0') => { f(P('M-10 30L-16 42H16L10 30C40 22 48 -6 36 -16C32 -32 16 -38 0 -36C-16 -38 -32 -32 -36 -16C-48 -6 -40 22 -10 30Z'), a); l(P('M-6 28L-22 -20M0 28V-26M6 28L22 -20'), '#f08f7c', 3); },
  gelembung: (a = '#dff6ff') => { c.save(); c.globalAlpha *= .55; f(ell(0, 0, 40), a, false); c.restore(); l(ell(0, 0, 40), '#fff', 4); shine(-16, -18, 9, 5); shine(-27, -4, 3, 3); },
  rumputLaut: (a = '#5fc0a0') => { l(P('M0 50C-16 34 14 20 0 4C-14 -12 12 -26 0 -46'), a, 11); l(P('M20 50C8 38 30 28 20 14C10 4 26 -8 20 -20'), '#86d6ae', 8); },
  awan: (a = '#fff') => { f(P('M-30 24C-50 24 -50 -2 -32 -4C-32 -26 -6 -32 4 -16C18 -28 38 -16 34 0C50 2 48 24 32 24Z'), a); face(0, 6, .85); },
  pelangi: () => { const C = ['#ff8fa3', '#ffc27a', '#fff08a', '#a5e6a1', '#9cc8ff', '#c9adff']; C.forEach((k, i) => { const p = new Path2D(); p.arc(0, 22, 42 - i * 5, Math.PI, 0); l(p, k, 5.6); }); for (const d of [-1, 1]) { f(P(`M${d * 30 - 18} 32C${d * 30 - 26} 18 ${d * 30 - 10} 10 ${d * 30 - 4} 17C${d * 30 + 4} 8 ${d * 30 + 20} 16 ${d * 30 + 16} 32Z`), '#fff'); } },
  bulan: (a = '#ffe48f') => { f(P('M14 -42C-20 -44 -44 -20 -40 10C-36 36 -8 48 20 36C-2 30 -14 14 -12 -8C-10 -24 0 -36 14 -42Z'), a); l(P('M-30 4q4 4 8 0'), '#3a2430', 2.6); c.save(); c.globalAlpha *= .6; f(ell(-25, 14, 5, 3), '#ff9a8a', false); c.restore(); },
  planet: (a = '#ffb0c8', b = '#ffe9a8') => { f(ell(0, 0, 28), a); c.save(); c.clip(ell(0, 0, 27)); f(P('M-40 -14Q0 -4 40 -18V-10Q0 4 -40 -6Z'), '#fff6', false); c.restore(); face(0, 0, .8); const p = new Path2D(); p.ellipse(0, 4, 46, 13, -.25, -.35, Math.PI + .35); if (LW) l(p, INK, 9); l(p, b, 5); },
  ufo: (a = '#b9a5ff') => { c.save(); c.globalAlpha *= .4; f(P('M-18 16L-34 48H34L18 16Z'), '#fff7a8', false); c.restore(); f(P('M-22 0C-22 -38 22 -38 22 0Z'), '#d8f3ff'); face(0, -10, .75); f(ell(0, 6, 44, 14), a); for (const x of [-28, -10, 10, 28]) f(ell(x, 8 - Math.abs(x) / 14, 3.6), '#fff2a0', false); },
  hantu: (a = '#fff') => { f(P('M-32 34C-34 10 -38 -42 0 -42C38 -42 34 10 32 34C28 44 22 34 16 34C10 34 8 44 0 44C-8 44 -10 34 -16 34C-22 34 -28 44 -32 34Z'), a); f(ell(-35, 8, 7, 5, -.5), a); f(ell(35, 8, 7, 5, .5), a); face(0, -8, 1.1, { mouth: 'o' }); },
  jamur: (a = '#ff6b6b') => { f(P('M-15 4C-16 22 -22 40 0 40C22 40 16 22 15 4Z'), '#fff3df'); f(P('M-44 8C-44 -22 -22 -40 0 -40C22 -40 44 -22 44 8C30 16 -30 16 -44 8Z'), a); for (const [x, y, r] of [[-22, -9, 7], [8, -25, 8], [26, -4, 6], [-8, -26, 3.6]]) f(ell(x, y, r, r * .85), '#fff', false); face(0, 22, .7, { gap: 8 }); },
  kupu: (a = '#b9a3ff', b = '#ffc1de') => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); f(P('M3 -4C10 -38 44 -42 44 -18C44 0 20 6 3 4Z'), a); f(P('M3 4C18 4 36 12 30 28C22 40 6 24 3 8Z'), b); f(ell(28, -20, 7), '#fff9', false); c.restore(); } f(ell(0, 2, 4.5, 20), '#6a4b66'); l(P('M-1 -17C-4 -28 -10 -32 -14 -32M1 -17C4 -28 10 -32 14 -32'), '#6a4b66', 2.6); },
  boba: (a = '#e7c09c') => { l(P('M6 -20L14 -48'), '#ff8fb0', 8); f(P('M-28 -20L-21 42C-12 47 12 47 21 42L28 -20Z'), a); for (const [x, y] of [[-12, 37], [0, 39], [12, 37], [-7, 29], [7, 29], [-14, 27], [15, 27]]) f(ell(x, y, 5), '#54342e', false); f(rr(-32, -27, 64, 9, 4), '#fff'); face(0, 4, .95); },
  kue: (a = '#ffc5d6') => { f(rr(-36, -2, 72, 42, 7), '#ffe9c9'); f(P('M-38 4C-38 -14 -30 -16 0 -16C30 -16 38 -14 38 4C38 16 28 16 27 6C26 18 14 20 13 7C11 14 2 14 0 7C-2 20 -14 18 -14 7C-16 14 -26 16 -27 6C-28 16 -38 16 -38 4Z'), a); f(rr(-3, -36, 6, 20, 2), '#9cd3ff'); f(P('M0 -50C7 -42 6 -37 0 -36C-6 -37 -7 -42 0 -50Z'), '#ffb638', false); face(0, 24, .85); },
  jahe: (a = '#c98a55') => { f(P('M-16 0C-34 -4 -44 0 -42 9C-40 16 -28 15 -17 14C-18 26 -28 34 -22 42C-14 48 -6 38 0 30C6 38 14 48 22 42C28 34 18 26 17 14C28 15 40 16 42 9C44 0 34 -4 16 0Z'), a); f(ell(0, -20, 23), a); face(0, -21, .9); f(ell(0, 6, 3), '#ff6e84', false); f(ell(0, 17, 3), '#7fc98a', false); l(P('M-37 4q3 4 0 8M37 4q-3 4 0 8M-24 35q5 0 8 5M24 35q-5 0 -8 5'), '#fff', 3); },
  tongkat: (a = '#ff5f6d') => { const p = P('M-10 44V-12C-10 -36 24 -36 24 -12'); c.lineCap = 'round'; if (LW) l(p, INK, 18); l(p, '#fff', 12.5); c.save(); c.setLineDash([9, 10]); c.lineCap = 'butt'; l(p, a, 12.5); c.restore(); },
  cemara: (a = '#6fb98a') => { f(rr(-6, 30, 12, 14, 2), '#a9744f'); f(P('M0 -40C10 -20 26 2 36 30C20 36 -20 36 -36 30C-26 2 -10 -20 0 -40Z'), a); l(P('M-20 4C-8 12 10 8 18 -4M-28 22C-10 30 16 26 29 14'), '#fff2b0', 3); for (const [x, y, k] of [[-8, -8, '#ff7b8f'], [12, 14, '#ffd45e'], [-16, 17, '#8fd0ff']]) f(ell(x, y, 4), k, false); c.save(); c.translate(0, -40); c.scale(.26, .26); f(starPath(), '#ffd45e', false); c.restore(); },
  salju: () => { f(ell(0, 20, 29, 25), '#fff'); f(ell(0, -14, 23, 21), '#fff'); f(P('M-22 -2C-10 6 10 6 22 -2L21 8C10 13 -10 13 -21 8Z'), '#ff7c8d'); f(rr(8, 4, 10, 22, 3), '#ff7c8d'); face(0, -17, .85); f(P('M-20 -28C-18 -46 18 -46 20 -28Z'), '#8fc6ff'); f(ell(0, -44, 6), '#fff'); },
  penguin: (a = '#5c6f9e') => { f(ell(-12, 40, 9, 5), '#ffa04a'); f(ell(12, 40, 9, 5), '#ffa04a'); f(ell(-33, 12, 7, 17, .35), a); f(ell(33, 12, 7, 17, -.35), a); f(ell(0, 0, 33, 40), a); f(P('M0 -14C-8 -28 -26 -22 -24 -4C-30 22 -18 35 0 35C18 35 30 22 24 -4C26 -22 8 -28 0 -14Z'), '#fff', false); for (const d of [-1, 1]) f(ell(d * 12, -8, 3.4, 4.2), '#3a2430', false); f(P('M-6 -3H6L0 4Z'), '#ffa04a', false); c.save(); c.globalAlpha *= .6; f(ell(-18, 1, 5, 3.4), '#ff8fa8', false); f(ell(18, 1, 5, 3.4), '#ff8fa8', false); c.restore(); },
  kristal: (a = '#bfe6ff') => { c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); l(P('M0 0V-40M0 -24L-9 -33M0 -24L9 -33'), a, 5); c.restore(); } },
  paw: (a = '#ff9fb4') => { f(P('M0 -2C16 -2 28 14 24 26C20 36 10 30 0 30C-10 30 -20 36 -24 26C-28 14 -16 -2 0 -2Z'), a); for (const [x, y, r] of [[-28, -4, -.4], [-11, -22, -.12], [11, -22, .12], [28, -4, .4]]) f(ell(x, y, 8, 11, r), a); },
  klepon: (a = '#8ccf7e') => { f(ell(0, 4, 36, 33), a); for (let i = 0; i < 26; i++) { const r = 12 + (i * 7.3) % 19, t = i * 2.4; c.save(); c.translate(Math.cos(t) * r, 2 + Math.sin(t) * r * .9); c.rotate(i); if (Math.abs(Math.sin(t) * r) > 8) f(rr(-4, -1.2, 8, 2.4, 1), '#fff', false); c.restore(); } face(0, 4, 1.05); },
  kueLapis: () => { const C = ['#ff9db5', '#fff5ea', '#9fdba0', '#fff5ea', '#ff9db5']; c.save(); c.clip(rr(-34, -30, 68, 64, 9)); C.forEach((k, i) => { c.fillStyle = k; c.fillRect(-34, -30 + i * 12.8, 68, 13); }); c.restore(); f(rr(-34, -30, 68, 64, 9), null); face(0, 2, 1); },
  onde: (a = '#e3a95c') => { f(ell(0, 2, 35), a); for (let i = 0; i < 34; i++) { const r = 14 + (i * 5.7) % 18, t = i * 2.4; if (Math.abs(Math.sin(t) * r) > 8) f(ell(Math.cos(t) * r, 2 + Math.sin(t) * r, 2.6, 1.5, i), '#fff3cf', false); } face(0, 3, 1.05); },
  kaset: (a = '#8fd3e8') => { f(rr(-44, -29, 88, 58, 7), a); f(rr(-35, -22, 70, 33, 5), '#fff7e6'); f(rr(-25, -10, 50, 15, 7), '#5a4454'); for (const d of [-1, 1]) { f(ell(d * 15, -2.5, 5.4), '#fff', false); f(ell(d * 15, -2.5, 2), '#5a4454', false); } l(P('M-28 -16H28'), '#ff8fa8', 3); f(P('M-22 29L-17 16H17L22 29Z'), '#fff9', true); },
  kursor: (a = '#fff') => f(P('M-18 -38L-18 24L-4 11L6 35L17 30L7 7L26 6Z'), a),
  lolipop: (a = '#ff9ec4') => { l(P('M0 10V48'), '#fff', 6); f(ell(0, -12, 30), a); const p = new Path2D(); for (let t = 0; t < 15; t += .2) p.lineTo(Math.cos(t) * t * 1.75, -12 + Math.sin(t) * t * 1.75); l(p, '#fff', 4.5); },
  surat: (a = '#fff6ea') => { f(rr(-42, -28, 84, 56, 6), a); l(P('M-40 -24L0 8L40 -24')); c.save(); c.translate(0, 4); c.scale(.3, .3); f(heartPath, '#ff6f91', false); c.restore(); },
  smiley: (a = '#ffe04f') => { f(ell(0, 0, 38), a); f(ell(-12, -9, 4, 7), '#3a2430', false); f(ell(12, -9, 4, 7), '#3a2430', false); l(P('M-20 7C-12 26 12 26 20 7'), '#3a2430', 4); },
  daun: (a = '#86c98a') => { f(P('M-34 34C-40 -6 -8 -38 38 -38C40 8 8 38 -34 34Z'), a); l(P('M-32 33L20 -20M-8 9L-8 -12M4 -4L24 -2'), '#5da36b', 3); },
  lilin: (a = '#9cd3ff') => { f(rr(-8, -12, 16, 58, 4), a); l(P('M-8 6L8 -4M-8 22L8 12M-8 38L8 28'), '#fff', 4); f(P('M0 -46C12 -30 10 -18 0 -16C-10 -18 -12 -30 0 -46Z'), '#ffb638', false); f(ell(0, -23, 3.4, 5), '#fff3b0', false); },
  kamera: (a = '#ffb7cd') => { f(rr(-16, -34, 32, 16, 5), a); f(rr(-42, -24, 84, 54, 11), a); f(ell(0, 3, 21), '#fff'); f(ell(0, 3, 14), '#7fc4e8'); shine(-5, -3, 4, 3); f(ell(30, -13, 4), '#fff3a0', false); },
  mahkota: (a = '#ffd45e') => { f(P('M-38 26L-42 -18L-20 0L0 -32L20 0L42 -18L38 26Z'), a); for (const [x, y] of [[-42, -20], [0, -34], [42, -20]]) f(ell(x, y, 5.5), '#ff8fb0'); f(ell(0, 13, 5), '#8fd0ff', false); f(ell(-19, 14, 3.6), '#ff8fb0', false); f(ell(19, 14, 3.6), '#ff8fb0', false); },
};
export const DOODLE_NAMES = Object.keys(DOODLES);

/** Gambar doodle `name` di (x,y) dengan lebar kira-kira `s`. */
export function doodle(ctx, name, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale((o.flip ? -1 : 1) * s / 100, s / 100);
  ctx.globalAlpha *= o.alpha ?? 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const prev = [c, INK, LW]; c = ctx; INK = o.ink || '#5a3444'; LW = o.line ?? 2.8;
  if (o.sticker) { // garis putih ala stiker potong
    const n = o._n || 256, t = document.createElement('canvas'); t.width = t.height = n; const g = t.getContext('2d'); g.translate(n / 2, n / 2); g.scale(n / 124, n / 124); g.lineCap = g.lineJoin = 'round';
    c = g; DOODLES[name](...(o.col || [])); g.setTransform(1, 0, 0, 1, 0, 0);
    const w = document.createElement('canvas'); w.width = w.height = n; const h = w.getContext('2d'); for (let a = 0; a < 20; a++) h.drawImage(t, Math.cos(a / 20 * TAU) * n * .032, Math.sin(a / 20 * TAU) * n * .032); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#fff'; h.fillRect(0, 0, n, n); h.globalCompositeOperation = 'source-over'; h.drawImage(t, 0, 0);
    ctx.shadowColor = 'rgba(70,30,50,.28)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3; ctx.drawImage(w, -62, -62, 124, 124);
  } else DOODLES[name](...(o.col || []));
  [c, INK, LW] = prev; ctx.restore();
}
