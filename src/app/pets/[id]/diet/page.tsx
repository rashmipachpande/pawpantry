import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUserPage } from "@/lib/guards";
import { uuid } from "@/lib/validation/shop";
import { ageInYears } from "@/lib/dates";
import { lifeStage } from "@/lib/life-stage";
import { DietHelper } from "@/components/diet-helper";

export default async function DietPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUserPage(`/pets/${id}/diet`);
  if (!uuid.safeParse(id).success) notFound();
  const pet = await db.pet.findFirst({ where: { id, userId: user.id } }); // pet owner only
  if (!pet) notFound();
  return (
    <div className="space-y-4">
      <p><Link href="/pets" className="text-brand-600 underline">← My pets</Link></p>
      <h1 className="text-2xl font-bold">Diet plan for {pet.name}</h1>
      <p className="capitalize text-ink-600">{pet.petType} · {ageInYears(pet.birthDate)} yr · {lifeStage(pet.petType, pet.birthDate)}{pet.weightKg ? ` · ${pet.weightKg.toString()} kg` : ""}</p>
      <DietHelper petId={pet.id} petName={pet.name} />
    </div>
  );
}
