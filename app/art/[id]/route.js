import { config, sql, unlocked } from "../../../lib/db";
export async function GET(req, { params }) {
  const { id } = await params;
  const preview = new URL(req.url).searchParams.has("preview");
  if (!preview) {
    const s = await config();
    if (
      !s.enabled.includes(id) ||
      (s.frames[id]?.price && !(await unlocked()).includes(id))
    )
      return new Response(null, { status: 403 });
  }
  const [row] = await sql(
    preview
      ? "SELECT thumb AS data FROM frames WHERE id=?"
      : "SELECT image AS data FROM frames WHERE id=?",
    id,
  );
  if (!row?.data) return new Response(null, { status: 404 });
  return new Response(row.data, {
    headers: {
      "Content-Type": preview ? "image/webp" : "image/png",
      "Cache-Control": "private,no-store",
    },
  });
}
