import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { matchingPets } from "@/lib/good-for";
import { ProductCard } from "@/components/product-card";

const PETS = [["dog", "🐶", "Dogs"], ["cat", "🐱", "Cats"], ["bird", "🦜", "Birds"], ["fish", "🐠", "Fish"]] as const;

export default async function Home() {
  const user = await getCurrentUser();
  const pets = user ? await db.pet.findMany({ where: { userId: user.id } }) : [];
  const rows = await db.product.findMany({ where: { isActive: true }, include: { variants: { select: { pricePaise: true, stock: true } } }, orderBy: { createdAt: "asc" }, take: 40 });
  // Featured: food first, spread across pet types
  const featured = ["dog", "cat", "bird", "fish"].flatMap((t) => rows.filter((r) => r.petType === t && r.category === "food").slice(1, 2)).map((r) => ({
    id: r.id, name: r.name, petType: r.petType, category: r.category, imageUrl: r.imageUrl,
    fromPaise: Math.min(...r.variants.map((v) => v.pricePaise)), totalStock: r.variants.reduce((s, v) => s + v.stock, 0),
    goodFor: matchingPets(r, pets).map((p) => p.name),
  }));
  return (
    <div className="space-y-10">
      {user && pets.length === 0 && (
        <p className="rounded-card bg-brand-50 p-3 text-sm">Add your pet to see which products suit them. <Link href="/pets" className="font-medium text-brand-600 underline">Add a pet</Link></p>
      )}
      <section className="rounded-card bg-brand-50 p-8 md:p-12">
        <h1 className="text-3xl font-bold md:text-4xl">Food and toys that suit your pet</h1>
        <p className="mt-2 max-w-xl text-ink-600">Add your pet and PawPantry shows a “Good for” tag on every product that fits their type and life stage.</p>
        <div className="mt-5 flex gap-3">
          <Link href="/products" className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Shop now</Link>
          {!user && <Link href="/signup" className="rounded-control border border-brand-600 px-4 py-2 font-medium text-brand-600">Create account</Link>}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Shop by pet</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {PETS.map(([k, e, l]) => (
            <Link key={k} href={`/products?pet=${k}`} className="rounded-card border border-line-200 bg-white p-5 text-center shadow-card hover:border-brand-600">
              <span className="text-4xl" aria-hidden>{e}</span><p className="mt-1 font-medium">{l}</p>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Featured products</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    </div>
  );
}
