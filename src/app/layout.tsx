import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { ToastProvider } from "@/components/toast";
import { PetSelectionProvider, SelectedMascot } from "@/components/pet-selection";
import { getCurrentUser } from "@/lib/guards";
import { getPetsAndSelected } from "@/lib/selected-pet";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PawPantry: food and toys that suit your pet",
  description: "Pet-aware shopping for dog, cat, bird and fish owners.",
};

// Applies the saved dark-mode choice before first paint (no flash).
const themeScript = `try{if(localStorage.getItem('pp_theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  const ps = user ? await getPetsAndSelected(user.id) : null;
  const pets = (ps?.pets ?? []).map((p) => ({ id: p.id, name: p.name, petType: p.petType }));
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="flex min-h-full flex-col">
        <ToastProvider>
          <PetSelectionProvider pets={pets} serverSelectedId={ps?.selected?.id ?? null}>
          <Header />
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6">{children}</main>
          <footer className="border-t border-line-200 py-4 pr-24 text-center text-sm text-ink-600">
            PawPantry is a demo store: payments are fake and nothing is shipped.
          </footer>
          <SelectedMascot />
          </PetSelectionProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
