import Link from "next/link";
import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { ageInYears } from "@/lib/dates";
import { lifeStage } from "@/lib/life-stage";
import { deletePet } from "@/actions/pets";
import { PetForm } from "@/components/pet-form";
import { ConfirmButton } from "@/components/confirm-button";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function PetsPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUserPage("/pets");
  const sp = await searchParams;
  const pets = await db.pet.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } });
  const editing = typeof sp.edit === "string" ? pets.find((p) => p.id === sp.edit) : undefined;
  const asForm = (p: (typeof pets)[number]) => ({ id: p.id, name: p.name, petType: p.petType, birthDate: p.birthDate.toISOString().slice(0, 10), weightKg: p.weightKg?.toString() ?? null });
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_360px]">
      <section>
        <h1 className="mb-4 text-2xl font-bold">My pets</h1>
        {sp.welcome && pets.length === 0 && (
          <p className="mb-4 rounded-card bg-brand-50 p-4">Welcome! Add your first pet to see which products suit them.</p>
        )}
        {pets.length === 0 ? (
          <p className="rounded-card border border-line-200 bg-surface p-6 text-ink-600">No pets yet. Add your first pet to see products that suit them.</p>
        ) : (
          <ul className="space-y-3">
            {pets.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-card border border-line-200 bg-surface p-4 shadow-card">
                <div className="flex-1">
                  <p className="font-bold">{p.name}</p>
                  <p className="text-sm text-ink-600 capitalize">
                    {p.petType} · {ageInYears(p.birthDate)} yr · {lifeStage(p.petType, p.birthDate)}{p.weightKg ? ` · ${p.weightKg.toString()} kg` : ""}
                  </p>
                </div>
                <Link className="text-sm text-brand-600 underline" href={`/pets/${p.id}/diet`}>Diet plan</Link>
                <Link className="text-sm text-brand-600 underline" href={`/pets?edit=${p.id}`}>Edit</Link>
                <form action={deletePet}>
                  <input type="hidden" name="petId" value={p.id} />
                  <ConfirmButton message={`Delete ${p.name}?`} className="text-sm text-danger-600 underline">Delete</ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
      <PetForm key={editing?.id ?? "new"} pet={editing ? asForm(editing) : undefined} />
    </div>
  );
}
