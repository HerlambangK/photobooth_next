import { redirect } from "next/navigation";
import { admin, config } from "../../lib/db";
import { catalog } from "../../lib/catalog";
import { qr } from "../../lib/payment";
import Dashboard from "./dashboard";
export default async function Page() {
  const email = await admin();
  if (!email) redirect("/login");
  const payment = await qr();
  return (
    <Dashboard
      initial={await config()}
      catalog={catalog}
      email={email}
      payment={payment || null}
    />
  );
}
