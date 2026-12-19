import Link from "next/link";
import { NAV_COPY, localizePath } from "@/lib/i18n.mjs";
import { getRequestLocale } from "@/lib/seo-server";

export async function ExploreTabs({ active }: { active: "admissions" | "compare" | "universities" | "rankings" }) {
  const locale = await getRequestLocale();
  const copy = NAV_COPY[locale] ?? NAV_COPY.ko;
  const items = [
    { key: "admissions", href: localizePath("/", locale), label: copy.admissions },
    { key: "compare", href: localizePath("/admissions/compare/", locale), label: copy.compare },
    { key: "universities", href: localizePath("/universities/", locale), label: copy.universities },
    { key: "rankings", href: localizePath("/admissions/ranking/", locale), label: copy.rankings },
  ] as const;
  return (
    <nav className="section-tabs" aria-label={copy.admissions}>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={active === item.key ? "active" : ""}
          aria-current={active === item.key ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
