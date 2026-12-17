import { settings, themeById } from "./frames.js";
export const money = (price) => "Rp" + price.toLocaleString("id-ID");
const get = (id) => document.getElementById(id);
const modal = get("checkout"),
  form = get("customer"),
  payment = get("payment"),
  check = get("verify"),
  status = get("payStatus"),
  reference = get("referenceForm");
get("closeCheckout").onclick = () => modal.close();
async function post(action, data) {
  const r = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await r.json();
  if (!r.ok)
    throw Object.assign(Error(result.error || "Periksa koneksi internet."), {
      status: r.status,
    });
  return result;
}
export function purchase(frame, choose) {
  if (modal.open) return;
  const key = "ihc.order." + frame;
  let id;
  try {
    id = localStorage.getItem(key);
  } catch {
    alert("Aktifkan penyimpanan browser untuk menggunakan frame premium.");
    return;
  }
  const price = settings.frames[frame].price;
  get("product").src = "/previews/" + frame + ".webp";
  get("purchaseTitle").textContent = themeById(frame).name;
  function reset() {
    form.reset();
    reference.reset();
    get("price").textContent = money(price);
    status.textContent = "";
    get("orderNumber").textContent = "";
    payment.hidden = check.hidden = true;
    get("product").hidden = form.hidden = !!id;
  }
  function forget() {
    localStorage.removeItem(key);
    if (localStorage.getItem("ihc.order.frame") === frame)
      localStorage.removeItem("ihc.order.frame");
    id = null;
    reset();
  }
  async function request(action, body) {
    const buttons = modal.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    status.textContent = "Memproses…";
    try {
      const result = await post(action, body);
      if (result.id) {
        id = result.id;
        localStorage.setItem(key, id);
        localStorage.setItem("ihc.order.frame", frame);
      }
      reset();
      get("price").textContent = money(result.price);
      get("orderNumber").textContent = id;
      if (result.status === "pending") {
        payment.hidden = false;
        get("merchant").textContent = result.payment.merchant;
        get("qrImage").src = get("downloadQr").href = result.payment.image;
        get("downloadQr").download = result.payment.image.startsWith(
          "data:image/png",
        )
          ? "qris.png"
          : "qris.jpg";
      } else if (result.status === "review") {
        check.hidden = false;
        status.textContent =
          "Menunggu konfirmasi admin. Cek kembali setelah pembayaran diverifikasi.";
      } else if (result.status === "paid") {
        const updated = await import(
          "./frames.js?order=" + encodeURIComponent(id)
        );
        await updated.fontsReady();
        const next = updated.THEMES.find((t) => t.id === frame);
        if (!next || next.locked)
          throw Error("Akses belum tersedia. Hubungi admin.");
        Object.assign(themeById(frame), next, { locked: false });
        for (const label of document.querySelectorAll(
          '[data-id="' + frame + '"] .cost',
        ))
          label.textContent = "Terbuka";
        forget();
        modal.close();
        choose(frame);
      } else {
        forget();
        status.textContent =
          result.status === "expired"
            ? "Akses telah berakhir."
            : "Pembayaran ditolak. Hubungi admin jika saldo sudah terpotong.";
      }
    } catch (e) {
      if (e.status === 404) forget();
      else if (id) check.hidden = false;
      status.textContent = e.message;
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  }
  reset();
  modal.showModal();
  form.onsubmit = (e) => {
    e.preventDefault();
    request("checkout", {
      ...Object.fromEntries(new FormData(form)),
      frame,
      price,
    });
  };
  reference.onsubmit = (e) => {
    e.preventDefault();
    request("submit", { id, reference: reference.elements.reference.value });
  };
  check.onclick = () => request("status", { id });
  if (id) request("status", { id });
}
