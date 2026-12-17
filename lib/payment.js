import { sql } from "./db.js";
export const qr = async () =>
  (
    await sql("SELECT id,merchant,image FROM qr ORDER BY rowid DESC LIMIT 1")
  )[0];
export async function submitReference(id, owner, reference) {
  return (
    (
      await sql(
        "UPDATE orders SET status='review', reference=? WHERE id=? AND owner=? AND status='pending' RETURNING id",
        reference,
        id,
        owner,
      )
    ).length > 0
  );
}
// Only one reviewer may settle an order. Never credit the same payment twice.
export async function review(id, reviewer, approve) {
  const status = approve ? "paid" : "rejected";
  const rows = await sql(
    `UPDATE orders SET status=?,reviewer=?,paid=?
 WHERE id=? AND status='review' AND (?='rejected' OR NOT EXISTS
 (SELECT 1 FROM orders credited WHERE credited.reference=orders.reference AND credited.status='paid')) RETURNING id`,
    status,
    reviewer,
    approve ? Date.now() : null,
    id,
    status,
  );
  return rows.length > 0;
}
