"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { translateText } from "@/lib/i18n-phrases.mjs";

type NonKoLocale = "en" | "ja" | "zh";

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA"]);
const ATTRS = ["placeholder", "title", "aria-label"] as const;

export function LocaleRuntime({ locale }: { locale: "ko" | NonKoLocale }) {
  const pathname = usePathname();

  useEffect(() => {
    if (locale === "ko") return;

    const originals = new Map<Node, string>();
    const originalTitle = document.title;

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
      if (raw && /[가-힣]/.test(raw)) {
        if (!originals.has(node)) originals.set(node, raw);
        const next = translateText(raw, locale);
        if (next !== raw) node.nodeValue = next;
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
      observer.disconnect();
      for (const [node, orig] of originals.entries()) {
        if (node.isConnected) node.nodeValue = orig;
      }
      document.title = originalTitle;
    };
  }, [locale, pathname]);

  return null;
}
