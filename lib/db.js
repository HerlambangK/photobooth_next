import {
  randomBytes,
  createHash,
  timingSafeEqual,
  scrypt as derive,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers.js";
import { builtins, defaults, migrateSettings } from "./catalog.js";
const scrypt = promisify(derive);
let connection;
async function start() {
  const url =
    process.env.TURSO_DATABASE_URL ||
    (process.env.NODE_ENV === "development" ? "file:local.db" : null);
  if (!url) throw Error("Set TURSO_DATABASE_URL");
  const { createClient } = url.startsWith("file:")
    ? await import("@libsql/client")
    : await import("@libsql/client/web");
  const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  await db.executeMultiple(`
 CREATE TABLE IF NOT EXISTS frames(id TEXT PRIMARY KEY,name TEXT NOT NULL,cat TEXT NOT NULL,image BLOB,thumb BLOB);
 CREATE TABLE IF NOT EXISTS frame_designs(id TEXT PRIMARY KEY, drawing TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS admin(email TEXT PRIMARY KEY,salt TEXT NOT NULL, password TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY,data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, owner TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, frame TEXT NOT NULL, price INTEGER NOT NULL,status TEXT NOT NULL, created INTEGER NOT NULL, paid INTEGER, qr_id TEXT NOT NULL, reference TEXT, reviewer TEXT);
 CREATE TABLE IF NOT EXISTS qr(id TEXT PRIMARY KEY,merchant TEXT NOT NULL,image TEXT NOT NULL);
 CREATE UNIQUE INDEX IF NOT EXISTS payment_reference ON orders(reference) WHERE status='paid';
 CREATE INDEX IF NOT EXISTS ownership ON orders(owner,frame,paid);
 CREATE TABLE IF NOT EXISTS attempts(key TEXT PRIMARY KEY,n INTEGER,expires INTEGER);`);
  await db.batch(
    builtins.flatMap(({ meta: t, code }) => [
      {
        sql: "INSERT OR IGNORE INTO frames(id,name,cat) VALUES(?,?,?)",
        args: [t.id, t.name, t.cat],
      },
      {
        sql: "INSERT INTO frame_designs VALUES(?,?) ON CONFLICT(id) DO UPDATE SET drawing=excluded.drawing WHERE drawing<>excluded.drawing",
        args: [t.id, code],
      },
    ]),
    "write",
  );
  return db;
}
export async function sql(sql, ...args) {
  connection ??= start().catch((e) => {
    connection = null;
    throw e;
  });
  return (await (await connection).execute({ sql, args })).rows;
}
export async function listFrames() {
  return sql("SELECT id,name,cat FROM frames ORDER BY rowid");
}
export async function config() {
  const [row] = await sql("SELECT data FROM config WHERE id=1");
  return row ? migrateSettings(JSON.parse(row.data)) : defaults;
}
export const random = () => randomBytes(32).toString("hex");
export const hash = (s) => createHash("sha256").update(s).digest("hex");
export const equal = (a, b) =>
  !!a && !!b && timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
export async function password(value, salt) {
  return (await scrypt(value, salt, 64)).toString("hex");
}
export async function token(name, create = false) {
  const jar = await cookies();
  let raw = jar.get(name)?.value;
  if (create) {
    if (!raw || name === "admin") raw = random();
    jar.set(name, raw, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: name === "admin" ? 28800 : 172800,
    });
  }
  return raw ? hash(raw) : null;
}
export async function admin() {
  const key = await token("admin");
  if (key)
    return (
      await sql(
        "SELECT email FROM sessions WHERE token=? AND expires>?",
        key,
        Date.now(),
      )
    )[0]?.email;
}
export async function unlocked() {
  const key = await token("visitor");
  if (!key) return [];
  return (
    await sql(
      "SELECT frame FROM orders WHERE owner=? AND status='paid' AND paid>?",
      key,
      Date.now() - 86400000,
    )
  ).flatMap((r) => r.frame.split(","));
}
export async function throttle(key, limit) {
  const now = Date.now();
  await sql("DELETE FROM attempts WHERE expires<?", now);
  const [row] = await sql(
    "INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 RETURNING n",
    hash(key),
    now + 600000,
  );
  return row.n <= limit;
}
