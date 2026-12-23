"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { Icon } from "@/components/Icon";
import styles from "./AssemblyNotice.module.css";

const archivePath = "/assemblies/";
const seenKey = "kunirank:assemblies:2026:seen";
const hiddenKey = "kunirank:assemblies:2026:hidden-day";
const endTime = Date.parse("2027-01-01T00:00:00+09:00");
let shownInTab = false;

function todayInKorea() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function CampusIllustration() {
  return (
    <svg className={styles.campus} viewBox="0 0 440 128" fill="none" stroke="currentColor"
      strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g opacity=".35">
        <path d="M0 72 20 68 40 70 82 55 99 61 126 54 156 68 181 66 206 76M257 66 280 53 294 56 339 36 370 48 389 45 440 65" />
        <path d="M0 89 33 79 61 82 92 73 111 76M318 71 371 59 384 62 409 54 440 57" />
        <circle cx="114" cy="46" r="24" />
      </g>
      <circle cx="114" cy="46" r="18" fill="currentColor" fillOpacity=".12" strokeWidth=".8" />
      <path opacity=".8" d="M67 43h38m-18 5h11m207-26h26m-18-4h9M45 28h8m-4-4v8m227-5h6m-3-3v6m102-9h8m-4-4v8" />
      <path d="M220 4v9m0-9q6-4 14 0l-3 2 3 3q-8-3-14 0" />
      <path d="M207 44V23h26v21m-29-21 16-10 16 10zm3 3h26" />
      <circle cx="220" cy="35" r="6.5" />
      <path d="M220 31v4l3 2" />
      <g strokeWidth=".85">
        {[1, -1].map((direction) => (
          <g key={direction} transform={direction === 1 ? undefined : "translate(440 0) scale(-1 1)"}>
            <path fill="#141a20" d="M81 111V78l13-16h19l7-12h63v61z" />
            <path d="M81 78h26l13-16h50m-87 19h23m3-16h61m-61 46V68h63m-63 25h61M81 99h26m-29 12h94" />
            {[0, 1, 2, 3, 4].map((column) => (
              <path key={column} transform={`translate(${column * 11} 0)`}
                d="M116 89V74h5v15zm0 18V97h5v10zM116 79h5" />
            ))}
            <path d="M88 96V85h4v11zm10 0V85h4v11zM116 58h55" />
            {[24, 55, 75].map((x, i) => (
              <g key={x} transform={`translate(${x} 111) scale(${[0.65, 1, 0.78][i]})`}>
                <path fill="#141a20" d="M0-51Q-18-8 0-8 18-8 0-51Z" />
                <path d="M0 0v-35m0 17-4-6m4 3 4-7" />
              </g>
            ))}
          </g>
        ))}
      </g>
      <path fill="#141a20" d="M164 62 220 39 276 62v4H164z" />
      <path d="m177 60 43-17 43 17zm-13 2h112M170 66v4h100v-4" />
      <circle cx="220" cy="53" r="3" />
      {[173, 190, 207, 227, 244, 261].map((x) => (
        <path key={x} transform={`translate(${x} 70)`} d="M0 0v3h8V0M2 3 1 34h6L6 3M0 37v-3h8v3" />
      ))}
      <path d="M216 107V89a4 4 0 0 1 8 0v18M169 111v-4h102v4m-106 4v-4h110v4m-114 4v-4h118v4m-128 0h138M7 111h153m120 0h153M46 115h84m180 0h84m-222 9h96" />
    </svg>
  );
}

export function AssemblyNotice() {
  const dialog = useRef<HTMLDialogElement>(null);
  const banner = useRef<HTMLAnchorElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const modal = dialog.current;
    if (!modal?.showModal || shownInTab || document.documentElement.dataset.siteLocale !== "ko") return;

    // Defer until the route has settled, including React's development remount.
    const frame = requestAnimationFrame(() => {
      const { pathname, search, hash } = window.location;
      if (pathname !== "/" || search || hash || Date.now() >= endTime || modal.open) return;
      try {
        if (sessionStorage.getItem(seenKey) || localStorage.getItem(hiddenKey) === todayInKorea()) return;
      } catch {
        // Storage may be disabled. Keep dismissal working for this document.
      }
      modal.showModal();
      shownInTab = true;
      try {
        sessionStorage.setItem(seenKey, "1");
      } catch {
        // The in-memory flag still prevents repeated popups on navigation.
      }
    });
    const close = () => modal.close();
    window.addEventListener("pagehide", close);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pagehide", close);
      close();
    };
  }, []);

  function hideToday() {
    try {
      localStorage.setItem(hiddenKey, todayInKorea());
    } catch {
      // Closing should never depend on the browser accepting a storage write.
    }
    dialog.current?.close();
  }

  return (
    <>
      <Link href={archivePath} prefetch={false} ref={banner} className={styles.banner}>
        <span className={styles.edition}>2026 겨울</span>
        <strong>전국 대학 학생총회·시국선언</strong>
        <span className={styles.more}>일정과 표결 결과</span>
        <Icon name="arrow" size={18} />
      </Link>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={() => {
          // A first-visit dialog often has no previously focused control.
          if (document.activeElement === document.body) banner.current?.focus({ preventScroll: true });
        }}
      >
        <div className={styles.panel}>
          <button type="button" className={styles.close} aria-label="닫기" onClick={() => dialog.current?.close()}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <p className={styles.kicker}>2026년 겨울, 대학가의 목소리를 기록합니다.</p>
          <h2 className={styles.title} id={titleId}>전국 대학<br />학생총회·시국선언</h2>
          <p className={styles.summary} id={descriptionId}>
            조희대 대법원장 탄핵소추 관련<br />대학별 일정과 표결 결과
          </p>
          <CampusIllustration />
          <Link href={archivePath} prefetch={false} className={styles.action} onClick={() => dialog.current?.close()}>
            일정과 결과 보기 <Icon name="arrow" size={19} />
          </Link>
          <button type="button" className={styles.hideToday} onClick={hideToday}>오늘 하루 보지 않기</button>
        </div>
      </dialog>
    </>
  );
}
