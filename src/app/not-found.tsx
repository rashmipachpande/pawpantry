import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-card border border-line-200 bg-surface p-10 text-center">
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="mt-2 text-ink-600">We could not find that page.</p>
      <Link href="/products" className="mt-4 inline-block rounded-control bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700">Browse products</Link>
    </div>
  );
}
