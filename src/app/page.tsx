import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { getPetsAndSelected } from "@/lib/selected-pet";
import { matchingPets } from "@/lib/good-for";
import { savedProductIds } from "@/lib/favorites";
import { ageInYears, currentMonthIST } from "@/lib/dates";
import { lifeStage } from "@/lib/life-stage";
import { BIRTHDAY_PCT } from "@/lib/pricing";
import { ProductCard } from "@/components/product-card";

const PETS = [["dog", "🐶", "Dogs"], ["cat", "🐱", "Cats"], ["bird", "🦜", "Birds"], ["fish", "🐠", "Fish"]] as const;

export default async function Home() {
  const user = await getCurrentUser();
  const ps = user ? await getPetsAndSelected(user.id) : null;
  const pets = ps?.pets ?? [];
  const selected = ps?.selected ?? null;
  const [saved, rows] = await Promise.all([
    savedProductIds(user?.id),
    db.product.findMany({ where: { isActive: true }, include: { variants: { select: { id: true, label: true, pricePaise: true, stock: true }, orderBy: { pricePaise: "asc" } } }, orderBy: { createdAt: "asc" }, take: 60 }),
  ]);
  const card = (r: (typeof rows)[number]) => ({
    id: r.id, name: r.name, petType: r.petType, category: r.category, imageUrl: r.imageUrl,
    fromPaise: Math.min(...r.variants.map((v) => v.pricePaise)), totalStock: r.variants.reduce((s, v) => s + v.stock, 0),
    goodFor: matchingPets(r, pets).map((p) => p.name), saved: saved.has(r.id),
    variants: r.variants.map((v) => ({ id: v.id, label: v.label, pricePaise: v.pricePaise, stock: v.stock })),
  });
  // Featured: food first, spread across pet types
  const featured = ["dog", "cat", "bird", "fish"].flatMap((t) => rows.filter((r) => r.petType === t && r.category === "food").slice(1, 2)).map(card);
  // Picked for the selected pet: products that match them (same rule as the Good-for tag), in stock, food first
  const picked = selected
    ? rows.filter((r) => matchingPets(r, [selected]).length > 0 && r.variants.some((v) => v.stock > 0))
        .sort((a, b) => Number(b.category === "food") - Number(a.category === "food")).slice(0, 4).map(card)
    : [];
  const birthday = selected ? selected.birthDate.getUTCMonth() === currentMonthIST() : false;
  return (
    <div className="space-y-10">
      {user && pets.length === 0 && (
        <p className="rounded-card bg-brand-50 p-3 text-sm">Add your pet to see which products suit them. <Link href="/pets" className="font-medium text-brand-600 underline">Add a pet</Link></p>
      )}
      {selected ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-gradient-to-r from-brand-600 to-green-500 p-6 text-white md:p-8" data-testid="selected-pet-banner">
          <div>
            <h1 className="text-3xl font-bold">Shopping for {selected.name}</h1>
            <p className="mt-1 text-white/90"><span className="capitalize">{selected.petType} · {lifeStage(selected.petType, selected.birthDate)}</span> · {ageInYears(selected.birthDate)} {ageInYears(selected.birthDate) === 1 ? "year" : "years"}</p>
          </div>
          {birthday && <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-700">🎂 Birthday month: {BIRTHDAY_PCT}% off</span>}
        </section>
      ) : (
        <section className="rounded-card bg-brand-50 p-8 md:p-12">
          <h1 className="text-3xl font-bold md:text-4xl">Food and toys that suit your pet</h1>
          <p className="mt-2 max-w-xl text-ink-600">Add your pet and PawPantry shows a “Good for” tag on every product that fits their type and life stage.</p>
          <div className="mt-5 flex gap-3">
            <Link href="/products" className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Shop now</Link>
            {!user && <Link href="/signup" className="rounded-control border border-brand-600 px-4 py-2 font-medium text-brand-600">Create account</Link>}
          </div>
        </section>
      )}
      {selected && picked.length > 0 && (
        <section data-testid="picked-for">
          <div className="mb-3 flex items-baseline justify-between"><h2 className="text-xl font-bold">Picked for {selected.name}</h2><Link href="/products?mine=1" className="text-sm font-medium text-brand-600 underline">See all</Link></div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{picked.map((p) => <ProductCard key={p.id} p={p} loggedIn />)}</div>
        </section>
      )}
      <section>
        <h2 className="mb-3 text-xl font-bold">Shop by pet</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {PETS.map(([k, e, l]) => (
            <Link key={k} href={`/products?pet=${k}`} className="rounded-card border border-line-200 bg-surface p-5 text-center shadow-card hover:border-brand-600">
              <span className="text-4xl" aria-hidden>{e}</span><p className="mt-1 font-medium">{l}</p>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold">Featured products</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} loggedIn={!!user} />)}</div>
      </section>
    </div>
  );
}
