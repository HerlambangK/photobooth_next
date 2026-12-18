import { config, unlocked,listFrames } from "../../../lib/db";
import { frameModule } from "../../../lib/catalog";
export async function GET() {
  return new Response(frameModule(await config(), await unlocked(),await listFrames()), {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
