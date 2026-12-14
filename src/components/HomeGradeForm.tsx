"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";

export function HomeGradeForm() {
  const [track, setTrack] = useState("student");
  return (
    <form
      data-ga-submit="home_grade_compare"
      action="/admissions/compare/"
      method="get"
    >
      <div className="match-fields">
        <label>
          내 평균등급
          <input
            name="grade"
            aria-label="내 평균등급"
            type="number"
            min="1"
            max="9"
            step="0.01"
            required
            placeholder="예: 3.50"
          />
        </label>
        <label>
          전형
          <select
            name="track"
            aria-label="전형"
            value={track}
            onChange={(event) => setTrack(event.target.value)}
          >
            <option value="student">학생부교과</option>
            <option value="holistic">학생부종합</option>
          </select>
        </label>
      </div>
      <button className="button dark" type="submit">
        내 점수로 학과 찾기 <Icon name="arrow" size={18} />
      </button>
      <div className="match-presets" aria-label="빠른 등급 선택">
        {["2.0", "2.5", "3.0", "3.5", "4.0"].map((g) => (
          <Link
            key={g}
            href={`/admissions/compare/?grade=${g}&track=${track}#comparison-results`}
          >
            {`${g}등급`}
          </Link>
        ))}
      </div>
    </form>
  );
}
