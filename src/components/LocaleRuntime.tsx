"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { translateText } from "@/lib/i18n-phrases.mjs";

type NonKoLocale = "en" | "ja" | "zh";

const SKIP_TEXT_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA"]);
const SKIP_ATTR_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG"]);
const ATTRS = ["placeholder", "title", "aria-label"] as const;

type PendingTarget =
  | { kind: "text"; node: Node }
  | { kind: "attr"; el: Element; attr: (typeof ATTRS)[number] };

function loadClientCache(locale: NonKoLocale): Record<string, string> {
  try {
    const raw = sessionStorage.getItem(`kunirank_tr_${locale}`);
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
      sessionStorage.setItem(`kunirank_tr_${locale}`, JSON.stringify(trimmed));
      return;
    }
    sessionStorage.setItem(`kunirank_tr_${locale}`, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

export function LocaleRuntime({ locale }: { locale: "ko" | NonKoLocale }) {
  const pathname = usePathname();

  useEffect(() => {
    if (locale === "ko") return;

    let cancelled = false;
    const originals = new Map<Node, string>();
    const originalTitle = document.title;
    const clientCache = loadClientCache(locale);
    const pendingTargets = new Map<string, PendingTarget[]>();
    const inFlight = new Set<string>();
    const attempted = new Set<string>();
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const applyTranslation = (target: PendingTarget, translated: string) => {
      if (target.kind === "text") {
        if (!target.node.isConnected) return;
        const current = target.node.nodeValue ?? "";
        const leading = current.match(/^\s*/)?.[0] ?? "";
        const trailing = current.match(/\s*$/)?.[0] ?? "";
        const next = `${leading}${translated}${trailing}`;
        if (target.node.nodeValue !== next) target.node.nodeValue = next;
      } else {
        if (!target.el.isConnected) return;
        if (target.el.getAttribute(target.attr) !== translated) {
          target.el.setAttribute(target.attr, translated);
        }
      }
    };

    const flushRemoteBatch = async () => {
      if (cancelled || pendingTargets.size === 0) return;
      const batchTexts: string[] = [];
      for (const text of pendingTargets.keys()) {
        if (!inFlight.has(text)) {
          batchTexts.push(text);
          inFlight.add(text);
          if (batchTexts.length >= 40) break;
        }
      }
      if (batchTexts.length === 0) return;

      try {
        const res = await fetch("/api/i18n/translate/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale, texts: batchTexts }),
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { translations?: Record<string, string> };
        const map = data.translations ?? {};
        let updatedCache = false;
        for (const orig of batchTexts) {
          const translated = map[orig];
          if (translated && translated !== orig) {
            clientCache[orig] = translated;
            updatedCache = true;
            const targets = pendingTargets.get(orig);
            if (targets) {
              for (const t of targets) applyTranslation(t, translated);
            }
          }
          pendingTargets.delete(orig);
          inFlight.delete(orig);
          attempted.add(orig);
        }
        if (updatedCache) saveClientCache(locale, clientCache);
        if (pendingTargets.size > 0 && !cancelled) {
          flushTimer = setTimeout(() => void flushRemoteBatch(), 40);
        }
      } catch {
        for (const orig of batchTexts) inFlight.delete(orig);
      }
    };

    const scheduleRemote = (text: string, target: PendingTarget) => {
      const trimmed = text.trim();
      if (!trimmed || trimmed.length > 240 || attempted.has(trimmed)) return;
      const cached = clientCache[trimmed];
      if (cached) {
        applyTranslation(target, cached);
        return;
      }
      let list = pendingTargets.get(trimmed);
      if (!list) {
        list = [];
        pendingTargets.set(trimmed, list);
      }
      list.push(target);
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = setTimeout(() => void flushRemoteBatch(), 60);
    };

    const isSkippedSubtree = (el: Element | null): boolean => {
      if (!el) return false;
      return Boolean(el.closest("[data-no-translate='true'], .lang-switcher"));
    };

    const translateElementAttrs = (el: Element) => {
      if (SKIP_ATTR_TAGS.has(el.tagName) || isSkippedSubtree(el)) return;
      for (const attr of ATTRS) {
        const val = el.getAttribute(attr);
        if (val && /[가-힣]/.test(val)) {
          const next = translateText(val, locale);
          if (next !== val) el.setAttribute(attr, next);
          const after = el.getAttribute(attr) ?? "";
          if (/[가-힣]/.test(after)) {
            scheduleRemote(after, { kind: "attr", el, attr });
          }
        }
      }
    };

    const translateTextNode = (node: Node) => {
      const parentEl = node.parentElement;
      if (!parentEl || SKIP_TEXT_TAGS.has(parentEl.tagName) || isSkippedSubtree(parentEl)) return;
      const raw = node.nodeValue;
      if (!raw || !/[가-힣]/.test(raw)) return;

      if (!originals.has(node)) originals.set(node, raw);

      // Tier 1: instant local dictionary + 363 universities + patterns
      const local = translateText(raw, locale);
      if (local !== raw) {
        node.nodeValue = local;
      }

      // Tier 2: if ANY Korean remains (DB majors, tracks, addresses, etc.), batch-translate via /api/i18n/translate
      const after = node.nodeValue ?? "";
      if (/[가-힣]/.test(after)) {
        scheduleRemote(after, { kind: "text", node });
      }
    };

    const translateSubtree = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        translateTextNode(root);
        return;
      }

      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const rootEl = root as Element;
      if (SKIP_ATTR_TAGS.has(rootEl.tagName) || isSkippedSubtree(rootEl)) return;

      translateElementAttrs(rootEl);

      const attrTargets = rootEl.querySelectorAll("[placeholder], [title], [aria-label]");
      for (const el of attrTargets) {
        translateElementAttrs(el);
      }

      if (SKIP_TEXT_TAGS.has(rootEl.tagName)) return;

      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        translateTextNode(node);
        node = walker.nextNode();
      }
    };

    const translateDocumentTitle = () => {
      if (document.title && /[가-힣]/.test(document.title)) {
        const next = translateText(document.title, locale);
        if (next !== document.title) document.title = next;
      }
    };

    translateDocumentTitle();

    // Translate .page-frame (covers BOTH <main> AND <SideRailAds />) plus floating scroll button
    const root = document.querySelector(".page-frame") ?? document.querySelector("main") ?? document.body;
    translateSubtree(root);
    const scrollBtn = document.querySelector(".scroll-top-btn");
    if (scrollBtn) translateElementAttrs(scrollBtn);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "characterData" && m.target) {
          translateSubtree(m.target);
        } else {
          for (const added of m.addedNodes) {
            if (added.nodeType === Node.ELEMENT_NODE || added.nodeType === Node.TEXT_NODE) {
              translateSubtree(added);
            }
          }
        }
      }
      translateDocumentTitle();
    });

    observer.observe(root, { childList: true, subtree: true, characterData: true });

    const titleEl = document.querySelector("title");
    const titleObserver = titleEl
      ? new MutationObserver(() => translateDocumentTitle())
      : null;
    if (titleEl && titleObserver) {
      titleObserver.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }

    return () => {
      cancelled = true;
      if (flushTimer) clearTimeout(flushTimer);
      observer.disconnect();
      titleObserver?.disconnect();
      for (const [node, orig] of originals.entries()) {
        if (node.isConnected) node.nodeValue = orig;
      }
      document.title = originalTitle;
    };
  }, [locale, pathname]);

  return null;
}
