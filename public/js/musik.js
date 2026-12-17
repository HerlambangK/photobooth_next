// Musik kotak musik kecil (WebAudio). Semua melodi domain publik; lagu viral berhak cipta sengaja tidak dipakai.
// n: [nada MIDI | null (diam), panjang]; akar: nada bas; tiap: panjang satu akor; mulai: ketukan sebelum akor pertama.
const p = (s, len = 1) => s.split(' ').map(t => { const [a, b] = t.split(':'); return [a === '-' ? null : +a, b ? +b : len]; });
const C = 48, D = 50, E = 52, F = 53, G = 55, A = 57, B = 59;
export const MELODI = {
  bintang: { nama: 'Bintang Kecil (Twinkle)', bpm: 120, n: p('72 72 79 79 81 81 79:2 77 77 76 76 74 74 72:2 79 79 77 77 76 76 74:2 79 79 77 77 76 76 74:2 72 72 79 79 81 81 79:2 77 77 76 76 74 74 72:2'), tiap: 2, akar: [C, C, F, C, F, C, G, C, C, F, C, G, C, F, C, G, C, C, F, C, F, C, G, C] },
  elise: { nama: 'Für Elise', bpm: 250, n: p('76 75 76 75 76 71 74 72 69:2 - 60 64 69 71:2 - 64 68 71 72:2 - 64 76 75 76 75 76 71 74 72 69:2 - 60 64 69 71:2 - 64 72 71 69:4'), tiap: 6, mulai: 2, akar: [null, A - 12, E, A - 12, null, A - 12, E, A - 12] },
  kanon: { nama: 'Canon in D', bpm: 132, n: p('78:2 76:2 74:2 73:2 71:2 69:2 71:2 73:2 74 78 81 79 78 74 78 76 74 71 74 81 79 83 81 79'), tiap: 2, akar: [D, A, B, 54, G, D, G, A, D, A, B, 54, G, D, G, A] },
  gembira: { nama: 'Ode to Joy', bpm: 138, n: p('76 76 77 79 79 77 76 74 72 72 74 76 76:1.5 74:.5 74:2 76 76 77 79 79 77 76 74 72 72 74 76 74:1.5 72:.5 72:2'), tiap: 2, akar: [C, C, G, G, C, C, C, G, C, C, G, G, C, C, G, C] },
  ultah: { nama: 'Selamat Ulang Tahun', bpm: 126, n: p('67:.75 67:.25 69 67 72 71:2 67:.75 67:.25 69 67 74 72:2 67:.75 67:.25 79 76 72 71 69 77:.75 77:.25 76 72 74 72:2'), tiap: 3, mulai: 1, akar: [C, G, G, C, C, F, C, C] },
};
const hz = m => 440 * 2 ** ((m - 69) / 12);
export class Musik {
  lagu = 'bintang'; bisu = false; i = 0; t0 = 0; #timer = 0; #akhir = 0;
  /** Harus dipanggil dari klik pengguna supaya browser mengizinkan suara. */
  siap() {
    if (!this.ac) { const a = this.ac = new AudioContext(), k = a.createDynamicsCompressor(); this.out = a.createGain(); this.out.gain.value = .8; this.spk = a.createGain(); this.rek = a.createMediaStreamDestination(); this.out.connect(k); k.connect(this.spk).connect(a.destination); k.connect(this.rek); }
    this.ac.resume(); this.spk.gain.value = this.bisu ? 0 : 1; return this;
  }
  get track() { return this.rek?.stream.getAudioTracks()[0]; }
  #bunyi(f, t, v, d, type = 'sine') { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d); }
  nada(m, v = .3, t = this.ac?.currentTime) { if (!this.ac || m == null) return; const f = hz(m); this.#bunyi(f, t, v, 1.1); this.#bunyi(f * 2, t, v * .28, .6); this.#bunyi(f * 4.02, t, v * .2, .16); }
  pop(v = .25) { if (!this.ac) return; const t = this.ac.currentTime; [0, 4, 7, 12, 16].forEach((k, i) => this.nada(72 + k, v, t + i * .05)); }
  /** Nada berikutnya dari lagu: dipakai pantulan bola. Dibatasi supaya banyak bola tidak jadi bising. */
  lanjut(v = .3) { if (!this.ac) return false; const t = this.ac.currentTime; if (t - this.#akhir < .085) return false; this.#akhir = t; const n = MELODI[this.lagu].n.filter(x => x[0] !== null); this.nada(n[this.i++ % n.length][0], v); return true; }
  /** Ketukan berjalan (1 ketuk ≈ setengah detik), untuk gerak yang mengikuti irama. */
  ketuk() { return Math.max(0, ((this.ac?.currentTime ?? performance.now() / 1000) - this.t0) * 2); }
  main() {
    this.henti(); this.i = 0; if (!this.ac) return; const L = MELODI[this.lagu], s = 60 / L.bpm, total = L.n.reduce((a, x) => a + x[1], 0) * s; this.t0 = this.ac.currentTime + .08; const ev = []; let at = 0;
    for (const [m, d] of L.n) { ev.push([at, () => m, .26]); at += d * s; } L.akar.forEach((m, i) => { const t = ((L.mulai || 0) + i * L.tiap) * s; if (t < total && m !== null) ev.push([t, () => m, .22], [t + L.tiap * s / 2, () => m + 12, .1]); }); ev.sort((a, b) => a[0] - b[0]);
    let k = 0, put = this.t0; const isi = () => { for (;;) { const t = put + ev[k][0]; if (t > this.ac.currentTime + .3) return; if (t > this.ac.currentTime - .1) this.nada(ev[k][1](), ev[k][2], Math.max(t, this.ac.currentTime)); if (++k === ev.length) { k = 0; put += total; } } }; isi(); this.#timer = setInterval(isi, 80);
  }
  henti() { clearInterval(this.#timer); this.#timer = 0; }
}
