import { chromium } from "playwright";
import crypto from "node:crypto";
import fs from "node:fs";

const BASE = "http://localhost:3000";
const results = [];
function check(name, condition, detail = "") {
  results.push({ name, pass: Boolean(condition), detail });
  console.log(`${condition ? "PASS" : "FAIL"} · ${name}${detail ? ` — ${detail}` : ""}`);
}

const browser = await chromium.launch();

// ── A. Registration + email verification ─────────────────
const regCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const reg = await regCtx.newPage();
await reg.goto(`${BASE}/register`, { waitUntil: "networkidle" });
const stamp = Date.now();
const testEmail = `qa+${stamp}@rawasset.com`;
await reg.fill("#register-name", "QA Tester");
await reg.fill("#register-email", testEmail);
await reg.fill("#register-password", "Testing@1234");
await reg.fill("#register-confirm", "Testing@1234");
await reg.check("input[name=acceptTerms]");
await reg.click("button[type=submit]");
await reg.waitForURL(/verify-email/, { timeout: 20000 });
const code = (await reg.locator("code, .font-mono").first().textContent())?.replace(/\D/g, "").slice(0, 6);
check("Registration redirects to email verification", true, reg.url());
check("Sandbox verification code is displayed", Boolean(code && code.length === 6), code ?? "");
await reg.fill("#verify-code", code ?? "");
await reg.click("form button[type=submit]");
await reg.waitForURL(/\/account/, { timeout: 20000 });
check("Email verification completes and opens dashboard", reg.url().includes("/account"));

// ── B. Password reset with sandbox link ──────────────────
const resetCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const reset = await resetCtx.newPage();
await reset.goto(`${BASE}/forgot-password`, { waitUntil: "networkidle" });
await reset.fill("#forgot-email", "priya@example.com");
await reset.click("button[type=submit]");
await reset.waitForTimeout(1200);
const resetLink = reset.locator("a", { hasText: "Open the password reset link" });
check("Sandbox reset link is offered", (await resetLink.count()) === 1);
if (await resetLink.count()) {
  await resetLink.click();
  await reset.waitForURL(/reset-password/, { timeout: 15000 });
  await reset.fill("#reset-password", "Reviewer@1234");
  await reset.fill("#reset-confirm", "Reviewer@1234");
  await reset.click("button[type=submit]");
  await reset.waitForURL(/\/login\?reset=success/, { timeout: 20000 });
  check("Password reset completes", true);
}

// ── C. Guest gating ──────────────────────────────────────
const guestCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const guest = await guestCtx.newPage();
await guest.goto(`${BASE}/product/mono-icon-pack`, { waitUntil: "networkidle" });
await guest.getByRole("button", { name: "Add to Cart" }).click();
await guest.waitForURL(/\/login\?next=/, { timeout: 15000 });
check("Guest Add to Cart redirects to login with next path", guest.url().includes("/login?next="));
await guest.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
await guest.waitForTimeout(800);
check("Guest cannot open cart (redirects)", guest.url().includes("/login"));

// ── D. Reviewer session for download authorization ──────
const revCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const rev = await revCtx.newPage();
await rev.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await rev.fill("#login-email", "priya@example.com");
await rev.fill("#login-password", "Reviewer@1234");
await rev.click("button[type=submit]");
await rev.waitForURL(/\/account/, { timeout: 20000 });

const secret = process.env.AUTH_SECRET;
const envFile = fs.readFileSync(".env", "utf8");
const authSecret = /AUTH_SECRET="([^"]+)"/.exec(envFile)?.[1] ?? secret;
function tokenFor(fileId, ttl = 600) {
  const expiresAt = Date.now() + ttl * 1000;
  const sig = crypto.createHmac("sha256", authSecret).update(`${fileId}.${expiresAt}`).digest("base64url");
  return `?t=${encodeURIComponent(sig)}&e=${expiresAt}`;
}

// Files in DB: owned by priya = drift-tailwind-components, notion-creator-os
const { PrismaClient } = await import("@prisma/client");
const db = new PrismaClient();
// Priya owns Aurora (commercial) and Notion Creator OS.
const ownedFile = await db.productFile.findFirst({
  where: { product: { slug: "aurora-saas-dashboard-ui-kit" } },
});
const foreignFile = await db.productFile.findFirst({
  where: { product: { slug: "drift-tailwind-components" } },
});
await db.$disconnect();

const ownedRes = await revCtx.request.get(`${BASE}/api/downloads/${ownedFile.id}${tokenFor(ownedFile.id)}`, { maxRedirects: 0 });
check(
  "Owner can download a purchased file",
  ownedRes.status() === 200 && (ownedRes.headers()["content-type"] ?? "").includes("zip"),
  `status ${ownedRes.status()}, ${(ownedRes.headers()["content-type"] ?? "")}`,
);
const ownedBody = await ownedRes.body();
check("Downloaded file has real bytes", ownedBody.length > 1000, `${ownedBody.length} bytes`);

const foreignRes = await revCtx.request.get(`${BASE}/api/downloads/${foreignFile.id}${tokenFor(foreignFile.id)}`, { maxRedirects: 0 });
check(
  "Non-owner is denied another customer's file",
  foreignRes.status() >= 300 && (foreignRes.headers()["location"] ?? "").includes("error=unauthorized"),
  `status ${foreignRes.status()} → ${foreignRes.headers()["location"] ?? ""}`,
);

const noToken = await revCtx.request.get(`${BASE}/api/downloads/${ownedFile.id}`, { maxRedirects: 0 });
check(
  "Download without token is rejected",
  noToken.status() >= 300,
  `status ${noToken.status()}`,
);

// ── E. Payment failure path ──────────────────────────────
await rev.goto(`${BASE}/product/meridian-handwriting`, { waitUntil: "networkidle" });
await rev.getByRole("button", { name: "Add to Cart" }).click();
await rev.waitForTimeout(1200);
await rev.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
await rev.fill("#card-number", "4000000000000002");
await rev.fill("#card-name", "Priya Shah");
await rev.fill("#card-expiry", "1230");
await rev.fill("#card-cvc", "123");
await rev.check("input[name=termsAccepted]");
await rev.getByRole("button", { name: /Pay \$/ }).click();
await rev.waitForURL(/\/checkout\/failure\//, { timeout: 25000 });
check("Declined card lands on payment failure page", rev.url().includes("/checkout/failure/"));
check(
  "Failure page states no files unlocked",
  (await rev.locator("main").innerText()).toLowerCase().includes("no files were unlocked"),
);
await rev.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
const clear = rev.getByRole("button", { name: "Clear cart" });
if (await clear.count()) {
  await clear.click();
  await rev.waitForTimeout(900);
}

// ── F. Admin route must not exist ───────────────────────
const adminRes = await revCtx.request.get(`${BASE}/admin`);
check("No admin panel is exposed", adminRes.status() === 404, `status ${adminRes.status()}`);

const webhookRes = await revCtx.request.post(`${BASE}/api/payments/webhook`, { data: {} });
check("Payment webhook is disabled outside Stripe", webhookRes.status() === 501, `status ${webhookRes.status()}`);

// ── G. SEO artifacts ────────────────────────────────────
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
check("Sitemap lists product pages", sitemap.includes("/product/aurora-saas-dashboard-ui-kit"));
const robots = await (await fetch(`${BASE}/robots.txt`)).text();
check("Robots disallows private routes", robots.includes("Disallow: /account") && robots.includes("Sitemap:"));

const homeHtml = await (await fetch(BASE)).text();
check("Home renders Organization + WebSite JSON-LD", homeHtml.includes('"@type":"Organization"') && homeHtml.includes('"@type":"WebSite"'));
const productHtml = await (await fetch(`${BASE}/product/aurora-saas-dashboard-ui-kit`)).text();
check("Product page renders Product + Breadcrumb JSON-LD", productHtml.includes('"@type":"Product"') && productHtml.includes('"@type":"BreadcrumbList"'));

// ── H. Check search filters & sorting ────────────────────
const sorted = await (await fetch(`${BASE}/search?sort=price-asc&category=design-ux`)).text();
check("Search page renders with filters", sorted.includes("Results for") || sorted.includes("Explore"));

await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.log("FAILED:", failed);
  process.exitCode = 1;
}
