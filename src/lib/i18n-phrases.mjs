import { translateAssemblyUI } from "./i18n-assembly-ui.mjs";
import { translateAccountUI } from "./i18n-account-ui.mjs";
import { translateAdmissionsUI } from "./i18n-admissions-ui.mjs";
import { replaceUniversityNamesInText } from "./i18n-universities.mjs";
import { EXTRA_UI_PHRASES } from "./i18n-extra-phrases.mjs";
import { DB_TOP_TERMS } from "./i18n-db-top.mjs";

/**
 * Comprehensive UI phrase dictionary for K-unirank (en / ja / zh).
 * Covers all static UI labels, headings, descriptions, buttons, filters, notices, and errors.
 */
export const FULL_UI_PHRASES = {
  ...EXTRA_UI_PHRASES,
  // Navigation & Global
  "입결 찾기": { en: "Admissions", ja: "入試結果", zh: "录取分数" },
  "내 점수": { en: "My Score", ja: "成績比較", zh: "成绩对比" },
  "대학": { en: "Universities", ja: "大学一覧", zh: "大学列表" },
  "대학 순위": { en: "Rankings", ja: "大学順位", zh: "大学排名" },
  "AI 입결": { en: "AI Search", ja: "AI検索", zh: "AI查询" },
  "대학 투표": { en: "VS Vote", ja: "大学投票", zh: "大学投票" },
  "마이페이지": { en: "My Page", ja: "マイページ", zh: "我的主页" },
  "관리자": { en: "Admin", ja: "管理者", zh: "管理员" },
  "로그인": { en: "Sign In", ja: "ログイン", zh: "登录" },
  "로그아웃": { en: "Sign Out", ja: "ログアウト", zh: "退出登录" },
  "회원가입": { en: "Sign Up", ja: "新規登録", zh: "注册" },
  "검색": { en: "Search", ja: "検索", zh: "搜索" },
  "조회": { en: "Apply", ja: "照会", zh: "查询" },
  "적용": { en: "Apply", ja: "適用", zh: "应用" },
  "이전": { en: "Prev", ja: "前へ", zh: "上一页" },
  "다음": { en: "Next", ja: "次へ", zh: "下一页" },
  "접기": { en: "Collapse", ja: "閉じる", zh: "收起" },
  "보기": { en: "View", ja: "見る", zh: "查看" },
  "상세 보기": { en: "View Details", ja: "詳細を見る", zh: "查看详情" },
  "다시 시도": { en: "Retry", ja: "再試行", zh: "重试" },
  "다시 확인하기": { en: "Check Again", ja: "再確認", zh: "重新检查" },
  "새로고침 ↻": { en: "Refresh ↻", ja: "更新 ↻", zh: "刷新 ↻" },
  "조건 초기화 ↻": { en: "Reset Filters ↻", ja: "条件をリセット ↻", zh: "重置筛选 ↻" },
  "맨 위로 이동": { en: "Back to Top", ja: "トップへ戻る", zh: "返回顶部" },
  "완료": { en: "Done", ja: "完了", zh: "完成" },
  "불러오는 중...": { en: "Loading...", ja: "読み込み中...", zh: "加载中..." },
  "광고": { en: "Ad", ja: "広告", zh: "广告" },

  // Home & Explore Tabs
  "내 점수로 학과 찾기": { en: "Find Majors by Score", ja: "成績で学科を探す", zh: "按成绩查专业" },
  "내 점수 학과 찾기": { en: "Find Majors by Score", ja: "成績で学科検索", zh: "按成绩查专业" },
  "내 점수로 학과 찾기 ↗": { en: "Find Majors by Score ↗", ja: "成績で学科を探す ↗", zh: "按成绩查专业 ↗" },
  "내 점수로 직접 찾기 →": { en: "Search by My Score →", ja: "自分の成績で探す →", zh: "按我的成绩查询 →" },
  "내신 등급과 50%·70% 컷을 시각화로 바로 비교": {
    en: "Compare your GPA against official 50% and 70% cutoffs visually",
    ja: "内申等級と50%・70%カットを視覚的に比較",
    zh: "直观对比您的内申等级与官方50%·70%录取线",
  },
  "AI 입결 질문": { en: "AI Admissions Q&A", ja: "AI入試質問", zh: "AI录取问答" },
  "AI 입결 검색": { en: "AI Admissions Search", ja: "AI入試検索", zh: "AI录取查询" },
  "대학군·학과·모집요강까지 자연어로 빠르게 탐색": {
    en: "Ask in natural language about universities, majors, and admission guidelines",
    ja: "大学群・学科・募集要項まで自然言語で素早く検索",
    zh: "用自然语言快速查询大学群、专业与招生简章",
  },
  "대학 입결·공시 순위": { en: "University Rankings", ja: "大学入試・公示順位", zh: "大学录取与公示排名" },
  "입결·선호도·취업률·등록금 7종 지표 비교": {
    en: "Compare 7 indicators: cutoffs, preference, employment, tuition & more",
    ja: "入試順位・選好度・就職率・学費など7指標を比較",
    zh: "对比录取线、偏好度、就业率、学费等7项指标",
  },
  "대학 VS 투표": { en: "University VS Vote", ja: "大学VS投票", zh: "大学VS投票" },
  "두 대학 중 선호 선택하고 나만의 TOP10 만들기": {
    en: "Pick between two universities and build your personal TOP 10",
    ja: "2校を比較投票して自分だけのTOP10を作成",
    zh: "两校对决投票，生成你的专属韩国大学TOP 10",
  },
  "궁금한 대학, 더 자세히": { en: "Explore Universities in Detail", ja: "気になる大学を詳しく見る", zh: "深入了解韩国大学" },
  "전체 대학 보기 →": { en: "View All Universities →", ja: "全大学を見る →", zh: "查看全部大学 →" },
  "전체 대학 보기": { en: "View All Universities", ja: "全大学を見る", zh: "查看全部大学" },
  "대학 선택을 위한 데이터 가이드": {
    en: "DATA GUIDE FOR KOREAN UNIVERSITIES",
    ja: "韓国大学選びのデータガイド",
    zh: "韩国大学择校官方数据指南",
  },
  "궁금한 대학부터,": {
    en: "From universities you love,",
    ja: "気になる大学から、",
    zh: "从心仪的韩国大学，",
  },
  "대학·학과별 입결을 찾고, 내 점수와 비교해 보세요.": {
    en: "Search university & major cutoffs and compare with your score.",
    ja: "大学・学科別の入試結果を検索し、自分の成績と比較できます。",
    zh: "查询各大学与专业录取线，并与您的成绩直观对比。",
  },
  "공개된 입시 결과와 원문 출처를 한곳에 모았어요.": {
    en: "All official admission results and original sources in one place.",
    ja: "公開された入試結果と公式出典をここにまとめました。",
    zh: "一站汇聚韩国官方公开录取结果与原始出处。",
  },
  "입결 검색": { en: "Search Cutoffs", ja: "入試検索", zh: "搜索录取线" },
  "이렇게 찾아보세요": { en: "Try searching", ja: "おすすめ検索", zh: "热门搜索" },
  "내 점수에 가까운": { en: "Find majors close to", ja: "自分の成績に合う", zh: "查找与您成绩匹配的" },
  "학과를 찾아볼까요?": { en: "your score", ja: "学科を探しましょう", zh: "热门专业" },
  "예: 3.50": { en: "e.g. 3.50", ja: "例: 3.50", zh: "例: 3.50" },
  "예: 3.00": { en: "e.g. 3.00", ja: "例: 3.00", zh: "例: 3.00" },
  "학년도": { en: "", ja: "年度", zh: "学年" },
  "페이지": { en: "Page", ja: "ページ", zh: "页" },
  "주요 기능 바로가기": { en: "Quick Shortcuts", ja: "主要機能ショートカット", zh: "快捷功能" },
  "주요 메뉴": { en: "Main Menu", ja: "主要メニュー", zh: "主要功能" },
  "입결 탐색 메뉴": { en: "Admissions Navigation", ja: "入試検索メニュー", zh: "录取探索菜单" },
  "어떤 대학이 궁금하세요?": { en: "Which university are you curious about?", ja: "どの大学が気になりますか？", zh: "您想了解哪所大学？" },
  "전국 대학·학과별 공개 입시결과와 대학 정보를 검색하고 비교하세요.": {
    en: "Search and compare official Korean university admissions results and profiles.",
    ja: "韓国全国の大学・学科別公式入試結果と大学情報を検索・比較できます。",
    zh: "查询并对比韩国全国各大学与专业的官方录取结果及院校信息。",
  },
  "대학·학과·전형 검색": { en: "Search university, major, or track", ja: "大学・学科・選考を検索", zh: "搜索大学、专业或招生类型" },
  "대학, 학과, 전형 검색": { en: "Search university, major, or track", ja: "大学・学科・選考を検索", zh: "搜索大学、专业或招生类型" },
  "대학명, 학과명, 전형명으로 검색": { en: "Search by university, major, or track", ja: "大学名・学科名・選考名で検索", zh: "按大学名、专业名或招生类型搜索" },
  "대학명으로 검색": { en: "Search by university name", ja: "大学名で検索", zh: "按大学名称搜索" },
  "학과, 모집단위, 전형 검색": { en: "Search major, department, or track", ja: "学科・募集単位・選考を検索", zh: "搜索专业、招生单位或类型" },
  "학과·전형 검색": { en: "Search major or track", ja: "学科・選考を検索", zh: "搜索专业或招生类型" },
  "대학·학과 입결 찾기": { en: "Find University & Major Cutoffs", ja: "大学・学科の入試結果を検索", zh: "查询大学与专业录取线" },
  "대학 입결 찾기": { en: "Find University Cutoffs", ja: "大学入試結果を検索", zh: "查询大学录取线" },
  "입결 찾아보기": { en: "Browse Cutoffs", ja: "入試結果を見る", zh: "浏览录取结果" },
  "입결 찾아보기 →": { en: "Browse Cutoffs →", ja: "入試結果を見る →", zh: "浏览录取结果 →" },
  "입결 찾기에서 검색 →": { en: "Search in Admissions →", ja: "入試結果で検索 →", zh: "在录取查询中搜索 →" },
  "입결 찾기로 이동": { en: "Go to Admissions", ja: "入試結果へ移動", zh: "前往录取查询" },
  "대학 입결 확인 →": { en: "Check Admissions →", ja: "入試結果を確認 →", zh: "查看录取结果 →" },
  "입결 검색 결과": { en: "Admissions Search Results", ja: "入試検索結果", zh: "录取查询结果" },
  "검색 결과": { en: "Search Results", ja: "検索結果", zh: "搜索结果" },
  "검색 결과가 없어요": { en: "No results found", ja: "検索結果がありません", zh: "未找到相关结果" },
  "조건에 맞는 입결이 없어요": { en: "No matching admission results", ja: "条件に合う入試結果がありません", zh: "没有符合条件的录取数据" },
  "검색어를 줄이거나 필터를 변경해 보세요.": {
    en: "Try a shorter keyword or adjust your filters.",
    ja: "検索語を短くするか、フィルターを変更してみてください。",
    zh: "请尝试缩短关键词或更改筛选条件。",
  },
  "대학 이름이나 지역을 다시 확인해 주세요.": {
    en: "Please check the university name or region and try again.",
    ja: "大学名または地域をもう一度確認してください。",
    zh: "请重新确认大学名称或地区。",
  },
  "궁금한 대학과 학과를 검색하고, 조건을 좁혀보세요.": {
    en: "Search universities and majors, then narrow down with filters.",
    ja: "気になる大学や学科を検索し、条件で絞り込んでください。",
    zh: "搜索感兴趣的大学与专业，并通过筛选条件缩小范围。",
  },
  "궁금한 대학의 정보와 학과별 입시결과를 한눈에.": {
    en: "University profiles and department admission cutoffs at a glance.",
    ja: "気になる大学の情報と学科別入試結果を一目で確認。",
    zh: "一站式查看韩国大学详情与各专业录取结果。",
  },
  "대학 정보부터 학과별 입시결과까지 한 번에 확인하세요.": {
    en: "Check university profiles and department-level admission results all at once.",
    ja: "大学情報から学科別入試結果まで一度に確認できます。",
    zh: "一次性查看大学概况与各专业历年录取数据。",
  },
  "대학·학과의 공개 입결을 찾고, 내신과 비교하거나 공식 모집요강을 확인해 보세요.": {
    en: "Search official cutoffs, compare your GPA, and check official admission guidelines.",
    ja: "公式入試結果を検索し、内申と比較したり公式募集要項を確認できます。",
    zh: "查询官方录取线，对比个人成绩并查看官方招生简章。",
  },
  "공개 입결을 한곳에서 확인하세요.": {
    en: "Check all official admission cutoffs in one place.",
    ja: "公式入試結果をここでまとめて確認。",
    zh: "一站查看所有官方公开录取结果。",
  },
  "나에게 맞는 학과까지.": {
    en: "to the right major for you.",
    ja: "自分に合う学科まで",
    zh: "到适合您的理想专业",
  },

  // Rankings Hub & Subpages (Fixes Screenshot 2 completely!)
  "입결, 사용자 선호도와 주요 공시 지표를 기준별로 비교해 보세요.": {
    en: "Compare admission cutoffs, student preference, and official indicators by category.",
    ja: "入試結果・ユーザー選好度・主要公示指標を基準別に比較できます。",
    zh: "按录取分数、学生偏好度及官方公示指标全面对比韩国大学。",
  },
  "기준을 알면 선택이 보여요": {
    en: "Clear criteria lead to better choices",
    ja: "基準がわかれば選択が見える",
    zh: "明晰标准，做出更好选择",
  },
  "주요 순위": { en: "Main Rankings", ja: "主要ランキング", zh: "核心排名" },
  "입시": { en: "Admissions", ja: "入試", zh: "招生录取" },
  "입결 순위": { en: "Admissions Ranking", ja: "入試結果順位", zh: "录取分数排名" },
  "대학 입결 순위": { en: "University Admissions Ranking", ja: "大学入試結果順位", zh: "大学录取分数排名" },
  "4년제·전문대 수시·정시 공개 입시결과를 비교합니다.": {
    en: "Compare official Early (Susi) & Regular (Jeongsi) admission cutoffs across 4-year & junior colleges.",
    ja: "4年制・専門大学の随時・定時公式入試結果を比較します。",
    zh: "对比韩国四年制及专门大学的随时与定时官方录取结果。",
  },
  "선호도": { en: "Preference", ja: "選好度", zh: "偏好度" },
  "대학 선호도 순위": { en: "University Preference Ranking", ja: "大学選好度順位", zh: "大学偏好度排名" },
  "전체 선호도 순위": { en: "Full Preference Ranking", ja: "全体選好度順位", zh: "完整偏好度排名" },
  "사용자 VS 선택으로 만들어지는 대학 선호도입니다.": {
    en: "Community preference rankings built from head-to-head VS votes.",
    ja: "ユーザーVS投票によって作られる大学選好度ランキングです。",
    zh: "由用户两两VS投票生成的韩国大学人气偏好度排名。",
  },
  "내 선택으로 만드는 대학 선호도": {
    en: "Shape the Preference Ranking with Your Vote",
    ja: "あなたの選択で作る大学選好度",
    zh: "用你的投票打造大学偏好榜",
  },
  "두 대학 중 더 선호하는 대학을 골라보세요.": {
    en: "Pick the university you prefer in head-to-head matchups.",
    ja: "2つの大学からより好みの大学を選んでみてください。",
    zh: "在两所大学中选择你更青睐的一所。",
  },
  "대학 투표 참여 →": { en: "Join VS Vote →", ja: "大学投票に参加 →", zh: "参与大学投票 →" },
  "공시 지표 순위": { en: "Official Indicator Rankings", ja: "公示指標ランキング", zh: "官方公示指标排名" },
  "공시 지표": { en: "Official Indicators", ja: "公示指標", zh: "公示指标" },
  "공식 공시 지표": { en: "Official University Indicators", ja: "公式公示指標", zh: "官方公示指标" },
  "대학 공식 공시 지표": { en: "Official University Indicators", ja: "大学公式公示指標", zh: "大学官方公示指标" },
  "대학알리미": { en: "Higher Education in Korea (Alimi)", ja: "大学アリミ", zh: "韩国大学信息公示网(Alimi)" },
  "대학알리미 · 지표별 최신 공개 자료": {
    en: "Higher Education in Korea · Latest official data",
    ja: "大学アリミ・指標別最新公式データ",
    zh: "韩国大学信息公示网 · 各指标最新官方数据",
  },
  "대학알리미의 동일 공시연도, 0보다 큰 공개값을 기준으로 정렬합니다.": {
    en: "Sorted by positive official values within the same disclosure year from Higher Education in Korea.",
    ja: "大学アリミの同一公示年度における0より大きい公式値で並べ替えています。",
    zh: "按韩国大学信息公示网同一公示年度大于0的官方数据排序。",
  },
  "취업률": { en: "Employment Rate", ja: "就職率", zh: "就业率" },
  "취업": { en: "Employment", ja: "就職", zh: "就业" },
  "평균 등록금": { en: "Average Tuition", ja: "平均学費", zh: "平均学费" },
  "등록금": { en: "Tuition", ja: "学費", zh: "学费" },
  "학생 1인당 장학금": { en: "Scholarship per Student", ja: "学生1人あたり奨学金", zh: "人均奖学金" },
  "장학": { en: "Scholarship", ja: "奨学金", zh: "奖学金" },
  "학생 1인당 교육비": { en: "Education Spend per Student", ja: "学生1人あたり教育費", zh: "生均教育经费" },
  "교육비": { en: "Education Spend", ja: "教育費", zh: "教育经费" },
  "기숙사 수용률": { en: "Dormitory Capacity Rate", ja: "寮収容率", zh: "宿舍容纳率" },
  "기숙사": { en: "Dormitory", ja: "寮", zh: "宿舍" },
  "전임교원 확보율": { en: "Full-time Faculty Rate", ja: "専任教員確保率", zh: "专任教师配备率" },
  "확보율": { en: "Faculty Rate", ja: "確保率", zh: "配备率" },
  "전임교원 1인당 학생 수": { en: "Students per Faculty", ja: "専任教員1人あたり学生数", zh: "生师比" },
  "순위 보기 →": { en: "View Ranking →", ja: "順位を見る →", zh: "查看排名 →" },
  "전체 순위 →": { en: "Full Ranking →", ja: "全体順位 →", zh: "查看完整排名 →" },
  "다른 순위 둘러보기 →": { en: "Browse Other Rankings →", ja: "他の順位を見る →", zh: "浏览其他排名 →" },
  "순위": { en: "Rank", ja: "順位", zh: "排名" },
  "높은 순": { en: "Highest First", ja: "高い順", zh: "从高到低" },
  "낮은 순": { en: "Lowest First", ja: "低い順", zh: "从低到高" },
  "높을수록 상위": { en: "Higher is better", ja: "高いほど上位", zh: "越高越靠前" },
  "낮을수록 상위": { en: "Lower is better", ja: "低いほど上位", zh: "越低越靠前" },
  "대학명 가나다순": { en: "Alphabetical (A–Z)", ja: "大学名順", zh: "按大学名称排序" },
  "이 순위의 기준": { en: "Ranking Criteria", ja: "この順位の基準", zh: "排名标准" },
  "순위 산정 보류": { en: "Rank Held", ja: "順位算定保留", zh: "暂缓排名" },
  "반영 기준 상이 · 순위 산정 보류": {
    en: "Different grading basis · Rank held",
    ja: "反映基準が異なるため順位保留",
    zh: "计分标准不同 · 暂缓排名",
  },
  "보류 근거 보기": { en: "View Hold Basis", ja: "保留根拠を見る", zh: "查看暂缓依据" },
  "검색·지역 필터를 적용해도 전체 순위가 유지됩니다.": {
    en: "Overall rank numbers are preserved even when filtering by search or region.",
    ja: "検索・地域フィルターを適用しても全体順位は維持されます。",
    zh: "应用搜索或地区筛选时，仍保留全榜原始排名。",
  },
  "4년제와 전문대, 등급과 백분위는 각각 분리해서 비교합니다. 모집인원 가중평균은 모집인원이 있는 표본을 사용합니다.": {
    en: "4-year and junior colleges, and grades vs. percentiles, are compared separately using quota-weighted averages.",
    ja: "4年制と専門大学、等級と百分位はそれぞれ分けて比較します。募集人員加重平均は人員データのある標本を使用します。",
    zh: "四年制与专门大学、等级与百分位分别独立对比；加权平均仅使用含招生名额的样本。",
  },
  "대학 단위 집계 · 전형·학과별 결과는 다를 수 있습니다.": {
    en: "University-level aggregate · Individual major & track cutoffs vary.",
    ja: "大学単位の集計・選考や学科別の結果は異なる場合があります。",
    zh: "此为大学整体汇总数据，各专业及招生类型结果可能有所不同。",
  },
  "대학 단위 요약이며 학과·전형별 조건은 원문 입시결과를 확인해 주세요.": {
    en: "University summary only. Check official records for major-specific requirements.",
    ja: "大学単位の要約です。学科・選考別の条件は公式入試結果をご確認ください。",
    zh: "仅为大学级汇总，具体专业与招生条件请查看官方原件。",
  },
  "함께 만드는 순위": { en: "Community Ranking", ja: "みんなで作る順位", zh: "共同打造的榜单" },
  "Glicko-2 Rating 기준": { en: "Based on Glicko-2 Rating", ja: "Glicko-2レーティング基準", zh: "基于 Glicko-2 评分" },

  // Admissions & Filters & Table Headers
  "전체": { en: "All", ja: "すべて", zh: "全部" },
  "전국": { en: "All Regions", ja: "全国", zh: "全国" },
  "전체 대학": { en: "All Universities", ja: "全大学", zh: "全部大学" },
  "전체 학과": { en: "All Majors", ja: "全学科", zh: "全部专业" },
  "전체 학년도": { en: "All Years", ja: "全年度", zh: "全部学年" },
  "전체 등급": { en: "All Grades", ja: "全等級", zh: "全部等级" },
  "전형 전체": { en: "All Tracks", ja: "全選考", zh: "全部类型" },
  "4년제": { en: "4-Year Univ.", ja: "4年制", zh: "四年制" },
  "전문대": { en: "Junior College", ja: "専門大学", zh: "专门大学" },
  "4년제 수시": { en: "4-Year Early (Susi)", ja: "4年制 随時", zh: "四年制 随时" },
  "수시": { en: "Early (Susi)", ja: "随時", zh: "随时招生" },
  "정시": { en: "Regular (Jeongsi)", ja: "定時", zh: "定时招生" },
  "수시 교과": { en: "Early · GPA Track", ja: "随時 教科", zh: "随时·内申教科" },
  "정시 수능": { en: "Regular · CSAT", ja: "定時 修能", zh: "定时·高考(修能)" },
  "학생부교과": { en: "GPA Track", ja: "学生簿教科", zh: "学生簿教科" },
  "학생부종합": { en: "Holistic Track", ja: "学生簿総合", zh: "学生簿综合" },
  "종합": { en: "Holistic", ja: "総合", zh: "综合" },
  "논술": { en: "Essay", ja: "論述", zh: "论述" },
  "실기": { en: "Practical", ja: "実技", zh: "实技" },
  "수능": { en: "CSAT", ja: "修能", zh: "高考(修能)" },
  "대학명": { en: "University", ja: "大学名", zh: "大学名称" },
  "모집 구분": { en: "Cycle", ja: "募集区分", zh: "招生批次" },
  "모집단위 · 전형": { en: "Major · Track", ja: "募集単位・選考", zh: "专业 · 招生类型" },
  "모집인원": { en: "Quota", ja: "募集人員", zh: "招生人数" },
  "경쟁률": { en: "Competition", ja: "競争率", zh: "竞争率" },
  "입결 지표 공개": { en: "Published Cutoffs", ja: "入試指標公開", zh: "已公开分数线" },
  "입결 지표 공개 결과": { en: "Published Cutoff Results", ja: "入試指標公開結果", zh: "已公开分数线结果" },
  "입결 지표 미공개": { en: "Cutoffs Unpublished", ja: "入試指標非公開", zh: "未公开分数线" },
  "입결 지표 있는 결과만 보기": { en: "Show only results with cutoffs", ja: "入試指標ありの結果のみ表示", zh: "仅显示有分数线的结果" },
  "특별전형 제외": { en: "Exclude special tracks", ja: "特別選考を除く", zh: "排除特别招生" },
  "필터 적용": { en: "Apply filters", ja: "絞り込む", zh: "应用筛选" },
  "특별전형에는 특성화고·농어촌·지역인재·학교장추천 등이 포함돼요.": {
    en: "Special tracks include vocational school, rural, regional and principal-recommended admissions.",
    ja: "特別選考には特性化高校・農漁村・地域人材・学校長推薦などの出願資格がある選考が含まれます。",
    zh: "特别招生包括特性化高中、农渔村、地区人才、校长推荐等有特定报考资格的招生。",
  },
  "특별전형 포함": { en: "Include special tracks", ja: "特別選考を含む", zh: "包含特别招生" },
  "일반 지원 중심": { en: "General tracks focus", ja: "一般選考中心", zh: "以普通招生为主" },
  "전형": { en: "Track", ja: "選考", zh: "招生类型" },
  "전형 유형": { en: "Track Type", ja: "選考類型", zh: "招生类型" },
  "전형 상세·출처": { en: "Track Details & Source", ja: "選考詳細・出典", zh: "招生详情与来源" },
  "입결 학년도": { en: "Admission Year", ja: "入試年度", zh: "录取学年" },
  "공시연도": { en: "Disclosure Year", ja: "公示年度", zh: "公示年份" },
  "출처": { en: "Source", ja: "出典", zh: "来源" },
  "대학 입학처": { en: "Admissions Office", ja: "大学入試処", zh: "大学招生办" },
  "어디가": { en: "ADIGA", ja: "ADIGA", zh: "ADIGA" },
  "대입정보포털 어디가": { en: "ADIGA Admissions Portal", ja: "大入情報ポータルADIGA", zh: "韩国高考信息门户ADIGA" },
  "전문대학포털": { en: "Junior College Portal", ja: "専門大学ポータル", zh: "韩国专门大学门户" },
  "어디가 · 전문대학포털 · 대학 입학처": {
    en: "ADIGA · Junior College Portal · Admissions Offices",
    ja: "ADIGA・専門大学ポータル・各大学入試処",
    zh: "ADIGA · 专门大学门户 · 各大学招生办",
  },
  "공식 원문 ↗": { en: "Official Source ↗", ja: "公式原文 ↗", zh: "官方原文 ↗" },
  "공시 원문 ↗": { en: "Official Disclosure ↗", ja: "公示原文 ↗", zh: "公示原文 ↗" },
  "공식 근거 ↗": { en: "Official Evidence ↗", ja: "公式根拠 ↗", zh: "官方依据 ↗" },
  "공식 위치 안내 ↗": { en: "Official Campus Map ↗", ja: "公式アクセス案内 ↗", zh: "官方位置指南 ↗" },
  "이 페이지를 공식 PDF에서 보기 ↗": {
    en: "View this page in official PDF ↗",
    ja: "このページを公式PDFで見る ↗",
    zh: "在官方PDF中查看此页 ↗",
  },
  "미공개": { en: "Not disclosed", ja: "非公開", zh: "未公开" },
  "미확인": { en: "Unverified", ja: "未確認", zh: "未确认" },
  "미연결": { en: "Not connected", ja: "未接続", zh: "未连接" },
  "원문 미등록": { en: "No source URL", ja: "原文未登録", zh: "未登记原文" },
  "자료 없음": { en: "No data", ja: "データなし", zh: "暂无数据" },
  "정보 준비 중": { en: "Coming soon", ja: "情報準備中", zh: "信息准备中" },

  // Cutoff Metric Labels
  "50% 컷": { en: "50% Cut", ja: "50%カット", zh: "50%录取线" },
  "70% 컷": { en: "70% Cut", ja: "70%カット", zh: "70%录取线" },
  "50% ~ 70% 컷 구간": { en: "50% – 70% Cutoff Range", ja: "50%〜70%カット区間", zh: "50%～70%录取区间" },
  "학생부 50% 컷": { en: "GPA 50% Cut", ja: "内申50%カット", zh: "内申50%线" },
  "학생부 70% 컷": { en: "GPA 70% Cut", ja: "内申70%カット", zh: "内申70%线" },
  "학생부 85% 컷": { en: "GPA 85% Cut", ja: "内申85%カット", zh: "内申85%线" },
  "학생부 90% 컷": { en: "GPA 90% Cut", ja: "内申90%カット", zh: "内申90%线" },
  "학생부 평균": { en: "GPA Avg", ja: "内申平均", zh: "内申平均" },
  "학생부 최저": { en: "GPA Min", ja: "内申最低", zh: "内申最低" },
  "학생부 합격자 평균": { en: "Admitted GPA Avg", ja: "内申合格者平均", zh: "录取者内申均分" },
  "학생부 합격자 최저": { en: "Admitted GPA Min", ja: "内申合格者最低", zh: "录取者内申最低" },
  "학생부등급 표준편차": { en: "GPA Std. Dev.", ja: "内申標準偏差", zh: "内申标准差" },
  "수능 백분위 70% 컷": { en: "CSAT 70% Percentile", ja: "修能百分位70%カット", zh: "高考百分位70%线" },
  "수능 평백": { en: "CSAT Avg Percentile", ja: "修能平均百分位", zh: "高考平均百分位" },
  "수능 합격자 평균": { en: "Admitted CSAT Avg", ja: "修能合格者平均", zh: "高考录取均分" },
  "수능 합격자 최저": { en: "Admitted CSAT Min", ja: "修能合格者最低", zh: "高考录取最低" },
  "수능 환산점수 50% 컷": { en: "CSAT Converted 50% Cut", ja: "修能換算50%カット", zh: "高考换算分50%线" },
  "수능 환산점수 70% 컷": { en: "CSAT Converted 70% Cut", ja: "修能換算70%カット", zh: "高考换算分70%线" },
  "대학 환산점수 50% 컷": { en: "Univ. Converted 50% Cut", ja: "大学換算50%カット", zh: "校内换算分50%线" },
  "대학 환산점수 70% 컷": { en: "Univ. Converted 70% Cut", ja: "大学換算70%カット", zh: "校内换算分70%线" },
  "공식 평균 백분위 50% 컷": { en: "Official Avg Percentile 50%", ja: "公式平均百分位50%カット", zh: "官方平均百分位50%线" },
  "공식 평균 백분위 70% 컷": { en: "Official Avg Percentile 70%", ja: "公式平均百分位70%カット", zh: "官方平均百分位70%线" },
  "평균 수능등급 50% 컷": { en: "Avg CSAT Grade 50%", ja: "平均修能等級50%カット", zh: "平均高考等级50%线" },
  "평균 수능등급 70% 컷": { en: "Avg CSAT Grade 70%", ja: "平均修能等級70%カット", zh: "平均高考等级70%线" },
  "논술 70% 컷": { en: "Essay 70% Cut", ja: "論述70%カット", zh: "论述70%线" },
  "논술 90% 컷": { en: "Essay 90% Cut", ja: "論述90%カット", zh: "论述90%线" },
  "국어 백분위": { en: "Korean Percentile", ja: "国語百分位", zh: "韩语百分位" },
  "수학 백분위": { en: "Math Percentile", ja: "数学百分位", zh: "数学百分位" },
  "탐구 백분위": { en: "Inquiry Percentile", ja: "探究百分位", zh: "探究百分位" },
  "탐구1 백분위": { en: "Inquiry 1 Percentile", ja: "探究1百分位", zh: "探究1百分位" },
  "탐구2 백분위": { en: "Inquiry 2 Percentile", ja: "探究2百分位", zh: "探究2百分位" },
  "영어등급": { en: "English Grade", ja: "英語等級", zh: "英语等级" },
  "한국사등급": { en: "Korean History Grade", ja: "韓国史等級", zh: "韩国史等级" },
  "등급": { en: "Grade", ja: "等級", zh: "等级" },
  "백분위": { en: "Percentile", ja: "百分位", zh: "百分位" },
  "표본": { en: "Samples", ja: "標本", zh: "样本" },

  // Compare Page
  "내 등급": { en: "My Grade", ja: "自分の等級", zh: "我的等级" },
  "내 평균등급": { en: "My Avg Grade", ja: "自分の平均等級", zh: "我的平均等级" },
  "내 등급 ±0.5": { en: "My Grade ±0.5", ja: "自分の等級 ±0.5", zh: "我的等级 ±0.5" },
  "빠른 등급 선택": { en: "Quick Grade Presets", ja: "クイック等級選択", zh: "快速选择等级" },
  "빠른 등급 탐색": { en: "Quick Grade Search", ja: "クイック等級検索", zh: "快速按等级查找" },
  "빠른 선택": { en: "Quick Pick", ja: "クイック選択", zh: "快速选择" },
  "컷보다 앞섬": { en: "Above Cutoff", ja: "カットより上位", zh: "高于录取线" },
  "컷과 비슷": { en: "Near Cutoff", ja: "カット付近", zh: "接近录取线" },
  "컷보다 뒤": { en: "Below Cutoff", ja: "カットより下位", zh: "低于录取线" },
  "현재 페이지 분포 요약": { en: "Fit Summary on This Page", ja: "このページの分布要約", zh: "当前页匹配分布" },
  "내신과 공개된 등급컷을 비교해요.": {
    en: "Compare your GPA against published admission cutoffs.",
    ja: "内申等級と公開された等級カットを比較します。",
    zh: "将您的内申成绩与官方公开录取线进行对比。",
  },
  "공개된 입결과 내 등급을 나란히 비교해 보세요.": {
    en: "Compare published cutoffs side-by-side with your grade.",
    ja: "公式入試結果と自分の等級を並べて比較できます。",
    zh: "将官方录取结果与您的等级并排对比。",
  },
  "9등급제 내신 기준 · 과거 입결과의 단순 비교": {
    en: "Korean 9-grade GPA scale · Reference comparison with past cutoffs",
    ja: "9等級制内申基準・過去入試結果との参考比較",
    zh: "韩国9等级制内申标准 · 历年录取线参考对比",
  },
  "9등급제 내신을 수시 교과·종합의 공개 50%·70% 컷과 비교하세요. 합격을 보장하는 예측은 아닙니다.": {
    en: "Compare your 9-grade GPA with official 50%/70% cutoffs. For reference only, not a guarantee of admission.",
    ja: "9等級制内申を随時教科・総合の50%・70%カットと比較します。合格を保証する予測ではありません。",
    zh: "将9等级制内申与随时教科·综合50%/70%线对比，仅供参考，不保证录取。",
  },
  "70% 컷을 우선 비교하고, 없으면 50% 컷을 사용합니다. 수시 9등급제 내신 기준의 참고 자료이며, 합격·지원 자격을 보장하지 않습니다.": {
    en: "Prioritizes 70% cutoffs (falls back to 50%). Reference data based on 9-grade GPA; does not guarantee admission.",
    ja: "70%カットを優先比較し、ない場合は50%カットを使用します。参考資料であり合格を保証しません。",
    zh: "优先对比70%录取线，无则采用50%线。仅供参考，不构成录取或报考资格保证。",
  },
  "내신 등급은 1.0~9.0 사이로 입력해 주세요.": {
    en: "Please enter a GPA grade between 1.0 and 9.0.",
    ja: "内申等級は1.0〜9.0の間で入力してください。",
    zh: "请输入1.0至9.0之间的内申等级。",
  },
  "· 등급 없이 조회": { en: "· Browse without grade", ja: "・等級なしで照会", zh: "· 不输入等级浏览" },

  // Universities & Detail
  "전국 대학 찾기": { en: "Korean Universities Directory", ja: "韓国大学一覧", zh: "韩国大学名录" },
  "대학 찾기": { en: "Find Universities", ja: "大学を探す", zh: "查找大学" },
  "대학 둘러보기": { en: "Browse Universities", ja: "大学を見る", zh: "浏览大学" },
  "대학 목록 보기": { en: "View University List", ja: "大学一覧を見る", zh: "查看大学列表" },
  "대학 더 찾아보기 →": { en: "Explore More Universities →", ja: "もっと大学を探す →", zh: "探索更多大学 →" },
  "전국 대학을 이름과 지역으로 찾아보세요. 대학 정보, 공식 홈페이지, 입시결과와 공시 지표를 확인하세요.": {
    en: "Browse all Korean universities by name and region with profiles, official sites, cutoffs, and indicators.",
    ja: "韓国の大学を名前・地域別に検索。大学情報・公式サイト・入試結果・公示指標を確認できます。",
    zh: "按名称和地区查找韩国高校，查看院校概况、官网、录取结果与公示指标。",
  },
  "대학 상세": { en: "University Profile", ja: "大学詳細", zh: "大学详情" },
  "대학 정보": { en: "University Info", ja: "大学情報", zh: "大学信息" },
  "대학 유형": { en: "Institution Type", ja: "大学類型", zh: "学校类型" },
  "설립 구분": { en: "Governance", ja: "設立区分", zh: "办学性质" },
  "대표 지역": { en: "Primary Region", ja: "代表地域", zh: "所在地区" },
  "지역 필터": { en: "Region Filter", ja: "地域フィルター", zh: "地区筛选" },
  "캠퍼스 · 주소": { en: "Campuses & Address", ja: "キャンパス・住所", zh: "校区与地址" },
  "등록 소재지": { en: "Registered Address", ja: "登録所在地", zh: "注册地址" },
  "소속 캠퍼스": { en: "Affiliated Campus", ja: "所属キャンパス", zh: "所属校区" },
  "현재 대학": { en: "Current Campus", ja: "現在の大学", zh: "当前大学" },
  "학과별 입시결과": { en: "Department Admission Results", ja: "学科別入試結果", zh: "各专业录取结果" },
  "학과별 입시결과 보기 →": { en: "View Department Cutoffs →", ja: "学科別入試結果を見る →", zh: "查看各专业录取结果 →" },
  "학과별 입결 바로가기": { en: "Jump to Department Cutoffs", ja: "学科別入試結果へ", zh: "直达专业录取线" },
  "대학별 입시결과": { en: "University Admission Results", ja: "大学別入試結果", zh: "大学录取结果" },
  "대학별 입결 검색": { en: "Search by University", ja: "大学別入試検索", zh: "按大学查询录取" },
  "모집단위 입시결과": { en: "Major Admission Result", ja: "募集単位入試結果", zh: "专业招生录取结果" },
  "전체 입시결과": { en: "All Admission Results", ja: "全入試結果", zh: "全部录取结果" },
  "입시결과": { en: "Admissions", ja: "入試結果", zh: "录取结果" },
  "입시결과 보기": { en: "View Admissions", ja: "入試結果を見る", zh: "查看录取结果" },
  "공개 전형 결과": { en: "Published Track Results", ja: "公開選考結果", zh: "公开招生结果" },
  "공개 입결 요약": { en: "Published Cutoffs Summary", ja: "公開入試結果要約", zh: "公开录取汇总" },
  "공개 입결 비교": { en: "Compare Published Cutoffs", ja: "公開入試結果比較", zh: "公开录取对比" },
  "공개 입결 지표": { en: "Published Cutoff Metrics", ja: "公開入試指標", zh: "公开录取指标" },
  "전체 입결 지표 보기": { en: "View All Cutoff Metrics", ja: "全入試指標を見る", zh: "查看全部录取指标" },
  "전형별 공개 입결 범위": { en: "Published Cutoff Range by Track", ja: "選考別公開入試範囲", zh: "各类型公开录取区间" },
  "모집인원·경쟁률은 해당 전형의 공개값입니다.": {
    en: "Quota and competition rate are official published figures for this track.",
    ja: "募集人員・競争率は該当選考の公式発表値です。",
    zh: "招生人数与竞争率为该招生类型的官方公开数据。",
  },
  "대학 목록에 따로 등록된 캠퍼스는 선택하면 해당 대학 정보로 이동합니다. 입시결과는 각 대학·캠퍼스 페이지에서 확인해 주세요.": {
    en: "Selecting a separately listed campus opens its dedicated profile page.",
    ja: "別登録されたキャンパスを選択すると該当ページへ移動します。入試結果は各ページでご確認ください。",
    zh: "点击单独登记的校区将跳转至该校区主页，录取结果请在各校区页面查看。",
  },
  "대학별 최신 공개 학년도가 다릅니다. 각 학년도를 확인해 주세요.": {
    en: "Latest disclosed admission year varies by university. Please check each year.",
    ja: "大学ごとに最新公開年度が異なります。各年度をご確認ください。",
    zh: "各大学最新公开的录取学年不同，请注意核对年份。",
  },
  "등록된 주소 정보가 없습니다.": { en: "No address on file.", ja: "登録された住所情報がありません。", zh: "暂无登记地址信息。" },
  "공개된 공시 지표가 없습니다.": { en: "No disclosed indicators available.", ja: "公開された公示指標がありません。", zh: "暂无公开公示指标。" },
  "공개된 입결 집계 자료가 없습니다.": { en: "No aggregated cutoff data available.", ja: "公開された入試集計データがありません。", zh: "暂无公开录取汇总数据。" },

  // VS Voting
  "당신의 선택, 대학 투표": { en: "Your Pick · University VS Vote", ja: "あなたの選択・大学VS投票", zh: "你的选择 · 大学VS投票" },
  "여러분의 선택으로 만들어지는, 또 하나의 대학 이야기.": {
    en: "Another perspective on Korean universities, shaped by your votes.",
    ja: "みんなの選択で作る、もう一つの韓国大学ストーリー。",
    zh: "由大家共同投票描绘的韩国大学人气榜。",
  },
  "선택하기": { en: "Choose", ja: "選択する", zh: "选择此校" },
  "선호 선택": { en: "Pick Preferred", ja: "選好選択", zh: "偏好选择" },
  "왼쪽 선택 ·": { en: "Pick Left ·", ja: "左を選択 ·", zh: "选左侧 ·" },
  "오른쪽 선택 ·": { en: "Pick Right ·", ja: "右を選択 ·", zh: "选右侧 ·" },
  "· 건너뛰기": { en: "· Skip", ja: "· スキップ", zh: "· 跳过" },
  "둘 다 건너뜀": { en: "Skipped both", ja: "両方スキップ", zh: "两者均跳过" },
  "나의 선호도 결과 만들기": { en: "Create My Preference Result", ja: "自分の選好度結果を作成", zh: "生成我的偏好度榜单" },
  "나의 대학 선호도 결과": { en: "My University Preference Result", ja: "自分の大学選好度結果", zh: "我的大学偏好度结果" },
  "나의 선호도 결과": { en: "My Preference Result", ja: "自分の選好度結果", zh: "我的偏好度结果" },
  "개인 결과": { en: "Personal Result", ja: "個人結果", zh: "个人榜单" },
  "다시 투표하기": { en: "Vote Again", ja: "もう一度投票する", zh: "再次投票" },
  "결과 만드는 중...": { en: "Creating result...", ja: "結果を作成中...", zh: "正在生成结果..." },
  "5번 이상 선택한 투표를 바탕으로 결과를 만듭니다.": {
    en: "Vote at least 5 times to generate your personal TOP 10 result.",
    ja: "5回以上投票すると、自分だけの結果を作成できます。",
    zh: "完成至少5次投票即可生成您的专属TOP 10结果。",
  },
  "5번 이상 선택한 후 다시 시도해 주세요.": {
    en: "Please vote at least 5 times and try again.",
    ja: "5回以上投票してから再度お試しください。",
    zh: "请至少完成5次投票后再试。",
  },
  "사용자 VS 투표로 집계한 대학 선호도와 투표 수를 비교하세요. 공식 대학평가·입결 순위와는 다릅니다.": {
    en: "Compare community VS preference scores and vote counts. Distinct from official academic rankings.",
    ja: "ユーザーVS投票による大学選好度と投票数を比較。公式評価・入試順位とは異なります。",
    zh: "对比用户VS投票统计的大学偏好度与票数，与官方学术及录取排名不同。",
  },
  "사용자 개인의 선택을 정리한 결과이며 공식 대학평가나 입결 순위가 아닙니다. 이 페이지 주소로 결과를 공유할 수 있습니다.": {
    en: "Summary of personal votes (not an official ranking). Share this page URL with friends.",
    ja: "個人の選択をまとめた結果です（公式評価ではありません）。このURLで結果を共有できます。",
    zh: "此为个人投票汇总结果（非官方排名），可复制本页链接分享。",
  },

  // AI Admissions
  "AI 입결은 로그인 후 이용할 수 있습니다.": {
    en: "Please sign in to use AI Admissions Search.",
    ja: "AI入試検索はログイン後にご利用いただけます。",
    zh: "请登录后使用 AI 录取查询功能。",
  },
  "로그인하고 AI 입결을 찾아보세요": {
    en: "Sign in to explore admissions with AI",
    ja: "ログインしてAI入試検索を使ってみましょう",
    zh: "登录开启 AI 智能录取查询",
  },
  "질문 예시": { en: "Example Questions", ja: "質問の例", zh: "提问示例" },
  "새 질문": { en: "New Question", ja: "新しい質問", zh: "新提问" },
  "이어서 질문하기": { en: "Ask a Follow-up", ja: "続けて質問する", zh: "继续追问" },
  "이번 대화의 질문": { en: "Conversation History", ja: "この会話の質問", zh: "本次对话记录" },
  "이 결과를 보여준 이유": { en: "Why These Results", ja: "この結果を表示した理由", zh: "展示此结果的依据" },
  "근거를 확인하는 중…": { en: "Checking official evidence...", ja: "公式根拠を確認中…", zh: "正在核对官方依据…" },
  "공식 모집요강": { en: "Official Guidelines", ja: "公式募集要項", zh: "官方招生简章" },
  "공식 모집요강 근거": { en: "Official Guidelines Evidence", ja: "公式募集要項の根拠", zh: "官方招生简章依据" },
  "입결 근거 확인 →": { en: "Verify Evidence →", ja: "根拠を確認 →", zh: "核对依据 →" },
  "같은 조건으로 전체 결과 보기 →": { en: "View All with Same Filters →", ja: "同じ条件で全結果を見る →", zh: "按相同条件查看全部 →" },
  "로그인하고 이용하기 →": { en: "Sign In to Continue →", ja: "ログインして利用 →", zh: "登录使用 →" },
  "로그인 없이 대학 둘러보기 →": { en: "Browse Without Signing In →", ja: "ログインせず大学を見る →", zh: "不登录浏览大学 →" },
  "예: 중앙대 컴공 입결 알려줘 / 내신 3.2 수도권 간호 교과 찾아줘": {
    en: "e.g. Chung-Ang Univ. CS cutoff / GPA 3.2 Nursing in Seoul metro",
    ja: "例：中央大コンピュータ工学の入試結果 / 内申3.2 首都圏の看護学科",
    zh: "例：查询中央大学计算机专业录取线 / 内申3.2首都圈护理专业",
  },
  "예: 학종으로 바꿔줘 / 서울만 보여줘 / 2027 수능최저는?": {
    en: "e.g. Switch to Holistic track / Seoul only / 2027 CSAT minimum?",
    ja: "例：総合選考に変更 / ソウルのみ表示 / 2027修能最低基準は？",
    zh: "例：换成综合招生 / 只看首尔 / 2027高考最低要求？",
  },
  "중앙대 컴퓨터공학과 교과 입결 알려줘": {
    en: "Chung-Ang Univ. Computer Science GPA cutoffs",
    ja: "中央大学コンピュータ工学科の教科入試結果",
    zh: "查询中央大学计算机工程专业教科录取线",
  },
  "건동홍 2.3등급으로 갈만한 학과 찾아줘": {
    en: "Majors at Konkuk/Dongguk/Hongik for GPA 2.3",
    ja: "建国・東国・弘益大で内申2.3等級の合格圏学科",
    zh: "推荐内申2.3可报的建国/东国/弘益大专业",
  },
  "경희대 중앙대 경영 교과 비교해줘": {
    en: "Compare Kyung Hee vs Chung-Ang Business GPA",
    ja: "慶熙大と中央大の経営学科（教科）を比較",
    zh: "对比庆熙大学与中央大学经营学教科录取线",
  },
  "지거국 3.0등급 간호학과 찾아줘": {
    en: "Flagship National Univ. Nursing majors around GPA 3.0",
    ja: "地方拠点国立大で内申3.0等級の看護学科を検索",
    zh: "查找内申3.0左右的韩国地方国立大学护理专业",
  },

  // Member / Favorites / Login / Register / MyPage
  "관심 대학": { en: "Saved Universities", ja: "お気に入り大学", zh: "收藏大学" },
  "관심 학과": { en: "Saved Majors", ja: "お気に入り学科", zh: "收藏专业" },
  "관심 대학 등록": { en: "Save University", ja: "お気に入り登録", zh: "收藏大学" },
  "관심 학과 등록": { en: "Save Major", ja: "お気に入り学科登録", zh: "收藏专业" },
  "관심 목록에 저장됨 ✓": { en: "Saved ✓", ja: "保存済み ✓", zh: "已收藏 ✓" },
  "관심 해제": { en: "Remove", ja: "解除", zh: "取消收藏" },
  "관심 대학 모아보기": { en: "Saved Universities", ja: "お気に入り大学一覧", zh: "收藏大学一览" },
  "관심 대학 비교": { en: "Compare Saved Universities", ja: "お気に入り大学比較", zh: "对比收藏大学" },
  "관심 대학 비교 →": { en: "Compare Saved →", ja: "お気に入り比較 →", zh: "对比收藏大学 →" },
  "관심 학과·모집단위": { en: "Saved Majors", ja: "お気に入り学科", zh: "收藏专业" },
  "내 투표 기록": { en: "My Vote History", ja: "投票履歴", zh: "我的投票记录" },
  "내 투표 기록 →": { en: "My Vote History →", ja: "投票履歴 →", zh: "我的投票记录 →" },
  "내 계정": { en: "My Account", ja: "マイアカウント", zh: "我的账号" },
  "마이페이지로 돌아가기": { en: "Back to My Page", ja: "マイページへ戻る", zh: "返回我的主页" },
  "마이페이지에서 보기": { en: "View in My Page", ja: "マイページで見る", zh: "在我的主页查看" },
  "아직 저장한 대학이 없어요": { en: "No saved universities yet", ja: "保存した大学はまだありません", zh: "尚未收藏任何大学" },
  "대학 상세 페이지에서 관심 대학으로 등록해 보세요.": {
    en: "Save universities from any university profile page.",
    ja: "大学詳細ページからお気に入り登録できます。",
    zh: "可在大学详情页点击收藏您感兴趣的大学。",
  },
  "관심 있는 학과를 저장해 보세요": { en: "Save your favorite majors", ja: "気になる学科を保存しましょう", zh: "收藏您感兴趣的专业" },
  "학과 입시결과에서 관심 학과를 등록할 수 있습니다.": {
    en: "Save majors from any department admission page.",
    ja: "学科入試結果ページからお気に入り学科を登録できます。",
    zh: "可在专业录取详情页收藏专业。",
  },
  "아이디": { en: "Username", ja: "ID", zh: "用户名" },
  "비밀번호": { en: "Password", ja: "パスワード", zh: "密码" },
  "비밀번호 확인": { en: "Confirm Password", ja: "パスワード確認", zh: "确认密码" },
  "이메일 (선택)": { en: "Email (Optional)", ja: "メールアドレス（任意）", zh: "邮箱（选填）" },
  "새 계정 만들기 →": { en: "Create Account →", ja: "新規アカウント作成 →", zh: "创建新账号 →" },
  "이미 계정이 있다면 로그인 →": { en: "Already have an account? Sign In →", ja: "アカウントをお持ちの方はログイン →", zh: "已有账号？立即登录 →" },
  "가입하고 시작하기": { en: "Sign Up & Start", ja: "登録して始める", zh: "注册并开始" },
  "또는 기존 아이디로 로그인": { en: "Or sign in with username", ja: "または既存IDでログイン", zh: "或使用已有账号登录" },
  "카카오 계정 또는 기존 아이디로 로그인하세요.": {
    en: "Sign in with Kakao or your K-unirank username.",
    ja: "Kakaoアカウントまたは既存IDでログインしてください。",
    zh: "请使用 Kakao 账号或已有用户名登录。",
  },
  "공용 컴퓨터에서는 이용 후 로그아웃해 주세요.": {
    en: "Please sign out when using a shared computer.",
    ja: "共有パソコンでは利用後にログアウトしてください。",
    zh: "在公共电脑上使用后请记得退出登录。",
  },

  // Regions (Short & Full)
  "서울특별시": { en: "Seoul", ja: "ソウル特別市", zh: "首尔特别市" },
  "부산광역시": { en: "Busan", ja: "釜山広域市", zh: "釜山广域市" },
  "대구광역시": { en: "Daegu", ja: "大邱広域市", zh: "大邱广域市" },
  "인천광역시": { en: "Incheon", ja: "仁川広域市", zh: "仁川广域市" },
  "광주광역시": { en: "Gwangju", ja: "光州広域市", zh: "光州广域市" },
  "대전광역시": { en: "Daejeon", ja: "大田広域市", zh: "大田广域市" },
  "울산광역시": { en: "Ulsan", ja: "蔚山広域市", zh: "蔚山广域市" },
  "세종특별자치시": { en: "Sejong", ja: "世宗特別自治市", zh: "世宗特别自治市" },
  "경기도": { en: "Gyeonggi", ja: "京畿道", zh: "京畿道" },
  "강원특별자치도": { en: "Gangwon", ja: "江原特別自治道", zh: "江原特别自治道" },
  "강원도": { en: "Gangwon", ja: "江原道", zh: "江原道" },
  "충청북도": { en: "Chungbuk", ja: "忠清北道", zh: "忠清北道" },
  "충청남도": { en: "Chungnam", ja: "忠清南道", zh: "忠清南道" },
  "전북특별자치도": { en: "Jeonbuk", ja: "全北特別自治道", zh: "全北特别自治道" },
  "전라북도": { en: "Jeonbuk", ja: "全羅北道", zh: "全罗北道" },
  "전라남도": { en: "Jeonnam", ja: "全羅南道", zh: "全罗南道" },
  "경상북도": { en: "Gyeongbuk", ja: "慶尚北道", zh: "庆尚北道" },
  "경상남도": { en: "Gyeongnam", ja: "慶尚南道", zh: "庆尚南道" },
  "제주특별자치도": { en: "Jeju", ja: "済州特別自治道", zh: "济州特别自治道" },
  "서울": { en: "Seoul", ja: "ソウル", zh: "首尔" },
  "경기": { en: "Gyeonggi", ja: "京畿", zh: "京畿" },
  "인천": { en: "Incheon", ja: "仁川", zh: "仁川" },
  "부산": { en: "Busan", ja: "釜山", zh: "釜山" },
  "대구": { en: "Daegu", ja: "大邱", zh: "大邱" },
  "대전": { en: "Daejeon", ja: "大田", zh: "大田" },
  "광주": { en: "Gwangju", ja: "光州", zh: "光州" },
  "울산": { en: "Ulsan", ja: "蔚山", zh: "蔚山" },
  "세종": { en: "Sejong", ja: "世宗", zh: "世宗" },
  "강원": { en: "Gangwon", ja: "江原", zh: "江原" },
  "충북": { en: "Chungbuk", ja: "忠北", zh: "忠北" },
  "충남": { en: "Chungnam", ja: "忠南", zh: "忠南" },
  "전북": { en: "Jeonbuk", ja: "全北", zh: "全北" },
  "전남": { en: "Jeonnam", ja: "全南", zh: "全南" },
  "경북": { en: "Gyeongbuk", ja: "慶北", zh: "庆北" },
  "경남": { en: "Gyeongnam", ja: "慶南", zh: "庆南" },
  "제주": { en: "Jeju", ja: "済州", zh: "济州" },

  // Common Major Keywords & Quick Chips
  "컴퓨터": { en: "Computer", ja: "コンピュータ", zh: "计算机" },
  "경영": { en: "Business", ja: "経営", zh: "经营" },
  "간호": { en: "Nursing", ja: "看護", zh: "护理" },
  "기계": { en: "Mechanical", ja: "機械", zh: "机械" },
  "컴퓨터, 간호 등": { en: "Computer, Nursing, etc.", ja: "コンピュータ・看護など", zh: "计算机、护理等" },
  "만원": { en: "10k KRW", ja: "万ウォン", zh: "万韩元" },
  "원": { en: "KRW", ja: "ウォン", zh: "韩元" },
  "명": { en: "seats", ja: "名", zh: "人" },
  "건": { en: "items", ja: "件", zh: "条" },
  "개": { en: "", ja: "件", zh: "个" },
  "점": { en: "pts", ja: "点", zh: "分" },
  "API 문서 ↗": { en: "API Docs ↗", ja: "APIドキュメント ↗", zh: "API文档 ↗" },

  // Errors & 404
  "페이지를 찾을 수 없습니다": { en: "Page Not Found", ja: "ページが見つかりません", zh: "未找到页面" },
  "잠시 후 다시 시도해 주세요.": { en: "Please try again shortly.", ja: "しばらくしてから再度お試しください。", zh: "请稍后再试。" },
  "입시결과를 불러오지 못했어요.": { en: "Failed to load admission results.", ja: "入試結果を読み込めませんでした。", zh: "无法加载录取结果。" },
  "순위를 불러오지 못했습니다.": { en: "Failed to load rankings.", ja: "ランキングを読み込めませんでした。", zh: "无法加载排名。" },
  "잠시 순위를 불러오지 못했어요.": { en: "Could not load rankings right now.", ja: "現在ランキングを読み込めません。", zh: "暂时无法加载排名。" },
  "공시 지표 목록을 불러오지 못했어요.": { en: "Could not load indicators list.", ja: "公示指標一覧を読み込めませんでした。", zh: "无法加载公示指标列表。" },
  "아직 표시할 순위가 없어요.": { en: "No rankings to display yet.", ja: "まだ表示できる順位がありません。", zh: "暂无可显示的排名。" },
  "이 조건에 해당하는 자료가 없습니다.": { en: "No data matches these criteria.", ja: "この条件に該当するデータがありません。", zh: "没有符合此条件的数据。" },

  // Compare, Universities, Rankings Hub, AI Gate, VS & Remaining Full-Site Strings
  "검색 조건 더 설정하기": { en: "More Search Filters", ja: "検索条件をさらに設定", zh: "更多筛选条件" },
  "비교 범위": { en: "Compare Range", ja: "比較範囲", zh: "对比范围" },
  "전형 범위": { en: "Track Scope", ja: "選考範囲", zh: "招生类型范围" },
  "학과 검색": { en: "Major Search", ja: "学科検索", zh: "专业搜索" },
  "학과 찾아보기": { en: "Find Majors", ja: "学科を探す", zh: "查找专业" },
  "학과 입시결과": { en: "Major Admissions", ja: "学科入試結果", zh: "专业录取结果" },
  "지역": { en: "Region", ja: "地域", zh: "地区" },
  "전체 지역": { en: "All Regions", ja: "全国", zh: "全部地区" },
  "대학 이름": { en: "University Name", ja: "大学名", zh: "大学名称" },
  "대학 검색": { en: "Search Universities", ja: "大学検索", zh: "搜索大学" },
  "대학 요약 최소 표본": { en: "Min. Samples per Univ.", ja: "大学要約の最小標本", zh: "大学汇总最少样本" },
  "정확한 대학명, 쉼표로 최대 10곳": {
    en: "Exact university names, up to 10 comma-separated",
    ja: "正確な大学名（カンマ区切りで最大10校）",
    zh: "输入完整大学名，逗号分隔最多10所",
  },
  "평균등급을 입력하면 비슷한 입결의 학과를 확인할 수 있어요.": {
    en: "Enter your average GPA grade to discover matching majors.",
    ja: "平均等級を入力すると、近い入試結果の学科を確認できます。",
    zh: "输入平均等级即可查看录取线相近的专业。",
  },
  "70% 컷 우선 · 없으면 50% 컷": {
    en: "70% Cut first · 50% Cut fallback",
    ja: "70%カット優先・なければ50%カット",
    zh: "优先70%线 · 无则用50%线",
  },
  "합격 가능성 예측이 아닌 과거 공개 입결과의 단순 비교입니다.": {
    en: "Simple comparison with past published cutoffs, not an admission prediction.",
    ja: "合格可能性の予測ではなく、過去の公式入試結果との単純比較です。",
    zh: "并非录取概率预测，仅与历年官方公开录取线作参考对比。",
  },
  "내신 평균등급": { en: "Average GPA Grade", ja: "内申平均等級", zh: "内申平均等级" },
  "평균등급 보기": { en: "View Average Grade", ja: "平均等級を見る", zh: "查看平均等级" },
  "대학 정보 · 입시결과": { en: "University Info · Admissions", ja: "大学情報・入試結果", zh: "大学信息 · 录取结果" },
  "대학 정보 보기 →": { en: "View University Info →", ja: "大学情報を見る →", zh: "查看大学详情 →" },
  "대학 공식 홈페이지 ↗": { en: "Official Website ↗", ja: "大学公式サイト ↗", zh: "大学官方网站 ↗" },
  "공개 입시결과 전체 보기 →": { en: "View All Published Cutoffs →", ja: "公式入試結果をすべて見る →", zh: "查看全部公开录取结果 →" },
  "전체 결과 보기": { en: "View All Results", ja: "すべての結果を見る", zh: "查看全部结果" },
  "전체 대학 비교 →": { en: "Compare All Universities →", ja: "全大学を比較 →", zh: "对比全部大学 →" },
  "전형별 입결 →": { en: "Cutoffs by Track →", ja: "選考別入試結果 →", zh: "按类型查看录取线 →" },
  "학과별 입결·원문 출처 보기 →": { en: "View Major Cutoffs & Sources →", ja: "学科別入試結果・出典を見る →", zh: "查看专业录取线与来源 →" },
  "대학별 입결 요약": { en: "University Cutoffs Summary", ja: "大学別入試結果要約", zh: "各大学录取汇总" },
  "대학별 비교": { en: "Compare by University", ja: "大学別比較", zh: "按大学对比" },
  "입결 정보 보기": { en: "View Admissions Info", ja: "入試結果情報を見る", zh: "查看录取信息" },
  "취업, 비용, 장학, 생활·교육 환경을 같은 연도 기준으로 살펴보세요.": {
    en: "Compare employment, cost, scholarships, campus life, and faculty within the same year.",
    ja: "就職・費用・奨学・生活・教育環境を同じ年度基準で比較できます。",
    zh: "按同一年度标准对比就业、费用、奖学金与校园教育环境。",
  },
  "비용": { en: "Cost", ja: "費用", zh: "费用" },
  "생활": { en: "Campus Life", ja: "生活", zh: "生活" },
  "교육": { en: "Education", ja: "教育", zh: "教育" },
  "졸업생 취업 현황": { en: "Graduate employment rate", ja: "卒業生の就職状況", zh: "毕业生就业情况" },
  "연간 평균 등록금": { en: "Average annual tuition", ja: "年間平均学費", zh: "年均学费" },
  "재학생 1인당 장학금": { en: "Scholarship per enrolled student", ja: "在学生1人あたり奨学金", zh: "在校生人均奖学金" },
  "재학생 대비 기숙사 수용 가능 비율": { en: "Dormitory capacity vs. enrollment", ja: "在学生に対する寮収容可能比率", zh: "宿舍可容纳比例" },
  "학생 1인당 교육 투자 규모": { en: "Education investment per student", ja: "学生1人あたり教育投資規模", zh: "生均教育投入规模" },
  "전임교원 1명이 담당하는 학생 수": { en: "Students per full-time professor", ja: "専任教員1人が担当する学生数", zh: "每位专任教师负责学生数" },
  "법정 정원 대비 전임교원 확보 수준": { en: "Full-time faculty vs. statutory quota", ja: "法定定員に対する専任教員確保水準", zh: "专任教师法定定额达标率" },
  "관심 대학·학과의 입결 조회, 내신 비교, 공식 모집요강 확인을 이용할 수 있습니다.": {
    en: "Search saved universities & majors, compare GPA cutoffs, and check official guidelines.",
    ja: "気になる大学・学科の入試結果照会、内申比較、公式募集要項の確認が利用できます。",
    zh: "可使用收藏大学与专业录取查询、内申对比及官方招生简章核对功能。",
  },
  "두 대학 중 더 선호하는 대학을 골라주세요. 선택이 모여 대학 선호도 순위를 만듭니다.": {
    en: "Pick the university you prefer. Every vote shapes the community preference ranking.",
    ja: "2つの大学からより好みの大学を選んでください。選択が集まり大学選好度順位が作られます。",
    zh: "在两所大学中选择您更偏好的一所，每次投票共同决定大学偏好度排名。",
  },
  "잘 모르는 대학이라면 건너뛰고 다음 대진에 참여할 수 있어요.": {
    en: "Not familiar with a university? Skip and move on to the next matchup.",
    ja: "よく知らない大学ならスキップして次の対戦に参加できます。",
    zh: "如不熟悉某所大学，可点击跳过进入下一组对决。",
  },
  "이 세션의 투표 참여": { en: "Votes in this session:", ja: "このセッションの投票数", zh: "本次会话已投票" },
  "회": { en: "votes", ja: "回", zh: "次" },
  "건너뛰고 다음 대진": { en: "Skip Matchup", ja: "スキップして次へ", zh: "跳过本组对决" },
  "건너뛰기": { en: "Skip", ja: "スキップ", zh: "跳过" },
  "4년제 대학": { en: "4-Year Universities", ja: "4年制大学", zh: "四年制大学" },
  "전체 대학": { en: "All Universities", ja: "全大学", zh: "全部高校" },
  "VS 투표 참여하기 →": { en: "Join VS Vote →", ja: "VS投票に参加 →", zh: "参与VS投票 →" },
  "공식 입결 다중 시드 + Glicko-2 Rating": {
    en: "Multi-Source Official Priors + Glicko-2 Rating",
    ja: "公式入試マルチシード + Glicko-2 Rating",
    zh: "官方录取多维初始分 + Glicko-2 Rating",
  },
  "정시 백분위·수시 교과·이공계특성화 입결 기반 다중 시드에 동일 티어 라이벌 VS 투표 전적을 반영한 Glicko-2 순위입니다.": {
    en: "Glicko-2 preference ranking combining multi-source official priors (CSAT, GPA & IST benchmarks) with same-tier rival VS votes.",
    ja: "定時百分位・随時教科・理工系特性化大学の公式シードに同ティアVS投票戦績を反映したGlicko-2ランキングです。",
    zh: "结合定时百分位、随时教科及理工特性化院校多维初始评分与同梯队1对1 VS投票战绩的Glicko-2排名。",
  },
  "클릭하여 선택 →": { en: "Click to Vote →", ja: "クリックして選択 →", zh: "点击选择此校 →" },
  "대학 단위 집계 · 전형별 상이": {
    en: "University-level summary · varies by track",
    ja: "大学単位集計・選考により異なる",
    zh: "全校汇总 · 各批次有异",
  },
  "선택 기록": { en: "Vote Recorded", ja: "選択記録", zh: "已记录选择" },
  "대학 정보 →": { en: "Details →", ja: "大学詳細 →", zh: "查看详情 →" },
  "이공계특성화": { en: "IST · Research", ja: "理工系特性化", zh: "理工特性化" },
  "특수대학": { en: "National Academy", ja: "特殊大学校", zh: "特殊院校" },
  "교육대": { en: "Education Univ.", ja: "教育大", zh: "教育大学" },
  "4년제 · 캠퍼스": { en: "4-Year · Campus", ja: "4年制・キャンパス", zh: "四年制·分校区" },
  "사이버·원격": { en: "Cyber · Open", ja: "サイバー・遠隔", zh: "网络·远程" },
  "현재 순위 보기": { en: "View Live Ranking", ja: "現在の順位を見る", zh: "查看当前排名" },
  "대학 투표 참여하기 →": { en: "Start VS Voting →", ja: "大学投票に参加する →", zh: "立即参与大学投票 →" },
  "사용자 선호도를 비교하는 투표입니다. 공식 대학 평가나 합격 가능성을 의미하지 않습니다.": {
    en: "Community preference vote only. Does not represent official university ratings or admission odds.",
    ja: "ユーザー選好度を比較する投票です。公式大学評価や合格可能性を意味するものではありません。",
    zh: "本投票仅反映用户偏好度，不代表官方大学评价或录取概率。",
  },
  "사용자 VS 투표 기반 선호도입니다. 공식 대학평가나 입결 순위와는 다릅니다.": {
    en: "Built from community VS votes. Separate from official university ratings or admission cutoffs.",
    ja: "ユーザーVS投票に基づく選好度です。公式大学評価や入試順位とは異なります。",
    zh: "基于用户VS投票生成的偏好度，与官方大学评价或录取排名不同。",
  },
  "사용자 VS 투표 기반 선호도입니다. 공식 대학평가나 입결 순위와는": {
    en: "Built from community VS votes. Separate from official rankings and cutoffs.",
    ja: "ユーザーVS投票に基づく選好度です。公式大学評価・入試順位とは",
    zh: "基于用户VS投票的偏好度，与官方评价和录取排名",
  },
  "다릅니다.": { en: "", ja: "異なります。", zh: "不同。" },
  "카카오 로그인": { en: "Sign in with Kakao", ja: "Kakaoでログイン", zh: "使用 Kakao 登录" },
  "Google로 로그인": { en: "Sign in with Google", ja: "Googleでログイン", zh: "使用 Google 登录" },
  "소셜 계정 또는 기존 아이디로 로그인하세요.": {
    en: "Sign in with Google, Kakao, or your K-unirank username.",
    ja: "Google・Kakaoアカウントまたは既存IDでログインしてください。",
    zh: "请使用 Google、Kakao 账号或已有用户名登录。",
  },
  "개인정보처리방침": { en: "Privacy Policy", ja: "プライバシーポリシー", zh: "隐私政策" },
  "이용약관": { en: "Terms of Service", ja: "利用規約", zh: "服务条款" },
  "이미 같은 이메일로 가입된 계정이 있습니다. 기존에 사용하신 로그인 방식(카카오·Google·일반 아이디)으로 로그인해 주세요.": {
    en: "An account with this email already exists. Please sign in using your original login method (Kakao, Google, or username).",
    ja: "このメールアドレスはすでに登録されています。以前ご利用のログイン方法（Kakao・Google・ID）でログインしてください。",
    zh: "该邮箱已注册账号，请使用您原有的登录方式（Kakao、Google 或用户名）登录。",
  },
  "이미 같은 이메일로 가입된 계정이 있습니다. 기존 로그인 방식을 이용해 주세요.": {
    en: "An account with this email already exists. Please use your existing login method.",
    ja: "このメールアドレスはすでに登録されています。既存のログイン方法をご利用ください。",
    zh: "该邮箱已注册账号，请使用原有登录方式登录。",
  },
  "로그인하고 내 관심 목록 보기 →": { en: "Sign in to View Saved List →", ja: "ログインしてお気に入りを見る →", zh: "登录查看收藏列表 →" },
  "로그인하고 비교하기": { en: "Sign in to Compare", ja: "ログインして比較", zh: "登录并对比" },
  "다시 로그인 →": { en: "Sign In Again →", ja: "再ログイン →", zh: "重新登录 →" },
  "관리자 페이지 →": { en: "Admin Console →", ja: "管理者ページ →", zh: "管理后台 →" },
  "공시 출처 ↗": { en: "Disclosure Source ↗", ja: "公示出典 ↗", zh: "公示来源 ↗" },
  "출처 ↗": { en: "Source ↗", ja: "出典 ↗", zh: "来源 ↗" },
  "총": { en: "Total", ja: "計", zh: "共" },
  "최신": { en: "Latest", ja: "最新", zh: "最新" },
  "개 대학": { en: " universities", ja: "校", zh: "所大学" },
  "건의": { en: "of", ja: "件の", zh: "条" },
  "페이지 이동": { en: "Pagination", ja: "ページ移動", zh: "分页导航" },
  "가입 중...": { en: "Signing up...", ja: "登録中...", zh: "正在注册..." },
  "등록 중...": { en: "Saving...", ja: "登録中...", zh: "正在保存..." },
  "인증 중...": { en: "Verifying...", ja: "認証中...", zh: "正在验证..." },
  "검색 중입니다. 잠시 기다려 주세요.": { en: "Searching, please wait...", ja: "検索中です。しばらくお待ちください。", zh: "正在搜索，请稍候…" },
  "같은 기준과 연도의 공개 자료를 비교합니다.": {
    en: "Compares official data using the same criteria and year.",
    ja: "同じ基準と年度の公式データを比較しています。",
    zh: "采用相同标准与年度的官方数据进行对比。",
  },
  "공개 자료 확인": { en: "Verify Official Data", ja: "公式データ確認", zh: "核对官方数据" },
  "등급·백분위별로 구분": { en: "Separated by Grade / Percentile", ja: "等級・百分位別に区分", zh: "按等级与百分位分类" },
  "대학·학과별 모집인원, 경쟁률과 공개 입시결과": {
    en: "Quota, competition rates, and official cutoffs by university & major",
    ja: "大学・学科別の募集人員、競争率と公式入試結果",
    zh: "各大学与专业招生人数、竞争率及官方录取结果",
  },
  "조건에 맞는 결과가 없어요. 입결 지표 필터를 해제해 보세요.": {
    en: "No results found. Try turning off the cutoff-only filter.",
    ja: "条件に合う結果がありません。入試指標フィルターを解除してみてください。",
    zh: "没有符合条件的结果，请尝试关闭“仅看有分数线”筛选。",
  },
  "조건에 맞는 결과가 없어요. 검색어·전형·학년도 조건을 변경하거나": {
    en: "No results found. Try changing your search, track, or year, or",
    ja: "条件に合う結果がありません。検索語・選考・年度を変更するか、",
    zh: "没有符合条件的结果，请更改搜索词、招生类型或学年，或",
  },
  "입결 지표 필터를 해제해 보세요.": {
    en: "turn off the cutoff-only filter.",
    ja: "入試指標フィルターを解除してみてください。",
    zh: "关闭分数线筛选。",
  },
  "조건에 맞는 공개 자료가 없어요. 연도나 검색 조건을 변경해 주세요.": {
    en: "No published data matches these filters. Please adjust the year or query.",
    ja: "条件に合う公開データがありません。年度や検索条件を変更してください。",
    zh: "没有符合条件的公开数据，请更改年份或搜索条件。",
  },
  "조건에 맞는 대학 요약이 없어요. 최소 표본 수를 낮춰 보세요.": {
    en: "No university summaries match. Try lowering the minimum sample count.",
    ja: "条件に合う大学要約がありません。最小標本数を下げてみてください。",
    zh: "没有符合条件的大学汇总，请调低最少样本数。",
  },
  "조건에 맞는 학과가 없어요. 비교 범위를 넓혀 보세요.": {
    en: "No matching majors found. Try widening the comparison range.",
    ja: "条件に合う学科がありません。比較範囲を広げてみてください。",
    zh: "没有符合条件的专业，请放宽对比范围。",
  },
  "현재 확인할 수 있는 공식 공시 지표가 없습니다.": {
    en: "No official disclosure indicators are currently available.",
    ja: "現在確認できる公式公示指標がありません。",
    zh: "当前暂无可查看的官方公示指标。",
  },
  "대학 유형 정보 없음": { en: "Institution type unavailable", ja: "大学類型情報なし", zh: "暂无学校类型信息" },
  "지역 정보 없음": { en: "Region unavailable", ja: "地域情報なし", zh: "暂无地区信息" },
  "지역 미등록": { en: "Region unlisted", ja: "地域未登録", zh: "未登记地区" },
  "지역 미상": { en: "Unknown region", ja: "地域不明", zh: "地区未知" },
  "관심 대학과 학과를 저장하고": { en: "Save your favorite universities & majors", ja: "お気に入り大学・学科を保存して", zh: "收藏心仪的大学与专业" },
  "이어서 시작하세요.": { en: "and pick up where you left off.", ja: "続きから始めましょう。", zh: "随时继续您的择校探索。" },
  "나의 대학 탐색,": { en: "Your University Journey,", ja: "あなたの大学探し、", zh: "您的韩国择校之旅，" },
  "나의 다음 캠퍼스": { en: "My Next Campus", ja: "次のキャンパスへ", zh: "我的下一站校园" },
  "나의 다음 탐색": { en: "Continue Exploring", ja: "次の検索へ", zh: "继续探索" },
  "기존 계정 그대로": { en: "Use Existing Account", ja: "既存アカウントでログイン", zh: "使用已有账号" },
  "기존 K-unirank 아이디로 로그인하세요.": { en: "Sign in with your K-unirank username.", ja: "既存のK-unirank IDでログインしてください。", zh: "请使用已有 K-unirank 账号登录。" },
  "관심 대학 목록에서 2~3곳을 선택해 주세요.": { en: "Select 2–3 saved universities to compare.", ja: "お気に入り大学から2〜3校を選択してください。", zh: "请从收藏大学中选择2～3所进行对比。" },
  "관심 대학과 학과를 모아두고, 나의 입시 탐색을 이어가세요.": {
    en: "Keep your saved universities and majors organized in one place.",
    ja: "お気に入りの大学や学科をまとめて、入試検索を続けましょう。",
    zh: "集中管理您收藏的大学与专业，随时继续查分对比。",
  },
  "관심 대학을 저장하고 나의 탐색 기록을 이어가세요.": {
    en: "Save universities and track your exploration history.",
    ja: "お気に入り大学を保存して検索履歴を引き継ぎましょう。",
    zh: "收藏大学并同步您的浏览与投票记录。",
  },
  "모아둔 관심 대학과 학과에서 다음 탐색을 시작하세요.": {
    en: "Start your next search from your saved universities and majors.",
    ja: "保存したお気に入り大学・学科から次の検索を始めましょう。",
    zh: "从已收藏的大学与专业开启下一次查询。",
  },
  "선택한 대학 비교": { en: "Compare Selected", ja: "選択した大学を比較", zh: "对比所选大学" },
  "먼저 대학 상세 페이지에서 관심 대학을 저장해 주세요.": {
    en: "Save universities from any university profile page first.",
    ja: "先に大学詳細ページでお気に入り大学を保存してください。",
    zh: "请先在大学详情页收藏您关注的大学。",
  },
  "저장한 대학 2~3곳을 선택해 공개 입결 요약을 비교하세요.": {
    en: "Pick 2–3 saved universities to compare official cutoff summaries.",
    ja: "保存した大学から2〜3校を選び、公式入試要約を比較してください。",
    zh: "选择2～3所已收藏大学对比官方录取汇总。",
  },
  "아직 계정에 연결된 투표 기록이 없습니다. 로그인한 상태에서 투표하면 이곳에 표시됩니다.": {
    en: "No vote history linked to your account yet. Votes cast while signed in will appear here.",
    ja: "まだアカウントに紐づく投票履歴がありません。ログイン状態で投票するとここに表示されます。",
    zh: "账号暂无投票记录，登录后参与投票将自动保存于此。",
  },
  "관심 대학으로 등록했습니다.": { en: "Added to saved universities.", ja: "お気に入り大学に登録しました。", zh: "已收藏该大学。" },
  "관심 학과로 등록했습니다.": { en: "Added to saved majors.", ja: "お気に入り学科に登録しました。", zh: "已收藏该专业。" },
  "로그인 후 관심 목록에 등록할 수 있습니다.": { en: "Sign in to save items.", ja: "ログイン後にお気に入り登録できます。", zh: "登录后即可收藏。" },
  "로그인 후 내 기록을 확인할 수 있습니다.": { en: "Sign in to view your history.", ja: "ログイン後に履歴を確認できます。", zh: "登录后可查看个人记录。" },
  "입결 검색어": { en: "Search Keyword", ja: "検索キーワード", zh: "搜索关键词" },
  "입결 질문": { en: "Admissions Q&A", ja: "入試質問", zh: "录取提问" },
  "입시 참고": { en: "Admissions Ref", ja: "入試参考", zh: "录取参考" },
  "AI 입결 검색을 준비하고 있습니다": { en: "Preparing AI Admissions Search", ja: "AI入試検索を準備しています", zh: "正在准备 AI 录取查询" },
  "지금은 공개된 입결을 검색하거나 내 점수와 직접 비교할 수 있습니다.": {
    en: "You can browse published cutoffs or compare directly with your grade right now.",
    ja: "現在は公式入試結果の検索や自分の成績との直接比較をご利用いただけます。",
    zh: "您现在可以直接查询公开录取线或进行成绩对比。",
  },
  "이전 조건을 이어서 검색합니다. 대학·학과·학년도 등을 바꾸거나 새 질문을 시작할 수 있어요.": {
    en: "Continuing with previous filters. Adjust university, major, or year, or start a new question.",
    ja: "前の条件を引き継いで検索します。大学・学科・年度を変更するか新しい質問を始められます。",
    zh: "将继续沿用上一轮条件搜索，您可更改大学、专业或学年，或开启新提问。",
  },
  "학과·전형별 공개값의 최솟값과 최댓값입니다. 대학 전체의": {
    en: "Min–max range of published values across majors & tracks. Not a university-wide",
    ja: "学科・選考別の公式値の最小〜最大範囲です。大学全体の",
    zh: "此为各专业与招生类型公开值的最小～最大区间，不代表全校",
  },
  "합격선이나 합격 가능성을 뜻하지 않으며, 원문 출처는 개별": {
    en: "cutoff or admission chance. Original sources are available in each",
    ja: "合格ラインや合格可能性を示すものではなく、公式出典は個別の",
    zh: "录取线或录取概率，官方来源请查看具体",
  },
  "입결에서 확인할 수 있습니다.": { en: "admission record.", ja: "入試結果で確認できます。", zh: "录取结果明细。" },
  "공개 결과에 등급·백분위 요약 대상 지표가 없어 범위는 표시하지": {
    en: "No grade or percentile summary metric in published data, so no range is shown.",
    ja: "公開結果に等級・百分位の要約指標がないため、範囲は表示",
    zh: "公开结果中无等级或百分位汇总指标，故不显示区间。",
  },
  "않습니다. 환산점수 등 상세 지표는 전체 입결에서 확인하세요.": {
    en: "Check converted scores and detailed metrics in the full admissions list.",
    ja: "されません。換算点数など詳細指標は全入試結果でご確認ください。",
    zh: "换算分等详细指标请在全部录取结果中查看。",
  },
  "현재 입결 지표가 공개된 전형 결과가 없습니다. 대학 입학처의 최신": {
    en: "No tracks with published cutoff metrics yet. Please check the university's latest",
    ja: "現在、入試指標が公開された選考結果がありません。大学入試処の最新",
    zh: "当前暂无公开分数线的招生结果，请查看大学招生办最新的",
  },
  "모집요강과 입시결과를 확인해 주세요.": {
    en: "guidelines and admission results.",
    ja: "募集要項と入試結果をご確認ください。",
    zh: "招生简章与录取结果。",
  },
  "공개된 자료 범위의 판단이며 대학 전체 전형의 전수 검증을 뜻하지 않습니다.": {
    en: "Based only on published data; does not represent an exhaustive audit of all tracks.",
    ja: "公開データの範囲での判断であり、大学全選考の全数検証を意味するものではありません。",
    zh: "仅基于公开数据范围判断，不代表对全校所有招生类型的全面核查。",
  },
  "주소가 변경되었거나 공개되지 않은 대학·학과입니다.": {
    en: "This URL may have changed or the university/major is not published.",
    ja: "URLが変更されたか、公開されていない大学・学科です。",
    zh: "链接可能已变更，或该大学/专业尚未公开。",
  },
  "대학 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.": {
    en: "Could not load university info. Please try again shortly.",
    ja: "大学情報を読み込めませんでした。しばらくしてから再度お試しください。",
    zh: "无法加载大学信息，请稍后再试。",
  },
  "순위 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.": {
    en: "Could not load ranking data. Please try again shortly.",
    ja: "ランキングデータを読み込めませんでした。しばらくしてから再度お試しください。",
    zh: "无法加载排名数据，请稍后再试。",
  },
  "입시결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.": {
    en: "Could not load admission results. Please try again shortly.",
    ja: "入試結果を読み込めませんでした。しばらくしてから再度お試しください。",
    zh: "无法加载录取结果，请稍后再试。",
  },
  "공시 지표를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.": {
    en: "Could not load official indicators. Please try again shortly.",
    ja: "公示指標を読み込めませんでした。しばらくしてから再度ご確認ください。",
    zh: "无法加载公示指标，请稍后再试。",
  },
  "입결 요약을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.": {
    en: "Could not load cutoff summary. Please try again shortly.",
    ja: "入試結果の要約を読み込めませんでした。しばらくしてから再度ご確認ください。",
    zh: "无法加载录取汇总，请稍后再试。",
  },
  "잠시 데이터를 불러오지 못했어요. 잠시 후 다시 확인해 주세요.": {
    en: "Temporarily unable to load data. Please try again shortly.",
    ja: "一時的にデータを読み込めませんでした。しばらくしてから再度ご確認ください。",
    zh: "暂时无法加载数据，请稍后重试。",
  },
  "잠시 결과를 불러오지 못했어요. 다시 조회해 주세요.": {
    en: "Temporarily unable to load results. Please search again.",
    ja: "一時的に結果を読み込めませんでした。再度照会してください。",
    zh: "暂时无法加载结果，请重新查询。",
  },
  "결과를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.": {
    en: "Could not load results. Please try again shortly.",
    ja: "結果を読み込めませんでした。しばらくしてから再度ご確認ください。",
    zh: "无法加载结果，请稍后再试。",
  },
  "기록을 불러오지 못했습니다.": { en: "Could not load history.", ja: "履歴を読み込めませんでした。", zh: "无法加载记录。" },
  "대진을 불러올 수 없습니다.": { en: "Could not load matchup.", ja: "対戦を読み込めませんでした。", zh: "无法加载对决。" },
  "투표가 실패했습니다.": { en: "Vote failed. Please try again.", ja: "投票に失敗しました。", zh: "投票失败，请重试。" },
  "질문을 처리하지 못했습니다.": { en: "Could not process your question.", ja: "質問を処理できませんでした。", zh: "无法处理您的问题。" },
  "아이디와 비밀번호를 확인해 주세요.": { en: "Please check your username and password.", ja: "IDとパスワードをご確認ください。", zh: "请检查用户名和密码。" },
  "아이디·비밀번호를 확인하거나 다시 로그인해 주세요.": {
    en: "Please check your credentials or sign in again.",
    ja: "ID・パスワードをご確認いただくか、再度ログインしてください。",
    zh: "请检查账号密码或重新登录。",
  },
  "6자 이상으로 자유롭게 입력하세요. (아이디와 동일한 비밀번호 제외)": {
    en: "Enter at least 6 characters (cannot be identical to your username).",
    ja: "6文字以上で自由に入力してください（IDと同一のパスワードは不可）。",
    zh: "请输入至少6位密码（不可与用户名完全相同）。",
  },
  "공식 모집요강 검색: 서울대·연세대·고려대·성균관대·한양대 등 주요 85개 대학 2027 수시모집요강 PDF 색인 완료. 문서가 없는 대학·학년도는 임의로 대체하지 않습니다.": {
    en: "Official Guidelines Search: 2027 Early Admission PDFs indexed for 85 major Korean universities (SNU, Yonsei, Korea Univ., SKKU, Hanyang, etc.). Missing years are never substituted.",
    ja: "公式募集要項検索：ソウル大・延世大・高麗大・成均館大・漢陽大など主要85校の2027年度随時募集要項PDFを収録済み。未収録の年度は代替しません。",
    zh: "官方招生简章检索：已收录首尔大、延世大、高丽大、成均馆大、汉阳大等85所主要高校2027学年随时招生简章PDF，未收录年份不会自动替代。",
  },
  "대학 입학처 공식 홈페이지 ↗": { en: "Official Admissions Office ↗", ja: "大学入試処公式サイト ↗", zh: "大学招生办官网 ↗" },
  "모집요강 안내 ↗": { en: "Admissions Guide ↗", ja: "募集要項案内 ↗", zh: "招生简章指南 ↗" },
  "공식 입시결과 ↗": { en: "Official Cutoffs ↗", ja: "公式入試結果 ↗", zh: "官方录取结果 ↗" },
  "어디가 참고 자료 ↗": { en: "ADIGA Reference ↗", ja: "ADIGA参考資料 ↗", zh: "ADIGA参考资料 ↗" },
  "공식 입학처 모집요강 · 반영 기준": { en: "Official Guidelines & Criteria", ja: "公式募集要項・反映基準", zh: "官方招生简章与考核标准" },
  "대학 공식 모집요강 PDF": { en: "Official Admission Guideline PDFs", ja: "大学公式募集要項PDF", zh: "大学官方招生简章 PDF" },
  "수능 최저학력기준": { en: "CSAT Minimum Requirement", ja: "修能最低学力基準", zh: "韩国高考(修能)最低标准" },
  "수시 학생부교과 반영 기준": { en: "Early (Susi) GPA Reflection", ja: "随時・学生簿教科の反映基準", zh: "随时·内申教科计分标准" },
  "정시 수능 반영 기준": { en: "Regular (Jeongsi) CSAT Reflection", ja: "定時・修能の反映基準", zh: "定时·高考(修能)计分标准" },
  "선택 반영 · 순위 보류": { en: "Selective Subjects · Rank Held", ja: "選択反映・順位保留", zh: "选择性计分 · 暂缓排名" },
  "8자 이상으로 입력하세요. 아이디와 비슷하거나 흔한 비밀번호, 숫자로만 된 비밀번호는 사용할 수 없습니다.": {
    en: "Use at least 8 characters. Avoid common, numeric-only, or username-like passwords.",
    ja: "8文字以上で入力してください。IDに似たパスワード、よくあるパスワード、数字のみのパスワードは使用できません。",
    zh: "请输入至少8位密码，不可与用户名相似、过于常见或纯数字。",
  },
};

// Common Korean department/major names for natural reading in admissions tables
const MAJOR_TERMS = {
  "컴퓨터공학과": { en: "Computer Engineering", ja: "コンピュータ工学科", zh: "计算机工程系" },
  "컴퓨터공학부": { en: "School of Computer Engineering", ja: "コンピュータ工学部", zh: "计算机工学部" },
  "컴퓨터학과": { en: "Computer Science", ja: "コンピュータ学科", zh: "计算机科学系" },
  "소프트웨어학과": { en: "Software Engineering", ja: "ソフトウェア学科", zh: "软件工程系" },
  "소프트웨어학부": { en: "School of Software", ja: "ソフトウェア学部", zh: "软件学部" },
  "인공지능학과": { en: "Artificial Intelligence", ja: "人工知能学科", zh: "人工智能系" },
  "AI융합학부": { en: "AI Convergence", ja: "AI融合学部", zh: "AI融合学部" },
  "데이터사이언스학과": { en: "Data Science", ja: "データサイエンス学科", zh: "数据科学系" },
  "전자공학과": { en: "Electronic Engineering", ja: "電子工学科", zh: "电子工程系" },
  "전기전자공학부": { en: "Electrical & Electronic Engineering", ja: "電気電子工学部", zh: "电气电子工学部" },
  "전기공학과": { en: "Electrical Engineering", ja: "電気工学科", zh: "电气工程系" },
  "기계공학과": { en: "Mechanical Engineering", ja: "機械工学科", zh: "机械工程系" },
  "기계공학부": { en: "School of Mechanical Engineering", ja: "機械工学部", zh: "机械工学部" },
  "화학공학과": { en: "Chemical Engineering", ja: "化学工学科", zh: "化学工程系" },
  "신소재공학과": { en: "Materials Science & Engineering", ja: "新素材工学科", zh: "新材料工程系" },
  "산업공학과": { en: "Industrial Engineering", ja: "産業工学科", zh: "工业工程系" },
  "건축학과": { en: "Architecture", ja: "建築学科", zh: "建筑学系" },
  "건축공학과": { en: "Architectural Engineering", ja: "建築工学科", zh: "建筑工程系" },
  "토목공학과": { en: "Civil Engineering", ja: "土木工学科", zh: "土木工程系" },
  "항공우주공학과": { en: "Aerospace Engineering", ja: "航空宇宙工学科", zh: "航空航天工程系" },
  "항공운항학과": { en: "Flight Operation", ja: "航空運航学科", zh: "航空飞行系" },
  "반도체공학과": { en: "Semiconductor Engineering", ja: "半導体工学科", zh: "半导体工程系" },
  "로봇공학과": { en: "Robotics Engineering", ja: "ロボット工学科", zh: "机器人工程系" },
  "정보통신공학과": { en: "Information & Comm. Engineering", ja: "情報通信工学科", zh: "信息通信工程系" },
  "생명공학과": { en: "Biotechnology", ja: "生命工学科", zh: "生命工程系" },
  "생명과학과": { en: "Life Sciences", ja: "生命科学科", zh: "生命科学系" },
  "환경공학과": { en: "Environmental Engineering", ja: "環境工学科", zh: "环境工程系" },
  "경영학과": { en: "Business Administration", ja: "経営学科", zh: "经营学系" },
  "경영학부": { en: "School of Business", ja: "経営学部", zh: "经营学部" },
  "글로벌경영학과": { en: "Global Business", ja: "グローバル経営学科", zh: "全球经营学系" },
  "경제학과": { en: "Economics", ja: "経済学科", zh: "经济学系" },
  "경제학부": { en: "School of Economics", ja: "経済学部", zh: "经济学部" },
  "국제통상학과": { en: "International Trade", ja: "国際通商学科", zh: "国际通商系" },
  "무역학과": { en: "International Trade", ja: "貿易学科", zh: "国际贸易系" },
  "회계학과": { en: "Accounting", ja: "会計学科", zh: "会计学系" },
  "관광경영학과": { en: "Tourism Management", ja: "観光経営学科", zh: "观光经营系" },
  "호텔경영학과": { en: "Hotel Management", ja: "ホテル経営学科", zh: "酒店管理系" },
  "행정학과": { en: "Public Administration", ja: "行政学科", zh: "行政学系" },
  "정치외교학과": { en: "Political Science & Diplomacy", ja: "政治外交学科", zh: "政治外交系" },
  "법학과": { en: "Law", ja: "法学科", zh: "法学系" },
  "사회학과": { en: "Sociology", ja: "社会学科", zh: "社会学系" },
  "사회복지학과": { en: "Social Welfare", ja: "社会福祉学科", zh: "社会福利系" },
  "심리학과": { en: "Psychology", ja: "心理学科", zh: "心理学系" },
  "미디어커뮤니케이션학과": { en: "Media & Communication", ja: "メディアコミュニケーション学科", zh: "媒体传播系" },
  "언론정보학과": { en: "Journalism & Mass Comm.", ja: "言論情報学科", zh: "新闻传播系" },
  "광고홍보학과": { en: "Advertising & PR", ja: "広告広報学科", zh: "广告公关系" },
  "국어국문학과": { en: "Korean Language & Literature", ja: "国語国文学科", zh: "韩国语文学系" },
  "영어영문학과": { en: "English Language & Literature", ja: "英語英文学科", zh: "英语英文系" },
  "일어일문학과": { en: "Japanese Language & Literature", ja: "日本語日本文学科", zh: "日语日文系" },
  "중어중문학과": { en: "Chinese Language & Literature", ja: "中国語中国文学科", zh: "中文系" },
  "사학과": { en: "History", ja: "史学科", zh: "历史学系" },
  "철학과": { en: "Philosophy", ja: "哲学科", zh: "哲学系" },
  "국제학부": { en: "International Studies", ja: "国際学部", zh: "国际学部" },
  "자유전공학부": { en: "Liberal Studies", ja: "自由専攻学部", zh: "自由专业学部" },
  "의예과": { en: "Pre-Medicine", ja: "医予科", zh: "医学预科" },
  "의학과": { en: "Medicine", ja: "医学科", zh: "医学系" },
  "치의예과": { en: "Pre-Dentistry", ja: "歯医予科", zh: "牙医预科" },
  "한의예과": { en: "Pre-Korean Medicine", ja: "韓医予科", zh: "韩医预科" },
  "수의예과": { en: "Pre-Veterinary Medicine", ja: "獣医予科", zh: "兽医预科" },
  "약학과": { en: "Pharmacy", ja: "薬学科", zh: "药学系" },
  "간호학과": { en: "Nursing", ja: "看護学科", zh: "护理学系" },
  "물리치료학과": { en: "Physical Therapy", ja: "理学療法学科", zh: "物理治疗系" },
  "작업치료학과": { en: "Occupational Therapy", ja: "作業療法学科", zh: "作业治疗系" },
  "임상병리학과": { en: "Clinical Laboratory Science", ja: "臨床病理学科", zh: "临床病理系" },
  "방사선학과": { en: "Radiological Science", ja: "放射線学科", zh: "放射线学系" },
  "치위생학과": { en: "Dental Hygiene", ja: "歯科衛生学科", zh: "口腔卫生系" },
  "응급구조학과": { en: "Emergency Medical Services", ja: "救急救助学科", zh: "急救医疗系" },
  "식품영양학과": { en: "Food & Nutrition", ja: "食品栄養学科", zh: "食品营养系" },
  "수학과": { en: "Mathematics", ja: "数学科", zh: "数学系" },
  "통계학과": { en: "Statistics", ja: "統計学科", zh: "统计学系" },
  "물리학과": { en: "Physics", ja: "物理学科", zh: "物理学系" },
  "화학과": { en: "Chemistry", ja: "化学科", zh: "化学系" },
  "교육학과": { en: "Education", ja: "教育学科", zh: "教育学系" },
  "유아교육과": { en: "Early Childhood Education", ja: "幼児教育科", zh: "幼儿教育系" },
  "초등교육과": { en: "Elementary Education", ja: "初等教育科", zh: "初等教育系" },
  "체육교육과": { en: "Physical Education", ja: "体育教育科", zh: "体育教育系" },
  "시각디자인학과": { en: "Visual Design", ja: "視覚デザイン学科", zh: "视觉传达设计系" },
  "산업디자인학과": { en: "Industrial Design", ja: "産業デザイン学科", zh: "工业设计系" },
  "디자인학과": { en: "Design", ja: "デザイン学科", zh: "设计学系" },
  "연극영화학과": { en: "Theater & Film", ja: "演劇映画学科", zh: "戏剧电影系" },
  "음악학과": { en: "Music", ja: "音楽学科", zh: "音乐学系" },
  "실용음악학과": { en: "Applied Music", ja: "実用音楽学科", zh: "实用音乐系" },
};

const INLINE_TOKENS = [
  ["학생부교과", { en: "GPA Track", ja: "学生簿教科", zh: "学生簿教科" }],
  ["학생부종합", { en: "Holistic Track", ja: "学生簿総合", zh: "学生簿综合" }],
  ["학생부우수자", { en: "Top GPA Track", ja: "学生簿優秀者", zh: "内申优秀生" }],
  ["일반학생전형", { en: "General Student Track", ja: "一般学生選考", zh: "普通学生招生" }],
  ["지역인재", { en: "Regional Talent", ja: "地域人材", zh: "地区人才" }],
  ["지역균형", { en: "Regional Balance", ja: "地域均衡", zh: "地区均衡" }],
  ["일반전형", { en: "General Track", ja: "一般選考", zh: "普通招生" }],
  ["교과전형", { en: "GPA Track", ja: "教科選考", zh: "教科招生" }],
  ["종합전형", { en: "Holistic Track", ja: "総合選考", zh: "综合招生" }],
  ["논술전형", { en: "Essay Track", ja: "論述選考", zh: "论述招生" }],
  ["실기전형", { en: "Practical Track", ja: "実技選考", zh: "实技招生" }],
  ["정원외", { en: "Supernumerary", ja: "定員外", zh: "定员外" }],
  ["특성화고졸업자", { en: "Vocational High School", ja: "特性化高校卒業者", zh: "职业高中毕业生" }],
  ["특성화고", { en: "Vocational HS", ja: "特性化高", zh: "职业高中" }],
  ["농어촌학생", { en: "Rural Student", ja: "農漁村学生", zh: "农渔村学生" }],
  ["기초생활수급자", { en: "Low-Income", ja: "基礎生活受給者", zh: "基础生活保障" }],
  ["전남·광주", { en: "Jeonnam·Gwangju", ja: "全南・光州", zh: "全南·光州" }],
  ["수시", { en: "Early", ja: "随時", zh: "随时" }],
  ["정시", { en: "Regular", ja: "定時", zh: "定时" }],
  ["교과", { en: "GPA", ja: "教科", zh: "教科" }],
  ["종합", { en: "Holistic", ja: "総合", zh: "综合" }],
  ["논술", { en: "Essay", ja: "論述", zh: "论述" }],
  ["실기", { en: "Practical", ja: "実技", zh: "实技" }],
  ["수능", { en: "CSAT", ja: "修能", zh: "高考" }],
  ["서울특별시", { en: "Seoul", ja: "ソウル特別市", zh: "首尔特别市" }],
  ["부산광역시", { en: "Busan", ja: "釜山広域市", zh: "釜山广域市" }],
  ["대구광역시", { en: "Daegu", ja: "大邱広域市", zh: "大邱广域市" }],
  ["인천광역시", { en: "Incheon", ja: "仁川広域市", zh: "仁川广域市" }],
  ["광주광역시", { en: "Gwangju", ja: "光州広域市", zh: "光州广域市" }],
  ["대전광역시", { en: "Daejeon", ja: "大田広域市", zh: "大田广域市" }],
  ["울산광역시", { en: "Ulsan", ja: "蔚山広域市", zh: "蔚山广域市" }],
  ["세종특별자치시", { en: "Sejong", ja: "世宗特別自治市", zh: "世宗特别自治市" }],
  ["경기도", { en: "Gyeonggi", ja: "京畿道", zh: "京畿道" }],
  ["강원특별자치도", { en: "Gangwon", ja: "江原特別自治道", zh: "江原特别自治道" }],
  ["충청북도", { en: "Chungbuk", ja: "忠清北道", zh: "忠清北道" }],
  ["충청남도", { en: "Chungnam", ja: "忠清南道", zh: "忠清南道" }],
  ["전북특별자치도", { en: "Jeonbuk", ja: "全北特別自治道", zh: "全北特别自治道" }],
  ["전라남도", { en: "Jeonnam", ja: "全羅南道", zh: "全罗南道" }],
  ["경상북도", { en: "Gyeongbuk", ja: "慶尚北道", zh: "庆尚北道" }],
  ["경상남도", { en: "Gyeongnam", ja: "慶尚南道", zh: "庆尚南道" }],
  ["제주특별자치도", { en: "Jeju", ja: "済州特別自治道", zh: "济州特别自治道" }],
  ["서울", { en: "Seoul", ja: "ソウル", zh: "首尔" }],
  ["경기", { en: "Gyeonggi", ja: "京畿", zh: "京畿" }],
  ["인천", { en: "Incheon", ja: "仁川", zh: "仁川" }],
  ["부산", { en: "Busan", ja: "釜山", zh: "釜山" }],
  ["대구", { en: "Daegu", ja: "大邱", zh: "大邱" }],
  ["대전", { en: "Daejeon", ja: "大田", zh: "大田" }],
  ["광주", { en: "Gwangju", ja: "光州", zh: "光州" }],
  ["울산", { en: "Ulsan", ja: "蔚山", zh: "蔚山" }],
  ["세종", { en: "Sejong", ja: "世宗", zh: "世宗" }],
  ["강원", { en: "Gangwon", ja: "江原", zh: "江原" }],
  ["충북", { en: "Chungbuk", ja: "忠北", zh: "忠北" }],
  ["충남", { en: "Chungnam", ja: "忠南", zh: "忠南" }],
  ["전북", { en: "Jeonbuk", ja: "全北", zh: "全北" }],
  ["전남", { en: "Jeonnam", ja: "全南", zh: "全南" }],
  ["경북", { en: "Gyeongbuk", ja: "慶北", zh: "庆北" }],
  ["경남", { en: "Gyeongnam", ja: "慶南", zh: "庆南" }],
  ["제주", { en: "Jeju", ja: "済州", zh: "济州" }],
  ["캠퍼스", { en: "Campus", ja: "キャンパス", zh: "校区" }],
  ["국립", { en: "National", ja: "国立", zh: "国立" }],
  ["사립", { en: "Private", ja: "私立", zh: "私立" }],
  ["공립", { en: "Public", ja: "公立", zh: "公立" }],
  ["공식 홈페이지", { en: "Official Website", ja: "公式サイト", zh: "官方网站" }],
  ["대학 입학처", { en: "Admissions Office", ja: "大学入試処", zh: "大学招生办" }],
  ["입시결과", { en: "Admissions", ja: "入試結果", zh: "录取结果" }],
  ["입결", { en: "Cutoffs", ja: "入試結果", zh: "录取线" }],
  ["모집요강", { en: "Guidelines", ja: "募集要項", zh: "招生简章" }],
];

function applyDynamicPatterns(text, locale) {
  let out = text;

  // 전체/4년제/전문대 선호도 순위 (N개 대학)
  out = out.replace(/4년제\s*선호도\s*순위\s*\(([\d,]+)\s*개\s*대학\)/g, (_, n) =>
    locale === "en" ? `4-Year Preference Ranking (${n} Universities)` : locale === "ja" ? `4年制選好度ランキング（${n}校）` : `四年制偏好度排名（${n}所大学）`
  );
  out = out.replace(/전문대\s*선호도\s*순위\s*\(([\d,]+)\s*개\s*대학\)/g, (_, n) =>
    locale === "en" ? `College Preference Ranking (${n} Colleges)` : locale === "ja" ? `専門大選好度ランキング（${n}校）` : `专科偏好度排名（${n}所院校）`
  );
  out = out.replace(/전체\s*선호도\s*순위\s*\(([\d,]+)\s*개\s*대학\)/g, (_, n) =>
    locale === "en" ? `Full Preference Ranking (${n} Universities)` : locale === "ja" ? `全体選好度ランキング（${n}校）` : `全部偏好度排名（${n}所大学）`
  );

  // {name}님의 마이페이지
  out = out.replace(/^(.+?)님의\s*마이페이지$/g, (_, name) =>
    locale === "en" ? `${name}'s My Page` : locale === "ja" ? `${name}さんのマイページ` : `${name}的个人中心`
  );

  // Official PDF guide titles (before generic 학년도 replacement)
  out = out.replace(/(\d{4})\s*학년도\s*수시\s*모집요강(?:\s*PDF)?/g, (_, y) =>
    locale === "en" ? `${y} Early (Susi) Admissions Guide PDF` : locale === "ja" ? `${y}年度 随時募集要項 PDF` : `${y}学年 随时招生简章 PDF`
  );
  out = out.replace(/(\d{4})\s*학년도\s*정시\s*모집요강(?:\s*PDF)?/g, (_, y) =>
    locale === "en" ? `${y} Regular (Jeongsi) Admissions Guide PDF` : locale === "ja" ? `${y}年度 定時募集要項 PDF` : `${y}学年 定时招生简章 PDF`
  );
  out = out.replace(/(\d{4})\s*학년도\s*신입학\s*모집요강(?:\s*PDF)?/g, (_, y) =>
    locale === "en" ? `${y} Undergraduate Admissions Guide PDF` : locale === "ja" ? `${y}年度 新入学募集要項 PDF` : `${y}学年 本科招生简章 PDF`
  );
  out = out.replace(/(\d{4})\s*학년도\s*입학전형\s*시행계획(?:\s*PDF)?/g, (_, y) =>
    locale === "en" ? `${y} Admissions Implementation Plan PDF` : locale === "ja" ? `${y}年度 入試選考施行計画 PDF` : `${y}学年 招生实施计划 PDF`
  );

  // 2026학년도 -> AY 2026 / 2026年度 / 2026学年
  out = out.replace(/(\d{4})\s*학년도/g, (_, y) =>
    locale === "en" ? `AY ${y}` : locale === "ja" ? `${y}年度` : `${y}学年`
  );

  // 2026년 공시 -> Disclosed 2026 / 2026年公示 / 2026年公示
  out = out.replace(/(\d{4})\s*년\s*공시/g, (_, y) =>
    locale === "en" ? `Disclosed ${y}` : `${y}年公示`
  );

  // 2건 이상 -> 2+ records / 2件以上 / 2条以上
  out = out.replace(/([\d,]+)\s*건\s*이상/g, (_, n) =>
    locale === "en" ? `${n}+ records` : locale === "ja" ? `${n}件以上` : `${n}条以上`
  );

  // 10번의 선택이 모였어요 -> 10 votes collected / 10票が集まりました / 已收集10次选择
  out = out.replace(/([\d,]+)\s*번의\s*선택이\s*모였어요/g, (_, n) =>
    locale === "en" ? `${n} votes` : locale === "ja" ? `${n}票が集まりました` : `已收集 ${n} 次选择`
  );

  // 10전 · 9승 · 1패 -> 10 matches · 9W · 1L / 10戦・9勝・1敗 / 10场 · 9胜 · 1负
  out = out.replace(/([\d,]+)\s*전\s*·\s*([\d,]+)\s*승\s*·\s*([\d,]+)\s*패/g, (_, m, w, l) =>
    locale === "en"
      ? `${m} matches · ${w}W · ${l}L`
      : locale === "ja"
        ? `${m}戦・${w}勝・${l}敗`
        : `${m}场 · ${w}胜 · ${l}负`
  );

  // N회 -> N times / N回 / N次
  out = out.replace(/([\d,]+)\s*회/g, (_, n) =>
    locale === "en" ? `${n} times` : locale === "ja" ? `${n}回` : `${n}次`
  );

  // 2페이지 / 2 페이지 -> Page 2 / 2ページ / 第2页
  out = out.replace(/(\d+)\s*페이지/g, (_, n) =>
    locale === "en" ? `Page ${n}` : locale === "ja" ? `${n}ページ` : `第${n}页`
  );

  // 총 N건 / N건 -> N results / N件 / N条
  out = out.replace(/총\s*([\d,]+)\s*건/g, (_, n) =>
    locale === "en" ? `${n} results` : locale === "ja" ? `計${n}件` : `共${n}条`
  );
  out = out.replace(/([\d,]+)\s*건/g, (_, n) =>
    locale === "en" ? `${n} results` : locale === "ja" ? `${n}件` : `${n}条`
  );

  // N개 소재지 -> N Locations / Nか所 / N处校区
  out = out.replace(/([\d,]+)\s*개\s*소재지/g, (_, n) =>
    locale === "en" ? `${n} ${n === "1" ? "Location" : "Locations"}` : locale === "ja" ? `${n}か所` : `${n}处校区`
  );

  // N개 대학 -> N universities / N校 / N所大学
  out = out.replace(/([\d,]+)\s*개\s*대학/g, (_, n) =>
    locale === "en" ? `${n} universities` : locale === "ja" ? `${n}校` : `${n}所大学`
  );

  // N개 -> N / N件 / N个
  out = out.replace(/([\d,]+)\s*개/g, (_, n) =>
    locale === "en" ? `${n}` : locale === "ja" ? `${n}件` : `${n}个`
  );

  // N명 -> N seats / N名 / N人
  out = out.replace(/([\d,]+)\s*명/g, (_, n) =>
    locale === "en" ? `${n}` : locale === "ja" ? `${n}名` : `${n}人`
  );

  // N위 -> #N / N位 / 第N名
  out = out.replace(/([\d,]+)\s*위/g, (_, n) =>
    locale === "en" ? `#${n}` : locale === "ja" ? `${n}位` : `第${n}名`
  );

  // N표 -> N votes / N票 / N票
  out = out.replace(/([\d,]+)\s*표/g, (_, n) =>
    locale === "en" ? `${n} votes` : locale === "ja" ? `${n}票` : `${n}票`
  );

  // 3.45등급 / 3.45 등급 -> Grade 3.45 / 3.45等級 / 3.45等级
  out = out.replace(/(\d+(?:\.\d+)?)\s*등급/g, (_, n) =>
    locale === "en" ? `Grade ${n}` : locale === "ja" ? `${n}等級` : `${n}等级`
  );

  // 상위 N% -> Top N% / 上位N% / 前N%
  out = out.replace(/상위\s*(\d+(?:\.\d+)?)%/g, (_, n) =>
    locale === "en" ? `Top ${n}%` : locale === "ja" ? `上位${n}%` : `前${n}%`
  );

  // N만원 -> N0k KRW / N万ウォン / N万韩元
  out = out.replace(/([\d,.]+)\s*만원/g, (_, n) =>
    locale === "en" ? `${n}0k KRW` : locale === "ja" ? `${n}万ウォン` : `${n}万韩元`
  );

  // +6.18점 상승 -> +6.18 pts / +6.18点上昇 / +6.18分上升
  out = out.replace(/\+(\d+(?:\.\d+)?)점\s*상승/g, (_, n) =>
    locale === "en" ? `+${n} pts` : locale === "ja" ? `+${n}点上昇` : `+${n}分上升`
  );
  // 2026학년도 입시 참고
  out = out.replace(/(\d{4})\s*학년도\s*입시\s*참고/g, (_, y) =>
    locale === "en" ? `AY ${y} Cutoffs` : locale === "ja" ? `${y}年度 入試参考` : `${y}学年 参考线`
  );

  // N점 -> N pts / N点 / N分
  out = out.replace(/([\d,.]+)\s*점/g, (_, n) =>
    locale === "en" ? `${n} pts` : locale === "ja" ? `${n}点` : `${n}分`
  );

  return out;
}

/**
 * Translates any Korean UI text, university name, major name, or dynamic count/grade string
 * into the target locale ("en" | "ja" | "zh").
 */
export function translateText(raw, locale) {
  if (!raw || locale === "ko") return raw;
  if (!/[가-힣]/.test(raw)) return raw;

  const trimmed = raw.trim();
  if (!trimmed) return raw;

  // Specific UI patterns take precedence over fragmented substitutions.
  // The assembly board has its own counting units. Other pages can use
  // its banner and dialog copy without changing admissions seat counts.
  const ui = translateAdmissionsUI(trimmed, locale, translateText)
    ?? translateAccountUI(trimmed, locale)
    ?? (!/^[\d,]*[명표]$/.test(trimmed) ? translateAssemblyUI(trimmed, locale) : null);
  if (ui != null) return raw.replace(trimmed, () => ui);

  // 1. Exact phrase match
  const exactPhrase = FULL_UI_PHRASES[trimmed]?.[locale];
  if (exactPhrase !== undefined) {
    return raw.replace(trimmed, exactPhrase);
  }

  // 1.5 High-frequency DB track & major match (instant Tier 1)
  const exactDbTop = DB_TOP_TERMS[trimmed]?.[locale];
  if (exactDbTop) {
    return raw.replace(trimmed, exactDbTop);
  }

  // 2. Exact major match
  const exactMajor = MAJOR_TERMS[trimmed]?.[locale];
  if (exactMajor) {
    return raw.replace(trimmed, exactMajor);
  }

  // 3. University name replacement (covers all 363 Korean universities + aliases)
  let out = replaceUniversityNamesInText(raw, locale);

  // 4. Dynamic numeric/unit patterns (2026학년도, 12명, 3.45등급, 2페이지, 1위, etc.)
  out = applyDynamicPatterns(out, locale);

  // 5. Common inline major names if Hangul still remains
  if (/[가-힣]/.test(out)) {
    for (const [ko, map] of Object.entries(MAJOR_TERMS)) {
      if (out.includes(ko) && map[locale]) {
        out = out.split(ko).join(map[locale]);
        if (!/[가-힣]/.test(out)) break;
      }
    }
  }

  // 6. Common inline tokens (regions, tracks, labels)
  if (/[가-힣]/.test(out)) {
    for (const [ko, map] of INLINE_TOKENS) {
      if (out.includes(ko) && map[locale]) {
        out = out.split(ko).join(map[locale]);
        if (!/[가-힣]/.test(out)) break;
      }
    }
  }

  // 7. Compound Korean department/major morpheme fallback (e.g. 특수교육과, 스포츠재활복지학과)
  if (/[가-힣]/.test(out) && /(학과|학부|전공|교육과|공학과|과)$/.test(out.trim())) {
    out = translateCompoundMajor(out, locale);
  }

  // Clean raw underscore separators (e.g. 정원외_특성화고) for natural multilingual display
  if (out.includes("_") && !out.includes("http")) {
    out = out.replace(/_/g, " · ");
  }

  return out;
}

const MAJOR_MORPHEMES = [
  ["특수교육", { en: "Special Education ", ja: "特殊教育", zh: "特殊教育" }],
  ["유아교육", { en: "Early Childhood Education ", ja: "幼児教育", zh: "幼儿教育" }],
  ["초등교육", { en: "Elementary Education ", ja: "初等教育", zh: "初等教育" }],
  ["체육교육", { en: "Physical Education ", ja: "体育教育", zh: "体育教育" }],
  ["물리치료", { en: "Physical Therapy ", ja: "理学療法", zh: "物理治疗" }],
  ["작업치료", { en: "Occupational Therapy ", ja: "作業療法", zh: "作业治疗" }],
  ["임상병리", { en: "Clinical Pathology ", ja: "臨床病理", zh: "临床病理" }],
  ["응급구조", { en: "Emergency Medical ", ja: "救急救助", zh: "急救医疗" }],
  ["사회복지", { en: "Social Welfare ", ja: "社会福祉", zh: "社会福利" }],
  ["경찰행정", { en: "Police Administration ", ja: "警察行政", zh: "警察行政" }],
  ["소방안전", { en: "Fire Safety ", ja: "消防安全", zh: "消防安全" }],
  ["항공서비스", { en: "Aviation Service ", ja: "航空サービス", zh: "航空服务" }],
  ["항공정비", { en: "Aviation Maintenance ", ja: "航空整備", zh: "航空维修" }],
  ["치기공", { en: "Dental Technology ", ja: "歯科技工", zh: "口腔工艺" }],
  ["치위생", { en: "Dental Hygiene ", ja: "歯科衛生", zh: "口腔卫生" }],
  ["안경광학", { en: "Optometry ", ja: "眼鏡光学", zh: "眼视光学" }],
  ["수송시스템", { en: "Transport Systems ", ja: "輸送システム", zh: "运输系统" }],
  ["제약", { en: "Pharmaceutical ", ja: "製薬", zh: "制药" }],
  ["공공", { en: "Public ", ja: "公共", zh: "公共" }],
  ["스포츠", { en: "Sports ", ja: "スポーツ", zh: "体育" }],
  ["재활", { en: "Rehabilitation ", ja: "リハビリ", zh: "康复" }],
  ["복지", { en: "Welfare ", ja: "福祉", zh: "福利" }],
  ["보건", { en: "Health ", ja: "保健", zh: "保健" }],
  ["의료", { en: "Medical ", ja: "医療", zh: "医疗" }],
  ["간호", { en: "Nursing ", ja: "看護", zh: "护理" }],
  ["방사선", { en: "Radiology ", ja: "放射線", zh: "放射线" }],
  ["약학", { en: "Pharmacy ", ja: "薬学", zh: "药学" }],
  ["바이오", { en: "Bio ", ja: "バイオ", zh: "生物" }],
  ["생명", { en: "Life ", ja: "生命", zh: "生命" }],
  ["식품", { en: "Food ", ja: "食品", zh: "食品" }],
  ["영양", { en: "Nutrition ", ja: "栄養", zh: "营养" }],
  ["조리", { en: "Culinary ", ja: "調理", zh: "烹饪" }],
  ["외식", { en: "Foodservice ", ja: "外食", zh: "餐饮" }],
  ["호텔", { en: "Hotel ", ja: "ホテル", zh: "酒店" }],
  ["관광", { en: "Tourism ", ja: "観光", zh: "观光" }],
  ["항공", { en: "Aviation ", ja: "航空", zh: "航空" }],
  ["우주", { en: "Aerospace ", ja: "宇宙", zh: "航天" }],
  ["해양", { en: "Marine ", ja: "海洋", zh: "海洋" }],
  ["컴퓨터", { en: "Computer ", ja: "コンピュータ", zh: "计算机" }],
  ["소프트웨어", { en: "Software ", ja: "ソフトウェア", zh: "软件" }],
  ["인공지능", { en: "AI ", ja: "人工知能", zh: "人工智能" }],
  ["데이터", { en: "Data ", ja: "データ", zh: "数据" }],
  ["정보", { en: "Information ", ja: "情報", zh: "信息" }],
  ["통신", { en: "Communication ", ja: "通信", zh: "通信" }],
  ["보안", { en: "Security ", ja: "セキュリティ", zh: "安全" }],
  ["반도체", { en: "Semiconductor ", ja: "半導体", zh: "半导体" }],
  ["전자", { en: "Electronic ", ja: "電子", zh: "电子" }],
  ["전기", { en: "Electrical ", ja: "電気", zh: "电气" }],
  ["기계", { en: "Mechanical ", ja: "機械", zh: "机械" }],
  ["자동차", { en: "Automotive ", ja: "自動車", zh: "汽车" }],
  ["로봇", { en: "Robotics ", ja: "ロボット", zh: "机器人" }],
  ["건축", { en: "Architecture ", ja: "建築", zh: "建筑" }],
  ["토목", { en: "Civil ", ja: "土木", zh: "土木" }],
  ["환경", { en: "Environmental ", ja: "環境", zh: "环境" }],
  ["에너지", { en: "Energy ", ja: "エネルギー", zh: "能源" }],
  ["신소재", { en: "Materials ", ja: "新素材", zh: "新材料" }],
  ["화학", { en: "Chemical ", ja: "化学", zh: "化学" }],
  ["물리", { en: "Physics ", ja: "物理", zh: "物理" }],
  ["수학", { en: "Mathematics ", ja: "数学", zh: "数学" }],
  ["통계", { en: "Statistics ", ja: "統計", zh: "统计" }],
  ["산업", { en: "Industrial ", ja: "産業", zh: "工业" }],
  ["경영", { en: "Business ", ja: "経営", zh: "经营" }],
  ["경제", { en: "Economics ", ja: "経済", zh: "经济" }],
  ["금융", { en: "Finance ", ja: "金融", zh: "金融" }],
  ["회계", { en: "Accounting ", ja: "会計", zh: "会计" }],
  ["세무", { en: "Tax ", ja: "税務", zh: "税务" }],
  ["무역", { en: "Trade ", ja: "貿易", zh: "贸易" }],
  ["물류", { en: "Logistics ", ja: "物流", zh: "物流" }],
  ["부동산", { en: "Real Estate ", ja: "不動産", zh: "房地产" }],
  ["행정", { en: "Public Admin ", ja: "行政", zh: "行政" }],
  ["경찰", { en: "Police ", ja: "警察", zh: "警察" }],
  ["소방", { en: "Fire ", ja: "消防", zh: "消防" }],
  ["군사", { en: "Military ", ja: "軍事", zh: "军事" }],
  ["정치", { en: "Political ", ja: "政治", zh: "政治" }],
  ["외교", { en: "Diplomacy ", ja: "外交", zh: "外交" }],
  ["법학", { en: "Law ", ja: "法学", zh: "法学" }],
  ["심리", { en: "Psychology ", ja: "心理", zh: "心理" }],
  ["상담", { en: "Counseling ", ja: "相談", zh: "咨询" }],
  ["아동", { en: "Child ", ja: "児童", zh: "儿童" }],
  ["청소년", { en: "Youth ", ja: "青少年", zh: "青少年" }],
  ["사회", { en: "Social ", ja: "社会", zh: "社会" }],
  ["국제", { en: "International ", ja: "国際", zh: "国际" }],
  ["글로벌", { en: "Global ", ja: "グローバル", zh: "全球" }],
  ["미디어", { en: "Media ", ja: "メディア", zh: "媒体" }],
  ["방송", { en: "Broadcasting ", ja: "放送", zh: "广播" }],
  ["영상", { en: "Film & Video ", ja: "映像", zh: "影像" }],
  ["영화", { en: "Film ", ja: "映画", zh: "电影" }],
  ["연극", { en: "Theater ", ja: "演劇", zh: "戏剧" }],
  ["애니메이션", { en: "Animation ", ja: "アニメーション", zh: "动画" }],
  ["게임", { en: "Game ", ja: "ゲーム", zh: "游戏" }],
  ["디자인", { en: "Design ", ja: "デザイン", zh: "设计" }],
  ["패션", { en: "Fashion ", ja: "ファッション", zh: "时尚" }],
  ["뷰티", { en: "Beauty ", ja: "ビューティー", zh: "美容" }],
  ["미용", { en: "Cosmetology ", ja: "美容", zh: "美容" }],
  ["음악", { en: "Music ", ja: "音楽", zh: "音乐" }],
  ["미술", { en: "Fine Arts ", ja: "美術", zh: "美术" }],
  ["예술", { en: "Arts ", ja: "芸術", zh: "艺术" }],
  ["문화", { en: "Culture ", ja: "文化", zh: "文化" }],
  ["콘텐츠", { en: "Contents ", ja: "コンテンツ", zh: "内容" }],
  ["체육", { en: "Physical Ed. ", ja: "体育", zh: "体育" }],
  ["레저", { en: "Leisure ", ja: "レジャー", zh: "休闲" }],
  ["태권도", { en: "Taekwondo ", ja: "テコンドー", zh: "跆拳道" }],
  ["교육", { en: "Education ", ja: "教育", zh: "教育" }],
  ["융합", { en: "Convergence ", ja: "融合", zh: "融合" }],
  ["공학", { en: "Engineering ", ja: "工学", zh: "工程" }],
  ["과학", { en: "Science ", ja: "科学", zh: "科学" }],
  ["학과", { en: " Dept.", ja: "学科", zh: "系" }],
  ["학부", { en: " School", ja: "学部", zh: "学部" }],
  ["전공", { en: " Major", ja: "専攻", zh: "专业" }],
  ["과", { en: " Dept.", ja: "科", zh: "系" }],
];

function translateCompoundMajor(text, locale) {
  let out = text;
  for (const [ko, map] of MAJOR_MORPHEMES) {
    if (out.includes(ko) && map[locale]) {
      out = out.split(ko).join(map[locale]);
      if (!/[가-힣]/.test(out)) break;
    }
  }
  return locale === "en" ? out.replace(/\s+/g, " ").trim() : out;
}
