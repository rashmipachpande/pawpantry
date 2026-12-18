import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { ToastProvider } from "@/components/toast";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PawPantry: food and toys that suit your pet",
  description: "Pet-aware shopping for dog, cat, bird and fish owners.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ToastProvider>
          <Header />
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6">{children}</main>
          <footer className="border-t border-line-200 py-4 text-center text-sm text-ink-600">
            PawPantry is a demo store: payments are fake and nothing is shipped.
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
