import Link from "next/link";
import type { Metadata } from "next";
import { localizedPageMetadata } from "@/lib/seo-server";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "개인정보처리방침",
        description: "K-unirank 개인정보처리방침입니다. 회원 가입, Google·카카오 소셜 로그인, 관심대학 및 성적 저장, 쿠키 처리 및 삭제 권리에 대해 안내합니다.",
      },
      en: {
        title: "Privacy Policy",
        description: "K-unirank Privacy Policy covering account registration, Google & Kakao sign-in, saved universities, cookies, and data deletion rights.",
      },
      ja: {
        title: "プライバシーポリシー",
        description: "K-unirankのプライバシーポリシーです。会員登録、Google・Kakaoログイン、お気に入り大学・成績保存、Cookieの取り扱いをご案内します。",
      },
      zh: {
        title: "隐私政策",
        description: "K-unirank 隐私政策，说明账号注册、Google与Kakao登录、收藏大学与成绩保存、Cookie及数据删除权利。",
      },
    },
    "/privacy/",
  );
}

export default function PrivacyPage() {
  return (
    <article className="legal-doc">
      <header className="legal-header">
        <p className="eyebrow">PRIVACY POLICY</p>
        <h1>개인정보처리방침</h1>
        <p className="legal-meta">시행일: 2026년 1월 1일 · 최종 업데이트: 2026년 11월 23일</p>
        <p>
          K-unirank(이하 &ldquo;서비스&rdquo;, 도메인: https://k-unirank.com)는 「개인정보 보호법」 및 관련 법령, 그리고 Google API 서비스 사용자 데이터 정책(Google API Services User Data Policy)을 준수하며 이용자의 개인정보를 안전하게 보호합니다.
        </p>
      </header>

      <section>
        <h2>1. 수집하는 개인정보 항목 및 수집 방법</h2>
        <ul>
          <li>
            <strong>일반 회원가입 및 로그인:</strong> 아이디(사용자명), 비밀번호(단방향 암호화 저장), 닉네임(선택)
          </li>
          <li>
            <strong>Google 소셜 로그인(OAuth 2.0):</strong> Google 계정의 이메일 주소, 이름(표시 이름), 프로필 고유 식별자(OpenID sub). 서비스는 최소 권한 범위(<code>openid</code>, <code>email</code>, <code>profile</code>)만 요청하며 Google Drive·Gmail·캘린더 등 기타 개인 데이터에는 일절 접근하지 않습니다.
          </li>
          <li>
            <strong>카카오 소셜 로그인:</strong> 카카오 계정 고유 식별자, 닉네임 또는 이메일(동의 항목에 한함)
          </li>
          <li>
            <strong>서비스 이용 과정에서 생성·저장되는 정보:</strong> 사용자가 직접 저장한 관심대학 목록, 모의/내신 성적 비교 기록, 대학 VS 선호도 투표 기록, AI 입결 질문 이용 횟수
          </li>
          <li>
            <strong>자동 수집 정보:</strong> 접속 IP, 브라우저·기기 정보, 언어 설정 쿠키, 서비스 방문 기록 및 오류 로그(보안·부정 이용 방지 및 서비스 품질 개선 목적)
          </li>
        </ul>
      </section>

      <section>
        <h2>2. 개인정보의 이용 목적</h2>
        <ul>
          <li>회원 식별, 로그인 인증(Google·카카오 소셜 로그인 포함) 및 계정 보안 유지</li>
          <li>관심대학 즐겨찾기, 내 점수 기반 학과 비교, AI 입결 검색, 대학 VS 투표 등 개인화 기능 제공</li>
          <li>비정상적 트래픽·자동화 남용 차단 및 서비스 안정성 확보</li>
          <li>접속 통계 분석 및 서비스 UI·데이터 품질 개선</li>
        </ul>
      </section>

      <section>
        <h2>3. Google 사용자 데이터 보호 및 제한적 사용 준수</h2>
        <p>
          K-unirank가 Google OAuth를 통해 수신한 정보의 사용은 Google API 서비스 사용자 데이터 정책(제한적 사용 요건 포함)을 준수합니다. 수집된 Google 계정 정보는 오직 서비스 내 회원 인증 및 계정 식별 목적으로만 사용되며, 제3자에게 판매하거나 광고 타겟팅 목적으로 제공하지 않습니다.
        </p>
      </section>

      <section>
        <h2>4. 개인정보의 보유 및 이용 기간</h2>
        <ul>
          <li>회원 계정 정보 및 저장 데이터(관심대학·성적 등): <strong>회원 탈퇴 시 즉시 파기</strong></li>
          <li>접속 로그 및 보안 감사 기록: 관련 법령(통신비밀보호법 등)에 따라 최대 3개월 보관 후 자동 파기</li>
          <li>비회원 투표 세션 식별 정보: 세션 만료 후 자동 삭제</li>
        </ul>
      </section>

      <section>
        <h2>5. 개인정보의 제3자 제공 및 처리 위탁</h2>
        <p>
          서비스는 원칙적으로 이용자의 개인정보를 외부에 판매하거나 무단으로 제3자에게 제공하지 않습니다. 다만 안정적인 서비스 운영을 위해 아래 인프라 및 분석 도구를 이용합니다.
        </p>
        <ul>
          <li><strong>인프라 및 호스팅:</strong> Railway(애플리케이션 및 데이터베이스 호스팅), Cloudflare(DNS·보안·CDN)</li>
          <li><strong>접속 통계 및 광고:</strong> Google Analytics, Google AdSense(이용자는 브라우저 쿠키 설정을 통해 맞춤형 광고 및 분석 쿠키를 거부할 수 있습니다.)</li>
        </ul>
      </section>

      <section>
        <h2>6. 이용자의 권리와 행사 방법</h2>
        <p>
          이용자는 언제든지 <Link href="/mypage/">마이페이지</Link>에서 본인의 계정 정보·관심대학을 조회하거나 수정할 수 있으며, 회원 탈퇴를 통해 개인정보의 삭제를 요청할 수 있습니다. Google 계정 연동 해제는 Google 계정 보안 설정에서도 언제든지 가능합니다.
        </p>
      </section>

      <section>
        <h2>7. 개인정보의 안전성 확보 조치</h2>
        <ul>
          <li>전 구간 HTTPS(TLS) 암호화 통신 적용</li>
          <li>비밀번호의 단방향 해시 암호화 저장 및 HttpOnly/SameSite 보안 쿠키 사용</li>
          <li>데이터베이스 접근 제어 및 내부 네트워크 격리 운영</li>
        </ul>
      </section>

      <section>
        <h2>8. 개인정보 보호 문의 및 개정 고지</h2>
        <p>
          개인정보 처리와 관련한 문의, 열람·정정·삭제 요청은 아래 연락처로 접수해 주시면 지체 없이 안내해 드립니다.
        </p>
        <ul>
          <li>서비스명: K-unirank (https://k-unirank.com)</li>
          <li>문의 이메일: <a href="mailto:support@k-unirank.com">support@k-unirank.com</a></li>
        </ul>
        <p>
          본 방침이 변경되는 경우 시행일 전 본 페이지를 통해 공지합니다.
        </p>
      </section>

      <footer className="legal-footer-nav">
        <Link href="/terms/" className="button">
          이용약관 보기 →
        </Link>
        <Link href="/" className="button">
          홈으로 돌아가기
        </Link>
      </footer>
    </article>
  );
}
