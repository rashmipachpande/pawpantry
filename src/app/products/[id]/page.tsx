import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/guards";
import { matchingPets, explainFit } from "@/lib/good-for";
import { uuid } from "@/lib/validation/shop";
import { AddToCart } from "@/components/add-to-cart";
import { ReviewForm } from "@/components/review-form";
import Link from "next/link";
import { AskProduct } from "@/components/ask-product";
import { ImageZoom } from "@/components/image-zoom";
import { FavoriteButton } from "@/components/favorite-button";
import { ProductCard } from "@/components/product-card";
import { savedProductIds } from "@/lib/favorites";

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
  const matched = matchingPets(product, pets);
  const goodFor = matched.map((p) => p.name);
  const savedIds = await savedProductIds(user?.id);
  const saved = savedIds.has(product.id);
  // Extra 1: similar items (same pet type and category), in stock, not this product. Similarity only, not purchase history.
  const similar = await db.product.findMany({
    where: { isActive: true, id: { not: product.id }, petType: product.petType, category: product.category, variants: { some: { stock: { gt: 0 } } } },
    include: { variants: true }, orderBy: { name: "asc" }, take: 4,
  });
  const [reviews, summary, bought] = await Promise.all([
    db.review.findMany({ where: { productId: product.id }, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } }),
    db.reviewSummary.findUnique({ where: { productId: product.id } }),
    user ? db.orderItem.findFirst({ where: { order: { userId: user.id }, variant: { productId: product.id } }, select: { id: true } }) : null,
  ]);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const mine = user ? reviews.find((r) => r.userId === user.id) : undefined;
  const tags = Array.isArray(summary?.tags) ? (summary!.tags as unknown[]).filter((x): x is string => typeof x === "string") : [];

  return (
    <div className="space-y-8">
      <div className="grid gap-8 md:grid-cols-2">
        <ImageZoom src={product.imageUrl} alt={product.name} />
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <FavoriteButton productId={product.id} name={product.name} saved={saved} loggedIn={!!user} className="shrink-0" />
          </div>
          {reviews.length > 0 && <p aria-label={`Rated ${avg.toFixed(1)} out of 5`}><span className="text-amber-500">★</span> {avg.toFixed(1)} <span className="text-ink-600">({reviews.length} {reviews.length === 1 ? "review" : "reviews"})</span></p>}
          <p className="capitalize text-ink-600">{product.petType} · {product.lifeStage === "all" ? "all life stages" : product.lifeStage} · {product.category}</p>
          {goodFor.length > 0 && <p className="inline-block rounded-full bg-good-50 px-3 py-1 text-sm font-medium text-good-600">🐾 Good for {goodFor.join(", ")}</p>}
          {matched.length > 0 && (
            <details className="text-sm text-ink-600" data-testid="why-fits">
              <summary className="cursor-pointer text-brand-600">Why this fits</summary>
              <ul className="mt-1 list-disc pl-5">{matched.map((m) => <li key={m.name}>{explainFit(product, m)}</li>)}</ul>
            </details>
          )}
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
      <AskProduct productId={product.id} loggedIn={!!user} />
      {similar.length > 0 && (
        <section data-testid="you-may-like">
          <h2 className="mb-1 text-xl font-bold">You may also like</h2>
          <p className="mb-3 text-sm text-ink-600">Similar {product.petType} {product.category} items that are in stock.</p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.id} showCart={false} loggedIn={!!user} p={{ saved: savedIds.has(p.id), id: p.id, name: p.name, petType: p.petType, category: p.category, imageUrl: p.imageUrl,
                fromPaise: Math.min(...p.variants.map((v) => v.pricePaise)), totalStock: p.variants.reduce((a, v) => a + v.stock, 0),
                goodFor: matchingPets(p, pets).map((x) => x.name) }} />
            ))}
          </div>
        </section>
      )}
      {summary && reviews.length >= 3 && (
        <section className="rounded-card bg-brand-50 p-4">
          <h2 className="text-xl font-bold">Customers say</h2>
          <p className="mt-1">{summary.summary}</p>
          <div className="mt-2 flex flex-wrap gap-2">{tags.map((tg) => <span key={tg} className="rounded-full bg-surface px-3 py-1 text-sm">{tg}</span>)}</div>
          <p className="mt-2 text-xs text-info-600">AI-generated from customer reviews</p>
        </section>
      )}
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Reviews</h2>
        {!user ? <p className="text-ink-600"><Link className="text-brand-600 underline" href={`/login?next=/products/${product.id}`}>Log in</Link> to review.</p>
          : !bought ? <p className="text-ink-600">Buy this product to review it.</p>
          : <ReviewForm productId={product.id} initial={mine ? { rating: mine.rating, body: mine.body } : undefined} />}
        {reviews.length === 0 ? <p className="text-ink-600">No reviews yet.</p> : (
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-card border border-line-200 bg-surface p-3">
                <p><span className="text-amber-500">{"★".repeat(r.rating)}</span><span className="text-line-200">{"★".repeat(5 - r.rating)}</span> <strong>{r.user.name}</strong> <span className="text-sm text-ink-600">{r.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span></p>
                <p className="mt-1 whitespace-pre-wrap">{r.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
