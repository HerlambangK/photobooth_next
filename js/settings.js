// The public settings never contain the dashboard key or any visitor data.
export const switches = {
  magic: 'Sihir Tangan 3D',
  studio: 'Studio 3D',
  hands: 'Efek tangan di photobooth',
  face: 'Filter wajah',
  demo: 'Coba tanpa kamera',
  color: 'Filter warna foto',
  stickers: 'Stiker',
  caption: 'Tulisan & tanggal',
  live: 'Simpan live frame',
  print: 'Cetak foto',
  social: 'Media sosial',
};
export const storageKey = 'ihc.photobooth.settings.v1';
const featured = ['dokter-care', 'ihc', 'medis-pulse'];
const endpoint = new URL('../settings.json', import.meta.url);

export function normalize(value, ids) {
  const flags = Object.fromEntries(Object.keys(switches).map(k => [k, value?.flags?.[k] !== false]));
  const enabled = Array.isArray(value?.enabled) ? ids.filter(id => value.enabled.includes(id)) : ids;
  if (!enabled.length) enabled.push(ids[0]);
  const home = Array.isArray(value?.home) ? value.home : featured;
  const selected = [...new Set(home)].filter(id => enabled.includes(id));
  return { flags, enabled: [...enabled], home: selected.length ? selected : enabled.slice(0, 1) };
}

export function validSettings(value) {
  const list = a => Array.isArray(a) && a.length > 0 && a.length <= 500 &&
    new Set(a).size === a.length && a.every(id => typeof id === 'string' && /^[a-z0-9_-]{1,64}$/i.test(id));
  return value && Object.keys(value).every(k => ['flags','home','enabled'].includes(k)) &&
    value.flags && Object.keys(value.flags).length === Object.keys(switches).length &&
    Object.keys(switches).every(k => typeof value.flags[k] === 'boolean') &&
    list(value.enabled) && list(value.home) && value.home.every(id => value.enabled.includes(id));
}

export async function loadSettings(themes) {
  const ids = themes.map(t => t.id);
  try {
    const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw Error('settings');
    const data = await response.json();
    if (data.mode === 'shared') return { mode: 'shared', settings: normalize(data.settings, ids) };
    if (data.mode !== 'local') throw Error('mode');
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* storage disabled */ }
    return { mode: 'local', settings: normalize(saved, ids) };
  } catch {
    return { mode: 'offline', settings: normalize(null, ids) };
  }
}

export async function saveSettings(mode, settings, key) {
  if (!validSettings(settings)) throw Error('Pilih minimal satu frame untuk galeri dan beranda.');
  const body = JSON.stringify(settings);
  if (mode === 'local') {
    try { localStorage.setItem(storageKey, body); } catch { throw Error('Penyimpanan browser tidak tersedia.'); }
    return;
  }
  if (mode !== 'shared') throw Error('Muat ulang untuk menyambungkan dashboard.');
  const response = await fetch(endpoint, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body, signal: AbortSignal.timeout(12000), redirect: 'error',
  });
  if (response.status === 401) throw Error('Kunci admin salah. Silakan coba lagi.');
  if (!response.ok || !(await response.json()).saved) throw Error('Gagal menyimpan ke situs. Silakan coba lagi.');
}
