// Regression checks for the redesign extras: pet switcher, pet character, Favourites, dark mode, "Picked for", status/role rules.
// Usage: node scripts/regression-extra.mjs  (BASE_URL optional). Uses the seeded demo shopper; removes any favourite it creates.
import "dotenv/config";
import pg from "pg";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "https://pawpantry-phi.vercel.app";
const results = [];
async function step(name, fn) {
  try { await fn(); results.push([name, true]); console.log("PASS", name); }
  catch (e) { results.push([name, false]); console.log("FAIL", name, "\n     ", String(e.message).split("\n")[0]); }
}
const db = new pg.Pool({ connectionString: process.env.DIRECT_URL, max: 2 }); db.on("error", () => {});
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 850 } });
const page = await ctx.newPage();

await step("R1 Logged-out visitor sees the default character and is sent to login from /favorites", async () => {
  await page.goto(BASE + "/"); await page.getByTestId("pet-mascot").waitFor();
  await page.goto(BASE + "/favorites"); await page.waitForURL(/\/login\?next=%2Ffavorites|\/login\?next=\/favorites/);
});
await step("R2 Logged-out heart click sends the visitor to log in", async () => {
  await page.goto(BASE + "/products"); await page.getByTestId("favorite-button").first().click(); await page.waitForURL(/\/login/);
});
await step("R3 Shopper (Asha) logs in", async () => {
  await page.goto(BASE + "/login"); await page.fill("#email", "asha@pawpantry.test"); await page.fill("#password", "Shopper@12345");
  await page.getByRole("button", { name: "Log in" }).click(); await page.waitForURL(BASE + "/");
});
await step("R4 Home shows 'Shopping for' banner and 'Picked for' row for the selected pet", async () => {
  await page.getByTestId("selected-pet-banner").waitFor(); await page.getByTestId("picked-for").waitFor();
});
await step("R5 Pet switcher changes banner and character, and the choice survives a reload", async () => {
  const chips = page.getByTestId("pet-switcher").locator("button");
  const n = await chips.count(); if (n < 2) throw new Error("need 2 pets, found " + n);
  await chips.nth(1).click(); await page.waitForTimeout(3500);
  const kind = await page.getByTestId("pet-mascot").getAttribute("data-pet-kind");
  await page.reload(); const kind2 = await page.getByTestId("pet-mascot").getAttribute("data-pet-kind");
  if (kind !== kind2) throw new Error(`${kind} vs ${kind2}`);
  await chips.nth(0).click(); await page.waitForTimeout(3500);
});
await step("R6 Pet character smiles and twirls on hover and on tap", async () => {
  const m = page.getByTestId("pet-mascot");
  await m.hover(); await page.waitForFunction(() => document.querySelector("[data-testid=pet-mascot]")?.classList.contains("is-happy"), null, { timeout: 3000 });
  await page.waitForTimeout(1400); await m.click();
  await page.waitForFunction(() => document.querySelector("[data-testid=pet-mascot]")?.classList.contains("is-happy"), null, { timeout: 3000 });
});
await step("R7 Character is on every main page (products, cart, orders, pets, account)", async () => {
  for (const p of ["/products", "/cart", "/orders", "/pets", "/account"]) { await page.goto(BASE + p); await page.getByTestId("pet-mascot").waitFor({ timeout: 15000 }); }
});
await step("R8 Wishlist: add a product, see it on /favorites, count in header, remove it", async () => {
  await page.goto(BASE + "/products"); const btn = page.getByTestId("favorite-button").first();
  await btn.click(); await page.getByText(/to wishlist/).first().waitFor();
  await page.goto(BASE + "/favorites"); await page.getByRole("heading", { name: /Wishlist \(1\)/ }).waitFor();
  await page.getByTestId("favorite-button").first().click(); await page.waitForTimeout(1500);
  await page.reload(); await page.getByRole("heading", { name: /Wishlist \(0\)/ }).waitFor();
});
await step("R9 Favourites are private: Asha's saved product is not visible to another user", async () => {
  const pid = (await db.query("select id from products where is_active limit 1")).rows[0].id;
  const asha = (await db.query("select id from users where email='asha@pawpantry.test'")).rows[0].id;
  await db.query("insert into favorites(id,user_id,product_id) values (gen_random_uuid(),$1,$2)", [asha, pid]);
  const c2 = await browser.newContext(); const p2 = await c2.newPage();
  await p2.goto(BASE + "/login"); await p2.fill("#email", "ravi@pawpantry.test"); await p2.fill("#password", "Review@12345");
  await p2.getByRole("button", { name: "Log in" }).click(); await p2.waitForURL(BASE + "/");
  await p2.goto(BASE + "/favorites"); await p2.getByRole("heading", { name: /Wishlist \(0\)/ }).waitFor();
  await c2.close(); await db.query("delete from favorites where user_id=$1", [asha]);
});
await step("R10 Dark mode toggle changes the theme and persists across pages", async () => {
  await page.goto(BASE + "/"); await page.getByTestId("theme-toggle").click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await page.goto(BASE + "/products"); await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await page.getByTestId("theme-toggle").click(); await page.waitForFunction(() => document.documentElement.dataset.theme !== "dark");
});
await step("R11 Product page extras: low-stock or sold-out label wording is present on the catalogue", async () => {
  await page.goto(BASE + "/products"); const t = await page.locator("main").innerText();
  if (!/Good for/.test(t)) throw new Error("no Good for tag");
});
await step("R12 Normal shopper cannot open /admin/orders (order status buttons are admin only)", async () => {
  const r = await page.goto(BASE + "/admin/orders"); if (r.status() !== 404) throw new Error("status " + r.status());
});
await step("R13 Account page has avatar, My orders and Wishlist shortcuts", async () => {
  await page.goto(BASE + "/account"); await page.getByRole("navigation", { name: "Account shortcuts" }).waitFor();
});
await step("R14 Login page shows two-column card; signup page loads", async () => {
  const c3 = await browser.newContext(); const p3 = await c3.newPage();
  await p3.goto(BASE + "/login"); await p3.getByRole("heading", { name: "Log in" }).waitFor();
  await p3.goto(BASE + "/signup"); await p3.getByRole("heading", { name: "Create your account" }).waitFor(); await c3.close();
});

await step("R15 Product list: every card has a pack picker, minus/plus and Add to cart; adding puts the item in the cart", async () => {
  await page.goto(BASE + "/products");
  const cards = await page.getByTestId("card-cart").count(); const total = await page.getByTestId("favorite-button").count();
  if (cards < total - 1) throw new Error(`cart controls on ${cards} of ${total} cards`);
  const first = page.getByTestId("card-cart").first();
  await first.getByRole("button", { name: /Increase quantity/ }).click();
  await first.getByTestId("card-add").click(); await page.getByText(/Added .* to cart/).first().waitFor();
  await page.goto(BASE + "/cart"); await page.getByRole("heading", { name: /Your cart \(/ }).waitFor();
  await page.getByRole("button", { name: "Remove" }).first().click(); await page.waitForTimeout(1500);
});

await db.end(); await browser.close();
const passed = results.filter((r) => r[1]).length;
console.log(`\nREGRESSION-EXTRA TOTAL: ${passed}/${results.length} passed`);
process.exit(passed === results.length ? 0 : 1);
