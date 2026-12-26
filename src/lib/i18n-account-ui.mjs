import { replaceUniversityNamesInText } from "./i18n-universities.mjs";

// Messages displayed by the account, voting, and AI clients, including API errors.
const copy = new Map([
  ["요청 출처가 올바르지 않습니다.", ["Invalid request origin.", "リクエストの送信元が無効です。", "请求来源无效。"]],
  ["JSON 요청만 허용합니다.", ["Only JSON requests are accepted.", "JSON形式でリクエストしてください。", "仅接受 JSON 请求。"]],
  ["AI 입결 기능은 연결 준비 중입니다.", ["AI admissions search is not ready yet.", "AI入試結果検索は準備中です。", "AI 录取查询正在准备中。"]],
  ["질문을 입력해 주세요.", ["Enter your question.", "質問を入力してください。", "请输入问题。"]],
  ["2~500자로 질문을 입력해 주세요.", ["Enter a question of 2–500 characters.", "質問は2～500文字で入力してください。", "请输入 2 至 500 个字符的问题。"]],
  ["이전 검색 조건을 확인해 주세요.", ["Check your previous search filters.", "前回の検索条件を確認してください。", "请检查上次的搜索条件。"]],
  ["이전 검색 조건을 확인하거나 새 질문을 시작해 주세요.", ["Check your previous search filters or start a new question.", "前回の検索条件を確認するか、新しい質問を入力してください。", "请检查上次的搜索条件或重新提问。"]],
  ["잠시 후 다시 검색해 주세요. 1분에 두 번 검색할 수 있습니다.", ["Try again shortly. You can search twice per minute.", "しばらくしてから再度お試しください。検索は1分間に2回までです。", "请稍后重试。每分钟最多可搜索两次。"]],
  ["내신 평균등급을 포함하여 질문해 주세요. 예: 내신 3.0등급 서울 간호학과", ["Include your average school grade, e.g. nursing in Seoul with a 3.0 average.", "高校の平均評定を含めてください。例：評定3.0でソウルの看護学科", "请填写高中平均等级，例如高中平均等级 3.0，首尔护理专业。"]],
  ["AI 검색 한도에 도달했습니다. 잠시 후 다시 시도하거나 일반 입결 검색을 이용해 주세요.", ["AI search limit reached. Try again later or use the standard admissions search.", "AI検索の上限に達しました。しばらくしてから再度試すか、通常の入試結果検索をご利用ください。", "已达 AI 搜索上限。请稍后重试或使用普通录取查询。"]],
  ["AI 검색을 처리하지 못했습니다. 잠시 후 다시 시도하거나 일반 입결 검색을 이용해 주세요.", ["AI search failed. Try again later or use the standard admissions search.", "AI検索に失敗しました。しばらくしてから再度試すか、通常の入試結果検索をご利用ください。", "AI 搜索失败。请稍后重试或使用普通录取查询。"]],
  ["JSON 형식을 확인해 주세요.", ["Check the JSON format.", "JSONの形式を確認してください。", "请检查 JSON 格式。"]],
  ["AI 입결 API 서버에 연결하지 못했습니다.", ["Could not connect to the AI admissions API.", "AI入試結果APIに接続できませんでした。", "无法连接到 AI 录取查询 API。"]],
  ["VS 기능은 이전 준비 중입니다.", ["Voting is being migrated.", "投票機能は移行準備中です。", "投票功能正在准备迁移。"]],
  ["지원하지 않는 VS 요청입니다.", ["Unsupported voting request.", "この投票リクエストには対応していません。", "不支持此投票请求。"]],
  ["VS 서버가 아직 연결되지 않았습니다.", ["The voting server is not connected yet.", "投票サーバーはまだ接続されていません。", "尚未连接投票服务器。"]],
  ["허용되지 않은 요청입니다.", ["Request not allowed.", "許可されていないリクエストです。", "不允许此请求。"]],
  ["JSON만 허용합니다.", ["Only JSON is accepted.", "JSON形式のみ受け付けます。", "仅接受 JSON 格式。"]],
  ["요청 크기가 너무 큽니다.", ["Request too large.", "リクエストのサイズが大きすぎます。", "请求过大。"]],
  ["VS API 서버 응답이 지연되거나 연결되지 않았습니다.", ["The voting API timed out or could not be reached.", "投票APIがタイムアウトしたか、接続できませんでした。", "投票 API 响应超时或无法连接。"]],
  ["일시적인 오류가 발생했습니다", ["Temporary error", "一時的なエラーが発生しました", "出现临时错误"]],
  ["페이지를 불러오는 중 문제가 생겼습니다. 다시 시도하거나 홈으로 이동해 주세요.", ["Could not load this page. Try again or return to the home page.", "ページを読み込めませんでした。再度試すか、ホームに戻ってください。", "页面加载失败。请重试或返回首页。"]],
  ["마이페이지 →", ["My page →", "マイページ →", "个人中心 →"]],
  ["저장한 대학 2~3곳을 선택해 공개 입결을 비교하세요.", ["Select two or three saved universities to compare published admissions results.", "保存した大学を2～3校選び、公表された入試結果を比較できます。", "选择 2 至 3 所已收藏的大学，比较公开录取结果。"]],
  ["저장된 대학 중 2~3곳을 다시 선택해 주세요.", ["Please reselect two or three saved universities.", "保存した大学から2～3校を選び直してください。", "请重新选择 2 至 3 所已收藏的大学。"]],
  ["컷", ["cutoff", "ライン", "分数线"]],
  ["공개된 입결 요약이 없습니다.", ["No admissions summary has been published.", "入試結果の概要は公表されていません。", "尚未公布录取结果摘要。"]],
  ["대학 단위 요약입니다. 학과·전형별 조건은 원문 입시결과를 확인해 주세요.", ["This is a university-wide summary. See the original results for details by major and admissions track.", "大学全体の概要です。学科・選抜方式ごとの条件は入試結果の原文をご確認ください。", "这里汇总了全校数据。各专业和招生类别的具体条件请查看原始录取结果。"]],
  ["선택", ["Selected", "選択", "已选"]],
  ["첫 페이지로 돌아가기", ["Back to the first page", "最初のページに戻る", "返回第一页"]],
  ["로그인한 상태에서 투표하면 이곳에 기록이 남아요.", ["Votes cast while signed in will appear here.", "ログイン中に投票すると、ここに履歴が表示されます。", "登录后投票，记录会显示在这里。"]],
  ["건너뜀", ["Skipped", "スキップ済み", "已跳过"]],
  ["선택 기록 없음", ["No selection recorded", "選択履歴なし", "无选择记录"]],
  ["대학 투표하러 가기 →", ["Vote for a university →", "大学投票へ →", "前往大学投票 →"]],
  ["주요 메뉴", ["Main navigation", "メインメニュー", "主菜单"]],
  ["내 계정", ["My account", "マイアカウント", "我的账户"]],
  ["번의 선택으로 만든 개인 결과", ["choices shaped your personal results", "回の選択に基づく個人結果", "次选择生成的个人结果"]],
  ["· 상대 선택", ["· Other university selected", "· 相手校を選択", "· 选择了另一所大学"]],
  ["홈으로 돌아가기", ["Back to home", "ホームに戻る", "返回首页"]],
  ["이용약관 보기 →", ["View terms of service →", "利用規約を見る →", "查看服务条款 →"]],
  ["개인정보처리방침 보기 →", ["View privacy policy →", "プライバシーポリシーを見る →", "查看隐私政策 →"]],

  // Legal text is split at links and inline code by the browser.
  ["K-unirank(이하 “서비스”, 도메인: https://k-unirank.com)는 「개인정보 보호법」 및 관련 법령, 그리고 Google API 서비스 사용자 데이터 정책(Google API Services User Data Policy)을 준수하며 이용자의 개인정보를 안전하게 보호합니다.", [
    "K-unirank (the “Service”, https://k-unirank.com) safeguards your personal information in compliance with Korea’s Personal Information Protection Act, related laws and the Google API Services User Data Policy.",
    "K-unirank（以下「本サービス」、https://k-unirank.com）は、韓国の個人情報保護法および関連法令、Google API サービスのユーザーデータ ポリシーを遵守し、利用者の個人情報を安全に保護します。",
    "K-unirank（以下简称“本服务”，域名为 https://k-unirank.com）遵守韩国《个人信息保护法》及相关法规和《Google API 服务用户数据政策》，保护用户的个人信息安全。"
  ]],
  ["아이디(사용자명), 비밀번호(단방향 암호화 저장), 닉네임(선택)", ["Username, password (stored as a one-way hash) and optional nickname", "ユーザーID（ユーザー名）、パスワード（一方向ハッシュで保存）、ニックネーム（任意）", "账号（用户名）、密码（以单向哈希值存储）、昵称（可选）"]],
  [")만 요청하며 Google Drive·Gmail·캘린더 등 기타 개인 데이터에는 일절 접근하지 않습니다.", [") and does not access other personal data, including Google Drive, Gmail or Calendar.", "）のみを要求し、Google ドライブ、Gmail、カレンダーなどの他の個人データには一切アクセスしません。", "），不会访问 Google 云端硬盘、Gmail、日历等其他个人数据。"]],
  ["카카오 계정 고유 식별자, 닉네임 또는 이메일(동의 항목에 한함)", ["Unique Kakao account ID, nickname or email address, limited to the items you consent to share", "Kakaoアカウントの固有ID、ニックネームまたはメールアドレス（同意した項目のみ）", "Kakao 账号唯一标识符、昵称或邮箱（仅限用户同意的项目）"]],
  ["사용자가 직접 저장한 관심대학 목록, 모의/내신 성적 비교 기록, 대학 VS 선호도 투표 기록, AI 입결 질문 이용 횟수", ["Your saved universities, mock exam and school grade comparison history, university preference votes and number of AI admissions questions asked", "利用者が保存したお気に入り大学、模試・高校評定の比較履歴、大学の選好投票履歴、AI入試結果検索の質問回数", "用户收藏的大学、模拟考试和高中成绩对比记录、大学偏好投票记录及 AI 录取提问次数"]],
  ["접속 IP, 브라우저·기기 정보, 언어 설정 쿠키, 서비스 방문 기록 및 오류 로그(보안·부정 이용 방지 및 서비스 품질 개선 목적)", ["IP address, browser and device details, language preference cookies, visit history and error logs for security, abuse prevention and service improvement", "接続元IPアドレス、ブラウザ・端末情報、言語設定Cookie、訪問履歴、エラーログ（セキュリティ対策、不正利用防止、サービス品質向上のため）", "访问 IP 地址、浏览器和设备信息、语言偏好 Cookie、访问记录及错误日志（用于保障安全、防止滥用和改进服务）"]],
  ["K-unirank가 Google OAuth를 통해 수신한 정보의 사용은 Google API 서비스 사용자 데이터 정책(제한적 사용 요건 포함)을 준수합니다. 수집된 Google 계정 정보는 오직 서비스 내 회원 인증 및 계정 식별 목적으로만 사용되며, 제3자에게 판매하거나 광고 타겟팅 목적으로 제공하지 않습니다.", [
    "K-unirank uses information received through Google OAuth in compliance with the Google API Services User Data Policy, including its Limited Use requirements. Google account data is used solely to authenticate members and identify accounts within the Service. It is never sold to third parties or shared for ad targeting.",
    "K-unirankはGoogle OAuthで取得した情報の利用にあたり、Google API サービスのユーザーデータ ポリシー（限定使用の要件を含む）を遵守します。Googleアカウント情報は本サービス内の会員認証およびアカウント識別にのみ使用し、第三者への販売や広告のターゲティングを目的とした提供は行いません。",
    "K-unirank 在使用通过 Google OAuth 获取的信息时遵守《Google API 服务用户数据政策》（包括有限使用要求）。收集的 Google 账号信息仅用于本服务的会员验证和账号识别，不会出售给第三方，也不会用于定向广告投放。"
  ]],
  ["서비스는 원칙적으로 이용자의 개인정보를 외부에 판매하거나 무단으로 제3자에게 제공하지 않습니다. 다만 안정적인 서비스 운영을 위해 아래 인프라 및 분석 도구를 이용합니다.", ["As a rule, the Service does not sell personal information or disclose it to third parties without authorization. It uses the following infrastructure and analytics tools to maintain reliable operations.", "本サービスは原則として利用者の個人情報を外部に販売したり、無断で第三者に提供したりしません。安定した運営のために以下のインフラおよび分析ツールを使用します。", "本服务原则上不会对外出售用户的个人信息或擅自向第三方提供。为保障稳定运行，本服务使用以下基础设施和分析工具。"]],
  ["이용자는 언제든지", ["You can visit", "利用者はいつでも", "您可随时前往"]],
  ["에서 본인의 계정 정보·관심대학을 조회하거나 수정할 수 있으며, 회원 탈퇴를 통해 개인정보의 삭제를 요청할 수 있습니다. Google 계정 연동 해제는 Google 계정 보안 설정에서도 언제든지 가능합니다.", [" at any time to view or edit your account information and saved universities. You can request deletion of your personal information by closing your account. You can also unlink your Google account at any time in Google’s security settings.", "でアカウント情報やお気に入り大学を確認・変更できます。退会することで個人情報の削除を請求できます。Googleアカウントのセキュリティ設定からも、いつでも連携を解除できます。", "查看或修改账号信息和收藏的大学，也可通过注销账号申请删除个人信息。您还可随时在 Google 账号安全设置中解除关联。"]],
  ["개인정보 처리와 관련한 문의, 열람·정정·삭제 요청은 아래 연락처로 접수해 주시면 지체 없이 안내해 드립니다.", ["Contact us below with privacy questions or requests to access, correct or delete your data. We will respond promptly.", "個人情報の取り扱いに関するお問い合わせや開示・訂正・削除のご請求は、以下の連絡先にお寄せください。速やかにご案内します。", "如需咨询个人信息处理事宜，或申请查阅、更正、删除个人信息，请通过以下方式联系我们。我们将及时回复。"]],
  ["본 방침이 변경되는 경우 시행일 전 본 페이지를 통해 공지합니다.", ["We will announce any changes on this page before they take effect.", "本方針を変更する場合は、施行日前にこのページでお知らせします。", "如本政策有变更，我们将在生效前于本页公告。"]],
  ["본 약관은 K-unirank(이하 “서비스”, 도메인: https://k-unirank.com)가 제공하는 대한민국 대학 입시결과 조회, 성적 비교, 대학 순위, AI 입결 검색 및 대학 VS 투표 서비스의 이용 조건과 절차, 이용자와 서비스 간의 권리·의무 및 책임사항을 규정합니다.", [
    "These terms govern the use of K-unirank (the “Service”, https://k-unirank.com), including its Korean university admissions results, grade comparisons, university rankings, AI admissions search and university voting. They define the procedures, rights, duties and responsibilities of users and the Service.",
    "本規約は、K-unirank（以下「本サービス」、https://k-unirank.com）が提供する韓国の大学入試結果の検索、成績比較、大学ランキング、AI入試結果検索、大学対決投票の利用条件と手続き、ならびに利用者と本サービスの権利・義務および責任を定めます。",
    "本条款规定了 K-unirank（以下简称“本服务”，域名为 https://k-unirank.com）所提供的韩国大学录取结果查询、成绩对比、大学排名、AI 录取查询及大学对决投票的使用条件和流程，以及用户与本服务之间的权利、义务和责任。"
  ]],
  ["위반 행위가 확인될 경우 서비스는 사전 통지 없이 이용 제한 또는 계정 정지 조치를 취할 수 있습니다.", ["If a violation is confirmed, the Service may restrict access or suspend the account without prior notice.", "違反が確認された場合、本サービスは事前通知なく利用を制限し、またはアカウントを停止することがあります。", "如确认存在违规行为，本服务可不经事先通知限制使用或暂停账号。"]],
  ["서비스는 시스템 점검, 서버 장애, 데이터 갱신, 운영상 필요에 따라 제공 내용의 전부 또는 일부를 변경하거나 일시 중단할 수 있습니다.", ["The Service may change or temporarily suspend some or all features for maintenance, server failures, data updates or operational needs.", "本サービスはシステム点検、サーバー障害、データ更新、運営上の必要に応じて、提供内容の全部または一部を変更・一時停止することがあります。", "因系统维护、服务器故障、数据更新或运营需要，本服务可变更或暂停全部或部分服务内容。"]],
  ["서비스가 제작한 UI, 소프트웨어, 편집물 및 브랜드에 관한 권리는 K-unirank에 귀속되며, 각 대학 입학처 및 공공기관의 원문 자료에 대한 저작권은 해당 원저작권자에게 귀속됩니다.", ["K-unirank owns the rights to the interfaces, software, compilations and branding it creates. The original rights holders retain copyright in materials from university admissions offices and public agencies.", "本サービスが制作したUI、ソフトウェア、編集物およびブランドの権利はK-unirankに帰属します。各大学の入試担当部署や公的機関の原資料の著作権は各権利者に帰属します。", "本服务制作的界面、软件、汇编作品和品牌的相关权利归 K-unirank 所有。各大学招生部门和公共机构原始资料的著作权归原著作权人所有。"]],
  ["본 약관은 관련 법령의 범위 내에서 개정될 수 있으며, 개정 시 본 페이지를 통해 공지합니다. 본 약관과 서비스 이용에 관한 분쟁은 대한민국 법령을 준거법으로 합니다.", ["These terms may be revised as permitted by applicable law. Revisions will be announced on this page. The laws of the Republic of Korea govern disputes concerning these terms and use of the Service.", "本規約は関連法令の範囲内で改定でき、改定時はこのページでお知らせします。本規約および本サービスの利用に関する紛争には大韓民国の法令を適用します。", "本条款可在相关法律法规允许的范围内修订，并在本页公告。涉及本条款及服务使用的争议适用韩国法律法规。"]],
  ["관심 목록에서 해제했어요.", ["Removed from favorites.", "お気に入りから削除しました。", "已取消收藏。"]],
  ["관심 해제 확인", ["Confirm removal from favorites", "お気に入りからの削除を確認", "确认取消收藏"]],
  ["해제할까요?", ["Remove from favorites?", "お気に入りから削除しますか？", "取消收藏？"]],
  ["취소", ["Cancel", "キャンセル", "取消"]],
  ["처리 중", ["Processing", "処理中", "处理中"]],
  ["해제", ["Remove", "削除", "移除"]],
  ["학교", ["school", "学校", "学校"]],
  ["관심", ["Saved", "お気に入りの", "收藏的"]],
  ["목록을 불러오지 못했어요.", ["list could not be loaded.", "の一覧を読み込めませんでした。", "列表加载失败。"]],
  ["검색 조건에 맞는", ["No matching", "条件に合う", "没有符合条件的"]],
  ["가 없어요.", ["found.", "がありません。", "。"]],
  ["검색 지우기", ["Clear search", "検索をクリア", "清空搜索"]],
  ["관심 대학을 모아보세요", ["Save your favorite universities", "気になる大学を保存しましょう", "收藏感兴趣的大学"]],
  ["궁금한 학과를 저장해 보세요", ["Save majors that interest you", "気になる学科を保存しましょう", "收藏感兴趣的专业"]],
  ["대학 상세에서 관심 대학을 등록하면 최대 3곳까지 비교할 수 있어요.", ["Save universities on their detail pages to compare up to three at a time.", "大学の詳細ページでお気に入りに登録すると、最大3校を比較できます。", "在大学详情页收藏大学后，最多可同时对比 3 所。"]],
  ["학과별 입결 화면에서 관심 학과를 등록할 수 있어요.", ["Save a major from its admissions results page.", "学科別の入試結果ページから学科を保存できます。", "可在专业录取结果页收藏专业。"]],
  ["님의 마이페이지", ["’s page", "さんのマイページ", "的个人中心"]],
  ["관리자 페이지", ["Admin dashboard", "管理画面", "管理面板"]],
  ["나의 대학 탐색", ["My university search", "大学探しメニュー", "我的大学探索"]],
  ["관심 목록 검색", ["Search favorites", "お気に入りを検索", "搜索收藏"]],
  ["대학, 학과, 지역 검색", ["Search by university, major or region", "大学・学科・地域で検索", "搜索大学、专业或地区"]],
  ["관심 목록 정렬", ["Sort favorites", "お気に入りの並べ替え", "收藏排序"]],
  ["기본순", ["Default", "標準順", "默认排序"]],
  ["가나다순", ["Korean alphabetical order", "ハングル順", "韩文字母顺序"]],
  ["검색 결과 · 대학", ["Results · Universities", "検索結果 · 大学", "搜索结果 · 大学"]],
  ["곳 · 학과", [" · Majors", "校 · 学科", "所 · 专业"]],
  ["입결 비교", ["Compare admissions", "入試結果を比較", "录取对比"]],
  ["비교에서 제외", ["Remove from comparison", "比較から外す", "从对比中移除"]],
  ["목록에서 대학 2~3곳을 선택하세요.", ["Select two or three universities from the list.", "一覧から大学を2～3校選んでください。", "请从列表中选择 2 至 3 所大学。"]],
  ["비교하기", ["Compare", "比較する", "对比"]],
  ["1곳 더 선택", ["Select one more", "あと1校選択", "再选 1 所"]],
  ["비교 선택", ["Select for comparison", "比較対象に選択", "选入对比"]],
  ["입결 보기", ["View results", "入試結果を見る", "查看录取结果"]],
  ["관심 대학 비교 화면 열기", ["Compare saved universities", "お気に入り大学の比較画面へ", "打开收藏大学对比页"]],
  ["탈퇴하면 관심 대학·학과와 소셜 계정 연동 정보가 삭제되며 복구할 수 없습니다.", ["Deleting your account permanently removes your saved universities, majors and linked social account information.", "退会すると、お気に入り大学・学科とソーシャルアカウントの連携情報が削除され、復元できません。", "注销账号后，收藏的大学、专业及社交账号关联信息将永久删除，无法恢复。"]],
  ["회원 탈퇴", ["Delete account", "退会", "注销账号"]],
  ["정말 영구 탈퇴하시겠어요?", ["Permanently delete your account?", "アカウントを完全に削除しますか？", "确定永久注销账号吗？"]],
  ["정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", ["Could not load the information. Please try again later.", "情報を読み込めませんでした。しばらくしてからもう一度お試しください。", "信息加载失败，请稍后重试。"]],
  ["관리자 계정으로 로그인해 서비스 상태와 이용 현황을 확인하세요.", ["Sign in as an administrator to see service status and usage.", "管理者としてログインすると、サービスの状態と利用状況を確認できます。", "使用管理员账号登录，查看服务状态和使用情况。"]],
  ["관심 대학과 학과를 모아두고, 최대 세 대학의 입결을 한눈에 비교해 보세요.", ["Save universities and majors, then compare admissions results for up to three universities.", "大学と学科を保存して、最大3校の入試結果を比較しましょう。", "收藏大学和专业，一次对比最多 3 所大学的录取结果。"]],
  ["내 마이페이지로 이동", ["Go to my page", "マイページへ", "转到个人中心"]],
  ["관리자 계정으로 로그인", ["Sign in as administrator", "管理者としてログイン", "管理员登录"]],
  ["로그인하고 관심 목록 보기", ["Sign in to view favorites", "ログインしてお気に入りを見る", "登录查看收藏"]],
  ["홈으로", ["Home", "ホームへ", "返回首页"]],

  ["전국 363개 대학 중 두 대학을 1:1로 비교 선택하고, 내 취향이 반영된 대학 TOP10과 실시간 선호도 순위를 확인하세요.", ["Choose between pairs of 363 universities and see your personal top 10 and live preference rankings.", "全国363校から2校ずつ比較・選択して、自分だけのトップ10とリアルタイムの選好ランキングを確認しましょう。", "从全国 363 所大学中逐对比较选择，查看个人前十名和实时偏好排名。"]],
  ["원격·사이버", ["Distance and online", "通信制・オンライン", "远程与网络大学"]],
  ["투표 대학 유형", ["University type for voting", "投票する大学の種類", "投票院校类型"]],
  ["입결 정보 접기", ["Hide admissions data", "入試情報を閉じる", "收起录取信息"]],
  ["현재", ["Current", "現在", "当前"]],
  ["대학 선호도 투표", ["University preference vote", "大学選好投票", "大学偏好投票"]],
  ["나만의 대학 순위", ["My university rankings", "自分だけの大学ランキング", "我的大学排名"]],
  ["대학 월드컵", ["University tournament", "大学対決", "大学对决"]],
  ["홈", ["Home", "ホーム", "首页"]],
  ["대학 VS 투표 · 1:1 대학 선호도 대결·나만의 TOP10", ["University voting · Head-to-head matchups and your top 10", "大学投票 · 1対1の大学対決と自分だけのトップ10", "大学投票 · 一对一大学对决与个人前十名"]],
  ["중앙대 컴퓨터공학과 교과 입결 알려줘", ["Show computer engineering admissions results at Chung-Ang University for the school-grade track.", "中央大学のコンピュータ工学科の教科成績型入試結果を教えて", "查询中央大学计算机工程专业的高中学科成绩类录取结果"]],
  ["내신 3.0등급에 가까운 수도권 간호학과", ["Find nursing programs near a 3.0 school grade in the Seoul metropolitan area.", "高校評定3.0に近い首都圏の看護学科を探して", "查找高中等级接近 3.0 的首都圈护理专业"]],
  ["경희대와 중앙대 경영학과 교과 입결 비교", ["Compare school-grade admissions results for business at Kyung Hee and Chung-Ang universities.", "慶熙大学と中央大学の経営学科の教科成績型入試結果を比較して", "对比庆熙大学和中央大学经营学专业的高中学科成绩类录取结果"]],
  ["연세대 수시 모집요강에서 수능 최저 찾아줘", ["Find the minimum CSAT requirements in Yonsei’s early admissions guide.", "延世大学の随時募集要項から共通試験の最低基準を探して", "在延世大学提前招生简章中查找韩国高考最低要求"]],
  ["어떤 대학과 학과가 궁금하세요?", ["Which university and major interest you?", "気になる大学や学科はありますか？", "你想了解哪所大学和哪个专业？"]],
  ["대학명과 함께 입결, 내신 등급, 모집요강을 물어보세요.", ["Include a university name and ask about results, school grades or admissions guides.", "大学名を添えて、入試結果、高校評定、募集要項について質問してください。", "请输入大学名称，询问录取结果、高中等级或招生简章。"]],
  ["· 로그인 후 질문하기", ["· Sign in to ask", "· ログインして質問", "· 登录后提问"]],
  ["지금은 공개 입결을 찾거나 내 점수와 비교할 수 있어요.", ["You can still search published results or compare them with your grades.", "公開された入試結果の検索や自分の成績との比較ができます。", "您仍可查询公开录取结果或与自己的成绩进行对比。"]],
  ["로그인하고 AI 입결 검색하기", ["Sign in to use AI admissions search", "ログインしてAI入試結果検索を使う", "登录使用 AI 录取查询"]],
  ["로그인하면 내신과 공개 입결을 비교하고 공식 모집요강을 확인할 수 있어요.", ["Sign in to compare your grades with published results and check official admissions guides.", "ログインすると、高校評定と公開入試結果を比較し、公式募集要項を確認できます。", "登录后可对比高中成绩与公开录取结果，并查看官方招生简章。"]],
  ["내신", ["School grade", "高校評定", "高中等级"]],
  ["등급 ·", [" grade ·", "等級 ·", "等级 ·"]],
  ["과", ["versus", "と", "与"]],
  ["등급 차이", [" grade difference", "等級差", "级之差"]],
  ["· 경쟁률", ["· Competition ratio", "· 倍率", "· 竞争比"]],
  ["검색한 대학", ["Universities searched", "検索した大学", "已查询的大学"]],
  ["곳", [" schools", "校", "所"]],
  ["년", [" yr", "年", "年"]],
  ["학년도 · PDF", [" · PDF", "年度 · PDF", "学年 · PDF"]],
  ["학년도 · 공개 입결", [" · Published results", "年度 · 公開入試結果", "学年 · 公开录取结果"]],
  ["지원 전 대학 입학처에서 최신 모집요강과 정정 공지를 확인해 주세요.", ["Check the latest guide and corrections from the university’s admissions office before applying.", "出願前に大学の入試担当部署で最新の募集要項と訂正のお知らせをご確認ください。", "报考前请向大学招生部门确认最新招生简章和更正公告。"]],
  ["질문과 답변", ["Questions and answers", "質問と回答", "问答"]],
  ["입결 자료를 확인하고 있어요.", ["Checking admissions data…", "入試結果を確認中です。", "正在核对录取数据。"]],
  ["답변을 확인해 주세요.", ["Your answer is ready.", "回答をご確認ください。", "请查看回答。"]],
  ["이어서 질문하세요", ["Ask a follow-up question", "続けて質問してください", "继续提问"]],
  ["대학 입시에 대해 질문하세요", ["Ask about university admissions", "大学入試について質問してください", "询问大学招生相关问题"]],
  ["이전 질문의 조건을 이어서 검색해요.", ["The search keeps your previous filters.", "前の質問の条件を引き継いで検索します。", "将沿用上次提问的搜索条件。"]],
  ["공개된 입시 자료에서 답변을 찾아요.", ["Answers are based on public admissions data.", "公開された入試資料から回答を探します。", "根据公开招生资料查找答案。"]],
  ["합격 여부는 예측하지 않아요.", ["We do not predict admission decisions.", "合否の予測はしません。", "不预测录取结果。"]],

  ["선호 선택", ["Votes", "選択", "选择"]],
  ["오늘 선호 선택", ["Votes today", "本日の選択", "今日选择"]],
  ["갱신 중", ["Refreshing", "更新中", "正在刷新"]],
  ["새로고침", ["Refresh", "更新", "刷新"]],
  ["신규 가입", ["New registrations", "新規登録", "新增注册"]],
  ["AI 요청", ["AI requests", "AIリクエスト", "AI 请求"]],
  ["건 · 건너뛰기", [" · Skips", "件 · スキップ", "次 · 跳过"]],
  ["최근 7일", ["Last 7 days", "過去7日間", "近 7 天"]],
  ["활동 지표", ["Activity metrics", "活動指標", "活动指标"]],
  ["조회할 활동 기록이 없습니다.", ["No activity to display.", "表示できる活動記録がありません。", "暂无活动记录。"]],
  ["선택과 건너뛰기 합계", ["Votes and skips combined", "選択とスキップの合計", "选择与跳过合计"]],
  ["합계", ["Total", "合計", "合计"]],
  ["날짜별 상세 보기", ["View daily details", "日別の詳細を見る", "按日期查看详情"]],
  ["AI 이용", ["AI usage", "AIの利用", "AI 使用情况"]],
  ["오늘 AI 요청 ↗", ["AI requests today ↗", "本日のAIリクエスト ↗", "今日 AI 请求 ↗"]],
  ["조회 시점의 연결 상태입니다. 새로고침하면 다시 확인합니다.", ["Status at the last check. Refresh to check again.", "前回確認時の接続状態です。更新すると再確認します。", "显示上次检查时的连接状态。刷新可重新检查。"]],
  ["실패한 AI 요청 보기 →", ["View failed AI requests →", "失敗したAIリクエストを見る →", "查看失败的 AI 请求 →"]],
  ["최근 7일 인기 대학 TOP 5", ["Top 5 universities in the last 7 days", "過去7日間の人気大学トップ5", "近 7 天热门大学前五名"]],
  ["승 /", [" wins /", "勝 /", "胜 /"]],
  ["전", [" matches", "戦", "场"]],
  ["최근 7일 투표 기록이 없습니다.", ["No votes in the last 7 days.", "過去7日間の投票記録はありません。", "近 7 天暂无投票记录。"]],
  ["입결 데이터 점검", ["Review admissions data", "入試データ点検", "录取数据检查"]],
  ["조회 →", ["View →", "確認 →", "查看 →"]],
  ["대학·학과별 원본 지표를 확인할 수 있습니다.", ["View source metrics by university and major.", "大学・学科ごとの元の指標を確認できます。", "可按大学和专业查看原始指标。"]],
  ["전체 집계", ["Overall totals", "全体集計", "全部统计"]],
  ["회원 조회 →", ["View members →", "会員一覧へ →", "查看会员 →"]],
  ["실패·입력 보완", ["Failed or needs more input", "失敗・追加入力が必要", "失败或需补充输入"]],
  ["초", [" s", "秒", "秒"]],
  ["입력 보완, 호출 제한, 연결 실패도 비성공 응답에 포함됩니다. 질문 원문은 저장하지 않습니다.", ["Incomplete input, rate limits and connection failures also count as unsuccessful responses. Original questions are not stored.", "入力不足、リクエスト制限、接続失敗も失敗に含みます。質問の原文は保存しません。", "输入不完整、请求限流和连接失败也计入未成功响应。不保存问题原文。"]],
  ["오늘의 AI 집계를 불러오지 못했습니다.", ["Could not load today’s AI totals.", "本日のAI集計を読み込めませんでした。", "无法加载今日 AI 统计。"]],
  ["AI 요청 기록", ["AI request history", "AIリクエスト履歴", "AI 请求记录"]],
  ["건 / 전체", [" of", "件 / 全", "条 / 共"]],
  ["응답 상태", ["Response status", "応答状態", "响应状态"]],
  ["전체 상태", ["All statuses", "すべての状態", "全部状态"]],
  ["정렬", ["Sort", "並べ替え", "排序"]],
  ["최신순", ["Newest first", "新着順", "最新优先"]],
  ["응답이 느린 순", ["Slowest first", "応答が遅い順", "响应最慢优先"]],
  ["초기화", ["Reset", "リセット", "重置"]],
  ["조건에 맞는 요청 기록이 없습니다.", ["No matching requests.", "条件に合うリクエストはありません。", "没有符合条件的请求。"]],
  ["개 지표", [" metrics", "指標", "项指标"]],
  ["회원 검색", ["Find members", "会員検索", "搜索会员"]],
  ["아이디, 이메일 또는 닉네임", ["Username, email or nickname", "ID、メールアドレス、ニックネーム", "账号、邮箱或昵称"]],
  ["원본 지표를 조회합니다. 집계값과 원본 데이터는 변경되지 않습니다.", ["Viewing source metrics leaves the totals and original data unchanged.", "元の指標を表示します。集計値と元データは変更されません。", "仅查看原始指标，不改变汇总值或原始数据。"]],
  ["목록을 불러오지 못했습니다. 다시 조회해 주세요.", ["Could not load the list. Try again.", "一覧を読み込めませんでした。もう一度検索してください。", "列表加载失败，请重新查询。"]],
  ["조건에 맞는 결과가 없습니다.", ["No matching results.", "条件に合う結果はありません。", "没有符合条件的结果。"]],
  ["· 가입", ["· Joined", "· 登録日", "· 注册于"]],
  ["학년도 ·", [" academic year ·", "年度 ·", "学年 ·"]],
  ["학년도 입결", [" admissions results", "年度入試結果", "学年录取结果"]],
  ["입결 조회 API", ["Admissions API", "入試結果API", "录取查询 API"]],
  ["회원 API", ["Member API", "会員API", "会员 API"]],
  ["투표 API", ["Voting API", "投票API", "投票 API"]],
]);

const index = {en: 0, ja: 1, zh: 2};

export function translateAccountUI(value, locale) {
  const i = index[locale];
  if (!Number.isInteger(i)) return null;
  const exact = copy.get(value)?.[i];
  if (exact !== undefined) return exact;

  const promptSuffix = " · 로그인 후 질문하기";
  if (value.endsWith(promptSuffix)) {
    const example = copy.get(value.slice(0, -promptSuffix.length))?.[i];
    if (example) return example + " " + copy.get(promptSuffix.trim())[i];
  }

  // Account history and the admin dashboard render Korean timestamps in KST.
  let m = value.match(/^(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(오전|오후)\s*(\d{1,2})(:\d{2}(?::\d{2})?)$/);
  if (m) {
    const hour = Number(m[5]) % 12 + (m[4] === "오후" ? 12 : 0);
    const date = [m[1],m[2].padStart(2,"0"),m[3].padStart(2,"0")].join("-");
    return date+" "+String(hour).padStart(2,"0")+m[6];
  }
  m = value.match(/^(\d{4})학년도 입시 참고$/);
  if (m) return [m[1]+" admissions data",m[1]+"年度入試情報",m[1]+"学年招生参考"][i];
  m = value.match(/^· (\d{4})학년도$/);
  if (m) return "· "+m[1]+[" academic year","年度","学年"][i];
  m = value.match(/^\+([\d,.]+)점 상승$/);
  if (m) return "+"+m[1]+[" points","ポイント","分"][i];
  m = value.match(/^· (4년제|전문대|원격·사이버) ([\d,]+)위$/);
  if (m) {
    const type = {"4년제":["4-year","4年制","四年制"],"전문대":["Junior college","専門大学","专科"],"원격·사이버":copy.get("원격·사이버")}[m[1]][i];
    return "· "+type+" "+["#"+m[2],m[2]+"位","第"+m[2]+"名"][i];
  }
  m = value.match(/^(\d{4}-\d{2}-\d{2}) ((?:선호 선택|AI 요청|신규 가입) .+)$/);
  if (m) {
    const activity = translateAccountUI(m[2], locale);
    return activity ? m[1]+" "+activity : null;
  }
  m = value.match(/^(AI 요청|신규 가입) ([\d,]+)(?:건|명)$/);
  if (m) return copy.get(m[1])[i]+" "+m[2];
  m = value.match(/^선호 선택 ([\d,]+)건 · 건너뛰기 ([\d,]+)건$/);
  if (m) return ["Votes "+m[1]+" · Skips "+m[2],"選択 "+m[1]+"件 · スキップ "+m[2]+"件","选择 "+m[1]+" 次 · 跳过 "+m[2]+" 次"][i];
  m = value.match(/^(AI 요청|신규 가입) 합계$/);
  if (m) return copy.get(m[1])[i]+" "+copy.get("합계")[i];
  m = value.match(/^([\d,.]+)초$/);
  if (m) return m[1]+copy.get("초")[i];

  m = value.match(/^(.+?)(에 투표| 입시 참고 확인 후 선택하기| 선택| 비교에서 제외| 비교 선택| 관심 해제 확인| 관심 해제)$/);
  if (m) {
    const name = replaceUniversityNamesInText(m[1], locale);
    if (m[2] === " 선택" && name === m[1]) return null;
    const label = {
      "에 투표":["Vote for","に投票","投票给"],
      " 입시 참고 확인 후 선택하기":["Review admissions data and select","の入試情報を確認して選択","查看录取信息并选择"],
      " 선택":["Selected","を選択","已选"],
      " 비교에서 제외":["Remove from comparison","を比較から外す","从对比中移除"],
      " 비교 선택":["Select for comparison","を比較対象に選択","选入对比"],
      " 관심 해제 확인":["Confirm removal from favorites","をお気に入りから削除することを確認","确认取消收藏"],
      " 관심 해제":["Remove from favorites","をお気に入りから削除","取消收藏"]
    }[m[2]][i];
    return locale === "ja" ? name+label : label+" "+name;
  }
  return null;
}
