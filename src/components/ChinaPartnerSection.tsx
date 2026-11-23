"use client";

import { type FormEvent, useState } from "react";

export function ChinaPartnerSection({
  universityName,
  tripUrl,
  klookUrl,
}: {
  universityName: string;
  tripUrl?: string | null;
  klookUrl?: string | null;
}) {
  const [major, setMajor] = useState("");
  const [languageLevel, setLanguageLevel] = useState("TOPIK 3–4级");
  const [contact, setContact] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || done) return;
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/inquiry/study-korea", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          university: universityName,
          major,
          languageLevel,
          contact,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.detail === "string" ? data.detail : "提交失败，请稍后重试。",
        );
      }
      setDone(true);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "提交失败，请稍后重试。");
    } finally {
      setPending(false);
    }
  }

  const hasAffiliate = Boolean(tripUrl || klookUrl);

  return (
    <div className="cn-partner-box" data-no-translate="true">
      <div className="cn-partner-head">
        <div>
          <span className="cn-partner-pill">中国大陆专属服务</span>
          <h3>
            {hasAffiliate
              ? `免费获取 ${universityName} 留学申请评估 & 赴韩必备`
              : `免费获取 ${universityName} 留学申请评估`}
          </h3>
        </div>
      </div>

      <div className={`cn-partner-grid${hasAffiliate ? "" : " single-col"}`}>
        <div className="cn-lead-card">
          <h4>1对1 韩国留学免费咨询</h4>
          <p className="cn-lead-desc">
            留下您的意向专业与联系方式（微信/邮箱），合作留学顾问将为您提供申请条件评估与奖学金方案。
          </p>
          {done ? (
            <div className="cn-lead-done" role="status">
              已收到您的咨询申请！顾问将尽快通过您预留的微信/邮箱联系您。
            </div>
          ) : (
            <form className="cn-lead-form" onSubmit={onSubmit}>
              <input
                type="text"
                placeholder="意向专业（如：经营学、计算机）"
                maxLength={100}
                value={major}
                onChange={(e) => setMajor(e.target.value)}
              />
              <select
                aria-label="语言水平"
                value={languageLevel}
                onChange={(e) => setLanguageLevel(e.target.value)}
              >
                <option value="暂无语言成绩（考虑语学院）">暂无语言成绩（考虑语学院）</option>
                <option value="TOPIK 1–2级">TOPIK 1–2级</option>
                <option value="TOPIK 3–4级">TOPIK 3–4级</option>
                <option value="TOPIK 5–6级">TOPIK 5–6级</option>
                <option value="雅思 / 托福（全英文授课）">雅思 / 托福（全英文授课）</option>
              </select>
              <input
                type="text"
                required
                minLength={3}
                maxLength={120}
                placeholder="微信号或电子邮箱（必填）"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
              <button type="submit" className="button primary" disabled={pending}>
                {pending ? "提交中..." : "免费申请留学评估"}
              </button>
              {error && <p className="cn-lead-err" role="alert">{error}</p>}
            </form>
          )}
        </div>

        {hasAffiliate ? (
          <div className="cn-aff-col">
            {tripUrl ? (
              <a
                className="cn-aff-card"
                href={tripUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
              >
                <span className="cn-aff-tag">携程国际版 · Trip.com</span>
                <strong>赴韩机票与面试/开学住宿预订 ↗</strong>
                <p>支持支付宝 / 微信支付，中国大陆直连预订首尔·釜山高校周边酒店与机票。</p>
              </a>
            ) : null}
            {klookUrl ? (
              <a
                className="cn-aff-card"
                href={klookUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
              >
                <span className="cn-aff-tag">Klook 客路</span>
                <strong>韩国手机卡 / eSIM / 仁川机场接机 ↗</strong>
                <p>抵达韩国落地即用高速流量与机场直达交通，留学生入学必备。</p>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
