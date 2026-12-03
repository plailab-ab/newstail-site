// Får varje snäppsektion plats på skärmen? node scripts/fit-check.mjs
import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let failed = false;
for (const vp of [{ width: 390, height: 664 }, { width: 1440, height: 900 }]) {
  for (const path of ["/", "/sa-funkar-det/", "/trygghet/", "/pris/", "/en/", "/en/how-it-works/", "/en/pricing/"]) {
    const p = await b.newPage({ viewport: vp });
    const res = await p.goto("http://localhost:4321" + path, { waitUntil: "networkidle" });
    // En sida som inte går att öppna får aldrig räknas som "ok".
    if (!res || !res.ok()) {
      console.log(vp.width, path, `FEL: sidan gick inte att öppna (${res ? res.status() : "inget svar"})`);
      failed = true;
      await p.close();
      continue;
    }
    // Sidfoten är egen sektion och får vara högre än skärmen (man scrollar i den).
    const r = await p.evaluate(() =>
      [...document.querySelectorAll("main > section")].map((s) => [s.id || s.className.split(" ")[0], Math.round(s.getBoundingClientRect().height)]),
    );
    const over = r.filter(([, h]) => h > vp.height + 2);
    if (!r.length) failed = true;
    console.log(vp.width, path, !r.length ? "FEL: inga sektioner hittades" : over.length ? "FÖR HÖGA: " + JSON.stringify(over) : "ok", `(${r.length} sektioner)`);
    await p.close();
  }
}
await b.close();
if (failed) {
  console.error("Kontrollen kunde inte mäta alla sidor. Körs sajten på http://localhost:4321?");
  process.exit(1);
}
