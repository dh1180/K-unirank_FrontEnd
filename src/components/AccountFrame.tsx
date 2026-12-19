import type { ReactNode } from "react";

export function AccountFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="account-frame">
      <div className="account-intro">
        <strong>나의 대학 탐색,<br/>이어서 시작하세요.</strong>
        <p>관심 대학과 학과를 저장하고<br/>공개 입결을 한곳에서 확인하세요.</p>
      </div>
      <section className="login-card">
        <h1>{title}</h1>
        {children}
      </section>
    </div>
  );
}
