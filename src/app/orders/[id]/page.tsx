import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { formatPaise } from "@/lib/money";
import { OrderTimeline } from "@/components/order-timeline";
import { ReorderButton } from "@/components/reorder-button";
import { uuid } from "@/lib/validation/shop";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUserPage(`/orders/${id}`);
  if (!uuid.safeParse(id).success) notFound();
  // Always fetched by order id AND user id: another user's order looks like a missing one.
  const order = await db.order.findFirst({ where: { id, userId: user.id }, include: { items: { include: { variant: { select: { productId: true } } } } } });
  if (!order) notFound();
  return (
    <div className="space-y-4">
      <p><Link href="/orders" className="text-brand-600 underline">← All orders</Link></p>
      <h1 className="text-2xl font-bold">Order PP-{order.orderNo} <span className="text-base font-normal text-ink-600 capitalize">· {order.status}</span></h1>
      <OrderTimeline status={order.status} />
      <p className="text-sm text-ink-600">{order.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
      <div className="overflow-x-auto rounded-card border border-line-200 bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-50"><tr><th className="p-3">Product</th><th className="p-3">Pack</th><th className="p-3">Qty</th><th className="p-3">Price paid</th><th className="p-3">Discount</th></tr></thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} className="border-t border-line-200">
                <td className="p-3"><Link className="hover:underline" href={`/products/${i.variant.productId}`}>{i.productName}</Link></td>
                <td className="p-3">{i.variantLabel}</td><td className="p-3">{i.quantity}</td>
                <td className="p-3">{formatPaise(i.unitPricePaise)}</td><td className="p-3">{i.discountPct ? `${i.discountPct}%` : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ml-auto max-w-xs space-y-1 rounded-card border border-line-200 bg-surface p-4">
        <p className="flex justify-between"><span>Subtotal</span><span>{formatPaise(order.subtotalPaise)}</span></p>
        {order.discountPaise > 0 && <p className="flex justify-between text-info-600"><span>Discount</span><span>− {formatPaise(order.discountPaise)}</span></p>}
        <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatPaise(order.totalPaise)}</span></p>
      </div>
      <ReorderButton orderId={order.id} />
      <div className="rounded-card border border-line-200 bg-surface p-4 text-sm">
        <p className="font-medium">Delivery address</p>
        <p>{order.shipName}, {order.phone}</p><p>{order.addressLine}, {order.city} {order.pincode}</p>
        <p className="mt-2 text-ink-600">Payment: <span className="uppercase">{order.paymentMethod}</span> (demo)</p>
      </div>
    </div>
  );
}
