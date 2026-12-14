import Link from "next/link";
import { Icon } from "@/components/Icon";

export function WorkspaceGate({ admin = false, denied = false, unavailable = false }: {
  admin?: boolean; denied?: boolean; unavailable?: boolean;
}) {
  const home = admin ? "/admin/" : "/mypage/";
  const login = "/login/?next=" + encodeURIComponent(home);
  return (
    <section className={`workspace-gate ${admin ? "ops" : "personal"}`}>
      <span className="gate-icon"><Icon name={admin ? "chart" : "book"} size={27}/></span>
      <p className="space-label">{admin ? "ADMIN CONSOLE" : "MY CAMPUS"}</p>
      <h1>{denied ? "관리자 권한이 필요합니다" : admin ? "관리자 페이지" : "마이페이지"}</h1>
      <p>{unavailable ? "정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
        : denied ? "이 계정으로는 운영 정보를 조회할 수 없습니다."
        : admin ? "관리자 계정으로 로그인해 서비스 상태와 이용 현황을 확인하세요."
        : "관심 대학과 학과를 모아두고, 최대 세 대학의 입결을 한눈에 비교해 보세요."}</p>
      <div className="gate-links">
        {unavailable ? <a className="button primary" href={home}>다시 시도</a>
          : denied ? <Link className="button primary" href="/mypage/">내 마이페이지로 이동</Link>
          : <Link className="button primary" href={login}>{admin ? "관리자 계정으로 로그인" : "로그인하고 관심 목록 보기"} <Icon name="arrow" size={16}/></Link>}
        <Link className="button" href={admin ? "/" : "/universities/"}>{admin ? "홈으로" : "대학 둘러보기"}</Link>
      </div>
    </section>
  );
}
