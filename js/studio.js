// Layar Studio 3D: pilihan, musik, dan rekaman vertikal.
import { Studio, ADEGAN, LOOP, TARI, GERAK, TEMA } from './studio3d.js';
import { MODE_BOLA } from './bola.js';
import { Musik, MELODI } from './musik.js';
import { CONTOH, baca } from './balapan.js';
import { canVideo, recorder, download } from './photo.js';
const $ = s => document.querySelector(s), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const IKON = { bola: 'Tiap pantulan memainkan satu nada. Ketuk layar untuk menambah bola.', loop: 'Gerakan berulang tanpa sambungan, pas untuk video yang diputar terus.', tari: 'Enam teman berbulu menari mengikuti ketukan lagu.', foto: 'Fotomu dipisah jadi orang dan latar, lalu kamera bergerak di antaranya.', data: 'Ketik datamu, lalu lihat batangnya saling menyalip.' };
let st, musik = new Musik(), jalan = false, akhir = 0, rek = null, gaya = 'asli', bahan = null, api, muatFoto = 0, f3; const segar = [];
const info = t => $('#studioInfo').textContent = t;
function chips(box, opts, get, set) { const n = $(box); n.replaceChildren(...Object.entries(opts).map(([k, v]) => { const b = el('button', { type: 'button', textContent: v.nama || v, onclick: () => { if (rek) return api.toast('Selesaikan rekaman dulu, ya'); set(k); sinkron(); } }); b.dataset.k = k; return b; })); segar.push(() => [...n.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(get())))); }
const sinkron = () => { segar.forEach(f => f()); document.querySelectorAll('[data-studio]').forEach(p => p.hidden = p.dataset.studio !== st.nama); $('#studioApa').textContent = IKON[st.nama]; };
/** Musik latar hanya untuk adegan yang tidak membunyikan nadanya sendiri. */
function lagu() { const sendiri = st.nama === 'bola' || (st.nama === 'loop' && st.opsi.loop === 'ritme'); musik.henti(); musik.i = 0; if (!sendiri && musik.ac) musik.main(); }
function mulai(n) { st.mulai(n); lagu(); if (n === 'foto' && !bahan) pakaiContoh(); }
async function susun() { const tiket = ++muatFoto; info(gaya === 'asli' ? '' : 'Membentuk gaya…'); await new Promise(r => setTimeout(r, 30)); if (tiket !== muatFoto) return; st.foto = f3.lapisan(bahan, gaya); info(''); if (st.nama === 'foto') mulai('foto'); }
async function pakaiContoh() { f3 ??= await import('./foto3d.js'); bahan = f3.contoh(); await susun(); }
async function pakaiFoto(src) {
  if (rek) return api.toast('Selesaikan rekaman dulu, ya'); const tiket = ++muatFoto; info('Memisahkan orang dari latar…');
  try { f3 ??= await import('./foto3d.js'); const im = f3.muat(src instanceof Blob ? await createImageBitmap(src) : src, 1600), b = await f3.pisahkan(im); if (tiket !== muatFoto) return; bahan = b; await susun(); if (!b.orang) info('Orang tidak ditemukan, jadi bagian tengah foto yang dimajukan.'); }
  catch (e) { console.error(e); info(e.name === 'InvalidStateError' ? 'File ini tidak bisa dibaca sebagai gambar. Coba JPG atau PNG.' : 'Foto gagal diproses: ' + e.message); }
}
function loop(now) { if (!jalan) return; const dt = (now - akhir) / 1000; akhir = now; st.step(dt); requestAnimationFrame(loop); }
async function selesaiRekam(simpan = true) { const r = rek; if (!r) return; rek = null; clearInterval(r.t); $('#studioRec').textContent = 'Rekam video'; info(''); try { const o = await r.r.stop(); if (simpan) { download(o.blob, `cekrek-studio-${st.nama}-${Date.now()}.${o.ext}`); api.toast('Video tersimpan di folder unduhan'); } } catch (e) { info('Rekaman gagal: ' + e.message); } }
let detik = 16;
function rekam() { if (rek) return selesaiRekam(); musik.siap(); mulai(st.nama); let s = 0; rek = { r: recorder($('#studio3d'), 30, musik.track) }; $('#studioRec').textContent = 'Selesai'; info(`Merekam 0 dari ${detik} detik`); const t0 = performance.now(); rek.t = setInterval(() => { const n = (performance.now() - t0) / 1000; if (Math.floor(n) !== s) { s = Math.floor(n); info(`Merekam ${s} dari ${detik} detik`); } if (n >= detik) selesaiRekam(); }, 50); }
function pasang() {
  const c = $('#studio3d'), kecil = matchMedia('(pointer:coarse)').matches; st = new Studio(c, musik, ...(kecil ? [720, 1280] : [1080, 1920])); st.data = baca(CONTOH);
  chips('#stAdegan', ADEGAN, () => st.nama, mulai); chips('#stTema', TEMA, () => Object.keys(TEMA).find(k => TEMA[k] === st.tema), k => { st.tema = TEMA[k]; mulai(st.nama); }); chips('#stBola', MODE_BOLA, () => st.opsi.bola, k => { st.opsi.bola = k; mulai('bola'); }); chips('#stLoop', LOOP, () => st.opsi.loop, k => { st.opsi.loop = k; mulai('loop'); }); chips('#stTari', TARI, () => st.opsi.tari, k => { st.opsi.tari = k; mulai('tari'); }); chips('#stGerak', GERAK, () => st.opsi.gerak, k => { st.opsi.gerak = k; });
  chips('#stGaya', { asli: 'Asli', clay: 'Clay', kartun: 'Kartun', stiker: 'Stiker' }, () => gaya, k => { gaya = k; if (bahan) susun(); }); chips('#stHias', { 1: 'Hati dan bintang', '': 'Tanpa hiasan' }, () => st.opsi.hiasan ? 1 : '', k => { st.opsi.hiasan = !!k; }); chips('#stLagu', MELODI, () => musik.lagu, k => { musik.lagu = k; lagu(); }); chips('#stDetik', { 8: '8 detik', 16: '16 detik', 32: '32 detik' }, () => detik, k => { detik = +k; st.opsi.dataDetik = Math.max(7, detik * .84); });
  let t; $('#stTeks').oninput = e => { clearTimeout(t); t = setTimeout(() => st.tulis(e.target.value), 90); }; $('#stFile').onchange = e => { const f = e.target.files[0]; if (f) pakaiFoto(f); e.target.value = ''; }; $('#stPilih').onclick = () => $('#stFile').click(); $('#stContoh').onclick = () => { if (!rek) pakaiContoh(); };
  $('#stData').value = CONTOH; $('#stData').oninput = e => { clearTimeout(t); t = setTimeout(() => { try { const d = baca(e.target.value); $('#stDataErr').textContent = ''; if (rek) return; st.data = d; mulai('data'); } catch (x) { $('#stDataErr').textContent = x.message; } }, 350); };
  $('#studioRec').hidden = !canVideo(); $('#studioRec').onclick = rekam; $('#studioUlang').onclick = () => { if (!rek) mulai(st.nama); };
  let d = null; c.onpointerdown = e => { d = { x: e.clientX, y: e.clientY, p: [...st.putar], g: false }; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 6) d.g = true; if (d.g && !(st.nama === 'loop' && ['lava', 'kaleido'].includes(st.opsi.loop))) { const m = st.nama === 'foto' ? .16 : .9; st.putar = [Math.max(-m, Math.min(m, d.p[0] - dx * .005)), Math.max(-m * .6, Math.min(m * .6, d.p[1] + dy * .005))]; } }; c.onpointerup = e => { if (d && !d.g) { const r = c.getBoundingClientRect(); st.ad.ketuk(...st.titik((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)); } d = null; }; c.onpointercancel = () => d = null;
  document.addEventListener('visibilitychange', () => { if (document.hidden && rek) { selesaiRekam(false); api.toast('Rekaman dibatalkan karena halaman ditinggalkan'); } if (document.hidden) musik.henti(); else if (jalan) lagu(); });
}
export function buka(a) {
  api = a; musik.bisu = a.bisu(); musik.siap(); if (!st) { pasang(); st.mulai('bola'); } const fs = a.foto(); $('#stShots').replaceChildren(...fs.map((c, i) => { const t = el('canvas', { width: 120, height: 90 }); t.getContext('2d').drawImage(c, 0, 0, 120, 90); const b = el('button', { type: 'button', onclick: () => pakaiFoto(c) }, t); b.setAttribute('aria-label', `Pakai foto ${i + 1} dari photobooth`); return b; })); $('#stShots').hidden = !fs.length;
  sinkron(); lagu(); if (!jalan) { jalan = true; akhir = performance.now(); requestAnimationFrame(loop); }
}
export function tutup() { jalan = false; musik.henti(); selesaiRekam(false); }
export function bisu(v) { musik.bisu = v; if (musik.ac && jalan) musik.siap(); }
export const uji = { get st() { return st; }, musik, mulai: n => { mulai(n); sinkron(); }, pakaiFoto, get jalan() { return jalan; }, set jalan(v) { jalan = v; } };
