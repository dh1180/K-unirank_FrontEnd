"use client";

import Link from "next/link";
import {memberReturnPath} from "@/lib/member-return.mjs";
import { type FormEvent, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginClient({
  kakao,
  google = false,
}: {
  kakao: boolean;
  google?: boolean;
}) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [next, setNext] = useState("/mypage/");
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setNext(memberReturnPath(query.get("next")));
    const errors: Record<string, string> = {
      cancelled: "소셜 로그인이 취소되었습니다. 다시 시도할 수 있어요.",
      expired: "로그인 요청이 만료되었습니다. 로그인 버튼을 다시 눌러 주세요.",
      consent: "프로필과 이메일 정보 제공에 동의해 주세요.",
      duplicate_email: "이미 같은 이메일로 가입된 계정이 있습니다. 기존에 사용하신 로그인 방식(카카오·Google·일반 아이디)으로 로그인해 주세요.",
      unavailable: "소셜 로그인을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
    setError(errors[query.get("oauthError") || ""] || "");
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/member/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = data && typeof data === "object" && "detail" in data
          ? (data as { detail?: unknown }).detail : undefined;
        throw new Error(typeof detail === "string" ? detail : "로그인하지 못했습니다.");
      }
      setPassword("");
      window.dispatchEvent(new Event("member-change"));
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(memberReturnPath(next));
      router.refresh();
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "로그인하지 못했습니다.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="login-layout">
      <section className="login-intro">
        <p className="eyebrow">YOUR NEXT CAMPUS</p><h1>나의 대학 탐색,<br/>이어서 시작하세요.</h1>
        <p>관심 대학과 학과를 저장하고<br/>공개 입결을 한곳에서 확인하세요.</p>
        <div className="login-features"><span>관심 대학 모아보기</span><span>학과별 입결 바로가기</span><span>기존 계정 그대로</span></div>
      </section>
      <section className="panel login-card">
        <p className="eyebrow">WELCOME BACK</p><h2>로그인</h2><p>{kakao || google ? "소셜 계정 또는 기존 아이디로 로그인하세요." : "기존 K-unirank 아이디로 로그인하세요."}</p>
        {error && (
          <div role="alert" className="login-alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}
        {(kakao || google) && <div className="social-login">
          {google && (
            <a className="google-login" href={`/oauth2/authorization/google/?next=${encodeURIComponent(next)}`}>
              <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.09A12 12 0 0 0 12 24Z"/>
                <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.09Z"/>
                <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.09c.94-2.84 3.59-4.95 6.71-4.95Z"/>
              </svg>
              Google로 로그인
            </a>
          )}
          {kakao && (
            <a className="kakao-login" href={`/oauth2/authorization/kakao/?next=${encodeURIComponent(next)}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.78 1.77 5.23 4.45 6.67l-1.13 4.14a.3.3 0 0 0 .45.33l4.87-3.23c.45.06.9.09 1.36.09 5.52 0 10-3.58 10-8s-4.48-8-10-8Z"/></svg>
              카카오 로그인
            </a>
          )}
          <div className="login-divider">또는 기존 아이디로 로그인</div>
        </div>}
        <form className="member-form" onSubmit={submit}>
          <label htmlFor="account-id">아이디</label>
          <input id="account-id" type="text" autoComplete="username" maxLength={150}
                 required value={username} onChange={e => setUsername(e.target.value)} />
          <label htmlFor="account-password">비밀번호</label>
          <input id="account-password" type="password" autoComplete="current-password"
                 required maxLength={256} value={password} onChange={e => setPassword(e.target.value)} />
          <button className="button primary" disabled={pending} type="submit">
            {pending ? "인증 중..." : "로그인"}
          </button>
        </form>
        <p className="help">공용 컴퓨터에서는 이용 후 로그아웃해 주세요.</p>
        <p><Link className="button" href="/register/">새 계정 만들기 →</Link></p>
        <p><Link href="/universities/">로그인 없이 대학 둘러보기 →</Link></p>
      </section>
    </div>
  );
}
