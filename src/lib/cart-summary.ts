import { db } from "./db";
import { currentMonthIST } from "./dates";
import { priceOrder } from "./pricing";

/** Loads a user's cart and prices it from database prices (used by cart and checkout pages). */
export async function loadCart(userId: string) {
  const [items, pets] = await Promise.all([
    db.cartItem.findMany({ where: { userId }, include: { variant: { include: { product: true } } }, orderBy: { id: "asc" } }),
    db.pet.findMany({ where: { userId }, select: { name: true, birthDate: true } }),
  ]);
  const month = currentMonthIST();
  const birthdayPets = pets.filter((p) => p.birthDate.getUTCMonth() === month).map((p) => p.name);
  const priced = priceOrder(items.map((i) => ({ unitPricePaise: i.variant.pricePaise, quantity: i.quantity, isSubscription: i.isSubscription })), birthdayPets.length > 0);
  return { items, birthdayPets, priced };
}
