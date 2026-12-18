import Link from "next/link";
import { formatPaise } from "@/lib/money";

export type CardProduct = {
  id: string; name: string; petType: string; category: string; imageUrl: string;
  fromPaise: number; totalStock: number; goodFor: string[];
};

export function ProductCard({ p }: { p: CardProduct }) {
  const out = p.totalStock === 0;
  const low = !out && p.totalStock <= 5;
  const shown = p.goodFor.slice(0, 2).join(", ") + (p.goodFor.length > 2 ? ` +${p.goodFor.length - 2}` : "");
  return (
    <Link href={`/products/${p.id}`} className={`group block overflow-hidden rounded-card border border-line-200 bg-white shadow-card transition hover:shadow-lg ${out ? "opacity-70" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.imageUrl} alt={p.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      <div className="space-y-1 p-3">
        <h3 className="line-clamp-2 font-medium">{p.name}</h3>
        <p className="text-sm capitalize text-ink-600">{p.petType} · {p.category}</p>
        <p className="font-bold">from {formatPaise(p.fromPaise)}</p>
        <div className="flex flex-wrap gap-1 pt-1">
          {p.goodFor.length > 0 && <span className="rounded-full bg-good-50 px-2 py-0.5 text-xs font-medium text-good-600">🐾 Good for {shown}</span>}
          {out && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-danger-600">Out of stock</span>}
          {low && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-warn-600">Low stock</span>}
        </div>
      </div>
    </Link>
  );
}
