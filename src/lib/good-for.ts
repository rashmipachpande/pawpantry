import { lifeStage, type PetType } from "./life-stage";

type PetLike = { name: string; petType: PetType; birthDate: Date };
type ProductLike = { petType: PetType; lifeStage: "young" | "adult" | "senior" | "all" };

/** A product matches a pet when pet type is equal and life stage is equal or the product suits all. */
export function matchingPets<T extends PetLike>(product: ProductLike, pets: T[], now?: Date): T[] {
  return pets.filter(
    (p) => p.petType === product.petType && (product.lifeStage === "all" || product.lifeStage === lifeStage(p.petType, p.birthDate, now)),
  );
}

/** Plain-words reason why a product fits a pet. Uses the same rule as matchingPets; it adds no new rule. */
export function explainFit(product: ProductLike, pet: PetLike, now?: Date): string {
  const stage = lifeStage(pet.petType, pet.birthDate, now);
  const suits = product.lifeStage === "all" ? "suits all life stages" : `is made for ${product.lifeStage} ${product.petType}s`;
  return product.lifeStage === "all"
    ? `${pet.name} is a ${pet.petType} and this product ${suits}.`
    : `${pet.name} is a ${stage} ${pet.petType} and this product ${suits}.`;
}
