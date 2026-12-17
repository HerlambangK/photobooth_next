// Bentuk 3D: awan titik untuk mode partikel + geometri permen untuk mode lain.
import * as T from '../vendor/three/three.module.js';
export const N = 15000;
const R = Math.random, TAU = Math.PI * 2, hex = h => new T.Color(h).convertLinearToSRGB().toArray();
const dir = () => { const z = R() * 2 - 1, a = R() * TAU, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function cloud(fn) { const pos = new Float32Array(N * 3), col = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const [p, c] = fn(i / N, i); pos.set(p, i * 3); col.set(c, i * 3); } return { pos, col }; }
// Pilih bagian sesuai bobot: [[bobot, () => [titik, warna]], ...]
const parts = (...list) => { const sum = list.reduce((s, l) => s + l[0], 0); return () => { let t = R() * sum; for (const [w, f] of list) if ((t -= w) <= 0) return f(); return list[0][1](); }; };
const blob = (cx, cy, cz, rx, ry, rz, a, b, rot = 0) => () => { const d = dir(), k = .97 + R() * .05, x = d[0] * rx * k, y = d[1] * ry * k, c = Math.cos(rot), s = Math.sin(rot); return [[cx + x * c - y * s, cy + x * s + y * c, cz + d[2] * rz * k], mix(hex(a), hex(b), d[1] * .5 + .5)]; };
const front = (cx, cy, rx, ry, rz, hx, hy, hr, a) => () => { const t = R() * TAU, q = Math.sqrt(R()) * hr, x = hx + Math.cos(t) * q, y = hy + Math.sin(t) * q * 1.2, e = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2; return [[x, y, rz * Math.sqrt(Math.max(0, e)) + .03], hex(a)]; };
const line = (a, b, col) => () => [mix(a, b, R()).map(v => v + (R() - .5) * .012), hex(col)];

function heart3(d) { // permukaan hati implisit, dicari dengan bagi-dua
  let lo = 0, hi = 1.6; const f = s => { const x = d[0] * s, y = d[2] * s, z = d[1] * s, q = x * x + 2.25 * y * y + z * z - 1; return q * q * q - x * x * z * z * z - .1125 * y * y * z * z * z; };
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return d.map(v => v * lo * .92);
}
const face = (cx, cy, rx, ry, rz, ey, gap, eye, blush) => [
  [.9, front(cx, cy, rx, ry, rz, -gap, ey, .085, eye)], [.9, front(cx, cy, rx, ry, rz, gap, ey, .085, eye)],
  [.7, front(cx, cy, rx, ry, rz, -gap * 1.6, ey - .2, .11, blush)], [.7, front(cx, cy, rx, ry, rz, gap * 1.6, ey - .2, .11, blush)],
  [.45, () => { const t = R() * Math.PI, s = R() < .5 ? -1 : 1, x = s * .07 + Math.cos(t) * .07, y = ey - .16 - Math.sin(t) * .06, e = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2; return [[x, y, rz * Math.sqrt(Math.max(0, e)) + .03], hex(eye)]; }]];

const wing = (cx, cy, rx, ry, rot, a, b) => { const s = R() < .5 ? -1 : 1, t = R() * TAU, r = R(), q = r < .3 ? .95 + R() * .05 : r < .42 ? .6 + R() * .04 : Math.sqrt(R()), x = Math.cos(t) * rx * q, y = Math.sin(t) * ry * q, X = cx + x * Math.cos(rot) - y * Math.sin(rot), Y = cy + x * Math.sin(rot) + y * Math.cos(rot); return [[s * Math.max(.04, X), Y, X * .35], mix(hex(a), hex(b), q)]; };
export const CLOUDS = {
  galaksi: ['Galaksi', () => cloud(parts([5.2, () => { const l = Math.floor(R() * 4), r = .1 + R() ** .75 * 1.5, g = () => R() + R() + R() - 1.5, a = l * TAU / 4 + r * 2.9 + g() * .26, s = .03 + .05 * r; return [[Math.cos(a) * r + g() * s, g() * .07 * (1.5 - r * .6), Math.sin(a) * r + g() * s], r < .7 ? mix(hex('#ffd9a0'), hex('#ff5fb0'), r / .7) : mix(hex('#b06bff'), hex('#37a6ff'), (r - .7) / .9)]; }], [1.7, () => { const d = dir(), k = R() ** 1.8 * .34; return [[d[0] * k, d[1] * k * .7, d[2] * k], mix(hex('#fff2d0'), hex('#ffb36b'), k * 2.6)]; }], [1.5, () => { const d = dir(), k = .8 + R() * 1.5; return [d.map(v => v * k), mix(hex('#8fb8ff'), hex('#ffffff'), R())]; }]))],
  hati: ['Hati', () => cloud(() => { const p = heart3(dir()), q = R() < .15 ? R() ** .4 : 1; return [p.map(v => v * q), mix(hex('#ff1262'), hex('#ff86bd'), p[1] * .5 + .5)]; })],
  kucing: ['Kucing', () => cloud(parts([9, blob(0, -.05, 0, .92, .76, .66, '#ff6a14', '#ffb347')], ...[-1, 1].map(s => [1.7, () => { const t = R(), a = R() * TAU, w = (1 - t) * .27; return [[s * (.58 + t * .12) + Math.cos(a) * w, .48 + t * .55, Math.sin(a) * w * .55], mix(hex('#ffb45c'), hex('#ff86a8'), t)]; }]), ...face(0, -.05, .92, .76, .66, .02, .3, '#ffffff', '#ff4f8b'), ...[-1, 1].flatMap(s => [-.2, -.09, .02].map(y => [.18, line([s * .72, y - .06, .42], [s * 1.28, y * 1.8 + .06, .34], '#fff3d6')]))))],
  kelinci: ['Kelinci', () => cloud(parts([8, blob(0, -.32, 0, .78, .66, .6, '#ff6fb5', '#ffd0ec')], ...[-1, 1].map(s => [2.2, blob(s * .3, .72, -.02, .17, .56, .13, '#ff6fb5', '#ffd0ec', -s * .14)]), ...[-1, 1].map(s => [.8, blob(s * .3, .72, .08, .07, .4, .06, '#ff5fa2', '#ff8fc0', -s * .14)]), ...face(0, -.32, .78, .66, .6, -.26, .26, '#c04bff', '#ff4f8b')))],
  saturnus: ['Saturnus', () => cloud(parts([5, () => { const d = dir(), b = Math.sin(d[1] * 9) * .5 + .5; return [d.map(v => v * .62), mix(hex('#ff4fa8'), hex('#ffc23d'), b)]; }], [5, () => { const a = R() * TAU, k = R(), r = .86 + k * .56, gap = k > .46 && k < .54 ? .06 : 0; return [[Math.cos(a) * (r + gap), Math.sin(a) * r * .3 + (R() - .5) * .02, Math.sin(a) * (r + gap)], mix(hex('#38b6ff'), hex('#a35cff'), k)]; }]))],
  bunga: ['Bunga', () => cloud(parts([10, () => { const k = Math.floor(R() * 5), a = k / 5 * TAU + Math.PI / 2, t = R() * TAU, q = R() < .3 ? 1 : Math.sqrt(R()), u = .62 + Math.cos(t) * q * .46, w = Math.sin(t) * q * .37, z = (u - .2) ** 2 * .42 - .1 + w * w * .5; return [[Math.cos(a) * u - Math.sin(a) * w, Math.sin(a) * u + Math.cos(a) * w, z + k * .012], mix(hex('#ff2f86'), hex('#ffa9d2'), Math.min(1, u))]; }], [1.8, () => { const d = dir(); return [[d[0] * .2, d[1] * .2, .08 + Math.abs(d[2]) * .14], mix(hex('#ffb300'), hex('#ffe45c'), R())]; }]))],
  pita: ['Pita', () => cloud(parts(...[-1, 1].flatMap(s => [[4, () => { const a = R() * TAU, w = R() * 2 - 1, r = .5 + .5 * Math.cos(a), x = r * .98; return [[s * (x + .08), Math.sin(a) * .42 * (.35 + x * .7) + x * .12, w * (.1 + x * .26)], mix(hex('#ff1f78'), hex('#ff8fc2'), Math.abs(w))]; }], [1.8, () => { const t = R(), w = (R() * 2 - 1) * (.07 + t * .13); return [[s * (.06 + t * .42) + w, -.1 - t * .86 + (t > .85 ? Math.abs(w) * .7 : 0), .06 * Math.sin(t * 6)], mix(hex('#ff2f82'), hex('#ff9ccb'), t)]; }]]), [1, blob(0, .02, 0, .16, .18, .18, '#ff3f86', '#ff9cc5')]))],
  bintang: ['Bintang', () => cloud(() => { const a = R() * TAU, B = Math.PI / 5; let th = ((a - Math.PI / 2) % (2 * B) + 2 * B) % (2 * B); if (th > B) th = 2 * B - th; const e = Math.min(1.02, 1.14 * .58 * Math.sin(B) / (1.14 * Math.sin(th) + .58 * Math.sin(B - th))), k = Math.sqrt(R()), z = .4 * Math.pow(Math.max(0, 1 - k * k), .6) * (R() < .5 ? -1 : 1); return [[Math.cos(a) * e * k, Math.sin(a) * e * k, z], mix(hex('#ff9a1f'), hex('#ffe04d'), Math.sin(a) * e * k * .5 + .5)]; })],
  kupu: ['Kupu-kupu', () => cloud(parts([6, () => wing(.6, .42, .58, .38, .62, '#6a4dff', '#ff7ad9')], [3.6, () => wing(.44, -.36, .4, .28, -.7, '#ff5fb8', '#ffc46b')], [.35, blob(0, 0, .02, .05, .42, .05, '#c9a4ff', '#ffe9a8')], ...[-1, 1].map(s => [.12, () => { const t = R(); return [[s * (.03 + t * t * .26), .4 + t * .34, .02], hex('#ffe9a8')]; }])))],
};
/** Tulisan bebas jadi partikel. */
export function textCloud(str) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 300; const x = c.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 230; x.font = `${s}px "Bagel Fat One"`; const w = x.measureText(str).width; if (w > 860) { s *= 860 / w; x.font = `${s}px "Bagel Fat One"`; } x.fillStyle = '#000'; x.fillText(str, 450, 150);
  const d = x.getImageData(0, 0, 900, 300).data, on = []; for (let y = 0; y < 300; y += 2) for (let i = 0; i < 900; i += 2) if (d[(y * 900 + i) * 4 + 3] > 128) on.push([i, y]);
  if (!on.length) return CLOUDS.hati[1](); const k = Math.min(1 / 290, 1.5 / (Math.min(w, 860)) * 1.5);
  return cloud(() => { const [i, y] = on[Math.floor(R() * on.length)]; return [[(i - 450 + R() * 2) * k, (150 - y + R() * 2) * k, (R() - .5) * .22], mix(hex('#ff2f92'), hex('#3f9dff'), i / 900)]; });
}

// ---------- geometri permen ----------
const ext = (shape, depth = .28, bevel = .16) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 7, curveSegments: 22 }); g.center(); const s = new T.Box3().setFromBufferAttribute(g.attributes.position).getSize(new T.Vector3()); g.scale(2 / s.x, 2 / s.x, 2 / s.x); return g; };
export function candy() {
  const h = new T.Shape(); h.moveTo(0, -.8); h.bezierCurveTo(-1.35, .1, -.95, .95, -.45, .85); h.bezierCurveTo(-.18, .8, 0, .6, 0, .42); h.bezierCurveTo(0, .6, .18, .8, .45, .85); h.bezierCurveTo(.95, .95, 1.35, .1, 0, -.8);
  const s = new T.Shape(), pt = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .52 : 1; pt.push([Math.cos(a) * r, Math.sin(a) * r]); } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s.moveTo(...m(pt[9], pt[0])); pt.forEach((p, i) => s.quadraticCurveTo(...p, ...m(p, pt[(i + 1) % 10])));
  const f = new T.Shape(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, r = .62 + .34 * Math.abs(Math.cos(a * 2.5)) ** .8; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  return { hati: ext(h), bintang: ext(s), bunga: ext(f, .16, .13) };
}
