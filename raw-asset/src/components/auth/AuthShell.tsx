import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="container-page grid min-h-dvh items-stretch gap-6 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-ink p-8 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_75%)]"
        />
        <div className="relative flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-white">
            <span className="h-3.5 w-3.5 bg-ink" style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Raw Asset</span>
        </div>

        <div className="relative mt-16 max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">
            Premium digital assets
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.02em] lg:text-4xl">
            Buy once.
            <br />
            Create forever.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/55">
            Your purchases, wishlist and downloads travel with you. Sign in to pick up exactly
            where you left off.
          </p>
        </div>

        <div className="relative mt-16 grid grid-cols-3 gap-3">
          {["Instant delivery", "Lifetime updates", "Secure checkout"].map((item) => (
            <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-xs text-white/70">
              {item}
            </div>
          ))}
        </div>
      </aside>

      <div className="flex flex-col justify-center py-4 lg:py-8">
        <div className="lg:pl-2">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">{description}</p>
          <div className="mt-6">{children}</div>
          {footer ? <div className="mt-6">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function AuthFooter({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <p className="text-sm text-ink/55">
      {text}{" "}
      <Link href={href} className="font-medium text-ink underline-offset-4 hover:underline">
        {label}
      </Link>
    </p>
  );
}
