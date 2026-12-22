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

export function LanguageSwitcher({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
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

  if (compact) {
    return (
      <label className="header-language">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <ellipse cx="12" cy="12" rx="4.5" ry="10" />
          <path d="M2 12h20" />
        </svg>
        <span aria-hidden="true">{LOCALE_META[locale].short}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m2 4 4 4 4-4" />
        </svg>
        <select aria-label="Language" value={locale} onChange={(event) => select(event.target.value as Locale)}>
          {SUPPORTED_LOCALES.map((code) => <option key={code} value={code}>{LOCALE_META[code as Locale].label}</option>)}
        </select>
      </label>
    );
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
