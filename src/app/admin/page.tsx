import Link from "next/link";
import { db } from "@/lib/db";
import { formatPaise } from "@/lib/money";

export default async function AdminHome() {
  const [products, orders, revenue, low] = await Promise.all([
    db.product.count({ where: { isActive: true } }),
    db.order.count(),
    db.order.aggregate({ _sum: { totalPaise: true } }),
    db.productVariant.findMany({ where: { stock: { lte: 5 }, product: { isActive: true } }, include: { product: { select: { id: true, name: true } } }, orderBy: { stock: "asc" }, take: 20 }),
  ]);
  const card = "rounded-card border border-line-200 bg-surface p-4";
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="text-sm text-ink-600">Active products</p><p className="text-2xl font-bold">{products}</p></div>
        <div className={card}><p className="text-sm text-ink-600">Orders</p><p className="text-2xl font-bold">{orders}</p></div>
        <div className={card}><p className="text-sm text-ink-600">Order value</p><p className="text-2xl font-bold">{formatPaise(revenue._sum.totalPaise ?? 0)}</p></div>
      </div>
      <section>
        <h2 className="mb-2 text-lg font-bold">Low stock (5 or fewer)</h2>
        {low.length === 0 ? <p className="text-ink-600">Nothing is running low.</p> : (
          <ul className="divide-y divide-line-200 rounded-card border border-line-200 bg-surface">
            {low.map((v) => <li key={v.id} className="flex justify-between p-3"><Link className="hover:underline" href={`/admin/products/${v.product.id}/edit`}>{v.product.name} · {v.label}</Link><span className={v.stock === 0 ? "text-danger-600" : "text-warn-600"}>{v.stock === 0 ? "Out of stock" : `${v.stock} left`}</span></li>)}
          </ul>
        )}
      </section>
    </div>
  );
}
