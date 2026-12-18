import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { uuid } from "@/lib/validation/shop";
import { ProductForm } from "@/components/product-form";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuid.safeParse(id).success) notFound();
  const p = await db.product.findUnique({ where: { id }, include: { variants: { orderBy: { pricePaise: "asc" } } } });
  if (!p) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Edit {p.name}</h1>
      <ProductForm product={{ id: p.id, name: p.name, description: p.description, petType: p.petType, lifeStage: p.lifeStage, category: p.category, imageUrl: p.imageUrl, isActive: p.isActive,
        variants: p.variants.map((v) => ({ id: v.id, label: v.label, price: (v.pricePaise / 100).toString(), stock: String(v.stock) })) }} />
    </div>
  );
}
