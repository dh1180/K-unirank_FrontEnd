"use client";

import { usePathname } from "next/navigation";
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  isLocalizedSeoPath,
  localizePath,
  stripLocalePrefix,
} from "@/lib/i18n.mjs";

type Locale = "ko" | "en" | "ja" | "zh";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();

  function select(next: Locale) {
    if (next === locale) return;
    document.cookie = `kunirank_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    const basePath = stripLocalePrefix(pathname);
    if (isLocalizedSeoPath(basePath)) {
      const target = localizePath(basePath, next);
      const search = typeof window !== "undefined" ? window.location.search : "";
      window.location.assign(`${target}${search}`);
      return;
    }
    window.location.reload();
  }

  return (
    <div className="lang-switcher" role="group" aria-label="Language">
      {SUPPORTED_LOCALES.map((code) => {
        const meta = LOCALE_META[code as Locale];
        return (
          <button
            key={code}
            type="button"
            className={locale === code ? "active" : ""}
            aria-pressed={locale === code}
            title={meta.label}
            onClick={() => select(code as Locale)}
          >
            {meta.short}
          </button>
        );
      })}
    </div>
  );
}
