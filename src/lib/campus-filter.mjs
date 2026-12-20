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
  "경북대학교": {
    campuses: [
      { id: "daegu", label: "대구캠퍼스" },
      { id: "sangju", label: "상주캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(상주|동물생명공학과|체육학부|위치정보시스템학과|스마트플랜트공학과|자율미래인재학부|생태환경|산림생태|식물자원|곤충생명|관광학과|축산|말\/특수동물|섬유패션|건설방재|환경안전|정밀기계|자동차공|소프트웨어학과|나노신소재|에너지화학|식품외식|패션디자인|레저스포츠|치위생)/.test(
          u,
        )
      ) {
        return "sangju";
      }
      return "daegu";
    },
  },
  "강원대학교": {
    campuses: [
      { id: "chuncheon", label: "춘천캠퍼스" },
      { id: "samcheok", label: "삼척·도계캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(삼척|도계|방재안전|소방방재|지구물리|에너지자원|신소재공|기계시스템|메카트로닉스|전자정보통신|제어계측|멀티디자인|생활조형|스포츠과학|레저스포츠|유아교육|작업치료|물리치료|응급구조|치위생|방사선|안경광학|보건행정|보건과학|사회복지학부\(도계\)|간호학과\(도계\))/.test(
          u,
        )
      ) {
        return "samcheok";
      }
      return "chuncheon";
    },
  },
  "성균관대학교": {
    campuses: [
      { id: "seoul", label: "인문사회과학캠퍼스(서울)" },
      { id: "suwon", label: "자연과학캠퍼스(수원)" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(자연과학|생명과학|수학과|물리학과|화학과|전자전기|반도체|컴퓨터|소프트웨어|지능형소프트웨어|글로벌바이오메디컬|공학계열|화학공|고분자|신소재|기계공|건설환경|시스템경영|나노공|건축학|약학|의예|스포츠과학|바이오메카트로닉스|식품생명|융합생명|에너지학|양자정보)/.test(
          u,
        )
      ) {
        return "suwon";
      }
      return "seoul";
    },
  },
  "단국대학교": {
    campuses: [
      { id: "jukjeon", label: "죽전캠퍼스" },
      { id: "cheonan", label: "천안캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(천안|외국어대학|몽골|중동|포르투갈|러시아|독일|프랑스|스페인|중국|일본|영어과|공공정책|사회복지|해병대군사|에너지공|식품영양|식량생명|동물자원|환경원예|녹지조경|제약공|코스메디컬|보건행정|임상병리|물리치료|치위생|심리치료|의예|치의예|약학|간호|문예창작|공예|조소|동양화|서양화|뉴뮤직|생활체육|스포츠경영|국제스포츠|운동처방)/.test(
          u,
        )
      ) {
        return "cheonan";
      }
      return "jukjeon";
    },
  },
  "명지대학교": {
    campuses: [
      { id: "seoul", label: "인문캠퍼스(서울)" },
      { id: "yongin", label: "자연캠퍼스(용인)" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(자연|수학과|물리학과|화학과|식품영양|생명과학|전기공|전자공|반도체|화학공|신소재|환경에너지|컴퓨터공|데이터테크|토목환경|교통공|기계공|산업경영공|건축학|공간디자인|전통건축|디자인학부|바둑|스포츠|예술학부|영화|뮤지컬|성악|피아노|작곡|정보통신공)/.test(
          u,
        )
      ) {
        return "yongin";
      }
      return "seoul";
    },
  },
  "상명대학교": {
    campuses: [
      { id: "seoul", label: "서울캠퍼스" },
      { id: "cheonan", label: "천안캠퍼스" },
    ],
    classify(unitName) {
      const u = String(unitName || "").replace(/\s+/g, "");
      if (
        /(천안|글로벌지역학|글로벌금융|한국언어문화|디자인학부|커뮤니케이션디자인|패션디자인|텍스타일|스페이스디자인|세라믹|인더스트리얼|사진영상|영화영상|연극|무대미술|디지털만화|문화예술경영|시스템반도체|휴먼지능로봇|스마트정보통신|그린스마트시티|건설시스템|정보보안|소프트웨어|전자공|그린화학공|식물식품공|간호|스포츠융합|사회체육)/.test(
          u,
        )
      ) {
        return "cheonan";
      }
      return "seoul";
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
