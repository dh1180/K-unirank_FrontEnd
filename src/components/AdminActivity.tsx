"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminOverview } from "./AdminDashboard";

export function RefreshAdmin() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return <button className="button" disabled={pending} onClick={() => start(() => router.refresh())}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 4v6h-6M20 10a8 8 0 1 0 0 5"/>
    </svg>{pending ? "갱신 중" : "새로고침"}
  </button>;
}

const preferences = {votes: "대학 투표", members: "신규 가입", ai: "AI 요청"};
type Metric = keyof typeof preferences;
const n = (v: number) => v.toLocaleString("ko-KR");

export function AdminActivity({days}: {days: AdminOverview["activity"]}) {
  const [metric, setMetric] = useState<Metric>("votes");
  const [date, setDate] = useState("");
  const rows = [...days].sort((a,b) => a.day.localeCompare(b.day)).map(day => {
    const primary = Number(day[metric] ?? 0);
    const skipped = metric === "votes" ? Number(day.skips ?? 0) : 0;
    return {day: day.day, primary, skipped, total: primary + skipped};
  });
  const max = Math.max(1, ...rows.map(r => r.total));
  const active = rows.find(r => r.day === date) ?? rows[rows.length - 1];
  const unit = metric === "members" ? "명" : "건";
  const describe = (r: typeof rows[number]) => metric === "votes"
    ? "선호 선택 " + n(r.primary) + "건 · 건너뛰기 " + n(r.skipped) + "건"
    : preferences[metric] + " " + n(r.primary) + unit;
  return <section className="panel ops-activity">
    <div className="admin-section-heading">
      <h2>최근 7일 {preferences[metric]}</h2>
      <div className="ops-mode" role="group" aria-label="활동 지표">
        {(Object.keys(preferences) as Metric[]).map(key =>
          <button key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>{preferences[key]}</button>)}
      </div>
    </div>
    {!active ? <p className="admin-empty">조회할 활동 기록이 없습니다.</p> : <>
      <div className="ops-legend">
        <strong>{n(rows.reduce((v,r) => v + r.total, 0))}{unit}</strong>
        <span>{metric === "votes" ? "선택과 건너뛰기 합계" : preferences[metric] + " 합계"}</span>
      </div>
      <div className="ops-plot" role="group" aria-label="날짜별 상세 보기">
        {rows.map(r => <button key={r.day} aria-pressed={active.day === r.day}
          aria-label={r.day + " " + describe(r)} onClick={() => setDate(r.day)}>
          <span>{n(r.total)}</span>
          <span className="ops-bar">
            <i style={{height: r.skipped / max * 100 + "%"}}/>
            <i style={{height: r.primary / max * 100 + "%"}}/>
          </span>
          <span>{r.day.slice(5,10).replace("-", "/")}</span>
        </button>)}
      </div>
      <div className="ops-detail" aria-live="polite">
        <strong>{active.day.slice(5,10).replace("-", "/")}</strong>
        {metric === "votes" ? <>
          <span><i/>선호 선택 {n(active.primary)}건</span>
          <span><i/>건너뛰기 {n(active.skipped)}건</span>
        </> : <span><i/>{describe(active)}</span>}
      </div>
    </>}
  </section>;
}
