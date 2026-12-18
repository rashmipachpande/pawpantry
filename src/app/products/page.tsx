import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { matchingPets } from "@/lib/good-for";
import { savedProductIds } from "@/lib/favorites";
import { ProductCard } from "@/components/product-card";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
const PETS = ["dog", "cat", "bird", "fish"] as const;
const STAGES = ["young", "adult", "senior"] as const;
const CATS = ["food", "toys", "grooming", "health"] as const;

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q)?.trim().slice(0, 60) ?? "";
  const pet = PETS.find((x) => x === one(sp.pet));
  const stage = STAGES.find((x) => x === one(sp.stage));
  const category = CATS.find((x) => x === one(sp.category));
  const sort = one(sp.sort) === "price_desc" ? "price_desc" : one(sp.sort) === "price_asc" ? "price_asc" : "";
  const mineOnly = one(sp.mine) === "1";

  const user = await getCurrentUser();
  const pets = user ? await db.pet.findMany({ where: { userId: user.id } }) : [];
  const saved = await savedProductIds(user?.id);

  const rows = await db.product.findMany({
    where: {
      isActive: true,
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(pet ? { petType: pet } : {}),
      ...(stage ? { lifeStage: { in: [stage, "all"] } } : {}),
      ...(category ? { category } : {}),
    },
    include: { variants: { select: { id: true, label: true, pricePaise: true, stock: true }, orderBy: { pricePaise: "asc" } } },
    orderBy: { name: "asc" },
  });

  let items = rows.map((r) => ({
    id: r.id, name: r.name, petType: r.petType, category: r.category, imageUrl: r.imageUrl,
    fromPaise: Math.min(...r.variants.map((v) => v.pricePaise)),
    totalStock: r.variants.reduce((s, v) => s + v.stock, 0),
    goodFor: matchingPets(r, pets).map((p) => p.name),
    saved: saved.has(r.id),
    variants: r.variants.map((v) => ({ id: v.id, label: v.label, pricePaise: v.pricePaise, stock: v.stock })),
  }));
  if (mineOnly) items = items.filter((i) => i.goodFor.length > 0);
  if (sort === "price_asc") items.sort((a, b) => a.fromPaise - b.fromPaise);
  if (sort === "price_desc") items.sort((a, b) => b.fromPaise - a.fromPaise);

  const sel = "w-full rounded-control border border-line-200 bg-surface px-2 py-1.5 text-sm capitalize";
  const lab = "mb-1 mt-3 block text-sm font-medium";
  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <form method="get" className="h-fit space-y-1 rounded-card border border-line-200 bg-surface p-4">
        <label htmlFor="q" className={`${lab} mt-0`}>Search</label>
        <input id="q" name="q" defaultValue={q} placeholder="Product name" className={sel} />
        <label htmlFor="pet" className={lab}>Pet type</label>
        <select id="pet" name="pet" defaultValue={pet ?? ""} className={sel}><option value="">Any</option>{PETS.map((x) => <option key={x}>{x}</option>)}</select>
        <label htmlFor="stage" className={lab}>Life stage</label>
        <select id="stage" name="stage" defaultValue={stage ?? ""} className={sel}><option value="">Any</option>{STAGES.map((x) => <option key={x}>{x}</option>)}</select>
        <label htmlFor="category" className={lab}>Category</label>
        <select id="category" name="category" defaultValue={category ?? ""} className={sel}><option value="">Any</option>{CATS.map((x) => <option key={x}>{x}</option>)}</select>
        <label htmlFor="sort" className={lab}>Sort by price</label>
        <select id="sort" name="sort" defaultValue={sort} className={sel}><option value="">Name</option><option value="price_asc">Low to high</option><option value="price_desc">High to low</option></select>
        {user && (
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" name="mine" value="1" defaultChecked={mineOnly} /> Good for my pets
          </label>
        )}
        <div className="flex gap-2 pt-3">
          <button className="rounded-control bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">Apply</button>
          <Link href="/products" className="rounded-control border border-line-200 px-3 py-1.5 text-sm">Clear all</Link>
        </div>
      </form>
      <section>
        {user && pets.length === 0 && (
          <p className="mb-4 rounded-card bg-brand-50 p-3 text-sm">Add your pet to see which products suit them. <Link href="/pets" className="font-medium text-brand-600 underline">Add a pet</Link></p>
        )}
        <h1 className="mb-3 text-2xl font-bold">Products <span className="text-base font-normal text-ink-600">({items.length})</span></h1>
        {items.length === 0 ? (
          <div className="rounded-card border border-line-200 bg-surface p-8 text-center text-ink-600">
            <p>No products match. Try fewer filters.</p>
            <Link href="/products" className="mt-3 inline-block text-brand-600 underline">Clear all</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} loggedIn={!!user} />)}</div>
        )}
      </section>
    </div>
  );
}
