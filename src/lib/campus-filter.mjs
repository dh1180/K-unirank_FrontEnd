/**
 * Campus classification for major Korean dual-campus universities whose
 * official ADIGA / university data share a single university_id.
 * Used purely for non-destructive campus filter chips on /admissions/university/[id].
 */

const CAMPUS_CONFIGS = {
  "경희대학교": {
    campuses: [
      { id: "seoul", label: "서울캠퍼스" },
      { id: "global", label: "국제캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(기계공|산업경영공|원자력공|화학공|정보전자신소재|사회기반시스템|건축공|건축학|환경학|전자공|생체의공|컴퓨터공|소프트웨어융합|인공지능|응용수학|응용물리|응용화학|우주과학|유전생명|식품생명|한방생명|식물.*신소재|스마트팜|국제학과|글로벌한국|프랑스어|스페인어|러시아어|중국어|일본어|한국어학과|글로벌커뮤니케이션|산업디자인|시각디자인|환경조경|의류디자인|디지털콘텐츠|도예|포스트모던|연극영화|체육학과|스포츠의학|골프산업|태권도|스포츠지도|빅데이터응용|자유전공학부\(국제\))/.test(
          u,
        )
      ) {
        return "global";
      }
      return "seoul";
    },
  },
  "한국외국어대학교": {
    campuses: [
      { id: "seoul", label: "서울캠퍼스" },
      { id: "global", label: "글로벌캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(통번역|컴퓨터공|정보통신공|반도체전자|산업경영공|수학과|통계학과|전자물리|환경학과|생명공학과|화학과|바이오메디컬|GlobalBusiness|국제금융|글로벌스포츠|프랑스학|브라질학|그리스|인도학|중앙아시아|아프리카학|러시아학|우크라이나|루마니아|체코|헝가리|세르비아|폴란드학|한국학|철학과|사학과|언어인지|지식콘텐츠|Culture&Technology|AI데이터융합|Finance&AI|경상대학|기후변화융합|자유전공학부\(글로벌\))/.test(
          u,
        )
      ) {
        return "global";
      }
      return "seoul";
    },
  },
  "부산대학교": {
    campuses: [
      { id: "busan", label: "부산캠퍼스" },
      { id: "miryang", label: "밀양캠퍼스" },
      { id: "yangsan", label: "양산캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(식물생명|원예생명|동물생명|식품공|생명환경화학|바이오소재|바이오산업기계|조경학|식품자원경제|IT응용공|바이오환경에너지|나노메카|나노에너지|광메카|나노과학|생명자원)/.test(
          u,
        )
      ) {
        return "miryang";
      }
      if (/(의예|의학과|치의예|치의학과|한의학|간호학과|의생명융합)/.test(u)) {
        return "yangsan";
      }
      return "busan";
    },
  },
};

export function getCampusOptions(universityName) {
  const cfg = CAMPUS_CONFIGS[universityName];
  return cfg ? cfg.campuses : [];
}

export function classifyCampus(universityName, unitName) {
  const cfg = CAMPUS_CONFIGS[universityName];
  return cfg ? cfg.classify(unitName) : null;
}
