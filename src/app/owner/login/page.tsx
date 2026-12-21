import { redirect } from "next/navigation";
import { OwnerLoginForm } from "@/components/OwnerLoginForm";
import { getPageViewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OwnerLoginPage() {
  const viewer = await getPageViewer();
  if (viewer.owner) redirect("/owner");
  return <OwnerLoginForm />;
}
