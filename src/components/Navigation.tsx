"use client";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_COPY, localizePath, stripLocalePrefix } from "@/lib/i18n.mjs";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import "@/app/styles/nav-feedback.css";

const coreItems = [
  ["admissions", "/"],
  ["compare", "/admissions/compare/"],
  ["universities", "/universities/"],
  ["rankings", "/admissions/ranking/"],
] as const;

function LinkFeedback() {
  const { pending } = useLinkStatus();
  return pending ? <span className="ku-link-pending" hidden /> : null;
}

function NavLink({ href, children, ...props }: {
  href: string;
  children: string;
  className?: string;
  "aria-current"?: "page";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [intent, setIntent] = useState(false);
  const hover = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const basePath = stripLocalePrefix(href);
  const canWarm = href !== pathname && coreItems.some(([, path]) => path === basePath);

  useEffect(() => {
    setIntent(false);
    return () => clearTimeout(hover.current);
  }, [pathname, href]);

  function warm() {
    clearTimeout(hover.current);
    if (!canWarm) return;
    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (connection?.saveData || connection?.effectiveType?.includes("2g")) return;
    setIntent(true);
  }

  return (
    <Link
      {...props}
      href={href}
      prefetch={canWarm && intent}
      onMouseEnter={() => { if (canWarm) hover.current = setTimeout(warm, 80); }}
      onMouseLeave={() => clearTimeout(hover.current)}
      onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) warm(); }}
      onTouchStart={warm}
    >
      {children}
      <LinkFeedback />
    </Link>
  );
}

export function Navigation({ ai, member, locale = "ko" }: { ai: boolean; member: boolean; locale?: "ko" | "en" | "ja" | "zh" }) {
  const pathname = usePathname();
  const copy = NAV_COPY[locale] ?? NAV_COPY.ko;
  const [profile, setProfile] = useState<{ username: string; admin: boolean } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  function dismissMenu() {
    setMenuOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    menu.current?.querySelector("a")?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissMenu();
    };
    const closeOutside = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && !menu.current?.contains(target) &&
          !toggle.current?.contains(target) && !target.closest(".mobile-nav-backdrop")) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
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
    ...coreItems.map(([key, baseHref]) => ({ baseHref, href: localizePath(baseHref, locale), label: copy[key] })),
    ...(ai ? [{ baseHref: "/ai/", href: "/ai/", label: copy.ai }] : []),
    { baseHref: "/vs/", href: localizePath("/vs/", locale), label: copy.vs },
  ];

  return (
    <>
      {menuOpen && (
        <div
          className="mobile-nav-backdrop"
          aria-hidden="true"
          onClick={dismissMenu}
        />
      )}
      <nav
        ref={menu}
        id="primary-navigation"
        aria-label="주요 메뉴"
        className={menuOpen ? "is-open" : ""}
      >
        {links.map((link) => (
          <NavLink
            key={link.baseHref}
            href={link.href}
            className={active(link.baseHref) ? "active" : ""}
            aria-current={active(link.baseHref) ? "page" : undefined}
            onNavigate={() => setMenuOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}
        {member && (
          <NavLink href="/mypage/" className={active("/mypage/") ? "mobile-nav-account active" : "mobile-nav-account"}
            aria-current={active("/mypage/") ? "page" : undefined} onNavigate={() => setMenuOpen(false)}>
            {copy.mypage}
          </NavLink>
        )}
      </nav>
      <div className="header-actions">
        <LanguageSwitcher locale={locale} compact />
        {member && (
          <div className="header-account" aria-label="내 계정">
            <NavLink className={pathname.startsWith("/mypage") ? "active" : ""} href="/mypage/">
              {copy.mypage}
            </NavLink>
            {profile?.admin ? (
              <NavLink href="/admin/">{copy.admin}</NavLink>
            ) : (
              !profile && <NavLink href="/login/">{copy.login}</NavLink>
            )}
          </div>
        )}
        <button
          ref={toggle}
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

export function MobileDock({ locale }: { locale: keyof typeof NAV_COPY }) {
  const path = usePathname();
  const active = activeRoute(path);
  if (path.startsWith("/admin")) return null;
  return (
    <nav className="campus-dock" aria-label={{ ko: "빠른 메뉴", en: "Quick links", ja: "クイックリンク", zh: "快捷导航" }[locale]}>
      {coreItems.map(([key, href]) => (
        <NavLink key={key} href={localizePath(href, locale)}
          aria-current={active(href) ? "page" : undefined}>
          {NAV_COPY[locale][key]}
        </NavLink>
      ))}
    </nav>
  );
}
