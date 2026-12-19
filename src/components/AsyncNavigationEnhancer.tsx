"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";

export function AsyncNavigationEnhancer() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const resultTarget = useRef<string | null>(null);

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

    document.addEventListener("submit", onSubmit);
    return () => document.removeEventListener("submit", onSubmit);
  }, [router]);

  return pending ? <div className="async-nav-bar" aria-hidden="true" /> : null;
}
