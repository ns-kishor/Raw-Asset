import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { MasterLoginForm } from "@/components/admin/MasterLoginForm";
import Grainient from "@/components/auth/Grainient";

export const metadata: Metadata = {
  title: "Master Login",
  robots: { index: false, follow: false },
};

export default async function MasterLoginPage() {
  const user = await getCurrentUser();
  if (user?.role === "ADMIN") {
    redirect("/admin");
  }

  return (
    <div className="container-page grid min-h-[calc(100dvh-140px)] items-stretch gap-6 py-10 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-ink text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 h-full w-full">
          <Grainient
            colors={["#000000", "#0a0d12", "#202630", "#636d73", "#ffffff"]}
            angle={55}
            flow={0.8}
            silk={0.35}
            grainAmount={0.08}
            type="linear"
            bands={1}
            softness={1}
            scale={1}
            speed={1}
            grainSize={1.2}
            grainAnimated
            contrast={1}
            saturation={1}
            variation={0}
            interactive
            stir={1}
            clickSwirl
            intro
            lightMode={false}
          />
        </div>

        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between bg-gradient-to-t from-black/65 via-black/20 to-black/40 p-10 lg:p-12">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4" />
            Raw Asset Master Control
          </div>

          <div className="max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/65">
              Authorized Access Only
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.02em] lg:text-4xl">
              Complete Marketplace
              <br />
              Command Center.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Manage products, categories, collections, orders, customers, reviews, licenses,
              messages and live site settings from one workspace.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {["Catalog CMS", "Order Control", "Live Settings"].map((label) => (
              <div
                key={label}
                className="rounded-xl border border-white/15 bg-black/25 px-3 py-3 text-xs font-medium text-white/85 backdrop-blur-sm"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </aside>

      <div className="flex flex-col justify-center py-6">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            Master Login
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">
            Sign in with your administrator credentials to unlock the Raw Asset control panel.
          </p>
          <div className="mt-7 rounded-2xl border border-ink/8 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(10,10,10,0.2)]">
            <MasterLoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
