import Link from "next/link";
import { db } from "@/lib/db";
import { formatPaise } from "@/lib/money";
import { setProductActive } from "@/actions/admin";

export default async function AdminProducts() {
  const products = await db.product.findMany({ orderBy: [{ createdAt: "desc" }, { name: "asc" }], include: { variants: { select: { pricePaise: true, stock: true } } } });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">+ New product</Link></div>
      <div className="overflow-x-auto rounded-card border border-line-200 bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-50"><tr><th className="p-3">Name</th><th className="p-3">Pet</th><th className="p-3">Stage</th><th className="p-3">Category</th><th className="p-3">From</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-line-200">
                <td className="p-3 font-medium">{p.name}</td><td className="p-3 capitalize">{p.petType}</td><td className="p-3 capitalize">{p.lifeStage}</td><td className="p-3 capitalize">{p.category}</td>
                <td className="p-3">{formatPaise(Math.min(...p.variants.map((v) => v.pricePaise)))}</td><td className="p-3">{p.variants.reduce((s, v) => s + v.stock, 0)}</td>
                <td className="p-3">{p.isActive ? <span className="text-good-600">Active</span> : <span className="text-ink-600">Inactive</span>}</td>
                <td className="flex gap-3 p-3"><Link className="text-brand-600 underline" href={`/admin/products/${p.id}/edit`}>Edit</Link>
                  <form action={setProductActive}><input type="hidden" name="productId" value={p.id} /><input type="hidden" name="active" value={p.isActive ? "0" : "1"} /><button className="text-brand-600 underline">{p.isActive ? "Deactivate" : "Activate"}</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
