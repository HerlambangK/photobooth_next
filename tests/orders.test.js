import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, defaults, frameModule, schema } from "../lib/catalog.js";
import { sql } from "../lib/db.js";
import { review, submitReference } from "../lib/payment.js";

process.env.TURSO_DATABASE_URL = "file::memory:";
delete process.env.TURSO_AUTH_TOKEN;
test("premium drawing data is withheld until payment and hidden frames are omitted", () => {
  const item = { instagram: "@ihc", youtube: "", website: "", price: 12500 };
  const config = {
    ...defaults,
    enabled: ["ihc"],
    home: ["ihc"],
    frames: { ihc: item },
  };
  assert.equal(catalog.length, 80);
  assert.ok(schema.safeParse(config).success);
  assert.ok(
    !schema.safeParse({ ...config, frames: { ihc: { ...item, price: -1000 } } })
      .success,
  );
  assert.ok(!schema.safeParse({ ...config, enabled: ["unknown"] }).success);
  assert.ok(!frameModule(config, []).includes("T('ihc',"));
  assert.ok(!frameModule(config, []).includes("T('ihc-prime',"));
  assert.ok(frameModule(config, ["ihc"]).includes("T('ihc',"));
});
test("only the owner submits a reference and each transfer credits one reviewed order", async () => {
  for (const id of ["a", "b"])
    await sql(
      "INSERT INTO orders(id,name,phone,frame,owner,price,status,created,qr_id) VALUES(?,'Test','0800000000','ihc','visitor',12500,'pending',1,'qr')",
      id,
    );
  assert.equal(await review("a", "admin", true), false);
  assert.equal(await submitReference("a", "other", "123456"), false);
  for (const id of ["a", "b"])
    assert.equal(await submitReference(id, "visitor", "123456"), true);
  assert.equal(await review("a", "admin", true), true);
  assert.equal(await review("a", "admin", false), false);
  assert.equal(await review("b", "admin", true), false);
  assert.equal(await review("b", "admin", false), true);
  assert.equal(await review("b", "admin", true), false);
});

test("catalog and built-in drawings are persisted in libSQL", async () => {
  assert.equal((await sql("SELECT count(*) AS n FROM frames"))[0].n, 80);
  assert.equal((await sql("SELECT count(*) AS n FROM frame_designs"))[0].n, 80);
});
test("import requires the exact transparent photo window", async () => {
  const { prepare } = await import("../lib/upload.js");
  const { readFile } = await import("node:fs/promises");
  const { default: sharp } = await import("sharp");
  const png = await readFile("public/template.png");
  assert.ok((await prepare(png)).thumb.length);
  await assert.rejects(prepare(await sharp(png).resize(600).toBuffer()));
  await assert.rejects(prepare(await sharp(png).flatten().toBuffer()));
});
