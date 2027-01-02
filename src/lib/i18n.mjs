export const SUPPORTED_LOCALES = ["ko", "en", "ja", "zh"];

export const LOCALE_META = {
  ko: { htmlLang: "ko", ogLocale: "ko_KR", hreflang: "ko", label: "한국어", short: "KO" },
  en: { htmlLang: "en", ogLocale: "en_US", hreflang: "en", label: "English", short: "EN" },
  ja: { htmlLang: "ja", ogLocale: "ja_JP", hreflang: "ja", label: "日本語", short: "JA" },
  zh: { htmlLang: "zh-Hans", ogLocale: "zh_CN", hreflang: "zh-Hans", label: "简体中文", short: "中文" },
};

const LOCALIZED_SEO_PATH_PATTERNS = [
  /^\/assemblies\/$/,
  /^\/universities\/foundations\/$/,
  /^\/$/,
  /^\/universities\/$/,
  /^\/universities\/\d+\/$/,
  /^\/universities\/indicators\/[a-z-]+\/$/,
  /^\/rankings\/$/,
  /^\/ranking\/$/,
  /^\/admissions\/ranking\/$/,
  /^\/admissions\/compare\/$/,
  /^\/admissions\/university\/\d+\/$/,
  /^\/admissions\/unit\/\d+\/$/,
  /^\/vs\/$/,
  /^\/privacy\/$/,
  /^\/terms\/$/,
];

export function stripLocalePrefix(pathname = "/") {
  if (!pathname) return "/";
  const match = pathname.match(/^\/(en|ja|zh)(\/.*)?$/);
  if (!match) return pathname;
  const rest = match[2] || "/";
  return rest.startsWith("/") ? rest : `/${rest}`;
}

export function isLocalizedSeoPath(pathname = "/") {
  const base = stripLocalePrefix(pathname);
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return LOCALIZED_SEO_PATH_PATTERNS.some((re) => re.test(normalized));
}

export function localizePath(pathname = "/", locale = "ko") {
  const base = stripLocalePrefix(pathname);
  if (!locale || locale === "ko") return base;
  if (!isLocalizedSeoPath(base)) return base;
  return base === "/" ? `/${locale}/` : `/${locale}${base}`;
}

const ZH_COUNTRIES = new Set(["CN", "HK", "MO", "TW", "SG"]);
const JA_COUNTRIES = new Set(["JP"]);
const EN_COUNTRIES = new Set(["US", "GB", "CA", "AU", "NZ", "IE", "IN", "PH"]);

const CRAWLER_RE =
  /googlebot|bingbot|yeti|naver|baiduspider|yandexbot|duckduckbot|slurp|applebot|facebookexternalhit|twitterbot|kakaotalk-scrap|daum|petalbot|semrushbot|ahrefsbot|oai-searchbot|gptbot|claudebot|perplexitybot|google-inspectiontool|googleother|adsbot|mediapartners/i;

export function isCrawler(userAgent = "") {
  return CRAWLER_RE.test(userAgent || "");
}

export function normalizeLocale(value) {
  if (!value || typeof value !== "string") return null;
  const v = value.trim().toLowerCase();
  if (v === "ko" || v.startsWith("ko-")) return "ko";
  if (v === "en" || v.startsWith("en-")) return "en";
  if (v === "ja" || v.startsWith("ja-")) return "ja";
  if (v === "zh" || v.startsWith("zh-")) return "zh";
  return null;
}

export function localeFromCountry(countryCode = "") {
  const code = (countryCode || "").trim().toUpperCase();
  if (!code || code === "XX" || code === "T1") return null;
  if (code === "KR") return "ko";
  if (ZH_COUNTRIES.has(code)) return "zh";
  if (JA_COUNTRIES.has(code)) return "ja";
  if (EN_COUNTRIES.has(code)) return "en";
  return null;
}

export function localeFromAcceptLanguage(header = "") {
  if (!header) return null;
  const parts = header
    .split(",")
    .map((entry) => {
      const [lang, ...params] = entry.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return { lang: lang.trim(), q: Number.isFinite(q) ? q : 0 };
    })
    .sort((a, b) => b.q - a.q);
  for (const item of parts) {
    const matched = normalizeLocale(item.lang);
    if (matched) return matched;
  }
  return null;
}

export function detectLocale({
  pathname = "/",
  cookieLocale = null,
  countryHeader = "",
  acceptLanguage = "",
  userAgent = "",
} = {}) {
  const prefix = pathname.match(/^\/(en|ja|zh)(\/|$)/);
  if (prefix) return prefix[1];

  const explicit = normalizeLocale(cookieLocale);
  if (explicit) return explicit;

  // Never override default Korean URLs for search engine crawlers.
  if (isCrawler(userAgent)) return "ko";

  const byCountry = localeFromCountry(countryHeader);
  if (byCountry) return byCountry;

  const byLang = localeFromAcceptLanguage(acceptLanguage);
  if (byLang) return byLang;

  return "ko";
}

export function extractCountryCode(headers) {
  const keys = [
    "cf-ipcountry",
    "x-vercel-ip-country",
    "cloudfront-viewer-country",
    "fastly-client-country",
    "x-country-code",
    "x-geo-country",
    "x-appengine-country",
  ];
  for (const key of keys) {
    const val = headers.get(key);
    if (val && val.trim() && val.trim().toUpperCase() !== "XX") {
      return val.trim().toUpperCase();
    }
  }
  return "";
}

export const NAV_COPY = {
  ko: {
    admissions: "입결 찾기",
    compare: "내 점수",
    universities: "대학",
    rankings: "대학 순위",
    ai: "AI 입결",
    vs: "대학 투표",
    mypage: "마이페이지",
    login: "로그인",
    admin: "관리자",
    menuOpen: "메뉴 열기",
    menuClose: "메뉴 닫기",
    footerTagline: "더 나은 대학 선택을 위한 데이터 가이드",
    footerDisclaimer1: "입시 데이터는 원문 출처와 함께 제공합니다.",
    footerDisclaimer2: "사용자 선호도 순위는 공식 대학평가가 아닙니다.",
    footerBottom: "대학 입시결과 · 선호도 데이터 플랫폼",
    footerContactLabel: "문의 · 광고 제휴",
    privacy: "개인정보처리방침",
    terms: "이용약관",
  },
  en: {
    admissions: "Admissions",
    compare: "Grade Match",
    universities: "Universities",
    rankings: "Rankings",
    ai: "AI Search",
    vs: "VS Vote",
    mypage: "My Page",
    login: "Sign In",
    admin: "Admin",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    footerTagline: "Data-driven guide to South Korean universities",
    footerDisclaimer1: "Admissions data is published with official source links.",
    footerDisclaimer2: "User preference rankings are not official evaluations.",
    footerBottom: "Korea University Admissions & Rankings Platform",
    footerContactLabel: "Contact & Advertising",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
  },
  ja: {
    admissions: "入試結果",
    compare: "成績比較",
    universities: "大学一覧",
    rankings: "大学順位",
    ai: "AI検索",
    vs: "大学投票",
    mypage: "マイページ",
    login: "ログイン",
    admin: "管理者",
    menuOpen: "メニューを開く",
    menuClose: "メニューを閉じる",
    footerTagline: "韓国の大学選びのための公式データガイド",
    footerDisclaimer1: "入試データは公式出典リンクとともに提供しています。",
    footerDisclaimer2: "ユーザー選好度ランキングは公式大学評価ではありません。",
    footerBottom: "韓国大学入試結果・選好度データプラットフォーム",
    footerContactLabel: "お問い合わせ・広告掲載",
    privacy: "プライバシーポリシー",
    terms: "利用規約",
  },
  zh: {
    admissions: "录取查询",
    compare: "成绩匹配",
    universities: "韩国大学",
    rankings: "大学排名",
    ai: "AI查分",
    vs: "大学投票",
    mypage: "个人中心",
    login: "登录",
    admin: "管理后台",
    menuOpen: "打开菜单",
    menuClose: "关闭菜单",
    footerTagline: "面向韩国大学选择的官方录取数据指南",
    footerDisclaimer1: "所有录取分数线均附带韩国官方数据来源链接。",
    footerDisclaimer2: "用户偏好度排名仅供参考，并非官方大学评价。",
    footerBottom: "韩国大学录取分数线与排名数据平台",
    footerContactLabel: "咨询与商务合作",
    privacy: "隐私政策",
    terms: "服务条款",
  },
};

export const LANDING_COPY = {
  en: {
    seoTitle: "South Korea University Rankings & 2025–2026 Admission Cutoffs",
    seoDescription:
      "Search 360+ South Korean universities, official 50%/70% admission cutoffs, tuition, employment rates, and student preference rankings.",
    eyebrow: "SOUTH KOREA UNIVERSITY DATA GUIDE",
    heroTitle: "Explore South Korean Universities",
    heroEm: "with Official Admissions & Campus Data",
    heroDesc:
      "Compare official 50% & 70% admission cutoffs, tuition, scholarships, employment rates, and user VS preference rankings across 360+ Korean universities.",
    searchPlaceholder: "Search university or major (e.g. SNU, CS)",
    searchButton: "Search Admissions",
    statsUnis: "Universities",
    statsResults: "Admission Records",
    statsSource: "Official sources: ADIGA · Higher Education in Korea · University Admissions Offices",
    guideHeading: "Understanding Korean University Admission Metrics",
    guideCards: [
      {
        title: "50% & 70% Cutoffs",
        body: "Korean universities publish the 50th and 70th percentile scores of enrolled students (lower GPA grade 1.0–9.0 is stronger; higher CSAT percentile 0–100 is stronger).",
      },
      {
        title: "Susi (Early) vs Jeongsi (Regular)",
        body: "Susi is early admission mainly based on high school GPA & holistic review; Jeongsi is regular admission based on the Korean CSAT (Suneung).",
      },
      {
        title: "International Applicants Note",
        body: "Published cutoffs reflect domestic admission tracks. International student tracks use separate criteria — always verify with each university's international office.",
      },
    ],
    quickTitle: "Explore K-unirank Tools",
    quickLinks: [
      { href: "/", title: "Admissions Search", desc: "Browse 54,000+ department-level official cutoffs & competition rates." },
      { href: "/admissions/ranking/", title: "University Rankings", desc: "Compare admissions rank, preference rank, tuition, employment & dorm rates." },
      { href: "/universities/", title: "University Directory", desc: "Check all campuses, addresses, official websites & public indicators." },
      { href: "/vs/", title: "University VS Voting", desc: "Vote between two Korean universities and build your personal TOP 10." },
    ],
    featuredTitle: "Featured Korean Universities",
    featuredAll: "View all universities →",
  },
  ja: {
    seoTitle: "韓国大学ランキング・入試結果(50%/70%カット)・学費・就職率検索",
    seoDescription:
      "韓国360校以上の大学情報、公式入試結果(随時・定時50%/70%カット)、学費、就職率、ユーザー選好度ランキングをまとめて比較。",
    eyebrow: "韓国大学公式データガイド",
    heroTitle: "韓国の大学選びを、",
    heroEm: "公式入試データとランキングで",
    heroDesc:
      "韓国360校以上の大学・学科別公式入試結果（50%・70%カット）、学費、奨学金、就職率、学生VS選好度ランキングを一括比較できます。",
    searchPlaceholder: "大学・学科を検索（例：ソウル大、経営）",
    searchButton: "入試結果を検索",
    statsUnis: "収録大学数",
    statsResults: "公開入試データ",
    statsSource: "公式出典：大入情報ポータル(ADIGA)・大学アリミ・各大学入試処",
    guideHeading: "韓国の大学入試データの見方",
    guideCards: [
      {
        title: "50%・70%カットとは",
        body: "最終登録者の上位50%・70%地点の公式成績です。内申等級(1.0〜9.0)は数字が小さいほど上位、修能百分位(0〜100)は高いほど上位です。",
      },
      {
        title: "随時(Susi)と定時(Jeongsi)",
        body: "随時は高校内申や総合評価中心の入試、定時は韓国の大学修学能力試験(修能)中心の一般入試を指します。",
      },
      {
        title: "外国人特別選考について",
        body: "掲載数値は韓国内の一般入試基準です。外国人留学生選考は基準が異なるため、各大学の国際処要項も必ずご確認ください。",
      },
    ],
    quickTitle: "主要メニュー",
    quickLinks: [
      { href: "/", title: "入試結果検索", desc: "54,000件以上の学科別公式カット・競争率・募集人員を検索。" },
      { href: "/admissions/ranking/", title: "大学ランキング", desc: "入試順位・選好度・就職率・学費・寮収容率など7指標を比較。" },
      { href: "/universities/", title: "韓国大学一覧", desc: "全キャンパス所在地・公式サイト・大学アリミ公示指標を確認。" },
      { href: "/vs/", title: "大学VS投票", desc: "2校を比較投票して自分だけの韓国大学TOP10を作成。" },
    ],
    featuredTitle: "収録されている韓国の大学",
    featuredAll: "全大学を見る →",
  },
  zh: {
    seoTitle: "韩国大学排名·录取分数线(50%/70% Cut)·学费就业率查询",
    seoDescription:
      "查询韩国360余所大学官方录取分数线(随时/定时50%与70% Cut)、竞争率、学费、奖学金、就业率及韩国大学偏好度排名。",
    eyebrow: "韩国大学官方录取数据指南",
    heroTitle: "一站式查询韩国大学",
    heroEm: "官方录取线与排名数据",
    heroDesc:
      "汇聚韩国360余所高校、5.4万+条专业级官方录取结果（50%/70% Cut）、平均学费、宿舍容纳率、就业率与用户VS偏好度排名。",
    searchPlaceholder: "搜索韩国大学或专业（例：首尔大、计算机）",
    searchButton: "搜索录取线",
    statsUnis: "收录韩国高校",
    statsResults: "公开录取数据",
    statsSource: "官方数据来源：韩国大入信息门户(ADIGA) · 大学信息公示网 · 各校招生处",
    guideHeading: "如何看懂韩国大学录取数据",
    guideCards: [
      {
        title: "什么是 50% / 70% Cut？",
        body: "指该专业最终注册学生中排在第50%和第70%位置的成绩。内申等级(1.0~9.0)越小越高；修能百分位(0~100)越高越强。",
      },
      {
        title: "随时(Susi) 与 定时(Jeongsi)",
        body: "随时(Susi)主要看高中内申与综合材料；定时(Jeongsi)主要看韩国高考(修能)成绩。",
      },
      {
        title: "留学生申请提示",
        body: "本站公开数据以韩国本土招生批次为主，仅供参考院校层次与热度；外国人特别招生请以各大学国际处简章为准。",
      },
    ],
    quickTitle: "核心功能入口",
    quickLinks: [
      { href: "/", title: "专业录取线查询", desc: "按大学、专业、批次查询5.4万+条公开录取线与报录比。" },
      { href: "/admissions/ranking/", title: "韩国大学综合排名", desc: "对比录取排名、偏好度排名及就业率·学费等7项官方公示指标。" },
      { href: "/universities/", title: "韩国大学名录", desc: "查看各大学校区地址、官网入口与官方公示数据。" },
      { href: "/vs/", title: "韩国大学VS投票", desc: "二选一趣味对比投票，生成你的专属韩国大学TOP10。" },
    ],
    featuredTitle: "热门收录韩国大学",
    featuredAll: "查看全部大学 →",
  },
};

// Curated exact-phrase UI chrome dictionary for seamless client-side translation on inner pages.
export const UI_PHRASES = {
  en: {
    "입결 찾기": "Admissions",
    "내 점수 학과 찾기": "Grade Match",
    "대학 순위": "Rankings",
    "대학 찾기": "Universities",
    "대학 투표": "VS Vote",
    "AI 입결": "AI Search",
    "입시결과 보기": "View Admissions",
    "대학 공식 홈페이지 ↗": "Official Website ↗",
    "캠퍼스 · 주소": "Campuses & Locations",
    "설립 구분": "Type",
    "대학 유형": "Category",
    "대표 지역": "Region",
    "현재 대학": "Current",
    "소속 캠퍼스": "Campus",
    "대학 정보": "Details",
    "공식 위치 안내 ↗": "Official Map ↗",
    "공개 입결 요약": "Admission Snapshot",
    "공개 전형 결과": "Published Results",
    "전형별 공개 입결 범위": "Cutoff Range by Track",
    "공개 입시결과 전체 보기 →": "View All Admissions →",
    "공식 공시 지표": "Official Indicators",
    "전체 대학 비교 →": "Compare All →",
    "공시 출처 ↗": "Source ↗",
    "수시": "Susi",
    "정시": "Jeongsi",
    "전체": "All",
    "4년제": "4-Year",
    "전문대": "College",
    "모집 구분": "Period",
    "전형 유형": "Track",
    "학생부교과": "GPA Track",
    "학생부종합": "Holistic",
    "수능": "CSAT",
    "논술": "Essay",
    "실기": "Practical",
    "검색": "Search",
    "조회": "Apply",
    "조건 초기화 ↻": "Reset ↻",
    "입결 지표 있는 결과만 보기": "Show results with published cutoffs only",
    "상세 보기": "Details",
    "이전": "Prev",
    "다음": "Next",
    "선택하기": "Choose",
    "입결 정보 보기": "View Cutoffs",
    "입결 정보 접기": "Hide Cutoffs",
    "건너뛰고 다음 대진": "Skip Pair",
    "나의 선호도 결과 만들기": "Create My TOP 10",
    "현재 순위 보기": "View Rankings",
    "당신의 선택, 대학 투표": "University VS Voting",
    "주요 순위": "Main Rankings",
    "입결 순위": "Admissions Ranking",
    "대학 선호도 순위": "Preference Ranking",
    "공시 지표 순위": "Official Data Rankings",
    "순위 보기 →": "View Ranking →",
    "대학 투표 참여하기 →": "Start Voting →",
    "취업률": "Employment Rate",
    "평균 등록금": "Average Tuition",
    "학생 1인당 장학금": "Scholarship per Student",
    "기숙사 수용률": "Dormitory Capacity",
    "학생 1인당 교육비": "Education Spending",
    "전임교원 1인당 학생 수": "Students per Faculty",
    "전임교원 확보율": "Faculty Ratio",
    "내 점수로 학과 찾기": "Match Majors by Grade",
    "내신 평균등급": "My GPA Grade",
    "학과 찾아보기": "Find Majors",
    "AI 입결 검색": "AI Admissions Search",
    "입결 찾아보기": "Ask AI",
    "전국 대학 찾기": "Korean University Directory",
    "대학 검색": "Search",
    "전체 지역": "All Regions",
    "궁금한 대학부터,": "From universities you wonder about,",
    "나에게 맞는 학과까지.": "to majors that fit your score.",
    "입결 검색": "Search",
    "대학·학과 입결 찾기": "Search University & Major Cutoffs",
    "궁금한 대학, 더 자세히": "Explore Universities",
    "전체 대학 보기": "View All",
    "대학 둘러보기": "Browse Universities",
  },
  ja: {
    "입결 찾기": "入試結果",
    "내 점수 학과 찾기": "成績で学科検索",
    "대학 순위": "大学順位",
    "대학 찾기": "大学検索",
    "대학 투표": "大学投票",
    "AI 입결": "AI入試検索",
    "입시결과 보기": "入試結果を見る",
    "대학 공식 홈페이지 ↗": "公式サイト ↗",
    "캠퍼스 · 주소": "キャンパス・所在地",
    "설립 구분": "設立区分",
    "대학 유형": "大学類型",
    "대표 지역": "代表地域",
    "현재 대학": "現在の大学",
    "소속 캠퍼스": "所属キャンパス",
    "대학 정보": "大学詳細",
    "공식 위치 안내 ↗": "公式アクセス ↗",
    "공개 입결 요약": "公開入試結果サマリー",
    "공개 전형 결과": "公開選考結果",
    "전형별 공개 입결 범위": "選考別の公開カット範囲",
    "공개 입시결과 전체 보기 →": "公開入試結果をすべて見る →",
    "공식 공시 지표": "公式公示指標",
    "전체 대학 비교 →": "全大学と比較 →",
    "공시 출처 ↗": "公式出典 ↗",
    "수시": "随時",
    "정시": "定時",
    "전체": "すべて",
    "4년제": "4年制",
    "전문대": "専門大",
    "모집 구분": "募集区分",
    "전형 유형": "選考類型",
    "학생부교과": "学生簿教科",
    "학생부종합": "学生簿総合",
    "수능": "修能",
    "논술": "論述",
    "실기": "実技",
    "검색": "検索",
    "조회": "照会",
    "조건 초기화 ↻": "条件リセット ↻",
    "입결 지표 있는 결과만 보기": "公開カットのある結果のみ表示",
    "상세 보기": "詳細を見る",
    "이전": "前へ",
    "다음": "次へ",
    "선택하기": "選択する",
    "입결 정보 보기": "入試情報を見る",
    "입결 정보 접기": "入試情報を閉じる",
    "건너뛰고 다음 대진": "スキップして次へ",
    "나의 선호도 결과 만들기": "自分のTOP10を作成",
    "현재 순위 보기": "現在の順位を見る",
    "당신의 선택, 대학 투표": "韓国大学VS投票",
    "주요 순위": "主要ランキング",
    "입결 순위": "入試結果順位",
    "대학 선호도 순위": "大学選好度順位",
    "공시 지표 순위": "公示指標ランキング",
    "순위 보기 →": "順位を見る →",
    "대학 투표 참여하기 →": "大学投票に参加 →",
    "취업률": "就職率",
    "평균 등록금": "平均学費",
    "학생 1인당 장학금": "学生1人当たり奨学金",
    "기숙사 수용률": "寮収容率",
    "학생 1인당 교육비": "学生1人当たり教育費",
    "전임교원 1인당 학생 수": "専任教員1人当たり学生数",
    "전임교원 확보율": "専任教員確保率",
    "내 점수로 학과 찾기": "自分の成績で学科検索",
    "내신 평균등급": "内申平均等級",
    "학과 찾아보기": "学科を検索",
    "AI 입결 검색": "AI入試検索",
    "입결 찾아보기": "AIで検索",
    "전국 대학 찾기": "韓国大学検索",
    "대학 검색": "大学検索",
    "전체 지역": "全地域",
    "궁금한 대학부터,": "気になる韓国の大学から、",
    "나에게 맞는 학과까지.": "自分に合う学科まで。",
    "입결 검색": "入試検索",
    "대학·학과 입결 찾기": "大学・学科別の入試結果検索",
    "궁금한 대학, 더 자세히": "気になる大学を詳しく",
    "전체 대학 보기": "全大学を見る",
    "대학 둘러보기": "大学一覧へ",
  },
  zh: {
    "입결 찾기": "录取查询",
    "내 점수 학과 찾기": "按成绩找专业",
    "대학 순위": "大学排名",
    "대학 찾기": "查找大学",
    "대학 투표": "大学投票",
    "AI 입결": "AI查分",
    "입시결과 보기": "查看录取线",
    "대학 공식 홈페이지 ↗": "大学官网 ↗",
    "캠퍼스 · 주소": "校区与地址",
    "설립 구분": "办学性质",
    "대학 유형": "院校类型",
    "대표 지역": "所在地区",
    "현재 대학": "当前大学",
    "소속 캠퍼스": "所属校区",
    "대학 정보": "查看详情",
    "공식 위치 안내 ↗": "官方位置指南 ↗",
    "공개 입결 요약": "公开录取线概览",
    "공개 전형 결과": "公开招生结果",
    "전형별 공개 입결 범위": "各批次录取分数范围",
    "공개 입시결과 전체 보기 →": "查看全部公开录取线 →",
    "공식 공시 지표": "官方公示指标",
    "전체 대학 비교 →": "全部高校对比 →",
    "공시 출처 ↗": "官方来源 ↗",
    "수시": "随时",
    "정시": "定时",
    "전체": "全部",
    "4년제": "四年制",
    "전문대": "专科",
    "모집 구분": "招生批次",
    "전형 유형": "招生类型",
    "학생부교과": "学生簿教科",
    "학생부종합": "学生簿综合",
    "수능": "修能(高考)",
    "논술": "论述",
    "실기": "艺体实技",
    "검색": "搜索",
    "조회": "查询",
    "조건 초기화 ↻": "重置筛选 ↻",
    "입결 지표 있는 결과만 보기": "仅显示有公开分数线的结果",
    "상세 보기": "查看详情",
    "이전": "上一页",
    "다음": "下一页",
    "선택하기": "选择此校",
    "입결 정보 보기": "查看参考线",
    "입결 정보 접기": "收起参考线",
    "건너뛰고 다음 대진": "跳过下一组",
    "나의 선호도 결과 만들기": "生成我的TOP10",
    "현재 순위 보기": "查看当前排名",
    "당신의 선택, 대학 투표": "韩国大学VS偏好投票",
    "주요 순위": "主要榜单",
    "입결 순위": "录取线排名",
    "대학 선호도 순위": "大学偏好度排名",
    "공시 지표 순위": "官方公示指标排名",
    "순위 보기 →": "查看榜单 →",
    "대학 투표 참여하기 →": "参与大学投票 →",
    "취업률": "就业率",
    "평균 등록금": "平均学费",
    "학생 1인당 장학금": "人均奖学金",
    "기숙사 수용률": "宿舍容纳率",
    "학생 1인당 교육비": "生均教育费",
    "전임교원 1인당 학생 수": "生师比",
    "전임교원 확보율": "专任教师比例",
    "내 점수로 학과 찾기": "按成绩匹配专业",
    "내신 평균등급": "内申平均等级",
    "학과 찾아보기": "查找专业",
    "AI 입결 검색": "AI智能查录取线",
    "입결 찾아보기": "AI查询",
    "전국 대학 찾기": "韩国高校名录",
    "대학 검색": "搜索大学",
    "전체 지역": "全部地区",
    "궁금한 대학부터,": "从心仪的韩国大学，",
    "나에게 맞는 학과까지.": "到适合你的专业。",
    "입결 검색": "搜索录取线",
    "대학·학과 입결 찾기": "查询韩国大学与专业录取线",
    "궁금한 대학, 더 자세히": "深入了解韩国高校",
    "전체 대학 보기": "查看全部大学",
    "대학 둘러보기": "浏览大学",
  },
};
