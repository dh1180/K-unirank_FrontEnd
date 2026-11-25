import Link from "next/link";
import type { Metadata } from "next";
import { localizedPageMetadata } from "@/lib/seo-server";

export async function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata(
    {
      ko: {
        title: "서비스 이용약관",
        description: "K-unirank 서비스 이용약관입니다. 대학 입시결과 조회, 내 점수 비교, AI 입결 검색, 대학 VS 투표 및 회원 서비스 이용 기준을 안내합니다.",
      },
      en: {
        title: "Terms of Service",
        description: "K-unirank Terms of Service for Korean university admissions data lookup, grade matching, rankings, AI search, and VS voting.",
      },
      ja: {
        title: "利用規約",
        description: "K-unirankのサービス利用規約です。韓国大学入試結果検索、成績比較、大学ランキング、AI検索、VS投票の利用条件をご案内します。",
      },
      zh: {
        title: "服务条款",
        description: "K-unirank 服务条款，说明韩国大学录取结果查询、成绩对比、大学排名、AI查分及VS投票等服务使用规范。",
      },
    },
    "/terms/",
  );
}

export default function TermsPage() {
  return (
    <article className="legal-doc">
      <header className="legal-header">
        <p className="eyebrow">TERMS OF SERVICE</p>
        <h1>서비스 이용약관</h1>
        <p className="legal-meta">시행일: 2026년 1월 1일 · 최종 업데이트: 2026년 11월 23일</p>
        <p>
          본 약관은 K-unirank(이하 &ldquo;서비스&rdquo;, 도메인: https://k-unirank.com)가 제공하는 대한민국 대학 입시결과 조회, 성적 비교, 대학 순위, AI 입결 검색 및 대학 VS 투표 서비스의 이용 조건과 절차, 이용자와 서비스 간의 권리·의무 및 책임사항을 규정합니다.
        </p>
      </header>

      <section>
        <h2>제1조 (목적 및 제공 서비스)</h2>
        <p>서비스는 이용자에게 다음의 기능을 제공합니다.</p>
        <ul>
          <li>대학·학과별 공식 공개 입시결과(50%·70% 컷, 모집인원, 경쟁률 등) 및 모집요강·반영기준 조회</li>
          <li>대학알리미 등 공공 공시 지표 기반 대학 비교 및 입결 순위</li>
          <li>사용자 성적 기반 학과 비교 및 관심대학 관리</li>
          <li>공식 모집요강 기반 AI 입결 질의응답 및 사용자 참여형 대학 VS 선호도 투표</li>
        </ul>
      </section>

      <section>
        <h2>제2조 (회원가입 및 소셜 로그인)</h2>
        <ul>
          <li>이용자는 일반 회원가입 또는 Google·카카오 등 외부 소셜 로그인(OAuth)을 통해 서비스에 가입할 수 있습니다.</li>
          <li>이용자는 타인의 계정을 도용하거나 허위 정보를 등록해서는 안 되며, 계정 관리 책임은 이용자 본인에게 있습니다.</li>
          <li>회원은 언제든지 서비스 내 <Link href="/mypage/">마이페이지</Link> 또는 문의를 통해 탈퇴할 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2>제3조 (입시 데이터 및 AI 응답에 대한 안내·면책)</h2>
        <ul>
          <li>서비스에 표시되는 입시결과, 모집요강, 공시 지표는 각 대학 입학처, 대입정보포털(어디가), 대학알리미 등 공식 공개 자료를 바탕으로 정리·제공됩니다.</li>
          <li>각 대학의 전형 변경, 정정 공고, 세부 반영 방식 차이 등에 따라 실제 원서접수 기준과 일부 차이가 발생할 수 있으므로, <strong>최종 지원 결정 전 반드시 해당 대학 입학처의 공식 모집요강 원문을 확인</strong>하시기 바랍니다.</li>
          <li>사용자 VS 투표 기반 선호도 랭킹은 이용자 참여 통계이며 공식 대학 평가가 아닙니다.</li>
          <li>서비스는 무료로 제공되는 정보의 참고 활용으로 인해 발생한 지원 결과에 대하여 법적 책임을 지지 않습니다.</li>
        </ul>
      </section>

      <section>
        <h2>제4조 (이용자의 의무 및 금지행위)</h2>
        <p>이용자는 서비스 이용 시 다음 행위를 해서는 안 됩니다.</p>
        <ul>
          <li>자동화 스크립트·봇을 이용한 대량 투표 조작, 비정상적 트래픽 유발 또는 서버 과부하 행위</li>
          <li>서비스의 보안 장치·인증 절차를 우회하거나 무단으로 데이터를 대량 복제·재배포하는 행위</li>
          <li>타인의 개인정보를 침해하거나 관련 법령 및 공서양속에 위반되는 행위</li>
        </ul>
        <p>
          위반 행위가 확인될 경우 서비스는 사전 통지 없이 이용 제한 또는 계정 정지 조치를 취할 수 있습니다.
        </p>
      </section>

      <section>
        <h2>제5조 (서비스의 변경 및 중단)</h2>
        <p>
          서비스는 시스템 점검, 서버 장애, 데이터 갱신, 운영상 필요에 따라 제공 내용의 전부 또는 일부를 변경하거나 일시 중단할 수 있습니다.
        </p>
      </section>

      <section>
        <h2>제6조 (지식재산권)</h2>
        <p>
          서비스가 제작한 UI, 소프트웨어, 편집물 및 브랜드에 관한 권리는 K-unirank에 귀속되며, 각 대학 입학처 및 공공기관의 원문 자료에 대한 저작권은 해당 원저작권자에게 귀속됩니다.
        </p>
      </section>

      <section>
        <h2>제7조 (약관의 개정 및 준거법)</h2>
        <p>
          본 약관은 관련 법령의 범위 내에서 개정될 수 있으며, 개정 시 본 페이지를 통해 공지합니다. 본 약관과 서비스 이용에 관한 분쟁은 대한민국 법령을 준거법으로 합니다.
        </p>
        <ul>
          <li>문의 이메일: <a href="mailto:support@k-unirank.com">support@k-unirank.com</a></li>
        </ul>
      </section>

      <footer className="legal-footer-nav">
        <Link href="/privacy/" className="button">
          개인정보처리방침 보기 →
        </Link>
        <Link href="/" className="button">
          홈으로 돌아가기
        </Link>
      </footer>
    </article>
  );
}
