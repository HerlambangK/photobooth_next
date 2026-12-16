// Data balapan grafik batang: teks sederhana → deret nilai.
export const CONTOH = `waktu, Sen, Sel, Rab, Kam, Jum, Sab, Min
Boba, 4, 11, 18, 30, 41, 60, 74
Cilok, 9, 16, 24, 33, 47, 55, 81
Donat, 7, 10, 22, 28, 36, 49, 58
Klepon, 3, 8, 12, 25, 39, 62, 70
Seblak, 6, 14, 27, 38, 44, 52, 66
Es Krim, 2, 9, 20, 26, 45, 58, 63`;
/** Kembalikan {waktu, baris} atau lempar pesan yang bisa dibaca pengguna. */
export function baca(teks) {
  const L = teks.split('\n').map(s => s.trim()).filter(Boolean).map(s => s.split(/[,;\t]/).map(v => v.trim())); if (L.length < 3) throw new Error('Isi satu baris judul dan minimal dua baris data.');
  const [h, ...r] = L, waktu = h.slice(1); if (waktu.length < 2) throw new Error('Baris pertama butuh minimal dua waktu, misalnya: waktu, 2024, 2025'); if (r.length > 8) throw new Error('Maksimal 8 peserta supaya tetap terbaca.');
  return { waktu, baris: r.map(b => { const nilai = b.slice(1).map(Number); if (nilai.length !== waktu.length || nilai.some(v => !Number.isFinite(v) || v < 0) || b.slice(1).some(v => v === '')) throw new Error(`Baris "${b[0]}" butuh ${waktu.length} angka (0 atau lebih, tanpa pemisah ribuan).`); return { nama: b[0].slice(0, 14) || '?', nilai }; }) };
}
/** Nilai dan peringkat pada posisi u (0..1). */
export function saat(data, u) {
  const n = data.waktu.length - 1, x = Math.min(1, Math.max(0, u)) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, nilai = data.baris.map(b => b.nilai[i] + (b.nilai[i + 1] - b.nilai[i]) * f), urut = nilai.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0] || a[1] - b[1]), rank = []; urut.forEach(([, k], r) => rank[k] = r);
  return { nilai, rank, maks: Math.max(1, ...nilai), label: data.waktu[Math.round(x)] };
}
