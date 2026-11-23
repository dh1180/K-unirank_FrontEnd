import { UNIVERSITY_NAMES } from "./i18n-universities.mjs";

const HANGUL_RE = /[가-힣]/;

/**
 * Common abbreviations, Romanizations, and CJK aliases -> Korean university names.
 */
const UNIVERSITY_ALIASES = {
  snu: ["서울대학교"],
  "seoul national": ["서울대학교"],
  "seoul univ": ["서울대학교"],
  kaist: ["한국과학기술원"],
  postech: ["포항공과대학교"],
  unist: ["울산과학기술원"],
  gist: ["광주과학기술원"],
  dgist: ["대구경북과학기술원"],
  kentech: ["한국에너지공과대학교"],
  ku: ["고려대학교", "건국대학교"],
  "korea univ": ["고려대학교", "고려대학교 세종캠퍼스"],
  "korea university": ["고려대학교", "고려대학교 세종캠퍼스"],
  yu: ["연세대학교", "영남대학교"],
  yonsei: ["연세대학교", "연세대학교 미래캠퍼스"],
  skku: ["성균관대학교"],
  sungkyunkwan: ["성균관대학교"],
  hyu: ["한양대학교", "한양대학교 ERICA캠퍼스"],
  hanyang: ["한양대학교", "한양대학교 ERICA캠퍼스"],
  sogang: ["서강대학교"],
  cau: ["중앙대학교"],
  "chung-ang": ["중앙대학교"],
  chungang: ["중앙대학교"],
  khu: ["경희대학교"],
  "kyung hee": ["경희대학교"],
  kyunghee: ["경희대학교"],
  hufs: ["한국외국어대학교"],
  uos: ["서울시립대학교"],
  konkuk: ["건국대학교", "건국대학교 글로컬캠퍼스"],
  dongguk: ["동국대학교", "동국대학교 WISE캠퍼스"],
  hongik: ["홍익대학교", "홍익대학교 세종캠퍼스"],
  ewha: ["이화여자대학교"],
  sookmyung: ["숙명여자대학교"],
  kau: ["한국항공대학교"],
  "korea aerospace": ["한국항공대학교"],
  inha: ["인하대학교"],
  ajou: ["아주대학교"],
  pnu: ["부산대학교"],
  pusan: ["부산대학교"],
  knu: ["경북대학교", "강원대학교"],
  kyungpook: ["경북대학교"],
  cnu: ["충남대학교", "전남대학교"],
  chonnam: ["전남대학교"],
  jnu: ["전북대학교", "제주대학교"],
  jbnu: ["전북대학교"],
  kookmin: ["국민대학교"],
  soongsil: ["숭실대학교"],
  sejong: ["세종대학교"],
  dankook: ["단국대학교", "단국대학교 천안캠퍼스"],
  kwangwoon: ["광운대학교"],
  myongji: ["명지대학교"],
  sangmyung: ["상명대학교"],
  gachon: ["가천대학교"],
  handong: ["한동대학교"],
  catholic: ["가톨릭대학교", "가톨릭관동대학교", "대구가톨릭대학교", "부산가톨릭대학교", "인천가톨릭대학교"],
  // Chinese / Japanese short forms
  "首尔大": ["서울대학교"],
  "首尔大学": ["서울대학교"],
  "ソウル大": ["서울대학교"],
  "高丽": ["고려대학교", "고려대학교 세종캠퍼스"],
  "高麗": ["고려대학교", "고려대학교 세종캠퍼스"],
  "延世": ["연세대학교", "연세대학교 미래캠퍼스"],
  "成均馆": ["성균관대학교"],
  "成均館": ["성균관대학교"],
  "汉阳": ["한양대학교", "한양대학교 ERICA캠퍼스"],
  "漢陽": ["한양대학교", "한양대학교 ERICA캠퍼스"],
  "西江": ["서강대학교"],
  "中央大": ["중앙대학교"],
  "庆熙": ["경희대학교"],
  "慶熙": ["경희대학교"],
  "韩国外国语": ["한국외국어대학교"],
  "韓国外国語": ["한국외국어대학교"],
  "首尔市立": ["서울시립대학교"],
  "ソウル市立": ["서울시립대학교"],
  "建国": ["건국대학교", "건국대학교 글로컬캠퍼스"],
  "建國": ["건국대학교", "건국대학교 글로컬캠퍼스"],
  "东国": ["동국대학교", "동국대학교 WISE캠퍼스"],
  "東国": ["동국대학교", "동국대학교 WISE캠퍼스"],
  "弘益": ["홍익대학교", "홍익대학교 세종캠퍼스"],
  "梨花": ["이화여자대학교"],
  "淑明": ["숙명여자대학교"],
  "韩国航空": ["한국항공대학교"],
  "韓国航空": ["한국항공대학교"],
  "仁荷": ["인하대학교"],
  "亚洲": ["아주대학교"],
  "亜洲": ["아주대학교"],
  "釜山": ["부산대학교"],
  "庆北": ["경북대학교"],
  "慶北": ["경북대학교"],
  "浦项": ["포항공과대학교"],
  "浦項": ["포항공과대학교"],
  "嘉泉": ["가천대학교"],
  "世宗": ["세종대학교"],
  "国民": ["국민대학교"],
  "崇实": ["숭실대학교"],
  "檀国": ["단국대학교"],
  "汉东": ["한동대학교"],
  "韓東": ["한동대학교"],
};

/**
 * Multilingual department / major / track keyword map -> Korean search token.
 */
const MAJOR_KEYWORDS = {
  // Computer / IT / AI
  "computer science": "컴퓨터",
  "computer engineering": "컴퓨터",
  computer: "컴퓨터",
  cs: "컴퓨터",
  software: "소프트웨어",
  "artificial intelligence": "인공지능",
  ai: "인공지능",
  "data science": "데이터",
  data: "데이터",
  semiconductor: "반도체",
  cyber: "사이버",
  security: "보안",
  robotics: "로봇",
  robot: "로봇",
  drone: "드론",
  game: "게임",
  "コンピュータ": "컴퓨터",
  "情報": "정보",
  "ソフトウェア": "소프트웨어",
  "人工知能": "인공지능",
  "データ": "데이터",
  "半導体": "반도체",
  "ロボット": "로봇",
  "计算机": "컴퓨터",
  "软件": "소프트웨어",
  "人工智能": "인공지능",
  "数据": "데이터",
  "半导体": "반도체",
  "机器人": "로봇",

  // Medicine / Health
  medicine: "의예",
  medical: "의학",
  doctor: "의예",
  dentistry: "치의",
  dental: "치의",
  pharmacy: "약학",
  pharmacology: "약학",
  nursing: "간호",
  veterinary: "수의",
  "oriental medicine": "한의",
  "korean medicine": "한의",
  "physical therapy": "물리치료",
  radiology: "방사선",
  "clinical pathology": "임상병리",
  "dental hygiene": "치위생",
  "occupational therapy": "작업치료",
  "医学": "의예",
  "医科": "의예",
  "臨床医学": "의예",
  "临床医学": "의예",
  "歯学": "치의",
  "牙科": "치의",
  "口腔": "치의",
  "薬学": "약학",
  "药学": "약학",
  "看護": "간호",
  "护理": "간호",
  "獣医": "수의",
  "兽医": "수의",
  "韓医学": "한의",
  "韩医": "한의",
  "理学療法": "물리치료",
  "物理治疗": "물리치료",
  "放射線": "방사선",
  "放射": "방사선",

  // Engineering
  engineering: "공학",
  mechanical: "기계",
  electrical: "전기",
  electronic: "전자",
  electronics: "전자",
  chemical: "화학공학",
  civil: "토목",
  architecture: "건축",
  architectural: "건축",
  industrial: "산업공학",
  materials: "신소재",
  aerospace: "항공",
  aviation: "항공",
  flight: "항공운항",
  automotive: "자동차",
  energy: "에너지",
  nuclear: "원자력",
  environmental: "환경",
  bioengineering: "생명공학",
  biotechnology: "생명공학",
  "工学": "공학",
  "工程": "공학",
  "機械": "기계",
  "机械": "기계",
  "電気": "전기",
  "电子": "전자",
  "電子": "전자",
  "建築": "건축",
  "建筑": "건축",
  "土木": "토목",
  "航空": "항공",
  "材料": "신소재",
  "エネルギー": "에너지",
  "能源": "에너지",
  "環境": "환경",
  "环境": "환경",

  // Business / Social / Law
  business: "경영",
  management: "경영",
  economics: "경제",
  economy: "경제",
  finance: "금융",
  accounting: "회계",
  trade: "무역",
  statistics: "통계",
  law: "법학",
  political: "정치",
  politics: "정치",
  diplomacy: "외교",
  "public administration": "행정",
  administration: "행정",
  sociology: "사회",
  psychology: "심리",
  media: "미디어",
  communication: "미디어",
  journalism: "언론",
  international: "국제",
  "social welfare": "사회복지",
  welfare: "복지",
  tourism: "관광",
  hotel: "호텔",
  "経営": "경영",
  "经营": "경영",
  "工商管理": "경영",
  "経済": "경제",
  "经济": "경제",
  "金融": "금융",
  "会計": "회계",
  "会计": "회계",
  "貿易": "무역",
  "贸易": "무역",
  "統計": "통계",
  "统计": "통계",
  "法学": "법학",
  "法律": "법학",
  "政治": "정치",
  "行政": "행정",
  "社会": "사회",
  "心理": "심리",
  "メディア": "미디어",
  "传媒": "미디어",
  "国際": "국제",
  "国际": "국제",
  "観光": "관광",
  "旅游": "관광",
  "ホテル": "호텔",
  "酒店": "호텔",

  // Sciences & Humanities & Arts
  mathematics: "수학",
  math: "수학",
  physics: "물리",
  chemistry: "화학",
  biology: "생명",
  life: "생명",
  food: "식품",
  nutrition: "영양",
  korean: "국어",
  english: "영어",
  japanese: "일어",
  chinese: "중어",
  history: "사학",
  philosophy: "철학",
  education: "교육",
  design: "디자인",
  art: "미술",
  "fine art": "미술",
  music: "음악",
  film: "영화",
  theater: "연극",
  acting: "연기",
  fashion: "의류",
  sports: "체육",
  "physical education": "체육",
  "数学": "수학",
  "物理": "물리",
  "化学": "화학",
  "生物": "생명",
  "生命": "생명",
  "食品": "식품",
  "韓国語": "국어",
  "韩语": "국어",
  "英語": "영어",
  "英语": "영어",
  "日本語": "일어",
  "日语": "일어",
  "中国語": "중어",
  "中文": "중어",
  "歴史": "사학",
  "历史": "사학",
  "哲学": "철학",
  "教育": "교육",
  "デザイン": "디자인",
  "设计": "디자인",
  "美術": "미술",
  "美术": "미술",
  "音楽": "음악",
  "音乐": "음악",
  "映画": "영화",
  "电影": "영화",
  "体育": "체육",
  "체육": "체육",
};

function normText(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\s()（）\-·・.,'’]/g, "");
}

/**
 * Returns true if the query has content and contains no Korean Hangul characters.
 */
export function hasNonKoreanQuery(q) {
  const trimmed = String(q || "").trim();
  return trimmed.length > 0 && !HANGUL_RE.test(trimmed);
}

/**
 * Matches an English, Japanese, or Chinese query against all 363 Korean universities.
 * Returns ranked Korean university names (exact/prefix matches first).
 */
export function matchKoreanUniversityNames(q) {
  const trimmed = String(q || "").trim();
  if (!trimmed) return [];
  const lower = trimmed.toLowerCase();
  const nq = normText(trimmed);

  const scored = new Map(); // koName -> best score (higher = better)
  const addScore = (ko, score) => {
    const prev = scored.get(ko) ?? 0;
    if (score > prev) scored.set(ko, score);
  };

  // 1. Check explicit aliases / abbreviations
  for (const [alias, koList] of Object.entries(UNIVERSITY_ALIASES)) {
    const na = normText(alias);
    if (nq === na || lower === alias) {
      for (const ko of koList) addScore(ko, 100);
    } else if (na.length >= 3 && (na.startsWith(nq) || nq.startsWith(na))) {
      for (const ko of koList) addScore(ko, 85);
    } else if (na.length >= 3 && nq.length >= 3 && (na.includes(nq) || nq.includes(na))) {
      for (const ko of koList) addScore(ko, 70);
    }
  }

  // 2. Scan all 363 university translations (en / ja / zh)
  for (const [ko, tr] of Object.entries(UNIVERSITY_NAMES)) {
    const candidates = [tr.en, tr.ja, tr.zh].filter(Boolean);
    for (const c of candidates) {
      const cl = c.toLowerCase();
      const nc = normText(c);
      if (cl === lower || nc === nq) {
        addScore(ko, 100);
      } else if (cl.startsWith(lower) || nc.startsWith(nq)) {
        addScore(ko, 90);
      } else if (cl.includes(lower) || (nq.length >= 2 && nc.includes(nq))) {
        // Prefer shorter/more direct matches (e.g. "Korea University" over "The Catholic University of Korea")
        const wordBoundary = new RegExp(`(^|\\s|\\()${lower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(c);
        addScore(ko, wordBoundary ? 80 : 60);
      }
    }
  }

  return [...scored.entries()]
    .filter(([ko]) => /(대학교|대학|학교|기술원|사관학교)$/.test(ko) || ko.includes("캠퍼스"))
    .sort((a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0], "ko"))
    .map(([ko]) => ko);
}

/**
 * Translates a non-Korean admissions search query (university name, major, or both)
 * into a Korean search query suitable for the Spring Boot backend.
 */
export function translateSearchQueryToKorean(q) {
  const trimmed = String(q || "").trim();
  if (!trimmed || HANGUL_RE.test(trimmed)) return trimmed;

  const lower = trimmed.toLowerCase();
  const nq = normText(trimmed);

  // 1. Direct major keyword match or exact university alias match
  if (MAJOR_KEYWORDS[lower]) return MAJOR_KEYWORDS[lower];
  if (UNIVERSITY_ALIASES[lower]) return UNIVERSITY_ALIASES[lower][0];

  // 2. Direct university match (only when query does NOT also contain a major keyword)
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const hasMajorToken = tokens.length > 1 && tokens.some((t) => Boolean(MAJOR_KEYWORDS[t.toLowerCase()]));
  if (!hasMajorToken) {
    const directUnis = matchKoreanUniversityNames(trimmed);
    if (directUnis.length > 0) {
      return directUnis[0];
    }
  }

  // 3. Multi-word query: try matching university + major tokens (e.g., "Yonsei Computer", "高麗 経営")
  const koParts = [];
  let i = 0;
  while (i < tokens.length) {
    // Try 2-word phrase first
    if (i + 1 < tokens.length) {
      const two = `${tokens[i]} ${tokens[i + 1]}`.toLowerCase();
      if (MAJOR_KEYWORDS[two]) {
        koParts.push(MAJOR_KEYWORDS[two]);
        i += 2;
        continue;
      }
      if (!MAJOR_KEYWORDS[tokens[i + 1].toLowerCase()]) {
        const twoUnis = matchKoreanUniversityNames(two);
        if (twoUnis.length > 0 && normText(two).length >= 5) {
          koParts.push(twoUnis[0]);
          i += 2;
          continue;
        }
      }
    }
    const tok = tokens[i];
    const tl = tok.toLowerCase();
    if (MAJOR_KEYWORDS[tl]) {
      koParts.push(MAJOR_KEYWORDS[tl]);
    } else {
      // Substring match for CJK compound strings (e.g. "首尔大学计算机" or "高麗大学経営")
      let matchedAny = false;
      for (const [alias, koList] of Object.entries(UNIVERSITY_ALIASES)) {
        if (alias.length >= 2 && tl.includes(alias)) {
          koParts.push(koList[0]);
          matchedAny = true;
          break;
        }
      }
      for (const [mk, mv] of Object.entries(MAJOR_KEYWORDS)) {
        if (mk.length >= 2 && tl.includes(mk)) {
          koParts.push(mv);
          matchedAny = true;
          break;
        }
      }
      if (!matchedAny) {
        const u = matchKoreanUniversityNames(tok);
        if (u.length > 0 && tl.length >= 2 && tl !== "university" && tl !== "univ" && tl !== "college" && tl !== "department") {
          koParts.push(u[0]);
        }
      }
    }
    i += 1;
  }

  if (koParts.length > 0) {
    return [...new Set(koParts)].join(" ");
  }

  // 4. Partial major keyword fallback
  for (const [mk, mv] of Object.entries(MAJOR_KEYWORDS)) {
    if (mk.length >= 3 && (nq.includes(normText(mk)) || normText(mk).includes(nq))) {
      return mv;
    }
  }

  return trimmed;
}
