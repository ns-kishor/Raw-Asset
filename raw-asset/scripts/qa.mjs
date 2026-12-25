import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://localhost:3000";
const OUT = "/tmp/qa";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const errors = [];
const logs = [];

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await desktop.newPage();
page.on("console", (msg) => {
  if (msg.type() === "error") logs.push(`console: ${msg.text()}`);
});
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

async function shot(name, target = page) {
  await target.screenshot({ path: `${OUT}/${name}.png` });
}

// 1. Home
await page.goto(BASE, { waitUntil: "networkidle" });
await shot("01-home");
await page.evaluate(() => window.scrollTo(0, 950));
await page.waitForTimeout(400);
await shot("02-home-featured");
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(400);
await shot("03-home-bottom");

// 2. Product page
await page.goto(`${BASE}/product/shorts-script-vault`, { waitUntil: "networkidle" });
await shot("04-product");

// 3. Login with demo account
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.fill("#login-email", "demo@rawasset.com");
await page.fill("#login-password", "Demo@1234");
await page.click("button[type=submit]");
await page.waitForURL(/\/account/, { timeout: 15000 });
await page.waitForTimeout(600);
await shot("05-account");

// 4. Add to cart from product page
await page.goto(`${BASE}/product/shorts-script-vault`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Add to Cart" }).click();
await page.waitForTimeout(1500);
await shot("06-added");

// 5. Cart
await page.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
await shot("07-cart");

// 6. Checkout
await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
await shot("08-checkout");
await page.fill("#card-number", "4242424242424242");
await page.fill("#card-name", "Alex Rivera");
await page.fill("#card-expiry", "1230");
await page.fill("#card-cvc", "123");
await page.check("input[name=termsAccepted]");
await page.getByRole("button", { name: /Pay \$/ }).click();
await page.waitForURL(/\/checkout\/success\//, { timeout: 20000 });
await page.waitForTimeout(1200);
await shot("09-success");

// 7. Downloads + purchases
await page.goto(`${BASE}/account/downloads`, { waitUntil: "networkidle" });
await shot("10-downloads");
await page.goto(`${BASE}/account/purchases`, { waitUntil: "networkidle" });
await shot("11-purchases");

// 8. Wishlist + search
await page.goto(`${BASE}/wishlist`, { waitUntil: "networkidle" });
await shot("12-wishlist");
await page.goto(`${BASE}/search?q=figma`, { waitUntil: "networkidle" });
await shot("13-search");

// 9. Mobile
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mpage = await mobile.newPage();
mpage.on("pageerror", (err) => errors.push(`mobile pageerror: ${err.message}`));
await mpage.goto(BASE, { waitUntil: "networkidle" });
await mpage.screenshot({ path: `${OUT}/14-mobile-home.png` });
await mpage.goto(`${BASE}/product/aurora-saas-dashboard-ui-kit`, { waitUntil: "networkidle" });
await mpage.screenshot({ path: `${OUT}/15-mobile-product.png` });
await mpage.goto(`${BASE}/account`, { waitUntil: "networkidle" });
await mpage.screenshot({ path: `${OUT}/16-mobile-account.png` });

console.log("Console errors:", JSON.stringify([...new Set(logs)].slice(0, 20), null, 2));
console.log("Page errors:", JSON.stringify([...new Set(errors)], null, 2));

await browser.close();
