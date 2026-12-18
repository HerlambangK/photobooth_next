import { useState, useEffect } from "react";
import { Card } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
async function post(action, body) {
  const r = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
export function Qris({ initial, onSave }) {
  const [image, setImage] = useState(initial?.image || ""),
    [message, notify] = useState(""),
    [busy, wait] = useState(false);
  function upload(e) {
    const file = e.target.files[0];
    setImage("");
    notify("");
    if (!file) return;
    if (file.size > 525000)
      return notify("Pilih gambar berukuran maksimal 512 KB.");
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }
  async function submit(e) {
    e.preventDefault();
    const merchant = e.currentTarget.merchant.value.trim();
    wait(true);
    try {
      await post("qris", { image, merchant });
      onSave({ image, merchant });
      notify("QRIS tersimpan untuk pesanan baru.");
    } catch (err) {
      notify(err.message);
    } finally {
      wait(false);
    }
  }
  return (
    <Card className="p-6 grid gap-5 sm:grid-cols-2">
      <form className="grid gap-4 content-start" onSubmit={submit}>
        <h2 className="text-lg font-bold">QRIS statis</h2>
        <label>
          Nama merchant
          <Input
            name="merchant"
            required
            minLength={2}
            maxLength={80}
            defaultValue={initial?.merchant}
          />
        </label>
        <label>
          Gambar QRIS (PNG atau JPG, maksimal 512 KB)
          <Input type="file" accept="image/png,image/jpeg" onChange={upload} />
        </label>
        <p className="text-sm text-muted-foreground">
          Pindai gambar dan pastikan nama penerima benar sebelum menyimpan.
          Pesanan lama tetap memakai QRIS sebelumnya.
        </p>
        <Button disabled={!image || busy}>Simpan QRIS</Button>
        <p role="status">{message}</p>
      </form>
      {image && (
        <img className="max-h-96 mx-auto" src={image} alt="Pratinjau QRIS" />
      )}
    </Card>
  );
}
const labels = {
  pending: "Belum dikonfirmasi",
  review: "Perlu diperiksa",
  paid: "Lunas",
  rejected: "Ditolak",
};
export function Orders({ theme }) {
  const [data, setData] = useState(null),
    [message, notify] = useState(""),
    [busy, wait] = useState(false);
  async function load(page = 0) {
    wait(true);
    notify("");
    try {
      setData({ ...(await post("orders", { page })), page });
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function decide(o, approve) {
    if (
      !confirm(
        (approve
          ? "Nominal dan referensi sudah sesuai dengan mutasi merchant? Buka akses"
          : "Tolak pembayaran") +
          " untuk " +
          o.name +
          " · " +
          o.reference +
          "?",
      )
    )
      return;
    wait(true);
    try {
      await post("review", { id: o.id, approve });
      await load(data.page);
    } catch (e) {
      notify(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <Card className="p-5 gap-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <strong>Verifikasi pesanan</strong>
        <Button variant="outline" disabled={busy} onClick={() => load()}>
          Muat ulang
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Cocokkan merchant, nominal, dan nomor referensi dengan transaksi masuk
        di aplikasi merchant. Setelah disetujui, akses berlaku 24 jam.
      </p>
      {message && (
        <p role="alert" className="text-destructive">
          {message}
        </p>
      )}
      {data?.orders.length === 0 && "Belum ada pesanan."}
      {data?.orders.map((o) => (
        <div
          key={o.id}
          className="grid gap-3 border-t pt-4 lg:grid-cols-3 text-sm"
        >
          <div>
            <strong>
              {o.name} · {o.phone}
            </strong>
            <p>
              {o.frame
                .split(",")
                .map((k) => theme(k)?.name)
                .join(", ")}
            </p>
            <small>
              {o.id} · {new Date(o.created).toLocaleString("id-ID")}
            </small>
          </div>
          <div>
            <strong>
              Rp{o.price.toLocaleString("id-ID")} · {o.merchant}
            </strong>
            <p>Referensi {o.reference || "—"}</p>
          </div>
          <div>
            <strong className="text-primary">{labels[o.status]}</strong>
            {o.reviewer && <p>{o.reviewer}</p>}
            {o.status === "review" && (
              <div className="mt-2 flex gap-2">
                <Button disabled={busy} onClick={() => decide(o, true)}>
                  Setujui
                </Button>
                <Button
                  disabled={busy}
                  variant="outline"
                  onClick={() => decide(o, false)}
                >
                  Tolak
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
      {data && (
        <div className="flex gap-3">
          <Button
            variant="outline"
            disabled={busy || !data.page}
            onClick={() => load(data.page - 1)}
          >
            Sebelumnya
          </Button>
          <Button
            variant="outline"
            disabled={busy || !data.more}
            onClick={() => load(data.page + 1)}
          >
            Selanjutnya
          </Button>
        </div>
      )}
    </Card>
  );
}
