import { NextRequest, NextResponse } from "next/server";
import dbFullRaw from "@/lib/i18n-db-full.json";

const DB_FULL = dbFullRaw as Record<string, Partial<Record<"en" | "ja" | "zh", string>>>;

const ALLOWED_LOCALES: Record<string, string> = {
  en: "en",
  ja: "ja",
  zh: "zh-CN",
};

const MAX_BATCH = 40;
const MAX_TEXT_LEN = 240;
const MAX_CACHE_SIZE = 20000;

// Shared in-memory LRU cache across requests on the server
const cache = new Map<string, string>();

function cacheGet(key: string): string | undefined {
  const val = cache.get(key);
  if (val !== undefined) {
    cache.delete(key);
    cache.set(key, val);
  }
  return val;
}

function cacheSet(key: string, val: string) {
  if (cache.size >= MAX_CACHE_SIZE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, val);
}

async function translateSingle(text: string, targetLang: string): Promise<string> {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) return text;
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;
    const translated = data[0]
      .map((part: unknown) => (Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""))
      .join("")
      .trim();
    return translated || text;
  } catch {
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: NextRequest) {
  let body: { locale?: unknown; texts?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const locale = typeof body.locale === "string" ? body.locale : "";
  const targetLang = ALLOWED_LOCALES[locale];
  if (!targetLang) {
    return NextResponse.json({ error: "unsupported_locale" }, { status: 400 });
  }

  if (!Array.isArray(body.texts)) {
    return NextResponse.json({ error: "invalid_texts" }, { status: 400 });
  }

  const uniqueTexts: string[] = [];
  const seen = new Set<string>();
  for (const item of body.texts) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > MAX_TEXT_LEN || !/[가-힣]/.test(trimmed)) continue;
    if (seen.has(trimmed)) continue;
    seen.add(trimmed);
    uniqueTexts.push(trimmed);
    if (uniqueTexts.length >= MAX_BATCH) break;
  }

  const translations: Record<string, string> = {};
  const toFetch: string[] = [];

  for (const text of uniqueTexts) {
    const staticHit = DB_FULL[text]?.[locale as "en" | "ja" | "zh"];
    if (staticHit) {
      translations[text] = staticHit;
      continue;
    }
    const cached = cacheGet(`${locale}:${text}`);
    if (cached !== undefined) {
      translations[text] = cached;
    } else {
      toFetch.push(text);
    }
  }

  // Fetch uncached strings with bounded concurrency (6 at a time)
  const CONCURRENCY = 6;
  for (let i = 0; i < toFetch.length; i += CONCURRENCY) {
    const slice = toFetch.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      slice.map(async (text) => {
        const translated = await translateSingle(text, targetLang);
        if (translated && translated !== text) {
          cacheSet(`${locale}:${text}`, translated);
        }
        return [text, translated] as const;
      }),
    );
    for (const [orig, tr] of results) {
      translations[orig] = tr;
    }
  }

  return NextResponse.json(
    { translations },
    {
      headers: {
        "Cache-Control": "private, max-age=3600",
      },
    },
  );
}
