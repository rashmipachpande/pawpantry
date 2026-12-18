import Link from "next/link";
import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { matchingPets } from "@/lib/good-for";
import { ProductCard } from "@/components/product-card";

export const metadata = { title: "Wishlist | PawPantry" };

export default async function FavoritesPage() {
  const user = await requireUserPage("/favorites");
  const [favs, pets] = await Promise.all([
    db.favorite.findMany({
      where: { userId: user.id, product: { isActive: true } },
      orderBy: { createdAt: "desc" },
      include: { product: { include: { variants: { select: { id: true, label: true, pricePaise: true, stock: true }, orderBy: { pricePaise: "asc" } } } } },
    }),
    db.pet.findMany({ where: { userId: user.id } }),
  ]);
  const items = favs.map(({ product: r }) => ({
    id: r.id, name: r.name, petType: r.petType, category: r.category, imageUrl: r.imageUrl,
    fromPaise: Math.min(...r.variants.map((v) => v.pricePaise)),
    totalStock: r.variants.reduce((s, v) => s + v.stock, 0),
    goodFor: matchingPets(r, pets).map((p) => p.name),
    saved: true,
    variants: r.variants.map((v) => ({ id: v.id, label: v.label, pricePaise: v.pricePaise, stock: v.stock })),
  }));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Wishlist <span className="text-ink-600">({items.length})</span></h1>
      {items.length === 0 ? (
        <div className="rounded-card border border-line-200 bg-surface p-8 text-center text-ink-600">
          <p className="text-lg">Your wishlist is empty.</p>
          <p className="mt-1">Tap the ♡ on any product to add it to your wishlist.</p>
          <Link href="/products" className="mt-4 inline-block rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Browse products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} loggedIn />)}</div>
      )}
    </div>
  );
}
