// Filter foto tingkat piksel (sama di semua browser) dan ekspor.
import { compose } from './frames.js';
const lerp = (a, b, t) => a + (b - a) * t, curve = (v, c) => 128 + (v - 128) * c;
export const FILTERS = {
  asli: ['Asli', null],
  cerah: ['Cerah Lembut', (r, g, b) => [lerp(r, 255, .13) + 3, lerp(g, 255, .12), lerp(b, 255, .12) + 2]],
  peach: ['Peachy', (r, g, b) => [r * 1.06 + 14, g * .99 + 9, b * .94 + 8]],
  pink: ['Pipi Pink', (r, g, b) => [lerp(r, 255, .12) + 8, lerp(g, 214, .12), lerp(b, 238, .16) + 4]],
  sejuk: ['Sejuk', (r, g, b) => [r * .95 + 5, g * 1.0 + 8, b * 1.05 + 14]],
  y2k: ['Digicam', (r, g, b) => [curve(r, 1.22) + 14, curve(g, 1.2) + 10, curve(b, 1.14) + 20], 12, .22],
  film: ['Film Hangat', (r, g, b) => [curve(r, .9) + 17, curve(g, .9) + 8, curve(b, .8) + 2], 20, -.3],
  bw: ['Hitam Putih', (r, g, b) => { const v = curve(r * .34 + g * .54 + b * .12, 1.16) + 12; return [v, v, v]; }, 10, -.12],
  sepia: ['Tempo Dulu', (r, g, b) => { const v = r * .34 + g * .54 + b * .12; return [v * .94 + 36, v * .86 + 24, v * .7 + 14]; }, 16, -.25],
};
/** noise: bintik film; vig: negatif = tepi gelap, positif = tengah terang seperti flash. */
export function filtered(src, name) {
  const [, fn, noise = 0, vig = 0] = FILTERS[name]; if (!fn) return src; const c = document.createElement('canvas'), w = c.width = src.width, h = c.height = src.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0, p = 0; i < d.length; i += 4, p++) { let [r, g, b] = fn(d[i], d[i + 1], d[i + 2]), a = noise ? (Math.random() - .5) * noise * 2 : 0; if (vig) { const u = (p % w) / w - .5, v = Math.floor(p / w) / h - .5, q = u * u + v * v; a += vig < 0 ? vig * 255 * Math.max(0, q - .08) : vig * 110 * Math.max(0, .3 - q); } d[i] = r + a; d[i + 1] = g + a; d[i + 2] = b + a; }
  x.putImageData(im, 0, 0); return c;
}
export function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
export const toBlob = (c, type = 'image/png') => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Gambar gagal dibuat')), type));
const MIME = suara => (suara ? ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4D0028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'] : ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']).find(t => window.MediaRecorder?.isTypeSupported(t));
export const canVideo = () => !!MIME() && !!HTMLCanvasElement.prototype.captureStream;
/** suara: MediaStreamTrack opsional (Studio 3D). */
export function recorder(canvas, fps = 30, suara = null) {
  const type = MIME(suara), st = canvas.captureStream(fps); if (suara) st.addTrack(suara.clone()); const rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: suara ? 14e6 : 9e6 }), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data); const done = new Promise((ok, no) => { rec.onstop = () => { st.getTracks().forEach(t => t.stop()); ok({ blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.includes('mp4') ? 'mp4' : 'webm' }); }; rec.onerror = e => no(e.error || new Error('Rekaman gagal')); }); rec.start(250);
  return { stop: () => { if (rec.state !== 'inactive') rec.stop(); return done; } };
}
/** Live frame: semua klip diputar bolak-balik di dalam frame, direkam sebagai video. */
export async function liveFrame(lay, clips, drawTop, onProgress) {
  const c = document.createElement('canvas'); c.width = lay.W & ~1; c.height = lay.H & ~1; const x = c.getContext('2d'), n = Math.max(...clips.map(k => k.length)), span = Math.max(1, 2 * n - 2), fps = 12, total = Math.max(span, 48);
  const draw = i => { const j = i % span; compose(x, lay, clips.map(k => k[Math.min(k.length - 1, j < n ? j : span - j)])); drawTop(x, c.width, c.height); };
  draw(0); const r = recorder(c, 24), t0 = performance.now(); for (let i = 0; i < total; i++) { draw(i); onProgress(i / total); const wait = t0 + (i + 1) * 1000 / fps - performance.now(); await new Promise(ok => setTimeout(ok, Math.max(0, wait))); } return r.stop();
}
