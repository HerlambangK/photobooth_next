"use client";
import "../admin.css";
import { Qris, Orders } from "./payments";
import { useState } from "react";
import {
  QrCode,
  Images,
  SlidersHorizontal,
  Store,
  LogOut,
  Save,
  ArrowUp,
  ArrowDown,
  ReceiptText,
  Star,
  Search,
} from "lucide-react";
import { switches } from "../../lib/settings";
import { Card } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Switch } from "../../components/ui/switch";
const blank = { price: 0, instagram: "", youtube: "", website: "" };
const money = (n) => "Rp" + n.toLocaleString("id-ID");
export default function Dashboard({
  initial,
  catalog: initialCatalog,
  email,
  payment,
}) {
  const [catalog, setCatalog] = useState(initialCatalog);
  const [paymentState, setPayment] = useState(payment);
  const [s, set] = useState(initial),
    [tab, show] = useState("Frame"),
    [query, search] = useState(""),
    [filter, select] = useState("Semua"),
    [id, edit] = useState(initial.home[0]),
    [message, notify] = useState(""),
    [busy, wait] = useState(false);
  const theme = (k) => catalog.find((t) => t.id === k);
  const opt = s.frames[id] || blank;
  const active = s.enabled.includes(id),
    featured = s.home.includes(id);
  function change(patch) {
    set({ ...s, ...patch });
    notify("Belum disimpan");
  }
  function update(patch) {
    change({ frames: { ...s.frames, [id]: { ...opt, ...patch } } });
  }
  function activate(onlyIHC) {
    const enabled = catalog
      .filter((t) => !onlyIHC || t.cat === "ihc")
      .map((t) => t.id);
    const home = s.home.filter((k) => enabled.includes(k));
    change({ enabled, home: home.length ? home : enabled.slice(0, 3) });
    edit(enabled[0]);
    select(onlyIHC ? "IHC" : "Semua");
    search("");
  }
  const matches = catalog.filter(
    (t) =>
      (t.name + " " + t.cat).toLowerCase().includes(query.toLowerCase()) &&
      (filter === "Semua" ||
        (filter === "IHC"
          ? t.cat === "ihc"
          : filter === "Premium"
            ? s.frames[t.id]?.price
            : filter === "Beranda"
              ? s.home.includes(t.id)
              : !s.enabled.includes(t.id))),
  );
  function move(offset) {
    const home = s.home.slice(),
      i = home.indexOf(id);
    home.splice(i, 1);
    home.splice(i + offset, 0, id);
    change({ home });
  }
  async function save() {
    if (!s.home.length) return notify("Pilih minimal satu frame beranda.");
    if (
      Object.values(s.frames).some(
        (f) =>
          f.price !== 0 &&
          (!Number.isInteger(f.price) || f.price < 1000 || f.price > 10000000),
      )
    )
      return notify("Harga harus Rp1.000 – Rp10.000.000.");
    wait(true);
    try {
      const r = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      notify(r.ok ? "Tersimpan" : (await r.json()).error);
    } catch {
      notify("Gagal menyimpan. Coba lagi.");
    } finally {
      wait(false);
    }
  }
  const toggle = (label, checked, onCheckedChange, disabled = false) => (
    <div
      key={label}
      className="flex items-center justify-between gap-3 text-sm font-medium py-2.5"
    >
      {label}
      <Switch aria-label={label} {...{ checked, onCheckedChange, disabled }} />
    </div>
  );
  return (
    <>
      <header className="bg-white border-b">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center gap-3 px-5 py-4">
          <img src="/logo_IHC/ihc_prime_logo.png" alt="IHC" className="w-16" />
          <strong className="mr-auto border-l pl-3 hidden sm:block">
            Photobooth
          </strong>
          <span className="hidden md:inline text-sm text-muted-foreground">
            {email}
          </span>
          <Button variant="outline" asChild>
            <a href="/" target="_blank">
              <Store />
              Buka situs
            </a>
          </Button>
          <Button
            variant="ghost"
            aria-label="Keluar"
            onClick={async () => {
              if (
                (
                  await fetch("/api/logout", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: "{}",
                  })
                ).ok
              )
                location.replace("/login");
            }}
          >
            <LogOut />
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1>Kelola photobooth</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {s.enabled.length} frame aktif · {s.home.length} di beranda · QRIS{" "}
              {paymentState?.merchant || "belum aktif"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span role="status" className="text-sm">
              {message}
            </span>
            <Button onClick={save} disabled={busy}>
              <Save />
              Simpan perubahan
            </Button>
          </div>
        </div>
        <nav className="flex gap-1 mb-5 overflow-auto">
          {[
            ["Frame", Images],
            ["Impor", Images],
            ["Fitur", SlidersHorizontal],
            ["QRIS", QrCode],
            ["Pesanan", ReceiptText],
          ].map(([key, Icon]) => (
            <Button
              variant={tab === key ? "default" : "ghost"}
              key={key}
              onClick={() => show(key)}
            >
              <Icon />
              {key}
            </Button>
          ))}
        </nav>
        <fieldset disabled={busy}>
          {tab === "Frame" && (
            <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
              <Card className="p-5 gap-4 min-w-0">
                <div className="flex gap-3 items-center">
                  <Search size={17} />
                  <Input
                    aria-label="Cari frame"
                    placeholder="Cari frame…"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  <select
                    aria-label="Filter daftar"
                    className="text-sm p-2 border rounded-md"
                    onChange={(e) => select(e.target.value)}
                  >
                    {["Semua", "IHC", "Beranda", "Premium", "Nonaktif"].map(
                      (f) => (
                        <option key={f}>{f}</option>
                      ),
                    )}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => activate(true)}
                  >
                    Hanya IHC
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => activate(false)}
                  >
                    Aktifkan semua
                  </Button>
                  <small className="ml-auto">{matches.length} frame</small>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[45vh] lg:max-h-[65vh] overflow-auto">
                  {!matches.length && <p>Tidak ada frame.</p>}
                  {matches.map((t) => (
                    <button
                      key={t.id}
                      aria-pressed={id === t.id}
                      className="border rounded-xl p-2 text-left aria-pressed:border-primary aria-pressed:ring-1 ring-inset aria-pressed:bg-teal-50/60 hover:bg-muted"
                      onClick={() => edit(t.id)}
                    >
                      <div className="relative bg-slate-100 rounded-lg py-2">
                        <img
                          loading="lazy"
                          alt=""
                          className="mx-auto h-32 shadow-md rounded"
                          src={
                            t.cat === "imported"
                              ? "/art/" + t.id + "?preview"
                              : "/previews/" + t.id + ".webp"
                          }
                        />
                        {s.home.includes(t.id) && (
                          <Star
                            size={16}
                            fill="#ffce59"
                            className="absolute right-2 top-2 text-amber-600"
                          />
                        )}
                      </div>
                      <strong className="text-sm block truncate mt-2">
                        {t.name}
                      </strong>
                      <span className="text-xs text-primary">
                        {!s.enabled.includes(t.id)
                          ? "Nonaktif"
                          : s.frames[t.id]?.price
                            ? money(s.frames[t.id].price)
                            : "Gratis"}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>
              <Card className="p-5 gap-3">
                <h2 className="font-bold text-lg">{theme(id).name}</h2>
                <div className="divide-y">
                  {toggle("Tampilkan di galeri", active, (v) =>
                    change({
                      enabled: v
                        ? [...s.enabled, id]
                        : s.enabled.filter((k) => k !== id),
                      home: s.home.filter((k) => k !== id),
                    }),
                  )}
                  {toggle(
                    "Unggulan di beranda",
                    featured,
                    (v) =>
                      change({
                        home: v
                          ? [...s.home, id]
                          : s.home.filter((k) => k !== id),
                      }),
                    !active,
                  )}
                  {featured && (
                    <div className="flex items-center gap-1 py-1 text-sm">
                      <span className="mr-auto">
                        Urutan {s.home.indexOf(id) + 1}
                      </span>
                      {[-1, 1].map((d) => (
                        <Button
                          key={d}
                          variant="outline"
                          size="icon"
                          aria-label={d < 0 ? "Naik" : "Turun"}
                          disabled={!s.home[s.home.indexOf(id) + d]}
                          onClick={() => move(d)}
                        >
                          {d < 0 ? <ArrowUp /> : <ArrowDown />}
                        </Button>
                      ))}
                    </div>
                  )}
                  {toggle("Frame premium", opt.price !== 0, (v) =>
                    update({ price: v ? 10000 : 0 }),
                  )}
                </div>
                {opt.price !== 0 && (
                  <label>
                    Harga (Rp)
                    <Input
                      type="number"
                      min="1000"
                      max="10000000"
                      value={opt.price ?? ""}
                      onChange={(e) =>
                        update({
                          price:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />
                  </label>
                )}
                <p className="text-sm text-muted-foreground">
                  Teks kecil di bawah foto. Kosongkan untuk menyembunyikan.
                </p>
                {Object.entries({
                  instagram: "Instagram",
                  youtube: "YouTube",
                  website: "Website",
                }).map(([k, n]) => (
                  <label key={k}>
                    {n}
                    <Input
                      maxLength={40}
                      value={opt[k]}
                      placeholder={k === "website" ? "contoh.id" : "@akun"}
                      onChange={(e) => update({ [k]: e.target.value })}
                    />
                  </label>
                ))}
              </Card>
            </div>
          )}
          {tab === "Fitur" && (
            <Card className="p-6 divide-y gap-1">
              {Object.entries(switches).map(([k, n]) =>
                toggle(n, s.flags[k], (v) =>
                  change({ flags: { ...s.flags, [k]: v } }),
                ),
              )}
            </Card>
          )}
          {tab === "Impor" && (
            <ImportForm
              done={(t) => {
                setCatalog([...catalog, t]);
                edit(t.id);
                show("Frame");
                select("Nonaktif");
                search(t.name);
                notify("Impor berhasil. Aktifkan di galeri lalu simpan.");
              }}
            />
          )}
          {tab === "QRIS" && (
            <Qris initial={paymentState} onSave={setPayment} />
          )}
          {tab === "Pesanan" && <Orders theme={theme} />}
        </fieldset>
      </main>
    </>
  );
}
function ImportForm({ done }) {
  const [msg, notify] = useState("");
  async function upload(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get("file");
    if (file.size > 1048576) return notify("Ukuran melebihi 1 MB.");
    notify("Memeriksa gambar…");
    try {
      const reader = new FileReader();
      const png = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const r = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ png, name: form.get("name") }),
      });
      const data = await r.json();
      if (r.ok) done(data);
      else notify(data.error);
    } catch {
      notify("Unggahan gagal. Coba lagi.");
    }
  }
  return (
    <Card className="p-6">
      <form className="grid gap-4 max-w-lg" onSubmit={upload}>
        <h2 className="font-bold">Impor Polaroid · 1 foto</h2>
        <p>
          PNG transparan 1200 × 1500 piksel, maksimal 1 MB. Kosongkan area foto
          1032 × 1110 piksel mulai dari 84 piksel di kiri dan atas. Gunakan
          bagian bawah untuk logo.
        </p>
        <a className="underline text-primary" href="/template.png" download>
          Unduh templat PNG
        </a>
        <label>
          Nama frame
          <Input required name="name" minLength={2} maxLength={50} />
        </label>
        <Input required name="file" type="file" accept="image/png" />
        <Button>Impor frame</Button>
        <p role="status">{msg}</p>
      </form>
    </Card>
  );
}
