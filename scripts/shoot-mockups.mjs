// Screenshots the 5 design mockups (docs/design/mockups/*.html) at desktop and phone width.
import { chromium } from "playwright";
import { readdirSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
const dir = path.resolve("docs/design/mockups"); mkdirSync(dir + "/png", { recursive: true });
const b = await chromium.launch();
for (const f of readdirSync(dir).filter((x) => x.endsWith(".html") && /^[F-J]-/.test(x))) {
  for (const [tag, w] of [["desktop", 1366], ["mobile", 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(pathToFileURL(path.join(dir, f)).href); await p.waitForTimeout(500);
    await p.screenshot({ path: `${dir}/png/${f.replace(".html", "")}-${tag}.png`, fullPage: true }); await p.close();
  }
}
await b.close(); console.log("shots done");
