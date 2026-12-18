import Link from "next/link";
import { db } from "@/lib/db";
import { formatPaise } from "@/lib/money";
import { startOfDayIST } from "@/lib/dates";

export default async function AdminHome() {
  const weekStart = startOfDayIST(6);
  const [products, orders, revenue, low, recent] = await Promise.all([
    db.product.count({ where: { isActive: true } }),
    db.order.count(),
    db.order.aggregate({ _sum: { totalPaise: true } }),
    db.productVariant.findMany({ where: { stock: { lte: 5 }, product: { isActive: true } }, include: { product: { select: { id: true, name: true } } }, orderBy: { stock: "asc" }, take: 20 }),
    db.order.findMany({ where: { createdAt: { gte: weekStart } }, select: { createdAt: true, totalPaise: true } }),
  ]);
  // Extra 6: last 7 days (Asia/Kolkata), orders per day and today's totals.
  const days = Array.from({ length: 7 }, (_, i) => {
    const from = startOfDayIST(6 - i), to = startOfDayIST(5 - i);
    const rows = recent.filter((o) => o.createdAt >= from && (i === 6 || o.createdAt < to));
    return { label: from.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }), count: rows.length, paise: rows.reduce((a, o) => a + o.totalPaise, 0) };
  });
  const today = days[6];
  const max = Math.max(1, ...days.map((d) => d.count));
  const card = "rounded-card border border-line-200 bg-surface p-4";
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="text-sm text-ink-600">Active products</p><p className="text-2xl font-bold">{products}</p></div>
        <div className={card}><p className="text-sm text-ink-600">Orders</p><p className="text-2xl font-bold">{orders}</p></div>
        <div className={card}><p className="text-sm text-ink-600">Order value</p><p className="text-2xl font-bold">{formatPaise(revenue._sum.totalPaise ?? 0)}</p></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2" data-testid="admin-today">
        <div className={card}><p className="text-sm text-ink-600">Orders today</p><p className="text-2xl font-bold">{today.count}</p></div>
        <div className={card}><p className="text-sm text-ink-600">Revenue today</p><p className="text-2xl font-bold">{formatPaise(today.paise)}</p></div>
      </div>
      <section className={card}>
        <h2 className="mb-2 text-lg font-bold">Orders in the last 7 days</h2>
        <svg role="img" aria-label={`Orders per day: ${days.map((d) => `${d.label} ${d.count}`).join(", ")}`} viewBox="0 0 350 130" className="w-full max-w-xl" data-testid="admin-chart">
          {days.map((d, i) => {
            const h = (d.count / max) * 80;
            return (
              <g key={d.label}>
                <rect x={i * 50 + 10} y={95 - h} width="30" height={h} rx="4" className="fill-brand-600" />
                <text x={i * 50 + 25} y={90 - h} textAnchor="middle" fontSize="11" className="fill-ink-900">{d.count}</text>
                <text x={i * 50 + 25} y="115" textAnchor="middle" fontSize="10" className="fill-ink-600">{d.label}</text>
              </g>
            );
          })}
        </svg>
      </section>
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
