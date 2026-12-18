# Builds docs/regression-test-results.csv from the three live test outputs.
# Usage: python scripts/make-regression-csv.py <folder holding reg-e2e.txt, reg-extra.txt, reg-live.txt>
import csv, datetime, pathlib, re, sys

d = pathlib.Path(sys.argv[1])
today = datetime.date.today().isoformat()

AREA = [  # (regex on test name, area, brief reference, type)
    (r"Home loads|Header nav", "Store front", "Design and ease of use", "Normal"),
    (r"34 products", "Product list", "F2 Product list from database; 30+ products with image", "Normal"),
    (r"Filters combine|Price sort", "Search and filter", "F3 Search or filter", "Normal"),
    (r"Logged-out visitor sent to login|Logged-out 'Add to cart'", "Roles and private pages", "Idea: logged-out visitor sent to login", "Wrong use"),
    (r"Sign up: short password", "Sign up and log in", "F1 Sign up and log in", "Normal / Wrong use"),
    (r"Add a pet", "Pet profiles", "Pet profile (name, type, age)", "Normal"),
    (r"Good for Rocky", "Good for tag", "'Good for [pet name]' tag", "Normal"),
    (r"different pack size", "Pack sizes", "Packs 1/3/10 kg, own price and stock", "Normal"),
    (r"photo zoom", "Extras (product page)", "Beyond brief: zoom, why it fits, you may also like", "Normal"),
    (r"more than stock", "Cart", "Cart saved per user; stock check", "Wrong use"),
    (r"subscription item", "Subscribe and save", "Idea: subscribe and save 5%", "Normal"),
    (r"birthday banner", "Cart / birthday offer", "Idea: birthday offer 10%", "Normal"),
    (r"Location button", "Use my location", "Idea: use my location", "Normal / Wrong use"),
    (r"Checkout validation", "Checkout", "F6 Checkout with fake payment", "Wrong use"),
    (r"Place the order", "Checkout", "F6 Checkout with fake payment", "Normal"),
    (r"Order history lists", "Order history", "F7 Order history", "Normal"),
    (r"Order again", "Extras (orders)", "Beyond brief: order again", "Normal / Wrong use"),
    (r"Cart is empty after", "Checkout", "Empty-cart checkout blocked", "Wrong use"),
    (r"Stock of the bought pack", "Stock", "Done when: stock drops by 1", "Normal"),
    (r"Account page lists", "Subscribe and save", "Idea: account lists active subscriptions", "Normal"),
    (r"3rd review|Review: buyer", "Reviews and AI summary", "Idea: reviews and AI 'Customers say'", "Normal"),
    (r"Review without buying", "Reviews", "Idea: only buyers can review", "Wrong use"),
    (r"FISH", "AI diet helper", "Idea: AI diet helper (small pets)", "Normal"),
    (r"AI diet helper", "AI diet helper", "Idea: AI diet helper, ends with 'Check with your vet'", "Normal"),
    (r"AI ask box", "Extras (AI ask)", "Beyond brief: ask about a product; prompt injection", "Normal / Wrong use"),
    (r"Normal user opening /admin", "Roles and private pages", "Idea: only admin opens admin pages", "Wrong use"),
    (r"Another user's order", "Roles and private pages", "Idea: user cannot see another user's order", "Wrong use"),
    (r"Log out works", "Sign up and log in", "F1 logout", "Normal"),
    (r"Wrong password", "Sign up and log in", "F1 generic wrong-password error", "Wrong use"),
    (r"existing email", "Sign up and log in", "F1 duplicate email rejected", "Wrong use"),
    (r"Admin logs in", "Admin", "F8 Admin adds products; dashboard stats", "Normal"),
    (r"new product appears", "Admin", "Done when: admin product appears in store", "Normal"),
    (r"Admin deactivates", "Admin", "F8 deactivate product", "Normal"),
    (r"Admin orders page", "Admin", "F8 admin sees all orders; status steps", "Normal"),
    (r"Mobile", "Mobile layout", "Design and ease of use", "Normal"),
    (r"^R1 |^R2 ", "Favourites / login redirect", "Beyond brief: favourites; private pages", "Wrong use"),
    (r"^R3 |^R4 |^R5 |^R6 |^R7 ", "Pet switcher and character", "Beyond brief: pet switcher, animated pet", "Normal"),
    (r"^R8 |^R9 ", "Favourites", "Beyond brief: favourites (private per user)", "Normal / Wrong use"),
    (r"^R10 ", "Dark mode", "Beyond brief: dark mode", "Normal"),
    (r"^R11 |^R13 |^R14 ", "Layout pages", "Redesign: catalogue, account, login, signup", "Normal"),
    (r"^R12 ", "Roles and private pages", "Idea: admin actions only for admin", "Wrong use"),
]


def classify(name):
    for rx, area, ref, kind in AREA:
        if re.search(rx, name):
            return area, ref, kind
    return "Other", "-", "Normal"


rows = []


def parse(fn, suite):
    p = d / fn
    if not p.exists():
        return
    for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
        m = re.match(r"^(PASS|FAIL) (.*)$", line)
        if m:
            rows.append((suite, m.group(1), m.group(2).strip()))


parse("reg-e2e.txt", "Browser e2e (scripts/e2e.mjs)")
parse("reg-extra.txt", "Redesign regression (scripts/regression-extra.mjs)")
parse("reg-live.txt", "Server-action script (scripts/live-test.cjs)")

out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "docs/regression-test-results.csv")
with out.open("w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["ID", "Suite", "Area", "Brief reference", "Test case", "Type", "Result", "Run date", "Environment"])
    for i, (suite, res, name) in enumerate(rows, 1):
        area, ref, kind = classify(name)
        if "live-test" in suite:
            area, ref = "Server actions", "Brief test list " + name.split()[0]
            kind = "Wrong use" if re.search(r"blocked|rejected|not found|redirect", name, re.I) else "Normal"
        w.writerow([f"T{i:03d}", suite, area, ref, re.sub(r"\s+", " ", name), kind,
                    "Pass" if res == "PASS" else "FAIL", today, "Live: https://pawpantry-phi.vercel.app"])
print(len(rows), "rows;", sum(1 for r in rows if r[1] == "PASS"), "pass;", sum(1 for r in rows if r[1] == "FAIL"), "fail")
