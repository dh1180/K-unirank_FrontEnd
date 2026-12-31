// Exact UI copy for the assembly board. Preserve Korean record keys used by filters.
const labels = {
  "2026 겨울": ["Winter 2026", "2026年冬", "2026年冬季"],
  "대학가 기록": ["Campus archive", "大学の記録", "校园记录"],
  "전국 대학": ["Nationwide", "全国の大学の", "全国高校"],
  "학생총회·시국선언": ["Student Assemblies & Statements", "学生総会・時局声明", "学生大会与时局声明"],
  "전국 대학 학생총회·시국선언": ["Student Assemblies & Statements Across Korea", "全国の大学の学生総会・時局声明", "全国高校学生大会与时局声明"],
  "전국 대학 학생총회·시국선언 현황": ["Student Assemblies & Statements Across Korea", "全国の大学の学生総会・時局声明の状況", "全国高校学生大会与时局声明动态"],
  "조희대 대법원장 탄핵소추 관련 학생총회 일정과 의결 결과, 시국선언을 출처와 함께 확인하세요.": [
    "Find student assembly dates, votes and statements on the impeachment of Chief Justice Cho Hee-dae, with links to sources.",
    "趙喜大（チョ・ヒデ）大法院長の弾劾訴追をめぐる学生総会の日程、決議結果、時局声明を出典とともに掲載しています。",
    "查看有关韩国大法院院长赵喜大弹劾案的学生大会日程、表决结果和时局声明及其来源。"
  ],
  "일정과 표결 결과": ["Dates and votes", "日程と採決結果", "日程与表决结果"],
  "2026년 겨울, 대학가의 목소리를 기록합니다.": ["Voices from campuses across Korea, winter 2026", "2026年冬、大学の声を記録します。", "记录2026年冬季的校园之声。"],
  "조희대 대법원장 탄핵소추 관련": ["On the impeachment of Chief Justice Cho Hee-dae", "趙喜大大法院長の弾劾訴追をめぐる", "关于大法院院长赵喜大弹劾案的"],
  "대학별 일정과 표결 결과": ["Assembly dates and votes by university", "大学別の日程と採決結果", "各高校日程与表决结果"],
  "일정과 결과 보기": ["View dates and results", "日程と結果を見る", "查看日程和结果"],
  "오늘 하루 보지 않기": ["Hide for today", "今日は表示しない", "今天不再显示"],
  "닫기": ["Close", "閉じる", "关闭"],
  "조희대 대법원장 탄핵소추와 관련해": [
    "This archive covers student assemblies and statements on the impeachment of Chief Justice Cho Hee-dae at",
    "趙喜大（チョ・ヒデ）大法院長の弾劾訴追をめぐり、",
    "围绕韩国大法院院长赵喜大弹劾案，本页汇总了"
  ],
  "개 대학의 총회 추진 상황과 일정, 표결 결과, 학생단체의 선언을 모았습니다.": [
    " universities, including proposals, schedules, votes and statements by student groups.",
    "大学の総会の準備状況、日程、採決結果、学生団体の声明をまとめました。",
    "所高校的学生大会筹备情况、日程、表决结果及学生团体声明。"
  ],
  "자료 반영": ["Updated", "更新", "更新于"],
  "새로고침": ["Refresh", "更新", "刷新"],
  "새 자료에 연결할 수 없어 마지막으로 받은 기록을 표시합니다.": [
    "Unable to fetch updates. Showing the last available records.",
    "最新情報を取得できなかったため、前回取得した記録を表示しています。",
    "无法获取最新信息，当前显示上次获取的记录。"
  ],
  "기록 분류": ["Filter by category", "記録の分類", "记录分类"],
  "전체": ["All", "すべて", "全部"],
  "일정": ["Dates", "日程", "日程"],
  "확인 중": ["Checking", "確認中", "核实中"],
  "결과": ["Results", "結果", "结果"],
  "시국선언": ["Statements", "時局声明", "时局声明"],
  "추진 중": ["Planning", "準備中", "筹备中"],
  "다가오는 학생총회": ["Upcoming assemblies", "開催予定の学生総会", "即将举行的学生大会"],
  "결과 확인 중": ["Results pending", "結果を確認中", "结果待核实"],
  "총회 결과": ["Assembly results", "総会の結果", "大会结果"],
  "학생총회 추진 현황": ["Assemblies in planning", "学生総会の準備状況", "学生大会筹备进展"],
  "대학, 캠퍼스, 장소 검색": ["Search university, campus or venue", "大学・キャンパス・会場を検索", "搜索高校、校区或会场"],
  "한국시간 기준 · 숫자는 기록 건수입니다.": ["Korean time (KST) · Counts refer to records.", "韓国時間表示・数字は記録の件数です。", "时间为韩国时间，数字表示记录条数。"],
  "집계 기준": ["How records are counted", "集計基準", "统计标准"],
  "학생회 공지와 대학언론·언론사 보도를 우선합니다. 위키나 민간 집계에서만 확인한 내용은 ‘원문 확인 전’으로 표시합니다. 공동총회는 한 건, 캠퍼스별 별도 총회는 각각 한 건입니다. 학교나 재학생 전체의 입장을 뜻하지 않습니다.": [
    "We prioritize student council notices, campus media and news reports. Information found only on wikis or independent trackers is marked “Original unverified”. A joint assembly counts as one record. Separate assemblies on different campuses count individually. These records do not represent the views of the university or all its students.",
    "学生会の告知、学内メディアや報道機関の記事を優先します。ウィキや民間の集計でのみ確認できた情報には「原文未確認」と表示します。合同総会は1件、キャンパスごとに別々に開かれた総会は各1件と数えます。大学や在学生全員の見解を示すものではありません。",
    "优先采用学生会公告、校内媒体及新闻机构的报道。仅见于维基或民间统计的信息标为“原文待核实”。联合大会计为一条记录，各校区单独举行的大会分别计数。记录不代表校方或全体在校生的立场。"
  ],
  "일정은 소집일, 가결·부결·채택은 해당 안건의 표결일 기준입니다. 표결의 찬반은 표시된 안건에 대한 것입니다. 보도에서 확인하지 못한 항목은 생략했습니다. 일정은 변경될 수 있어 참석 전 총학생회 공지를 확인하세요.": [
    "Schedules show when assemblies are called to meet. Results show the date of the vote. Votes for or against refer to the motion shown. Details unconfirmed by reports are omitted. Dates may change. Check the student council notice before attending.",
    "日程には招集日、可決・否決・採択には議案の採決日を表示します。賛否は掲載された議案に対するものです。報道で確認できない項目は省略しました。日程が変更される場合があるため、参加前に総学生会の告知をご確認ください。",
    "日程按召集日期显示，表决结果按投票日期显示。赞成和反对均针对所列议案。报道中无法核实的项目已略去。日程可能变动，出席前请查看学生会公告。"
  ],
  "화면을 보고 있는 동안 1분마다 새 자료를 확인합니다. 현장 상황이 보도되고 검증되기까지 시차가 있습니다.": [
    "This page checks for updates every minute while open. Reporting and verification take time.",
    "この画面を表示中は1分ごとに更新を確認します。現地の状況の報道や確認には時間がかかります。",
    "浏览此页时，每分钟检查一次更新。现场情况的报道和核实需要时间。"
  ],
  "이 조건에 맞는 기록이 없습니다.": ["No matching records.", "条件に合う記録はありません。", "没有符合条件的记录。"],
  "전체 기록 보기": ["Show all records", "すべての記録を見る", "查看全部记录"],
  "잠정 일정은 변경될 수 있습니다. 참석 전 학생회 공지에서 시간과 장소를 확인해 주세요.": [
    "Tentative dates may change. Check the student council notice for the time and venue before attending.",
    "暫定日程は変更される場合があります。参加前に学生会の告知で日時と会場をご確認ください。",
    "暂定日程可能变动，出席前请查看学生会公告，确认时间和地点。"
  ],
  "아직 소집 일정이 확정되지 않은 곳입니다. 표시한 날짜는 자료를 확인한 기준일입니다.": [
    "These assemblies have no confirmed date. The date shown is when the information was checked.",
    "招集日程が未定の大学です。表示されている日付は情報を確認した日です。",
    "这些高校尚未确定召集日程。所列日期为信息核实日期。"
  ],
  "마지막으로 확인된 단계입니다. 소집 시각이 지나도 개회나 의결을 추정하지 않습니다.": [
    "This is the last confirmed status. A scheduled start time alone does not confirm that an assembly opened or voted.",
    "最後に確認できた段階を表示しています。招集時刻を過ぎても、開会や決議があったとはみなしません。",
    "此处显示最后核实的进展。即使已过召集时间，也不据此推定大会已召开或作出决议。"
  ],
  "찬반 표수는 각 대학이 표결한 안건을 기준으로 읽어 주세요.": [
    "Votes for and against refer to the specific motion at each university.",
    "賛成・反対の票数は各大学で採決された議案に対するものです。",
    "赞成和反对票数均针对各高校实际表决的议案。"
  ],
  "건 모두 보기": [" in total · View all", "件をすべて見る", "条，查看全部"],
  "잠정 일정": ["Tentative", "暫定日程", "暂定日程"],
  "개회 미확인": ["Unconfirmed", "開会未確認", "开会待核实"],
  "개회 확인": ["Opened", "開会確認済み", "已开会"],
  "소집 공지": ["Notice issued", "招集告知", "已发通知"],
  "표결 인원": ["Voters", "投票者数", "投票人数"],
  "찬성": ["For", "賛成", "赞成"],
  "반대": ["Against", "反対", "反对"],
  "기권": ["Abstained", "棄権", "弃权"],
  "무효": ["Invalid", "無効", "无效"],
  "개회 인원": ["Attendance", "出席者数", "出席人数"],
  "개회 정족수": ["Quorum", "開会定足数", "开会法定人数"],
  "일정 미정": ["Date pending", "日程未定", "日期待定"],
  "장소 미확인": ["Venue unconfirmed", "会場未確認", "地点待核实"],
  "원문 확인 전": ["Original unverified", "原文未確認", "原文待核实"],
  "자료 기준": [" report", "時点の情報", "资料"],
  "예정": ["Scheduled", "開催予定", "已排期"],
  "개회": ["Opened", "開会", "开会"],
  "가결": ["Passed", "可決", "通过"],
  "채택": ["Adopted", "採択", "采纳"],
  "부결": ["Rejected", "否決", "否决"],
  "무산": ["Not held", "不成立", "未能召开"],
  "취소": ["Canceled", "中止", "取消"],
  "연기": ["Postponed", "延期", "延期"],
  "발표": ["Issued", "発表", "发布"],
  "추진": ["Planning", "準備中", "筹备中"],
  "연서명": ["Petition", "署名活動", "联署"],
  "수요조사": ["Survey", "意向調査", "意向调查"],
  "소집 요청": ["Requested", "招集要請", "请求召集"],
  "논의": ["Discussion", "協議中", "讨论中"],
  "일정 조율": ["Scheduling", "日程調整", "协调日程"],
  "잠정": ["Tentative", "暫定", "暂定"],
  "소집": ["Call to meet", "招集", "召集"],
  "표결": ["Vote", "採決", "表决"],
  "당초 예정": ["Original date", "当初の予定", "原定日期"],
  "명": [" people", "名", "人"],
  "표": [" votes", "票", "票"],
};

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const heroStart = "조희대 대법원장 탄핵소추와 관련해";
const heroEnd = "개 대학의 총회 추진 상황과 일정, 표결 결과, 학생단체의 선언을 모았습니다.";

export function translateAssemblyUI(value, locale) {
  const lang = ["en", "ja", "zh"].indexOf(locale);
  if (lang < 0) return null;
  if (Object.hasOwn(labels, value)) return labels[value][lang];

  const title = value.match(/^(전국 대학 학생총회·시국선언 현황)(\s*[|·–-].*)$/);
  if (title) return labels[title[1]][lang] + title[2];

  const lead = value.match(/^조희대 대법원장 탄핵소추와 관련해\s*([\d,]+)개 대학의 총회 추진 상황과 일정, 표결 결과, 학생단체의 선언을 모았습니다\.$/);
  if (lead) {
    const n = lead[1];
    if (locale === "en") return `Track proposals, dates, votes and student statements on the impeachment of Chief Justice Cho Hee-dae across ${n} universities.`;
    return labels[heroStart][lang] + n + labels[heroEnd][lang];
  }
  const more = value.match(/^(다가오는 학생총회|결과 확인 중|총회 결과|시국선언|학생총회 추진 현황)\s*([\d,]+)건 모두 보기$/);
  if (more) {
    const heading = labels[more[1]][lang];
    const n = more[2];
    return [`${heading} · View all ${n}`, `${heading}（全${n}件）を見る`, `${heading} · 查看全部${n}条`][lang];
  }

  // Korean Intl.DateTimeFormat emits a Korean weekday in parentheses. Keep the
  // source weekday and clock so the viewer's local time zone cannot change them.
  const date = value.match(/^(1[0-2]|[1-9])월\s*(3[01]|[12]\d|[1-9])일\s*\(([일월화수목금토])\)(\s+\d{2}:\d{2})?(\s*자료 기준)?$/);
  if (date) {
    const [, month, day, weekday, time = "", asOf] = date;
    const i = "일월화수목금토".indexOf(weekday);
    const formatted = [
      `${dayNames[i]}, ${monthNames[Number(month) - 1]} ${day}`,
      `${month}月${day}日（${"日月火水木金土"[i]}）`,
      `${month}月${day}日（周${"日一二三四五六"[i]}）`,
    ][lang] + time;
    if (!asOf) return formatted;
    return [`As of ${formatted}`, `${formatted}時点`, `截至${formatted}`][lang];
  }
  const count = value.match(/^([\d,]+)(명|표)$/);
  if (count) {
    const [, n, unit] = count;
    if (locale === "en" && n === "1") return unit === "명" ? "1 person" : "1 vote";
    return n + labels[unit][lang];
  }
  return null;
}
