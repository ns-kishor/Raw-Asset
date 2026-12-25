import { escapeHtml } from "./types";
import { formatMoney, formatDate } from "../format";

type OrderLine = { name: string; license?: string | null; price: number };

const styles = `
  body { margin:0; padding:0; background:#F5F1E8; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif; color:#0A0A0A; }
  .wrap { width:100%; background:#F5F1E8; padding:40px 16px; }
  .card { max-width:520px; margin:0 auto; background:#FFFFFF; border-radius:16px; overflow:hidden; border:1px solid rgba(10,10,10,0.08); }
  .head { padding:28px 36px 20px; border-bottom:1px solid rgba(10,10,10,0.06); }
  .logo { font-size:16px; font-weight:600; letter-spacing:-0.01em; }
  .logo span { display:inline-block; width:10px; height:10px; background:#0A0A0A; border-radius:3px; margin-right:8px; vertical-align:middle; }
  .body { padding:32px 36px; }
  h1 { font-size:20px; line-height:1.3; margin:0 0 12px; letter-spacing:-0.02em; }
  p { font-size:14px; line-height:1.6; color:rgba(10,10,10,0.7); margin:0 0 16px; }
  .code { font-size:28px; letter-spacing:8px; font-weight:600; background:#F8F8F6; border:1px solid rgba(10,10,10,0.08); border-radius:12px; padding:16px; text-align:center; margin:20px 0; }
  .btn { display:inline-block; background:#0A0A0A; color:#FFFFFF !important; text-decoration:none; font-size:14px; font-weight:600; padding:12px 22px; border-radius:10px; }
  .btn:hover { background:#262626; }
  table { width:100%; border-collapse:collapse; margin:18px 0 8px; font-size:13px; }
  td { padding:10px 0; border-bottom:1px solid rgba(10,10,10,0.06); vertical-align:top; }
  td:last-child { text-align:right; white-space:nowrap; font-weight:500; }
  .total { font-weight:600; font-size:15px; border-top:1px solid rgba(10,10,10,0.15); }
  .muted { color:rgba(10,10,10,0.55); font-size:12px; }
  .foot { padding:20px 36px 28px; background:#F8F8F6; font-size:11px; color:rgba(10,10,10,0.5); line-height:1.6; }
  .foot a { color:rgba(10,10,10,0.7); }
`;

function shell(title: string, body: string, preheader: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>${styles}</style></head>
<body><div class="wrap"><div class="card">
  <div class="head"><div class="logo"><span></span>Raw Asset</div></div>
  <div class="body">${body}</div>
  <div class="foot">
    Raw Asset · Premium digital assets for creators.<br>
    Questions? Reply to this email or visit <a href="${process.env.APP_URL ?? "http://localhost:3000"}/contact">rawasset.com/contact</a>.<br>
    <span style="display:none">${escapeHtml(preheader)}</span>
  </div>
</div></div></body></html>`;
}

const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

export function verificationEmail(name: string, code: string) {
  const body = `
    <h1>Confirm your email address</h1>
    <p>Hi ${escapeHtml(name)}, welcome to Raw Asset. Enter this 6-digit code to verify your account and unlock checkout and downloads.</p>
    <div class="code">${escapeHtml(code)}</div>
    <p class="muted">This code expires in 15 minutes. If you didn't create an account, you can safely ignore this email.</p>`;
  return shell("Verify your email", body, `Your verification code is ${code}`);
}

export function welcomeEmail(name: string) {
  const body = `
    <h1>Your account is ready</h1>
    <p>Hi ${escapeHtml(name)}, your email is verified. You can now purchase assets, build a wishlist and download everything you own — instantly, from any device.</p>
    <p><a class="btn" href="${APP_URL}/explore">Explore assets</a></p>
    <p class="muted">New assets are added every week. Wishlist anything you like and it will be saved to your account.</p>`;
  return shell("Welcome to Raw Asset", body, "Your account is ready — explore premium digital assets.");
}

export function passwordResetEmail(name: string, resetUrl: string) {
  const body = `
    <h1>Reset your password</h1>
    <p>Hi ${escapeHtml(name)}, we received a request to reset your Raw Asset password. Choose a new password using the button below.</p>
    <p><a class="btn" href="${escapeHtml(resetUrl)}">Reset password</a></p>
    <p class="muted">This link expires in 30 minutes and can be used once. If you didn't request a reset, ignore this email — your password is unchanged.</p>`;
  return shell("Reset your password", body, "Reset your Raw Asset password within 30 minutes.");
}

export function orderConfirmationEmail(
  name: string,
  orderNumber: string,
  lines: OrderLine[],
  total: number,
  paidAt: Date | string,
) {
  const rows = lines
    .map(
      (line) =>
        `<tr><td>${escapeHtml(line.name)}${line.license ? `<br><span class="muted">${escapeHtml(line.license)}</span>` : ""}</td><td>${formatMoney(line.price)}</td></tr>`,
    )
    .join("");
  const body = `
    <h1>Payment confirmed — thank you</h1>
    <p>Hi ${escapeHtml(name)}, your order <strong>${escapeHtml(orderNumber)}</strong> is complete. Your files are ready to download right now.</p>
    <table>${rows}<tr class="total"><td>Total paid</td><td>${formatMoney(total)}</td></tr></table>
    <p><a class="btn" href="${APP_URL}/account/downloads">Download your files</a></p>
    <p class="muted">Paid on ${formatDate(paidAt)}. Downloads stay available in your account with free updates.</p>`;
  return shell("Order confirmed", body, `Order ${orderNumber} is confirmed. Download your files now.`);
}

export function paymentFailedEmail(name: string, orderNumber: string) {
  const body = `
    <h1>Your payment didn't go through</h1>
    <p>Hi ${escapeHtml(name)}, we couldn't process the payment for order <strong>${escapeHtml(orderNumber)}</strong>. No money has been taken and no files were unlocked.</p>
    <p><a class="btn" href="${APP_URL}/checkout">Try again</a></p>
    <p class="muted">Common causes: insufficient funds, expired card, or bank authorization declined. Try another payment method if the problem persists.</p>`;
  return shell("Payment failed", body, `Payment for order ${orderNumber} was declined.`);
}

export function downloadAvailableEmail(name: string, productName: string, orderId: string) {
  const body = `
    <h1>Your download is ready</h1>
    <p>Hi ${escapeHtml(name)}, <strong>${escapeHtml(productName)}</strong> was added to your library. Download it any time, on any device.</p>
    <p><a class="btn" href="${APP_URL}/account/downloads">Open my downloads</a></p>
    <p class="muted">Reference: ${escapeHtml(orderId)}. Future updates for this asset are free.</p>`;
  return shell("Your download is ready", body, `${productName} is ready to download.`);
}

export function productUpdateEmail(name: string, productName: string, version: string, notes?: string) {
  const body = `
    <h1>A new version of your asset is available</h1>
    <p>Hi ${escapeHtml(name)}, <strong>${escapeHtml(productName)}</strong> has been updated to <strong>${escapeHtml(version)}</strong>. As a previous purchaser, the update is free.</p>
    ${notes ? `<p class="muted">What's new: ${escapeHtml(notes)}</p>` : ""}
    <p><a class="btn" href="${APP_URL}/account/downloads">Get the update</a></p>`;
  return shell("Update available", body, `${productName} ${version} is available free in your library.`);
}

export function securityAlertEmail(name: string, message: string) {
  const body = `
    <h1>Security notice</h1>
    <p>Hi ${escapeHtml(name)}, ${escapeHtml(message)}</p>
    <p class="muted">If this was you, no action is needed. If you don't recognize this activity, change your password immediately and contact support.</p>
    <p><a class="btn" href="${APP_URL}/account/settings">Review account security</a></p>`;
  return shell("Security notice", body, message);
}
