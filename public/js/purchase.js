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
const cart = new Set();
const basket = get("basket");
let onChoose;
function drawCart() {
  get("cart").textContent = "Keranjang (" + cart.size + ")";
  const items = get("items");
  items.replaceChildren();
  let sum = 0;
  for (const id of cart) {
    const row = document.createElement("div");
    const price = settings.frames[id].price;
    sum += price;
    row.textContent = themeById(id).name + " · " + money(price);
    const remove = document.createElement("button");
    remove.textContent = "Hapus";
    remove.onclick = () => {
      cart.delete(id);
      drawCart();
    };
    row.append(remove);
    items.append(row);
  }
  get("total").textContent = cart.size
    ? "Total " + money(sum)
    : "Belum ada frame premium.";
  get("proceed").disabled = !cart.size;
}
get("more").onclick = () => {
  basket.close();
  if (document.body.dataset.screen === "home") get("catalog").showModal();
};
get("cart").onclick = () => {
  drawCart();
  basket.showModal();
};
get("proceed").onclick = () => {
  basket.close();
  checkout([...cart].join(","), onChoose);
};
export function purchase(frame, choose) {
  let pending;
  try {
    pending = localStorage.getItem("ihc.order.frame");
  } catch {
    alert("Aktifkan penyimpanan browser untuk menggunakan frame premium.");
    return;
  }
  if (pending === frame) return checkout(frame, choose);
  if (pending && pending.split(",").includes(frame))
    return checkout(pending, choose);
  if (localStorage.getItem("ihc.order." + frame))
    return checkout(frame, choose);
  if (frame.includes(",")) return;
  if (cart.size >= 20 && !cart.has(frame)) return alert("Maksimal 20 frame.");
  cart.add(frame);
  onChoose = choose;
  get("cart").click();
}
function checkout(frame, choose) {
  const ids = frame.split(",");
  const first = ids[0];
  if (modal.open) return;
  const key = "ihc.order." + frame;
  let id;
  try {
    id = localStorage.getItem(key);
  } catch {
    alert("Aktifkan penyimpanan browser untuk menggunakan frame premium.");
    return;
  }
  const price = ids.reduce((sum, k) => sum + settings.frames[k].price, 0);
  get("product").src = first.startsWith("png-")
    ? "/art/" + first + "?preview"
    : "/previews/" + first + ".webp";
  get("purchaseTitle").textContent = ids
    .map((k) => themeById(k).name)
    .join(", ");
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
        ids.forEach((k) => cart.delete(k));
        drawCart();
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
        for (const frame of ids) {
          const next = updated.THEMES.find((t) => t.id === frame);
          if (!next || next.locked)
            throw Error("Akses belum tersedia. Hubungi admin.");
          Object.assign(themeById(frame), next, { locked: false });
          for (const label of document.querySelectorAll(
            '[data-id="' + frame + '"] .cost',
          ))
            label.textContent = "Terbuka";
          cart.delete(frame);
        }
        drawCart();
        forget();
        modal.close();
        choose(first);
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
