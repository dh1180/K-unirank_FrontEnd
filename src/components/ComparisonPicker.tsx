"use client";

import {useState} from "react";
import Link from "next/link";
import type {Favorite} from "./MyPageClient";
import {comparisonHref} from "@/lib/dashboard.mjs";

export function ComparisonPicker({schools, initial}: {schools: Favorite[]; initial: number[]}) {
  const [ids, setIds] = useState(initial);
  const href = comparisonHref(ids);
  if (schools.length < 2) return <div className="space-empty">
    입결을 비교하려면 관심 대학을 2곳 이상 등록해 주세요.
    <Link className="button" href="/universities/">대학 둘러보기</Link>
  </div>;
  return <div className="space-picker">
    <div role="group" aria-label="비교할 관심 대학">
      {schools.map(school => <label key={school.id}>
        <input type="checkbox" checked={ids.includes(school.id)}
          disabled={ids.length >= 3 && !ids.includes(school.id)}
          onChange={event => setIds(event.target.checked
            ? [...ids, school.id] : ids.filter(id => id !== school.id))}/>
        {school.name}
      </label>)}
    </div>
    <div className="space-actions">
      <strong role="status">{ids.length} / 3 선택</strong>
      <button disabled={!ids.length} onClick={() => setIds([])}>초기화</button>
      {href ? <Link className="button primary" href={href}>선택한 대학 비교</Link>
        : <button disabled>선택한 대학 비교</button>}
    </div>
  </div>;
}
