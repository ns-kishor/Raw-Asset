import "@fontsource-variable/inter";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ToastProvider } from "@/components/ui/Toast";
import { getCurrentUser } from "@/lib/auth";
import { getCartEntryCount, getWishlistCount } from "@/lib/cart";
import { getCategoriesWithCounts } from "@/lib/catalog";
import { getSetting } from "@/lib/settings";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(env.appUrl),
  title: {
    default: `${env.appName} — Premium digital assets for creators`,
    template: `%s · ${env.appName}`,
  },
  description:
    "Discover premium digital assets — UI kits, website templates, code libraries, AI tools, creative resources and more. Buy once, download instantly, keep forever.",
  applicationName: env.appName,
  authors: [{ name: env.appName }],
  creator: env.appName,
  keywords: [
    "digital assets",
    "ui kits",
    "website templates",
    "figma templates",
    "notion templates",
    "code libraries",
    "AI prompts",
    "design resources",
  ],
  openGraph: {
    type: "website",
    siteName: env.appName,
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Raw Asset — premium digital assets" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, categories, announcement] = await Promise.all([
    getCurrentUser(),
    getCategoriesWithCounts(),
    getSetting("announcement", "Instant delivery · Lifetime updates · Secure checkout"),
  ]);

  const cartCount = user ? await getCartEntryCount(user.id) : 0;
  const wishlistCount = user ? await getWishlistCount(user.id) : 0;

  return (
    <html lang="en">
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <a
          href="#main"
          className="sr-only z-[200] rounded-lg bg-ink px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <ToastProvider>
          {announcement ? (
            <div className="border-b border-ink/8 bg-linen/70">
              <p className="container-page py-1.5 text-center text-[11px] font-medium tracking-wide text-ink/60">
                {announcement}
              </p>
            </div>
          ) : null}
          <Header
            user={user ? { name: user.name, email: user.email } : null}
            cartCount={cartCount}
            wishlistCount={wishlistCount}
            categories={categories.map((category) => ({ slug: category.slug, name: category.name }))}
          />
          <main id="main" className="min-h-[60vh]">
            {children}
          </main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
