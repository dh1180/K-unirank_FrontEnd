export type Vote = { total: number; yes: number; no?: number; abstain?: number; invalid?: number };
const statuses = ["예정", "개회", "가결", "부결", "채택", "무산", "취소", "연기", "발표", "추진"] as const;
const stages = ["연서명", "수요조사", "소집 요청", "논의", "일정 조율"] as const;
export type RecordItem = {
  id: string;
  school: string;
  campus?: string;
  status: typeof statuses[number];
  stage?: typeof stages[number];
  provisional?: boolean;
  // If no meeting was called, the date records the decision not to hold one.
  decisionOnly?: true;
  // For 추진 this is the evidence date, never the date of an assembly.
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
  "news.tf.co.kr": "더팩트", "issuevalley.com": "이슈밸리",
  "news.ikbc.co.kr": "KBC 광주방송",
  "kookje.co.kr": "국제신문",
  "yna.co.kr": "연합뉴스", "newsis.com": "뉴시스", "news1.kr": "뉴스1",
  "seoultech.ac.kr": "서울과기대 총학생회", "snunews.com": "대학신문",
  "kunews.ac.kr": "고대신문", "yonsei.ac.kr": "연세춘추", "pusan.ac.kr": "채널PNU",
  "inhapress.com": "인하대학신문", "ewha.ac.kr": "이대학보", "fnnews.com": "파이낸셜뉴스",
  "khan.co.kr": "경향신문", "hankyung.com": "한국경제", "kmib.co.kr": "국민일보",
  "asiatoday.co.kr": "아시아투데이", "kwnews.co.kr": "강원일보", "donga.com": "동아일보",
  "pennmike.com": "펜앤드마이크", "hidomin.com": "경북도민일보",
  "instagram.com": "인스타그램", "chosun.com": "조선일보", "hani.co.kr": "한겨레",
  "segye.com": "세계일보", "heraldcorp.com": "헤럴드경제", "koreadaily.com": "미주중앙일보",
  "imaeil.com": "매일신문",
  "christiandaily.co.kr": "기독일보", "veritas.kr": "베리타스",
  "iusm.co.kr": "울산매일",
  "kbs.co.kr": "KBS", "imbc.com": "MBC", "sbs.co.kr": "SBS", "ytn.co.kr": "YTN",
  "hankookilbo.com": "한국일보", "joongang.co.kr": "중앙일보", "mt.co.kr": "머니투데이",
};
const secondary: Record<string,string> = {
  "siguk-today.com": "시국 투데이",
  "krassemble.org": "총회 집계", "koreastudentassembly.com": "전국 집계",
  "ripkorea.com": "학생총회 현황", "namu.wiki": "나무위키", "namu.moe": "나무위키 미러",
};
export function sourceLabel(value: string) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password || u.port ||
        (u.pathname === "/" && u.href !== "https://koreastudentassembly.com/")) return "";
    const host = u.hostname.replace(/^www\./, "");
    const tracker = Object.keys(secondary).find(k => host === k || host.endsWith("." + k));
    if (tracker) return secondary[tracker];
    const name = Object.keys(press).find(k => host === k || host.endsWith("." + k));
    return name ? press[name] : host.endsWith(".ac.kr") ? host : "";
  } catch { return ""; }
}

const count = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const line = (v: unknown) => typeof v === "string" && !!v.trim() && v.length <= 300 && !/[<>\r\n]/.test(v);
const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
// A position poll can adopt the majority view even when most voters chose "no".
function isVote(e: RecordItem) {
  return e.status === "가결" || e.status === "부결" || e.status === "채택";
}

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
  if (e.provisional !== undefined && typeof e.provisional !== "boolean") return false;
  if (e.provisional) {
    if (!["추진","예정"].includes(e.status) || !e.note || e.attendance || e.votes) return false;
  } else if (e.sources.every(s => Object.values(secondary).includes(sourceLabel(s)))) return false;
  if (e.decisionOnly !== undefined) {
    return e.decisionOnly === true && (e.status === "무산" || e.status === "취소") &&
      !e.provisional && !!e.note && eventTime(e) <= updated &&
      [e.time,e.venue,e.stage,e.votes,e.attendance,e.motion].every(v => v === undefined);
  }
  if (e.status === "추진") {
    return !!e.stage && stages.includes(e.stage) && !!e.note && eventTime(e) <= updated &&
      [e.time,e.venue,e.motion,e.attendance,e.quorum,e.votes].every(v => v === undefined);
  }
  if (e.stage !== undefined) return false;
  const decided = isVote(e);
  if ((decided || e.status === "개회" || e.status === "발표") && eventTime(e) > updated) return false;
  if ((decided || e.status === "발표") && !e.motion) return false;
  // A tentative, dated notice may still be waiting for the start time.
  if (e.status === "예정" && ((!e.time && !e.provisional) || (!e.venue && !e.note))) return false;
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
  if (e.status === "추진") return "추진 중";
  if (e.status === "예정") {
    // A date-only listing never implies a midnight start. Keep it on the
    // calendar through that KST day unless an update arrives first.
    const end = eventTime(e) + (e.time ? 0 : 86_400_000);
    return end > now ? "일정" : "확인 중";
  }
  if (e.status === "개회") return "확인 중";
  if (e.status === "발표") return "시국선언";
  return "결과";
}

export function timeLabel(e: RecordItem) {
  if (e.decisionOnly) return "미개최 결정";
  if (e.status === "추진") return "일정 미정";
  if (e.provisional) return "잠정";
  if (e.status === "예정") return "소집";
  if (isVote(e)) return "표결";
  if (e.status === "발표" || e.status === "개회") return e.status;
  return "당초 예정";
}
