"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_COPY, localizePath, stripLocalePrefix } from "@/lib/i18n.mjs";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

function NavLinkPending() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span className="nav-pending-marker" data-link-pending="true" aria-hidden="true" />
  ) : null;
}

export function Navigation({ ai, member, locale = "ko" }: { ai: boolean; member: boolean; locale?: "ko" | "en" | "ja" | "zh" }) {
  const pathname = usePathname();
  const copy = NAV_COPY[locale] ?? NAV_COPY.ko;
  const [profile, setProfile] = useState<{ username: string; admin: boolean } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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

  const active = activeRoute(pathname);

  const links = [
    { baseHref: "/", href: localizePath("/", locale), label: copy.admissions, prefetchFull: true },
    { baseHref: "/admissions/compare/", href: localizePath("/admissions/compare/", locale), label: copy.compare, prefetchFull: true },
    { baseHref: "/universities/", href: localizePath("/universities/", locale), label: copy.universities, prefetchFull: true },
    { baseHref: "/admissions/ranking/", href: localizePath("/admissions/ranking/", locale), label: copy.rankings, prefetchFull: true },
    ...(ai ? [{ baseHref: "/ai/", href: "/ai/", label: copy.ai, prefetchFull: false }] : []),
    { baseHref: "/vs/", href: localizePath("/vs/", locale), label: copy.vs, prefetchFull: true },
  ];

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
            prefetch={link.prefetchFull && pathname !== link.href ? true : undefined}
            className={active(link.baseHref) ? "active" : ""}
            aria-current={active(link.baseHref) ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
            <NavLinkPending />
          </Link>
        ))}
        <div className="mobile-nav-lang">
          <LanguageSwitcher locale={locale} />
        </div>
      </nav>
      <div className="header-actions">
        {member && (
          <div className="header-account" aria-label="내 계정">
            <Link className={pathname.startsWith("/mypage") ? "active" : ""} href="/mypage/">
              {copy.mypage}
              <NavLinkPending />
            </Link>
            {profile?.admin ? (
              <Link href="/admin/">
                {copy.admin}
                <NavLinkPending />
              </Link>
            ) : (
              !profile && (
                <Link href="/login/">
                  {copy.login}
                  <NavLinkPending />
                </Link>
              )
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

function activeRoute(pathname: string) {
  const basePathname = stripLocalePrefix(pathname);
  const rankingPath = [
    "/ranking/",
    "/admissions/ranking/",
    "/universities/indicators/",
  ].some((prefix) => basePathname.startsWith(prefix));

  const universityProfilePath = [
    "/universities/",
    "/admissions/university/",
    "/admissions/unit/",
  ].some((prefix) => basePathname.startsWith(prefix));

  return function active(baseHref: string) {
    if (baseHref === "/") return basePathname === "/";
    if (baseHref === "/admissions/ranking/") return rankingPath;
    if (baseHref === "/universities/")
      return !rankingPath && universityProfilePath;
    return basePathname.startsWith(baseHref);
  };
}

const dockItems = [
  ["admissions", "/", "M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0"],
  ["compare", "/admissions/compare/", "M3 20h18M5 16v-5m7 5V4m7 12V8"],
  ["universities", "/universities/", "M2 9l10-6 10 6H2zm4 3v6m6-6v6m6-6v6M3 21h18"],
  ["rankings", "/admissions/ranking/", "M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v6m-4 1h8"],
  ["vs", "/vs/", "M4 7h16l-4-4m4 14H4l4 4"],
] as const;

export function MobileDock({ locale }: { locale: keyof typeof NAV_COPY }) {
  const path = usePathname();
  const active = activeRoute(path);
  if (path.startsWith("/admin")) return null;
  return (
    <nav className="campus-dock" aria-label={NAV_COPY[locale].footerTagline}>
      {dockItems.map(([key, href, d]) => {
        const target = localizePath(href, locale);
        return (
          <Link
            key={key}
            href={target}
            prefetch={path !== target ? true : undefined}
            aria-current={active(href) ? "page" : undefined}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={d} />
            </svg>
            {NAV_COPY[locale][key]}
            <NavLinkPending />
          </Link>
        );
      })}
    </nav>
  );
}
