import "server-only";

function read(name: string, fallback = ""): string {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : fallback;
}

export const env = {
  appName: read("APP_NAME", "Raw Asset"),
  appUrl: read("APP_URL", "http://localhost:3000").replace(/\/$/, ""),
  supportEmail: read("SUPPORT_EMAIL", "support@rawasset.com"),
  currency: read("CURRENCY", "USD"),
  authSecret: read("AUTH_SECRET", ""),
  sessionDays: Number(read("SESSION_DAYS", "7")),
  rememberDays: Number(read("SESSION_REMEMBER_DAYS", "30")),
  googleClientId: read("GOOGLE_CLIENT_ID"),
  googleClientSecret: read("GOOGLE_CLIENT_SECRET"),
  paymentProvider: read("PAYMENT_PROVIDER", "sandbox"),
  stripeSecretKey: read("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: read("STRIPE_WEBHOOK_SECRET"),
  stripePublishableKey: read("STRIPE_PUBLISHABLE_KEY"),
  emailProvider: read("EMAIL_PROVIDER", "console"),
  emailFrom: read("EMAIL_FROM", "Raw Asset <hello@rawasset.com>"),
  emailHttpEndpoint: read("EMAIL_HTTP_ENDPOINT"),
  emailApiKey: read("EMAIL_API_KEY"),
  smtpUrl: read("SMTP_URL"),
  privateStorageRoot: read("PRIVATE_STORAGE_ROOT", ".data/private"),
  isProduction: process.env.NODE_ENV === "production",
};

export function assertProductionSecrets() {
  if (!env.isProduction) return;
  if (!env.authSecret || env.authSecret.includes("dev-only")) {
    throw new Error("AUTH_SECRET must be set to a strong secret in production.");
  }
}
