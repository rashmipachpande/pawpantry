import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/guards";
import { AuthForm } from "@/components/auth-form";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/");
  return <div className="px-4 py-12"><AuthForm mode="signup" /></div>;
}
