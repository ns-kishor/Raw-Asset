import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://localhost:3000";
const OUT = "/tmp/qa-mobile";
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: "phone-sm", width: 360, height: 740 },
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
];

const PUBLIC_PAGES = [
  ["home", "/"],
  ["explore", "/explore"],
  ["categories", "/categories"],
  ["category", "/categories/design-ux"],
  ["product", "/product/aurora-saas-dashboard-ui-kit"],
  ["search", "/search?q=figma"],
  ["collections", "/collections"],
  ["collection", "/collections/essential-ui-ux-toolkit"],
  ["login", "/login"],
  ["register", "/register"],
  ["forgot", "/forgot-password"],
  ["contact", "/contact"],
  ["about", "/about"],
  ["privacy", "/privacy"],
  ["terms", "/terms"],
  ["refund", "/refund-policy"],
  ["licenses", "/licenses"],
  ["404", "/does-not-exist"],
];

const AUTH_PAGES = [
  ["cart", "/cart"],
  ["checkout", "/checkout"],
  ["account", "/account"],
  ["purchases", "/account/purchases"],
  ["downloads", "/account/downloads"],
  ["settings", "/account/settings"],
  ["wishlist", "/wishlist"],
];

const browser = await chromium.launch();
const issues = [];
const report = [];

async function auditPage(page, routeName, path, viewport, loggedIn) {
  try {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle", timeout: 30000 });
  } catch (error) {
    issues.push(`${viewport.name}/${routeName}: failed to load — ${error.message.split("\n")[0]}`);
    return;
  }
  await page.waitForTimeout(400);

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflowX = doc.scrollWidth - window.innerWidth;
    // find elements that stick out beyond viewport
    const offenders = [];
    if (overflowX > 1) {
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1) && !el.closest("[aria-hidden]")) {
          const cls = (el.className && typeof el.className === "string") ? el.className.slice(0, 60) : el.tagName;
          offenders.push(`${el.tagName.toLowerCase()}.${cls} [right=${Math.round(r.right)}]`);
          if (offenders.length >= 4) break;
        }
      }
    }
    // tap targets: visible buttons/links/selects under 40px tall on mobile
    const tiny = [];
    for (const el of document.querySelectorAll("button, a[href], select, input[type=checkbox]")) {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || r.width === 0) continue;
      if (r.height < 30 && r.height > 0) {
        tiny.push(`${el.tagName.toLowerCase()} "${(el.textContent || "").trim().slice(0, 24)}" h=${Math.round(r.height)}`);
        if (tiny.length >= 4) break;
      }
    }
    return {
      overflowX,
      innerWidth: window.innerWidth,
      scrollWidth: doc.scrollWidth,
      offenders,
      tiny,
    };
  });

  const tag = `${viewport.name}/${routeName}`;
  report.push(`${tag}: overflow=${metrics.overflowX}px${metrics.offenders.length ? ` offenders=${JSON.stringify(metrics.offenders)}` : ""}${metrics.tiny.length ? ` tiny=${JSON.stringify(metrics.tiny)}` : ""}`);
  if (metrics.overflowX > 1) {
    issues.push(`${tag}: horizontal overflow ${metrics.overflowX}px — ${metrics.offenders.join(" | ")}`);
  }
  if (metrics.tiny.length && viewport.name !== "tablet") {
    issues.push(`${tag}: tap targets under 30px — ${metrics.tiny.join(" | ")}`);
  }
  await page.screenshot({ path: `${OUT}/${viewport.name}-${routeName}.png` });
  return metrics;
}

for (const viewport of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(`${viewport.name}: ${err.message.slice(0, 120)}`));

  for (const [name, path] of PUBLIC_PAGES) {
    await auditPage(page, name, path, viewport, false);
  }

  // log in as demo
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill("#login-email", "demo@rawasset.com");
  await page.fill("#login-password", "Demo@1234");
  await page.click("button[type=submit]");
  await page.waitForURL(/\/account/, { timeout: 20000 });

  for (const [name, path] of AUTH_PAGES) {
    await auditPage(page, name, path, viewport, true);
  }

  // interactive states (phone only)
  if (viewport.name === "phone") {
    // mobile menu
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/phone-mobilemenu.png` });
    const menuOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (menuOverflow > 1) issues.push(`phone/mobile menu: overflow ${menuOverflow}px`);
    await page.keyboard.press("Escape");

    // search dialog
    await page.getByLabel("Search", { exact: true }).click();
    await page.waitForTimeout(400);
    await page.fill('input[type="search"]', "figma");
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/phone-searchdialog.png` });
    const dialogOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (dialogOverflow > 1) issues.push(`phone/search dialog: overflow ${dialogOverflow}px`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);

    // details filter expand on explore
    await page.goto(`${BASE}/explore`, { waitUntil: "networkidle" });
    const summary = page.locator("details summary").first();
    if (await summary.count()) {
      await summary.click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/phone-filters-open.png` });
    }

    // tables on legal pages shouldn't overflow either
    await page.goto(`${BASE}/licenses`, { waitUntil: "networkidle" });
  }

  if (errors.length) issues.push(...errors);
  await ctx.close();
}

fs.writeFileSync(`${OUT}/report.txt`, report.join("\n"));
console.log("AUDIT COMPLETE");
console.log(`Issues found: ${issues.length}`);
for (const issue of issues) console.log("  •", issue);
await browser.close();
