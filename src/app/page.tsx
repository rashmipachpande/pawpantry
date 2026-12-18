import Link from "next/link";

export default function Home() {
  return (
    <section className="rounded-card bg-brand-50 p-8">
      <h1 className="text-3xl font-bold">Food and toys that suit your pet</h1>
      <p className="mt-2 text-ink-600">Add your pet and see which products are right for them.</p>
      <Link href="/products" className="mt-4 inline-block rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Shop now</Link>
    </section>
  );
}
