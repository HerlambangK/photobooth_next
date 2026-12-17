import { THEMES, CATS, samplePhotos, renderFrame, fontsReady } from './frames.js';
import { switches, normalize, loadSettings, saveSettings } from './settings.js';

const $ = selector => document.querySelector(selector);
const node = (name, props = {}, ...children) => {
  const element = Object.assign(document.createElement(name), props);
  element.append(...children);
  return element;
};
const ids = THEMES.map(t => t.id);
const byId = new Map(THEMES.map(t => [t.id, t]));
const { mode, settings } = await loadSettings(THEMES);
let draft = structuredClone(settings);
let baseline = JSON.stringify(settings);
let saving = false;
let matches = [];
const cards = new Map();
const previews = new Map();

$('#scope').textContent = {
  shared: 'Mode situs · Perubahan berlaku untuk semua pengunjung setelah halaman dimuat ulang.',
  local: 'Mode perangkat · Pengaturan hanya berlaku di browser ini. Aktifkan IHC_ADMIN_KEY di Netlify untuk mengelola seluruh situs.',
  offline: 'Pengaturan tidak dapat dimuat. Periksa koneksi lalu muat ulang halaman.',
}[mode];
$('#key').hidden = mode !== 'shared';
$('#key').required = mode === 'shared';

function message(text, error = false) {
  $('#notice').textContent = text;
  $('#notice').classList.toggle('error', error);
}
function changed() {
  return baseline !== JSON.stringify(draft);
}
function updateSave() {
  $('#save').disabled = !changed() || saving || mode === 'offline';
}
function mark() {
  updateSave();
  message(changed() ? 'Ada perubahan yang belum disimpan.' : '');
}
function toggle(checked, handler) {
  return node('input', { type: 'checkbox', role: 'switch', checked, className: 'toggle',
    onchange: event => handler(event.target.checked) });
}
function action(label, title, onclick, disabled = false) {
  const button = node('button', { type: 'button', title, onclick, disabled }, label);
  button.setAttribute('aria-label', title);
  return button;
}
function preview(id) {
  if (!previews.has(id)) previews.set(id, renderFrame(id, 'strip3', samplePhotos(), 144));
  const source = previews.get(id);
  const canvas = source.cloneNode();
  canvas.getContext('2d').drawImage(source, 0, 0);
  return canvas;
}
const lazy = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.prepend(preview(target.dataset.id));
    lazy.unobserve(target);
  }
}, { rootMargin: '280px' });

function changeEnabled(group, on) {
  const enabled = new Set(draft.enabled);
  for (const id of group) on ? enabled.add(id) : enabled.delete(id);
  if (!enabled.size) {
    refresh();
    return message('Sisakan minimal satu frame aktif.', true);
  }
  draft.enabled = ids.filter(id => enabled.has(id));
  draft.home = draft.home.filter(id => enabled.has(id));
  const auto = !draft.home.length;
  if (auto) draft.home.push(draft.enabled[0]);
  refresh();
  if (auto) message('Sorotan beranda diganti dengan ' + byId.get(draft.home[0]).name + '.');
}
function pin(id) {
  if (draft.home.includes(id)) {
    if (draft.home.length === 1) return message('Pilih bintang lain sebelum menghapus sorotan terakhir.', true);
    draft.home = draft.home.filter(item => item !== id);
  } else {
    if (!draft.enabled.includes(id)) draft.enabled.push(id);
    draft.home.push(id);
  }
  refresh();
}
function move(i, step) {
  const list = draft.home;
  [list[i], list[i+step]] = [list[i+step], list[i]];
  refresh();
  $('#featured').children[i+step].scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function filter() {
  const q = $('#search').value.trim().toLowerCase();
  const cat = $('#category').value, status = $('#status').value;
  matches = [];
  for (const [id, { card, input }] of cards) {
    const t = byId.get(id);
    const statusOK = !status || (status === 'home' ? draft.home.includes(id) : input.checked === (status === 'on'));
    card.hidden = !statusOK || (cat && t.cat !== cat) || !t.name.toLowerCase().includes(q);
    if (!card.hidden) matches.push(id);
  }
  $('#matches').textContent = matches.length ? matches.length + ' frame' : 'Tidak ada frame yang cocok.';
  $('#enable').disabled = $('#disable').disabled = !matches.length;
}
function refresh() {
  $('#count').textContent = draft.enabled.length + ' / ' + ids.length;
  $('#countHome').textContent = draft.home.length;
  $('#featured').replaceChildren(...draft.home.map((id, i) => {
    const name = byId.get(id).name;
    return node('div', { className: 'pin' }, preview(id), (i+1) + '. ' + name,
      node('div', {},
        action('←', 'Geser ke kiri ' + name, () => move(i,-1), i === 0),
        action('→', 'Geser ke kanan ' + name, () => move(i,1), i === draft.home.length-1),
        action('×', 'Hapus dari beranda ' + name, () => pin(id))));
  }));
  for (const [id, { input, star }] of cards) {
    input.checked = draft.enabled.includes(id);
    star.setAttribute('aria-pressed', draft.home.includes(id));
    star.textContent = draft.home.includes(id) ? '★' : '☆';
  }
  for (const input of document.querySelectorAll('#switches input')) input.checked = draft.flags[input.name];
  filter();
  mark();
}

await fontsReady();
for (const [name, label] of Object.entries(switches)) {
  const input = toggle(draft.flags[name], on => { draft.flags[name] = on; mark(); });
  input.name = name;
  $('#switches').append(node('label', { className: 'feature' }, label, input));
}
for (const [key, name] of Object.entries(CATS)) $('#category').add(new Option(name, key));
for (const t of THEMES) {
  const input = toggle(false, on => changeEnabled([t.id], on));
  const star = action('☆', 'Sorot di beranda · ' + t.name, () => pin(t.id));
  const thumb = node('div', { className:'thumb' }, star);
  thumb.dataset.id = t.id;
  const card = node('div', { className:'card' }, thumb, node('label', { className:'control' }, t.name, input));
  cards.set(t.id, { card, input, star });
  $('#cards').append(card);
  lazy.observe(thumb);
}
$('#search').oninput = $('#category').onchange = $('#status').onchange = filter;
$('#enable').onclick = () => changeEnabled(matches, true);
$('#disable').onclick = () => changeEnabled(matches, false);
$('#onlyIhc').onclick = () => {
  const ihc = THEMES.filter(t => t.cat === 'ihc').map(t => t.id);
  draft.enabled = ihc;
  draft.home = draft.home.filter(id => ihc.includes(id));
  if (!draft.home.length) draft.home = normalize(null, ihc).home;
  $('#category').value = $('#status').value = $('#search').value = '';
  refresh();
};
$('#all').onclick = () => changeEnabled(ids, true);
$('#reset').onclick = () => {
  draft = normalize(null, ids);
  refresh();
};
$('#saveForm').onsubmit = async event => {
  event.preventDefault();
  if (saving || !changed()) return;
  saving = true;
  $('#key').disabled = true;
  updateSave();
  $('#workspace').inert = true;
  message('Menyimpan…');
  try {
    await saveSettings(mode, draft, $('#key').value);
    $('#key').value = '';
    baseline = JSON.stringify(draft);
    message(mode === 'shared' ? 'Pengaturan situs tersimpan.' : 'Tersimpan di browser ini.');
  } catch (error) {
    message(error.message, true);
  } finally {
    saving = false;
    $('#key').disabled = false;
    $('#workspace').inert = false;
    updateSave();
  }
};
window.addEventListener('beforeunload', event => {
  if (changed()) { event.preventDefault(); event.returnValue = true; }
});
$('#workspace').hidden = false;
refresh();
