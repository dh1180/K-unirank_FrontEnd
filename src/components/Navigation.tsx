"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_COPY, localizePath, stripLocalePrefix } from "@/lib/i18n.mjs";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PORTFOLIO_CHANGE_EVENT, readPortfolio } from "@/lib/portfolio-store";

export function Navigation({ ai: _ai, member, locale = "ko" }: { ai: boolean; member: boolean; locale?: "ko" | "en" | "ja" | "zh" }) {
  const pathname = usePathname();
  const copy = NAV_COPY[locale] ?? NAV_COPY.ko;
  const [profile, setProfile] = useState<{ username: string; admin: boolean } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [portfolioCount, setPortfolioCount] = useState(0);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const sync = () => setPortfolioCount(readPortfolio().items.length);
    sync();
    window.addEventListener(PORTFOLIO_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PORTFOLIO_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest(".site-header")) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!member) return;
    let alive = true;
    const update = () => {
      void fetch("/api/member/me/", { credentials: "same-origin", cache: "no-store" })
        .then(async (r) => (r.ok ? await r.json() : null))
        .then((data) => {
          if (alive) setProfile(data);
        })
        .catch(() => {
          if (alive) setProfile(null);
        });
    };
    update();
    window.addEventListener("member-change", update);
    return () => {
      alive = false;
      window.removeEventListener("member-change", update);
    };
  }, [member, pathname]);

  const basePathname = stripLocalePrefix(pathname);
  const rankingPath = [
    "/rankings/",
    "/ranking/",
    "/admissions/ranking/",
    "/universities/indicators/",
  ].some((prefix) => basePathname.startsWith(prefix));

  const universityProfilePath = [
    "/universities/",
    "/admissions/university/",
    "/admissions/unit/",
  ].some((prefix) => basePathname.startsWith(prefix));

  function active(baseHref: string) {
    if (baseHref === "/") return basePathname === "/";
    if (baseHref === "/rankings/") return rankingPath;
    if (baseHref === "/universities/")
      return !rankingPath && universityProfilePath;
    return basePathname.startsWith(baseHref);
  }

  const links = [
    { baseHref: "/", href: localizePath("/", locale), label: copy.admissions },
    { baseHref: "/admissions/compare/", href: localizePath("/admissions/compare/", locale), label: copy.compare },
    { baseHref: "/universities/", href: localizePath("/universities/", locale), label: copy.universities },
    { baseHref: "/rankings/", href: localizePath("/rankings/", locale), label: copy.rankings },
    { baseHref: "/vs/", href: localizePath("/vs/", locale), label: copy.vs },
  ];

  const portfolioHref = localizePath("/portfolio/", locale);
  const portfolioActive = basePathname.startsWith("/portfolio");

  return (
    <>
      {menuOpen && (
        <div
          className="mobile-nav-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <nav
        id="primary-navigation"
        aria-label="주요 메뉴"
        className={menuOpen ? "is-open" : ""}
      >
        {links.map((link) => (
          <Link
            key={link.baseHref}
            href={link.href}
            className={active(link.baseHref) ? "active" : ""}
            aria-current={active(link.baseHref) ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        <div className="mobile-nav-lang">
          <LanguageSwitcher locale={locale} />
        </div>
      </nav>
      <div className="header-actions">
        <Link
          href={portfolioHref}
          className={`header-portfolio-pill ${portfolioActive ? "active" : ""}`}
          aria-label={copy.portfolio}
        >
          <span>{copy.portfolio}</span>
          <b className={`portfolio-count-badge ${portfolioCount > 0 ? "filled" : ""}`}>
            {portfolioCount}
          </b>
        </Link>
        {member && (
          <div className="header-account" aria-label="내 계정">
            <Link className={pathname.startsWith("/mypage") ? "active" : ""} href="/mypage/">
              {copy.mypage}
            </Link>
            {profile?.admin ? (
              <Link href="/admin/">{copy.admin}</Link>
            ) : (
              !profile && <Link href="/login/">{copy.login}</Link>
            )}
          </div>
        )}
        <button
          type="button"
          className={`mobile-nav-toggle ${menuOpen ? "is-open" : ""}`}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? copy.menuClose : copy.menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>
    </>
  );
}
