import { redirect } from "next/navigation";
import { admin, config, listFrames } from "../../lib/db";

import { qr } from "../../lib/payment";
import Dashboard from "./dashboard";
export default async function Page() {
  const email = await admin();
  if (!email) redirect("/login");
  const catalog = (await listFrames()).map(({ id, name, cat }) => ({
    id,
    name,
    cat,
  }));
  const payment = await qr();
  return (
    <Dashboard
      initial={await config()}
      catalog={catalog}
      email={email}
      payment={payment ? { merchant: payment.merchant, image: payment.image } : null}
    />
  );
}
