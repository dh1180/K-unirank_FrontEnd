"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

export function AsyncNavigationEnhancer() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    document.documentElement.dataset.navPending = pending ? "true" : "false";
    return () => {
      delete document.documentElement.dataset.navPending;
    };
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

      startTransition(() => {
        router.push(nextUrl, { scroll: !preservePosition && !hash });
      });

      if (!preservePosition && hash) {
        requestAnimationFrame(() => {
          document
            .getElementById(hash)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    };

    document.addEventListener("submit", onSubmit);
    return () => document.removeEventListener("submit", onSubmit);
  }, [router]);

  return pending ? <div className="async-nav-bar" aria-hidden="true" /> : null;
}
