// Foto biasa → lapisan depan (orang) + latar yang lubangnya ditambal, plus gaya clay/kartun. Semua di perangkat.
import { FilesetResolver, ImageSegmenter } from '../vendor/mediapipe/vision_bundle.js';
import { doodle } from './doodles.js';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }, ctx = c => c.getContext('2d', { willReadFrequently: true });
export const GAYA = { asli: 'Asli', clay: 'Clay', kartun: 'Kartun', stiker: 'Stiker' };
let seg; async function segmenter() {
  seg ??= (async () => { const f = await FilesetResolver.forVisionTasks(new URL('../vendor/mediapipe/wasm', import.meta.url).href); return ImageSegmenter.createFromOptions(f, { baseOptions: { modelAssetPath: new URL('../vendor/mediapipe/selfie_segmenter.tflite', import.meta.url).href, delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false }); })().catch(e => { seg = null; throw e; }); return seg;
}
const halus = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Perkecil ke sisi terpanjang maks. */
export function muat(src, maks = 1280) { const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, k = Math.min(1, maks / Math.max(w, h)), c = mk(w * k, h * k); ctx(c).drawImage(src, 0, 0, c.width, c.height); return c; }
async function topengOrang(img) {
  const s = await segmenter(), kecil = muat(img, 512), r = s.segment(kecil), m = r.confidenceMasks[0], d = m.getAsFloat32Array(), c = mk(m.width, m.height), x = ctx(c), im = x.createImageData(c.width, c.height); let n = 0;
  for (let i = 0; i < d.length; i++) { const a = halus(.35, .75, d[i]); n += a; im.data[i * 4 + 3] = a * 255; } x.putImageData(im, 0, 0); r.close?.(); return { c, isi: n / d.length };
}
/** Tanpa orang: anggap bagian tengah lebih dekat. */
function topengTengah(img) { const c = mk(256, 256), x = ctx(c), g = x.createRadialGradient(0, 0, 70, 0, 0, 116); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.translate(128, 140); x.scale(.82, 1); x.fillStyle = g; x.fillRect(-300, -300, 600, 600); return c; }
/** Tambal lubang: piramida gambar kecil mengisi dari warna sekitarnya. */
function tambal(img, topeng) {
  const w = img.width, h = img.height, b = mk(w, h), x = ctx(b); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'destination-out'; const g = w * .018; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.drawImage(topeng, Math.cos(a) * g, Math.sin(a) * g, w, h); } x.drawImage(topeng, 0, 0, w, h);
  const tk = [b]; while (Math.max(tk.at(-1).width, tk.at(-1).height) > 3) { const a = tk.at(-1), c = mk(a.width / 2, a.height / 2); ctx(c).drawImage(a, 0, 0, c.width, c.height); tk.push(c); }
  const o = mk(w, h), y = ctx(o); y.imageSmoothingQuality = 'high'; for (const c of tk.reverse()) for (let k = 0; k < (c === b ? 1 : 3); k++) y.drawImage(c, 0, 0, w, h); return o;
}
/** Kuwahara memakai tabel jumlah: area rata, tepi tetap tajam. */
function kuwahara(src, r) {
  const w = src.width, h = src.height, x = ctx(src), im = x.getImageData(0, 0, w, h), d = im.data, W = w + 1, S = [0, 1, 2, 3].map(() => new Float64Array(W * (h + 1)));
  for (let y = 0; y < h; y++) { const s = [0, 0, 0, 0]; for (let i = 0; i < w; i++) { const p = (y * w + i) * 4, l = d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11; s[0] += d[p]; s[1] += d[p + 1]; s[2] += d[p + 2]; s[3] += l * l; const q = (y + 1) * W + i + 1; for (let k = 0; k < 4; k++) S[k][q] = S[k][q - W] + s[k]; } }
  const o = x.createImageData(w, h), q = (k, x0, y0, x1, y1) => S[k][y1 * W + x1] - S[k][y0 * W + x1] - S[k][y1 * W + x0] + S[k][y0 * W + x0];
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { let best = 1e18, R, G, B; for (let k = 0; k < 4; k++) { const x0 = Math.max(0, k & 1 ? i : i - r), x1 = Math.min(w, (k & 1 ? i + r : i) + 1), y0 = Math.max(0, k & 2 ? y : y - r), y1 = Math.min(h, (k & 2 ? y + r : y) + 1), n = (x1 - x0) * (y1 - y0), a = q(0, x0, y0, x1, y1) / n, b = q(1, x0, y0, x1, y1) / n, c = q(2, x0, y0, x1, y1) / n, l = a * .3 + b * .59 + c * .11, v = q(3, x0, y0, x1, y1) / n - l * l; if (v < best) { best = v; R = a; G = b; B = c; } } const p = (y * w + i) * 4; o.data[p] = R; o.data[p + 1] = G; o.data[p + 2] = B; o.data[p + 3] = 255; }
  return o;
}
export function gayakan(img, gaya) {
  if (gaya === 'asli' || gaya === 'stiker') return img; const c = muat(img, 1000), w = c.width, h = c.height, clay = gaya === 'clay', r = Math.round(w / (clay ? 230 : 300)) + 2; let im = kuwahara(c, r); const t = mk(w, h); ctx(t).putImageData(im, 0, 0); im = kuwahara(t, Math.max(2, r - 2)); const hl = mk(w * .6, h * .6), hx = ctx(hl); ctx(t).putImageData(im, 0, 0); hx.imageSmoothingQuality = 'high'; hx.drawImage(t, 0, 0, hl.width, hl.height); ctx(t).drawImage(hl, 0, 0, w, h); im = ctx(t).getImageData(0, 0, w, h); // sudut kotak dihaluskan
  const d = im.data, L = new Float32Array(w * h), sat = clay ? 1.22 : 1.35; for (let i = 0; i < L.length; i++) { const p = i * 4, l = d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11; L[i] = l; for (let k = 0; k < 3; k++) d[p + k] = l + (d[p + k] - l) * sat + (clay ? 10 : 4); }
  // clay: terang gambar dianggap tinggi permukaan, lalu disinari dari kiri atas dan diberi bekas jari
  const buf = new Float32Array(L), bl = clay ? 5 : 1; for (let k = 0; k < bl; k++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; buf[i] = (buf[i - 1] + buf[i + 1] + buf[i - w] + buf[i + w] + buf[i]) / 5; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, p = i * 4, gx = buf[i + 1] - buf[i - 1], gy = buf[i + w] - buf[i - w]; let a; if (clay) { const u = x / w * 9, v = y / w * 9, jari = Math.sin((u * 1.1 + Math.sin(v * 1.3) * 1.2) * 15 + Math.sin(u * .7 + v) * 4) * Math.max(0, Math.sin(u * 1.9) * Math.sin(v * 2.3)) * 5; a = Math.max(-46, Math.min(52, (gx + gy) * 2.4)) + jari; } else { const e = Math.hypot(gx, gy); a = -Math.min(120, Math.max(0, e - 14) * 5); } d[p] += a; d[p + 1] += a; d[p + 2] += a * .95; }
  ctx(t).putImageData(im, 0, 0); const o = mk(img.width, img.height), z = ctx(o); z.imageSmoothingQuality = 'high'; z.drawImage(t, 0, 0, o.width, o.height); return o;
}
/** Hasil: {depan, belakang, pusat (0..1), orang}. topeng opsional untuk gambar contoh. */
export async function pisahkan(img, topeng) {
  let orang = true; if (!topeng) { const t = await topengOrang(img); topeng = t.c; if (t.isi < .02) { orang = false; topeng = topengTengah(img); } }
  const k = muat(topeng, 64), d = ctx(k).getImageData(0, 0, k.width, k.height).data; let sx = 0, n = 0; for (let i = 0; i < d.length / 4; i++) { sx += (i % k.width) * d[i * 4 + 3]; n += d[i * 4 + 3]; } return { img, topeng, orang, pusat: n ? sx / n / k.width : .5 };
}
export function lapisan({ img, topeng, pusat, orang }, gaya) {
  const g = gayakan(img, gaya), w = img.width, h = img.height, depan = mk(w, h), x = ctx(depan); x.imageSmoothingQuality = 'high'; x.drawImage(topeng, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.drawImage(g, 0, 0);
  if (gaya === 'stiker' && orang) { const s = mk(w, h), y = ctx(s), r = w * .013; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; y.drawImage(topeng, Math.cos(a) * r, Math.sin(a) * r, w, h); } y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'source-over'; y.drawImage(depan, 0, 0); return { depan: s, belakang: tambal(g, topeng), pusat }; }
  return { depan, belakang: tambal(g, topeng), pusat };
}
/** Gambar contoh: kucing dan teman di taman, dengan topeng pasti. */
export function contoh() {
  const W = 900, H = 1600, a = mk(W, H), x = ctx(a), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd0ff'); g.addColorStop(.6, '#ffe3ef'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const [n, px, py, s] of [['awan', 170, 210, 250], ['awan', 730, 330, 300], ['awan', 420, 480, 170]]) doodle(x, n, px, py, s); x.fillStyle = '#a9dc8c'; x.beginPath(); x.ellipse(200, 1370, 700, 420, 0, 0, 7); x.fill(); x.fillStyle = '#86c973'; x.beginPath(); x.ellipse(800, 1560, 800, 460, 0, 0, 7); x.fill(); for (const [px, py, s] of [[90, 1080, 120], [250, 1010, 90], [790, 1150, 130], [660, 1060, 90], [860, 1330, 150], [70, 1330, 150]]) doodle(x, 'bunga', px, py, s);
  const t = mk(W, H), y = ctx(t); doodle(y, 'kucing', 400, 1060, 620, { rot: -.05 }); doodle(y, 'anakAyam', 690, 1330, 330, { rot: .08 }); x.drawImage(t, 0, 0); const m = ctx(t), d = m.getImageData(0, 0, W, H); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 90 ? 255 : d.data[i]; m.putImageData(d, 0, 0); return { img: a, topeng: t, orang: true, pusat: .5 };
}
