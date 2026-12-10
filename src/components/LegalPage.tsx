import Link from "next/link";

export interface LegalSection {
  heading: string;
  body: string[];
  list?: string[];
}

/**
 * Shared shell for the policy pages. One column of numbered sections, the same
 * hairlines and type scale as the rest of the storefront, so a legal page never
 * looks like a different website.
 */
export function LegalPage({
  title,
  lede,
  updated,
  sections,
}: {
  title: string;
  lede: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <main>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-4xl px-5 py-14 lg:py-20">
          <p className="eyebrow">The fine print</p>
          <h1 className="display-lg mt-6">{title}</h1>
          <p className="lede mt-6 max-w-2xl">{lede}</p>
          <p className="mt-6 font-mono text-[9px] tracking-[0.2em] text-faint uppercase">
            Last updated {updated}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 py-14">
        {sections.map((s, i) => (
          <section key={s.heading} className="border-t border-line py-9 first:border-t-0 first:pt-0">
            <div className="flex gap-5">
              <span className="font-mono pt-1.5 text-[10px] text-faint">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl font-medium md:text-2xl">{s.heading}</h2>
                {s.body.map((p) => (
                  <p key={p} className="mt-4 text-sm leading-7 text-muted">
                    {p}
                  </p>
                ))}
                {s.list && (
                  <ul className="mt-4 space-y-2">
                    {s.list.map((item) => (
                      <li key={item} className="flex gap-3 text-sm leading-7 text-muted">
                        <span className="mt-3 size-1 shrink-0 bg-gold" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        ))}

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-8">
          {[
            { href: "/privacy", label: "Privacy policy" },
            { href: "/terms", label: "Terms of service" },
            { href: "/shipping", label: "Shipping policy" },
            { href: "/returns", label: "Returns & refunds" },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="link-cta text-muted">
              {l.label} →
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
