import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

type P = "dog" | "cat" | "bird" | "fish";
type L = "young" | "adult" | "senior" | "all";
type C = "food" | "toys" | "grooming" | "health";
type Seed = { name: string; pet: P; stage: L; cat: C; desc: string; price: number; stock?: number[] };

// Catalog images live in public/products (made by scripts/make-product-images.py)
const img = (slug: string) => `/products/${slug}.jpg`;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// price = rupees for 1 kg (food) or the single price (others)
const products: Seed[] = [
  // Food (12): 3 per pet type, each with 1, 3, 10 kg
  { name: "Puppy Growth Kibble", pet: "dog", stage: "young", cat: "food", price: 450, desc: "High-protein kibble with DHA for growing puppies." },
  { name: "Adult Dog Chicken & Rice", pet: "dog", stage: "adult", cat: "food", price: 380, desc: "Balanced daily nutrition for adult dogs." },
  { name: "Senior Dog Joint Care", pet: "dog", stage: "senior", cat: "food", price: 520, desc: "Glucosamine-enriched food for older dogs.", stock: [4, 12, 0] },
  { name: "Kitten Tuna Bites", pet: "cat", stage: "young", cat: "food", price: 480, desc: "Soft tuna bites packed with taurine for kittens." },
  { name: "Adult Cat Salmon Mix", pet: "cat", stage: "adult", cat: "food", price: 420, desc: "Omega-rich salmon recipe for adult cats." },
  { name: "Senior Cat Gentle Digest", pet: "cat", stage: "senior", cat: "food", price: 500, desc: "Easy-to-digest recipe for senior cats." },
  { name: "Chick Starter Seed Mix", pet: "bird", stage: "young", cat: "food", price: 260, desc: "Fine seed and millet blend for young birds." },
  { name: "Parrot Fruit & Nut Blend", pet: "bird", stage: "adult", cat: "food", price: 340, desc: "Fruit, nut and seed mix for parrots." },
  { name: "Senior Bird Soft Pellets", pet: "bird", stage: "senior", cat: "food", price: 360, desc: "Soft pellets that are gentle on older beaks." },
  { name: "Fry Micro Flakes", pet: "fish", stage: "young", cat: "food", price: 300, desc: "Ultra-fine flakes for baby fish." },
  { name: "Tropical Fish Flakes", pet: "fish", stage: "adult", cat: "food", price: 280, desc: "Colour-boosting flakes for tropical fish." },
  { name: "Senior Koi Pellets", pet: "fish", stage: "senior", cat: "food", price: 400, desc: "Easily digested floating pellets for older koi." },
  // Toys (8): 2 per pet type
  { name: "Rope Tug Toy", pet: "dog", stage: "all", cat: "toys", price: 249, desc: "Tough cotton rope for tug and chew." },
  { name: "Squeaky Rubber Ball", pet: "dog", stage: "all", cat: "toys", price: 199, desc: "Bouncy ball with a squeaker." },
  { name: "Feather Wand", pet: "cat", stage: "all", cat: "toys", price: 229, desc: "Feather teaser on a flexible wand." },
  { name: "Catnip Mouse Set", pet: "cat", stage: "all", cat: "toys", price: 179, desc: "Three catnip-filled mice." },
  { name: "Bird Swing Perch", pet: "bird", stage: "all", cat: "toys", price: 299, desc: "Wooden swing for small and medium birds." },
  { name: "Foraging Bell Toy", pet: "bird", stage: "all", cat: "toys", price: 219, desc: "Colourful bells that keep birds busy." },
  { name: "Aquarium Castle Ornament", pet: "fish", stage: "all", cat: "toys", price: 349, desc: "Safe resin castle with hiding spots." },
  { name: "Floating Fish Ball", pet: "fish", stage: "all", cat: "toys", price: 149, desc: "Floating ball for curious fish." },
  // Grooming (5)
  { name: "Oatmeal Dog Shampoo", pet: "dog", stage: "all", cat: "grooming", price: 399, desc: "Soothing oatmeal shampoo for sensitive skin." },
  { name: "Dog Slicker Brush", pet: "dog", stage: "all", cat: "grooming", price: 329, desc: "Removes loose fur and tangles." },
  { name: "Cat Deshedding Comb", pet: "cat", stage: "all", cat: "grooming", price: 289, desc: "Fine comb that reduces shedding." },
  { name: "Cat Paw Wipes", pet: "cat", stage: "all", cat: "grooming", price: 199, desc: "Gentle unscented wipes, pack of 50." },
  { name: "Bird Bath Spray", pet: "bird", stage: "all", cat: "grooming", price: 259, desc: "Mist for feather care and bathing." },
  // Health (5)
  { name: "Flea & Tick Drops for Dogs", pet: "dog", stage: "adult", cat: "health", price: 549, desc: "Monthly spot-on flea and tick protection." },
  { name: "Cat Hairball Remedy", pet: "cat", stage: "all", cat: "health", price: 379, desc: "Malt gel that helps pass hairballs." },
  { name: "Bird Vitamin Drops", pet: "bird", stage: "all", cat: "health", price: 309, desc: "Multivitamin drops for drinking water." },
  { name: "Aquarium Water Conditioner", pet: "fish", stage: "all", cat: "health", price: 269, desc: "Removes chlorine and heavy metals from tap water." },
  { name: "Fish Bacteria Starter", pet: "fish", stage: "all", cat: "health", price: 339, desc: "Beneficial bacteria for new tanks." },
  // Added later: 4 more products so the catalogue is clearly over 30
  { name: "Goldfish Pellets", pet: "fish", stage: "adult", cat: "food", price: 240, desc: "Sinking pellets for goldfish and other cold-water fish." },
  { name: "Budgie Millet Spray", pet: "bird", stage: "adult", cat: "food", price: 220, desc: "Natural millet sprays, a favourite treat for small birds." },
  { name: "Dog Dental Chew Sticks", pet: "dog", stage: "all", cat: "health", price: 299, desc: "Chew sticks that help reduce tartar." },
  { name: "Cat Scratching Post", pet: "cat", stage: "all", cat: "toys", price: 599, desc: "Sisal-wrapped post that protects your furniture." },
];

async function main() {
  // Products and variants (upsert by natural key, so re-running changes nothing)
  for (const p of products) {
    const product = await db.product.upsert({
      where: { name: p.name },
      update: { imageUrl: img(slug(p.name)) }, // keeps stock and price edits, refreshes the image
      create: { name: p.name, description: p.desc, petType: p.pet, lifeStage: p.stage, category: p.cat, imageUrl: img(slug(p.name)) },
    });
    const variants =
      p.cat === "food"
        ? [
            { label: "1 kg", pricePaise: p.price * 100, stock: p.stock?.[0] ?? 40 },
            { label: "3 kg", pricePaise: Math.round(p.price * 2.7) * 100, stock: p.stock?.[1] ?? 25 },
            { label: "10 kg", pricePaise: Math.round(p.price * 8) * 100, stock: p.stock?.[2] ?? 10 },
          ]
        : [{ label: "Default", pricePaise: p.price * 100, stock: 30 }];
    for (const v of variants) {
      await db.productVariant.upsert({
        where: { productId_label: { productId: product.id, label: v.label } },
        update: {},
        create: { productId: product.id, ...v },
      });
    }
  }

  // Demo users (throwaway credentials for the demo only)
  const hash = (pw: string) => bcrypt.hashSync(pw, 10);
  const mkUser = (name: string, email: string, pw: string, role: "user" | "admin") =>
    db.user.upsert({ where: { email }, update: {}, create: { name, email, passwordHash: hash(pw), role } });
  await mkUser("Admin", "admin@pawpantry.test", "Admin@12345", "admin");
  const shopper = await mkUser("Asha Shopper", "asha@pawpantry.test", "Shopper@12345", "user");

  // Two pets for the shopper: Bruno has a birthday this month (Asia/Kolkata), Milo does not
  const now = new Date(Date.now() + 5.5 * 3600 * 1000);
  const month = now.getUTCMonth();
  const year = now.getUTCFullYear();
  const milo = new Date(Date.UTC(year - 11, (month + 5) % 12, 10));
  const bruno = new Date(Date.UTC(year - 3, month, 12));
  const pets = [
    { name: "Bruno", petType: "dog" as const, birthDate: bruno, weightKg: "22" },
    { name: "Milo", petType: "cat" as const, birthDate: milo, weightKg: "4.2" },
  ];
  for (const pet of pets) {
    const exists = await db.pet.findFirst({ where: { userId: shopper.id, name: pet.name } });
    if (!exists) await db.pet.create({ data: { userId: shopper.id, ...pet } });
  }

  // Two reviews on one product, so the shopper's review becomes the third (triggers "Customers say")
  const target = await db.product.findUniqueOrThrow({ where: { name: "Adult Dog Chicken & Rice" } });
  const reviewers = [
    { name: "Ravi", email: "ravi@pawpantry.test", rating: 5, body: "My dog loves it and his coat is shinier." },
    { name: "Meera", email: "meera@pawpantry.test", rating: 4, body: "Good value for the 10 kg pack, slightly strong smell." },
  ];
  for (const r of reviewers) {
    const u = await mkUser(r.name, r.email, "Review@12345", "user");
    await db.review.upsert({
      where: { userId_productId: { userId: u.id, productId: target.id } },
      update: {},
      create: { userId: u.id, productId: target.id, rating: r.rating, body: r.body },
    });
  }

  const counts = { products: await db.product.count(), variants: await db.productVariant.count(), users: await db.user.count(), pets: await db.pet.count(), reviews: await db.review.count() };
  console.log("Seed complete", counts);
}

main().finally(() => db.$disconnect());
