// The public settings never contain the dashboard key or any visitor data.
export const switches = {
  magic: "Sihir Tangan 3D",
  studio: "Studio 3D",
  hands: "Efek tangan di photobooth",
  face: "Filter wajah",
  demo: "Coba tanpa kamera",
  color: "Filter warna foto",
  stickers: "Stiker",
  caption: "Tulisan & tanggal",
  live: "Simpan live frame",
  print: "Cetak foto",
  social: "Media sosial di situs & footer foto",
};
const featured = ["dokter-care", "ihc", "medis-pulse"];

export function normalize(value, ids) {
  const flags = Object.fromEntries(
    Object.keys(switches).map((k) => [k, value?.flags?.[k] !== false]),
  );
  const enabled = Array.isArray(value?.enabled)
    ? ids.filter((id) => value.enabled.includes(id))
    : ids;
  if (!enabled.length) enabled.push(ids[0]);
  const home = Array.isArray(value?.home) ? value.home : featured;
  const selected = [...new Set(home)].filter((id) => enabled.includes(id));
  return {
    flags,
    enabled: [...enabled],
    home: selected.length ? selected : enabled.slice(0, 1),
  };
}

export function validSettings(value) {
  const list = (a) =>
    Array.isArray(a) &&
    a.length > 0 &&
    a.length <= 500 &&
    new Set(a).size === a.length &&
    a.every((id) => typeof id === "string" && /^[a-z0-9_-]{1,64}$/i.test(id));
  return (
    value &&
    Object.keys(value).every((k) => ["flags", "home", "enabled"].includes(k)) &&
    value.flags &&
    Object.keys(value.flags).length === Object.keys(switches).length &&
    Object.keys(switches).every((k) => typeof value.flags[k] === "boolean") &&
    list(value.enabled) &&
    list(value.home) &&
    value.home.every((id) => value.enabled.includes(id))
  );
}
