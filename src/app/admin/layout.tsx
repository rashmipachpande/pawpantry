import Link from "next/link";
import { requireAdminPage } from "@/lib/guards";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage(); // non-admins get "not found"; logged-out visitors go to login
  return (
    <div className="space-y-4">
      <nav aria-label="Admin" className="flex gap-4 border-b border-line-200 pb-2 text-sm font-medium">
        <Link href="/admin" className="hover:text-brand-600">Dashboard</Link>
        <Link href="/admin/products" className="hover:text-brand-600">Products</Link>
        <Link href="/admin/orders" className="hover:text-brand-600">Orders</Link>
      </nav>
      {children}
    </div>
  );
}
