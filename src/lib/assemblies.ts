export type Vote = { total: number; yes: number; no?: number; abstain?: number; invalid?: number };
const statuses = ["예정", "개회", "가결", "부결", "무산", "취소", "연기", "발표"] as const;
export type RecordItem = {
  id: string;
  school: string;
  campus?: string;
  status: typeof statuses[number];
  date: string;
  time?: string;
  venue?: string;
  motion?: string;
  note?: string;
  attendance?: number;
  quorum?: number;
  votes?: Vote;
  sources: string[];
};
export type Edition = { updatedAt: string; events: RecordItem[] };
export type Feed = { edition: Edition; offline: boolean; now: number };

const press: Record<string, string> = {
  "kookje.co.kr": "국제신문",
  "yna.co.kr": "연합뉴스", "newsis.com": "뉴시스", "news1.kr": "뉴스1",
  "seoultech.ac.kr": "서울과기대 총학생회", "snunews.com": "대학신문",
  "kunews.ac.kr": "고대신문", "yonsei.ac.kr": "연세춘추", "pusan.ac.kr": "채널PNU",
  "inhapress.com": "인하대학신문", "ewha.ac.kr": "이대학보", "fnnews.com": "파이낸셜뉴스",
  "khan.co.kr": "경향신문", "hankyung.com": "한국경제", "kmib.co.kr": "국민일보",
  "asiatoday.co.kr": "아시아투데이", "kwnews.co.kr": "강원일보", "donga.com": "동아일보",
  "pennmike.com": "펜앤드마이크", "hidomin.com": "경북도민일보",
  "instagram.com": "공고 원문", "chosun.com": "조선일보", "hani.co.kr": "한겨레",
  "kbs.co.kr": "KBS", "imbc.com": "MBC", "sbs.co.kr": "SBS", "ytn.co.kr": "YTN",
  "hankookilbo.com": "한국일보", "joongang.co.kr": "중앙일보", "mt.co.kr": "머니투데이",
};
export function sourceLabel(value: string) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password || u.port || u.pathname === "/") return "";
    const host = u.hostname.replace(/^www\./, "");
    const name = Object.keys(press).find(k => host === k || host.endsWith("." + k));
    return name ? press[name] : host.endsWith(".ac.kr") ? host : "";
  } catch { return ""; }
}

const count = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const line = (v: unknown) => typeof v === "string" && !!v.trim() && v.length <= 300 && !/[<>\r\n]/.test(v);
const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
function validEvent(e: RecordItem, updated: number) {
  if (!e || typeof e !== "object" || typeof e.id !== "string" || !/^[a-z0-9-]{1,64}$/.test(e.id) ||
      !line(e.school) || !statuses.includes(e.status) ||
      ![e.campus,e.venue,e.motion,e.note].every(v => v === undefined || line(v)) ||
      ![e.attendance,e.quorum].every(v => v === undefined || (count(v) && v > 0)) ||
      typeof e.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) ||
      !Number.isFinite(Date.parse(e.date)) || new Date(e.date).toISOString().slice(0,10) !== e.date ||
      (e.time !== undefined && (typeof e.time !== "string" || !clock.test(e.time))) ||
      !Array.isArray(e.sources) || !e.sources.length || e.sources.length > 5 ||
      !e.sources.every(s => typeof s === "string" && s.length < 600 && sourceLabel(s))) return false;
  const decided = e.status === "가결" || e.status === "부결";
  if ((decided || e.status === "개회" || e.status === "발표") && eventTime(e) > updated) return false;
  if ((decided || e.status === "발표") && !e.motion) return false;
  if (e.status === "예정" && (!e.time || !e.venue)) return false;
  if (e.status === "발표" && (e.attendance || e.quorum)) return false;
  if (e.votes === undefined) return true;
  const v = e.votes;
  if (!decided || !v || !count(v.total) || !v.total || !count(v.yes) ||
      Object.keys(v).some(k => !["total","yes","no","abstain","invalid"].includes(k))) return false;
  const parts = [v.yes,v.no,v.abstain,v.invalid];
  if (!parts.every(n => n === undefined || count(n))) return false;
  const sum = v.yes + (v.no ?? 0) + (v.abstain ?? 0) + (v.invalid ?? 0);
  return sum <= v.total && (parts.includes(undefined) || sum === v.total);
}

export function validEdition(input: unknown, now: number): input is Edition {
  const f = input as Edition;
  if (!f || typeof f.updatedAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+09:00$/.test(f.updatedAt)) return false;
  const updated = Date.parse(f.updatedAt);
  return Number.isFinite(updated) && updated <= now + 60000 &&
    new Date(updated + 32400000).toISOString().slice(0,19) === f.updatedAt.slice(0,19) &&
    Array.isArray(f.events) && f.events.length > 0 && f.events.length <= 600 &&
    f.events.every(e => validEvent(e, updated)) && new Set(f.events.map(e => e.id)).size === f.events.length;
}

export function eventTime(e: RecordItem) {
  return Date.parse(e.date + "T" + (e.time ?? "00:00") + ":00+09:00");
}

export function category(e: RecordItem, now: number) {
  if (e.status === "예정") return eventTime(e) > now ? "일정" : "확인 중";
  if (e.status === "개회") return "확인 중";
  if (e.status === "발표") return "시국선언";
  return "결과";
}

export function timeLabel(e: RecordItem) {
  if (e.status === "예정") return "소집";
  if (e.status === "가결" || e.status === "부결") return "표결";
  if (e.status === "발표" || e.status === "개회") return e.status;
  return "당초 예정";
}
