# K-unirank FrontEnd

[![Live](https://img.shields.io/badge/Live-k--unirank.com-3182F6?style=flat-square)](https://k-unirank.com)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=000)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=fff)](https://www.typescriptlang.org)
[![Deploy](https://img.shields.io/badge/Deploy-Railway-0B0D0E?style=flat-square&logo=railway)](https://railway.app)

대한민국 전국 **363개 4년제·전문대학**의 공식 입시결과, 대학알리미 공시 지표, AI 입결 검색, Glicko-2 기반 대학 선호도 VS 투표를 제공하는 **[K-unirank](https://k-unirank.com)**의 **Next.js App Router + React + TypeScript** 프런트엔드 저장소입니다.

## 저장소 구성

| 구성 요소 | 저장소 | 기술 스택 | 상태 |
|---|---|---|---|
| **FrontEnd** | [K-unirank_FrontEnd](https://github.com/dh1180/K-unirank_FrontEnd) | Next.js 16 · React 19 · TypeScript | **운영 중 (Railway)** |
| **BackEnd** | [K-unirank_BackEnd](https://github.com/dh1180/K-unirank_BackEnd) | Java 21 · Spring Boot 3.5 · Gradle · PostgreSQL | **운영 중 (Railway)** |
| AI (초기 프로토타입) | [K-unirank_AI](https://github.com/dh1180/K-unirank_AI) | FastAPI | Spring `api`로 통합 후 중지 보존 |
| 기존 서비스 | [K-unirank_v2](https://github.com/dh1180/K-unirank_v2) | Django 5.2 | 전환 완료 후 중지 보존 |

---

## 주요 기능

- **입결 검색 & 내 점수 학과 찾기 (`/`, `/admissions/compare/`)**
  - 전국 363개 대학·5만 4천+건 공개 입시결과(수시 50%·70% 등급컷, 정시 백분위, 모집인원, 경쟁률, 원문 출처) 실시간 검색·필터.
  - 9등급제 내신 평균 기반 지원 가능 학과 매칭 및 위치 시각화 바(`GradePositionBar`).
- **대학 디렉터리 & 상세 (`/universities/`, `/universities/[id]/`, `/admissions/university/[id]/`)**
  - 363개 대학 프로필, 이원화·멀티캠퍼스 주소 양방향 연결, 공식 입학처 모집요강 PDF 798건 연동.
  - 해외 유학생(영어·일본어·중국어) 전용 외국인 특별전형 안내 카드(`InternationalAdmissionsCard`).
- **대학 순위 허브 (`/rankings/`, `/admissions/ranking/`, `/ranking/`, `/universities/indicators/[slug]/`)**
  - 4년제·전문대 수시/정시 입결 순위(소수 과목 선택 반영 대학 순위 보류 `—` 정책 적용).
  - 대학알리미 7대 공시 지표(취업률·평균 등록금·1인당 장학금·기숙사 수용률·1인당 교육비·전임교원 1인당 학생 수·전임교원 확보율) 순위.
  - Glicko-2 기반 실시간 대학 선호도 순위 및 1:1 VS 투표(`/vs/`), 개인 TOP10 결과 공유(`/result/[id]/`).
- **AI 입결 검색 & 회원 서비스 (`/ai/`, `/mypage/`, `/login/`)**
  - 공식 모집요강 PDF 및 DB 입결 근거 기반 자연어 AI 입결 Q&A (회원 전용).
  - 일반 회원가입, Google OAuth, 카카오 로그인, 관심 대학·학과 저장, 2단계 회원 탈퇴, 관리자 운영 대시보드(`/admin/`).
- **완전 다국어(한·영·일·중) & 글로벌 SEO (`/en/`, `/ja/`, `/zh/`)**
  - 전 페이지 UI 및 DB 학과·전형명 6,253건 사전 번역 + 동적 번역 API(`/api/i18n/translate/`).
  - `src/proxy.ts` 리라이트 기반 다국어 하위 경로(`/en/universities/[id]/`, `/ja/rankings/`, `/zh/admissions/university/[id]/` 등), 전 공개 페이지 5종 양방향 `hreflang`(`ko`, `en`, `ja`, `zh-Hans`, `x-default`), SSR 초기 HTML 현지화, `sitemap.xml` 11,556개 URL 및 구조화 데이터(`Organization`, `CollegeOrUniversity`, `Dataset`, `CollectionPage`, `BreadcrumbList`, `FAQPage`).
- **성능 · 레이아웃 · 수익화**
  - 서버 TTL 캐시(`sitemap.ts` 1시간 싱글플라이트 캐시, `api.ts` 공공 데이터 캐시).
  - 전 페이지 헤더·푸터 `1392px` 통일 및 PC(`>= 1360px`) 우측 스티키 사이드바(`빠른 입결 탐색` + `300×600` Half Page AdSense).

---

## 로컬 개발 및 테스트

Node.js 22 이상이 필요합니다.

```bash
cp .env.example .env.local
npm ci
npm run dev
```

`API_INTERNAL_URL`은 Next.js 서버가 호출하는 Spring API 주소입니다(`NEXT_PUBLIC_`로 노출 금지). Railway 운영 환경에서는 사설 내부 주소(`http://api.railway.internal:8080`)를 사용합니다.

```bash
npm run typecheck   # TypeScript 정적 검사 (npx tsc --noEmit)
npm test            # Node 테스트 스위트 (49 tests)
npm run build       # 프로덕션 standalone 빌드
```

---

## 운영 배포 구조 (Railway)

- **런타임**: 리포지터리 루트 Docker standalone 빌드(비루트 사용자 실행, `PORT=3000`).
- **헬스체크**: `/api/health/`가 Spring `api` 상태까지 검증(정상 `200`, 장애 `503`).
- **색인 정책**: `k-unirank.com` 공개 기본 URL만 `index, follow` 허용; 검색 쿼리·비공개/회원/관리자 경로 및 미리보기 호스트는 `noindex` 적용.
- **계측·광고**: 운영 호스트(`k-unirank.com`)에서만 GA4(`G-5WK14ZDHSP`) 및 Google AdSense(`ca-pub-3862816878614020`) 스크립트 로드.

## Git 컨벤션

[Contextory Backend PR #10](https://github.com/kau-likelion-14th-hackathon/Contextory_BackEnd/pull/10) 형식을 따릅니다 (`feat:` / `fix:` 커밋, `[Feat]` / `[Fix]` PR 제목, 변경 사항·테스트 결과 명시).
