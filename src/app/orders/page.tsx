import Link from "next/link";
import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { formatPaise } from "@/lib/money";

export default async function OrdersPage() {
  const user = await requireUserPage("/orders");
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My orders</h1>
      {orders.length === 0 ? (
        <p className="rounded-card border border-line-200 bg-surface p-6 text-ink-600">No orders yet. <Link href="/products" className="text-brand-600 underline">Start shopping</Link></p>
      ) : (
        <ul className="divide-y divide-line-200 rounded-card border border-line-200 bg-surface">
          {orders.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center gap-4 p-4">
              <span className="font-bold">PP-{o.orderNo}</span>
              <span className="text-sm text-ink-600">{o.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" })}</span>
              <span className="text-sm text-ink-600">{o._count.items} {o._count.items === 1 ? "item" : "items"}</span>
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium capitalize text-brand-700">{o.status}</span>
              <span className="ml-auto font-bold">{formatPaise(o.totalPaise)}</span>
              <Link href={`/orders/${o.id}`} className="text-brand-600 underline">View</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
