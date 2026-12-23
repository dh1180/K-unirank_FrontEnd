import seed from "@/data/assemblies.json";
import { validEdition, type Edition, type Feed } from "./assemblies";

// Only the data branch is polled. A newsroom update never redeploys the site.
const url = "https://raw.githubusercontent.com/dh1180/K-unirank_FrontEnd/campus-updates/src/data/assemblies.json?schema=2";
let last = seed as Edition;
let checked = 0;
let offline = true;
let pending: Promise<void> | undefined;

async function sync() {
  try {
    const response = await fetch(url, {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Source unavailable");
    const body = await response.text();
    if (body.length > 400000) throw new Error("Oversized feed");
    const data: unknown = JSON.parse(body);
    if (!validEdition(data, Date.now()) || data.updatedAt < last.updatedAt) throw new Error("Invalid edition");
    last = data;
    offline = false;
  } catch {
    offline = true;
  } finally {
    checked = Date.now();
  }
}

export async function getFeed(firstPaint = false): Promise<Feed> {
  if (Date.now() - checked > 45000) {
    pending ??= sync().finally(() => { pending = undefined; });
    // The browser also checks on mount. Never hold up navigation for a slow upstream.
    if (firstPaint) await Promise.race([pending, new Promise(resolve => setTimeout(resolve, 500))]);
    else await pending;
  }
  return { edition: last, offline, now: Date.now() };
}
