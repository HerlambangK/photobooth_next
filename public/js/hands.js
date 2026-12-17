// Pelacak tangan (MediaPipe, berjalan lokal) + pembaca gestur.
import { FilesetResolver, HandLandmarker } from '../vendor/mediapipe/vision_bundle.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TIPS = [4, 8, 12, 16, 20];

/** Baca gestur dari 21 titik (x,y,z satuan setara, y ke bawah). Fungsi murni, diuji di dev/uji.html. */
export function readHand(p) {
  const size = Math.max(1e-4, (D(p[0], p[9]) + D(p[0], p[5]) + D(p[0], p[17])) / 3);
  const reach = [8, 12, 16, 20].map(t => D(p[t], p[0]) / size);
  const ext = [8, 12, 16, 20].map(t => D(p[t], p[0]) > D(p[t - 2], p[0]) * 1.12);
  const curl = [8, 12, 16, 20].map(t => D(p[t], p[0]) < D(p[t - 2], p[0]) * 1.04);
  const pinch = D(p[4], p[8]) / size, openness = clamp((reach.reduce((a, b) => a + b) / 4 - 1.05) / .75);
  const thumb = D(p[4], p[17]) > D(p[3], p[17]) * 1.06;
  const [i, m, r, k] = ext; let gesture = 'lain';
  if (pinch < .38 && curl[1] && curl[2] && curl[3] && reach[0] > 1.05) gesture = 'saranghae';
  else if (pinch < .32 && (m || r || k)) gesture = 'cubit';
  else if (curl.every(Boolean)) gesture = 'kepal';
  else if (i && m && r && k) gesture = 'buka';
  else if (i && m && !r && !k) gesture = 'peace';
  else if (i && k && !m && !r) gesture = 'metal';
  else if (i && !m && !r && !k) gesture = 'tunjuk';
  const palm = [0, 5, 9, 13, 17].reduce((s, j) => ({ x: s.x + p[j].x / 5, y: s.y + p[j].y / 5 }), { x: 0, y: 0 });
  return { size, openness, pinch, gesture, palm, roll: Math.atan2(p[9].x - p[0].x, p[0].y - p[9].y), up: [thumb, ...ext], tips: TIPS.map(t => p[t]) };
}
/** Dua tangan membentuk hati: ujung telunjuk bertemu di atas, ujung jempol bertemu di bawah. */
export function isBigHeart(a, b) {
  const s = (a.size + b.size) / 2, it = D(a.lm[8], b.lm[8]) / s, tt = D(a.lm[4], b.lm[4]) / s;
  return it < .6 && tt < .7 && (a.lm[4].y + b.lm[4].y) / 2 - (a.lm[8].y + b.lm[8].y) / 2 > s * .3;
}

// Filter One-Euro: tenang saat diam, responsif saat bergerak cepat.
class Euro { constructor() { this.v = null; this.d = 0; } step(x, dt) { if (this.v === null) return this.v = x; const al = f => 1 / (1 + 1 / (2 * Math.PI * f * dt)); const d = (x - this.v) / dt; this.d += al(1) * (d - this.d); this.v += al(1.6 + 4 * Math.abs(this.d)) * (x - this.v); return this.v; } }

export class HandTracker {
  #lm; #last = -1; #t = 0; tracks = [];
  async load() {
    if (this.#lm) return;
    const files = await FilesetResolver.forVisionTasks(new URL('../vendor/mediapipe/wasm', import.meta.url).href);
    const make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: new URL('../vendor/mediapipe/hand_landmarker.task', import.meta.url).href, delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .55, minTrackingConfidence: .5 });
    try { this.#lm = await make('GPU'); } catch { this.#lm = await make('CPU'); }
  }
  /** crop = bagian video yang tampil di panggung (piksel video). Hasil sudah dicerminkan. */
  detect(video, crop, now) {
    if (!this.#lm || video.currentTime === this.#last) return this.tracks;
    this.#last = video.currentTime; const vw = video.videoWidth, vh = video.videoHeight, asp = crop.w / crop.h;
    const found = this.#lm.detectForVideo(video, now).landmarks.map(l => l.map(q => ({ x: (1 - (q.x * vw - crop.x) / crop.w) * asp, y: (q.y * vh - crop.y) / crop.h, z: q.z * vw / crop.h })));
    return this.feed(found, now, asp);
  }
  /** found: daftar 21 titik dalam satuan tinggi panggung (x: 0..asp, y: 0..1). */
  feed(found, now, asp) {
    const dt = clamp((now - this.#t) / 1000, .008, .1); this.#t = now; const free = new Set(this.tracks), used = [];
    for (const raw of found) {
      let best = null, bd = .35; for (const t of free) { const d = Math.hypot(raw[9].x - t.lm[9].x, raw[9].y - t.lm[9].y); if (d < bd) { bd = d; best = t; } }
      if (best) free.delete(best); else best = { id: Math.random(), f: raw.map(() => [new Euro, new Euro, new Euro]), hold: 0, born: now, gesture: 'lain' };
      best.lm = raw.map((q, i) => ({ x: best.f[i][0].step(q.x, dt), y: best.f[i][1].step(q.y, dt), z: best.f[i][2].step(q.z, dt) }));
      const r = readHand(best.lm), g = r.gesture; delete r.gesture; Object.assign(best, r, { seen: now, asp });
      // Gestur harus stabil sebentar supaya tidak berkedip-kedip.
      if (g === best.cand) best.hold++; else { best.cand = g; best.hold = 0; } if (best.hold >= 3) best.gesture = g;
      used.push(best);
    }
    for (const t of free) if (now - t.seen < 220) used.push(t);
    return this.tracks = used.slice(0, 2);
  }
  reset() { this.tracks = []; this.#last = -1; }
}

// ---------- tangan simulasi (mode tanpa kamera & pengujian) ----------
const BASE = [[0, 0], [-.34, -.2], [-.6, -.46], [-.8, -.7], [-.97, -.9], [-.3, -.93], [-.36, -1.36], [-.39, -1.62], [-.41, -1.85], [-.06, -.98], [-.07, -1.46], [-.07, -1.75], [-.07, -2], [.16, -.92], [.2, -1.36], [.22, -1.63], [.24, -1.86], [.36, -.8], [.46, -1.12], [.52, -1.32], [.57, -1.51]];
export const POSES = { buka: [0, 0, 0, 0, 0], kepal: [1, 1, 1, 1, 1], peace: [1, 0, 0, 1, 1], tunjuk: [1, 0, 1, 1, 1], metal: [1, 0, 1, 1, 0], saranghae: [.5, .62, 1, 1, 1], cubit: [.5, .62, 0, 0, 0] };
/** curls: 0 lurus, 1 menggenggam. */
export function fakeHand({ x, y, size = .16, roll = 0, curls = POSES.buka, flip = false, heart = false }) {
  const p = BASE.map(q => [...q]);
  for (let f = 1; f < 5; f++) { const b = 1 + f * 4, m = p[b], c = curls[f], dir = [p[b + 3][0] - m[0], p[b + 3][1] - m[1]]; const path = [[.26, .26], [.62, .46], [1, .14]]; const bend = [[.26, .34], [.22, .36], [.06, .12]]; for (let j = 0; j < 3; j++) { const s = path[j][0] * (1 - c) + bend[j][0] * c * (c > .9 ? .6 : 1); p[b + 1 + j] = [m[0] + dir[0] * s, m[1] + dir[1] * s]; } }
  const tc = curls[0]; if (tc >= .9) { p[3] = [-.36, -.62]; p[4] = [-.1, -.66]; p[2] = [-.46, -.4]; }
  if (tc === .5) { p[6] = [-.46, -1.3]; p[7] = [-.56, -1.42]; p[8] = [-.62, -1.34]; p[3] = [-.66, -.98]; p[4] = [-.62, -1.22]; }
  if (heart) { p[8] = [-.95, -1.35]; p[7] = [-.8, -1.5]; p[6] = [-.55, -1.45]; p[4] = [-.95, -.45]; p[3] = [-.75, -.42]; }
  const c = Math.cos(roll), s = Math.sin(roll), fx = flip ? -1 : 1;
  return p.map(([a, b]) => { a *= fx; return { x: x + (a * c - b * s) * size, y: y + (a * s + b * c) * size, z: 0 }; });
}
