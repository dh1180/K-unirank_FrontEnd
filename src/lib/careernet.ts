import "server-only";
import { get } from "node:https";
import { after } from "next/server";
import { careerIndex } from "./career-schools.mjs";

type School = { totalCount?: string | number; seq?: string | number };
type List = { dataSearch?: { content?: School[]; totalCount?: string | number } };
let snapshot = careerIndex([]);
let refreshAt = 0;
let pending: Promise<void> | null = null;

// The provider requires a query key. Do not use instrumented Next fetch,
// follow redirects, or log request URLs, response bodies or exceptions.
function page(key: string, number: number) {
  const url = new URL("https://www.career.go.kr/cnet/openapi/getOpenApi");
  url.search = new URLSearchParams({
    apiKey: key, svcType: "api", svcCode: "SCHOOL", contentType: "json",
    gubun: "univ_list", thisPage: String(number), perPage: "500",
  }).toString();
  return new Promise<List | null>(resolve => {
    const req = get(url, { signal: AbortSignal.timeout(5000) }, res => {
      if (res.statusCode !== 200) { res.resume(); resolve(null); return; }
      let text = "";
      res.setEncoding("utf8");
      res.on("data", chunk => {
        text += chunk;
        if (text.length > 2_000_000) { res.destroy(); resolve(null); }
      });
      res.on("error", () => resolve(null));
      res.on("end", () => {
        try { resolve(JSON.parse(text.replace(/^\uFEFF/, ""))); }
        catch { resolve(null); }
      });
    });
    req.on("error", () => resolve(null));
  });
}

async function refresh(key: string) {
  const rows: School[] = [];
  for (let i = 1; i <= 10; i++) {
    const result = (await page(key, i))?.dataSearch;
    const items = result?.content;
    if (!Array.isArray(items) || !items.length) break;
    const total = Number(items[0]?.totalCount ?? result?.totalCount);
    if (!Number.isInteger(total) || total > 5000 || total < rows.length + items.length) break;
    rows.push(...items);
    if (rows.length < total) continue;
    const next = careerIndex(rows);
    if (![...next.values()].some(Boolean)) break;
    snapshot = next;
    refreshAt = Date.now() + 86_400_000;
    console.info("[directory] CareerNet schools loaded", rows.length);
    return;
  }
  console.warn("[directory] CareerNet school data unavailable");
}

// Refresh once per server, off the critical path. Keep the last complete
// snapshot if a page is missing. The directory also works without a key.
export function careerSchools() {
  const key = process.env.CAREERNET_API_KEY;
  if (key && !pending && Date.now() >= refreshAt) {
    refreshAt = Date.now() + 900_000;
    pending = refresh(key).catch(() => {
      console.warn("[directory] CareerNet school data unavailable");
    }).finally(() => { pending = null; });
    after(pending);
  }
  return snapshot;
}
