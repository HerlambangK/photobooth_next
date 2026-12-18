import { settings, THEMES, LAYOUTS, CATS, slots, themeById, renderFrame, renderLayers, compose, samplePhotos, fontsReady } from './frames.js';
import { DOODLE_NAMES, doodle } from './doodles.js';
import { FILTERS, filtered, download, toBlob, canVideo, recorder, liveFrame } from './photo.js';
import { FACE_FILTERS, FaceEffects } from './face.js';
import { showHome } from './home.js';
import { purchase, money } from './purchase.js';
import { DemoCam } from './demo.js';
import { reveal } from './motion.js';
import { pinPhoto, showGallery } from './gallery.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
// The image can finish loading before this module runs.
const brand = $('.logo img');
function showBrandName() {
  brand.hidden = true;
  $('.logo span').hidden = false;
}
brand.addEventListener('error', showBrandName);
if (brand.complete && !brand.naturalWidth) showBrandName();

const { flags } = settings;
const enabledThemes = THEMES.filter(t => settings.enabled.includes(t.id));
const galleryCategories = [['semua', 'Semua'], ...Object.entries(CATS).filter(([id]) =>
  enabledThemes.some(t => t.cat === id))];
for (const [flag, selector] of Object.entries({
  magic: '[data-go="magic"]', studio: '[data-go="studio"]', face: '#faceOptions',
  demo: '#demoOn', color: '[data-tab="filter"]', stickers: '[data-tab="stiker"]',
  caption: '[data-tab="tulis"]', print: '#print', social: '#social',
})) {
  if (!flags[flag]) $$(selector).forEach(element => element.hidden = true);
}
$('#effects').closest('fieldset').hidden = !flags.hands;
window.addEventListener('pageshow', e => {
  if (e.persisted && document.body.dataset.screen === 'home') location.reload();
});

const wait = ms => new Promise(r => setTimeout(r, ms)), saved = (() => { try { return JSON.parse(localStorage.cekrek || '{}'); } catch { return {}; } })();
const today = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replaceAll('/', '.');
const S = { screen: 'home', layout: 'strip4', theme: settings.home[0], effect: 'off', timer: 3, extra: 2, mute: false, ...saved, caption: '', date: today, filter: 'asli', filterTouched: false, shots: [], picked: [], stickers: [], busy: false, mode: 'bingkai' };
if (!LAYOUTS[S.layout]) S.layout = 'strip4';
if (!settings.enabled.includes(S.theme)) S.theme = settings.home[0];
if (themeById(S.theme).locked) S.theme=enabledThemes.find(t=>!t.locked)?.id||S.theme;
if (!flags.hands) S.effect = 'off';
const keep = () => { try { localStorage.cekrek = JSON.stringify({ layout: S.layout, theme: S.theme, effect: S.effect, timer: S.timer, extra: S.extra, mute: S.mute }); } catch { /* mode privat: abaikan */ } };
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); };

// ---------- suara kecil ----------
let ac; function beep(f = 660, d = .12, type = 'sine', v = .12) { if (S.mute) return; ac ??= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.25, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(); o.stop(t + d); }
const shutter = () => { beep(1500, .05, 'square', .07); setTimeout(() => beep(950, .07, 'square', .06), 70); };

// ---------- kamera & panggung ----------
const stage = $('#stage'); let magic, tracker, video, stream, demo, source = null, trackOK = false, onFrame = null, mod;
const face = new FaceEffects($('#faceLayer'), brand, $('#faceHint'), sync);
const plain = el('canvas', { id: 'plain', hidden: true });
plain.setAttribute('aria-label', 'Tampilan kamera');
stage.after(plain);
const plainContext = plain.getContext('2d', { alpha: false });

// Match the 3D stage's crop and reflection without rendering WebGL for every plain photo frame.
function renderCamera(crop) {
  if (plain.width !== stage.width || plain.height !== stage.height) {
    plain.width = stage.width;
    plain.height = stage.height;
  }
  plainContext.setTransform(-1, 0, 0, 1, plain.width, 0);
  plainContext.drawImage(video || demo.canvas, crop.x, crop.y, crop.w, crop.h,
    0, 0, plain.width, plain.height);
}
const NAMES = { buka: 'Telapak terbuka', kepal: 'Mengepal', peace: 'Peace', metal: 'Rock', saranghae: 'Finger heart', cubit: 'Cubit', tunjuk: 'Menunjuk', bingkai: 'Bingkai jari', tabung: 'Tabung filter', hatibesar: 'Hati dua tangan' };
async function ensureMagic() {
  if (magic) return; mod = await import('./magic3d.js'); magic = matchMedia('(pointer:coarse)').matches ? new mod.Magic(stage, 960, 720) : new mod.Magic(stage); magic.onGesture = (g) => { if (g === 'saranghae') beep(1050, .15); if (g === 'hatibesar') beep(700, .35); if (g === 'peace') beep(820, .1); light(g); syncMagicChips(); }; magic.onJendela = k => { if (k === 'titik' || k === 'sudut' || k === 'geser') beep(620 + magic.jendela.titik.length * 120, .07); if (k === 'jadi') { beep(1040, .2); light('jadi'); } if (k === 'tutup') { beep(360, .25); light('kepal'); } if (k === 'kecil') toast('Titiknya terlalu rapat. Ulangi lebih lebar, ya'); syncMagicChips(); };
}
const CAM_ERR = { NotAllowedError: 'Izin kamera ditolak. Klik ikon kamera di bilah alamat browser, pilih Izinkan, lalu coba lagi.', NotFoundError: 'Kamera tidak ditemukan. Sambungkan kamera lalu coba lagi.', NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.' };
function ask(title, text) { $('#askTitle').textContent = title; $('#askText').textContent = text; $('#ask').hidden = false; }
ask('Nyalakan kameramu', 'Browser akan meminta izin. Gambar dari kamera hanya diproses di perangkat ini.');
async function startCam() {
  $('#camOn').disabled = true; $('#askTitle').textContent = 'Menyalakan kamera…';
  try { if (!navigator.mediaDevices) throw new Error('Kamera hanya bisa dipakai lewat http://localhost atau https.'); stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: 'user' }, audio: false }); video = el('video', { srcObject: stream, muted: true, playsInline: true }); await video.play(); await ensureMagic(); magic.setVideo(video); source = 'cam'; stream.getVideoTracks()[0].onended = () => { stopCam(); ask('Kamera terputus', 'Sambungkan lagi lalu nyalakan kembali.'); }; ready(); }
  catch (e) { stopCam(); ask('Kamera belum bisa dipakai', CAM_ERR[e.name] || e.message); } finally { $('#camOn').disabled = false; }
}
async function startDemo() { $('#demoOn').disabled = true; try { await ensureMagic(); demo ??= new DemoCam(); if (modeNow() === 'bingkai') demo.pose = 'bingkai'; demo.draw(demo.hands(0), 0); magic.setVideo(demo.canvas); source = 'demo'; $('#demoBar').hidden = false; ready(); } catch (e) { ask('Tampilan 3D tidak bisa dibuka', 'Browser ini tidak mendukung WebGL. Coba Chrome, Edge, atau Safari terbaru. ' + e.message); } finally { $('#demoOn').disabled = false; } }
function ready() {
  $('#ask').hidden = true;
  if (source === 'cam' && S.screen === 'booth' && face.mode !== 'off' && !face.detector) face.load();
  applyMode();
  sync();
  if (!running) { running = true; requestAnimationFrame(loop); }
}
function stopCam() { face.reset(); stream?.getTracks().forEach(t => { t.onended = null; t.stop(); }); stream = video = null; source = null; $('#demoBar').hidden = true; tracker?.reset(); ask('Nyalakan kameramu', 'Browser akan meminta izin. Gambar dari kamera hanya diproses di perangkat ini.'); sync(); }
const modeNow = () => S.screen === 'magic' ? S.mode : S.effect;
async function applyMode() {
  if (!magic) return; const m = modeNow(); if (magic.mode !== m) { magic.setMode(m); syncMagicChips(); if (demo && (m === 'bingkai') !== ['bingkai', 'tabung'].includes(demo.pose)) demo.pose = m === 'bingkai' ? 'bingkai' : 'buka'; stage.style.touchAction = m === 'jendela' ? 'none' : ''; } $('#demoBar').hidden = source !== 'demo' || m === 'off'; if (m === 'off') { badge(''); return; }
  if (!tracker) { badge('Menyiapkan pelacak tangan…'); try { const h = await import('./hands.js'); tracker = new h.HandTracker(); if (source === 'cam') await tracker.load(); trackOK = true; badge(''); } catch (e) { tracker = null; badge('Pelacak tangan gagal dimuat'); console.error(e); } }
  else if (source === 'cam') { try { await tracker.load(); trackOK = true; } catch (e) { trackOK = false; badge('Pelacak tangan gagal dimuat'); console.error(e); } }
}
const badge = t => { if ($('#badge').textContent !== t) $('#badge').textContent = t; };
let running = false, lastSeen = 0; const infoJendela = () => { const j = magic.jendela, n = j.titik.length; return j.tahan > .05 ? 'Tahan kepalan untuk menutup' : n ? `Titik ${n} dari 4` : j.jendela.length ? 'Kepal 1 detik untuk menutup' : 'Ketuk jempol dan telunjuk di 4 titik'; };
function loop(now) {
  if (!source || S.screen === 'home' || S.screen === 'studio' || ($('#setup').hidden && S.screen === 'booth')) { running = false; return; }
  let hands = []; const on = magic.mode !== 'off';
  if (source === 'demo') { const f = on ? demo.hands(now) : []; demo.draw(f, now); if (on && tracker) hands = tracker.feed(f, now, 4 / 3); }
  else if (on && trackOK && video.readyState >= 2) hands = tracker.detect(video, magic.crop(), now);
  const crop = magic.crop();
  if (on) magic.step(hands, now);
  else renderCamera(crop);
  stage.hidden = !on;
  plain.hidden = on;
  if (on && trackOK) { if (hands.length) { lastSeen = now; badge(magic.mode === 'jendela' ? infoJendela() : magic.mode === 'bingkai' ? (magic.bingkai.mati ? 'Filter hilang. Jentikkan jari lagi untuk memunculkan' : magic.bingkai.m.visible || magic.bingkai.tabung > .5 ? 'Cubit untuk ganti filter' : 'Buka jempol dan telunjuk kedua tangan') : magic.wasBig ? NAMES.hatibesar : hands.map(h => NAMES[h.gesture]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' + ') || 'Tangan terlihat'); } else if (now - lastSeen > 900) badge('Tunjukkan tanganmu ke kamera'); }
  if (S.screen === 'booth' && flags.face) face.render(now, video, crop, on ? stage : plain);
  onFrame?.(now); requestAnimationFrame(loop);
}
function grab(w = 1280) {
  const c = el('canvas', { width: w, height: w * 3 / 4 });
  const ctx = c.getContext('2d');
  ctx.drawImage(stage.hidden ? plain : stage, 0, 0, c.width, c.height);
  if (S.screen === 'booth' && !face.layer.hidden) ctx.drawImage(face.layer, 0, 0, c.width, c.height);
  return c;
}

// ---------- navigasi ----------
let studio; async function bukaStudio() { try { studio ??= await import('./studio.js'); if (S.screen === 'studio') studio.buka({ toast, bisu: () => S.mute, foto: () => S.shots.map(s => s.full) }); } catch (e) { console.error(e); $('#studioInfo').textContent = 'Studio 3D tidak bisa dibuka. Coba Chrome, Edge, atau Safari terbaru. ' + e.message; } }
function go(s) {
  if (s==='booth' && themeById(S.theme).locked) return purchase(S.theme,chooseHome);
  if (S.busy || (s === 'magic' && !flags.magic) || (s === 'studio' && !flags.studio)) return;
  const changed = S.screen !== s;
  if (s !== 'booth') face.reset();
  S.screen = s;
  document.body.dataset.screen = s;
  if (changed) reveal($('#' + s), { direction: s === 'home' ? -1 : 1 });
  scrollTo(0, 0);
  $$('nav [data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === s));
  if (s !== 'studio') studio?.tutup();
  if (s !== 'booth') flushGallerySave();
  if (s === 'home') { stopCam(); return; }
  if (s === 'gallery') {
    stopCam();
    showGallery(galleryWrites);
    return;
  }
  if (s === 'studio') { stopCam(); bukaStudio(); return; }
  $(s === 'booth' ? '#slotBooth' : '#slotMagic').append($('#stageWrap'));
  $('#count').textContent = '';
  $('#dots').textContent = '';
  if (source) ready();
  sync();
}
$$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go)); $('#camOn').onclick = startCam; $('#demoOn').onclick = startDemo;
$('#mute').onclick = () => { S.mute = !S.mute; keep(); sync(); studio?.bisu(S.mute); };
const boothSteps = ['setup', 'pick', 'decor'];
function step(n) {
  const current = boothSteps.findIndex(id => !$('#' + id).hidden);
  for (const id of boothSteps) $('#' + id).hidden = id !== n;
  const next = boothSteps.indexOf(n);
  if (S.screen === 'booth' && current !== next) {
    reveal($('#' + n), { direction: next > current ? 1 : -1 });
  }
  scrollTo(0, 0);
  if (n === 'setup' && source) ready();
}

for (const dialog of $$('dialog')) {
  dialog.addEventListener('toggle', () => {
    if (dialog.open) reveal(dialog, { compact: true });
  });
}

// ---------- pilihan ----------
function chips(box, opts, get, set) { const n = $(box); n.textContent = ''; for (const [v, label] of opts) n.append(el('button', { type: 'button', textContent: label, onclick: () => { set(v); keep(); sync(); } })); (chips.all ??= []).push(() => [...n.children].forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i][0]) === String(get())))); }
const FX = [['off', 'Tanpa efek'], ['partikel', 'Partikel'], ['mochi', 'Teman Mochi'], ['jari', 'Ujung Jari'], ['bingkai', 'Bingkai Jari'], ['jendela', 'Jendela Tempel'], ['kosmos', 'Kosmos']];
chips('#faces', FACE_FILTERS, () => face.mode, value => {
  if (S.busy) return;
  face.select(value);
  if (source === 'cam' && value !== 'off' && !face.detector) face.load();
});
chips('#layouts', Object.entries(LAYOUTS).map(([k, l]) => [k, l.name]), () => S.layout, v => { if(themeById(S.theme).cat==='imported' && v!=='solo')return toast('Frame impor memakai Polaroid'); S.layout = v; drawGalleries(); });
chips('#effects', FX, () => S.effect, v => { S.effect = v; applyMode(); }); chips('#timers', [[3, '3 detik'], [5, '5 detik'], [10, '10 detik']], () => S.timer, v => S.timer = v); chips('#extras', [[0, 'Tidak'], [2, '+2'], [4, '+4']], () => S.extra, v => S.extra = v);
function sync() {
  chips.all.forEach(f => f());
  $('#mute span').textContent = S.mute ? 'Suara mati' : 'Suara nyala';
  $('#mute').setAttribute('aria-label', S.mute ? 'Nyalakan suara' : 'Matikan suara');
  $('#mute').setAttribute('aria-pressed', S.mute);
  $('#shoot').disabled = !source || S.busy || !!(face.pending && face.mode !== 'off' && source === 'cam');
  if (!S.busy) $('#shoot').textContent=themeById(S.theme).locked?'Buka frame · '+money(settings.frames[S.theme].price):'Mulai foto';
  $('#faceOptions').disabled = S.busy;
  for (const i of ['#snap', '#rec', '#full']) $(i).disabled = !source;
  const n = slots(S.layout);
  $('#shootHint').textContent = source ? `${n + S.extra} jepretan, lalu pilih ${n} favoritmu. Tombol spasi juga bisa.` : '';
  $$('.gal button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === S.theme));
}

// ---------- galeri frame ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || e.target.firstChild.tagName !== 'I') return; const L = LAYOUTS[S.layout]; e.target.firstChild.replaceWith(renderFrame(e.target.dataset.id, S.layout, samplePhotos(), L.H / L.W > 2 ? 150 : 230)); }), { rootMargin: '200px' });
const galleries = $$('[data-gallery]').map(box => {
  const cats = el('div', { className: 'gcats' }), grid = el('div', { className: 'gal' });
  const guide = el('details', { className: 'service-guide', hidden: true });
  box.append(cats, guide, grid);
  const g = { grid, cats, cat: 'semua' };
  for (const [k, n] of galleryCategories) {
    const button = el('button', { type: 'button', textContent: n, onclick: () => { g.cat = k; drawGallery(g); } });
    button.dataset.cat = k;
    if (k === 'ihc') {
      button.replaceChildren(el('img', { src: 'logo_IHC/ihc_prime1.png', alt: 'IHC PRIME' }));
    }
    cats.append(button);
  }
  return g;
});
function chooseHome(id) {
  if ($('#catalog').open) $('#catalog').close();
  if (themeById(id).locked) return purchase(id, chooseHome);
  step('setup');
  for (const gallery of galleries) {
    if (gallery.cat !== 'semua' && gallery.cat !== themeById(id).cat) {
      gallery.cat = 'semua';
      drawGallery(gallery);
    }
  }
  setTheme(id);
  go('booth');
}
const openCatalog = () => $('#catalog').showModal();
$('#browse').onclick = openCatalog;
$('#startPhoto').onclick = openCatalog;
$('#dismiss').onclick = () => $('#catalog').close();

const framePreview = $('#framePreview');
function previewFrame(id, choose) {
  const theme = themeById(id);
  const layout = theme.cat === 'imported' ? 'solo' : S.layout;
  const print = renderFrame(id, layout, samplePhotos(), 640, { date: S.date });
  print.setAttribute(print.tagName === 'IMG' ? 'alt' : 'aria-label', 'Pratinjau ' + theme.name);
  $('#framePreviewTitle').textContent = theme.name;
  $('#framePreviewLayout').textContent = LAYOUTS[layout].name;
  $('#framePreviewArt').replaceChildren(print);
  const confirm = $('#confirmFramePreview');
  confirm.textContent = theme.locked
    ? 'Buka frame · ' + money(settings.frames[id].price)
    : 'Pakai frame';
  confirm.onclick = () => {
    framePreview.close();
    choose(id);
  };
  framePreview.showModal();
}
$('#closeFramePreview').onclick = () => framePreview.close();
framePreview.addEventListener('close', () => {
  if (!framePreview.open) $('#framePreviewArt').replaceChildren();
});

function drawGallery(g) {
  const catalog = g.grid.closest('#catalog');
  const beforePhoto = catalog || g.grid.closest('#setup');
  [...g.cats.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === g.cat));
  for (const old of g.grid.children) io.unobserve(old);
  g.grid.replaceChildren();
  g.grid.scrollTop = 0;
  for (const t of enabledThemes) {
    if (g.cat !== 'semua' && t.cat !== g.cat) continue;
    const choose = catalog ? chooseHome : setTheme;
    const b = el('button', {
      type: 'button',
      onclick: () => beforePhoto ? previewFrame(t.id, choose) : choose(t.id),
    }, el('i'), t.name);
    if (beforePhoto) b.setAttribute('aria-haspopup', 'dialog');
    const L = LAYOUTS[S.layout];
    b.firstChild.style.cssText = `display:block;width:100%;aspect-ratio:${L.W}/${L.H};max-height:210px;background:#e9f4f6;border-radius:6px`;
    if (settings.frames[t.id]?.price) b.append(el('strong',{className:'cost',textContent:t.locked?money(settings.frames[t.id].price):'Terbuka'}));
    b.dataset.id = t.id;
    b.setAttribute('aria-pressed', t.id === S.theme);
    g.grid.append(b);
    io.observe(b);
  }
}
const drawGalleries = () => galleries.forEach(drawGallery);
function setTheme(id, initial=false) {
  if (!initial && themeById(id).locked) return purchase(id, setTheme);
  const theme = themeById(id);
  if(theme.cat==='imported' && S.layout!=='solo'){
    if(!$('#decor').hidden)return toast('Pilih frame ini sebelum mengambil foto Polaroid')
    S.layout='solo'
    drawGalleries()
  }
  $('#currentFrame').textContent=theme.name+(theme.cat==='imported'?' · Polaroid':'');
  const hint = $('#poseHint');
  hint.hidden = !theme.pose;
  hint.textContent = theme.pose || '';
  for (const guide of $$('.service-guide')) {
    guide.hidden = !theme.services;
    guide.open = false;
    if (guide.closest('#catalog')) { guide.hidden = true; continue; }
    if (theme.services) {
      guide.replaceChildren(el('summary', {}, theme.subtitle),
        ...theme.services.map(([name, description]) => el('p', {}, el('strong', {}, name), ' — ', description)));
    }
  }
  S.theme = id; keep(); if (!S.filterTouched) S.filter = flags.color && themeById(id).mono ? 'bw' : 'asli'; sync(); if (!$('#decor').hidden) { drawFilters(); paint(); } }

// ---------- sesi foto ----------
let run = 0;
const sessionForm = $('#photoSession');
const sessionDialog = $('#photoSessionDialog');
let galleryPhoto, galleryTimer, galleryWrites = Promise.resolve();
function preparePhoto() {
  if ($('#shoot').disabled || sessionDialog.open) return;
  if (themeById(S.theme).locked) return purchase(S.theme,setTheme);
  sessionDialog.showModal();
}
async function shoot() {
  if ($('#shoot').disabled || !sessionDialog.open) return;
  const { name, phone } = sessionForm.elements;
  name.value = name.value.trim();
  if (name.value && name.value.length < 2) {
    name.setCustomValidity('Masukkan minimal dua karakter untuk nama.');
    name.reportValidity();
    return;
  }
  if (!sessionForm.reportValidity()) return;
  sessionDialog.close();
  galleryPhoto = { id: crypto.randomUUID(), name: name.value, phone: phone.value, created: Date.now(), pinned: false };
  $('#gallerySaveStatus').textContent = '';
  S.busy = true; const me = ++run, n = slots(S.layout) + S.extra; S.shots = []; sync(); $('#cancel').hidden = false; $('#shoot').textContent = 'Senyum…'; $('#dots').replaceChildren(...Array.from({ length: n }, () => el('i')));
  if (innerWidth < 900) $('#slotBooth').scrollIntoView({ block: 'center' });
  for (let i = 0; i < n && me === run; i++) {
    [...$('#dots').children].forEach((d, k) => d.className = k < i ? 'on' : k === i ? 'now' : ''); const clip = []; let last = 0; if (flags.live) onFrame = now => { if (now - last > 80) { last = now; clip.push(grab(400)); if (clip.length > 24) clip.shift(); } };
    const secs = i ? Math.min(S.timer, 5) : S.timer; for (let s = secs; s > 0 && me === run; s--) { $('#count').replaceChildren(el('span', { textContent: s })); beep(s === 1 ? 880 : 620); await wait(1000); }
    if (me !== run) break; $('#count').textContent = ''; onFrame = null; S.shots.push({ full: grab(), clip }); clip.push(grab(400)); shutter(); const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); await wait(750);
  }
  onFrame = null; $('#count').textContent = ''; $('#dots').textContent = ''; $('#cancel').hidden = true; $('#shoot').textContent = 'Mulai foto'; S.busy = false; sync(); if (me !== run) return; S.picked = [...Array(slots(S.layout)).keys()]; step('pick'); drawPick();
}
sessionForm.onsubmit = event => { event.preventDefault(); shoot(); };
sessionForm.elements.name.oninput = event => event.target.setCustomValidity('');
$('#shoot').onclick = preparePhoto;
$('#closePhotoSession').onclick = () => sessionDialog.close();
$('#cancel').onclick = () => { run++; toast('Sesi foto dibatalkan'); };
function drawPick() {
  const n = slots(S.layout), box = $('#shots'); box.textContent = ''; S.shots.forEach((s, i) => { const at = S.picked.indexOf(i), t = el('canvas', { width: 400, height: 300 }); t.getContext('2d').drawImage(s.full, 0, 0, 400, 300); const b = el('button', { type: 'button', onclick: () => { const k = S.picked.indexOf(i); if (k >= 0) S.picked[k] = null; else { const e = S.picked.indexOf(null); if (e < 0) return toast('Lepas satu foto dulu, lalu pilih penggantinya'); S.picked[e] = i; } drawPick(); } }, t, el('b', { textContent: at >= 0 ? at + 1 : '' })); b.setAttribute('aria-pressed', at >= 0); b.setAttribute('aria-label', `Foto ${i + 1}`); box.append(b); });
  const c = S.picked.filter(v => v !== null).length; $('#pickInfo').textContent = `${c} dari ${n} terpilih. Ketuk foto untuk melepas atau memasangnya.`; $('#toDecor').disabled = c < n; const p = renderFrame(S.theme, S.layout, S.picked.map(i => i === null ? null : filtered(S.shots[i].clip.at(-1), S.filter)), 600, S), o = $('#pickPrev'); o.width = p.width; o.height = p.height; o.getContext('2d').drawImage(p, 0, 0);
}
$('#retake').onclick = () => step('setup'); $('#toDecor').onclick = () => { S.stickers = []; step('decor'); drawFilters(); paint(); drawStickers(); flushGallerySave(); };

// ---------- menghias ----------
const pics = () => S.picked.map(i => { const s = S.shots[i]; if (s.f !== S.filter) { s.f = S.filter; s.out = filtered(s.full, S.filter); } return s.out; });
function paint() { const p = renderFrame(S.theme, S.layout, pics(), LAYOUTS[S.layout].W, S), o = $('#sheet'); o.width = p.width; o.height = p.height; o.getContext('2d').drawImage(p, 0, 0); $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.filter)); $('#stickers').style.width = $('#stickers').style.height = ''; queueGallerySave(); }
function drawFilters() {
  if (!flags.color) return;
  const src = el('canvas', { width: 200, height: 150 });
  src.getContext('2d').drawImage(S.shots[S.picked[0]].full, 0, 0, 200, 150);
  const ihc = themeById(S.theme).cat === 'ihc';
  $('#filters').replaceChildren(...Object.entries(FILTERS).map(([k, [n]]) => {
    const photo = filtered(src, k);
    const c = ihc ? renderFrame(S.theme, 'solo', [photo], 200) : photo;
    const b = el('button', { type: 'button', onclick: () => { S.filter = k; S.filterTouched = true; paint(); } }, c, n);
    b.dataset.f = k;
    return b;
  }));
}
$$('[data-tab]').forEach(b => b.onclick = () => {
  if (b.getAttribute('aria-selected') === 'true') return;
  $$('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
  for (const pane of $$('[data-pane]')) {
    pane.hidden = pane.dataset.pane !== b.dataset.tab;
    if (!pane.hidden) reveal(pane, { compact: true });
  }
});
for (const k of ['caption', 'date']) { const i = $('#' + k); i.value = S[k]; let t; i.oninput = () => { S[k] = i.value; queueGallerySave(); clearTimeout(t); const session = galleryPhoto; t = setTimeout(() => { if (S.screen === 'booth' && !$('#decor').hidden && galleryPhoto === session) paint(); }, 120); }; }
const stamp = (n, px) => { const c = el('canvas', { width: px, height: px }); doodle(c.getContext('2d'), n, px / 2, px / 2, px * .8, { sticker: true, _n: Math.max(256, px) }); return c; };
for (const n of flags.stickers ? DOODLE_NAMES : []) { if (n === 'gelembung' || n === 'rumputLaut') continue; const b = el('button', { type: 'button', onclick: () => { S.stickers.push({ n, x: .3 + Math.random() * .4, y: .25 + Math.random() * .45, s: .24, a: (Math.random() - .5) * 24 }); S.sel = S.stickers.length - 1; drawStickers(); beep(900, .07); } }, stamp(n, 120)); b.setAttribute('aria-label', 'Tempel stiker ' + n); $('#tray').append(b); }
function drawStickers() {
  queueGallerySave();
  const box = $('#stickers'); box.replaceChildren(...S.stickers.map((k, i) => { const d = el('div', { className: 'stk' + (S.sel === i ? ' sel' : ''), tabIndex: 0 }, stamp(k.n, 256), el('button', { className: 'del', textContent: '×', onclick: () => { S.stickers.splice(i, 1); S.sel = -1; drawStickers(); } }), el('button', { className: 'grip' })); d.setAttribute('aria-label', 'Stiker ' + k.n); d.children[1].setAttribute('aria-label', 'Hapus stiker'); d.children[2].setAttribute('aria-label', 'Putar dan ubah ukuran'); const put = () => { d.style.cssText = `left:${k.x * 100}%;top:${k.y * 100}%;width:${k.s * 100}%;--a:${k.a}deg`; }; put();
    d.onkeydown = e => { const m = { ArrowLeft: [-.01, 0], ArrowRight: [.01, 0], ArrowUp: [0, -.006], ArrowDown: [0, .006] }[e.key]; if (m) { e.preventDefault(); k.x += m[0]; k.y += m[1]; put(); queueGallerySave(); } if (e.key === 'Delete' || e.key === 'Backspace') d.children[1].click(); };
    d.onpointerdown = e => { if (e.target.className === 'del') return; e.preventDefault(); const R = box.getBoundingClientRect(), grip = e.target.className === 'grip', sx = e.clientX, sy = e.clientY, o = { ...k }, cx = R.left + k.x * R.width, cy = R.top + k.y * R.height, r0 = Math.hypot(sx - cx, sy - cy), a0 = Math.atan2(sy - cy, sx - cx); S.sel = i; $$('.stk').forEach(q => q.classList.toggle('sel', q === d)); d.focus({ preventScroll: true }); d.setPointerCapture(e.pointerId);
      d.onpointermove = v => { if (grip) { k.s = Math.min(.9, Math.max(.07, o.s * Math.hypot(v.clientX - cx, v.clientY - cy) / r0)); k.a = o.a + (Math.atan2(v.clientY - cy, v.clientX - cx) - a0) * 57.2958; } else { k.x = Math.min(1, Math.max(0, o.x + (v.clientX - sx) / R.width)); k.y = Math.min(1, Math.max(0, o.y + (v.clientY - sy) / R.height)); } put(); }; d.onpointerup = d.onpointercancel = () => { d.onpointermove = null; queueGallerySave(); }; }; return d; }));
}
$('#sheet').onpointerdown = () => { S.sel = -1; $$('.stk').forEach(q => q.classList.remove('sel')); }; $('#stickers').onpointerdown = e => { if (e.target.id === 'stickers') $('#sheet').onpointerdown(); };
function stickersOn(x, w, h, cache = new Map()) { for (const k of S.stickers) { const px = Math.round(k.s * w), key = k.n + px; if (!cache.has(key)) cache.set(key, stamp(k.n, px)); x.save(); x.translate(k.x * w, k.y * h); x.rotate(k.a / 57.2958); x.drawImage(cache.get(key), -px / 2, -px / 2); x.restore(); } }
const finalSheet = (width) => { const L = LAYOUTS[S.layout], c = renderFrame(S.theme, S.layout, pics(), width ?? L.W * (L.cols > 1 || S.layout === 'solo' ? 1.5 : 2), S); stickersOn(c.getContext('2d'), c.width, c.height); return c; };
function queueGallerySave() {
  if (!galleryPhoto || $('#decor').hidden) return;
  clearTimeout(galleryTimer);
  galleryTimer = setTimeout(flushGallerySave, 160);
}
function flushGallerySave() {
  if (!galleryTimer) return;
  clearTimeout(galleryTimer);
  galleryTimer = undefined;
  const session = galleryPhoto;
  const { id, name, phone, created } = session;
  const status = $('#gallerySaveStatus');
  status.textContent = 'Menyimpan ke galeri…';
  const encoded = (async () =>
    toBlob(finalSheet(Math.min(1000, LAYOUTS[S.layout].W)), 'image/jpeg')
  )().catch(() => null);
  galleryWrites = galleryWrites.then(async () => {
    const blob = await encoded;
    if (!blob) throw new Error('Foto galeri gagal dibuat');
    await pinPhoto({ id, name, phone, created, blob }, session.pinned);
    session.pinned = true;
    if (galleryPhoto === session) status.textContent = 'Foto tersimpan di galeri.';
  }).catch(() => {
    if (galleryPhoto === session) status.textContent = 'Foto gagal disimpan ke galeri. Kamu masih bisa mengunduhnya.';
  });
}
const fname = e => `cekrek-${S.theme}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '')}.${e}`;
async function busy(btn, label, fn) { const t = btn.textContent; btn.disabled = true; btn.textContent = label; try { await fn(); } catch (e) { console.error(e); $('#saveInfo').textContent = 'Gagal: ' + e.message; } finally { btn.disabled = false; btn.textContent = t; } }
$('#savePng').onclick = e => busy(e.target, 'Menyimpan…', async () => { download(await toBlob(finalSheet()), fname('png')); toast('Foto tersimpan di folder unduhan'); });
$('#saveVid').hidden = !flags.live || !canVideo(); $('#saveVid').onclick = e => busy(e.target, 'Membuat video…', async () => { const L = LAYOUTS[S.layout], lay = renderLayers(S.theme, S.layout, L.H / L.W > 2 ? 540 : 900, S), clips = S.picked.map(i => S.shots[i].clip.map(c => filtered(c, S.filter))), cache = new Map(); const r = await liveFrame(lay, clips, (x, w, h) => stickersOn(x, w, h, cache), p => $('#saveInfo').textContent = `Merekam live frame ${Math.round(p * 100)}%`); $('#saveInfo').textContent = ''; download(r.blob, fname(r.ext)); toast('Live frame tersimpan di folder unduhan'); });
$('#print').onclick = e => busy(e.target, 'Menyiapkan…', async () => { const u = URL.createObjectURL(await toBlob(finalSheet())), duo = S.layout.startsWith('strip'), a = $('#printArea'); a.className = duo ? 'duo' : ''; const im = Array.from({ length: duo ? 2 : 1 }, () => el('img', { src: u, alt: '' })); a.replaceChildren(...im); await Promise.all(im.map(i => i.decode())); print(); });
$('#share').hidden = !navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }); $('#share').onclick = e => busy(e.target, 'Menyiapkan…', async () => { try { await navigator.share({ files: [new File([await toBlob(finalSheet())], fname('png'), { type: 'image/png' })] }); } catch (x) { if (x.name !== 'AbortError') throw x; } });
$('#again').onclick = () => { flushGallerySave(); galleryPhoto = null; sessionForm.reset(); S.shots = []; S.stickers = []; S.caption = $('#caption').value = ''; S.filterTouched = false; S.filter = flags.color && themeById(S.theme).mono ? 'bw' : 'asli'; step('setup'); };

// ---------- sihir tangan ----------
const GUIDE = { ketuk: ['👌', { jendela: 'Ketuk jempol dan telunjuk: tancapkan satu sudut. Empat titik jadi jendela, maksimal 3 jendela' }], seret: ['🤏', { jendela: 'Cubit dan tahan di sudut atau di dalam jendela: ubah bentuk atau geser' }], buka: ['🖐', { partikel: 'Telapak terbuka: bentuk mengembang di atas tangan', mochi: 'Telapak terbuka: teman duduk di tanganmu', jari: 'Angkat jari: permen muncul satu per satu', bingkai: 'Dua telapak terbuka: tabung segi lima, tiap sisi filternya beda', kosmos: 'Telapak terbuka: galaksi berputar' }], kepal: ['✊', { partikel: 'Kepal lalu buka: menyusut, kemudian meledak', mochi: 'Kepal lalu buka: sembunyi, kemudian ciluk ba', jari: 'Kepal: semua permen sembunyi', bingkai: 'Dua kepalan: tutup bingkai', jendela: 'Kepal 1 detik: tutup semua jendela', kosmos: 'Kepal: hati yang berdetak' }], peace: ['✌️', { partikel: 'Peace: ganti bentuk', mochi: 'Peace: ganti teman', jari: 'Peace: taburan bintang', jendela: 'Peace: ganti filter jendela terakhir', kosmos: 'Peace: tulisanmu dari partikel' }], cubit: ['👌', { bingkai: 'Tempelkan jempol dan telunjuk: ganti filter', mochi: 'Cubit: gepengkan temanmu', kosmos: 'Oke: bintang' }], tunjuk: ['☝️', { partikel: 'Menunjuk: aduk partikelnya', kosmos: 'Satu telunjuk: Saturnus berputar di ujung jari' }], saranghae: ['🫰', { partikel: 'Finger heart: hati beterbangan', mochi: 'Finger heart: temanmu melompat senang', jari: 'Finger heart: hati beterbangan', kosmos: 'Finger heart: bunga' }], metal: ['🤘', { partikel: 'Rock: bunga bermekaran', mochi: 'Rock: bunga bermekaran', jari: 'Rock: bunga bermekaran', kosmos: 'Rock: kupu-kupu' }], dua: ['🙌', { partikel: 'Dua tangan: perbesar dan putar', mochi: 'Dua tangan: dua teman, dekatkan supaya berpelukan', jari: 'Dua tangan: kalung manik', bingkai: 'Dua tangan, jempol dan telunjuk terbuka: bingkai muncul di antaranya', kosmos: 'Dua tangan: perbesar dan miringkan' }], jentik: ['🫰', { bingkai: 'Jentikkan jari: filter hilang, jentikkan lagi: muncul' }], hatibesar: ['🫶', { partikel: 'Hati dua tangan: hati raksasa', mochi: 'Hati dua tangan: hati raksasa', jari: 'Hati dua tangan: hati raksasa' }] };
const MODE3 = ['bingkai', 'jendela', 'kosmos', 'partikel', 'mochi', 'jari'].map(k => FX.find(f => f[0] === k)); for (const [k, n] of MODE3) $('#modes').append(el('button', { type: 'button', textContent: n, role: 'tab', onclick: () => { S.mode = k; applyMode(); drawMode(); } }));
function drawMode() { [...$('#modes').children].forEach((b, i) => b.setAttribute('aria-selected', MODE3[i][0] === S.mode)); $$('[data-mode]').forEach(p => p.hidden = p.dataset.mode !== S.mode); $('#guide').replaceChildren(...Object.entries(GUIDE).filter(([, g]) => g[1][S.mode]).map(([k, [e, t]]) => { const l = el('li', {}, el('span', { textContent: e, ariaHidden: 'true' }), el('div', { textContent: t[S.mode] })); l.dataset.g = k; return l; })); }
let lt; function light(g) { $$('#guide li').forEach(l => l.classList.toggle('on', l.dataset.g === g)); clearTimeout(lt); lt = setTimeout(() => $$('#guide li').forEach(l => l.classList.remove('on')), 1400); }
const ISI = { kartun: 'Kartun', termal: 'Termal', sketsa: 'Sketsa', neon: 'Neon', komik: 'Komik', piksel: 'Piksel', ascii: 'ASCII', bitmap: 'Bitmap', galaksi: 'Galaksi', kaca: 'Kaca Permen' };
const SHAPES = { hati: 'Hati', kucing: 'Kucing', kelinci: 'Kelinci', saturnus: 'Saturnus', bunga: 'Bunga', pita: 'Pita', bintang: 'Bintang', kupu: 'Kupu-kupu', galaksi: 'Galaksi' }, PETN = { kucing: 'Kucing', kelinci: 'Kelinci', beruang: 'Beruang', kodok: 'Kodok', ayam: 'Anak Ayam', hantu: 'Hantu' }, PAL = { asli: 'Asli', stroberi: 'Stroberi', lavender: 'Lavender', laut: 'Laut', matcha: 'Matcha', senja: 'Senja' };
const withMagic = f => () => magic ? f() : toast('Nyalakan kamera dulu, ya'); const syncMagicChips = () => chips.all.forEach(f => f());
chips('#shapes', Object.entries(SHAPES), () => magic?.shape ?? 'hati', v => withMagic(() => magic.setShape(v))()); chips('#petsel', Object.entries(PETN), () => magic?.pet ?? 'kucing', v => withMagic(() => magic.setPet(v))()); chips('#palettes', Object.entries(PAL), () => magic?.palette ?? 'asli', v => withMagic(() => magic.palette = v)());
chips('#isi', Object.entries(ISI), () => magic?.bingkai.filter ?? 'kartun', v => withMagic(() => magic.bingkai.atur(v))());
$('#rangka').onclick = withMagic(() => { magic.rangka.nyala = !magic.rangka.nyala; $('#rangka').setAttribute('aria-pressed', magic.rangka.nyala); });
chips('#isiJendela', Object.entries(ISI), () => magic?.jendela.filter ?? 'kartun', v => withMagic(() => magic.jendela.atur(v))()); $('#tutupJendela').onclick = withMagic(() => magic.jendela.bersih());
const kata = withMagic(() => magic.setKata($('#kata').value.trim() || 'I LOVE U')); $('#kataGo').onclick = kata; $('#kata').onkeydown = e => { if (e.key === 'Enter') kata(); };
const word = withMagic(() => { const w = $('#word').value.trim(); if (!w) return $('#word').focus(); magic.setShape('teks', false, w); syncMagicChips(); }); $('#wordGo').onclick = word; $('#word').onkeydown = e => { if (e.key === 'Enter') word(); };
$('#snap').onclick = async () => { shutter(); const c = grab(); const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); download(await toBlob(c), `cekrek-sihir-${Date.now()}.png`); toast('Foto tersimpan di folder unduhan'); };
$('#rec').hidden = !canVideo(); let rec; async function stopRec() { const r = rec; rec = null; clearInterval(r.t); $('#rec').textContent = 'Rekam video'; $('#magicInfo').textContent = ''; const o = await r.r.stop(); download(o.blob, `cekrek-sihir-${Date.now()}.${o.ext}`); toast('Video tersimpan di folder unduhan'); }
$('#rec').onclick = () => { if (rec) return stopRec(); let s = 0; rec = { r: recorder(stage) }; $('#rec').textContent = 'Selesai'; $('#magicInfo').textContent = 'Merekam 0 dari 30 detik'; rec.t = setInterval(() => { $('#magicInfo').textContent = `Merekam ${++s} dari 30 detik`; if (s >= 30) stopRec(); }, 1000); };
$('#full').onclick = () => $('#stageWrap').requestFullscreen?.().catch(() => toast('Layar penuh tidak didukung di browser ini'));

// mode tanpa kamera: kursor = tangan
// Klik atau sentuh panggung = ketukan jari, untuk mode tanpa kamera dan layar sentuh.
const titikPanggung = e => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 4 / 3, y: (e.clientY - r.top) / r.height }; };
stage.addEventListener('pointerdown', e => { if (!source || magic?.mode !== 'jendela') return; stage.setPointerCapture(e.pointerId); const p = titikPanggung(e); magic.kabar({ k: magic.jendela.tekan('klik' + e.pointerId, p), p }); });
stage.addEventListener('pointermove', e => { if (magic?.mode === 'jendela') magic.jendela.geser('klik' + e.pointerId, titikPanggung(e)); });
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, e => magic?.jendela.lepas('klik' + e.pointerId));
stage.addEventListener('pointermove', e => { if (source !== 'demo') return; const r = stage.getBoundingClientRect(); demo.x = (e.clientX - r.left) / r.width * 4 / 3; demo.y = (e.clientY - r.top) / r.height; });
for (const [k, e] of [['bingkai', '🖼️'], ['tabung', '🙌'], ['buka', '🖐'], ['tunjuk', '☝️'], ['kepal', '✊'], ['peace', '✌️'], ['cubit', '👌'], ['saranghae', '🫰'], ['metal', '🤘'], ['hatibesar', '🫶']]) { const b = el('button', { type: 'button', textContent: e, onclick: () => demo.pose = k }); b.setAttribute('aria-label', NAMES[k]); $('#poses').append(b); } $('#poses').append(el('button', { type: 'button', textContent: 'Dua tangan', onclick: e => { demo.two = !demo.two; e.target.setAttribute('aria-pressed', demo.two); } }));
addEventListener('keydown', e => { if (e.target.closest('input,button,.stk,dialog')) return; if (e.code === 'Space' && source) { if (S.screen === 'booth' && !$('#setup').hidden) { e.preventDefault(); preparePhoto(); } if (S.screen === 'magic') { e.preventDefault(); $('#snap').click(); } } if (e.key === 'Escape' && S.busy) $('#cancel').click(); });
addEventListener('pagehide', stopCam);

const panel=$('#setup .panel')
const groups=[
 ['Frame',[panel.querySelector('[data-gallery]')]],
 ['Layout',[$('#layouts').closest('fieldset')]],
 ['Filter',[$('#faceOptions'),$('#effects').closest('fieldset')].filter(x=>!x.hidden)],
 ['Timer',[panel.querySelector('.two')]]
].filter(([,nodes])=>nodes.length)
const next=el('button',{className:'red'})
panel.append(next)
function wizard(i){
 groups.forEach(([,nodes],k)=>nodes.forEach(n=>n.hidden=i!==k))
 ;[...$('#steps').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 next.textContent=i===groups.length-1?'Kembali ke kamera':'Lanjut · '+groups[i+1][0]
 next.onclick=()=>i===groups.length-1?$('#slotBooth').scrollIntoView({behavior:'smooth',block:'center'}):wizard(i+1)
}
groups.forEach(([name],i)=>$('#steps').append(el('button',{textContent:(i+1)+' '+name,onclick:()=>wizard(i)})))
wizard(0)
// ---------- mulai ----------
$('#nframe').textContent = enabledThemes.length;
drawMode();
sync();
setTheme(S.theme,true);
go('home');
await fontsReady();
drawGalleries();
showHome(settings.home, today, id => previewFrame(id, chooseHome));
let pending;
try { pending=localStorage.getItem('ihc.order.frame'); } catch { /* Free frames also work in private mode. */ }
if (pending && pending.split(',').every(k=>settings.enabled.includes(k)&&themeById(k).locked)) purchase(pending,chooseHome);
if (new URLSearchParams(location.search).has('uji')) window.uji = { S, get magic() { return magic; }, get demo() { return demo; }, get studio() { return studio; }, finalSheet };
