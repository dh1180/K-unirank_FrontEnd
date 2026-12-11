export type FoundationCategory = "conglomerate" | "medical" | "public_corp";

export type FoundationEntry = {
  universityId: number;
  /** Additional campus universityIds that belong to the same foundation */
  campusIds?: number[];
  universityName: string;
  schoolType: "4년제" | "전문대";
  region: string;
  category: FoundationCategory;
  sponsor: string;
  foundationName: string;
  /** True when founded/acquired by a conglomerate historically and now operated independently */
  independent?: boolean;
  summary: string;
};

export const FOUNDATION_CATEGORIES: Array<{
  key: "all" | FoundationCategory;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    key: "all",
    label: "전체 보기",
    shortLabel: "전체",
    description: "대기업·그룹, 대형 의료재단, 공기업·정부출연 특수법인 대학을 한눈에 비교합니다.",
  },
  {
    key: "conglomerate",
    label: "대기업 · 그룹 재단",
    shortLabel: "대기업·그룹",
    description: "국내 주요 기업·그룹이 설립하거나 인수해 지원하는 사립대학 및 전문대학입니다.",
  },
  {
    key: "medical",
    label: "대형 병원 · 의료 재단",
    shortLabel: "병원·의료재단",
    description: "대형 종합병원·의료원 네트워크를 기반으로 운영되는 의·보건 특성화 대학입니다.",
  },
  {
    key: "public_corp",
    label: "공기업 · 정부출연 특수법인",
    shortLabel: "공기업·출연",
    description: "한국전력·농협중앙회·정부 부처가 출연해 재정 지원과 취업 연계가 탄탄한 특수법인 대학입니다.",
  },
];

export const FOUNDATION_UNIVERSITIES: FoundationEntry[] = [
  // 1. 대기업 · 그룹 재단
  {
    universityId: 186,
    universityName: "성균관대학교",
    schoolType: "4년제",
    region: "서울 · 경기",
    category: "conglomerate",
    sponsor: "삼성",
    foundationName: "학교법인 성균관대학",
    summary: "1996년 삼성그룹 재단 참여 이후 삼성서울병원 연계 의과대학·반도체 계약학과 등 대규모 투자가 이어지고 있습니다.",
  },
  {
    universityId: 285,
    campusIds: [548],
    universityName: "중앙대학교",
    schoolType: "4년제",
    region: "서울 · 경기",
    category: "conglomerate",
    sponsor: "두산",
    foundationName: "학교법인 중앙대학교",
    summary: "2008년 두산그룹 인수 이후 재단 전입금 확대와 캠퍼스 인프라 확충, 첨단 학과 개편을 지속하고 있습니다.",
  },
  {
    universityId: 312,
    universityName: "포항공과대학교",
    schoolType: "4년제",
    region: "경북",
    category: "conglomerate",
    sponsor: "포스코",
    foundationName: "학교법인 포항공과대학교",
    summary: "1986년 포스코가 설립한 대한민국 대표 이공계 연구중심대학으로, 높은 1인당 장학금과 연구 인프라를 보유합니다.",
  },
  {
    universityId: 264,
    universityName: "인하대학교",
    schoolType: "4년제",
    region: "인천",
    category: "conglomerate",
    sponsor: "한진",
    foundationName: "학교법인 정석인하학원",
    summary: "한진그룹 산하 정석인하학원이 운영하며 공학·물류·항공우주 및 인하대병원 연계 의학 분야에 강점이 있습니다.",
  },
  {
    universityId: 367,
    universityName: "한국항공대학교",
    schoolType: "4년제",
    region: "경기",
    category: "conglomerate",
    sponsor: "한진",
    foundationName: "학교법인 정석인하학원",
    summary: "대한항공·한진그룹 산하 정석인하학원이 운영하는 국내 대표 항공운항·항공우주 특성화 4년제 대학입니다.",
  },
  {
    universityId: 263,
    universityName: "인하공업전문대학",
    schoolType: "전문대",
    region: "인천",
    category: "conglomerate",
    sponsor: "한진",
    foundationName: "학교법인 정석인하학원",
    summary: "한진그룹 정석인하학원 산하 전문대학으로 항공운항과·공학 계열 실무 취업 경쟁력이 높습니다.",
  },
  {
    universityId: 247,
    universityName: "울산대학교",
    schoolType: "4년제",
    region: "울산",
    category: "conglomerate",
    sponsor: "HD현대",
    foundationName: "학교법인 울산공업학원",
    summary: "정주영 창업주가 설립한 울산공업학원 소속으로, HD현대 그룹 지원과 서울아산병원 연계 의과대학을 운영합니다.",
  },
  {
    universityId: 246,
    universityName: "울산과학대학교",
    schoolType: "전문대",
    region: "울산",
    category: "conglomerate",
    sponsor: "HD현대",
    foundationName: "학교법인 울산공업학원",
    summary: "HD현대 산하 울산공업학원이 운영하는 전문대학으로, 울산 산업단지 대기업 취업 연계율이 높습니다.",
  },
  {
    universityId: 226,
    universityName: "연암공과대학교",
    schoolType: "전문대",
    region: "경남",
    category: "conglomerate",
    sponsor: "LG",
    foundationName: "학교법인 LG연암학원",
    summary: "LG그룹이 설립한 공학 특성화 전문대학으로 LG 계열사 맞춤형 트랙과 높은 대기업 취업률을 기록합니다.",
  },
  {
    universityId: 227,
    universityName: "연암대학교",
    schoolType: "전문대",
    region: "충남",
    category: "conglomerate",
    sponsor: "LG",
    foundationName: "학교법인 LG연암학원",
    summary: "LG연암학원이 운영하는 국내 대표 스마트축산·스마트원예·반려동물 특성화 전문대학입니다.",
  },
  {
    universityId: 371,
    universityName: "한라대학교",
    schoolType: "4년제",
    region: "강원",
    category: "conglomerate",
    sponsor: "HL (구 한라)",
    foundationName: "학교법인 배달학원",
    summary: "HL그룹(구 한라·만도) 설립 배달학원 소속으로 미래모빌리티·자율주행·자동차공학 분야를 특성화했습니다.",
  },
  {
    universityId: 291,
    universityName: "창신대학교",
    schoolType: "4년제",
    region: "경남",
    category: "conglomerate",
    sponsor: "부영",
    foundationName: "학교법인 우정학원",
    summary: "2019년 부영그룹 인수 이후 신입생 우정장학금 등 재단 장학·재정 지원을 대폭 확대했습니다.",
  },
  {
    universityId: 98,
    universityName: "대림대학교",
    schoolType: "전문대",
    region: "경기",
    category: "conglomerate",
    sponsor: "DL (구 대림)",
    foundationName: "학교법인 대림학원",
    summary: "DL그룹(구 대림산업) 창업주가 설립한 대림학원 소속 수도권 대표 공학·실무 전문대학입니다.",
  },
  {
    universityId: 254,
    universityName: "유한대학교",
    schoolType: "전문대",
    region: "경기",
    category: "conglomerate",
    sponsor: "유한양행",
    foundationName: "학교법인 유한학원",
    summary: "유일한 박사가 사회 환원 이념으로 설립한 유한양행·유한재단 산하 공익 사립 전문대학입니다.",
  },
  {
    universityId: 45,
    universityName: "계원예술대학교",
    schoolType: "전문대",
    region: "경기",
    category: "conglomerate",
    sponsor: "파라다이스",
    foundationName: "학교법인 계원학원",
    summary: "파라다이스그룹 창업주가 설립한 계원학원 산하의 국내 대표 디자인·시각예술 특성화 전문대학입니다.",
  },
  {
    universityId: 126,
    universityName: "두원공과대학교",
    schoolType: "전문대",
    region: "경기",
    category: "conglomerate",
    sponsor: "두원그룹",
    foundationName: "학교법인 두원학원",
    summary: "두원중공업·두원공조 등 두원그룹이 설립한 공학·실무 중심 전문대학입니다.",
  },
  {
    universityId: 217,
    universityName: "아주대학교",
    schoolType: "4년제",
    region: "경기",
    category: "conglomerate",
    sponsor: "대우학원",
    foundationName: "학교법인 대우학원",
    independent: true,
    summary: "구 대우그룹이 인수·육성했으며 그룹 해체 이후 현재는 대우학원이 독립 운영(아주대의료원 보유)하고 있습니다.",
  },
  {
    universityId: 218,
    universityName: "아주자동차대학교",
    schoolType: "전문대",
    region: "충남",
    category: "conglomerate",
    sponsor: "대우학원",
    foundationName: "학교법인 대우학원",
    independent: true,
    summary: "대우학원이 독립 운영하는 국내 유일 자동차 단일 특성화 전문대학입니다.",
  },
  {
    universityId: 121,
    universityName: "동양미래대학교",
    schoolType: "전문대",
    region: "서울",
    category: "conglomerate",
    sponsor: "동양학원",
    foundationName: "학교법인 동양학원",
    independent: true,
    summary: "구 동양그룹 설립을 모태로 현재는 독립 학교법인으로 운영되며 서울권 공학 취업률 최상위권을 유지합니다.",
  },

  // 2. 대형 병원 · 의료 재단
  {
    universityId: 3,
    universityName: "가천대학교",
    schoolType: "4년제",
    region: "경기 · 인천",
    category: "medical",
    sponsor: "가천길재단",
    foundationName: "학교법인 가천학원",
    summary: "가천대 길병원을 보유한 가천길재단 산하로, 의대·약대·간호대와 반도체·AI 특성화 투자가 활발합니다.",
  },
  {
    universityId: 259,
    universityName: "인제대학교",
    schoolType: "4년제",
    region: "경남 · 부산",
    category: "medical",
    sponsor: "백병원",
    foundationName: "학교법인 인제학원",
    summary: "부산·상계·일산·해운대 백병원 네트워크를 보유한 인제학원 소속 의·보건 특성화 대학입니다.",
  },
  {
    universityId: 256,
    campusIds: [444, 546],
    universityName: "을지대학교",
    schoolType: "4년제",
    region: "경기 · 대전",
    category: "medical",
    sponsor: "을지재단",
    foundationName: "학교법인 을지학원",
    summary: "대전·노원·의정부 을지대학교병원과 연계된 보건의료·간호·임상병리 특화 대학입니다.",
  },
  {
    universityId: 372,
    universityName: "한림대학교",
    schoolType: "4년제",
    region: "강원",
    category: "medical",
    sponsor: "한림대의료원",
    foundationName: "학교법인 일송학원",
    summary: "한림대학교성심병원 등 5개 대형 병원 네트워크를 보유한 일송학원 소속 대학입니다.",
  },
  {
    universityId: 373,
    universityName: "한림성심대학교",
    schoolType: "전문대",
    region: "강원",
    category: "medical",
    sponsor: "한림대의료원",
    foundationName: "학교법인 일송학원",
    summary: "일송학원 산하 전문대학으로 한림대의료원과 연계된 간호·보건 계열 강점이 뚜렷합니다.",
  },
  {
    universityId: 290,
    universityName: "차의과학대학교",
    schoolType: "4년제",
    region: "경기",
    category: "medical",
    sponsor: "차병원그룹",
    foundationName: "학교법인 성광학원",
    summary: "분당·강남 차병원 등 글로벌 바이오·의료 그룹 산하 의생명·약학·간호 특성화 대학입니다.",
  },
  {
    universityId: 19,
    campusIds: [541],
    universityName: "건양대학교",
    schoolType: "4년제",
    region: "충남 · 대전",
    category: "medical",
    sponsor: "건양대병원",
    foundationName: "학교법인 건양교육재단",
    summary: "대전 건양대학교병원을 보유한 의·보건 및 취업 중심 특성화 대학입니다.",
  },
  {
    universityId: 207,
    universityName: "순천향대학교",
    schoolType: "4년제",
    region: "충남",
    category: "medical",
    sponsor: "순천향대병원",
    foundationName: "학교법인 동은학원",
    summary: "서울·부천·천안·구미 4개 대학병원을 운영하는 동은학원 소속 종합대학입니다.",
  },

  // 3. 공기업 · 정부부처 출연 특수법인
  {
    universityId: 327,
    universityName: "한국에너지공과대학교",
    schoolType: "4년제",
    region: "전남",
    category: "public_corp",
    sponsor: "한국전력공사",
    foundationName: "학교법인 한국에너지공과대학교",
    summary: "한국전력공사와 전력그룹사가 출연해 설립한 에너지 특화 연구중심대학(KENTECH)입니다.",
  },
  {
    universityId: 83,
    universityName: "농협대학교",
    schoolType: "전문대",
    region: "경기",
    category: "public_corp",
    sponsor: "농협중앙회",
    foundationName: "학교법인 농협학원",
    summary: "농협중앙회가 설립·지원하는 협동조합 특성화 대학으로 농협 계열 취업률이 매우 높습니다.",
  },
  {
    universityId: 321,
    universityName: "한국기술교육대학교",
    schoolType: "4년제",
    region: "충남",
    category: "public_corp",
    sponsor: "고용노동부 출연",
    foundationName: "학교법인 한국기술교육대학교",
    summary: "고용노동부가 설립·출연한 공학·HRD 특성화 대학으로 낮은 등록금과 최상위권 취업률로 유명합니다.",
  },
  {
    universityId: 316,
    universityName: "한국공학대학교",
    schoolType: "4년제",
    region: "경기",
    category: "public_corp",
    sponsor: "산업통상자원부 출연",
    foundationName: "학교법인 한국공학대학교",
    summary: "산업통상자원부 출연으로 설립된 산학협력 공학 특성화 대학(구 한국산업기술대)입니다.",
  },
  {
    universityId: 21,
    universityName: "경기과학기술대학교",
    schoolType: "전문대",
    region: "경기",
    category: "public_corp",
    sponsor: "산업통상자원부 출연",
    foundationName: "학교법인 경기과학기술대학교",
    summary: "산업통상자원부 출연으로 설립된 수도권 공학·스마트제조 특성화 전문대학입니다.",
  },
];

const BY_ID = new Map<number, FoundationEntry>();
for (const entry of FOUNDATION_UNIVERSITIES) {
  BY_ID.set(entry.universityId, entry);
  for (const cid of entry.campusIds ?? []) {
    BY_ID.set(cid, entry);
  }
}

export function findFoundationByUniversityId(id: number): FoundationEntry | null {
  return BY_ID.get(id) ?? null;
}
