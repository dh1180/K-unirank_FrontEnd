"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALE_META, SUPPORTED_LOCALES } from "@/lib/i18n.mjs";

type Locale = "ko" | "en" | "ja" | "zh";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();

  function select(next: Locale) {
    document.cookie = `kunirank_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    const isRootOrLangHome =
      pathname === "/" || /^\/(en|ja|zh)\/?$/.test(pathname);
    if (isRootOrLangHome) {
      router.push(next === "ko" ? "/" : `/${next}/`);
      router.refresh();
      return;
    }
    router.refresh();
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
