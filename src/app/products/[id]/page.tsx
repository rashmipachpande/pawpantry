import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { matchingPets } from "@/lib/good-for";
import { uuid } from "@/lib/validation/shop";
import { AddToCart } from "@/components/add-to-cart";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuid.safeParse(id).success) notFound();
  const product = await db.product.findFirst({
    where: { id, isActive: true },
    include: { variants: { orderBy: { pricePaise: "asc" } } },
  });
  if (!product) notFound();
  const user = await getCurrentUser();
  const pets = user ? await db.pet.findMany({ where: { userId: user.id } }) : [];
  const goodFor = matchingPets(product, pets).map((p) => p.name);

  return (
    <div className="space-y-8">
      <div className="grid gap-8 md:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={product.imageUrl} alt={product.name} className="aspect-[4/3] w-full rounded-card object-cover" />
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="capitalize text-ink-600">{product.petType} · {product.lifeStage === "all" ? "all life stages" : product.lifeStage} · {product.category}</p>
          {goodFor.length > 0 && <p className="inline-block rounded-full bg-good-50 px-3 py-1 text-sm font-medium text-good-600">🐾 Good for {goodFor.join(", ")}</p>}
          <AddToCart
            variants={product.variants.map((v) => ({ id: v.id, label: v.label, pricePaise: v.pricePaise, stock: v.stock }))}
            loggedIn={!!user}
            loginNext={`/products/${product.id}`}
          />
        </div>
      </div>
      <section>
        <h2 className="mb-2 text-xl font-bold">Description</h2>
        <p className="text-ink-600">{product.description}</p>
      </section>
    </div>
  );
}
