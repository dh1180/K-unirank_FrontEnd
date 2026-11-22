"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { translateText } from "@/lib/i18n-phrases.mjs";

type NonKoLocale = "en" | "ja" | "zh";

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA"]);
const ATTRS = ["placeholder", "title", "aria-label"] as const;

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
    const pendingNodes = new Map<string, Set<Node>>();
    const inFlight = new Set<string>();
    const attempted = new Set<string>();
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const applyTranslationToNode = (node: Node, translated: string) => {
      if (!node.isConnected) return;
      const current = node.nodeValue ?? "";
      const leading = current.match(/^\s*/)?.[0] ?? "";
      const trailing = current.match(/\s*$/)?.[0] ?? "";
      const next = `${leading}${translated}${trailing}`;
      if (node.nodeValue !== next) node.nodeValue = next;
    };

    const flushRemoteBatch = async () => {
      if (cancelled || pendingNodes.size === 0) return;
      const batchTexts: string[] = [];
      for (const text of pendingNodes.keys()) {
        if (!inFlight.has(text)) {
          batchTexts.push(text);
          inFlight.add(text);
          if (batchTexts.length >= 40) break;
        }
      }
      if (batchTexts.length === 0) return;

      try {
        const res = await fetch("/api/i18n/translate", {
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
            const nodes = pendingNodes.get(orig);
            if (nodes) {
              for (const n of nodes) applyTranslationToNode(n, translated);
            }
          }
          pendingNodes.delete(orig);
          inFlight.delete(orig);
          attempted.add(orig);
        }
        if (updatedCache) saveClientCache(locale, clientCache);
        if (pendingNodes.size > 0 && !cancelled) {
          flushTimer = setTimeout(() => void flushRemoteBatch(), 40);
        }
      } catch {
        for (const orig of batchTexts) inFlight.delete(orig);
      }
    };

    const scheduleRemote = (text: string, node: Node) => {
      const trimmed = text.trim();
      if (!trimmed || trimmed.length > 240 || attempted.has(trimmed)) return;
      const cached = clientCache[trimmed];
      if (cached) {
        applyTranslationToNode(node, cached);
        return;
      }
      let set = pendingNodes.get(trimmed);
      if (!set) {
        set = new Set();
        pendingNodes.set(trimmed, set);
      }
      set.add(node);
      if (flushTimer) clearTimeout(flushTimer);
      flushTimer = setTimeout(() => void flushRemoteBatch(), 60);
    };

    const translateElementAttrs = (el: Element) => {
      if (SKIP_TAGS.has(el.tagName)) return;
      for (const attr of ATTRS) {
        const val = el.getAttribute(attr);
        if (val && /[가-힣]/.test(val)) {
          const next = translateText(val, locale);
          if (next !== val) el.setAttribute(attr, next);
        }
      }
    };

    const translateTextNode = (node: Node) => {
      const parentTag = node.parentElement?.tagName;
      if (parentTag && SKIP_TAGS.has(parentTag)) return;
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
        scheduleRemote(after, node);
      }
    };

    const translateSubtree = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        translateTextNode(root);
        return;
      }

      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const rootEl = root as Element;
      if (SKIP_TAGS.has(rootEl.tagName)) return;

      translateElementAttrs(rootEl);

      const attrTargets = rootEl.querySelectorAll("[placeholder], [title], [aria-label]");
      for (const el of attrTargets) {
        translateElementAttrs(el);
      }

      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        translateTextNode(node);
        node = walker.nextNode();
      }
    };

    if (document.title && /[가-힣]/.test(document.title)) {
      document.title = translateText(document.title, locale);
    }

    const main = document.querySelector("main") ?? document.body;
    translateSubtree(main);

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
    });

    observer.observe(main, { childList: true, subtree: true, characterData: true });
    return () => {
      cancelled = true;
      if (flushTimer) clearTimeout(flushTimer);
      observer.disconnect();
      for (const [node, orig] of originals.entries()) {
        if (node.isConnected) node.nodeValue = orig;
      }
      document.title = originalTitle;
    };
  }, [locale, pathname]);

  return null;
}
