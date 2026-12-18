import Link from "next/link";
import { formatPaise } from "@/lib/money";
import { FavoriteButton } from "./favorite-button";
import { CardAddToCart, type CardVariant } from "./card-add-to-cart";

export type CardProduct = {
  id: string; name: string; petType: string; category: string; imageUrl: string;
  fromPaise: number; totalStock: number; goodFor: string[]; saved?: boolean; variants?: CardVariant[];
};

export function ProductCard({ p, loggedIn = false, showCart = true }: { p: CardProduct; loggedIn?: boolean; showCart?: boolean }) {
  const out = p.totalStock === 0;
  const low = !out && p.totalStock <= 5;
  const shown = p.goodFor.slice(0, 2).join(", ") + (p.goodFor.length > 2 ? ` +${p.goodFor.length - 2}` : "");
  return (
    <div className={`group relative overflow-hidden rounded-card border border-line-200 bg-surface shadow-card transition hover:shadow-lg ${out ? "opacity-75" : ""}`}>
      <FavoriteButton productId={p.id} name={p.name} saved={!!p.saved} loggedIn={loggedIn} className="absolute right-2 top-2 z-10" />
      <Link href={`/products/${p.id}`} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.imageUrl} alt={p.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        <div className="space-y-1 p-3">
          <h3 className="line-clamp-2 font-medium">{p.name}</h3>
          <p className="text-sm capitalize text-ink-600">{p.petType} · {p.category}</p>
          <p className="font-bold">from {formatPaise(p.fromPaise)}</p>
          <div className="flex flex-wrap gap-1 pt-1">
            {p.goodFor.length > 0 && <span className="rounded-full bg-good-50 px-2 py-0.5 text-xs font-bold text-good-600">🐾 Good for {shown}</span>}
            {out && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-danger-600">Out of stock · back soon</span>}
            {low && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-warn-600">Low stock · only {p.totalStock} left</span>}
          </div>
        </div>
      </Link>
      {showCart && p.variants && <CardAddToCart name={p.name} variants={p.variants} loggedIn={loggedIn} />}
    </div>
  );
}
