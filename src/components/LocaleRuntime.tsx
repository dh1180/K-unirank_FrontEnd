"use client";

import { useEffect } from "react";
import { UI_PHRASES } from "@/lib/i18n.mjs";

type NonKoLocale = "en" | "ja" | "zh";

export function LocaleRuntime({ locale }: { locale: "ko" | NonKoLocale }) {
  useEffect(() => {
    if (locale === "ko") return;
    const dict = UI_PHRASES[locale] as Record<string, string> | undefined;
    if (!dict) return;

    const translateNode = (root: Node) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const raw = node.nodeValue;
        if (raw) {
          const trimmed = raw.trim();
          if (trimmed && Object.prototype.hasOwnProperty.call(dict, trimmed)) {
            const leading = raw.match(/^\s*/)?.[0] ?? "";
            const trailing = raw.match(/\s*$/)?.[0] ?? "";
            const nextVal = `${leading}${dict[trimmed]}${trailing}`;
            if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
          }
        }
        node = walker.nextNode();
      }
    };

    const main = document.querySelector("main");
    if (!main) return;
    translateNode(main);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const added of m.addedNodes) {
          if (added.nodeType === Node.ELEMENT_NODE || added.nodeType === Node.TEXT_NODE) {
            translateNode(added);
          }
        }
      }
    });
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [locale]);

  return null;
}
