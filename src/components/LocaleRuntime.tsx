"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { translateText } from "@/lib/i18n-phrases.mjs";

type NonKoLocale = "en" | "ja" | "zh";

const SKIP_TEXT_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA"]);
const SKIP_ATTR_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG"]);
const ATTRS = ["placeholder", "title", "aria-label", "alt", "aria-description", "aria-valuetext"] as const;

type PendingTarget =
  | { kind: "text"; node: Node }
  | { kind: "attr"; el: Element; attr: (typeof ATTRS)[number] };

function loadClientCache(locale: NonKoLocale): Record<string, string> {
  try {
    const raw = sessionStorage.getItem(`kunirank_tr_v2_${locale}`);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveClientCache(locale: NonKoLocale, cache: Record<string, string>) {
  try {
    const keys = Object.keys(cache);
    if (keys.length > 2000) {
      const trimmed: Record<string, string> = {};
      for (const k of keys.slice(-1500)) trimmed[k] = cache[k];
      sessionStorage.setItem(`kunirank_tr_v2_${locale}`, JSON.stringify(trimmed));
      return;
    }
    sessionStorage.setItem(`kunirank_tr_v2_${locale}`, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

export function LocaleRuntime({ locale }: { locale: "ko" | NonKoLocale }) {
  const pathname = usePathname();

  useEffect(() => {
    if (locale === "ko") return;

    let cancelled = false;
    const clientCache = loadClientCache(locale);
    const pending = new Map<string, PendingTarget[]>();
    const attempted = new Set<string>();
    const abort = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let busy = false;

    // A filter change can reuse a text node for a different result. Only
    // replace the exact value we read, including when a request finishes late.
    const read = (target: PendingTarget) => target.kind === "text"
      ? target.node.nodeValue : target.el.getAttribute(target.attr);
    const element = (target: PendingTarget) => target.kind === "text"
      ? target.node.parentElement : target.el;
    const ignored = (el: Element) => !!el.closest(
      "[data-no-translate='true'], [translate='no'], .lang-switcher, [contenteditable='true'], script, style, noscript, pre, code, svg, iframe"
    );
    const apply = (target: PendingTarget, source: string, translated: string) => {
      const el = element(target);
      const raw = read(target);
      if (!el?.isConnected || !raw || raw.trim() !== source || ignored(el)) return;
      const next = raw.replace(source, () => translated);
      if (raw === next) return;
      if (target.kind === "text") target.node.nodeValue = next;
      else target.el.setAttribute(target.attr, next);
    };

    const flush = async () => {
      if (busy || cancelled || pending.size === 0) return;
      busy = true;
      const texts = Array.from(pending.keys()).slice(0, 40);
      try {
        const res = await fetch("/api/i18n/translate/", {
          method: "POST", signal: abort.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale, texts }),
        });
        if (!res.ok || cancelled) return;
        const data = await res.json() as { translations?: Record<string, string> };
        if (cancelled) return;
        for (const source of texts) {
          const result = data.translations?.[source];
          if (!result || /[가-힣]/.test(result)) continue;
          clientCache[source] = result;
          for (const target of pending.get(source) ?? []) apply(target, source, result);
        }
        saveClientCache(locale, clientCache);
      } catch {
        // Keep original public content readable if the translation service fails.
      } finally {
        for (const source of texts) {
          pending.delete(source);
          attempted.add(source);
        }
        busy = false;
        if (!cancelled && pending.size) timer = setTimeout(() => { timer = undefined; void flush(); }, 40);
      }
    };

    function translate(target: PendingTarget) {
      const el = element(target);
      const source = read(target)?.trim();
      if (!source || !/[가-힣]/.test(source) || !el || ignored(el)) return;
      const local = translateText(source, locale);
      if (!/[가-힣]/.test(local)) {
        apply(target, source, local);
        return;
      }

      // Only send complete public phrases to the existing fallback route.
      // Avoid exposing private account data, typed questions or admin records.
      if (source.length > 240 || !el.closest(".page-frame") ||
          /^\/(?:en\/|ja\/|zh\/)?(?:admin|mypage|register|login|ai)(?:\/|$)/.test(pathname) ||
          el.closest("[data-local-only], .logo-fallback")) return;
      const hit = clientCache[source];
      if (hit) {
        apply(target, source, hit);
        return;
      }
      if (attempted.has(source)) return;
      const targets = pending.get(source) ?? [];
      targets.push(target);
      pending.set(source, targets);
      if (!busy && !timer) timer = setTimeout(() => { timer = undefined; void flush(); }, 60);
    }

    function translateAttrs(el: Element) {
      if (SKIP_ATTR_TAGS.has(el.tagName)) return;
      for (const attr of ATTRS) if (el.hasAttribute(attr)) translate({ kind: "attr", el, attr });
    }

    function translateNode(node: Node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.parentElement && !SKIP_TEXT_TAGS.has(node.parentElement.tagName)) translate({ kind: "text", node });
        return;
      }
      if (!(node instanceof Element) || SKIP_ATTR_TAGS.has(node.tagName) || ignored(node)) return;
      translateAttrs(node);
      for (const child of node.querySelectorAll(ATTRS.map(a => `[${a}]`).join(","))) translateAttrs(child);
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) translateNode(text);
    }

    function translateTitle() {
      if (!/[가-힣]/.test(document.title)) return;
      const next = document.title.split(/(\s+\|\s+)/).map(part => translateText(part, locale)).join("");
      if (!/[가-힣]/.test(next)) document.title = next;
    }

    // LanguageSwitcher uses a full navigation. On client route changes leave
    // translated shared UI intact instead of restoring stale React text.
    translateTitle();
    translateNode(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof Element) translateAttrs(record.target);
        else if (record.type === "characterData") translateNode(record.target);
        else for (const node of record.addedNodes) translateNode(node);
      }
    });
    observer.observe(document.body, {
      subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS],
    });
    const titleObserver = new MutationObserver(translateTitle);
    titleObserver.observe(document.head, { childList: true, characterData: true, subtree: true });

    return () => {
      cancelled = true;
      abort.abort();
      if (timer) clearTimeout(timer);
      observer.disconnect();
      titleObserver.disconnect();
    };
  }, [locale, pathname]);

  return null;
}
