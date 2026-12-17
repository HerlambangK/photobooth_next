// Fisika bola musik, terpisah dari gambar supaya bisa diuji. Cincin berpusat di (0,0).
const TAU = Math.PI * 2;
export const RING = 4, MAKS = 90;
export const MODE_BOLA = { belah: 'Membelah', besar: 'Membesar', lolos: 'Cincin Lepas' };
export const diCelah = (c, a) => { const d = (((a - c.rot) % TAU) + TAU) % TAU; return d < c.celah; };
export class Bola {
  constructor(mode = 'belah', rng = Math.random) { this.mode = mode; this.rng = rng; this.kabar = () => {}; this.ulang(); }
  ulang() {
    this.t = 0; this.jeda = 0; this.lahir = 0; this.bola = []; this.n = 0; const r = this.mode === 'lolos' ? .36 : .62; this.tambah(.3, .6, r);
    this.cincin = this.mode === 'lolos' ? Array.from({ length: 9 }, (_, i) => { const R = 1.75 + i * .31; return { id: i, R, celah: Math.max(.62, 1.5 / R), rot: i * .55, putar: (i % 2 ? -1 : 1) * (.8 + i * .05) }; }) : [{ id: 0, R: RING, celah: 0, rot: 0, putar: 0 }];
  }
  tambah(x, y, r = .42) { if (this.bola.length >= MAKS) return; const a = this.rng() * TAU; this.bola.push({ x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, r, id: this.n++, kejut: 1 }); }
  step(dt) { const n = Math.max(1, Math.ceil(dt / .004)); for (let i = 0; i < n; i++) this.#langkah(dt / n); }
  #langkah(h) {
    this.t += h; this.lahir -= h; if (this.jeda > 0) { this.jeda -= h; if (this.jeda <= 0) this.ulang(); return; }
    const B = this.bola, isi = this.mode === 'belah' ? Math.max(.3, .62 - B.length * .011) : 0;
    this.cincin.forEach((c, i) => { c.rot += c.putar * h; if (this.mode === 'lolos') { const ke = 1.75 + i * .31; c.R += (ke - c.R) * Math.min(1, h * 5); } });
    const dalam = this.cincin[0]; let baru = null;
    for (const b of B) {
      if (isi) b.r += (isi - b.r) * Math.min(1, h * 4); b.kejut = Math.max(0, b.kejut - h * 4); b.vy -= 9 * h; b.x += b.vx * h; b.y += b.vy * h; if (!dalam) continue;
      const d = Math.hypot(b.x, b.y) || 1e-6, a = Math.atan2(b.y, b.x);
      if (dalam.celah && diCelah(dalam, a)) { if (d > dalam.R) { this.cincin.shift(); this.kabar('lepas', b, dalam); if (!this.cincin.length) this.#selesai(); return; } continue; }
      if (d + b.r <= dalam.R) continue;
      const nx = b.x / d, ny = b.y / d, v = b.vx * nx + b.vy * ny, k = Math.max(0, dalam.R - b.r); b.x = nx * k; b.y = ny * k; if (v <= 0) continue;
      b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; const belok = (this.rng() - .5) * .5, c = Math.cos(belok), s = Math.sin(belok), vx = b.vx * c - b.vy * s, vy = b.vx * s + b.vy * c, cepat = Math.hypot(vx, vy) || 1, mau = Math.min(11.5, Math.max(this.mode === 'belah' && B.length > 40 ? 6 : 8.5, cepat)); b.vx = vx / cepat * mau; b.vy = vy / cepat * mau; b.kejut = 1;
      this.kabar('pantul', b, dalam); if (this.mode === 'belah' && this.lahir <= 0) { baru = b; this.lahir = .3; }
      if (this.mode === 'besar') { b.r += .085; if (b.r > dalam.R * .86) { this.#selesai(); return; } }
    }
    if (baru) { this.tambah(baru.x * .9, baru.y * .9, baru.r * .6); if (B.length >= MAKS) return this.#selesai(); }
    if (this.mode !== 'besar') for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, q = dx * dx + dy * dy; if (q >= m * m || q < 1e-9) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const k = v * .95; a.vx += k * nx; a.vy += k * ny; b.vx -= k * nx; b.vy -= k * ny; } }
  }
  #selesai() { this.kabar('selesai', this.bola[0]); this.jeda = 1.6; this.bola = []; this.cincin = []; }
}
