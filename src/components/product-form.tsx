"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { saveProduct } from "@/actions/admin";
import type { FormState } from "@/actions/auth";

type V = { id?: string; label: string; price: string; stock: string };
type P = { id?: string; name: string; description: string; petType: string; lifeStage: string; category: string; imageUrl: string; isActive: boolean; variants: V[] };

export function ProductForm({ product }: { product?: P }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, undefined);
  const [variants, setVariants] = useState<V[]>(product?.variants ?? [{ label: "Default", price: "", stock: "0" }]);
  const [category, setCategory] = useState(product?.category ?? "");
  const err = (k: string) => state?.fieldErrors?.[k];
  const val = (k: string, d?: string) => state?.values?.[k] ?? d ?? "";
  const E = (k: string) => err(k) && <p className="mt-1 text-sm text-danger-600">{err(k)}</p>;
  const input = "w-full rounded-control border border-line-200 bg-surface px-3 py-2";
  const lab = "mb-1 block text-sm font-medium";
  const set = (i: number, k: keyof V, v: string) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <form action={action} className="max-w-2xl space-y-4">
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      <div><label className={lab} htmlFor="name">Name</label><input id="name" name="name" required defaultValue={val("name", product?.name)} className={input} />{E("name")}</div>
      <div><label className={lab} htmlFor="description">Description</label><textarea id="description" name="description" required rows={3} defaultValue={val("description", product?.description)} className={input} />{E("description")}</div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className={lab} htmlFor="petType">Pet type</label><select id="petType" name="petType" required defaultValue={val("petType", product?.petType)} className={input}><option value="" disabled>Choose...</option>{["dog", "cat", "bird", "fish"].map((x) => <option key={x}>{x}</option>)}</select>{E("petType")}</div>
        <div><label className={lab} htmlFor="lifeStage">Life stage</label><select id="lifeStage" name="lifeStage" required defaultValue={val("lifeStage", product?.lifeStage)} className={input}><option value="" disabled>Choose...</option>{["young", "adult", "senior", "all"].map((x) => <option key={x}>{x}</option>)}</select>{E("lifeStage")}</div>
        <div><label className={lab} htmlFor="category">Category</label>
          <select id="category" name="category" required value={category} onChange={(e) => {
            const c = e.target.value; setCategory(c);
            if (!product?.id && c === "food" && variants.length === 1 && !variants[0].price) setVariants([{ label: "1 kg", price: "", stock: "0" }, { label: "3 kg", price: "", stock: "0" }, { label: "10 kg", price: "", stock: "0" }]);
          }} className={input}><option value="" disabled>Choose...</option>{["food", "toys", "grooming", "health"].map((x) => <option key={x}>{x}</option>)}</select>{E("category")}</div>
      </div>
      <div><label className={lab} htmlFor="imageUrl">Image URL</label><input id="imageUrl" name="imageUrl" type="url" required defaultValue={val("imageUrl", product?.imageUrl)} placeholder="https://..." className={input} />{E("imageUrl")}</div>
      <label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={state?.values ? state.values.isActive === "on" : (product?.isActive ?? true)} /> Active (visible in the store)</label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Pack sizes (price in rupees)</legend>
        {variants.map((v, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2">
            <input type="hidden" name="vId" value={v.id ?? ""} />
            <div><label className="text-xs" htmlFor={`vl${i}`}>Label</label><input id={`vl${i}`} name="vLabel" required value={v.label} onChange={(e) => set(i, "label", e.target.value)} className={input} /></div>
            <div><label className="text-xs" htmlFor={`vp${i}`}>Price (₹)</label><input id={`vp${i}`} name="vPrice" required type="number" step="0.01" min="0.01" value={v.price} onChange={(e) => set(i, "price", e.target.value)} className={input} /></div>
            <div><label className="text-xs" htmlFor={`vs${i}`}>Stock</label><input id={`vs${i}`} name="vStock" required type="number" min="0" step="1" value={v.stock} onChange={(e) => set(i, "stock", e.target.value)} className={input} /></div>
            {!v.id && variants.length > 1 ? <button type="button" className="pb-2 text-sm text-danger-600 underline" onClick={() => setVariants((vs) => vs.filter((_, j) => j !== i))}>Remove</button> : <span />}
          </div>
        ))}
        {E("variants")}
        {variants.length < 6 && <button type="button" className="text-sm text-brand-600 underline" onClick={() => setVariants((vs) => [...vs, { label: "", price: "", stock: "0" }])}>+ Add pack size</button>}
      </fieldset>
      {state?.error && <p role="alert" className="text-sm text-danger-600">{state.error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "Saving..." : "Save product"}</button>
        <Link href="/admin/products" className="rounded-control border border-line-200 px-4 py-2">Cancel</Link>
      </div>
    </form>
  );
}
