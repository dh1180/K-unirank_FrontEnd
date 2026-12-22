"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { localizePath, type SiteLocale } from "@/lib/i18n.mjs";
import { parseSchoolIds } from "@/lib/school-selection";
import "./SchoolActions.css";

const copy = {
  ko: ["관심 대학", "비교", "대학 비교", "비교는 최대 3곳까지 가능해요.", "잠시 후 다시 시도해 주세요.", "초기화", "대학 더 고르기"],
  en: ["Favorite", "Compare", "Compare", "Choose up to 3 schools.", "Please try again.", "Clear", "Choose another"],
  ja: ["お気に入り", "比較", "大学比較", "3校まで選べます。", "もう一度お試しください。", "クリア", "大学を追加"],
  zh: ["收藏", "比较", "大学比较", "最多可选3所大学。", "请稍后再试。", "清空", "继续选择"],
};
const key = "ku.compare.schools.v1";
const empty: number[] = [];
const listeners = new Set<() => void>();
let selected = empty;
let saved = empty;
let loading: Promise<void> | undefined;
let epoch = 0;
const notify = () => listeners.forEach(fn => fn());

function change(ids: number[]) {
  selected = ids;
  try { sessionStorage.setItem(key, ids.join(",")); } catch { /* Memory-only selection. */ }
  notify();
}
function refresh() {
  const ticket = ++epoch;
  saved = empty;
  notify();
  loading = fetch("/api/member/favorites/universities/", { credentials: "same-origin", cache: "no-store" })
    .then(async r => r.ok ? r.json() : [])
    .then(items => {
      if (ticket !== epoch || !Array.isArray(items)) return;
      saved = items.map(item => item.id);
      notify();
    }).catch(() => {});
}

function subscribe(fn: () => void) {
  if (!listeners.size) {
    try { selected = parseSchoolIds(sessionStorage.getItem(key) ?? ""); } catch { /* Storage disabled. */ }
    refresh();
    window.addEventListener("member-change", refresh);
  }
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      window.removeEventListener("member-change", refresh);
      epoch++;
      saved = empty;
    }
  };
}
const selection = () => selected;
const favorites = () => saved;
const initial = () => empty;
export function useSchoolIds() {
  return useSyncExternalStore(subscribe, selection, initial);
}
export function comparePath(locale: SiteLocale, ids: number[]) {
  return localizePath("/universities/", locale) + "?view=compare" + (ids.length ? "&ids=" + ids.join(",") : "");
}

export function SchoolActions({ id, name, locale = "ko", onCompare }: {
  id: number; name: string; locale?: SiteLocale; onCompare?: (ids: number[]) => void;
}) {
  const router = useRouter();
  const labels = copy[locale];
  const liked = useSyncExternalStore(subscribe, favorites, initial).includes(id);
  const active = useSchoolIds().includes(id);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 2800);
      return () => clearTimeout(timer);
    }
  }, [message]);

  async function favorite() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await loading;
      const wasSaved = saved.includes(id);
      const ticket = epoch;
      const res = await fetch("/api/member/favorites/universities/" + id + "/", {
        credentials: "same-origin", method: wasSaved ? "DELETE" : "PUT",
      });
      if (res.status === 401) {
        router.push("/login/?next=" + encodeURIComponent(location.pathname + location.search));
        return;
      }
      if (!res.ok) throw new Error();
      if (ticket === epoch) {
        saved = wasSaved ? saved.filter(value => value !== id) : [...new Set([...saved, id])];
        notify();
        if (new URLSearchParams(location.search).get("view") === "favorites") router.refresh();
      }
    } catch { setMessage(labels[4]); }
    finally { setBusy(false); }
  }

  function compare() {
    if (!active && selected.length >= 3) { setMessage(labels[3]); return; }
    const next = active ? selected.filter(value => value !== id) : [...selected, id];
    setMessage("");
    change(next);
    onCompare?.(next);
  }

  return <div className="ku-school-actions">
    <button className="ku-heart" type="button" onClick={favorite} disabled={busy}
      aria-label={name + " " + labels[0]} title={labels[0]} aria-pressed={liked}>
      <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" fill={liked ? "currentColor" : "none"} aria-hidden="true">
        <path d="M12 21 3.3 12.3a5.9 5.9 0 0 1 8.4-8.2l.3.4.3-.4a5.9 5.9 0 0 1 8.4 8.2Z"/>
      </svg>
    </button>
    <button className="ku-add" type="button" onClick={compare} aria-pressed={active} aria-label={name + " " + labels[1]}>
      <svg viewBox="0 0 16 16" width="14" height="14" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
        <path d={active ? "m2 8 4 4 8-8" : "M8 2v12M2 8h12"}/>
      </svg>{labels[1]}
    </button>
    {message && <span className="ku-action-message" role="status">{message}</span>}
  </div>;
}

export function SelectionBar({ locale = "ko" }: { locale?: SiteLocale }) {
  const ids = useSchoolIds();
  if (!ids.length) return null;
  const labels = copy[locale];
  return createPortal(<div className="ku-compare-bar">
    <Link prefetch={false} href={ids.length > 1 ? comparePath(locale, ids) : localizePath("/universities/", locale)}>
      <span>{ids.length} / 3</span>{ids.length > 1 ? labels[2] : labels[6]} <span aria-hidden="true">→</span>
    </Link>
    <button onClick={() => change([])} type="button" aria-label={labels[5]} title={labels[5]}>×</button>
  </div>, document.body);
}

export function CompareSelection({ initialIds, locale }: { initialIds: number[]; locale: SiteLocale }) {
  const router = useRouter();
  const ids = initialIds.join(",");
  useEffect(() => { change(parseSchoolIds(ids)); }, [ids]);
  return <button className="ku-clear" type="button" onClick={() => {
    change([]);
    router.replace(comparePath(locale, []));
  }}>{copy[locale][5]}</button>;
}
