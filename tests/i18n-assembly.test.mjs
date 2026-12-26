import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assemblyText } from "../src/lib/i18n-assembly.mjs";
import { translateText } from "../src/lib/i18n-phrases.mjs";
import { localizePath } from "../src/lib/i18n.mjs";

const seed = JSON.parse(readFileSync(new URL("../src/data/assemblies.json", import.meta.url), "utf8"));
const board = readFileSync(new URL("../src/app/assemblies/AssemblyBoard.tsx", import.meta.url), "utf8");
const labels = [...board.matchAll(/\bt\("([^"]+)"\)/g)].map(m => m[1]);

for (const lang of ["en", "ja", "zh"]) {
  test(lang + " assembly copy, records, dates and counts", () => {
    assert.equal(localizePath("/assemblies/", lang), "/" + lang + "/assemblies/");
    assert.equal(localizePath("/universities/foundations/", lang), "/" + lang + "/universities/foundations/");
    const fields = seed.events.flatMap(e => [e.school, e.campus, e.stage, e.status, e.note, e.venue, e.motion]);
    assert.ok(labels.length > 15);
    for (const source of [...labels, ...fields, "12월 28일 (월) 자료 기준", "가결", "표결 인원",
        "다가오는 학생총회 76건 모두 보기", "연합뉴스", "원문 확인 전", "1,004명", "2표",
        "조희대 대법원장 탄핵소추와 관련해 112개 대학의 총회 추진 상황과 일정, 표결 결과, 학생단체의 선언을 모았습니다."]) {
      if (!source) continue;
      assert.equal(assemblyText(source, "ko"), source);
      const value = assemblyText(source, lang);
      assert.ok(value && !/[가-힣]/.test(value), lang + " / " + source);
    }
    assert.ok(assemblyText("1,004명", lang).includes("1,004"));
    assert.notEqual(assemblyText("가결", lang), assemblyText("부결", lang));
  });

  test(lang + " navigation, forms, rankings, voting and error states", () => {
    for (const source of ["주요 메뉴", "내 계정", "내 점수로 대학 찾기", "점수와 모든 검색 조건 지우기", "학생부교과 70% 컷",
      "전국 대학 학생총회·시국선언", "질문을 입력해 주세요.", "3.5등급 (상위)", "서울대학교 비교에서 제외",
      "오늘 하루 보지 않기", "선호 선택 5건 · 건너뛰기 3건"]) {
      assert.equal(translateText(source, "ko"), source);
      const value = translateText(source, lang);
      assert.ok(value && !/[가-힣]/.test(value), lang + " / " + source);
    }
  });
}

test("assembly counts use people and votes independently of admissions", () => {
  assert.equal(assemblyText("430명", "en"), "430 people");
  assert.equal(assemblyText("1표", "en"), "1 vote");
  assert.notEqual(translateText("430명", "en"), "430 people");
});
