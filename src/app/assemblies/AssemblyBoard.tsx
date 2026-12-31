"use client";

import { useMemo, useCallback, useEffect, useRef, useState } from "react";
import { UniversityLogo } from "@/components/UniversityLogo";
import { Icon } from "@/components/Icon";
import assets from "@/lib/university-assets.json";
import { category, eventTime, sourceLabel, timeLabel, validEdition, type Feed, type RecordItem } from "@/lib/assemblies";
import { assemblyText } from "@/lib/i18n-assembly.mjs";
import type { SiteLocale } from "@/lib/i18n.mjs";
import s from "./board.module.css";

const groups = ["일정", "확인 중", "결과", "시국선언", "추진 중"] as const;
const headings = ["다가오는 학생총회", "결과 확인 중", "총회 결과", "시국선언", "학생총회 추진 현황"];
const aliases: Record<string,string> = {
  "한국외국어대학교":"외대 한국외대 HUFS", "서울과학기술대학교":"서울과기대 과기대",
  "포항공과대학교":"포스텍 포항공대 POSTECH", "울산과학기술원":"UNIST 유니스트",
  "서울시립대학교":"시립대", "이화여자대학교":"이대 이화여대", "성균관대학교":"성대 성균관대",
  "한국항공대학교":"항공대", "서울대학교":"서울대", "국립부경대학교":"부경대",
  "국립금오공과대학교":"금오공대", "한국기술교육대학교":"한기대 코리아텍",
  "국립경국대학교":"안동대", "국립한국해양대학교":"해양대 한국해양대",
  "서울여자대학교":"서울여대", "숙명여자대학교":"숙대 숙명여대", "성신여자대학교":"성신여대",
  "한국교원대학교":"교원대", "동아방송예술대학교":"동아방송대 동방예대",
};
const colors: Record<string,string> = {
  "고려대학교":"#8a1538", "연세대학교":"#003876", "서울대학교":"#173a88",
  "한양대학교":"#064985", "경희대학교":"#982139", "중앙대학교":"#005da5",
  "이화여자대학교":"#00664d", "서울과학기술대학교":"#9b2637", "서강대학교":"#a61d37",
  "포항공과대학교":"#bd2860", "동국대학교":"#d16d20", "한국외국어대학교":"#055269",
  "성균관대학교":"#297146", "건국대학교":"#026742", "경북대학교":"#b62133",
};
const digits = (n: number) => n.toLocaleString("ko-KR");
const normalize = (input: string) => input.toLowerCase().replace(/[\s·]/g, "");
const dayFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month:"long", day:"numeric", weekday:"short" });

function Entry({ item: e, now, locale }: { item: RecordItem; now: number; locale: SiteLocale }) {
  const t = (text: string) => assemblyText(text, locale);
  const group = category(e, now);
  const declaration = group === "시국선언";
  const state = e.stage ?? (e.provisional ? (group === "일정" ? "잠정 일정" : "개회 미확인")
    : group === "확인 중" ? (e.status === "개회" ? "개회 확인" : "소집 공지") : e.status);
  const logo = (e.campus && assets.find(x => x.name === e.school + " " + e.campus + "캠퍼스"))
    || assets.find(x => x.name === e.school || x.name === e.school + " 죽전캠퍼스");
  const v = e.votes;
  const stats = [
    ["표결 인원",v?.total],["찬성",v?.yes],["반대",v?.no],["기권",v?.abstain],["무효",v?.invalid],
    ["개회 인원",e.attendance],["개회 정족수",e.quorum],
  ] as const;
  return (
    <article className={s.entry} data-kind={group}>
      <div className={s.identity}>
        <div className={s.logo} aria-hidden="true" style={{ borderBottomColor: colors[e.school] }}>
          {declaration ? <span>“</span> : <UniversityLogo id={logo?.id} name={t(e.school)} size="small" />}
        </div>
        <div>
          <h3>{t(e.school)}</h3>
          {e.campus && <span className={s.campus}>{t(e.campus)}</span>}
        </div>
        <span className={s.tag} data-status={e.status} data-provisional={e.provisional}>{t(state)}</span>
      </div>
      <div className={s.info}>
        <div className={s.date}>
          {e.status === "추진" ? <strong>{t("일정 미정")}</strong> : <time dateTime={e.date + (e.time ? "T" + e.time + ":00+09:00" : "")}>
            {t(dayFormat.format(eventTime(e)))}{e.time && " " + e.time}
          </time>}
          {e.status !== "추진" && !e.provisional && t(timeLabel(e))}
        </div>
        {e.status === "추진" ? <div className={s.venue}>{t(`${dayFormat.format(eventTime(e))} 자료 기준`)}</div>
          : (e.venue || e.provisional) && <div className={s.venue}>{t(e.venue || "장소 미확인")}</div>}
      </div>
      <div className={s.detail}>
        {e.motion && <p className={s.motion}>{t(e.motion)}</p>}
        {(v || e.quorum || e.attendance) && (
          <dl className={s.stats}>
            {stats.map(([key,n],i) => n === undefined ? null :
              <div key={key}><dt>{t(key)}</dt><dd>{t(`${digits(n)}${i === 0 || i > 4 ? "명" : "표"}`)}</dd></div>)}
          </dl>
        )}
        {e.note && <p className={s.note}>{e.provisional && <strong className={s.unverified}>{t("원문 확인 전")}</strong>}{t(e.note)}</p>}
        <div className={s.links}>
          {e.sources.map(link =>
            <a key={link} href={link} target="_blank" rel="noopener noreferrer">
              {t(sourceLabel(link))} <span aria-hidden="true">↗</span>
            </a>)}
        </div>
      </div>
    </article>
  );
}

export default function AssemblyBoard({ initial, locale }: { initial: Feed; locale: SiteLocale }) {
  const t = (text: string) => assemblyText(text, locale);
  const [feed,setFeed] = useState(initial);
  const [busy,setBusy] = useState(initial.offline);
  const [query,setQuery] = useState("");
  const [tab,setTab] = useState<string>("전체");
  const current = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (current.current || document.hidden) return;
    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("/assemblies/feed/", { cache:"no-store", signal: controller.signal });
      if (!response.ok) throw new Error();
      const data: Feed = await response.json();
      if (!Number.isFinite(data.now) || typeof data.offline !== "boolean" || !validEdition(data.edition,data.now)) throw new Error();
      if (current.current === controller)
        setFeed(prev => data.edition.updatedAt >= prev.edition.updatedAt ? data : { ...prev, offline:true });
    } catch {
      if (current.current === controller)
        setFeed(prev => ({ ...prev, offline:true, now:Math.max(Date.now(),prev.now) }));
    } finally {
      clearTimeout(timeout);
      if (current.current === controller) { current.current = null; setBusy(false); }
    }
  }, []);
  useEffect(() => {
    void refresh();
    const ticker = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online",refresh);
    window.addEventListener("focus",refresh);
    window.addEventListener("pageshow",refresh);
    return () => {
      clearInterval(ticker);
      document.removeEventListener("visibilitychange",refresh);
      window.removeEventListener("online",refresh);
      window.removeEventListener("focus",refresh);
      window.removeEventListener("pageshow",refresh);
      current.current?.abort();
      current.current = null;
    };
  }, [refresh]);

  const { edition, now } = feed;
  const term = normalize(query);
  const searchKeys = useMemo(() => edition.events.map(e => {
    const fields = [e.school, e.campus ?? "", e.venue ?? ""];
    const localized = locale === "ko" ? [] : fields.map(value => assemblyText(value, locale));
    return normalize([...fields, aliases[e.school], ...localized].join(" "));
  }), [edition.events, locale]);
  const found = edition.events.filter((_, i) => searchKeys[i].includes(term));
  const sections = groups.map(key => found.filter(e => category(e, now) === key)
    .sort((a,b) => (key === "일정" ? 1 : -1) * (eventTime(a) - eventTime(b)) || a.school.localeCompare(b.school, "ko")));
  const count = new Set(edition.events.filter(e=>e.status !== "발표").map(e=>e.school)).size;
  const updated = edition.updatedAt;
  const visible = tab === "전체" ? found.length : sections[groups.findIndex(g=>g===tab)].length;
  return (
    <div className={s.board}>
      <header className={s.hero}>
        <div className={s.arc} aria-hidden="true" />
        <div className={s.eyebrow}>{t("2026 겨울")} <span/> {t("대학가 기록")}</div>
        <h1>{t("전국 대학")} <span>{t("학생총회·시국선언")}</span></h1>
        <p>{t(`조희대 대법원장 탄핵소추와 관련해 ${count}개 대학의 총회 추진 상황과 일정, 표결 결과, 학생단체의 선언을 모았습니다.`)}</p>
        <div className={s.updated}>
          <span>{t("자료 반영")} <time dateTime={updated}>{updated.slice(0,10).replaceAll("-",".")} {updated.slice(11,16)}</time> KST</span>
          <button onClick={refresh} disabled={busy} type="button">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2 7M20 4v7h-7" /></svg>
            {t(busy ? "확인 중" : "새로고침")}
          </button>
        </div>
      </header>
      <div role="status">
        {feed.offline && !busy && <p className={s.alert}>{t("새 자료에 연결할 수 없어 마지막으로 받은 기록을 표시합니다.")}</p>}
      </div>
      <div className={s.controls}>
        <div className={s.tabs} role="group" aria-label={t("기록 분류")}>
          {["전체",...groups].map((label,i) =>
            <button type="button" key={label} aria-pressed={tab === label} onClick={() => setTab(label)}>
              {t(label)}<strong>{i ? sections[i-1].length : found.length}</strong>
            </button>)}
        </div>
        <label className={s.search}>
          <Icon name="search" size={18}/>
          <input type="search" placeholder={t("대학, 캠퍼스, 장소 검색")} aria-label={t("대학, 캠퍼스, 장소 검색")}
            value={query} maxLength={60} onChange={evt => setQuery(evt.target.value)}/>
        </label>
      </div>
      <div className={s.context}>
        <span>{t("한국시간 기준 · 숫자는 기록 건수입니다.")}</span>
        <details>
          <summary>{t("집계 기준")}</summary>
          <p>{t("학생회 공지와 대학언론·언론사 보도를 우선합니다. 위키나 민간 집계에서만 확인한 내용은 ‘원문 확인 전’으로 표시합니다. 공동총회는 한 건, 캠퍼스별 별도 총회는 각각 한 건입니다. 학교나 재학생 전체의 입장을 뜻하지 않습니다.")}</p>
          <p>{t("일정은 소집일, 가결·부결·채택은 해당 안건의 표결일 기준입니다. 표결의 찬반은 표시된 안건에 대한 것입니다. 보도에서 확인하지 못한 항목은 생략했습니다. 일정은 변경될 수 있어 참석 전 총학생회 공지를 확인하세요.")}</p>
          <p>{t("화면을 보고 있는 동안 1분마다 새 자료를 확인합니다. 현장 상황이 보도되고 검증되기까지 시차가 있습니다.")}</p>
        </details>
      </div>
      {!visible && <div className={s.empty}><p>{t("이 조건에 맞는 기록이 없습니다.")}</p>
        <button type="button" onClick={() => {setQuery("");setTab("전체");}}>{t("전체 기록 보기")}</button></div>}
      {groups.map((key,i) => {
        if ((tab !== "전체" && tab !== key) || !sections[i].length) return null;
        const section = sections[i];
        const partial = tab === "전체" && !term && section.length > 5;
        return (
          <section key={key} className={s.section}>
            <h2>{t(headings[i])} <span>{section.length}</span></h2>
            {key === "일정" && section.some(e => e.provisional) && <p>{t("잠정 일정은 변경될 수 있습니다. 참석 전 학생회 공지에서 시간과 장소를 확인해 주세요.")}</p>}
            {key === "추진 중" && <p>{t("아직 소집 일정이 확정되지 않은 곳입니다. 표시한 날짜는 자료를 확인한 기준일입니다.")}</p>}
            {i === 1 && <p>{t("마지막으로 확인된 단계입니다. 소집 시각이 지나도 개회나 의결을 추정하지 않습니다.")}</p>}
            {i === 2 && <p>{t("찬반 표수는 각 대학이 표결한 안건을 기준으로 읽어 주세요.")}</p>}
            <div className={s.list}>
              {(partial ? section.slice(0,4) : section).map(item => <Entry key={item.id} item={item} now={now} locale={locale} />)}
              {partial && <button className={s.more} type="button" onClick={() => {
                setTab(key);
                document.querySelector("." + s.controls)?.scrollIntoView({block:"start"});
              }}>{t(`${headings[i]} ${section.length}건 모두 보기`)} <Icon name="arrow" size={16}/></button>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
