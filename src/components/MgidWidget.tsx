"use client";

import { useEffect } from "react";

export type MgidVariant = "inArticle" | "sidebar";

const MGID_SITE_SCRIPT = "https://jsc.mgid.com/site/1123738.js";

const MGID_WIDGET_IDS: Record<MgidVariant, string> = {
  inArticle: "2134985",
  sidebar: "2134987",
};

declare global {
  interface Window {
    _mgq?: Array<unknown>;
  }
}

function ensureMgidLoader() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`script[src="${MGID_SITE_SCRIPT}"]`)) return;
  const script = document.createElement("script");
  script.src = MGID_SITE_SCRIPT;
  script.async = true;
  document.head.appendChild(script);
}

export function MgidWidget({ variant }: { variant: MgidVariant }) {
  const widgetId = MGID_WIDGET_IDS[variant];

  useEffect(() => {
    ensureMgidLoader();
    window._mgq = window._mgq || [];
    window._mgq.push(["_mgc.load"]);
  }, [widgetId]);

  return <div data-type="_mgwidget" data-widget-id={widgetId} />;
}
