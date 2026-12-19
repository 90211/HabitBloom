import { redirect, notFound } from "next/navigation";
import { session } from "../../lib/server";
import App from "../client";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const page = (await params).path?.join("/") || "";
  const publicView = ["", "login", "register", "forgot", "reset"].includes(
    page,
  );
  if (
    !publicView &&
    ![
      "dashboard",
      "habits",
      "garden",
      "calendar",
      "analytics",
      "achievements",
      "challenges",
      "journal",
      "focus",
      "settings",
    ].includes(page)
  )
    notFound();
  if (page !== "reset") {
    const auth = await session();
    if (auth && publicView) redirect("/dashboard");
    if (!auth && !publicView) redirect("/login");
  }
  return <App page={page} publicView={publicView} />;
}
