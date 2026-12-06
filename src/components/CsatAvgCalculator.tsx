"use client";

import { useState } from "react";

export function CsatAvgCalculator({ inputId = "grade" }: { inputId?: string }) {
  const [open, setOpen] = useState(false);
  const [kor, setKor] = useState("");
  const [math, setMath] = useState("");
  const [inq1, setInq1] = useState("");
  const [inq2, setInq2] = useState("");

  const nums = () => {
    const k = Number.parseFloat(kor);
    const m = Number.parseFloat(math);
    const i1 = Number.parseFloat(inq1);
    const i2 = Number.parseFloat(inq2);
    const parts: number[] = [];
    if (Number.isFinite(k) && k >= 0 && k <= 100) parts.push(k);
    if (Number.isFinite(m) && m >= 0 && m <= 100) parts.push(m);
    const inqs = [i1, i2].filter((v) => Number.isFinite(v) && v >= 0 && v <= 100);
    if (inqs.length === 2) parts.push((inqs[0] + inqs[1]) / 2);
    else if (inqs.length === 1) parts.push(inqs[0]);
    if (!parts.length) return null;
    return Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) / 100;
  };

  const computed = nums();

  return (
    <div className={`csat-calc-wrap ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className={`csat-calc-toggle ${open ? "is-open" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
      >
        <span className="csat-calc-icon" aria-hidden="true">🧮</span>
        <span>{open ? "국·수·탐 평균 계산기 닫기" : "국·수·탐 백분위로 평균 자동 계산하기"}</span>
        <span className="csat-calc-chevron" aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div className="csat-calc-panel">
          <div className="csat-calc-inputs">
            <label className="csat-calc-field">
              <span>국어 백분위</span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={kor}
                onChange={(e) => setKor(e.target.value)}
                placeholder="예: 88"
              />
            </label>
            <label className="csat-calc-field">
              <span>수학 백분위</span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={math}
                onChange={(e) => setMath(e.target.value)}
                placeholder="예: 84"
              />
            </label>
            <label className="csat-calc-field">
              <span>탐구1 백분위</span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={inq1}
                onChange={(e) => setInq1(e.target.value)}
                placeholder="예: 86"
              />
            </label>
            <label className="csat-calc-field">
              <span>탐구2 <em>(선택)</em></span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={inq2}
                onChange={(e) => setInq2(e.target.value)}
                placeholder="예: 82"
              />
            </label>
          </div>
          <div className="csat-calc-footer">
            <p className="csat-calc-result">
              계산된 단순 평균 백분위{" "}
              <strong className={computed != null ? "has-val" : ""}>
                {computed != null ? `${computed.toFixed(2)}` : "과목 백분위를 입력해 주세요"}
              </strong>
            </p>
            <button
              type="button"
              className="button primary csat-apply-btn"
              disabled={computed == null}
              onClick={() => {
                if (computed == null) return;
                const el = document.getElementById(inputId) as HTMLInputElement | null;
                if (el) {
                  el.value = computed.toFixed(2);
                  el.focus();
                }
                setOpen(false);
              }}
            >
              평균 백분위 적용하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
