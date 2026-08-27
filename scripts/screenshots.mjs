// Regenerate the README screenshots by driving the local dev server through
// the system Chrome. Run the dev server first, then: npm run shots
//
//   PASAND_URL   dev server URL   (default http://localhost:5173)
//   CHROME_PATH  Chrome binary    (default: macOS Google Chrome)

import { mkdir } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import puppeteer from "puppeteer-core";

const URL = process.env.PASAND_URL ?? "http://localhost:5173";
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = "docs/screenshots";

// A warmed-up user, for the feed / detail shots (so the "Feed tuned to…" line shows).
const WARM = {
  profile: {
    name: "Ayesha",
    age: 24,
    gender: "Menswear",
    favBrands: ["Sapphire", "J."],
  },
  taste: {
    weights: {
      "brand:Sapphire": 2.4,
      "category:Kurta": 3.1,
      "price:3k–6k": 1.6,
    },
    swipes: 6,
  },
};
// A fresh user with broad picks, for the bag shot (so the bag spans several stores).
const FRESH = {
  profile: { name: "Ayesha", age: 24, gender: "Menswear", favBrands: [] },
  taste: { weights: {}, swipes: 0 },
};

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2 },
  });

  const shot = async (name, { seed, prepare } = {}) => {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((s) => {
      localStorage.clear();
      if (s) {
        localStorage.setItem("pasand.profile.v1", JSON.stringify(s.profile));
        localStorage.setItem("pasand.taste.v1", JSON.stringify(s.taste));
      }
    }, seed ?? null);
    await page.goto(URL, { waitUntil: "networkidle0" });
    await sleep(1200); // fonts, images, entrance animations
    if (prepare) await prepare(page);
    await page.screenshot({ path: `${OUT}/${name}.png` });
    console.log(`✓ ${OUT}/${name}.png`);
    await page.close();
  };

  await shot("onboarding");
  await shot("feed", { seed: WARM });
  await shot("detail", {
    seed: WARM,
    prepare: async (page) => {
      await page.click(".card.top");
      await sleep(600);
    },
  });
  await shot("bag", {
    seed: FRESH,
    prepare: async (page) => {
      for (let i = 0; i < 3; i++) {
        await page.click(".fab.add");
        await sleep(650);
      }
      await page.click('.pill-btn[aria-label^="Open bag"]');
      await sleep(600);
    },
  });

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
