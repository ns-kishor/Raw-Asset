import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export function LegalPage({
  title,
  updatedAt,
  intro,
  sections,
  toc,
}: {
  title: string;
  updatedAt: string;
  intro: ReactNode;
  sections: { id: string; heading: string; body: ReactNode }[];
  toc?: string;
}) {
  return (
    <div className="container-page pt-8 sm:pt-10">
      <Breadcrumbs items={[{ name: title, path: `/${toc ?? ""}` }]} />
      <article className="mx-auto max-w-3xl pb-10 pt-6">
        <header className="border-b border-ink/8 pb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/40">
            Last updated: {updatedAt}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">{title}</h1>
          <div className="mt-4 text-sm leading-relaxed text-ink/60">{intro}</div>
        </header>

        <div className="mt-8 space-y-8">
          {sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`}>
              <h2 id={`${section.id}-heading`} className="text-lg font-semibold tracking-tight">
                {section.heading}
              </h2>
              <div className="mt-2 text-[14px] leading-relaxed text-ink/65 [&_a]:underline [&_a]:underline-offset-2 [&_h3]:mt-5 [&_h3]:text-[15px] [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mb-1.5 [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-2 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
