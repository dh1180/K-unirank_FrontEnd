import test from "node:test";
import assert from "node:assert/strict";
import { NAV_COPY } from "../src/lib/i18n.mjs";
import { translateText } from "../src/lib/i18n-phrases.mjs";

const CRITICAL_UI_SAMPLES = [
  // SideRailAds
  "빠른 입결 탐색",
  "4년제 수시 등급컷 순위",
  "4년제 정시 백분위 순위",
  "전문대 수시·정시 순위",
  "내 점수로 학과 찾기",
  "전체 대학 선호도 순위",
  "대학 1:1 선호도 투표",
  // AdmissionCriteriaCard
  "공식 입학처 · 모집요강 자료",
  "대학 입학처 공식 홈페이지 ↗",
  "모집요강 안내 ↗",
  "공식 입시결과 ↗",
  "AI 입결에 모집요강 물어보기 →",
  "어디가 참고 자료 ↗",
  "대학 공식 모집요강 PDF",
  "수시 선택 반영 · 순위 보류",
  "정시 선택 반영 · 순위 보류",
  // Dynamic PDF guide titles
  "국립창원대학교 2027학년도 수시모집요강 PDF",
  "국립창원대학교 2027학년도 정시모집요강 PDF",
  "영남이공대학교 2026학년도 신입학모집요강 PDF",
  "동국대학교 2027학년도 입학전형 시행계획 PDF",
  // DataRanking & Ranking
  "탐구 1과목",
  "정시 일반학과 과반이 탐구 1과목만 반영",
  "전체 선호도 순위 (363개 대학)",
  "정시 평백 가중치 + Glicko-2 Rating",
  // Home FAQ
  "2026 대학 입결 데이터 출처는 어디인가요?",
  "수시·정시 50% 컷과 70% 컷의 차이는 무엇인가요?",
  "내신 등급으로 갈 수 있는 대학은 어떻게 찾나요?",
  // MyPage & Withdrawal
  "홍길동님의 마이페이지",
  "계정 관리",
  "회원탈퇴",
  "영구 탈퇴 확인",
  "탈퇴 시 관심 대학·학과 및 소셜 연동 정보가 삭제되며 복구할 수 없습니다.",
  "관심 대학 비교",
  "내 투표 기록",
  // Privacy & Terms
  "개인정보처리방침",
  "서비스 이용약관",
  "1. 수집하는 개인정보 항목 및 수집 방법",
  "제1조 (목적 및 제공 서비스)",
  // Campuses & Regions
  "단국대학교",
  "명지대학교",
  "죽전캠퍼스",
  "전남광주통합특별시",
  // Admin
  "사이트 운영 현황",
  "전체 AI 요청 기록",
  "집계 제외 자료 점검",
  // Top DB Categories, Tracks & Majors
  "특별전형",
  "농어촌학생전형",
  "특성화고",
  "일반고",
  "대학자체",
  "지역인재전형",
  "기회균형전형",
  "수능(농어촌학생)",
  "영어교육과",
  "국어교육과",
  "문헌정보학과",
  "경찰행정학과",
  "자율전공학부",
  "도시공학과",
  "상담심리학과",
];

test("all new and existing critical UI sections translate cleanly to en, ja, and zh with zero leftover Hangul", () => {
  for (const locale of ["en", "ja", "zh"]) {
    assert.ok(NAV_COPY[locale].privacy && !/[가-힣]/.test(NAV_COPY[locale].privacy), `NAV_COPY.${locale}.privacy`);
    assert.ok(NAV_COPY[locale].terms && !/[가-힣]/.test(NAV_COPY[locale].terms), `NAV_COPY.${locale}.terms`);

    for (const sample of CRITICAL_UI_SAMPLES) {
      const translated = translateText(sample, locale);
      assert.notEqual(translated, sample, `[${locale}] untranslated: ${sample}`);
      // Allow original Korean name inside dynamic "{name}님의 마이페이지" when name itself is Korean
      if (sample === "홍길동님의 마이페이지") {
        assert.ok(!translated.includes("마이페이지"), `[${locale}] leftover 마이페이지: ${translated}`);
      } else {
        assert.ok(!/[가-힣]/.test(translated), `[${locale}] leftover Hangul in "${sample}" -> "${translated}"`);
      }
    }
  }
});
