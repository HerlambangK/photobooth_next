// Mesin frame: tiap tema punya latar, bentuk jendela foto, hiasan, dan footer sendiri,
// lalu otomatis menyesuaikan ke semua layout.
import { doodle, P, ell, starPath } from './doodles.js';
const TAU = Math.PI * 2;

export const LAYOUTS = {
  strip4: { name: 'Strip 4', W: 600, H: 1800, cols: 1, rows: 4, top: 46, side: 44, gap: 24, foot: 176, u: 1 },
  strip3: { name: 'Strip 3', W: 600, H: 1500, cols: 1, rows: 3, top: 48, side: 44, gap: 26, foot: 190, u: 1.05 },
  grid4: { name: 'Grid 4', W: 1200, H: 1800, cols: 2, rows: 2, top: 66, side: 66, gap: 40, foot: 262, u: 1.5 },
  grid6: { name: 'Grid 6', W: 1200, H: 1800, cols: 2, rows: 3, top: 60, side: 62, gap: 36, foot: 216, u: 1.32 },
  solo: { name: 'Polaroid', W: 1200, H: 1500, cols: 1, rows: 1, top: 84, side: 84, gap: 0, foot: 306, u: 1.85 },
};
export const slots = id => LAYOUTS[id].cols * LAYOUTS[id].rows;
// Preload official IHC logo assets (URL-encoded for spaces)
const IHC_SRC = {
  logoWhite: 'logo_IHC/LOGO%20IHC%20-%20WHITE.png',
  logoPrime: 'logo_IHC/Asset%202@300x.png',
};
const IHC_IMG = {};
const ihcReady = Object.entries(IHC_SRC).map(([k, src]) => new Promise(res => {
  const im = new Image();
  im.onload = () => { IHC_IMG[k] = im; res(); };
  im.onerror = () => res();
  im.src = src;
}));
const drawContain = (g, im, x, y, w, h) => {
  if (!im || !im.naturalWidth) return;
  const s = Math.min(w / im.naturalWidth, h / im.naturalHeight);
  const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  g.x.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
};
// Custom Canvas 2D kawaii & medical vector illustration helpers
const kawaiiFace = (q, u, s, y = 0) => {
  q.fillStyle = '#3A2334';
  q.beginPath(); q.arc(-5 * u * s, y, 1.8 * u * s, 0, TAU); q.arc(5 * u * s, y, 1.8 * u * s, 0, TAU); q.fill();
  q.fillStyle = '#FF9EB5';
  q.beginPath(); q.ellipse(-8 * u * s, y + 3 * u * s, 2.6 * u * s, 1.5 * u * s, 0, 0, TAU); q.ellipse(8 * u * s, y + 3 * u * s, 2.6 * u * s, 1.5 * u * s, 0, 0, TAU); q.fill();
  q.strokeStyle = '#3A2334'; q.lineWidth = 1.4 * u * s; q.lineCap = 'round';
  q.beginPath(); q.arc(0, y + 1.5 * u * s, 3 * u * s, .15 * Math.PI, .85 * Math.PI); q.stroke();
};
const drawSyringe = (g, x, y, s = 1, rot = -.4) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.strokeStyle = '#FFFFFF'; q.lineWidth = 5 * u; q.lineJoin = 'round';
  q.beginPath(); q.roundRect(-10 * u, -24 * u, 20 * u, 42 * u, 6 * u); q.stroke();
  q.fillStyle = '#C9DDF5'; q.strokeStyle = '#4A6FA5'; q.lineWidth = 2 * u;
  q.beginPath(); q.roundRect(-10 * u, -24 * u, 20 * u, 42 * u, 6 * u); q.fill(); q.stroke();
  q.fillStyle = '#9AD7E8'; q.fillRect(-8 * u, -6 * u, 16 * u, 22 * u);
  q.fillStyle = '#F7DDA2'; q.beginPath(); q.roundRect(-13 * u, -30 * u, 26 * u, 7 * u, 3 * u); q.fill(); q.stroke();
  q.beginPath(); q.moveTo(0, 18 * u); q.lineTo(0, 32 * u); q.stroke();
  kawaiiFace(q, g.u, s * .85, -2 * u / g.u / s);
  q.restore();
};
const drawBandAid = (g, x, y, s = 1, rot = .25, col = '#F9C6D0') => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.fillStyle = col; q.strokeStyle = '#FFFFFF'; q.lineWidth = 4 * u;
  q.beginPath(); q.roundRect(-24 * u, -11 * u, 48 * u, 22 * u, 11 * u); q.stroke();
  q.strokeStyle = '#B86B7B'; q.lineWidth = 2 * u; q.fill(); q.stroke();
  q.fillStyle = '#FFF5F7'; q.beginPath(); q.roundRect(-11 * u, -8 * u, 22 * u, 16 * u, 4 * u); q.fill();
  kawaiiFace(q, g.u, s * .7, 0);
  q.restore();
};
const drawPill = (g, x, y, s = 1, rot = .5, c1 = '#F4A6AE', c2 = '#FFFDF8') => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.strokeStyle = '#FFFFFF'; q.lineWidth = 4 * u;
  q.beginPath(); q.roundRect(-16 * u, -8 * u, 32 * u, 16 * u, 8 * u); q.stroke();
  q.fillStyle = c1; q.beginPath(); q.roundRect(-16 * u, -8 * u, 16 * u, 16 * u, [8 * u, 0, 0, 8 * u]); q.fill();
  q.fillStyle = c2; q.beginPath(); q.roundRect(0, -8 * u, 16 * u, 16 * u, [0, 8 * u, 8 * u, 0]); q.fill();
  q.strokeStyle = '#5A4A60'; q.lineWidth = 1.8 * u;
  q.beginPath(); q.roundRect(-16 * u, -8 * u, 32 * u, 16 * u, 8 * u); q.stroke();
  q.restore();
};
const drawIVBag = (g, x, y, s = 1, rot = .08) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.fillStyle = '#E8F5FC'; q.strokeStyle = '#579DBD'; q.lineWidth = 2.2 * u;
  q.beginPath(); q.roundRect(-15 * u, -22 * u, 30 * u, 40 * u, 8 * u); q.fill(); q.stroke();
  q.fillStyle = '#A8E0EA'; q.beginPath(); q.roundRect(-12 * u, -4 * u, 24 * u, 19 * u, 5 * u); q.fill();
  q.beginPath(); q.moveTo(0, 18 * u); q.quadraticCurveTo(8 * u, 32 * u, -2 * u, 44 * u); q.stroke();
  kawaiiFace(q, g.u, s * .75, -2 * u / g.u / s);
  q.restore();
};
const drawHospital = (g, x, y, s = 1) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y);
  q.fillStyle = '#FFFFFF'; q.strokeStyle = '#579DBD'; q.lineWidth = 2.5 * u;
  q.beginPath(); q.roundRect(-52 * u, -28 * u, 104 * u, 56 * u, 10 * u); q.fill(); q.stroke();
  q.fillStyle = '#7DBCB0'; q.beginPath(); q.roundRect(-56 * u, -34 * u, 112 * u, 12 * u, 6 * u); q.fill(); q.stroke();
  q.fillStyle = '#F21D24'; q.fillRect(-4 * u, -28 * u, 8 * u, 18 * u); q.fillRect(-9 * u, -23 * u, 18 * u, 8 * u);
  q.fillStyle = '#CBEAF7';
  for (const wx of [-36, -18, 18, 36]) { q.beginPath(); q.roundRect(wx * u - 5 * u, -6 * u, 10 * u, 12 * u, 3 * u); q.fill(); }
  q.fillStyle = '#579DBD'; q.beginPath(); q.roundRect(-10 * u, 6 * u, 20 * u, 22 * u, [6 * u, 6 * u, 0, 0]); q.fill();
  q.restore();
};
const drawAmbulance = (g, x, y, s = 1) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y);
  q.fillStyle = '#FFFFFF'; q.strokeStyle = '#172F50'; q.lineWidth = 2.2 * u;
  q.beginPath(); q.roundRect(-30 * u, -16 * u, 52 * u, 28 * u, 8 * u); q.fill(); q.stroke();
  q.fillStyle = '#579DBD'; q.fillRect(-30 * u, 0, 52 * u, 5 * u);
  q.fillStyle = '#F21D24'; q.beginPath(); q.roundRect(-6 * u, -22 * u, 10 * u, 6 * u, 3 * u); q.fill();
  q.fillRect(-16 * u, -11 * u, 4 * u, 10 * u); q.fillRect(-19 * u, -8 * u, 10 * u, 4 * u);
  q.fillStyle = '#172F50'; q.beginPath(); q.arc(-16 * u, 14 * u, 6 * u, 0, TAU); q.arc(10 * u, 14 * u, 6 * u, 0, TAU); q.fill();
  q.restore();
};
const drawDoctor = (g, x, y, s = 1, rot = 0) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.fillStyle = '#7DBCB0'; q.strokeStyle = '#172F50'; q.lineWidth = 2 * u;
  q.beginPath(); q.roundRect(-15 * u, 4 * u, 30 * u, 26 * u, 10 * u); q.fill(); q.stroke();
  q.fillStyle = '#FFE3D3'; q.beginPath(); q.arc(0, -8 * u, 15 * u, 0, TAU); q.fill(); q.stroke();
  q.fillStyle = '#172F50'; q.beginPath(); q.arc(0, -12 * u, 15 * u, Math.PI, TAU); q.fill();
  kawaiiFace(q, g.u, s * .75, -6 * u / g.u / s);
  q.restore();
};
const drawHeartie = (g, x, y, s = 1, rot = 0) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.fillStyle = '#F48A94'; q.strokeStyle = '#8E2A3B'; q.lineWidth = 2.4 * u;
  q.beginPath(); q.moveTo(0, 18 * u); q.bezierCurveTo(-28 * u, 2 * u, -24 * u, -20 * u, -10 * u, -20 * u);
  q.bezierCurveTo(-2 * u, -20 * u, 0, -12 * u, 0, -10 * u); q.bezierCurveTo(0, -12 * u, 2 * u, -20 * u, 10 * u, -20 * u);
  q.bezierCurveTo(24 * u, -20 * u, 28 * u, 2 * u, 0, 18 * u); q.fill(); q.stroke();
  // Surgical cap
  q.fillStyle = '#A8D8CF'; q.beginPath(); q.ellipse(0, -20 * u, 14 * u, 7 * u, 0, Math.PI, TAU); q.fill(); q.stroke();
  kawaiiFace(q, g.u, s * .8, -2 * u / g.u / s);
  q.restore();
};
const drawLungs = (g, x, y, s = 1, rot = 0) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.fillStyle = '#F8B4BC'; q.strokeStyle = '#9E4757'; q.lineWidth = 2.2 * u;
  for (const d of [-1, 1]) {
    q.beginPath(); q.ellipse(d * 11 * u, 2 * u, 9 * u, 16 * u, d * .15, 0, TAU); q.fill(); q.stroke();
  }
  kawaiiFace(q, g.u, s * .65, 2 * u / g.u / s);
  q.restore();
};
const drawBrain = (g, x, y, s = 1, rot = 0) => {
  const q = g.x, u = g.u * s;
  q.save(); q.translate(x, y); q.rotate(rot);
  q.fillStyle = '#FAD2DC'; q.strokeStyle = '#7A4960'; q.lineWidth = 2.2 * u;
  q.beginPath(); q.ellipse(0, 0, 20 * u, 15 * u, 0, 0, TAU); q.fill(); q.stroke();
  q.strokeStyle = '#172F50'; q.lineWidth = 1.8 * u;
  q.beginPath(); q.arc(-5 * u, -2 * u, 4.5 * u, 0, TAU); q.arc(5 * u, -2 * u, 4.5 * u, 0, TAU); q.stroke();
  q.restore();
};
const bubble = (g, x, y, txt, bg = '#fff', fg = '#172F50', rot = 0) => {
  const q = g.x;
  q.save();
  q.translate(x, y);
  if (rot) q.rotate(rot);
  q.font = `700 ${13 * g.u}px "Nunito", sans-serif`;
  const tw = q.measureText(txt).width + 20 * g.u, th = 26 * g.u;
  q.fillStyle = bg;
  q.strokeStyle = fg;
  q.lineWidth = 2 * g.u;
  q.beginPath();
  q.roundRect(-tw / 2, -th / 2, tw, th, 13 * g.u);
  q.fill();
  q.stroke();
  q.fillStyle = fg;
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.fillText(txt, 0, 1 * g.u);
  q.restore();
};

export const CATS = { ihc: 'IHC', tren: 'Tren 2026', klasik: 'Klasik', manis: 'Manis', hewan: 'Hewan', jajan: 'Jajanan', mimpi: 'Dunia Mimpi', retro: 'Retro & Y2K', musim: 'Musiman', polos: 'Polos' };

// ---------- alat gambar ----------
const FONT = { gemuk: '"Bagel Fat One"', tangan: 'Gaegu', skrip: '"Pinyon Script"', koran: '"Playfair Display"', piksel: '"Pixelify Sans"', mono: '"Space Mono"', bulat: 'Nunito' };
const WEIGHT = { gemuk: 400, tangan: 700, skrip: 400, koran: 900, piksel: 700, mono: 700, bulat: 900 };
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const round = r => (c, g) => { const p = new Path2D(); p.roundRect(c.x, c.y, c.w, c.h, r * g.u); return p; };
/** Tepi bergelombang: dir 1 menonjol keluar (renda/awan), -1 masuk (prangko). */
function scallop(x, y, w, h, r, dir = 1) {
  const p = new Path2D(), nx = Math.max(2, Math.round(w / (2 * r))), ny = Math.max(2, Math.round(h / (2 * r))), rx = w / nx / 2, ry = h / ny / 2, cw = dir < 0;
  p.moveTo(x, y);
  for (let i = 0; i < nx; i++) p.ellipse(x + rx * (2 * i + 1), y, rx, rx, 0, Math.PI, 0, cw);
  for (let i = 0; i < ny; i++) p.ellipse(x + w, y + ry * (2 * i + 1), ry, ry, 0, -Math.PI / 2, Math.PI / 2, cw);
  for (let i = nx - 1; i >= 0; i--) p.ellipse(x + rx * (2 * i + 1), y + h, rx, rx, 0, 0, Math.PI, cw);
  for (let i = ny - 1; i >= 0; i--) p.ellipse(x, y + ry * (2 * i + 1), ry, ry, 0, Math.PI / 2, Math.PI * 1.5, cw);
  p.closePath(); return p;
}
const grow = (c, n) => ({ x: c.x - n, y: c.y - n, w: c.w + 2 * n, h: c.h + 2 * n });
const cloudWin = (c, g) => { const r = 27 * g.u, k = r * .62; return scallop(c.x + k, c.y + k, c.w - 2 * k, c.h - 2 * k, r); };
const archWin = (c, g) => { const r = Math.min(c.w / 2, c.h * .42), p = new Path2D(); p.moveTo(c.x, c.y + c.h - 14 * g.u); p.lineTo(c.x, c.y + r); p.ellipse(c.x + c.w / 2, c.y + r, c.w / 2, r, 0, Math.PI, TAU); p.lineTo(c.x + c.w, c.y + c.h - 14 * g.u); p.quadraticCurveTo(c.x + c.w, c.y + c.h, c.x + c.w - 14 * g.u, c.y + c.h); p.lineTo(c.x + 14 * g.u, c.y + c.h); p.quadraticCurveTo(c.x, c.y + c.h, c.x, c.y + c.h - 14 * g.u); p.closePath(); return p; };
const toastWin = (c, g) => { const { x, y, w, h } = c, e = Math.min(w * .05, 34 * g.u), t = h * .3, r = 26 * g.u, p = new Path2D(); p.moveTo(x + e + r, y + h); p.quadraticCurveTo(x + e, y + h, x + e, y + h - r); p.lineTo(x + e, y + t); p.bezierCurveTo(x - e * .9, y + t * .75, x - e * .2, y, x + w * .16, y); p.lineTo(x + w * .84, y); p.bezierCurveTo(x + w + e * .2, y, x + w + e * .9, y + t * .75, x + w - e, y + t); p.lineTo(x + w - e, y + h - r); p.quadraticCurveTo(x + w - e, y + h, x + w - e - r, y + h); p.closePath(); return p; };
const tvWin = (c) => { const { x, y, w, h } = c, b = .045, p = new Path2D(); p.moveTo(x + w * .07, y + h * .03); p.quadraticCurveTo(x + w / 2, y - h * .02, x + w * .93, y + h * .03); p.quadraticCurveTo(x + w, y + h * b, x + w * .985, y + h * .14); p.quadraticCurveTo(x + w * 1.01, y + h / 2, x + w * .985, y + h * .86); p.quadraticCurveTo(x + w, y + h * (1 - b), x + w * .93, y + h * .97); p.quadraticCurveTo(x + w / 2, y + h * 1.02, x + w * .07, y + h * .97); p.quadraticCurveTo(x, y + h * (1 - b), x + w * .015, y + h * .86); p.quadraticCurveTo(x - w * .01, y + h / 2, x + w * .015, y + h * .14); p.quadraticCurveTo(x, y + h * b, x + w * .07, y + h * .03); p.closePath(); return p; };

const fill = (g, col) => { g.x.fillStyle = col; g.x.fillRect(0, 0, g.W, g.H); };
const grad = (g, ...cs) => { const q = g.x.createLinearGradient(0, 0, 0, g.H); cs.forEach((k, i) => q.addColorStop(i / (cs.length - 1), k)); fill(g, q); };
const stripes = (g, a, b, w = 24) => { fill(g, a); g.x.fillStyle = b; const n = Math.round(g.W / (w * g.u) / 2) * 2 + 1, s = g.W / n; for (let i = 1; i < n; i += 2) g.x.fillRect(i * s, 0, s, g.H); };
const gingham = (g, base, col, w = 30) => { fill(g, base); const n = Math.round(g.W / (w * g.u) / 2) * 2, s = g.W / n, x = g.x; x.save(); x.globalAlpha = .45; x.fillStyle = col; for (let i = 0; i < n; i += 2) x.fillRect(i * s, 0, s, g.H); for (let y = 0; y < g.H; y += 2 * s) x.fillRect(0, y, g.W, s); x.restore(); };
const checker = (g, a, b, w = 50) => { fill(g, a); const n = Math.round(g.W / (w * g.u) / 2) * 2, s = g.W / n; g.x.fillStyle = b; for (let y = 0, r = 0; y < g.H; y += s, r++) for (let i = r % 2; i < n; i += 2) g.x.fillRect(i * s, y, s + .5, s + .5); };
const dots = (g, col, w = 34, r = 4, a = 1) => { const x = g.x, s = w * g.u; x.save(); x.globalAlpha = a; x.fillStyle = col; for (let y = s / 2, k = 0; y < g.H + s; y += s * .86, k++) for (let i = (k % 2 ? s : s / 2); i < g.W + s; i += s) { x.beginPath(); x.arc(i, y, r * g.u, 0, TAU); x.fill(); } x.restore(); };
const paperGrid = (g, col, w = 24, lw = 1.4) => { const x = g.x, s = w * g.u; x.strokeStyle = col; x.lineWidth = lw * g.u; x.beginPath(); for (let i = s / 2; i < g.W; i += s) { x.moveTo(i, 0); x.lineTo(i, g.H); } for (let y = s / 2; y < g.H; y += s) { x.moveTo(0, y); x.lineTo(g.W, y); } x.stroke(); };
const motif = (g, name, s, step, o = {}) => { const w = step * g.u; for (let y = w * .4, k = 0; y < g.H + w; y += w * .82, k++) for (let i = k % 2 ? w : w / 2; i < g.W + w; i += w) g.d(name, i, y, s, { rot: (g.r() - .5) * .7, ...o }); };
const stroke = (g, p, col, w) => { g.x.strokeStyle = col; g.x.lineWidth = w * g.u; g.x.stroke(p); };
const paint = (g, p, col) => { g.x.fillStyle = col; g.x.fill(p); };
const shadow = (g, fn, col = 'rgba(70,30,50,.22)', b = 12, dy = 5) => { g.x.save(); g.x.shadowColor = col; g.x.shadowBlur = b * g.k * g.u; g.x.shadowOffsetY = dy * g.k * g.u; fn(); g.x.restore(); };
const border = (col, w = 5) => (c, g, p) => stroke(g, p, col, w);
/** Teks muat-otomatis. */
function text(g, s, x, y, size, font, col, o = {}) {
  const q = g.x; q.save(); q.textAlign = o.align || 'center'; q.textBaseline = 'middle'; let z = size * g.u; const set = () => { q.font = `${o.weight || WEIGHT[font]} ${z}px ${FONT[font]}, sans-serif`; };
  set(); const max = o.max || g.W * .8, w = q.measureText(s).width; if (w > max) { z *= max / w; set(); }
  q.translate(x, y); q.rotate(o.rot || 0); q.lineJoin = 'round';
  if (o.line) { q.strokeStyle = o.line; q.lineWidth = (o.lw || 9) * g.u; q.strokeText(s, 0, 0); }
  if (o.drop) { q.fillStyle = o.drop; q.fillText(s, 3 * g.u, 4 * g.u); } q.fillStyle = col; q.fillText(s, 0, 0); q.restore();
}
/** Footer standar: judul besar + tanggal kecil. */
const foot = (font, size, col, o = {}) => g => { const f = g.f; text(g, g.title, f.x, f.y + f.h * (o.y || .44), size, font, col, { ...o, max: g.W * (o.max || .58) }); if (g.date) text(g, g.date, f.x, f.y + f.h * (o.dy || .77), o.ds || 19, o.df || 'bulat', o.dc || col, { max: g.W * .6 }); };
const footDuo = (g, a, b, s = 74, o = {}, q = {}) => { s *= 1.16; const f = g.f, m = Math.max(g.W * .125, s * .52 * g.u + 8); g.d(a, m, f.y + f.h * .5, s, { rot: -.12, ...o }); g.d(b, g.W - m, f.y + f.h * .5, s, { rot: .12, ...o, ...q }); };
/** Hiasan di pojok bawah bergantian kanan-kiri supaya wajah tidak tertutup. */
const perch = (c, g, i, name, s, o = {}) => { s *= 1.36; const right = g.L.cols > 1 ? i % 2 === 1 : i % 2 === 0, k = s * g.u; g.d(name, right ? c.x + c.w - k * .3 : c.x + k * .3, c.y + c.h - k * .28, s, { rot: right ? .1 : -.1, flip: !right, ...o }); };
const corner = (c, g, i, name, s, o = {}) => { s *= 1.22; const left = i % 2 === 0, k = s * g.u; g.d(name, left ? c.x + k * .16 : c.x + c.w - k * .16, c.y + k * .16, s, { rot: left ? -.3 : .3, ...o }); };
const ink = k => ({ ink: k });
const tape = (g, x, y, w, rot, col) => { const q = g.x; q.save(); q.translate(x, y); q.rotate(rot); q.globalAlpha = .82; q.fillStyle = col; const W = w * g.u, H = 26 * g.u; q.beginPath(); q.moveTo(-W / 2, -H / 2); q.lineTo(W / 2, -H / 2); for (let i = 1; i <= 6; i++) q.lineTo(W / 2 - (i % 2) * 5 * g.u, -H / 2 + H * i / 6); q.lineTo(-W / 2, H / 2); for (let i = 5; i >= 0; i--) q.lineTo(-W / 2 + (i % 2) * 5 * g.u, -H / 2 + H * i / 6); q.fill(); q.fillStyle = '#fff6'; for (let i = -W / 2 + 10 * g.u; i < W / 2 - 8 * g.u; i += 16 * g.u) q.fillRect(i, -H / 2, 5 * g.u, H); q.restore(); };
const drip = (g, col, depth = 40, y0 = 0) => { const q = g.x, n = Math.round(g.W / (46 * g.u)), s = g.W / n, p = new Path2D(); p.moveTo(0, y0 ? y0 : -5); p.lineTo(0, y0 + 12 * g.u); for (let i = 0; i < n; i++) { const h = (i % 2 ? .45 + g.r() * .55 : .12) * depth * g.u + 12 * g.u; p.bezierCurveTo(i * s + s * .1, y0 + h + 12 * g.u, i * s + s * .9, y0 + h + 12 * g.u, (i + 1) * s, y0 + 12 * g.u); } p.lineTo(g.W, y0 ? y0 : -5); p.closePath(); paint(g, p, col); };
/** Telinga di atas jendela foto. */
const ears = (kind, a, b) => (c, g) => { const q = g.x, u = g.u * Math.min(1.3, c.w / g.u / 400); for (const d of [-1, 1]) { q.save(); q.translate(c.x + c.w / 2 + d * c.w * (kind === 'kelinci' ? .24 : .34), c.y + 4 * u); q.scale(d * u, u); let o, n; if (kind === 'kucing') { o = P('M-52 12C-40 -14 10 -54 32 -50C50 -44 56 0 54 20Z'); n = P('M-20 10C-10 -8 14 -30 26 -30C36 -24 40 0 38 14Z'); } else if (kind === 'beruang') { o = ell(0, -6, 44, 42); n = ell(0, -4, 25, 24); } else if (kind === 'kodok') { o = ell(0, -4, 42, 40); n = ell(0, -6, 27, 27); } else { o = ell(4, -22, 27, 50, .16); n = ell(5, -20, 13, 36, .16); } paint(g, o, a); q.fillStyle = b; q.fill(n); if (kind === 'kodok') { paint(g, ell(-3, -5, 17, 18), '#37424a'); paint(g, ell(-9, -12, 6, 6), '#fff'); } q.restore(); } };
const photoBack = (col, n = 12) => (c, g, p) => { paint(g, p, col); stroke(g, p, col, n * 2); };

// ---------- alat untuk koleksi tren & klasik ----------
const emas = (g, c) => { const l = g.x.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h); ['#a8731f', '#f7dc8c', '#fff6cf', '#d7a23b', '#f9e3a0', '#9a6516'].forEach((k, i) => l.addColorStop(i / 5, k)); return l; };
const jeli = (g, p, col, a, w) => { g.x.save(); g.x.globalAlpha = a; paint(g, p, col); g.x.globalAlpha = a * 1.6; stroke(g, p, '#fff', w); g.x.restore(); };
/** Jendela dengan sudut terpotong ala art deco. */
const siku = k => (c, g) => { const r = k * g.u, p = new Path2D(); p.moveTo(c.x + r, c.y); p.lineTo(c.x + c.w - r, c.y); p.lineTo(c.x + c.w - r, c.y + r * .5); p.lineTo(c.x + c.w, c.y + r * .5); p.lineTo(c.x + c.w, c.y + c.h - r * .5); p.lineTo(c.x + c.w - r, c.y + c.h - r * .5); p.lineTo(c.x + c.w - r, c.y + c.h); p.lineTo(c.x + r, c.y + c.h); p.lineTo(c.x + r, c.y + c.h - r * .5); p.lineTo(c.x, c.y + c.h - r * .5); p.lineTo(c.x, c.y + r * .5); p.lineTo(c.x + r, c.y + r * .5); p.closePath(); return p; };
/** Titik berjarak rata di keliling kotak. */
const keliling = (c, jarak) => { const nx = Math.round(c.w / jarak), ny = Math.round(c.h / jarak), o = []; for (let i = 0; i < nx; i++) o.push([c.x + i * c.w / nx, c.y], [c.x + c.w - i * c.w / nx, c.y + c.h]); for (let i = 0; i < ny; i++) o.push([c.x + c.w, c.y + i * c.h / ny], [c.x, c.y + c.h - i * c.h / ny]); return o; };
const lampu = (c, g, off, col, tepi) => { for (const [x, y] of keliling(grow(c, off * g.u), 30 * g.u)) { g.x.save(); g.x.shadowColor = '#fff2a8'; g.x.shadowBlur = 8 * g.k * g.u; paint(g, ell(x, y, 5.5 * g.u), col); g.x.restore(); stroke(g, ell(x, y, 5.5 * g.u), tepi, 1.4); } };
const renda = (g, m, r, col, lubang, ganda) => { const p = scallop(m.x, m.y, m.w, m.h, r * g.u); shadow(g, () => paint(g, p, col), 'rgba(60,30,20,.3)', 8, 4); const nx = Math.max(2, Math.round(m.w / (2 * r * g.u))), ny = Math.max(2, Math.round(m.h / (2 * r * g.u))); const t = []; for (let i = 0; i < nx; i++) for (const y of [m.y, m.y + m.h]) t.push([m.x + (i + .5) * m.w / nx, y + (y === m.y ? -3 : 3) * g.u]); for (let i = 0; i < ny; i++) for (const x of [m.x, m.x + m.w]) t.push([x + (x === m.x ? -3 : 3) * g.u, m.y + (i + .5) * m.h / ny]); for (const [x, y] of t) { paint(g, ell(x, y, r * .3 * g.u), lubang); if (ganda) for (const d of [-1, 1]) paint(g, ell(x + (y < m.y || y > m.y + m.h ? d * r * .62 * g.u : 0), y + (y < m.y || y > m.y + m.h ? (y < m.y ? 7 : -7) * g.u : d * r * .62 * g.u), r * .14 * g.u), lubang); } };
const segel = (g, x, y, r, col) => { const p = new Path2D(), k = r * g.u; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = k * (1 + .07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 3)); p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); shadow(g, () => paint(g, p, col), 'rgba(60,20,10,.45)', 7, 4); stroke(g, ell(x, y, k * .72), '#ffffff55', 2.4); g.d('hati', x, y + 1 * g.u, r * .95, { col: ['#ffffff66'], line: 0 }); };
const sobek = (g, x, y, w, h) => { const p = new Path2D(), n = 26; p.moveTo(x, y); for (let i = 1; i <= n; i++) p.lineTo(x + w * i / n, y + (g.r() - .5) * 11 * g.u); for (let i = 1; i <= 12; i++) p.lineTo(x + w + (g.r() - .5) * 9 * g.u, y + h * i / 12); for (let i = n - 1; i >= 0; i--) p.lineTo(x + w * i / n, y + h + (g.r() - .5) * 11 * g.u); for (let i = 11; i > 0; i--) p.lineTo(x + (g.r() - .5) * 9 * g.u, y + h * i / 12); p.closePath(); return p; };
const jahit = (g, p) => { g.x.save(); g.x.setLineDash([11 * g.u, 7 * g.u]); g.x.lineCap = 'round'; stroke(g, p, '#f0a94b', 2.8); g.x.restore(); };
const lili = (g, x, y, s, rot, [a, b]) => { const q = g.x, k = s * g.u / 100; q.save(); q.translate(x, y); q.rotate(rot); q.scale(k, k); for (let i = 0; i < 6; i++) { q.save(); q.rotate(i * TAU / 6 + (i % 2) * .08); const p = P('M0 0C22 -14 26 -44 4 -68C-2 -74 -8 -70 -10 -62C-22 -40 -16 -12 0 0Z'), l = q.createLinearGradient(0, 0, 0, -70); l.addColorStop(0, b); l.addColorStop(.45, a); l.addColorStop(1, b); q.fillStyle = l; q.fill(p); q.strokeStyle = '#00000038'; q.lineWidth = 1.6; q.stroke(p); q.stroke(P('M0 -4Q4 -34 -3 -60')); for (let j = 0; j < 4; j++) { q.fillStyle = '#7a1f2c90'; q.beginPath(); q.arc((j % 2 ? 4 : -4), -14 - j * 6, 1.4, 0, TAU); q.fill(); } q.restore(); } for (let i = 0; i < 5; i++) { const t = i * TAU / 5 + .3; q.strokeStyle = '#b9c48a'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(t) * 26, Math.sin(t) * 26); q.stroke(); q.fillStyle = '#b5622a'; q.beginPath(); q.ellipse(Math.cos(t) * 28, Math.sin(t) * 28, 5.5, 2.8, t + 1.5, 0, TAU); q.fill(); } q.restore(); };
/** Awan berlapis ala batik Mega Mendung. */
const mega = (g, x, y, s, C) => { const q = g.x, p = P('M-50 14C-60 14 -60 -2 -48 -2C-52 -16 -34 -22 -28 -12C-26 -32 2 -36 8 -18C14 -30 36 -24 32 -8C46 -14 58 4 44 12C36 18 24 12 26 4C18 16 2 14 2 4C-6 18 -26 16 -24 4C-30 12 -40 16 -50 14Z'); q.save(); q.translate(x, y); q.scale(s / 100, s / 100); q.lineJoin = 'round'; C.forEach((k, i) => { q.lineWidth = (C.length - 1 - i) * 4.6; q.strokeStyle = q.fillStyle = k; if (q.lineWidth > .1 && i < C.length - 1) q.stroke(p); q.fill(p); }); q.restore(); };
const tangga = (g, x, y, h) => { for (const [c, w] of [['#8a5a2c', 11], ['#f0b95e', 6]]) { const p = new Path2D(); for (const d of [-1, 1]) { p.moveTo(x + d * 17 * g.u, y - h / 2); p.lineTo(x + d * 17 * g.u, y + h / 2); } const n = Math.round(h / (27 * g.u)); for (let i = 1; i < n; i++) { p.moveTo(x - 17 * g.u, y - h / 2 + i * h / n); p.lineTo(x + 17 * g.u, y - h / 2 + i * h / n); } g.x.lineCap = 'round'; stroke(g, p, c, w); } };
const ularK = (g, x, y, h, col, d) => { const p = new Path2D(), n = 40; for (let i = 0; i <= n; i++) { const t = i / n; p.lineTo(x + Math.sin(t * TAU * 1.5) * 15 * g.u, y - h / 2 + t * h); } g.x.lineCap = g.x.lineJoin = 'round'; stroke(g, p, '#4a3550', 25); stroke(g, p, col, 19); g.x.save(); g.x.setLineDash([3 * g.u, 20 * g.u]); stroke(g, p, '#ffffffa0', 9); g.x.restore(); const X = x, Y = y - h / 2 - 4 * g.u; paint(g, ell(X, Y, 23 * g.u, 20 * g.u), '#4a3550'); paint(g, ell(X, Y, 20 * g.u, 17 * g.u), col); for (const s of [-1, 1]) { paint(g, ell(X + s * 8 * g.u, Y - 2 * g.u, 4 * g.u, 5 * g.u), '#3a2430'); paint(g, ell(X + s * 8 * g.u - 1.3 * g.u, Y - 4 * g.u, 1.5 * g.u), '#fff'); paint(g, ell(X + s * 14 * g.u, Y + 6 * g.u, 4 * g.u, 2.6 * g.u), '#ff6f8f90'); } };

// ---------- koleksi tema ----------
const T = (id, name, cat, title, o) => ({ id, name, cat, title, win: round(16), ...o });
export const THEMES = [
  // ===== IHC & MEDIS (4 Immersive Illustrated Frames) =====
  T('ihc', 'IHC Luxury Signature', 'ihc', 'Timeless Moments', {
    pad: { top: 92, side: 18, gap: 16 },
    bg: g => {
      grad(g, '#10243D', '#172F50', '#0B1829');
      const q = g.x;
      q.save();
      // Art-deco diamond lattice background pattern
      q.strokeStyle = '#C6A568';
      q.globalAlpha = .08;
      q.lineWidth = 1.2 * g.u;
      const step = 44 * g.u;
      for (let y = 0; y < g.H + step; y += step) {
        for (let x = 0; x < g.W + step; x += step) {
          q.beginPath();
          q.moveTo(x, y - step * .5);
          q.lineTo(x + step * .5, y);
          q.lineTo(x, y + step * .5);
          q.lineTo(x - step * .5, y);
          q.closePath();
          q.stroke();
        }
      }
      // Double gold foil border & corner filigree
      q.globalAlpha = .65;
      q.lineWidth = 1.8 * g.u;
      const m = 16 * g.u;
      q.strokeRect(m, m, g.W - m * 2, g.H - m * 2);
      q.globalAlpha = .3;
      q.strokeRect(m + 6 * g.u, m + 6 * g.u, g.W - (m + 6 * g.u) * 2, g.H - (m + 6 * g.u) * 2);
      q.restore();
      drawContain(g, IHC_IMG.logoWhite, g.W * .26, 20 * g.u, g.W * .48, 56 * g.u, false);
    },
    win: round(12),
    back: (c, g, p) => {
      const m = grow(c, 6 * g.u), o = new Path2D();
      o.roundRect(m.x, m.y, m.w, m.h, 14 * g.u);
      stroke(g, o, emas(g, m), 3);
      paint(g, p, '#0E1C32');
    },
    frame: (c, g, p) => stroke(g, p, '#C6A568', 2),
    over: (c, g, i) => {
      const q = g.x;
      q.save();
      if (i === 0) {
        // Art-deco crown & golden botanical leaves entering top corners
        q.strokeStyle = '#F9E18A';
        q.lineWidth = 2.4 * g.u;
        q.beginPath();
        q.moveTo(c.x + c.w * .28, c.y + 4 * g.u);
        q.quadraticCurveTo(c.x + c.w * .5, c.y - 24 * g.u, c.x + c.w * .72, c.y + 4 * g.u);
        q.stroke();
        g.d('daun', c.x + 14 * g.u, c.y + 18 * g.u, 42, { col: ['#C6A568'], ink: '#F9E18A', line: 1.5, rot: -.5 });
        g.d('daun', c.x + c.w - 14 * g.u, c.y + 18 * g.u, 42, { col: ['#C6A568'], ink: '#F9E18A', line: 1.5, rot: .5 });
      } else if (i === 1) {
        // Satin gold ribbon wrapping across the right edge into the photo
        q.strokeStyle = emas(g, c);
        q.lineWidth = 6 * g.u;
        q.lineCap = 'round';
        q.beginPath();
        q.moveTo(c.x + c.w + 8 * g.u, c.y + c.h * .15);
        q.bezierCurveTo(c.x + c.w - 28 * g.u, c.y + c.h * .35, c.x + c.w - 18 * g.u, c.y + c.h * .68, c.x + c.w + 8 * g.u, c.y + c.h * .85);
        q.stroke();
        g.d('kilau', c.x + 18 * g.u, c.y + 18 * g.u, 22, { col: ['#F9E18A'], line: 0 });
      } else if (i === 2) {
        // Ivory & gold botanical flower + pearl cluster on bottom-left corner
        g.d('bunga', c.x + 20 * g.u, c.y + c.h - 16 * g.u, 52, { col: ['#F8F4E9', '#C6A568'], ink: '#C6A568', line: 1.5 });
        for (const [px, py, pr] of [[44, -8, 5], [56, -14, 4], [10, -40, 4.5]]) {
          paint(g, ell(c.x + px * g.u, c.y + c.h + py * g.u, pr * g.u), '#F8F4E9');
        }
      } else if (i === 3) {
        // Luxury heart jewelry ornament connecting photo 4 to footer
        g.d('hati', c.x + c.w - 22 * g.u, c.y + c.h - 14 * g.u, 46, { col: ['#C6A568'], ink: '#F9E18A', line: 2, rot: .15 });
        g.d('kilau', c.x + 22 * g.u, c.y + c.h - 16 * g.u, 26, { col: ['#F9E18A'], line: 0 });
      }
      q.restore();
    },
    foot: g => {
      const f = g.f, q = g.x;
      // Warm Ivory badge for official IHC PRIME logo + emphasized tagline
      q.save();
      q.fillStyle = '#FAF8F3';
      q.strokeStyle = '#C6A568';
      q.lineWidth = 2 * g.u;
      q.beginPath();
      q.roundRect(g.W * .22, f.y + f.h * .04, g.W * .56, f.h * .42, 14 * g.u);
      q.fill();
      q.stroke();
      q.restore();
      drawContain(g, IHC_IMG.logoPrime, g.W * .26, f.y + f.h * .07, g.W * .48, f.h * .36);
      text(g, 'Indonesia Heart Center', f.x, f.y + f.h * .64, 28, 'koran', '#F8F4E9', { weight: 700, max: g.W * .82 });
      text(g, 'Infinite Healing-Honoring Life', f.x, f.y + f.h * .86, 17, 'koran', '#C6A568', { weight: 600, max: g.W * .80 });
    }
  }),
  T('ihc-prime', 'IHC Medical World', 'ihc', 'Little Moments, Big Care', {
    pad: { top: 44, side: 14, gap: 14 },
    bg: g => {
      grad(g, '#E8F5FC', '#FFFFFF', '#DDF1FA');
      for (const [cx, cy, s] of [[.15, .04, 48], [.85, .05, 42], [.12, .52, 36], [.88, .48, 40]]) {
        g.d('awan', g.W * cx, g.H * cy, s, { col: ['#FFFFFF'], ink: '#B8DFF2', line: 1.5 });
      }
    },
    win: round(22),
    back: (c, g, p) => {
      const m = grow(c, 7 * g.u), o = new Path2D();
      o.roundRect(m.x, m.y, m.w, m.h, 25 * g.u);
      stroke(g, o, '#579DBD', 3);
      paint(g, p, '#FFFFFF');
    },
    frame: border('#7DBCB0', 2.2),
    over: (c, g, i) => {
      if (i === 0) {
        const q = g.x;
        q.save();
        q.fillStyle = '#579DBD';
        q.beginPath();
        q.roundRect(c.x + c.w * .2, c.y - 18 * g.u, c.w * .6, 26 * g.u, 12 * g.u);
        q.fill();
        q.restore();
        text(g, 'IHC HOSPITAL', c.x + c.w * .5, c.y - 5 * g.u, 13, 'bulat', '#FFFFFF');
        drawDoctor(g, c.x + 14 * g.u, c.y + 34 * g.u, 1.25, -.08);
      } else if (i === 1) {
        drawDoctor(g, c.x + c.w - 14 * g.u, c.y + c.h - 26 * g.u, 1.3, .08);
      } else if (i === 2) {
        g.d('hati', c.x + c.w - 18 * g.u, c.y + 18 * g.u, 36, { col: ['#F48A94'], ink: '#fff', line: 2 });
        drawHospital(g, c.x + 42 * g.u, c.y + c.h - 14 * g.u, .75);
      } else if (i === 3) {
        drawAmbulance(g, c.x + c.w - 42 * g.u, c.y + c.h - 12 * g.u, 1.1);
      }
    },
    foot: g => {
      const f = g.f;
      drawContain(g, IHC_IMG.logoPrime, g.W * .26, f.y + f.h * .04, g.W * .48, f.h * .44);
      text(g, 'Little Moments, Big Care', f.x, f.y + f.h * .66, 26, 'bulat', '#172F50', { max: g.W * .84 });
      text(g, 'Indonesia Heart Center · Infinite Healing-Honoring Life', f.x, f.y + f.h * .88, 14, 'koran', '#579DBD', { weight: 600, max: g.W * .84 });
    }
  }),
  T('medis-pulse', 'IHC Medical Kit', 'ihc', 'A Little Dose of Happiness', {
    pad: { top: 28, side: 14, gap: 14 },
    bg: g => {
      grad(g, '#FFF2F5', '#FFFDF8', '#F2ECFA');
      for (let i = 0; i < 18; i++) {
        g.d('kilau', g.r() * g.W, g.r() * g.H, 10 + g.r() * 14, { col: ['#F7DDA2', '#C9DDF5', '#D8C8F1'][i % 3], line: 0, alpha: .65 });
      }
    },
    win: round(26),
    back: (c, g, p, i) => {
      const col = ['#C9DDF5', '#D8C8F1', '#F7DDA2', '#F8C8D4'][i % 4];
      const m = grow(c, 8 * g.u), o = new Path2D();
      o.roundRect(m.x, m.y, m.w, m.h, 30 * g.u);
      paint(g, o, col);
      paint(g, p, '#FFFDF8');
    },
    frame: border('#FFFFFF', 3),
    over: (c, g, i) => {
      if (i === 0) {
        drawSyringe(g, c.x + 16 * g.u, c.y + 24 * g.u, 1.2, -.45);
        g.d('bintang', c.x + c.w - 16 * g.u, c.y + 18 * g.u, 32, { col: ['#F7DDA2'], ink: '#D6B45C', line: 1.5 });
      } else if (i === 1) {
        drawBandAid(g, c.x + c.w - 18 * g.u, c.y + c.h - 14 * g.u, 1.15, -.25, '#F9C6D0');
        drawPill(g, c.x + 16 * g.u, c.y + c.h * .4, 1.15, .5, '#C9DDF5', '#FFFDF8');
      } else if (i === 2) {
        drawIVBag(g, c.x + c.w - 14 * g.u, c.y + 26 * g.u, 1.15, .1);
        drawPill(g, c.x + 22 * g.u, c.y + c.h - 14 * g.u, 1.2, -.4, '#F7DDA2', '#FFFDF8');
      } else if (i === 3) {
        drawBandAid(g, c.x + c.w - 24 * g.u, c.y + c.h - 16 * g.u, 1.2, .18, '#D8C8F1');
        bubble(g, c.x + 62 * g.u, c.y + c.h - 14 * g.u, 'Stay cute!', '#FFF2F5', '#E06C7A', -.08);
      }
    },
    foot: g => {
      const f = g.f;
      drawContain(g, IHC_IMG.logoPrime, g.W * .26, f.y + f.h * .04, g.W * .48, f.h * .44);
      text(g, 'A Little Dose of Happiness', f.x, f.y + f.h * .66, 25, 'bulat', '#4A2340', { max: g.W * .84 });
      text(g, 'Indonesia Heart Center · Infinite Healing-Honoring Life', f.x, f.y + f.h * .88, 14, 'koran', '#579DBD', { weight: 600, max: g.W * .84 });
    }
  }),
  T('dokter-care', 'IHC Little Surgeons', 'ihc', 'Little Surgeons — Made with Heart', {
    pad: { top: 30, side: 14, gap: 14 },
    bg: g => {
      grad(g, '#E1F4E9', '#FFF5E5', '#E1F4E9');
      const q = g.x;
      q.save();
      q.strokeStyle = '#A8D8CF';
      q.lineWidth = 3 * g.u;
      q.setLineDash([8 * g.u, 8 * g.u]);
      q.strokeRect(14 * g.u, 14 * g.u, g.W - 28 * g.u, g.H - 28 * g.u);
      q.restore();
    },
    win: round(24),
    back: (c, g, p) => {
      const m = grow(c, 7 * g.u), o = new Path2D();
      o.roundRect(m.x, m.y, m.w, m.h, 28 * g.u);
      stroke(g, o, '#A8D8CF', 3.5);
      paint(g, p, '#FFFFFF');
    },
    frame: border('#F4A6AE', 2.5),
    over: (c, g, i) => {
      if (i === 0) {
        drawHeartie(g, c.x + 18 * g.u, c.y + c.h - 24 * g.u, 1.25, -.06);
        bubble(g, c.x + c.w - 68 * g.u, c.y + 18 * g.u, 'Heart team!', '#FFF5E5', '#172F50', .06);
      } else if (i === 1) {
        drawLungs(g, c.x + 16 * g.u, c.y + c.h * .4, 1.2, -.08);
        bubble(g, c.x + c.w - 76 * g.u, c.y + c.h - 14 * g.u, "You're my heartbeat!", '#FFF2F5', '#E06C7A', -.05);
      } else if (i === 2) {
        drawBrain(g, c.x + 22 * g.u, c.y + c.h - 18 * g.u, 1.2, .05);
        bubble(g, c.x + c.w - 64 * g.u, c.y + 18 * g.u, 'Stay healthy!', '#E1F4E9', '#172F50', .05);
      } else if (i === 3) {
        drawHeartie(g, c.x + c.w * .32, c.y + c.h - 16 * g.u, 1.1, -.05);
        drawLungs(g, c.x + c.w * .52, c.y + c.h - 16 * g.u, 1.05, .04);
        drawBrain(g, c.x + c.w * .72, c.y + c.h - 14 * g.u, 1.05, .06);
      }
    },
    foot: g => {
      const f = g.f;
      drawContain(g, IHC_IMG.logoPrime, g.W * .26, f.y + f.h * .04, g.W * .48, f.h * .44);
      text(g, 'Little Surgeons — Made with Heart', f.x, f.y + f.h * .66, 22, 'bulat', '#172F50', { max: g.W * .86 });
      text(g, 'Indonesia Heart Center · Infinite Healing-Honoring Life', f.x, f.y + f.h * .88, 14, 'koran', '#E06C7A', { weight: 600, max: g.W * .84 });
    }
  }),
  T('jeli', 'Jeli Kenyal', 'tren', 'gummy love', { pad: { side: 10, gap: 12 }, bg: g => { grad(g, '#ffd3ec', '#dccfff', '#bfeaff'); for (let i = 0; i < 26; i++) jeli(g, ell(g.r() * g.W, g.r() * g.H, (12 + g.r() * 34) * g.u, (12 + g.r() * 30) * g.u, g.r() * 3), ['#ff7fb8', '#9f8bff', '#62c9f5', '#ffd35c'][i % 4], .3, 3); }, win: round(46), back: (c, g, p, i) => { const k = ['#ff6fae', '#8f7bff', '#4dbdf0', '#ffb52e', '#4fcf9a', '#ff8560'][i % 6], q = g.x, o = new Path2D(), m = grow(c, 17 * g.u); o.roundRect(m.x, m.y, m.w, m.h, 60 * g.u); shadow(g, () => { q.globalAlpha = .9; paint(g, o, k); }, k + '90', 16, 7); q.globalAlpha = 1; const t = new Path2D(); t.roundRect(m.x + 6 * g.u, m.y + 5 * g.u, m.w - 12 * g.u, m.h - 12 * g.u, 54 * g.u); stroke(g, t, '#ffffff70', 4); const s = new Path2D(); s.moveTo(m.x + 46 * g.u, m.y + 8 * g.u); s.lineTo(m.x + m.w * .4, m.y + 8 * g.u); q.lineCap = 'round'; stroke(g, s, '#ffffffe0', 7); paint(g, p, '#fff'); }, over: (c, g, i) => { const x = i % 2 ? c.x + 20 * g.u : c.x + c.w - 20 * g.u; g.d(i % 2 ? 'bintang' : 'hati', x, c.y + c.h - 12 * g.u, 92, { col: [['#ff5fa5', '#ffc93f', '#7f6bff', '#35b8ee'][i % 4]], ink: '#ffffffb0', line: 5, rot: i % 2 ? -.2 : .2 }); g.d('kilau', x + (i % 2 ? 46 : -46) * g.u, c.y + c.h - 40 * g.u, 22, { col: ['#fff'], line: 0 }); }, foot: g => foot('gemuk', 64, '#ff4f9d', { line: '#ffffff', lw: 18, max: .76, dc: '#7a55c8' })(g) }),
  T('es', 'Biru Es', 'tren', 'cool blue', { pad: { top: 20 }, bg: g => { grad(g, '#f3fbff', '#cbe7fb', '#92c4ee'); motif(g, 'kristal', 34, 96, { col: ['#ffffff'], line: 0, alpha: .75 }); for (let i = 0; i < 70; i++) paint(g, ell(g.r() * g.W, g.r() * g.H, (1.5 + g.r() * 4) * g.u), '#ffffffc0'); }, win: round(26), back: photoBack('#f7fdff', 10), frame: border('#8fc3ea', 2.5), over: (c, g, i) => { const p = new Path2D(), n = Math.round(c.w / (30 * g.u)), s = c.w / n, y = c.y - 10 * g.u; p.moveTo(c.x, y); for (let k = 0; k < n; k++) { const h = (14 + g.r() * 30) * g.u * (Math.abs(k - n / 2) / n + .5); p.quadraticCurveTo(c.x + (k + .3) * s, y + h * .4, c.x + (k + .5) * s, y + h); p.quadraticCurveTo(c.x + (k + .7) * s, y + h * .4, c.x + (k + 1) * s, y + 6 * g.u); } p.lineTo(c.x + c.w, y); const q = g.x.createLinearGradient(0, y, 0, y + 44 * g.u); q.addColorStop(0, '#fff'); q.addColorStop(1, '#bfe4ffd0'); paint(g, p, q); perch(c, g, i, i % 2 ? 'penguin' : 'pita', i % 2 ? 78 : 74, { ink: '#3d6fa5', col: i % 2 ? [] : ['#bfe0ff', '#86bdf0'], line: 2.2 }); }, foot: foot('skrip', 84, '#2f6aa8', { max: .7, y: .42, dc: '#4f86bd' }) }),
  T('pena', 'Sahabat Pena', 'tren', 'write me soon', { pad: { gap: 16, side: 6 }, bg: g => { fill(g, '#f4e7d3'); const q = g.x; q.strokeStyle = '#e3cfb2'; q.lineWidth = 2 * g.u; for (let y = 30 * g.u; y < g.H; y += 30 * g.u) { q.beginPath(); q.moveTo(0, y); q.lineTo(g.W, y); q.stroke(); } }, win: round(6), back: (c, g, p, i) => { const k = ['#f6b3bd', '#b9d3ee', '#f5d58a', '#bfdcae', '#d8c3ee', '#f3bd98'][i % 6], m = grow(c, 14 * g.u), o = new Path2D(); o.roundRect(m.x, m.y, m.w, m.h, 10 * g.u); shadow(g, () => paint(g, o, k), 'rgba(110,70,40,.28)', 12, 6); paint(g, p, '#fff'); }, over: (c, g, i) => { const k = ['#f9c8cf', '#cde1f5', '#f9e2a8', '#d2e8c4', '#e5d5f5', '#f8d0b2'][i % 6], m = grow(c, 14 * g.u), y = m.y + m.h, h = 52 * g.u, p = new Path2D(); p.moveTo(m.x, y - 8 * g.u); p.quadraticCurveTo(c.x + c.w * .35, y - h * .8, c.x + c.w / 2, y - h); p.quadraticCurveTo(c.x + c.w * .65, y - h * .8, m.x + m.w, y - 8 * g.u); p.quadraticCurveTo(m.x + m.w, y, m.x + m.w - 10 * g.u, y); p.lineTo(m.x + 10 * g.u, y); p.quadraticCurveTo(m.x, y, m.x, y - 8 * g.u); shadow(g, () => paint(g, p, k), 'rgba(110,70,40,.3)', 8, -3); segel(g, c.x + c.w / 2, y - h * .62, 30, ['#c93c4b', '#3f72b0', '#c98a1f'][i % 3]); }, foot: g => { const f = g.f; foot('tangan', 60, '#7a4a30', { y: .42, dy: .72, max: .56 })(g); footDuo(g, 'surat', 'bunga', 78, { ink: '#7a4a30' }, { col: ['#f6b3bd', '#fff0a8'] }); } }),
  T('sirkus', 'Tenda Sirkus', 'tren', 'the fun house', { pad: { top: 62, side: 8 }, bg: g => { fill(g, '#fff3d9'); const q = g.x, n = 28; q.fillStyle = '#e8473f'; for (let i = 0; i < n; i += 2) { const a = i / n * TAU, b = (i + 1) / n * TAU, R = g.H * 1.3; q.beginPath(); q.moveTo(g.W / 2, g.H * .34); q.lineTo(g.W / 2 + Math.cos(a) * R, g.H * .34 + Math.sin(a) * R); q.lineTo(g.W / 2 + Math.cos(b) * R, g.H * .34 + Math.sin(b) * R); q.fill(); } const m = 8, s = g.W / m, h = 46 * g.u; for (let i = 0; i < m; i++) { const p = new Path2D(); p.moveTo(i * s, 0); p.lineTo((i + 1) * s, 0); p.lineTo((i + 1) * s, h); p.lineTo((i + .5) * s, h + 26 * g.u); p.lineTo(i * s, h); p.closePath(); shadow(g, () => paint(g, p, i % 2 ? '#ffc93f' : '#2f7fb8'), 'rgba(80,20,10,.3)', 6, 3); paint(g, ell((i + .5) * s, h + 26 * g.u, 6 * g.u), '#fff3d9'); } }, win: round(20), back: photoBack('#ffc93f', 15), frame: (c, g) => lampu(c, g, 8, '#fffbe6', '#b5541c'), over: (c, g, i) => perch(c, g, i, ['bintang', 'mahkota'][i % 2], 78, { ink: '#8a2a20', col: i % 2 ? [] : ['#fff3d9'] }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .12, f.y + f.h * .17, g.W * .76, f.h * .68, 36 * g.u); paint(g, p, '#fff3d9'); stroke(g, p, '#2f7fb8', 6); foot('gemuk', 54, '#e8473f', { y: .44, dy: .7, max: .64, dc: '#2f7fb8' })(g); } }),
  T('opera', 'Malam Opera', 'tren', 'the grand finale', { pad: { side: 8, gap: 10 }, bg: g => { const n = Math.round(g.W / (46 * g.u)), s = g.W / n, q = g.x; for (let i = 0; i < n; i++) { const l = q.createLinearGradient(i * s, 0, (i + 1) * s, 0); l.addColorStop(0, '#5c0a1c'); l.addColorStop(.45, '#b3203c'); l.addColorStop(.7, '#8d1430'); l.addColorStop(1, '#4c0716'); q.fillStyle = l; q.fillRect(i * s, 0, s + 1, g.H); } }, win: round(8), back: (c, g, p) => { const m = grow(c, 12 * g.u), o = new Path2D(); o.roundRect(m.x, m.y, m.w, m.h, 12 * g.u); shadow(g, () => paint(g, o, emas(g, m)), 'rgba(20,0,5,.6)', 18, 7); const z = grow(c, 5 * g.u), t = new Path2D(); t.roundRect(z.x, z.y, z.w, z.h, 9 * g.u); stroke(g, t, '#7a4a10', 2); paint(g, p, '#2a0a12'); }, over: (c, g, i) => { for (const d of [-1, 1]) { const x = d < 0 ? c.x : c.x + c.w, k = p => x - d * p * c.w, p = new Path2D(); p.moveTo(x, c.y); p.lineTo(k(.38), c.y); p.bezierCurveTo(k(.28), c.y + c.h * .13, k(.09), c.y + c.h * .17, k(.05), c.y + c.h * .4); p.lineTo(x, c.y + c.h * .44); p.closePath(); g.x.save(); g.x.globalAlpha = .96; paint(g, p, '#a81c38'); g.x.restore(); const e = new Path2D(); e.moveTo(k(.38), c.y); e.bezierCurveTo(k(.28), c.y + c.h * .13, k(.09), c.y + c.h * .17, k(.05), c.y + c.h * .4); stroke(g, e, '#f1c65b', 5); for (const z of [.1, .21]) { const l = new Path2D(); l.moveTo(k(z + .06), c.y); l.quadraticCurveTo(k(z * .7), c.y + c.h * .18, k(.03), c.y + c.h * .4); stroke(g, l, '#7a1026', 3); } } }, foot: g => { const f = g.f; text(g, g.title, f.x, f.y + f.h * .43, 76, 'skrip', '#ffe6a3', { line: '#4c0716', lw: 8, max: g.W * .78 }); if (g.date) text(g, g.date, f.x, f.y + f.h * .77, 18, 'koran', '#f1d48a', { weight: 400 }); } }),
  T('vamp', 'Vampir Romantis', 'tren', 'eternally yours', { pad: { side: 14, gap: 16 }, bg: g => { grad(g, '#3b1029', '#260a1d', '#16060f'); motif(g, 'hati', 20, 62, { col: ['#54183a'], line: 0, rot: 0 }); }, win: round(4), back: (c, g, p) => { renda(g, grow(c, 12 * g.u), 13, '#0d0409', '#3b1029'); paint(g, p, '#000'); }, frame: border('#b3476b', 2), over: (c, g, i) => { if (i % 2) perch(c, g, i, 'ceri', 76, { ink: '#22060f', col: ['#b3122f'] }); else { perch(c, g, i, 'bunga', 72, { ink: '#22060f', col: ['#9c1531', '#4a0a1a'] }); } g.d('pita', c.x + c.w / 2, c.y - 8 * g.u, 60, { col: ['#1c0a14', '#7d1f3f'], ink: '#c9718f', line: 2 }); }, foot: foot('skrip', 78, '#f0b9c9', { max: .78, y: .42, dc: '#c07f95' }) }),
  T('deco', 'Neo Deco', 'tren', 'GOLDEN HOUR', { pad: { side: 8, gap: 8 }, bg: g => { fill(g, '#0f3a3d'); const q = g.x, n = Math.round(g.W / (92 * g.u)), s = g.W / n; q.strokeStyle = '#d9ad55'; q.lineWidth = 2.2 * g.u; for (let y = 0, k = 0; y < g.H + s; y += s * .5, k++) for (let i = -1; i <= n; i++) { const x = (i + (k % 2 ? 1 : .5)) * s; q.fillStyle = k % 2 ? '#0f3a3d' : '#14494a'; q.beginPath(); q.arc(x, y + s * .5, s * .5, Math.PI, TAU); q.fill(); for (const r of [.5, .38, .26, .14]) { q.beginPath(); q.arc(x, y + s * .5, s * r, Math.PI, TAU); q.stroke(); } } }, win: siku(26), back: (c, g, p) => { const a = siku(34)(grow(c, 13 * g.u), g); paint(g, a, '#0b2b2e'); stroke(g, a, emas(g, c), 4); paint(g, p, '#0b2b2e'); }, frame: (c, g, p) => stroke(g, p, emas(g, c), 5), over: (c, g, i) => { const x = c.x + c.w / 2, y = c.y + c.h + 2 * g.u; for (let k = -4; k <= 4; k++) { const p = new Path2D(), a = -Math.PI / 2 + k * .19, r = (38 - Math.abs(k) * 4) * g.u; p.moveTo(x + Math.cos(a) * 8 * g.u, y + Math.sin(a) * 8 * g.u); p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); stroke(g, p, '#f3d88e', 4); } paint(g, ell(x, y, 9 * g.u), '#f3d88e'); }, foot: g => { const f = g.f, p = siku(22)({ x: g.W * .13, y: f.y + f.h * .16, w: g.W * .74, h: f.h * .68 }, g); paint(g, p, '#0b2b2e'); stroke(g, p, emas(g, { x: 0, y: f.y, w: g.W, h: f.h }), 4); foot('koran', 46, '#f3d88e', { y: .44, dy: .69, max: .62, dc: '#d9ad55' })(g); } }),
  T('holo', 'Alien Holografik', 'tren', 'not from here', { bg: g => { const q = g.x, l = q.createLinearGradient(0, 0, g.W, g.H); ['#b8f4ff', '#d7c2ff', '#ffc9ec', '#fff3b8', '#bfffe3', '#b9d4ff', '#f3c6ff', '#c4fff4'].forEach((k, i) => l.addColorStop(i / 7, k)); fill(g, l); for (let i = 0; i < 11; i++) { const p = new Path2D(), y = g.H * i / 10; p.moveTo(0, y); p.bezierCurveTo(g.W * .3, y - 150 * g.u, g.W * .6, y + 150 * g.u, g.W, y - 40 * g.u); q.globalAlpha = .4; stroke(g, p, '#fff', 14 + i % 3 * 12); q.globalAlpha = 1; } for (let i = 0; i < 40; i++) g.d('kilau', g.r() * g.W, g.r() * g.H, 10 + g.r() * 20, { col: ['#fff'], line: 0 }); }, win: round(70), back: (c, g, p) => { stroke(g, p, '#ffffff', 26); stroke(g, p, '#b79bff', 18); stroke(g, p, '#e9fbff', 10); paint(g, p, '#fff'); }, over: (c, g, i) => { perch(c, g, i, ['ufo', 'planet'][i % 2], 92, { ink: '#5b3fa8', line: 2.4 }); corner(c, g, i, 'kilau', 46, { col: ['#fff'], ink: '#8d6bf0', line: 2.5 }); }, foot: foot('piksel', 56, '#6a43cf', { line: '#ffffffd0', lw: 12, max: .8, df: 'piksel' }) }),
  T('hutan', 'Sayap Kupu-kupu', 'tren', 'wild & gentle', { pad: { side: 8 }, bg: g => { grad(g, '#eef2d8', '#d5e2bd', '#b5cd9f'); for (let i = 0; i < 54; i++) { const t = g.r() * g.H, s = i % 2; g.d('daun', s ? g.W - g.r() * 44 * g.u : g.r() * 44 * g.u, t, 34 + g.r() * 34, { ink: '#6d8f5a', line: 1.6, rot: g.r() * 6, alpha: .85 }); } }, win: archWin, back: photoBack('#fffdf2', 9), frame: border('#7f9d62', 3), over: (c, g, i) => { perch(c, g, i, 'kupu', 86, { ink: '#4f4632', col: [['#f3a25d', '#ffd9a0'], ['#8fb3e8', '#d3e4ff'], ['#e59ac0', '#ffd9ea'], ['#c9b257', '#fff0b0']][i % 4] }); corner({ ...c, y: c.y + c.h - 18 * g.u }, g, i + 1, 'jamur', 52, { ink: '#6b4630' }); }, foot: foot('tangan', 64, '#55703f', { line: '#f6f9e6', lw: 14, max: .76 }) }),
  T('renda', 'Renda Nenek', 'tren', 'laced with love', { pad: { side: 18, gap: 20 }, bg: g => { fill(g, '#ecdcc8'); gingham(g, '#f3e6d5', '#dcc3a3', 40); }, win: round(8), back: (c, g, p) => { renda(g, grow(c, 17 * g.u), 15, '#fffdf8', '#e3cdb1', true); paint(g, p, '#fff'); }, frame: border('#e6d3bb', 3), over: (c, g, i) => { const n = Math.round(c.w / (17 * g.u)); for (let k = 0; k <= n; k++) { const x = c.x + k * c.w / n; paint(g, ell(x, c.y, 5.4 * g.u), '#fff'); stroke(g, ell(x, c.y, 5.4 * g.u), '#d8c1a4', 1.4); paint(g, ell(x - 1.6 * g.u, c.y - 1.8 * g.u, 1.6 * g.u), '#fff'); } perch(c, g, i, i % 2 ? 'pita' : 'bunga', 66, { ink: '#a47a55', col: i % 2 ? ['#f6d7cf', '#e9b7ac'] : ['#f7d9d0', '#fff0cf'], line: 2 }); }, foot: foot('skrip', 80, '#7d4f2c', { line: '#fffaf2', lw: 10, max: .74, y: .42 }) }),
  T('anak70', 'Kamar Anak 70-an', 'tren', 'stay groovy', { bg: g => { fill(g, '#fbe8c6'); const q = g.x, C = ['#7a3b1e', '#d9552c', '#f08a2c', '#f5b942', '#6fa58c']; for (const [x, y, a] of [[0, 0, 0], [g.W, g.H * .52, 1], [0, g.H, 2]]) C.forEach((k, i) => { q.strokeStyle = k; q.lineWidth = 27 * g.u; q.beginPath(); q.arc(x, y, (250 - i * 27) * g.u * (a === 1 ? 1.15 : 1), 0, TAU); q.stroke(); }); }, win: round(64), back: photoBack('#fffaf0', 10), frame: border('#7a3b1e', 4), over: (c, g, i) => perch(c, g, i, ['daisy', 'smiley', 'pelangi'][i % 3], 82, { ink: '#6b321a' }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .17, f.y + f.h * .15, g.W * .66, f.h * .7, 60 * g.u); paint(g, p, '#fffaf0'); stroke(g, p, '#7a3b1e', 4); foot('gemuk', 52, '#d9552c', { y: .43, dy: .69, max: .54, dc: '#7a3b1e' })(g); } }),
  T('macan', 'Macan Glamor', 'tren', 'miss fierce', { bg: g => { fill(g, '#f4cd93'); const q = g.x, s = 50 * g.u; for (let y = 0, k = 0; y < g.H + s; y += s * .82, k++) for (let x = k % 2 ? s / 2 : 0; x < g.W + s; x += s) { const X = x + (g.r() - .5) * 16 * g.u, Y = y + (g.r() - .5) * 14 * g.u, r = (11 + g.r() * 6) * g.u, a = g.r() * 6; paint(g, ell(X, Y, r * .9, r * .7, a), '#d9964c'); q.lineCap = 'round'; for (let j = 0; j < 3; j++) { const p = new Path2D(); p.ellipse(X, Y, r * 1.1, r * .88, a, j * 2.1 + g.r() * .4, j * 2.1 + 1.3 + g.r() * .4); stroke(g, p, '#4a2514', 7 + g.r() * 3); } } }, win: round(30), back: photoBack('#ff4f93', 13), frame: border('#fff0f6', 4), over: (c, g, i) => perch(c, g, i, ['hati', 'mahkota'][i % 2], 78, { ink: '#8a1547', col: i % 2 ? [] : ['#ff4f93'] }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .14, f.y + f.h * .17, g.W * .72, f.h * .67, 26 * g.u); paint(g, p, '#ff4f93'); stroke(g, p, '#fff0f6', 5); foot('gemuk', 54, '#fff', { y: .44, dy: .69, max: .6 })(g); } }),

  // ===== KLASIK =====
  T('bilik', 'Bilik Hitam Putih', 'klasik', 'empat pose', { mono: true, pad: { side: -8, gap: -8 }, bg: g => { grad(g, '#f6f3ec', '#efeae0'); const q = g.x, l = q.createLinearGradient(0, 0, g.W, 0); l.addColorStop(0, '#00000018'); l.addColorStop(.06, '#0000'); l.addColorStop(.94, '#0000'); l.addColorStop(1, '#00000018'); q.fillStyle = l; q.fillRect(0, 0, g.W, g.H); for (let i = 0; i < 160; i++) paint(g, ell(g.r() * g.W, g.r() * g.H, (.6 + g.r() * 1.3) * g.u), '#8a7f6c30'); }, win: round(3), frame: (c, g, p) => { const l = g.x.createRadialGradient(c.x + c.w / 2, c.y + c.h / 2, c.h * .4, c.x + c.w / 2, c.y + c.h / 2, c.w * .72); l.addColorStop(0, '#0000'); l.addColorStop(1, '#00000059'); paint(g, p, l); }, foot: foot('mono', 26, '#57504a', { y: .4, dy: .62, df: 'mono', ds: 18, dc: '#8a8178' }) }),
  T('mesin', 'Baru Keluar Mesin', 'klasik', 'masih hangat!', { pad: { top: 128, side: 30, gap: -2 }, bg: g => { const q = g.x, u = g.u; grad(g, '#c9d2d8', '#eef2f4', '#b8c3ca'); q.globalAlpha = .25; for (let i = 0; i < g.H; i += 5 * u) { q.fillStyle = i % 2 ? '#fff' : '#98a5ad'; q.fillRect(0, i, g.W, 1.4 * u); } q.globalAlpha = 1; const m = 44 * u, p = new Path2D(); p.rect(m, 78 * u, g.W - 2 * m, g.H - 78 * u - 22 * u); shadow(g, () => paint(g, p, '#fffefa'), 'rgba(40,50,60,.5)', 22, 8); const s = new Path2D(); s.roundRect(18 * u, 14 * u, g.W - 36 * u, 88 * u, 44 * u); const l = q.createLinearGradient(0, 14 * u, 0, 102 * u); ['#ffffff', '#aab6bd', '#f4f7f8', '#7f8d95'].forEach((k, i) => l.addColorStop(i / 3, k)); shadow(g, () => paint(g, s, l), 'rgba(30,40,50,.5)', 14, 6); const t = new Path2D(); t.roundRect(36 * u, 66 * u, g.W - 72 * u, 20 * u, 10 * u); paint(g, t, '#22282c'); text(g, 'F O T O   D I   S I N I', g.W / 2, 42 * u, 24, 'bulat', '#d23a3f', { max: g.W * .7 }); const sh = q.createLinearGradient(0, 86 * u, 0, 130 * u); sh.addColorStop(0, '#00000059'); sh.addColorStop(1, '#0000'); q.fillStyle = sh; q.fillRect(m, 86 * u, g.W - 2 * m, 44 * u); }, win: round(3), over: (c, g, i) => { if (i === 0) corner(c, g, 1, 'hati', 50, { col: ['#e8474c'], ink: '#8d2230' }); }, foot: foot('tangan', 54, '#d23a3f', { max: .66, y: .38, dy: .64, dc: '#7c878e' }) }),
  T('purikura', 'Purikura Heisei', 'klasik', 'best friends!', { pad: { gap: 10, side: 4 }, bg: g => { grad(g, '#ff9fd0', '#ffd0ec', '#b8e2ff'); motif(g, 'bintang', 26, 70, { col: ['#ffffff'], line: 0, alpha: .6 }); }, win: round(28), back: (c, g, p) => { ['#ffffff', '#ff6f91', '#ffb23f', '#fff06a', '#63d68a', '#58b7ff', '#b57bff'].forEach((k, i) => stroke(g, p, k, 34 - i * 4.6)); paint(g, p, '#fff'); }, over: (c, g, i) => { const W = ['SMILE', 'love love', 'zutto!', 'LUCKY', 'happy!!', 'cutie'], K = ['#ff3f8e', '#2f9bff', '#ff8a1f', '#8a4dff', '#18b27a', '#ff3f8e'], r = g.L.cols > 1 ? i % 2 === 0 : i % 2 === 1; text(g, W[i % 6], r ? c.x + c.w - 74 * g.u : c.x + 74 * g.u, c.y + c.h - 18 * g.u, 40, 'gemuk', K[i % 6], { line: '#fff', lw: 12, rot: r ? .1 : -.1 }); g.d('kilau', r ? c.x + 22 * g.u : c.x + c.w - 22 * g.u, c.y + 22 * g.u, 48, { col: ['#fff'], ink: K[(i + 1) % 6], line: 3 }); g.d(i % 2 ? 'mahkota' : 'hati', r ? c.x + 24 * g.u : c.x + c.w - 24 * g.u, c.y + c.h - 16 * g.u, 58, { ink: '#b02a6a' }); }, foot: g => { foot('gemuk', 60, '#ff3f8e', { line: '#fff', lw: 18, max: .58, dc: '#7a3fb5' })(g); footDuo(g, 'bintang', 'hati', 66, { ink: '#b02a6a' }, { col: ['#ff6fa8'] }); } }),
  T('kliping', 'Buku Kliping', 'klasik', 'little moments', { tilt: .018, pad: { side: 10, gap: 12 }, bg: g => { fill(g, '#cfae83'); const q = g.x; for (let i = 0; i < 420; i++) { q.fillStyle = i % 2 ? '#b8956a55' : '#e6cda855'; q.fillRect(g.r() * g.W, g.r() * g.H, (4 + g.r() * 18) * g.u, 1.6 * g.u); } [['#f7f0e0', .02, .04, .7], ['#e9c7c0', .42, .3, .64], ['#dfe6d2', -.05, .52, .66], ['#f7f0e0', .36, .72, .7]].forEach(([k, x, y, w]) => shadow(g, () => paint(g, sobek(g, g.W * x, g.H * y, g.W * w, g.H * .2), k), 'rgba(80,50,20,.3)', 8, 4)); }, win: round(2), back: (c, g) => shadow(g, () => { g.x.fillStyle = '#fffdf7'; g.x.fillRect(c.x - 11 * g.u, c.y - 11 * g.u, c.w + 22 * g.u, c.h + 22 * g.u); }, 'rgba(70,40,15,.4)', 14, 6), over: (c, g, i) => { tape(g, c.x + c.w * (i % 2 ? .82 : .18), c.y - 8 * g.u, 104, i % 2 ? .22 : -.22, ['#e9a7a0', '#b9c9a3', '#e8c877', '#a9bfd6'][i % 4]); perch(c, g, i, ['bunga', 'surat', 'daisy', 'kamera'][i % 4], 70, { ink: '#6b4a2c', col: i % 4 === 0 ? ['#e08f86', '#f6dd9c'] : [] }); }, foot: g => { const f = g.f; shadow(g, () => paint(g, sobek(g, g.W * .14, f.y + f.h * .14, g.W * .72, f.h * .7), '#fffaf0'), 'rgba(80,50,20,.35)', 8, 4); foot('tangan', 58, '#6b4a2c', { y: .42, dy: .68, max: .6 })(g); } }),
  T('tiket', 'Tiket Bioskop', 'klasik', 'NOW SHOWING', { pad: { side: 22, gap: 14 }, bg: g => { fill(g, '#8f2130'); checker(g, '#8f2130', '#82192a', 60); }, win: round(6), back: (c, g, p, i) => { const m = { x: c.x - 48 * g.u, y: c.y - 13 * g.u, w: c.w + 96 * g.u, h: c.h + 26 * g.u }, r = 15 * g.u, k = new Path2D(); k.moveTo(m.x, m.y); k.lineTo(m.x + m.w, m.y); for (const s of [.25, .5, .75]) { k.lineTo(m.x + m.w, m.y + m.h * s - r); k.arc(m.x + m.w, m.y + m.h * s, r, -Math.PI / 2, Math.PI / 2, true); } k.lineTo(m.x + m.w, m.y + m.h); k.lineTo(m.x, m.y + m.h); for (const s of [.75, .5, .25]) { k.lineTo(m.x, m.y + m.h * s + r); k.arc(m.x, m.y + m.h * s, r, Math.PI / 2, -Math.PI / 2, true); } k.closePath(); shadow(g, () => paint(g, k, ['#ffe9bd', '#ffd9cf'][i % 2]), 'rgba(40,0,5,.45)', 12, 5); paint(g, p, '#fff'); for (const d of [-1, 1]) text(g, d < 0 ? 'ADMIT ONE' : `No. 00${i + 1}`, d < 0 ? c.x - 15 * g.u : c.x + c.w + 15 * g.u, c.y + c.h * (g.L.cols > 1 ? .5 : .5), 17, 'mono', '#9c2a38', { rot: d * Math.PI / 2, max: c.h * .9 }); }, frame: border('#9c2a38', 2.5), over: (c, g, i) => { if (i % 2 === 0) corner(c, g, i, 'bintang', 50, { col: ['#ffc93f'], ink: '#8a3a12' }); }, foot: g => { const f = g.f, q = g.x, p = new Path2D(); p.roundRect(g.W * .1, f.y + f.h * .12, g.W * .8, f.h * .74, 10 * g.u); paint(g, p, '#ffe9bd'); foot('koran', 48, '#9c2a38', { y: .37, dy: .59, max: .7, df: 'mono', ds: 16 })(g); q.fillStyle = '#4a1219'; let x = g.W * .24; while (x < g.W * .76) { const w = (1.5 + Math.floor(g.r() * 3) * 1.7) * g.u; q.fillRect(x, f.y + f.h * .69, w, f.h * .11); x += w + (2 + g.r() * 4) * g.u; } } }),
  T('komik', 'Panel Komik', 'klasik', 'to be continued!', { bg: g => { fill(g, '#ffdc3d'); const q = g.x, s = 22 * g.u; q.fillStyle = '#ff7a2e'; for (let y = 0, k = 0; y < g.H + s; y += s * .86, k++) for (let x = k % 2 ? s / 2 : 0; x < g.W + s; x += s) { const r = s * .46 * Math.max(0, Math.abs(y / g.H - .5) * 2 - .1); if (r > .4) { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } } }, win: (c, g) => { const d = 15 * g.u * (c.i % 2 ? 1 : -1), p = new Path2D(); p.moveTo(c.x, c.y + Math.max(0, d)); p.lineTo(c.x + c.w, c.y + Math.max(0, -d)); p.lineTo(c.x + c.w, c.y + c.h - Math.max(0, d)); p.lineTo(c.x, c.y + c.h - Math.max(0, -d)); p.closePath(); return p; }, back: (c, g, p) => { g.x.lineJoin = 'miter'; stroke(g, p, '#1d1a22', 25); stroke(g, p, '#fff', 14); paint(g, p, '#fff'); }, frame: border('#1d1a22', 5), over: (c, g, i) => { const r = g.L.cols > 1 ? i % 2 === 1 : i % 2 === 0, x = r ? c.x + c.w - 54 * g.u : c.x + 54 * g.u, y = c.y + c.h - 26 * g.u, p = new Path2D(); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, R = (k % 2 ? 46 : 72) * g.u * (1 + .12 * Math.sin(k * 2.7)); p.lineTo(x + Math.cos(a) * R * 1.15, y + Math.sin(a) * R * .78); } p.closePath(); g.x.lineJoin = 'round'; stroke(g, p, '#1d1a22', 9); paint(g, p, ['#ff4b55', '#35b3f2', '#7d5cff', '#25c48a'][i % 4]); text(g, ['POP!', 'WOW!', 'HEHE', 'ZAP!', 'YAY!', 'OOPS'][i % 6], x, y + 2 * g.u, 36, 'gemuk', '#fff', { line: '#1d1a22', lw: 8, rot: r ? .1 : -.1 }); }, foot: g => { const f = g.f; foot('gemuk', 58, '#ff4b55', { line: '#1d1a22', lw: 16, max: .8, dc: '#1d1a22' })(g); } }),
  T('denim', 'Saku Denim', 'klasik', 'my favorite jeans', { pad: { side: 8, foot: 12 }, bg: g => { fill(g, '#55799f'); const q = g.x; q.lineWidth = 1.3 * g.u; for (let i = -g.H; i < g.W; i += 5 * g.u) { q.strokeStyle = ['#48698d', '#6c90b5', '#4f7298'][Math.floor(g.r() * 3)]; q.beginPath(); q.moveTo(i, 0); q.lineTo(i + g.H, g.H); q.stroke(); } const l = q.createLinearGradient(0, 0, g.W, 0); l.addColorStop(0, '#2b466655'); l.addColorStop(.5, '#cfe2f544'); l.addColorStop(1, '#2b466655'); q.fillStyle = l; q.fillRect(0, 0, g.W, g.H); for (const x of [13, 21]) for (const k of [x * g.u, g.W - x * g.u]) jahit(g, (() => { const p = new Path2D(); p.moveTo(k, 0); p.lineTo(k, g.H); return p; })()); }, win: round(20), back: (c, g, p) => { const m = grow(c, 15 * g.u), o = new Path2D(); o.roundRect(m.x, m.y, m.w, m.h, 30 * g.u); shadow(g, () => paint(g, o, '#3c5c80'), 'rgba(15,30,50,.5)', 10, 4); const z = grow(c, 8 * g.u), t = new Path2D(); t.roundRect(z.x, z.y, z.w, z.h, 25 * g.u); jahit(g, t); paint(g, p, '#fff'); }, over: (c, g, i) => perch(c, g, i, ['daisy', 'hati', 'ceri', 'smiley'][i % 4], 74, { sticker: true, _n: 300, ink: '#3a3048' }), foot: g => { const f = g.f, p = new Path2D(), x = g.W * .17, w = g.W * .66, y = f.y + f.h * .13, h = f.h * .74; p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w * .985, y + h * .76); p.lineTo(x + w / 2, y + h); p.lineTo(x + w * .015, y + h * .76); p.closePath(); shadow(g, () => paint(g, p, '#4a6d94'), 'rgba(15,30,50,.5)', 10, 4); g.x.save(); g.x.translate(f.x, y + h * .46); g.x.scale(.95, .88); g.x.translate(-f.x, -y - h * .46); jahit(g, p); g.x.restore(); foot('tangan', 48, '#fff3d6', { y: .4, dy: .63, max: .54, dc: '#ffcf8a' })(g); } }),
  T('marun', 'Garis Marun', 'klasik', 'yours truly', { pad: { side: 14, top: 26 }, bg: g => { fill(g, '#fbf3e6'); const q = g.x, s = 9 * g.u; q.fillStyle = '#8c1f33'; for (let i = 0; i < 4; i++) { q.fillRect(i * 2 * s + 4 * g.u, 0, s, g.H); q.fillRect(g.W - i * 2 * s - s - 4 * g.u, 0, s, g.H); } }, win: round(2), back: (c, g, p) => { shadow(g, () => { g.x.fillStyle = '#8c1f33'; g.x.fillRect(c.x - 12 * g.u, c.y - 12 * g.u, c.w + 24 * g.u, c.h + 24 * g.u); }, 'rgba(70,10,20,.35)', 10, 4); const z = grow(c, 6 * g.u), o = new Path2D(); o.rect(z.x, z.y, z.w, z.h); stroke(g, o, '#f0d9b5', 2); }, over: (c, g, i) => { if (i < g.L.cols) g.d('pita', c.x + c.w / 2, c.y - 12 * g.u, 118, { col: ['#b52a44', '#8c1f33'], ink: '#560d1c', line: 2.2 }); else if (i % 2 === 0) perch(c, g, i, 'ceri', 60, { ink: '#560d1c' }); }, foot: foot('skrip', 84, '#8c1f33', { max: .62, y: .42 }) }),
  T('lili', 'Lili Tengah Malam', 'klasik', 'after midnight', { pad: { side: 10 }, bg: g => { grad(g, '#1a1517', '#0d0a0b'); for (let i = 0; i < 9; i++) lili(g, (i % 2 ? .93 : .07) * g.W, (i + .4) / 9 * g.H, 108 + g.r() * 30, (i % 2 ? Math.PI : 0) + (g.r() - .5), i % 3 === 1 ? ['#b3263c', '#f08a94'] : ['#f3e7d6', '#fffaf0']); }, win: round(3), back: (c, g, p) => { stroke(g, p, '#0d0a0b', 14); paint(g, p, '#0d0a0b'); }, frame: border('#d9c39a', 2), over: (c, g, i) => { if (i % 2 === 0 || g.L.cols > 1) lili(g, (g.L.cols > 1 ? i % 2 : i % 4 === 0) ? c.x + c.w - 14 * g.u : c.x + 14 * g.u, c.y + c.h - 6 * g.u, 74, i, i % 4 === 0 ? ['#b3263c', '#f08a94'] : ['#f3e7d6', '#fffaf0']); }, foot: foot('skrip', 80, '#f0e0c2', { max: .62, y: .42, dc: '#b59f78' }) }),
  T('disko', 'Lantai Disko', 'klasik', 'saturday fever', { pad: { top: 96 }, bg: g => { grad(g, '#3a1470', '#a02a8f', '#ff7d5c'); const q = g.x, X = g.W / 2, Y = 52 * g.u, R = 44 * g.u; q.globalAlpha = .16; for (let i = 0; i < 11; i++) { const a = .12 + i * .28; q.fillStyle = ['#ffe27a', '#7ae6ff', '#ff9de0'][i % 3]; q.beginPath(); q.moveTo(X, Y); q.lineTo(X + Math.cos(a) * g.H * 1.2, Y + Math.sin(a) * g.H * 1.2); q.lineTo(X + Math.cos(a + .13) * g.H * 1.2, Y + Math.sin(a + .13) * g.H * 1.2); q.fill(); } q.globalAlpha = 1; q.strokeStyle = '#ffffff90'; q.lineWidth = 2 * g.u; q.beginPath(); q.moveTo(X, 0); q.lineTo(X, Y - R); q.stroke(); q.save(); q.clip(ell(X, Y, R)); for (let r = -5; r < 5; r++) for (let k = -6; k < 6; k++) { const v = r / 5, w = Math.sqrt(Math.max(0, 1 - (v + .1) ** 2)) * R / 5.4; q.fillStyle = ['#eaf2ff', '#b9c6f2', '#ffc7ee', '#8f9be0', '#ffffff', '#ffe6a8'][Math.floor(g.r() * 6)]; q.fillRect(X + k * w, Y + v * R, w - 1.5 * g.u, R / 5 - 1.5 * g.u); } q.restore(); for (let i = 0; i < 46; i++) g.d('kilau', g.r() * g.W, g.r() * g.H, 8 + g.r() * 20, { col: ['#fff6c9'], line: 0, alpha: .9 }); }, win: round(34), back: (c, g, p) => { g.x.save(); g.x.shadowColor = '#ff7de0'; g.x.shadowBlur = 24 * g.k * g.u; stroke(g, p, '#ffd6f5', 13); g.x.restore(); paint(g, p, '#2a0f50'); }, frame: border('#fff', 3), over: (c, g, i) => perch(c, g, i, ['bintang', 'hati'][i % 2], 70, { ink: '#6a1a78', col: [i % 2 ? '#ff6fc8' : '#ffd94f'] }), foot: foot('gemuk', 60, '#ffe27a', { line: '#5a1a80', lw: 14, max: .8, dc: '#fff' }) }),
  T('mega', 'Mega Mendung', 'klasik', 'di atas awan', { bg: g => { fill(g, '#fbf0da'); const s = 150 * g.u; for (let y = -s * .1, k = 0; y < g.H + s; y += s * .62, k++) for (let x = (k % 2 ? 0 : -s * .5); x < g.W + s; x += s) mega(g, x, y, s, k % 4 === 3 ? ['#7d1f2c', '#a8323c', '#cf5a55', '#ea9484', '#fbe0cf'] : ['#153f73', '#2462a0', '#4b8fcb', '#92c2e6', '#e2f1fa']); }, win: round(22), back: (c, g, p) => { stroke(g, p, '#153f73', 30); stroke(g, p, '#fbf0da', 22); paint(g, p, '#fff'); }, frame: border('#c9963f', 3), over: (c, g, i) => perch(c, g, i, i % 2 ? 'bunga' : 'awan', i % 2 ? 60 : 82, { ink: '#153f73', col: i % 2 ? ['#fff', '#f1c65b'] : [] }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .13, f.y + f.h * .16, g.W * .74, f.h * .68, 34 * g.u); paint(g, p, '#fbf0da'); stroke(g, p, '#153f73', 4); foot('gemuk', 50, '#1d5490', { y: .43, dy: .69, max: .62, dc: '#a8323c' })(g); } }),
  T('ular', 'Ular Tangga', 'klasik', 'giliran siapa?', { bg: g => { const n = 6, s = g.W / n, q = g.x, C = ['#ffd5dc', '#cfe8ff', '#fff0b3', '#d3f0cf', '#e6d7ff']; for (let y = g.H - s, r = 0; y > -s; y -= s, r++) for (let i = 0; i < n; i++) { q.fillStyle = C[(i + r * 2) % 5]; q.fillRect(i * s, y, s + 1, s + 1); text(g, String(r * n + (r % 2 ? n - i : i + 1)), i * s + s * .2, y + s * .2, 19, 'bulat', '#7a5570b0'); } q.strokeStyle = '#ffffff'; q.lineWidth = 4 * g.u; for (let i = 1; i < n; i++) { q.beginPath(); q.moveTo(i * s, 0); q.lineTo(i * s, g.H); q.stroke(); } for (let y = g.H - s; y > 0; y -= s) { q.beginPath(); q.moveTo(0, y); q.lineTo(g.W, y); q.stroke(); } }, win: round(26), back: photoBack('#ffffff', 10), frame: border('#7a5570', 3.5), over: (c, g, i) => { const r = g.L.cols > 1 ? i % 2 === 1 : i % 2 === 0, x = r ? c.x + c.w + 6 * g.u : c.x - 6 * g.u, y = c.y + c.h * .46, h = c.h * .62; if (i % 2 === 0 || g.L.cols > 1 && i % 4 === 3) ularK(g, x, y, h, ['#63c27a', '#ff8fa8', '#8d7bff'][i % 3], r ? 1 : -1); else tangga(g, x, y, h); }, foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .14, f.y + f.h * .17, g.W * .72, f.h * .67, 30 * g.u); paint(g, p, '#fff'); stroke(g, p, '#7a5570', 4); foot('gemuk', 50, '#e8557a', { y: .44, dy: .69, max: .6, dc: '#7a5570' })(g); } }),
  T('krom', 'Krom Y2K', 'klasik', 'so 2003', { bg: g => { const q = g.x, l = q.createLinearGradient(0, 0, g.W * .6, g.H); ['#f7d5ea', '#cfd6e6', '#ffffff', '#b9c2d6', '#f3c3df', '#e8edf7', '#aab4ca'].forEach((k, i) => l.addColorStop(i / 6, k)); fill(g, l); motif(g, 'bintang', 40, 104, { col: ['#ffffff'], line: 0, alpha: .5 }); }, win: round(40), back: (c, g, p) => { stroke(g, p, '#6c7690', 30); const l = g.x.createLinearGradient(c.x, c.y, c.x + c.w, c.y + c.h); ['#ffffff', '#8d98b2', '#f8fbff', '#a3adc5', '#ffffff', '#7f8aa6'].forEach((k, i) => l.addColorStop(i / 5, k)); stroke(g, p, l, 25); stroke(g, p, '#5f6a86', 5); paint(g, p, '#fff'); }, over: (c, g, i) => { const l = g.x.createLinearGradient(0, -40, 0, 40); ['#ffffff', '#aeb8d0', '#f4f7ff', '#7c87a3'].forEach((k, j) => l.addColorStop(j / 3, k)); perch(c, g, i, i % 2 ? 'bintang' : 'hati', 80, { col: [l], ink: '#59637d', line: 3 }); corner(c, g, i, 'kilau', 44, { col: ['#fff'], ink: '#e56fb0', line: 2.4 }); }, foot: g => { const f = g.f, l = g.x.createLinearGradient(0, -28 * g.u, 0, 28 * g.u); ['#ff9fd2', '#ff5fb0', '#ffffff', '#f06ab2'].forEach((k, i) => l.addColorStop([0, .46, .52, 1][i], k)); text(g, g.title, f.x, f.y + f.h * .44, 68, 'gemuk', l, { line: '#59637d', lw: 12, max: g.W * .76 }); if (g.date) text(g, g.date, f.x, f.y + f.h * .79, 19, 'piksel', '#59637d'); } }),

  // ===== MANIS =====
  T('pita', 'Pita Coquette', 'manis', 'ma chérie', { pad: { side: 12, gap: 14 }, bg: g => { stripes(g, '#fff5f6', '#ffe1e8', 22); },
    back: (c, g) => { const m = grow(c, 7 * g.u), p = scallop(m.x, m.y, m.w, m.h, 12 * g.u); shadow(g, () => paint(g, p, '#fff'), 'rgba(220,110,145,.3)'); g.x.fillStyle = '#ffd3de'; const n = Math.round(m.w / (24 * g.u)), k = Math.round(m.h / (24 * g.u)); for (let i = 0; i < n; i++) for (const y of [m.y - 3 * g.u, m.y + m.h + 3 * g.u]) { g.x.beginPath(); g.x.arc(m.x + (i + .5) * m.w / n, y, 3 * g.u, 0, TAU); g.x.fill(); } for (let i = 0; i < k; i++) for (const x of [m.x - 3 * g.u, m.x + m.w + 3 * g.u]) { g.x.beginPath(); g.x.arc(x, m.y + (i + .5) * m.h / k, 3 * g.u, 0, TAU); g.x.fill(); } },
    win: round(6), over: (c, g) => g.d('pita', c.x + c.w / 2, c.y - 3 * g.u, 66, { ink: '#c94f78', line: 2 }), foot: g => { foot('skrip', 74, '#d0527d', { y: .42 })(g); footDuo(g, 'pita', 'pita', 62, { ink: '#c94f78', line: 2 }); } }),
  T('piknik', 'Piknik Ceri', 'manis', 'picnic date', { bg: g => gingham(g, '#fffaf2', '#f2555f', 30), win: round(22), back: photoBack('#fffaf2', 9), frame: border('#e8434f', 3.5), over: (c, g, i) => perch(c, g, i, i % 2 ? 'stroberi' : 'ceri', 82, { ink: '#8f2536' }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .16, f.y + f.h * .16, g.W * .68, f.h * .68, 40 * g.u); paint(g, p, '#fffaf2'); stroke(g, p, '#e8434f', 3.5); foot('gemuk', 50, '#e8434f', { y: .43, dy: .68, max: .54 })(g); g.d('pita', g.W * .18, f.y + f.h * .2, 74, { col: ['#ff7480', '#e8434f'], ink: '#8f2536', rot: -.25 }); } }),
  T('stroberi', 'Susu Stroberi', 'manis', 'strawberry milk', { pad: { top: 40 }, bg: g => { fill(g, '#ffd9e2'); dots(g, '#fff', 40, 5, .8); drip(g, '#ff8ea8', 46); }, win: round(34), back: photoBack('#fff', 9), over: (c, g, i) => perch(c, g, i, 'stroberi', 88, { ink: '#a8324e' }), foot: g => { foot('gemuk', 52, '#e6486d', { line: '#fff', max: .6 })(g); footDuo(g, 'bunga', 'bunga', 56, { ink: '#e6809d', col: ['#fff', '#ffd45e'] }); } }),
  T('hatikotak', 'Papan Catur Cinta', 'manis', 'be mine ♥', { bg: g => checker(g, '#ffe3ea', '#ff9fb8', 50), win: round(30), back: photoBack('#fff8f4', 9), frame: border('#f2416d', 4), over: (c, g, i) => { corner(c, g, i, 'hati', 78, { ink: '#a31f45', col: ['#f2416d'] }); g.d('hati', i % 2 ? c.x + 24 * g.u : c.x + c.w - 24 * g.u, c.y + c.h - 14 * g.u, 44, { ink: '#a31f45', col: ['#fff'], rot: .2 }); }, foot: g => foot('gemuk', 66, '#f2416d', { line: '#fff8f4', lw: 18, max: .74 })(g) }),
  T('daisy', 'Kebun Daisy', 'manis', 'hello sunshine', { pad: { side: 8 }, bg: g => { fill(g, '#fff0a8'); motif(g, 'daisy', 30, 92, { alpha: .75, line: 0 }); }, win: archWin, back: photoBack('#fff', 8), frame: border('#f4b92e', 4), over: (c, g, i) => { const l = i % 2 ? c.x + 12 * g.u : c.x + c.w - 12 * g.u, d = i % 2 ? 1 : -1; g.d('daisy', l, c.y + c.h - 26 * g.u, 84, { ink: '#c48b1e' }); g.d('daisy', l + d * 56 * g.u, c.y + c.h + 2 * g.u, 54, { ink: '#c48b1e', rot: .5 }); g.d('daun', l - d * 2 * g.u, c.y + c.h - 82 * g.u, 40, { ink: '#5a8a50', flip: d > 0 }); }, foot: g => foot('tangan', 62, '#9c6a10', { line: '#fff6cf', lw: 16, max: .8 })(g) }),
  T('tulip', 'Buket Tulip', 'manis', 'for you', { pad: { foot: 34 }, bg: g => { fill(g, '#eaf3e1'); stripes(g, '#eaf3e1', '#dfecd2', 34); }, win: round(120), back: photoBack('#fff', 8), frame: border('#8dba7c', 3), over: (c, g, i) => corner(c, g, i, 'kupu', 54, { ink: '#6a4b66', line: 2 }), foot: g => { const f = g.f, C = ['#ff8fa8', '#ffc24f', '#fff', '#c7a3f2', '#ff6f7d'], n = Math.round(g.W / (62 * g.u)); for (let i = 0; i <= n; i++) g.d('tulip', i * g.W / n, g.H - 44 * g.u - (i % 2) * 16 * g.u, 100, { col: [C[i % 5]], ink: '#54724b', rot: (g.r() - .5) * .25, line: 2.2 }); text(g, g.title, f.x, f.y + f.h * .25, 60, 'skrip', '#4f7a48', { max: g.W * .7 }); if (g.date) text(g, g.date, f.x, f.y + f.h * .44, 17, 'bulat', '#4f7a48'); } }),
  T('permen', 'Toko Permen', 'manis', 'sweet tooth', { pad: { top: 52 }, bg: g => { fill(g, '#d8f4ee'); dots(g, '#fff', 30, 4); const n = 9, s = g.W / n, h = 44 * g.u; for (let i = 0; i < n; i++) { const p = new Path2D(); p.moveTo(i * s, 0); p.lineTo((i + 1) * s, 0); p.lineTo((i + 1) * s, h); p.arc((i + .5) * s, h, s / 2, 0, Math.PI); p.closePath(); shadow(g, () => paint(g, p, i % 2 ? '#fff' : '#ff8fb4'), 'rgba(30,90,90,.15)', 6, 3); } }, win: round(30), back: photoBack('#fff', 8), frame: border('#5cc9b5', 4), over: (c, g, i) => perch(c, g, i, ['lolipop', 'kue', 'lolipop', 'kue'][i % 4], 90, { ink: '#8a3f62', col: i % 4 === 2 ? ['#ffc24f'] : [] }), foot: g => foot('gemuk', 58, '#ff6f9f', { line: '#fff', max: .8 })(g) }),
  T('surat', 'Surat Cinta', 'manis', 'with love', { bg: g => { const q = g.x, s = 30 * g.u; fill(g, '#fffaf0'); const C = ['#f0596b', '#fffaf0', '#5b8fd9', '#fffaf0']; q.save(); const p = new Path2D(); p.rect(0, 0, g.W, g.H); p.roundRect(20 * g.u, 20 * g.u, g.W - 40 * g.u, g.H - 40 * g.u, 6 * g.u); q.clip(p, 'evenodd'); for (let i = -g.H, k = 0; i < g.W + g.H; i += s, k++) { q.fillStyle = C[k % 4]; q.beginPath(); q.moveTo(i, 0); q.lineTo(i + s, 0); q.lineTo(i + s - g.H, g.H); q.lineTo(i - g.H, g.H); q.fill(); } q.restore(); }, win: round(4), back: (c, g) => shadow(g, () => { g.x.fillStyle = '#fff'; g.x.fillRect(c.x - 8 * g.u, c.y - 8 * g.u, c.w + 16 * g.u, c.h + 16 * g.u); }), over: (c, g, i) => { if (i % 2) perch(c, g, i, 'hati', 62, { col: ['#e84a5f'], ink: '#8d2133' }); else perch(c, g, i, 'surat', 84, { ink: '#8d2133' }); }, foot: foot('skrip', 80, '#c73a50', { max: .72, dc: '#5b7fb5' }) }),

  // ===== HEWAN =====
  T('kucing', 'Kucing Oyen', 'hewan', 'meow meow', { pad: { top: 34, cellTop: 34, side: 8 }, bg: g => { fill(g, '#ffe7c4'); motif(g, 'paw', 32, 88, { col: ['#ffd49b'], line: 0 }); }, win: round(52), back: (c, g, p) => { ears('kucing', '#f89b45', '#ffb9c0')(c, g); photoBack('#f89b45', 10)(c, g, p); }, over: (c, g) => { for (const d of [-1, 1]) { const x = c.x + c.w / 2 + d * c.w * .22, y = c.y + c.h + 2 * g.u, p = new Path2D(); p.roundRect(x - 25 * g.u, y - 25 * g.u, 50 * g.u, 40 * g.u, 20 * g.u); paint(g, p, '#fff4e4'); stroke(g, p, '#f89b45', 4); const t = new Path2D(); for (const k of [-8, 8]) { t.moveTo(x + k * g.u, y - 23 * g.u); t.lineTo(x + k * g.u, y - 12 * g.u); } stroke(g, t, '#f89b45', 3); } }, foot: g => { foot('gemuk', 56, '#d9701d', { line: '#fff4e4', max: .56 })(g); footDuo(g, 'kucing', 'ikan', 84, { ink: '#7d431a' }); } }),
  T('beruang', 'Beruang Madu', 'hewan', 'bear hugs', { pad: { top: 46, cellTop: 26, side: 8 }, bg: g => { fill(g, '#ffd978'); const q = g.x, r = 27 * g.u; q.strokeStyle = '#f7c24b'; q.lineWidth = 4 * g.u; for (let y = 0, k = 0; y < g.H + r; y += r * 1.5, k++) for (let x = (k % 2) * r * .866; x < g.W + r; x += r * 1.732) { q.beginPath(); for (let a = 0; a < 6; a++) q.lineTo(x + Math.cos(a * TAU / 6 + Math.PI / 6) * r, y + Math.sin(a * TAU / 6 + Math.PI / 6) * r); q.closePath(); q.stroke(); } drip(g, '#f2a01f', 40); }, win: round(60), back: (c, g, p) => { ears('beruang', '#a86f45', '#e8bf95')(c, g); photoBack('#a86f45', 10)(c, g, p); }, over: (c, g, i) => perch(c, g, i, i % 2 ? 'bunga' : 'beruang', i % 2 ? 60 : 84, { ink: '#5c3620', col: i % 2 ? ['#fff'] : [] }), foot: foot('gemuk', 62, '#8a5228', { line: '#fff3cf', lw: 14, max: .74 }) }),
  T('kelinci', 'Kelinci Mochi', 'hewan', 'bunny club', { pad: { top: 44, cellTop: 52, side: 8 }, bg: g => { fill(g, '#e9dcff'); dots(g, '#fff', 44, 6, .7); }, win: round(64), back: (c, g, p) => { ears('kelinci', '#fff', '#ffc2d6')(c, g); photoBack('#fff', 10)(c, g, p); }, over: (c, g, i) => corner({ ...c, y: c.y + c.h - 30 * g.u }, g, i + 1, 'pita', 66, { col: ['#c2a2f5', '#a583e0'], ink: '#6d4fa8', line: 2.2 }), foot: g => { foot('gemuk', 56, '#8a63cf', { line: '#fff', max: .54 })(g); footDuo(g, 'kelinci', 'kelinci', 92, { ink: '#6d4fa8' }, { col: ['#ffd9e6', '#fff'] }); } }),
  T('kodok', 'Kodok Hujan', 'hewan', 'ribbit ribbit', { pad: { top: 40, cellTop: 26, side: 8 }, bg: g => { fill(g, '#c9ecd6'); const q = g.x; q.strokeStyle = '#a4d9ee'; q.lineWidth = 5 * g.u; q.lineCap = 'round'; for (let i = 0; i < 120; i++) { const x = g.r() * g.W, y = g.r() * g.H; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 5 * g.u, y + 20 * g.u); q.stroke(); } }, win: round(58), back: (c, g, p) => { ears('kodok', '#72bd66', '#fff')(c, g); photoBack('#72bd66', 10)(c, g, p); }, over: (c, g, i) => perch(c, g, i, i % 2 ? 'daun' : 'kodok', i % 2 ? 60 : 78, { ink: '#35633a' }), foot: g => { foot('gemuk', 54, '#3f8a45', { line: '#f3fff0', max: .54 })(g); footDuo(g, 'kodok', 'jamur', 84, { ink: '#35633a' }); } }),
  T('bebek', 'Bebek Mandi', 'hewan', 'splish splash', { pad: { foot: 10 }, bg: g => { fill(g, '#bfe6f7'); paperGrid(g, '#fff', 46, 4); }, win: round(40), back: photoBack('#fff', 9), frame: border('#54b3dd', 3), over: (c, g, i) => { perch(c, g, i, 'bebek', 92, { ink: '#8a5a1c', rot: 0 }); corner(c, g, i, 'gelembung', 48, { line: 0 }); const x = i % 2 ? c.x + c.w - 52 * g.u : c.x + 52 * g.u; g.d('gelembung', x, c.y - 6 * g.u, 26); }, foot: g => { const q = g.x, f = g.f; for (const [col, k] of [['#8fd3f0', .02], ['#5fbce4', .16]]) { const p = new Path2D(); p.moveTo(0, g.H); p.lineTo(0, f.y + f.h * k + 16 * g.u); const n = 8, s = g.W / n; for (let i = 0; i < n; i++) p.quadraticCurveTo((i + .5) * s, f.y + f.h * k + (i % 2 ? 34 : -6) * g.u, (i + 1) * s, f.y + f.h * k + 16 * g.u); p.lineTo(g.W, g.H); paint(g, p, col); } foot('gemuk', 56, '#fff', { y: .54, dy: .82, max: .76, line: '#2d8ab5', lw: 8 })(g); } }),
  T('ayam', 'Anak Ayam', 'hewan', 'cheep cheep!', { bg: g => { gingham(g, '#fffbe6', '#ffd84f', 34); }, win: (c, g) => { const k = 8 * g.u; return scallop(c.x + k, c.y + k, c.w - 2 * k, c.h - 2 * k, 18 * g.u); }, back: photoBack('#fff', 6), frame: border('#f5a623', 4), over: (c, g, i) => perch(c, g, i, 'anakAyam', 84, { ink: '#8a5a1c', rot: 0 }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .2, f.y + f.h * .2, g.W * .6, f.h * .64, 50 * g.u); paint(g, p, '#fff'); foot('gemuk', 46, '#ef8f1d', { y: .44, dy: .69, max: .5 })(g); footDuo(g, 'anakAyam', 'anakAyam', 84, { ink: '#8a5a1c' }, { flip: true }); } }),
  T('akuarium', 'Akuarium', 'hewan', 'under the sea', { pad: { foot: 20 }, bg: g => { grad(g, '#a9ecf2', '#5cc3e6', '#3a86cf', '#3560ae'); const q = g.x; q.save(); q.globalAlpha = .16; q.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = g.W * (i * .24 - .02); q.beginPath(); q.moveTo(x, 0); q.lineTo(x + 46 * g.u, 0); q.lineTo(x - 60 * g.u, g.H); q.lineTo(x - 190 * g.u, g.H); q.fill(); } q.restore(); for (let i = 0; i < 34; i++) g.d('gelembung', g.r() * g.W, g.r() * g.H * .92, 10 + g.r() * 22); }, win: round(54), back: photoBack('#e8fbff', 7), over: (c, g, i) => perch(c, g, i, ['ikan', 'uburubur', 'ikan', 'uburubur'][i % 4], 88, { ink: '#274a80', rot: 0, col: i % 4 === 2 ? ['#ffd04f', '#fff'] : [] }), foot: g => { const p = new Path2D(); p.moveTo(0, g.H); p.lineTo(0, g.H - 34 * g.u); p.bezierCurveTo(g.W * .3, g.H - 70 * g.u, g.W * .6, g.H - 10 * g.u, g.W, g.H - 44 * g.u); p.lineTo(g.W, g.H); for (const x of [.05, .13, .9, .97]) g.d('rumputLaut', g.W * x, g.H - 66 * g.u, 104, { line: 11 }); paint(g, p, '#ffe7b8'); g.d('kerang', g.W * .22, g.H - 34 * g.u, 48, { ink: '#a4563f' }); g.d('kerang', g.W * .78, g.H - 30 * g.u, 40, { ink: '#a4563f', col: ['#ffd9ef'] }); foot('gemuk', 50, '#fff', { y: .36, dy: .62, max: .62, line: '#2b5aa6', lw: 8 })(g); } }),

  // ===== JAJANAN =====
  T('pasar', 'Jajanan Pasar', 'jajan', 'jajan yuk!', { bg: g => { fill(g, '#cfe8b4'); const q = g.x; q.strokeStyle = '#b5d994'; q.lineWidth = 5 * g.u; for (let y = -g.W; y < g.H; y += 26 * g.u) { q.beginPath(); q.moveTo(0, y + g.W * .5); q.lineTo(g.W / 2, y); q.lineTo(g.W, y + g.W * .5); q.stroke(); } q.fillStyle = '#9cc877'; q.fillRect(g.W / 2 - 5 * g.u, 0, 10 * g.u, g.H); }, win: round(26), back: photoBack('#fffbe8', 9), frame: border('#6aa04a', 3.5), over: (c, g, i) => perch(c, g, i, ['klepon', 'kueLapis', 'onde'][i % 3], 84, { ink: '#4d5a2a' }), foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .19, f.y + f.h * .18, g.W * .62, f.h * .66, 24 * g.u); paint(g, p, '#fffbe8'); stroke(g, p, '#6aa04a', 3.5); foot('gemuk', 52, '#4f8a35', { y: .43, dy: .69, max: .5 })(g); footDuo(g, 'klepon', 'onde', 80, { ink: '#4d5a2a' }); } }),
  T('boba', 'Boba Susu', 'jajan', 'boba time', { pad: { foot: 20 }, bg: g => { grad(g, '#fff3e2', '#f3d3b0', '#d9a577'); }, win: round(44), back: photoBack('#fffaf3', 9), frame: border('#a36b45', 3), over: (c, g, i) => perch(c, g, i, 'boba', 96, { ink: '#5c3424', col: [['#e7c09c', '#ffc4d6', '#c9e6a8', '#d9c2f5'][i % 4]] }), foot: g => { for (let k = 0; k < 2; k++) for (let x = (k ? 24 : 0) * g.u; x < g.W + 30 * g.u; x += 48 * g.u) { const y = g.H - (14 + k * 36) * g.u - g.r() * 6 * g.u; paint(g, ell(x, y, 23 * g.u, 23 * g.u), '#54322a'); paint(g, ell(x - 7 * g.u, y - 8 * g.u, 6 * g.u, 4 * g.u, -.5), '#8d6353'); } foot('gemuk', 62, '#7a4630', { y: .3, dy: .55, max: .8, line: '#fff3e2' })(g); } }),
  T('roti', 'Roti Panggang', 'jajan', 'good morning', { pad: { side: 6 }, bg: g => { gingham(g, '#f4fbff', '#8ec5ea', 32); }, win: toastWin, back: (c, g, p) => shadow(g, () => { paint(g, p, '#c98443'); stroke(g, p, '#c98443', 24); }, 'rgba(40,70,110,.28)'), frame: (c, g, p) => stroke(g, p, '#ffe9bd', 9), over: (c, g, i) => { if (i % 2) perch(c, g, i, 'stroberi', 66, { ink: '#8d2133' }); else { const x = c.x + c.w - 44 * g.u, y = c.y + c.h - 28 * g.u, p = new Path2D(); p.roundRect(x - 27 * g.u, y - 22 * g.u, 54 * g.u, 44 * g.u, 9 * g.u); g.x.save(); g.x.translate(x, y); g.x.rotate(-.2); g.x.translate(-x, -y); paint(g, p, '#ffe27a'); stroke(g, p, '#b9822d', 3); g.x.restore(); } }, foot: foot('gemuk', 56, '#b06a28', { line: '#fff', lw: 16, max: .8 }) }),
  T('ultah', 'Kue Ulang Tahun', 'jajan', 'happy birthday', { pad: { top: 56, foot: 10 }, bg: g => { fill(g, '#fff1e0'); const C = ['#ff8fb0', '#8fd0ff', '#ffd45e', '#a5e0a0', '#c7a8ff']; for (let i = 0; i < 170; i++) { const q = g.x; q.save(); q.translate(g.r() * g.W, g.r() * g.H); q.rotate(g.r() * 6); q.fillStyle = C[i % 5]; q.beginPath(); q.roundRect(-9 * g.u, -2.6 * g.u, 18 * g.u, 5.2 * g.u, 3 * g.u); q.fill(); q.restore(); } drip(g, '#ffb3ca', 34); const n = Math.round(g.W / (44 * g.u)); for (let i = 0; i <= n; i++) paint(g, ell(i * g.W / n, 10 * g.u, 25 * g.u, 22 * g.u), i % 2 ? '#fff' : '#ffd7e3'); }, win: round(28), back: photoBack('#fff', 9), frame: border('#ff8fb0', 4), over: (c, g, i) => perch(c, g, i, ['kue', 'mahkota'][i % 2], 84, { ink: '#8a3f5c' }), foot: g => { foot('gemuk', 54, '#f0588a', { line: '#fff', lw: 14, max: .62 })(g); footDuo(g, 'lilin', 'lilin', 92, { ink: '#3f6a94' }, { col: ['#ffb3ca'], ink: '#8a3f5c' }); } }),

  // ===== DUNIA MIMPI =====
  T('awan', 'Negeri Awan', 'mimpi', 'daydreaming', { pad: { side: 2 }, bg: g => { grad(g, '#9fd2ff', '#cfe8ff', '#ffe3ef'); for (let i = 0; i < 9; i++) g.d('awan', g.r() * g.W, (i + .4) * g.H / 9, 80, { alpha: .5, line: 0 }); }, win: cloudWin, back: photoBack('#fff', 9), over: (c, g, i) => perch(c, g, i, ['pelangi', 'awan', 'bintang', 'awan'][i % 4], 86, { ink: '#5f83b8', rot: 0 }), foot: g => { foot('gemuk', 58, '#4f8fd6', { line: '#fff', lw: 14, max: .62 })(g); footDuo(g, 'bintang', 'bulan', 62, { ink: '#8a7a3c' }); } }),
  T('angkasa', 'Piknik Angkasa', 'mimpi', 'out of this world', { bg: g => { grad(g, '#2c2560', '#4b3a94', '#8560b8'); for (let i = 0; i < 130; i++) { const r = (.8 + g.r() * 2.4) * g.u; paint(g, ell(g.r() * g.W, g.r() * g.H, r), i % 5 ? '#fff' : '#ffe58f'); } for (let i = 0; i < 10; i++) g.d('kilau', g.r() * g.W, g.r() * g.H, 22, { line: 0 }); }, win: round(46), back: photoBack('#cdbcff', 6), over: (c, g, i) => { perch(c, g, i, ['ufo', 'planet', 'bulan', 'planet'][i % 4], 92, { ink: '#2c2560', col: i % 4 === 3 ? ['#9fe3d6', '#ffc3dc'] : [] }); corner(c, g, i, 'bintang', 46, { ink: '#2c2560' }); }, foot: foot('gemuk', 54, '#ffe58f', { max: .8, dc: '#e2d6ff' }) }),
  T('jamur', 'Hutan Jamur', 'mimpi', 'fairy ring', { pad: { foot: 24 }, bg: g => { grad(g, '#f3ecd2', '#dbe6bd', '#a9c890'); for (let i = 0; i < 60; i++) paint(g, ell(g.r() * g.W, g.r() * g.H, 4 * g.u), 'rgba(255,252,220,.9)'); }, win: archWin, back: photoBack('#8a6242', 9), frame: border('#c99a6b', 4), over: (c, g, i) => { const l = i % 2 ? c.x + 22 * g.u : c.x + c.w - 22 * g.u, d = i % 2 ? 1 : -1; g.d('jamur', l, c.y + c.h - 24 * g.u, 82, { ink: '#5a3a26' }); g.d('jamur', l + d * 54 * g.u, c.y + c.h - 4 * g.u, 48, { ink: '#5a3a26', col: ['#f2a65a'] }); }, foot: g => { const p = new Path2D(); p.moveTo(0, g.H); p.lineTo(0, g.H - 30 * g.u); const n = Math.round(g.W / (14 * g.u)); for (let i = 0; i < n; i++) { p.lineTo((i + .5) * g.W / n, g.H - (40 + g.r() * 24) * g.u); p.lineTo((i + 1) * g.W / n, g.H - 24 * g.u); } p.lineTo(g.W, g.H); paint(g, p, '#6f9a58'); foot('tangan', 64, '#5b4227', { y: .32, dy: .57, max: .6 })(g); footDuo(g, 'jamur', 'kupu', 76, { ink: '#5a3a26' }); } }),
  T('bintangmalam', 'Bulan & Bintang', 'mimpi', 'sleepy head', { pad: { top: 34 }, bg: g => { grad(g, '#c9d4ff', '#e5d6ff', '#ffdfe9'); const q = g.x; for (let i = 0; i < 9; i++) { const x = (i + .5) * g.W / 9, l = (30 + (i * 37) % 60) * g.u; q.strokeStyle = '#a8a4dd'; q.lineWidth = 2 * g.u; q.beginPath(); q.moveTo(x, 0); q.lineTo(x, l); q.stroke(); g.d(i % 3 === 1 ? 'hati' : 'bintang', x, l, 30, { line: 0, col: i % 3 === 1 ? ['#ffa9c6'] : [] }); } dots(g, '#fff', 60, 3, .9); }, win: round(70), back: photoBack('#fff', 9), frame: border('#b7aef0', 3), over: (c, g, i) => perch(c, g, i, ['bulan', 'awan'][i % 2], 84, { ink: '#6a66ad', rot: 0 }), foot: foot('gemuk', 58, '#7a74cf', { line: '#fff', lw: 12, max: .8 }) }),
  T('kupu', 'Kupu Lilac', 'mimpi', 'butterflies', { pad: { side: 6 }, bg: g => { grad(g, '#f6ecff', '#dfd0fb', '#cfe0ff'); for (let i = 0; i < 26; i++) g.d('kilau', g.r() * g.W, g.r() * g.H, 12 + g.r() * 18, { line: 0, col: ['#fff'] }); }, win: (c, g) => { const k = 13 * g.u; return scallop(c.x + k, c.y + k, c.w - 2 * k, c.h - 2 * k, 32 * g.u); }, back: photoBack('#fff', 5), frame: border('#b39be8', 4), over: (c, g, i) => { perch(c, g, i, 'kupu', 80, { ink: '#6b4fa3', rot: .3 }); corner(c, g, i, 'kupu', 46, { ink: '#6b4fa3', col: ['#ffb8da', '#ffe39a'] }); }, foot: foot('skrip', 76, '#7b5cc4', { max: .8 }) }),

  // ===== RETRO & Y2K =====
  T('koran', 'Koran Pagi', 'retro', 'THE CUTE TIMES', { pad: { top: 128, foot: -10 }, mono: true, bg: g => { const u = g.u, q = g.x; fill(g, '#f3ecdc'); for (let i = 0; i < 400; i++) paint(g, ell(g.r() * g.W, g.r() * g.H, g.r() * 1.4 * u), 'rgba(90,70,40,.12)'); text(g, g.title, g.W / 2, 62 * u, 62, 'koran', '#2b2620', { max: g.W * .86 }); q.fillStyle = '#2b2620'; q.fillRect(g.W * .07, 103 * u, g.W * .86, 4 * u); q.fillRect(g.W * .07, 135 * u, g.W * .86, 1.6 * u); text(g, 'EDISI SPESIAL', g.W * .075, 122 * u, 15, 'koran', '#2b2620', { align: 'left', weight: 400 }); text(g, g.date || 'GRATIS SENYUM', g.W * .925, 122 * u, 15, 'koran', '#2b2620', { align: 'right', weight: 400 }); }, win: round(0), frame: border('#2b2620', 2), foot: g => { const f = g.f, u = g.u, q = g.x; text(g, 'Kamu Terlalu Imut, Warga Heboh', g.W / 2, f.y + 18 * u, 31, 'koran', '#2b2620', { max: g.W * .86 }); const cols = 3, gw = g.W * .86 / cols; for (let k = 0; k < cols; k++) for (let y = f.y + 48 * u, n = 0; y < g.H - 22 * u; y += 11 * u, n++) { q.fillStyle = 'rgba(43,38,32,.5)'; q.fillRect(g.W * .07 + k * gw + 4 * u, y, (gw - 12 * u) * (.82 + g.r() * .18), 3 * u); } } }),
  T('struk', 'Struk Belanja', 'retro', 'TOKO GEMAS', { pad: { top: 78, side: 24, foot: 26 }, mono: true, bg: g => { const u = g.u; fill(g, '#ff8fb0'); dots(g, '#ffa7c2', 34, 6); const m = 22 * u, n = Math.round((g.W - 2 * m) / (20 * u)), s = (g.W - 2 * m) / n, p = new Path2D(); p.moveTo(m, 26 * u); for (let i = 0; i < n; i++) { p.lineTo(m + (i + .5) * s, 14 * u); p.lineTo(m + (i + 1) * s, 26 * u); } p.lineTo(g.W - m, g.H - 26 * u); for (let i = n - 1; i >= 0; i--) { p.lineTo(m + (i + .5) * s, g.H - 14 * u); p.lineTo(m + i * s, g.H - 26 * u); } p.closePath(); shadow(g, () => paint(g, p, '#fffdf8'), 'rgba(140,30,70,.35)', 16, 6); text(g, g.title, g.W / 2, 62 * u, 36, 'mono', '#33292e', { max: g.W * .74 }); text(g, '- - - - - - - - - - - - - - - - - -', g.W / 2, 94 * u, 18, 'mono', '#33292e', { max: g.W * .8 }); }, win: round(2), foot: g => { const f = g.f, u = g.u, L = g.W * .11, R = g.W * .89, q = g.x, o = { weight: 400 }; text(g, '1x SENYUM MANIS', L, f.y + 14 * u, 19, 'mono', '#33292e', { align: 'left', ...o }); text(g, 'Rp 0', R, f.y + 14 * u, 19, 'mono', '#33292e', { align: 'right', ...o }); text(g, 'TOTAL', L, f.y + 44 * u, 25, 'mono', '#33292e', { align: 'left' }); text(g, 'TAK TERNILAI', R, f.y + 44 * u, 25, 'mono', '#33292e', { align: 'right', max: g.W * .5 }); q.fillStyle = '#33292e'; let x = L; const end = R; while (x < end - 8 * u) { const w = (1.5 + g.r() * 5) * u; q.fillRect(x, f.y + 70 * u, Math.min(w, end - x), f.h - 138 * u); x += w + (2 + g.r() * 4) * u; } text(g, (g.date ? g.date + '  ' : '') + 'TERIMA KASIH <3', g.W / 2, g.H - 50 * u, 16, 'mono', '#33292e', { max: g.W * .78, ...o }); } }),
  T('desktop', 'Desktop 2000', 'retro', 'cutie.exe', { pad: { cellTop: 34, side: 6, gap: 6 }, bg: g => { grad(g, '#b8f0ee', '#c8d4ff', '#ffc9ec'); paperGrid(g, '#ffffff90', 34, 1.6); }, win: round(0), back: (c, g) => { const u = g.u, q = g.x, t = 34 * u, x = c.x - 6 * u, y = c.y - t - 4 * u, w = c.w + 12 * u, h = c.h + t + 10 * u; q.fillStyle = 'rgba(80,60,140,.28)'; q.fillRect(x + 9 * u, y + 9 * u, w, h); q.fillStyle = '#efe9ff'; q.fillRect(x, y, w, h); q.strokeStyle = '#4e3f86'; q.lineWidth = 3 * u; q.strokeRect(x, y, w, h); const G = q.createLinearGradient(x, 0, x + w, 0); G.addColorStop(0, '#ff8ccb'); G.addColorStop(1, '#a79bff'); q.fillStyle = G; q.fillRect(x + 4 * u, y + 4 * u, w - 8 * u, t - 6 * u); text(g, ['foto_imut.jpg', 'senyum.gif', 'bestie.png', 'lucu_banget.bmp', 'aww.jpg', 'simpan.png'][c.i % 6], x + 16 * u, y + t / 2 + 1 * u, 19, 'piksel', '#fff', { align: 'left' }); ['_', '□', '×'].forEach((s, k) => { const bx = x + w - (86 - k * 26) * u; q.fillStyle = '#efe9ff'; q.fillRect(bx, y + 8 * u, 21 * u, 19 * u); q.strokeStyle = '#4e3f86'; q.lineWidth = 1.6 * u; q.strokeRect(bx, y + 8 * u, 21 * u, 19 * u); text(g, s, bx + 10.5 * u, y + 17 * u, 16, 'bulat', '#4e3f86'); }); }, frame: border('#4e3f86', 2), over: (c, g, i) => { if (i % 2 === 0) g.d('kursor', c.x + c.w - 26 * g.u, c.y + c.h - 14 * g.u, 60, { ink: '#4e3f86', line: 4 }); else perch(c, g, i, 'hati', 60, { col: ['#ff7cc0'], ink: '#4e3f86' }); }, foot: g => { const f = g.f, u = g.u, q = g.x, y = f.y + f.h * .3, w = g.W * .66, x = g.W * .17, h = 56 * u; q.fillStyle = '#efe9ff'; q.fillRect(x, y, w, h); q.strokeStyle = '#4e3f86'; q.lineWidth = 3 * u; q.strokeRect(x, y, w, h); text(g, g.title, g.W / 2, y + h / 2, 36, 'piksel', '#4e3f86', { max: w * .9 }); if (g.date) text(g, g.date, g.W / 2, y + h + 26 * u, 19, 'piksel', '#4e3f86'); } }),
  T('film', 'Rol Film', 'retro', 'CUTE 400', { pad: { side: 34, gap: -6, top: -10 }, bg: g => { const u = g.u, q = g.x; fill(g, '#2a2422'); q.fillStyle = '#fff4df'; for (const x of [16 * u, g.W - 40 * u]) for (let y = 14 * u; y < g.H - 10 * u; y += 42 * u) { q.beginPath(); q.roundRect(x, y, 24 * u, 26 * u, 5 * u); q.fill(); } }, win: round(8), over: (c, g, i) => text(g, `${i + 1}A  ▸`, c.x + c.w - 8 * g.u, c.y + c.h + 9 * g.u, 13, 'mono', '#ffab4a', { align: 'right' }), foot: g => { text(g, g.title, g.W / 2, g.f.y + g.f.h * .42, 46, 'mono', '#ffab4a', { max: g.W * .66 }); if (g.date) text(g, g.date, g.W / 2, g.f.y + g.f.h * .7, 20, 'mono', '#ffab4a', { weight: 400 }); } }),
  T('prangko', 'Prangko', 'retro', 'postcard', { pad: { side: 10, gap: 10 }, bg: g => { fill(g, '#cfe0d6'); paperGrid(g, '#bcd3c7', 20, 1.2); }, win: round(2), back: (c, g, p) => { const m = grow(c, 13 * g.u); shadow(g, () => paint(g, scallop(m.x, m.y, m.w, m.h, 8 * g.u, -1), '#fffaf0'), 'rgba(50,80,70,.3)'); }, frame: border('#d9cdb4', 1.6), over: (c, g, i) => { const q = g.x, left = i % 2; q.save(); q.translate(left ? c.x + 34 * g.u : c.x + c.w - 34 * g.u, c.y + c.h - 18 * g.u); q.rotate(-.25); q.globalAlpha = .82; const r = 46 * g.u; q.strokeStyle = '#c4474f'; q.lineWidth = 3 * g.u; for (const k of [1, .68]) { q.beginPath(); q.arc(0, 0, r * k, 0, TAU); q.stroke(); } q.restore(); g.d('hati', left ? c.x + 34 * g.u : c.x + c.w - 34 * g.u, c.y + c.h - 18 * g.u, 32, { col: ['#c4474f'], line: 0, alpha: .85 }); }, foot: g => { foot('skrip', 74, '#3f6657', { max: .56 })(g); footDuo(g, 'surat', 'bunga', 74, { ink: '#6b3f3a' }); } }),
  T('kaset', 'Mixtape', 'retro', 'our playlist', { bg: g => { const q = g.x; fill(g, '#ffe9c7'); const C = ['#ff7d6b', '#ffb04f', '#ffd96b', '#6cc7b5', '#5b8fc9']; C.forEach((k, i) => { q.strokeStyle = k; q.lineWidth = 24 * g.u; q.beginPath(); q.arc(g.W * 1.02, g.H * .16, (g.W * .95) - i * 24 * g.u, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, g.H * .82, (g.W * .9) - i * 24 * g.u, 0, TAU); q.stroke(); }); }, win: round(36), back: photoBack('#fff8ea', 9), over: (c, g, i) => perch(c, g, i, 'kaset', 90, { ink: '#4a3540', col: [['#8fd3e8', '#ffb0a3', '#ffd96b', '#a9dcb2'][i % 4]] }), foot: g => { const f = g.f, u = g.u, q = g.x, x = g.W * .12, w = g.W * .76, p = new Path2D(); p.roundRect(x, f.y + f.h * .14, w, f.h * .72, 24 * u); paint(g, p, '#fff8ea'); stroke(g, p, '#4a3540', 3); text(g, g.title, g.W / 2, f.y + f.h * .36, 38, 'gemuk', '#4a3540', { max: w * .84 }); q.fillStyle = '#e6d6bd'; q.fillRect(x + 34 * u, f.y + f.h * .58, w - 68 * u, 6 * u); q.fillStyle = '#ff7d6b'; q.fillRect(x + 34 * u, f.y + f.h * .58, (w - 68 * u) * .4, 6 * u); paint(g, ell(x + 34 * u + (w - 68 * u) * .4, f.y + f.h * .58 + 3 * u, 9 * u), '#ff7d6b'); text(g, '1:23', x + 34 * u, f.y + f.h * .73, 14, 'mono', '#4a3540', { align: 'left' }); text(g, g.date || '4:56', x + w - 34 * u, f.y + f.h * .73, 14, 'mono', '#4a3540', { align: 'right' }); } }),
  T('tv', 'Kartun Minggu', 'retro', 'sunday cartoons', { pad: { side: 12, top: 24, gap: 12 }, bg: g => { fill(g, '#ffd65c'); const q = g.x, n = 24; q.fillStyle = '#ffc73a'; for (let i = 0; i < n; i += 2) { q.beginPath(); q.moveTo(g.W / 2, g.H * .42); q.arc(g.W / 2, g.H * .42, g.H, i * TAU / n, (i + 1) * TAU / n); q.fill(); } }, win: tvWin, back: (c, g) => { const m = grow(c, 16 * g.u), p = new Path2D(); p.roundRect(m.x, m.y, m.w, m.h, 44 * g.u); shadow(g, () => paint(g, p, ['#ef6a5a', '#4fb3a9', '#5b8fd9', '#ef8fb5'][c.i % 4]), 'rgba(120,70,0,.35)'); }, frame: border('#3b2f3a', 5), over: (c, g, i) => { corner(c, g, i, 'smiley', 54, { ink: '#3b2f3a' }); for (let k = 0; k < 2; k++) paint(g, ell(c.x + c.w - (12 + k * 24) * g.u, c.y + c.h + 1 * g.u, 8 * g.u), '#fff3cf'); }, foot: foot('gemuk', 56, '#ef5a4a', { line: '#fffaf0', lw: 14, max: .82, dc: '#5a3a1a' }) }),
  T('scrap', 'Buku Harian', 'retro', 'dear diary', { pad: { side: 10 }, tilt: .014, bg: g => { fill(g, '#fffdf5'); paperGrid(g, '#cfe1f2', 24); g.x.strokeStyle = '#ffa3b1'; g.x.lineWidth = 3 * g.u; g.x.beginPath(); g.x.moveTo(26 * g.u, 0); g.x.lineTo(26 * g.u, g.H); g.x.stroke(); }, win: round(0), back: (c, g) => shadow(g, () => { g.x.fillStyle = '#fff'; g.x.fillRect(c.x - 10 * g.u, c.y - 10 * g.u, c.w + 20 * g.u, c.h + 20 * g.u); }), over: (c, g, i) => { const C = ['#ffb3c6', '#a8dcc5', '#ffd98a', '#bcc8ff']; tape(g, i % 2 ? c.x + c.w - 44 * g.u : c.x + 44 * g.u, c.y - 4 * g.u, 112, i % 2 ? .3 : -.3, C[i % 4]); perch(c, g, i, ['smiley', 'bunga', 'bintang', 'stroberi', 'pita', 'hati'][i % 6], 64, { sticker: true }); }, foot: g => { foot('tangan', 72, '#4a4a68', { max: .7, df: 'tangan', ds: 27 })(g); const f = g.f, p = new Path2D(); p.moveTo(g.W * .24, f.y + f.h * .64); p.quadraticCurveTo(g.W * .5, f.y + f.h * .57, g.W * .76, f.y + f.h * .63); stroke(g, p, '#ff8fa8', 4); } }),
  T('capit', 'Mesin Capit', 'retro', 'try again!', { pad: { top: 30, foot: 30 }, bg: g => { const q = g.x; fill(g, '#ff76a8'); const C = ['#fff6b8', '#fff']; for (const x of [17, g.W / g.u - 17]) for (let y = 20, k = 0; y < g.H / g.u - 130; y += 38, k++) { paint(g, ell(x * g.u, y * g.u, 11 * g.u), '#e85790'); paint(g, ell(x * g.u, y * g.u, 8 * g.u), C[k % 2]); } }, win: round(26), back: photoBack('#c9f3ff', 9), frame: border('#fff', 3), over: (c, g, i) => { if (i < g.L.cols) { const q = g.x, x = c.x + c.w * .5, y = c.y - 12 * g.u, u = g.u; q.strokeStyle = '#8b93a8'; q.lineCap = 'round'; q.lineWidth = 7 * u; q.beginPath(); q.moveTo(x, y - 60 * u); q.lineTo(x, y + 6 * u); q.stroke(); paint(g, ell(x, y + 8 * u, 17 * u, 12 * u), '#aab3c9'); q.lineWidth = 6 * u; for (const d of [-1, 1]) { q.beginPath(); q.moveTo(x + d * 10 * u, y + 14 * u); q.quadraticCurveTo(x + d * 36 * u, y + 26 * u, x + d * 14 * u, y + 48 * u); q.stroke(); } } }, foot: g => { const N = ['beruang', 'kelinci', 'kodok', 'kucing', 'anakAyam', 'hantu'], n = Math.round(g.W / (70 * g.u)); for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) g.d(N[(i * 2 + k * 3 + (i >> 1)) % 6], (i + (k ? .5 : 0)) * g.W / n, g.H - (k ? 14 : 52) * g.u, 84, { rot: (g.r() - .5) * .6, ink: '#70304f' }); const f = g.f; text(g, g.title, g.W / 2, f.y + f.h * .24, 48, 'piksel', '#fff6b8', { max: g.W * .7, drop: '#c73d78' }); if (g.date) text(g, g.date, g.W / 2, f.y + f.h * .42, 18, 'piksel', '#fff', { max: g.W * .5 }); } }),
  T('idola', 'Kartu Idola', 'retro', 'MY BIAS', { bg: g => { const q = g.x, G = q.createLinearGradient(0, 0, g.W, g.H * .8); ['#ffd3f0', '#d5dcff', '#c6fbf0', '#fff6c4', '#ffd0e0', '#d9d0ff', '#c9f2ff'].forEach((k, i, a) => G.addColorStop(i / (a.length - 1), k)); fill(g, G); q.save(); q.globalAlpha = .4; q.fillStyle = '#fff'; for (let i = -6; i < 12; i++) { q.beginPath(); q.moveTo(i * 130 * g.u, 0); q.lineTo(i * 130 * g.u + 40 * g.u, 0); q.lineTo(i * 130 * g.u - g.H * .4 + 40 * g.u, g.H); q.lineTo(i * 130 * g.u - g.H * .4, g.H); q.fill(); } q.restore(); for (let i = 0; i < 22; i++) g.d('kilau', g.r() * g.W, g.r() * g.H, 14 + g.r() * 20, { col: ['#fff'], line: 0 }); }, win: round(20), back: photoBack('#ffffffcc', 8), over: (c, g, i) => { corner(c, g, i, 'bintang', 58, { sticker: true, col: ['#ff9fd6'] }); perch(c, g, i, ['hati', 'pita', 'mahkota', 'kilau'][i % 4], 62, { sticker: true, col: i % 4 === 0 ? ['#8fb4ff'] : [] }); }, foot: foot('gemuk', 70, '#8d6be0', { line: '#fff', lw: 12, max: .84 }) }),
  T('piksel', 'Game Saku', 'retro', 'PLAYER 1', { pad: { foot: 36, side: 8, top: 10 }, bg: g => { fill(g, '#bcb0f0'); const p = new Path2D(); p.roundRect(14 * g.u, 14 * g.u, g.W - 28 * g.u, g.H - 28 * g.u, 40 * g.u); stroke(g, p, '#a293e6', 7); }, win: round(6), back: (c, g) => { const m = grow(c, 12 * g.u), p = new Path2D(); p.roundRect(m.x, m.y, m.w, m.h, 14 * g.u); paint(g, p, '#4a4370'); }, over: (c, g, i) => { const q = g.x, s = 4.4 * g.u, H = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; for (let k = 0; k < 3; k++) { q.fillStyle = k < 3 - (i % 3) ? '#ff6f91' : '#ffffffa0'; H.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') q.fillRect(c.x + 14 * g.u + k * 9 * s + x * s, c.y + 14 * g.u + y * s, s + .4, s + .4); })); } }, foot: g => { const f = g.f, u = g.u, q = g.x, y = f.y + f.h * .5; q.fillStyle = '#4a4370'; for (const [w, h] of [[74, 25], [25, 74]]) { q.beginPath(); q.roundRect(g.W * .17 - w * u / 2, y - h * u / 2, w * u, h * u, 6 * u); q.fill(); } for (const [x, dy, k] of [[.79, 18, '#ff8fb4'], [.885, -16, '#ffd45e']]) { paint(g, ell(g.W * x, y + dy * u, 24 * u), '#8f80d8'); paint(g, ell(g.W * x, y + (dy - 3) * u, 22 * u), k); } text(g, g.title, g.W * .49, y - 14 * u, 34, 'piksel', '#4a4370', { max: g.W * .4 }); if (g.date) text(g, g.date, g.W * .49, y + 20 * u, 17, 'piksel', '#4a4370', { max: g.W * .4 }); } }),

  // ===== MUSIMAN =====
  T('natal', 'Rumah Jahe', 'musim', 'merry & cozy', { pad: { top: 40 }, bg: g => { fill(g, '#a8303f'); motif(g, 'kristal', 26, 84, { col: ['#c4525f'] }); const p = new Path2D(), n = Math.round(g.W / (60 * g.u)), s = g.W / n; p.moveTo(0, 0); p.lineTo(0, 16 * g.u); for (let i = 0; i < n; i++) p.quadraticCurveTo((i + .5) * s, (46 + (i % 2) * 22) * g.u, (i + 1) * s, 16 * g.u); p.lineTo(g.W, 0); paint(g, p, '#fff'); }, win: round(24), back: photoBack('#fff6e8', 9), frame: (c, g, p) => { g.x.save(); g.x.setLineDash([16 * g.u, 14 * g.u]); stroke(g, p, '#d8434f', 7); g.x.restore(); }, over: (c, g, i) => perch(c, g, i, ['jahe', 'cemara', 'tongkat', 'salju'][i % 4], 92, { ink: '#5a2426' }), foot: g => { foot('gemuk', 56, '#fff6e8', { max: .56 })(g); footDuo(g, 'jahe', 'cemara', 86, { ink: '#5a2426' }); } }),
  T('salju', 'Penguin Salju', 'musim', 'let it snow', { pad: { foot: 14 }, bg: g => { grad(g, '#b9d9f7', '#dcecfb', '#f5f0ff'); for (let i = 0; i < 90; i++) paint(g, ell(g.r() * g.W, g.r() * g.H, (2 + g.r() * 5) * g.u), '#fff'); for (let i = 0; i < 12; i++) g.d('kristal', g.r() * g.W, g.r() * g.H, 34, { col: ['#fff'] }); }, win: round(50), back: photoBack('#fff', 9), frame: border('#8db9e6', 3), over: (c, g, i) => perch(c, g, i, ['penguin', 'salju'][i % 2], 88, { ink: '#37486f', rot: 0 }), foot: g => { const p = new Path2D(); p.moveTo(0, g.H); p.lineTo(0, g.H - 62 * g.u); p.bezierCurveTo(g.W * .3, g.H - 110 * g.u, g.W * .6, g.H - 20 * g.u, g.W, g.H - 74 * g.u); p.lineTo(g.W, g.H); paint(g, p, '#fff'); foot('gemuk', 56, '#4d86c6', { y: .42, line: '#fff', lw: 14, max: .56 })(g); footDuo(g, 'penguin', 'cemara', 92, { ink: '#37486f' }); } }),
  T('hantu', 'Hantu Boo', 'musim', 'boo-tiful', { bg: g => { checker(g, '#ffd9b0', '#ffc689', 50); }, win: (c, g) => { const k = 10 * g.u; return scallop(c.x + k, c.y + k, c.w - 2 * k, c.h - 2 * k, 22 * g.u); }, back: photoBack('#5d4a86', 8), over: (c, g, i) => { perch(c, g, i, 'hantu', 92, { ink: '#4b3a70', rot: 0, col: [['#fff', '#e6d9ff', '#fff', '#ffe0ea'][i % 4]] }); corner(c, g, i, i % 2 ? 'bintang' : 'bulan', 52, { ink: '#4b3a70' }); }, foot: g => { foot('gemuk', 62, '#5d4a86', { line: '#fff3e2', lw: 14, max: .56 })(g); footDuo(g, 'hantu', 'lolipop', 84, { ink: '#4b3a70' }, { col: ['#ff9c4f'] }); } }),
  T('kawung', 'Kawung Pastel', 'musim', 'cantiknya Nusantara', { bg: g => { fill(g, '#6f4a3a'); const n = Math.round(g.W / (66 * g.u)), s = g.W / n; for (let y = 0; y < g.H + s; y += s) for (let x = 0; x < g.W + s; x += s) { for (let a = 0; a < 4; a++) { const t = a * Math.PI / 2 + Math.PI / 4, k = s * .355; paint(g, ell(x + Math.cos(t) * k, y + Math.sin(t) * k, s * .3, s * .17, t), '#f6dcae'); paint(g, ell(x + Math.cos(t) * k, y + Math.sin(t) * k, s * .13, s * .035, t), '#b97a4f'); } paint(g, ell(x, y, s * .05), '#ffb3a3'); } }, win: round(20), back: photoBack('#fff6e6', 11), frame: border('#b97a4f', 4), over: (c, g, i) => { const l = i % 2 ? c.x + 16 * g.u : c.x + c.w - 16 * g.u, d = i % 2 ? 1 : -1; g.d('bunga', l, c.y + c.h - 18 * g.u, 70, { col: ['#fff', '#ffd45e'], ink: '#8a5a44' }); g.d('bunga', l + d * 48 * g.u, c.y + c.h + 2 * g.u, 44, { col: ['#ffc1c9', '#fff0a8'], ink: '#8a5a44' }); }, foot: g => { const f = g.f, p = new Path2D(); p.roundRect(g.W * .1, f.y + f.h * .17, g.W * .8, f.h * .66, 24 * g.u); paint(g, p, '#fff6e6'); stroke(g, p, '#b97a4f', 4); foot('tangan', 50, '#7a4a34', { y: .42, dy: .69, max: .7 })(g); } }),

  // ===== POLOS =====
  T('putih', 'Putih Bersih', 'polos', 'us, today', { win: round(4), bg: g => fill(g, '#fffefb'), foot: foot('tangan', 58, '#3a3238', { max: .8 }) }),
  T('hitam', 'Hitam Studio', 'polos', 'four cuts', { win: round(4), bg: g => fill(g, '#1d1a1c'), foot: foot('bulat', 44, '#fff', { max: .8, dc: '#b8b0b4' }) }),
  T('mentega', 'Kuning Mentega', 'polos', 'butter baby', { win: round(28), bg: g => fill(g, '#ffeaa0'), foot: foot('gemuk', 56, '#e0483e', { max: .8 }) }),
  T('langit', 'Biru Langit', 'polos', 'blue sky', { win: round(28), bg: g => fill(g, '#bfe0ff'), over: (c, g, i) => { if (i === 0) corner(c, g, 1, 'awan', 62, { ink: '#4c82bd' }); }, foot: foot('gemuk', 56, '#2f6fb5', { max: .8 }) }),
];
export const themeById = id => THEMES.find(t => t.id === id) || THEMES[0];

/** Hitung posisi jendela foto untuk tema + layout. */
export function cellsOf(theme, layoutId) {
  const L = LAYOUTS[layoutId], p = theme.pad || {}, u = L.u, top = L.top + (p.top || 0) * u, side = L.side + (p.side || 0) * u * .8, gap = L.gap + (p.gap || 0) * u, footH = L.foot + (p.foot || 0) * u, ct = (p.cellTop || 0) * u;
  const w = (L.W - 2 * side - gap * (L.cols - 1)) / L.cols, h = (L.H - top - footH - gap * (L.rows - 1)) / L.rows;
  return { footH, cells: [...Array(L.cols * L.rows)].map((_, i) => ({ i, x: side + (i % L.cols) * (w + gap), y: top + Math.floor(i / L.cols) * (h + gap) + ct, w, h: h - ct })) };
}
const dim = s => [s.videoWidth || s.naturalWidth || s.width, s.videoHeight || s.naturalHeight || s.height];
function cover(ctx, src, c) { const [w, h] = dim(src), k = Math.max(c.w / w, c.h / h), sw = c.w / k, sh = c.h / k; ctx.drawImage(src, (w - sw) / 2, (h - sh) * .42, sw, sh, c.x, c.y, c.w, c.h); }

// Lapisan bawah/atas disimpan supaya ekspor live frame tidak menggambar ulang hiasan.
export function renderLayers(themeId, layoutId, width, opt = {}) {
  const theme = themeById(themeId), L = LAYOUTS[layoutId], k = width / L.W, mk = () => { const c = document.createElement('canvas'); c.width = Math.round(L.W * k); c.height = Math.round(L.H * k); const x = c.getContext('2d'); x.scale(k, k); return [c, x]; };
  const [under, ux] = mk(), [over, ox] = mk(), { cells, footH } = cellsOf(theme, layoutId);
  const g = { x: ux, W: L.W, H: L.H, u: L.u, k, L, r: rng(theme.id.length * 977 + theme.id.charCodeAt(0) * 31), title: (opt.caption || '').trim() || theme.title, date: opt.date || '', f: { x: L.W / 2, y: L.H - footH, h: footH } };
  g.d = (n, x, y, s, o) => doodle(g.x, n, x, y, s * g.u, o);
  const paths = cells.map(c => theme.win(c, g)), rot = c => theme.tilt ? (c.i % 2 ? 1 : -1) * theme.tilt : 0;
  const inCell = (c, fn) => { g.x.save(); const r = rot(c); if (r) { g.x.translate(c.x + c.w / 2, c.y + c.h / 2); g.x.rotate(r); g.x.translate(-c.x - c.w / 2, -c.y - c.h / 2); } fn(); g.x.restore(); };
  theme.bg(g); cells.forEach((c, i) => inCell(c, () => theme.back?.(c, g, paths[i], i)));
  g.x.save(); theme.foot(g); g.x.restore();
  g.x = ox; cells.forEach((c, i) => inCell(c, () => { theme.frame?.(c, g, paths[i], i); theme.over?.(c, g, i, paths[i]); }));
  return { under, over, cells, paths, k, rot, W: under.width, H: under.height };
}
export function compose(ctx, lay, photos) {
  ctx.drawImage(lay.under, 0, 0); ctx.save(); ctx.scale(lay.k, lay.k);
  lay.cells.forEach((c, i) => { ctx.save(); const r = lay.rot(c); if (r) { ctx.translate(c.x + c.w / 2, c.y + c.h / 2); ctx.rotate(r); ctx.translate(-c.x - c.w / 2, -c.y - c.h / 2); } ctx.clip(lay.paths[i]); if (photos[i]) cover(ctx, photos[i], c); else { ctx.fillStyle = '#e9dfe6'; ctx.fillRect(c.x, c.y, c.w, c.h); } ctx.restore(); });
  ctx.restore(); ctx.drawImage(lay.over, 0, 0);
}
export function renderFrame(themeId, layoutId, photos, width, opt) {
  const lay = renderLayers(themeId, layoutId, width, opt), c = document.createElement('canvas'); c.width = lay.W; c.height = lay.H; compose(c.getContext('2d'), lay, photos); return c;
}

/** Foto contoh (tokoh doodle) untuk pratinjau galeri. */
let samples;
export function samplePhotos() {
  if (samples) return samples;
  const S = [['kucing', '#ffe0ec', 'beruang'], ['kelinci', '#dcecff', 'anakAyam'], ['beruang', '#fff2c9', 'kodok'], ['hantu', '#e3f5dc', 'kucing'], ['anakAyam', '#eee0ff', 'kelinci'], ['kodok', '#ffe6d5', 'penguin']];
  return samples = S.map(([a, col, b], i) => { const c = document.createElement('canvas'); c.width = 480; c.height = 400; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 480, 400); x.fillStyle = '#ffffff80'; for (let k = 0; k < 12; k++) { x.beginPath(); x.arc((k * 137) % 480, (k * 91) % 400, 12, 0, TAU); x.fill(); } doodle(x, a, 165, 232 + (i % 2) * 12, 215, { rot: -.07 }); doodle(x, b, 322, 250 - (i % 2) * 14, 195, { rot: .09 }); return c; });
}
export const fontsReady = () => Promise.allSettled([...Object.entries(FONT).map(([k, f]) => document.fonts.load(`${WEIGHT[k]} 40px ${f}`)), document.fonts.load('400 20px "Space Mono"'), document.fonts.load('400 20px "Playfair Display"'), ...ihcReady]);
