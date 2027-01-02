"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

export function AsyncNavigationEnhancer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [pending, startTransition] = useTransition();
  const [linkPending, setLinkPending] = useState(false);

  const resultTarget = useRef<string | null>(null);
  const linkTimer = useRef<number | null>(null);

  useEffect(() => {
    setLinkPending(false);
    if (linkTimer.current !== null) {
      window.clearTimeout(linkTimer.current);
      linkTimer.current = null;
    }
  }, [pathname, searchKey]);

  useEffect(() => {
    document.documentElement.dataset.navPending = pending ? "true" : "false";
    return () => {
      delete document.documentElement.dataset.navPending;
    };
  }, [pending]);

  // The first grade search mounts its result block only after navigation.
  // Keep the search box in view when the results are already readable.
  useEffect(() => {
    if (pending || !resultTarget.current) return;
    const id = resultTarget.current;
    resultTarget.current = null;
    if (window.location.hash !== "#" + id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top;
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (top < inset || top > window.innerHeight - 240) {
      target.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [pending]);

  useEffect(() => {
    const onSubmit = (event: SubmitEvent) => {
      if (event.defaultPrevented) return;
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const method = (form.getAttribute("method") || "get").toLowerCase();
      if (method !== "get") return;
      if (form.target && form.target !== "_self") return;
      if (form.dataset.async === "false") return;

      const rawAction = form.getAttribute("action") || window.location.pathname;
      if (/^https?:\/\//i.test(rawAction) && !rawAction.startsWith(window.location.origin)) {
        return;
      }

      event.preventDefault();
      const [basePath, hash = ""] = rawAction.split("#");
      const targetPath = basePath || window.location.pathname;
      const params = new URLSearchParams();
      const data = new FormData(form);
      for (const [key, value] of data.entries()) {
        if (typeof value !== "string") continue;
        const trimmed = value.trim();
        if (trimmed !== "") params.append(key, trimmed);
      }
      const query = params.toString();
      const preservePosition = form.dataset.asyncScroll === "false";
      const nextHash = preservePosition ? "" : hash ? `#${hash}` : "";
      const nextUrl = `${targetPath}${query ? `?${query}` : ""}${nextHash}`;

      resultTarget.current = nextHash ? hash : null;
      startTransition(() => {
        router.push(nextUrl, { scroll: !preservePosition && !hash });
      });
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      if (anchor.closest(".site-header, .campus-dock")) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(rawHref)) {
        return;
      }
      let next: URL;
      try {
        next = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (next.origin !== window.location.origin) return;
      if (next.pathname === window.location.pathname && next.search === window.location.search) {
        return;
      }
      setLinkPending(true);
      if (linkTimer.current !== null) window.clearTimeout(linkTimer.current);
      linkTimer.current = window.setTimeout(() => {
        setLinkPending(false);
        linkTimer.current = null;
      }, 5000);
    };

    document.addEventListener("submit", onSubmit);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("submit", onSubmit);
      document.removeEventListener("click", onClick, true);
      if (linkTimer.current !== null) {
        window.clearTimeout(linkTimer.current);
        linkTimer.current = null;
      }
    };
  }, [router]);

  if (!pending && !linkPending) return null;
  return (
    <div
      className={pending ? "async-nav-bar" : "async-nav-bar async-nav-bar-delayed"}
      aria-hidden="true"
    />
  );
}
