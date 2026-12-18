import { z } from "zod";
import {
  admin,
  listFrames,
  config,
  equal,
  password,
  random,
  sql,
  throttle,
  token,
} from "../../../lib/db";
import { schemaFor } from "../../../lib/catalog";
import { qr, review, submitReference } from "../../../lib/payment";
import { cookies } from "next/headers";
const reply = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const error = (message, status = 400) => reply({ error: message }, status);
const credentials = z.object({
  email: z.email().max(150).toLowerCase(),
  password: z.string().min(10).max(128),
  invite: z.string().max(256).optional(),
});
const customer = z.object({
  name: z.string().trim().min(2).max(50),
  phone: z.string().regex(/^\+?[0-9]{8,15}$/),
  frame: z.string(),
  price: z.number().int(),
});
async function handle(req, action, data) {
  const ip =
    req.headers.get("x-nf-client-connection-ip") ||
    req.headers.get("x-real-ip") ||
    "local";
  if (["login", "register"].includes(action)) {
    if (!(await throttle("auth" + ip, 25)))
      return error("Tunggu 10 menit sebelum mencoba lagi.", 429);
    const { email, password: pass, invite } = credentials.parse(data);
    if (action === "register") {
      if (!equal(invite, process.env.ADMIN_INVITE_CODE))
        return error("Kode undangan tidak valid.", 403);
      const salt = random();
      const rows = await sql(
        "INSERT OR IGNORE INTO admin VALUES(?,?,?) RETURNING email",
        email,
        salt,
        await password(pass, salt),
      );
      if (!rows.length) return error("Email sudah terdaftar.", 409);
    } else {
      const [user] = await sql("SELECT * FROM admin WHERE email=?", email);
      const encoded = await password(pass, user?.salt || random());
      if (!equal(encoded, user?.password))
        return error("Email atau kata sandi salah.", 401);
    }
    await sql("DELETE FROM sessions WHERE expires<?", Date.now());
    await sql(
      "INSERT INTO sessions VALUES(?,?,?)",
      await token("admin", true),
      email,
      Date.now() + 28800000,
    );
    return reply({ ok: true });
  }
  if (action === "logout") {
    await sql("DELETE FROM sessions WHERE token=?", await token("admin"));
    (await cookies()).delete("admin");
    return reply({ ok: true });
  }
  if (action === "settings") {
    if (!(await admin())) return error("Silakan masuk kembali.", 401);
    const settings = schemaFor((await listFrames()).map((t) => t.id)).parse(
      data,
    );
    await sql(
      "INSERT OR REPLACE INTO config VALUES(1,?)",
      JSON.stringify(settings),
    );
    return reply({ ok: true });
  }
  if (action === "qris") {
    if (!(await admin())) return error("Silakan masuk kembali.", 401);
    const { merchant, image } = z
      .object({
        merchant: z.string().trim().min(2).max(80),
        image: z
          .string()
          .max(720000)
          .regex(
            /^data:image\/(?:png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)[a-zA-Z0-9+/]+=*$/,
          ),
      })
      .parse(data);
    await sql("INSERT INTO qr VALUES(?,?,?)", random(), merchant, image);
    return reply({ ok: true });
  }
  if (action === "orders") {
    if (!(await admin())) return error("Silakan masuk kembali.", 401);
    const page = z.number().int().min(0).max(100000).parse(data.page);
    const orders = await sql(
      `SELECT o.id,o.name,o.phone,o.price,o.frame,o.created,o.status,o.reference,o.reviewer,q.merchant
    FROM orders o JOIN qr q ON q.id=o.qr_id ORDER BY (o.status='review') DESC, o.created DESC LIMIT 31 OFFSET ?`,
      page * 30,
    );
    return reply({ orders: orders.slice(0, 30), more: orders.length > 30 });
  }
  if (action === "review") {
    const email = await admin();
    if (!email) return error("Silakan masuk kembali.", 401);
    const { id, approve } = z
      .object({ id: z.string(), approve: z.boolean() })
      .parse(data);
    if (!(await review(id, email, approve)))
      return error("Pesanan sudah diproses atau referensi telah dipakai.", 409);
    return reply({ ok: true });
  }
  if (action === "import") {
    if (!(await admin())) return error("Silakan masuk kembali.", 401);
    const name = z.string().trim().min(2).max(50).parse(data.name);
    const id = "png-" + random().slice(0, 16);
    const { prepare } = await import("../../../lib/upload");
    let art;
    try {
      art = await prepare(Buffer.from(data.png, "base64"));
    } catch {
      return error("Periksa ukuran PNG dan area transparan sesuai templat.");
    }
    await sql(
      "INSERT INTO frames VALUES(?,?,?,?,?)",
      id,
      name,
      "imported",
      art.image,
      art.thumb,
    );
    return reply({ id, name, cat: "imported" });
  }
  if (action === "checkout") {
    const input = customer.parse(data);
    const settings = await config();
    const items = input.frame.split(",");
    const price = items.reduce(
      (n, k) => n + (settings.frames[k]?.price || 0),
      0,
    );
    if (
      items.length > 20 ||
      new Set(items).size !== items.length ||
      items.some(
        (k) => !settings.enabled.includes(k) || !settings.frames[k]?.price,
      ) ||
      price !== input.price
    )
      return error("Pilihan berubah. Muat ulang halaman.", 409);
    const payment = await qr();
    if (!payment) return error("Pembayaran belum diaktifkan oleh admin.", 503);
    if (!(await throttle("order" + ip, 30)))
      return error("Terlalu banyak pesanan. Coba lagi nanti.", 429);
    const owner = await token("visitor", true);
    const id = "IHC-" + random().slice(0, 24);
    await sql(
      "INSERT INTO orders(id,owner,name,phone,frame,price,status,created,qr_id) VALUES(?,?,?,?,?,?,'pending',?,?)",
      id,
      owner,
      input.name,
      input.phone,
      input.frame,
      price,
      Date.now(),
      payment.id,
    );
    return reply({ id, status: "pending", price, payment });
  }
  if (action === "status" || action === "submit") {
    const owner = await token("visitor");
    const id = z
      .string()
      .regex(/^IHC-[a-f0-9]{24}$/)
      .parse(data.id);
    if (action === "submit") {
      const reference = z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9-]{5,50}$/)
        .parse(data.reference);
      if (!(await submitReference(id, owner, reference)))
        return error("Periksa kembali status pesanan.", 409);
    }
    const [order] = await sql(
      "SELECT status,price,qr_id,paid FROM orders WHERE id=? AND owner=?",
      id,
      owner,
    );
    if (!order) return error("Pesanan tidak ditemukan di browser ini.", 404);
    const payment =
      order.status === "pending"
        ? (
            await sql("SELECT merchant,image FROM qr WHERE id=?", order.qr_id)
          )[0]
        : undefined;
    return reply({
      status:
        order.paid && Date.now() - order.paid >= 86400000
          ? "expired"
          : order.status,
      price: order.price,
      payment,
    });
  }
  return error("Tidak ditemukan", 404);
}
export async function POST(req, { params }) {
  const { action } = await params;
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    (req.headers.has("origin") &&
      new URL(req.headers.get("origin")).host !== req.headers.get("host"))
  )
    return error("Akses ditolak", 403);
  try {
    const body = await req.text();
    if (
      body.length >
      (action === "import" ? 1450000 : action === "qris" ? 725000 : 64000)
    )
      return error("Data terlalu besar", 413);
    return await handle(req, action, JSON.parse(body));
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return error("Periksa kembali isian Anda.");
    return error("Layanan belum tersedia. Coba lagi nanti.", 503);
  }
}
