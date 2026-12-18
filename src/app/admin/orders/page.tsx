import { db } from "@/lib/db";
import { formatPaise } from "@/lib/money";
import { AdvanceStatusButton } from "@/components/advance-status-button";
import { RenewalsForm } from "@/components/renewals-form";

export default async function AdminOrders() {
  const orders = await db.order.findMany({ orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } }, items: true }, take: 200 });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">All orders ({orders.length})</h1>
      <RenewalsForm />
      {orders.length === 0 ? <p className="text-ink-600">No orders yet.</p> : (
        <div className="overflow-x-auto rounded-card border border-line-200 bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-50"><tr><th className="p-3">Order</th><th className="p-3">Date</th><th className="p-3">Customer</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-line-200 align-top">
                  <td className="p-3 font-medium">PP-{o.orderNo}</td>
                  <td className="p-3">{o.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}</td>
                  <td className="p-3">{o.user.name}<br /><span className="text-ink-600">{o.user.email}</span></td>
                  <td className="p-3">{o.items.map((i) => <div key={i.id}>{i.productName} ({i.variantLabel}) × {i.quantity}{i.discountPct ? ` · ${i.discountPct}% off` : ""}</div>)}</td>
                  <td className="p-3 font-bold">{formatPaise(o.totalPaise)}</td>
                  <td className="p-3"><span className="mb-1 block capitalize">{o.status}</span><AdvanceStatusButton orderId={o.id} status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
