import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/guards";
import { AuthForm } from "@/components/auth-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await getCurrentUser()) redirect("/");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return <div className="px-4 py-12"><AuthForm mode="login" next={next} /></div>;
}
