import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { cancelSubscription } from "@/actions/subscriptions";
import { ConfirmButton } from "@/components/confirm-button";

export default async function AccountPage() {
  const user = await requireUserPage("/account");
  const subs = await db.subscription.findMany({ where: { userId: user.id, status: "active" }, include: { variant: { include: { product: { select: { name: true } } } } }, orderBy: { nextDate: "asc" } });
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My account</h1>
      <section className="rounded-card border border-line-200 bg-surface p-4"><p><strong>{user.name}</strong></p><p className="text-ink-600">{user.email}</p></section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">Active subscriptions</h2>
        {subs.length === 0 ? <p className="rounded-card border border-line-200 bg-surface p-4 text-ink-600">No active subscriptions. Tick “Repeat every month” on a product to start one.</p> : (
          <ul className="divide-y divide-line-200 rounded-card border border-line-200 bg-surface">
            {subs.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 p-4">
                <span className="flex-1 font-medium">{s.variant.product.name} · {s.variant.label} × {s.quantity}</span>
                <span className="text-sm text-ink-600">{s.discountPct}% off · next {s.nextDate.toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" })}</span>
                <form action={cancelSubscription}><input type="hidden" name="subscriptionId" value={s.id} /><ConfirmButton message="Cancel this subscription?" className="text-sm text-danger-600 underline">Cancel</ConfirmButton></form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
