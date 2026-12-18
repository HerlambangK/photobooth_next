import { redirect } from "next/navigation";
import { admin, config, listFrames } from "../../lib/db";

import { qr } from "../../lib/payment";
import Dashboard from "./dashboard";
export default async function Page() {
  const email = await admin();
  if (!email) redirect("/login");
  const payment = await qr();
  return (
    <Dashboard
      initial={await config()}
      catalog={await listFrames()}
      email={email}
      payment={payment || null}
    />
  );
}
