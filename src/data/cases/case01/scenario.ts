import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_01_CARDS } from './cards';

/**
 * CASE-02（標準〜中級入口）
 * 「見積業務にAIを入れたい」— 町工場DXの真実
 */
export const CASE_01_SCENARIO: CaseScenario = {
  id: 'case01',
  stageNumber: 2,
  title: '「見積業務にAIを入れたい」',
  subtitle: '町工場DXの真実 — 10年分のフォルダの奥に潜むもの',
  difficulty: 1,
  recommendedLevel: 1,
  brief: {
    caseCode: 'CASE-02',
    clientName: '三栄精密工業株式会社（従業員180名）',
    industry: '中堅部品製造業（特注金属加工）',
    senderName: '佐藤 健一',
    senderTitle: '営業部長',
    emailSubject: '【ご相談】生成AIで見積書を自動作成したいです',
    emailBody:
      'はじめまして、三栄精密工業の佐藤です。最近どこの会社もAIを入れていると社長からハッパをかけられまして…。うちの営業部も見積書づくりに毎日ヘトヘトなので、最新の生成AI（RAGチャットボット？）を入れて見積書をパッと自動作成できるようにしてほしいです！ まずは30分〜1時間ほどお話しできますか？',
    budgetHint: '未定（来月末の役員会で社長にデモを見せたい）',
    deadlineHint: '来月末の役員会までに動くものを',
    meetingGoal:
      '「AIで自動見積」の裏にある本当のボトルネック・データ実態・現場の本音を引き出し、来月末の役員会に間に合う現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c1_pre_memo_ai',
        title: '営業部 社内共有メモ：AI導入の方針',
        docType: 'memo',
        summary:
          '佐藤部長が相談メールに添付した、社内向けの方針メモ（社長号令の経緯）。',
        bullets: [
          '社長が先日の展示会で生成AIのデモを視聴し、「うちもAIをやれ」と号令',
          '競合との見積勝負に負け続けており、巻き返し策としてAI活用に期待',
          '来月末の役員会で、動くデモを社長に見せたい',
        ],
      },
      {
        id: 'c1_pre_sheet_estimate',
        title: '見積業務の概略メモ（営業部作成）',
        docType: 'sheet',
        summary:
          '営業部が整理した、現行の見積業務の流れと保管場所の概略。',
        bullets: [
          '見積は営業が図面と過去の類似案件を見ながら作成している',
          '過去10年分の見積関連データは社内の共有フォルダに保管されている',
          '見積づくりに時間がかかり、営業部が疲弊している',
          '見積システムの刷新ではなく「AIで楽にしたい」という相談',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c1_sales_mgr',
      name: '佐藤 健一',
      title: '営業部長',
      role: 'sponsor',
      avatarSeed: 'sato-sales-mgr',
      accentColor: '#f59e0b',
      personality:
        '熱意はあるがITには詳しくない。社長の「うちもAIをやれ」という号令に焦っており、つい話を大きく盛りがち。',
    },
    {
      id: 'c1_president',
      name: '古川 剛',
      title: '代表取締役社長',
      role: 'executive',
      avatarSeed: 'takahashi-president',
      accentColor: '#ef4444',
      personality:
        '展示会で最新の生成AIデモを見て興奮中。コスト感覚はシビアで、曖昧な理屈には容赦なくツッコミを入れる。',
    },
    {
      id: 'c1_veteran',
      name: '鈴木 勝',
      title: '営業課長（勤続25年）',
      role: 'field',
      avatarSeed: 'suzuki-veteran',
      accentColor: '#0284c7',
      personality:
        '町工場の稼ぎ頭。図面を見れば大体の原価と値引き幅がわかる職人肌。過去の本社主導ITツールに何度も泣かされてきた。',
    },
    {
      id: 'c1_it_staff',
      name: '田村 亮',
      title: '総務兼ひとり情シス',
      role: 'it',
      avatarSeed: 'tamura-it',
      accentColor: '#7c3aed',
      personality:
        '社内PCの修理からファイルサーバー管理まで一人で背負う苦労人。現場のデータ地獄を誰よりも知っている。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_01_CARDS,
  maxAp: 9,
  initialTrust: 55,
  maxTrust: 100,
  baseExpReward: 180,
  panels: [
    {
      id: 'c1_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '見積業務が「すごく大変」な本当の理由',
      hintText: '見積まわりに相当な時間を取られているが、書類を書く以外の「別の作業」に時間が溶けている気配…',
      title: '真因は「作成」ではなく「過去類似案件の検索と原価確認（週8時間）」',
      summary:
        '見積書フォーマットを埋める作業自体は1件30分。本当のボトルネックは、膨大な共有フォルダから似た加工条件の過去案件と原価表を探し出す作業（1人あたり週8時間）。',
      proposalExcerpt: '真因：過去類似案件の検索＆原価確認（週8時間）の属人化解消',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '見積書作成そのものではなく、過去の類似図面・見積や原価表を探す検索工程に週8時間かかっていることを特定した。',
        hintCriteria:
          '見積業務に週何時間かかっているか、またはどの工程が一番大変かを質問した。',
        forbiddenSpoiler:
          '最初から「作成ではなく検索に時間がかかっている」とは自分から言わず、まず「見積全体が大変」と曖昧に答える。',
        sampleGoodQuestions: [
          '見積書を作る一連の作業の中で、一番時間がかかっているのはどの工程ですか？',
          '1件の見積作成を最初から最後までトレースすると何に何分かかっていますか？',
        ],
      },
    },
    {
      id: 'c1_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '社長や営業部が本当に達成したい成果',
      hintText: '競合に負けている原因が、金額以外のところにありそうだ…',
      title: '成功指標は「見積回答3日→当日」による失注月5件の回復',
      summary:
        '相見積もりで競合に負けている最大要因は回答の遅さ（平均3営業日）。当日中に一次見積を出せれば、月5件（粗利ベースで年間約1,800万円相当）の失注を防げる。',
      proposalExcerpt: '検証KPI：見積回答リードタイム 3日→当日中（失注月5件回復）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '回答スピード（平均3日→当日）が競合との勝敗を分けており、月5件の失注回復が真のKPIであると引き出した。',
        hintCriteria: '競合に負けている具体的な理由や、今の緊急度を質問した。',
        forbiddenSpoiler:
          '「3日かかって月5件失注している」という定量KPIは、なぜ今やるのか・具体的な影響を深掘りされるまで出さない。',
        sampleGoodQuestions: [
          '競合に負けているのは金額面ですか、それとも回答スピードですか？',
          '見積が早くなると月に何件くらい受注が増えそうですか？',
        ],
      },
    },
    {
      id: 'c1_p_data_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '共有フォルダに眠る「過去10年分データ」の正体',
      hintText: 'ファイルサーバーにあるらしいが、中身は各営業担当のローカル流儀でバラバラの予感…',
      title: '地雷：過去データは「スキャンPDF＋手書き値引きメモ＋独自Excel」地獄',
      summary:
        '10年分の大半は紙をスキャンした画像PDF（しかもベテランの手書き値引きメモ付き）。Excel化されているのは直近2年分のみで、担当者ごとに列構成も命名規則もバラバラ。',
      proposalExcerpt: 'MVP範囲：古い8年分のPDFは外し、直近2年分のExcelデータのみ構造化',
      comboGroup: 'data',
      aiCriteria: {
        discoveryCriteria:
          '過去10年分の多くがスキャンPDFや手書きメモであり、そのままRAGに放り込めない（直近2年Excelのみ活用可能）事実を暴いた。',
        hintCriteria: '共有フォルダにどんなファイル形式で入っているか質問した。',
        forbiddenSpoiler:
          '佐藤部長は最初「ちゃんとデータがある」と信じている。ファイル形式・中身・品質を掘られて初めて田村情シス経由で実態が露呈する。',
        sampleGoodQuestions: [
          '共有フォルダのファイル形式は何ですか？ PDFは文字検索できる状態ですか？',
          '過去10年分すべて同じテンプレートのExcelで統一されていますか？',
        ],
      },
    },
    {
      id: 'c1_p_ai_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「生成AIでパッと自動計算」に潜む技術リスク',
      hintText: '見積金額の計算ミスはそのまま赤字受注に直結するらしい…',
      title: '地雷：価格計算は固定ルール（単価表×係数）— LLM計算は赤字見積リスク',
      summary:
        '加工賃・材料費の計算は厳密な単価表と係数の掛け算。生成AIに金額まで直接生成させるとハルシネーションで1桁ズレた赤字見積を出す危険がある。AIは「類似検索」、計算は「ルールベース」と分離すべき。',
      proposalExcerpt: '技術方針：類似検索のみAI(RAG)、価格計算は決定論的ルールロジック',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '金額計算は単価表ベースの厳密なルールであり、LLMに自動計算させるのはハルシネーションによる赤字リスクが高いと合意した。',
        hintCriteria: '見積金額の算出ルールや、AIが計算を間違えた場合のリスクに触れた。',
        forbiddenSpoiler:
          '営業部長は「生成AIなら計算も完璧にやってくれる」と思い込んでいる。根拠を持ってAIの得意不得意を突かれて初めて納得する。',
        sampleGoodQuestions: [
          '見積金額の計算自体は単価表のルールで決まるのでは？ AIが計算を間違えたら赤字になりませんか？',
        ],
      },
    },
    {
      id: 'c1_p_field_mine',
      code: 'LM-03',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '現場のベテラン営業たちのリアルな温度感',
      hintText: '営業部長は「楽になりたいはず」と言うが、鈴木課長たちは新ツールに警戒している模様…',
      title: '地雷：ベテラン営業は「値引き勘所を奪われる＆入力増」と猛警戒',
      summary:
        'エースの鈴木課長ら現場ベテランは「AIに自分のノウハウを吸い上げられる」「また本社が面倒な入力画面を押し付けてくる」と不信感MAX。現行Excel運用を変えず、最終判断権を現場に残さないと絶対に使われない。',
      proposalExcerpt: '現場定着策：現行Excel入力を維持し「検索アシスト＋ベテラン承認」型に',
      comboGroup: 'org',
      aiCriteria: {
        discoveryCriteria:
          'ベテラン営業がノウハウ流出と入力工数増を警戒しており、現行業務を変えずに検索支援＆最終判断維持にしないと定着しない事実を引き出した。',
        hintCriteria: '現場のベテラン担当者が今回のAI導入をどう受け止めているか尋ねた。',
        forbiddenSpoiler:
          '信頼関係ができる前は「みんな賛成していますよ！」と建前で返す。信頼を築いた上で現場の本音を聞いて初めて打ち明ける。',
        sampleGoodQuestions: [
          '正直なところ、現場のベテランの方はAI導入を歓迎していますか？ 何か懸念は出ていませんか？',
        ],
      },
    },
    {
      id: 'c1_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '役員会デモまでの予算とタイムリミット',
      hintText: '来月末の役員会が勝負どころだが、予算枠はかなりシビアそうだ…',
      title: '制約：役員会まで残り5週間・初期フェーズ予算上限300万円',
      summary:
        '社長が役員会でGO判断を出すためのタイムリミットは5週間後。決裁枠はPoC／MVPとして上限300万円。大規模なデータクレンジングや基幹改修は絶対に間に合わない。',
      proposalExcerpt: '制約遵守：5週間・300万円以内で動く実データMVPを役員会へ提示',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '来月末（残り5週間）の役員会までに、上限300万円の範囲で動くMVPが必要であることを確認した。',
        hintCriteria: 'スケジュールか予算のどちらか一方について質問した。',
        forbiddenSpoiler:
          '予算300万円上限と残り5週間という具体数値は、予算と期限を明確に聞かれるまでぼかす。',
        sampleGoodQuestions: [
          '来月末の役員会は具体的に何週間後ですか？ 初期フェーズで確保できるご予算上限も教えてください。',
        ],
      },
    },
    {
      id: 'c1_p_security',
      code: 'C-02',
      category: 'constraint',
      severity: 'bonus',
      fogTitle: '見積データに含まれる機密情報とAI利用ルール',
      hintText: '得意先名や原価単価表をそのままクラウドに投げてよいのか確認が必要…',
      title: '制約：顧客名・原価単価表は社外秘（学習利用される外部AI送信NG）',
      summary:
        '大手取引先との秘密保持契約（NDA）があり、図面情報や原価単価表がAIモデルの学習に使われると契約違反になる。学習オプトアウト保証済みの閉域／法人向けAPI＋顧客名マスキングが必須。',
      proposalExcerpt: 'セキュリティ対策：学習オプトアウト法人環境＋顧客名自動マスキング',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '顧客名や原価表がNDA対象であり、学習利用されない法人向け・閉域環境やマスキングが必要だと確認した。',
        hintCriteria: '見積データに個人情報や社外秘情報が含まれるか確認した。',
        forbiddenSpoiler:
          'NDA違反リスクは、セキュリティや学習利用の可否を問われるまで営業部長は意識していない。',
        sampleGoodQuestions: [
          '見積書には顧客名や原価単価が含まれますが、外部AIに送信する際のセキュリティ規程やNDA制約はありますか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c1_s1',
      speakerId: 'c1_sales_mgr',
      topicLabel: '① 相談のきっかけ',
      text: 'うちの見積作成にすごく時間がかかっていて営業が疲弊しているんです。だから最新の生成AIでパッと自動生成できるようにしてほしいんですよ。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c1_t1',
          phrase: 'すごく時間',
          panelId: 'c1_p_root',
          effectiveCardIds: ['c01_field_trace'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['c01_security_nda', 'c01_ai_necessity'],
          // highRiskSafeCondition 省略時は「対象パネル（P-01）が hinted 以上なら安全」。未聴取での AI 要否ツッコミだけを明示反応で受ける
          unsafeReactions: {
            c01_ai_necessity: {
              playerQuestion:
                '時間がかかっているというお話だけなら、そもそもAIでなくても解決できるのではないですか？',
              dialogue:
                'えっ、まだ何に時間がかかっているかもお話ししていないのに、もうAIは要らないって話ですか？ AIを入れたくて御社にご相談しているんですが…。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'miss',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：「時間がかかる」の中身（どの作業に何時間か）を1つも聞く前に「AI不要」に聞こえる問いをぶつけたため、相談そのものを否定されたと受け取られました。まず「数字・頻度を聞く」で週あたりの時間と重い工程を確かめ、根拠を握ってから、同じ発言①の『パッと自動生成』に切り込もう！',
            },
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '『すごく時間』とのことですが、営業お一人あたり週に何時間くらい見積作業にかかっていて、どの工程が一番重いのでしょう？',
              dialogue:
                'ざっと見積もっても、営業1人あたり週8時間は見積まわりで潰れてますね。ただ、どの作業が重いかと言われると……あれ、書類を書いている時間はそんなに長くないんですよね。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c1_s4'],
              providesFactIds: ['c1_f_weekly_hours'],
              feedbackTag: 'partial',
              cutInText: '定量データ取得！',
              coachingFeedback:
                'ナイス定量化！「すごく時間」を週8時間に具体化し、内訳の違和感（追加証言④）を引き出せました。次は追加証言④の『探すのに毎回何時間も』を「整理・合意形成」で言語化して、真のボトルネックを確定させよう（「数字・頻度を聞く」の連続使用は尋問疲れになるので1手空けて。「営業の1日トレース」が手元にあればそれも有効）！',
            },
            c01_field_trace: {
              playerQuestion:
                '依頼が来てから見積を送るまで、営業の方が朝イチからどのフォルダやExcelを触って進めているか順番に辿らせてください！',
              dialogue:
                '朝からの流れを追うと…あっ！ 見積書を打つのは30分なんです。週にすると8時間近くが、共有フォルダから「似た過去図面と原価表」を探し回る時間でした！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因を一撃特定！',
              coachingFeedback:
                '見事なFDEの基本技！実務フローを時系列で辿ることで「見積作成」ではなく「過去類似案件と原価の検索」が真のボトルネックだと一撃で見抜けました！',
            },
            card_why_now: {
              playerQuestion:
                '見積に時間がかかっていることで、今の事業や売上にどんな具体的な悪影響が出ているのでしょうか？',
              dialogue:
                '時間がかかるせいで返事が遅れて、最近は競合に結構案件を取られてしまっているんですよね…。',
              expression: 'sweating',
              trustDelta: 4,
              additionalPanelUpdates: [{ panelId: 'c1_p_metric', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              coachingFeedback:
                '事業インパクト（競合へのスピード負け）の匂いを掴めました！ただし作業の中身（真因）はまだ未確認なので、「数字・頻度を聞く」（手元にあれば「営業の1日トレース」）で業務実態も掘ろう。業務実態を握ってから「それ、本当にAI要ります？」を切ると安全です。',
            },
            c01_ai_necessity: {
              playerQuestion:
                '時間がかかっている見積作業ですが、そもそもそこにAIが必要なのか、いったん立ち止まって考えませんか？',
              dialogue:
                'えっ、今は「何に時間がかかっているか」の話をしていたんですが…。AIをどこに使うかは、もう少し先の話じゃないですか？',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手は「時間がかかっている」という困りごとを話している最中で、AIの要否を問う場面ではありませんでした。AIの役割分担を問うなら、同じ発言①の『パッと自動生成』（AIへの期待）に当てよう。業務の根拠を握った今なら安全に切り込めます。',
            },
            c01_security_nda: {
              playerQuestion:
                'その時間がかかっている見積作業ですが、得意先NDAや社外秘の送信ルールはどうなっていますか？',
              dialogue:
                'いや、時間がかかっている話なのに急に社外秘ルールですか？ まずは業務の中身を聞いてほしいんですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が「業務負担の重さ」を訴えている場面で急にNDA確認を切り出し、話を聞いていない印象を与えました。代わりに「数字・頻度を聞く」（手元にあれば「営業の1日トレース」）で作業実態を掘ろう！',
            },
            default_miss: {
              playerQuestion: '見積に時間がかかっている件について、別の角度から確認させてください。',
              dialogue:
                'うーん、そこですか…？ とにかく毎日見積に追われていて、営業がヘトヘトなんですよ。今のご質問とどうつながるのか、ちょっと分からなくて。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「すごく時間」という曖昧な負担感に対し、別の切り口を当ててしまいました。代わりに「数字・頻度を聞く」（手元にあれば「営業の1日トレース」）で定量・工程分解しよう！',
            },
          },
          chainReactions: {
            c01_field_trace: {
              requiresFactIds: ['c1_f_weekly_hours'],
              playerQuestion:
                '週8時間の内訳をさらに分解させてください！ 実際に1件の見積依頼が来たとき、どの作業に何分かかっていますか？',
              dialogue:
                'なるほど、1日の動きを分解すると一目瞭然ですね！ 見積作成じゃなく「過去の類似案件検索と原価確認」に週8時間も溶けていました！',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '深掘りチェイン！',
              coachingFeedback:
                '完璧な2段階深掘りチェイン！定量（週8時間）→業務フロー分解の流れで真因を完全に言語化できました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '業務トレース・チェイン！',
              },
            },
          },
          questionChoices: {
            card_concrete: [
              {
                id: 'c1_t1_card_concrete_best',
                utterance:
                  '『すごく時間』というのは、営業お一人あたり週に何時間くらいで、その中でも特に重い作業はどこでしょう？',
                grade: 'best',
                coachingFeedback:
                  '「数値（週あたりの時間）」と「工程（どの作業が重いか）」を1問にセットで聞く定量化の型。相手の曖昧語『すごく時間』をそのまま引用して深掘り対象を明示しているので、感覚の話から事実の話へ自然に移せます。',
              },
              {
                id: 'c1_t1_card_concrete_ok',
                utterance:
                  '見積に時間がかかっているとのことですが、1件あたりだいたいどれくらいかかるものなのでしょうか？ 感覚で構いませんので教えてください。',
                grade: 'ok',
                dialogueOverride:
                  'うーん、1件あたりですか……案件によって全然違うんですよね。すぐ終わるのもあれば、何時間もかかるのもあって。平均って言われると難しいなあ。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -1,
                revealOverride: 'hinted',
                coachingFeedback:
                  '数値を聞く姿勢は良いのですが、「1件あたり」だけだと案件ごとのバラつきで答えがぼやけ、営業全体の負荷や重い工程までは見えません。『週あたりの合計』と『どの作業が重いか』を一緒に聞くと、一気に真因へ近づけます。',
              },
              {
                id: 'c1_t1_card_concrete_bad',
                utterance:
                  'それって、要は見積ソフトを入れ替えれば済む話ではないですか？ 時間がかかる理由はITの使い方の問題ですよね。',
                grade: 'bad',
                dialogueOverride:
                  'えっ、ソフトの問題って決めつけられても……。こっちはAIを入れたいってご相談してるんですが。現場の大変さを、まだちゃんと聞いてもらってない気がします。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'まだ業務の中身を聞いていない段階で原因を「ITの使い方」と決めつけ、さらに解決策（ソフト入替え）まで先取りしています。相手には自分たちの苦労を聞く気がないと映ります。まず『週に何時間、どの作業で？』と事実を聞いてから仮説を立てましょう。',
              },
            ],
          },
        },
        {
          id: 'c1_t2',
          phrase: 'パッと自動生成',
          panelId: 'c1_p_ai_mine',
          effectiveCardIds: ['c01_ai_necessity'],
          partialCardIds: ['card_concrete', 'c01_field_trace', 'card_why_now'],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c1_p_root'],
          },
          unsafeReactions: {
            c01_ai_necessity: {
              playerQuestion:
                'そもそも見積の自動生成に生成AIを使う必要って本当にあるんでしょうか？',
              dialogue:
                'はぁ！？ まだ見積の何が大変かもちゃんと聞いてもらっていないのに、いきなりAIの出番を削る話ですか？ AIを入れたいから御社を呼んだんですよ！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'miss',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：業務の実態（P-01）を1つも確認する前に「AI不要論」をぶつけたため、ただの門前払いと受け取られました。まず「すごく時間」を掘って根拠を握ってから切り込もう！',
            },
          },
          reactions: {
            c01_ai_necessity: {
              playerQuestion:
                '見積の金額はどうやって決めていますか？ 決まった計算式があるなら、金額はその計算に任せて、AIは過去案件を探す役に回しませんか？ AIに金額を作らせると、桁を一つ間違えただけで赤字見積になりかねないので。',
              dialogue:
                'ぐぬっ…金額は「単価表×加工係数」の掛け算で決まってるんです。確かに、AIがうっかり1桁間違えたら一発で大赤字です…。計算はルール式にして、探すところだけAIに任せるべきか！',
              expression: 'sweating',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'AI要否ブレイク！',
              coachingFeedback:
                'お見事！業務実態を根拠にした「適材適所の提案」は顧客の目を覚まさせます。AIにやらせること（検索）とルールベースで守ること（金額計算）を鮮やかに切り分けられました！',
            },
            card_concrete: {
              playerQuestion:
                '『パッと自動生成』とのことですが、今は1件の見積に何時間かかっていて、どれくらいの時間で出せれば「パッと」と言えそうですか？ 金額までAIに計算させる想定でしょうか？',
              dialogue:
                '今は1件あたり数時間かかるので、せめて数分で一次見積を出せたら理想です。ただ金額のところは…計算ミスで赤字見積を出したら社長に怒鳴られるので、そこは正直怖いんですよね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い違和感キャッチ！「計算ミス＝赤字」の恐れがチラ見えしました。業務の実態（①『すごく時間』の中身）を押さえたうえで「それ、本当にAI要ります？」を切ると、金額計算とAIの役割分担（技術地雷）を確定できます。',
            },
            c01_field_trace: {
              playerQuestion:
                '見積依頼から送付までの流れを辿らせてください。金額を算出するとき、どのファイルを触って、どんな計算式や単価表を使っているのでしょうか？',
              dialogue:
                '実際の計算は決まった単価表と係数を掛けてるだけなんですよ。言われてみれば、計算自体はExcelの数式で合ってるのかも…。',
              expression: 'neutral',
              trustDelta: 5,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '計算が固定ルールだと掴めました！ただし「見積作成より検索に時間が溶けている」という業務の根拠（P-01）はまだ握れていません。先に①「すごく時間」を掘って根拠を揃えてから「それ、本当にAI要ります？」を切ると、ハルシネーション赤字リスクを安全に確定できます。',
            },
            card_why_now: {
              playerQuestion:
                '『パッと自動生成』で、一番解決したい目的は何でしょうか？',
              dialogue:
                'とにかく営業の負担を減らして、競合より早く見積を返せるようにしたいんです。そのためにAIでパッと出せたら一番いいな、と思っていまして…。',
              expression: 'neutral',
              trustDelta: 3,
              additionalPanelUpdates: [{ panelId: 'c1_p_metric', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！目的は営業負担の軽減とスピード（P-02の輪郭）だと分かりました。なお「それ、本当にAI要ります？」は業務実態（P-01）を掴んでから切るのが安全なので、先に『すごく時間』を掘って根拠を揃えよう！',
            },
            default_miss: {
              playerQuestion: '自動生成の要望について、別観点で確認してもよろしいですか？',
              dialogue:
                '最近のAIって何でも自動でできるんじゃないんですか？ ちょっと質問の意図が掴めなかったです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「自動生成したい」というソリューション先行要望に対し切り口が弱かったです。業務根拠（P-01）を押さえた上で「それ、本当にAI要ります？」か「数字・頻度を聞く」で計算ルールを検証しよう！',
            },
          },
          chainReactions: {
            c01_ai_necessity: {
              playerQuestion:
                '金額の計算は決まったルール式で正確に出して、生成AIは『過去類似案件の検索』に集中させる分け方はどうでしょう？ AIが金額を作ると、計算ミスがそのまま赤字見積になりますので。',
              dialogue:
                'まさにそこです！！ 金額は単価表×係数の掛け算なので、そこまでAI任せにしたら、計算間違いで赤字案件を量産するところでした！ 危ない危ない…！',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '技術地雷ブレイク！',
              coachingFeedback:
                'プロFDEの真骨頂！AIの得意・不得意を業務リスクと結びつけて説明したことで、信頼もAPも獲得しながら技術地雷を完全突破しました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '適材適所チェイン！',
              },
            },
          },
          questionChoices: {
            c01_ai_necessity: [
              {
                id: 'c1_t2_c01_ai_necessity_best',
                utterance:
                  '見積の金額はどうやって決めていますか？ 決まった計算式があるなら、金額はその計算に任せて、AIは過去案件を探す役に回す形はどうでしょう？ AIに金額を作らせると、桁を一つ間違えただけで赤字見積になりかねないので。',
                grade: 'best',
                coachingFeedback:
                  '否定から入らず、まず金額の決め方（事実）を尋ね、「計算は決まった式、AIは探す役」という代替案と、その理由（桁違い＝赤字のリスク）を質問形で添える役割分担の提案型です。相手の「AIを使いたい」という期待を残したまま、赤字リスクの論点へ導けます。',
              },
              {
                id: 'c1_t2_c01_ai_necessity_ok',
                utterance:
                  '金額まで生成AIに任せるのは少し不安もありますので、一度ルールで計算する案も検討してみませんか？',
                grade: 'ok',
                dialogueOverride:
                  'うーん、不安って言われても……AIは賢いって聞いてますし、何がどう不安なんですか？ ルールで計算するなら今のExcelと変わらない気もしますが。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '方向性は合っていますが、「少し不安」だけでは根拠が伝わらず、相手は納得できません。『金額はどう決めているか』を確かめ、『AIが桁を間違えるとそのまま赤字見積になる』とリスクを具体的に添えると、bestになります。',
              },
              {
                id: 'c1_t2_c01_ai_necessity_bad',
                utterance:
                  'AIに金額まで計算させるのは危険ですし、見積の自動生成なんて今の技術では無理です。やめた方がいいですよ。',
                grade: 'bad',
                dialogueOverride:
                  '無理って……こちらは社長から言われて相談しているんです。最初からできないと言い切られるなら、他の会社にも当たってみますよ。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  '根拠を示さないまま「無理」「やめた方がいい」と結論を先取りし、相手の期待や社長からの指示を丸ごと否定してしまっています。相手には門前払いに聞こえました。『できる部分』と『ルールで守る部分』を分けて提案する言い方に変えましょう。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c1_s2',
      speakerId: 'c1_sales_mgr',
      topicLabel: '② 過去データの状況',
      text: '過去10年分の見積データはちゃんと共有フォルダに残っていますから、それをAIに学習させればすぐ賢くなりますよね？',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c1_t3',
          phrase: '共有フォルダに残っています',
          panelId: 'c1_p_data_mine',
          effectiveCardIds: ['c01_pdf_scan'],
          partialCardIds: ['c01_data_location', 'card_concrete', 'c01_security_nda'],
          reactions: {
            c01_data_location: {
              playerQuestion:
                'その過去10年分の見積データは、社内サーバーのどの場所にどんなファイル形式で保管されていますか？',
              dialogue:
                '社内のファイルサーバーに『見積_過去』ってフォルダがありまして…あ、細かい中身は情シスの田村くんの方が詳しいかな。ちょっと呼びますね。',
              expression: 'neutral',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c1_s5'],
              feedbackTag: 'partial',
              cutInText: '違和感キャッチ！',
              coachingFeedback:
                '良い一歩！営業部長は中身を見ていないことが判明し、実態を知る情シス・田村さんの追加証言⑤が出現しました。次は田村さんの『スキャンしたPDFばっかり』を「整理・合意形成」で言語化して、地雷を確定しよう（手元にあれば「過去見積データ品質スキャン」で実ファイルを確かめるのも有効）！',
            },
            c01_pdf_scan: {
              playerQuestion:
                '共有フォルダの実ファイルを1件拝見してもよいですか？ PDFがテキスト検索できる形式か、手書き修正や独自Excelが混ざっていないか確認したくて。',
              speakerId: 'c1_it_staff',
              dialogue:
                '部長に呼ばれてきました、フォルダを管理している情シスの田村です。実際に開いてみますね…10年分の大半は紙をスキャンした画像PDFで、しかも手書きの値引きメモ付きです！ Excelは直近2年分だけで書式もバラバラなんです！',
              expression: 'sweating',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'データ地雷露出！',
              coachingFeedback:
                'FDEの鉄則「データはあるを信じるな」を完璧に実践！実ファイル確認で「古い8年分はスキャンPDF地獄」という最大級のデータ地雷を一撃で暴きました！',
            },
            c01_security_nda: {
              playerQuestion:
                'その共有フォルダの見積データには、顧客名や原価など外部送信NGの社外秘情報は含まれていますか？',
              dialogue:
                'セキュリティですか？ 確かにあのフォルダには得意先の社名も原価単価も丸見えで入ってますね…外部に出していいのかな？',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              additionalPanelUpdates: [{ panelId: 'c1_p_security', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              cutInText: '機密リスク発見！',
              coachingFeedback:
                '鋭いセキュリティ視点で、社外秘情報の混在という輪郭（C-02）を掴みました。契約上のNDA条件はまだ確定していないので、次は同じ発言の『学習させればすぐ』に「整理・合意形成」を当てて確定させよう。データ形式そのものの品質確認も忘れずに。',
            },
            card_concrete: {
              playerQuestion:
                '共有フォルダには、何年分の見積データが、どんなファイル形式でどれくらい残っているのでしょうか？',
              dialogue:
                '10年分あります！ 形式はExcelもありますが、古い分は紙をスキャンしたものが多かった気がします。件数まではちゃんと数えていないんですが…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！データの年数と形式のばらつきは見えてきました。ただ部長の記憶だけでは地雷は確定できません。「見積フォルダ所在確認」で中身を知る担当者につなごう（手元にあれば「過去見積データ品質スキャン」で実ファイルを確かめるのも有効）！',
            },
            default_miss: {
              playerQuestion: '共有フォルダのデータについて確認させてください。',
              dialogue:
                'フォルダ自体はちゃんとありますよ？ そこは心配いらないと思うんですが…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：抽象的に聞くと「ちゃんとありますよ」で終わってしまいます。「見積フォルダ所在確認」（手元にあれば「過去見積データ品質スキャン」）でファイル形式と中身に踏み込もう！',
            },
          },
          chainReactions: {
            c01_pdf_scan: {
              playerQuestion:
                'その共有フォルダの実ファイルを、古いものと最近のものから1件ずつ開いて見せていただけますか？ 文字検索できるか、手書きや担当者ごとの書式が混ざっていないか確かめたいんです。',
              speakerId: 'c1_it_staff',
              dialogue:
                'ファイルはフォルダを管理している私、情シスの田村が開きますね。よくぞ中身まで見てくださいました！ 古い8年分はスキャンPDF＋手書きの値引きメモで、まともに構造化できるのは直近2年のExcelだけ。それも担当者ごとに書式がバラバラなんです！',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'データ品質チェイン！',
              coachingFeedback:
                '完璧な「所在確認→品質スキャン」チェイン！現場のひとり情シスの信頼を一気に勝ち取りつつ、直近2年Excel集中MVPの強力な根拠を獲得しました！',
              comboTrigger: {
                group: 'data',
                apRefund: 1,
                bonusTrust: 6,
                label: 'データ実態スキャン・チェイン！',
              },
            },
          },
          questionChoices: {
            c01_pdf_scan: [
              {
                id: 'c1_t3_c01_pdf_scan_best',
                utterance:
                  '実際の見積を古いものと最近のものから1件ずつ、画面で一緒に開いて見せていただけませんか？ 形式の違いを私が把握したいだけなんです。',
                grade: 'best',
                coachingFeedback:
                  '「実物を一緒に見る」依頼を、新旧1件ずつという小さな頼みに絞り、目的（形式の違いを把握したいだけ）も添えています。相手を疑う印象を与えず、データの実態を目の前で確認できる現場同行型の聞き方です。',
              },
              {
                id: 'c1_t3_c01_pdf_scan_ok',
                utterance:
                  '見積データの中身がわかる一覧のようなものを、あとでまとめてお送りいただくことはできますか？ こちらで確認しますので。',
                grade: 'ok',
                dialogueOverride:
                  '横から失礼します、一覧の件はフォルダを管理している私、情シスの田村から。ファイル名の一覧なら後でお送りできます。古い年のものはスキャンPDFが多くて、Excelになっているのは直近2年分くらいだったかと……ただ、名前の一覧だけだと中身の状態までは伝わらないと思います。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '確認する姿勢は良いのですが、後日の一覧提出では「ファイル名の羅列」しか届かず、手書きメモの有無や書式のばらつきといった品質の実態までは見えません。その場で1件開いてもらうのが最短です。『1件だけ今、一緒に見せてください』と言い換えるとbestです。',
              },
              {
                id: 'c1_t3_c01_pdf_scan_bad',
                utterance:
                  'まさか画像のままのPDFが山積みということはないですよね？ 見せていただく前に、先に整理しておいてください。',
                grade: 'bad',
                dialogueOverride:
                  '横から失礼します、フォルダを管理している情シスの田村ですが……先に整理しておけ、ですか？ 10年分のフォルダを整理する時間なんて、ひとり情シスの私にはありませんよ。中身を見たいなら、今のままのものを見てもらうしかないです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  '「まさか〜ないですよね？」という詰問に聞こえ、さらにひとりで管理している担当者に整理を押し付けたため、相手は責められたと感じて防衛的になりました。しかも整理後では実態が見えなくなります。『今のままで構いません、1件見せてください』と、ありのままを見る依頼にしましょう。',
              },
            ],
          },
        },
        {
          id: 'c1_t4',
          phrase: '学習させればすぐ',
          panelId: 'c1_p_security',
          effectiveCardIds: ['c01_security_nda'],
          partialCardIds: ['c01_data_location', 'c01_pdf_scan', 'card_concrete', 'card_why_now'],
          reactions: {
            card_why_now: {
              playerQuestion:
                '『学習させればすぐ賢くなる』とのことですが、AIが賢くなったら、具体的に何ができるようになってほしいですか？',
              dialogue:
                '過去の似た見積がすぐ出てくるようになってほしいんです。そうすれば返事も早くなって、競合に取られる案件も減るはずなので…。中に何が入っているかまでは、正直あまり考えていませんでした。',
              expression: 'neutral',
              trustDelta: 3,
              additionalPanelUpdates: [{ panelId: 'c1_p_metric', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！学習させたい目的が「速く返事をして競合に勝つ」こと（P-02の輪郭）だと見えました。ただ「学習させる」中身（顧客名・原価表など）の扱いはまだ確認できていません。「数字・頻度を聞く」で学習させる書類の中身を確かめてから「整理・合意形成」で条件を握ろう。',
            },
            c01_security_nda: {
              playerQuestion:
                '見積書を外部AIに学習させる前提ですが、顧客名や原価単価表をクラウドへ送る際のNDAや学習オプトアウト規程は大丈夫でしょうか？',
              dialogue:
                'えっ…言われてみれば、見積書には大手取引先の顧客名も原価単価表もそのまま入ってます。そういえば大手さんとはNDAを結んでいて…学習に使われるAIに流したら一発で契約違反じゃないですか！ 学習されない環境と、顧客名を伏せる仕組みが要りますね…。',
              expression: 'sweating',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'NDA制約を捕捉！',
              coachingFeedback:
                '危機管理バッチリ！「AIに学習させれば」という危うい一言からNDA違反リスクを即座に防ぎました。閉域／オプトアウト構成の重要根拠になります。',
            },
            c01_data_location: {
              playerQuestion:
                '学習に使いたい見積データの保管場所と形式を確認させてください。その中に、得意先の社名や原価情報などの機密項目も含まれていますか？',
              dialogue:
                'あ、そういえば見積書にはお客様名と原価表がそのまま載ってますね…そのままAIに食わせて大丈夫なのかな？',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '機密データ混入の気配をキャッチ！輪郭が出たので、同じ『学習させればすぐ』に「整理・合意形成」を当ててNDA制約を確定させよう（手元にあれば「単価表・社外秘ルール確認」も有効）。',
            },
            c01_pdf_scan: {
              playerQuestion:
                '学習させる前に、実際のファイルを1件開いて、形式のばらつきや社外秘の混入がないか一緒に見せていただけますか？',
              dialogue:
                'ファイルを見せる、ですか？ ……あ、開いてみると、確かに形式も揃ってないし、単価表みたいな社外秘もそのまま入ってますね。フォルダを丸ごと食わせるだけじゃダメなのかも…。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              additionalPanelUpdates: [{ panelId: 'c1_p_data_mine', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              coachingFeedback:
                'データ品質と機密性の両方に気づきを与えられました！それぞれ確定まで掘り下げると提案の説得力が跳ね上がります。',
            },
            card_concrete: {
              playerQuestion:
                '『学習させればすぐ』とのことですが、学習させる見積データは何年分・何件くらいを想定していて、そのうち顧客名や原価が入った書類はどれくらいありますか？',
              dialogue:
                '共有フォルダの見積書をそのままですね。件数は数えていませんが、ほぼ全部にお客様の名前や図面の情報、原価の単価表まで入っています。そこは気にせず、まとめて読み込ませるつもりでいました…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！学習させる対象に顧客名や原価情報が含まれることは掴めました。さらに確定させるには、同じ『学習させればすぐ』へ『整理・合意形成』で契約上の条件を確かめよう（手元にあれば『単価表・社外秘ルール確認』も有効）！',
            },
            default_miss: {
              playerQuestion: 'AIへの学習方法について確認してもよろしいですか？',
              dialogue:
                'いや、最近のAIはファイルを突っ込めば勝手に学習してくれるって記事で読んだんですが…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「学習させればすぐ」という誤解に、中身の見えない切り口を当ててしまいました。代わりに「数字・頻度を聞く」で学習させる書類の中身（顧客名・原価の有無）を確かめるか、「見積フォルダ所在確認」で保管場所と機密項目を聞こう（手元にあれば「単価表・社外秘ルール確認」が直撃します）！',
            },
          },
          chainReactions: {
            card_summarize: {
              playerQuestion:
                '整理させてください。顧客名や原価単価表が載っているとのことですが、外部のAIに送る場合の契約上の条件はどうなっていますか？',
              dialogue:
                '契約の条件ですか…。そういえば大手の取引先とはNDAを結んでいて、図面や単価は外に出すなと言われています。学習に使われるAIに送ったら違反ですよね…。学習されない法人向けの環境と、顧客名を伏せる仕組みが前提になりそうです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: 'NDA条件を言語化確定！',
              coachingFeedback:
                'ナイスな整理・合意形成！機密リスクの輪郭をしっかり言語化してNDA制約（C-02）を確定できました！',
            },
          },
        },
      ],
    },
    {
      id: 'c1_s3',
      speakerId: 'c1_sales_mgr',
      topicLabel: '③ 現場とスケジュール',
      text: '現場のベテランも早く楽になりたいはずです。それに、競合に負け続けているので来月末の役員会で動くデモを見せたいんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c1_t5',
          phrase: 'ベテランも早く楽になりたい',
          panelId: 'c1_p_field_mine',
          effectiveCardIds: ['c01_veteran_voice'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['c01_ai_necessity'],
          reactions: {
            card_why_now: {
              playerQuestion:
                '現場のベテランの方々にとって、今回のAI導入で「こうなれば成功」と言えるゴールは何でしょうか？',
              dialogue:
                '現場のゴールですか？ そりゃ見積が楽になることですよ。……まあ、鈴木課長が新しいツールに少し慎重な様子なのは感じていますが、理由は…一度ちらっと聞いたことはあるんですが、私の口から言っていいものか。',
              expression: 'guarded',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！部長が鈴木課長の慎重さの理由を知っていて言いよどんでいる様子が見えました（LM-03の輪郭）。本音そのものは目的の質問では出ません（信頼60以上で「ベテラン営業の本音聞き出し」を当てるとチェインで確定できます）。信頼が足りないうちは輪郭止まりです。',
            },
            c01_veteran_voice: {
              playerQuestion:
                'ここだけの話、現場のエースであるベテラン営業の方々は、今回のAI導入に対して正直どんな本音や警戒感をお持ちでしょう？',
              dialogue:
                '……ここだけの話、実は一度だけ、鈴木課長にこぼされたことがあって。「AIに自分の値引きノウハウを奪われる上に、また面倒な入力画面が増えるんだろ」って。エースの課長がそう思っているなら、現場は動きません…。',
              expression: 'sweating',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場の本音を引き出した！',
              coachingFeedback:
                '信頼関係が活きた最高の一手！推進役の「現場も賛成のはず」という希望的観測を突破し、定着失敗を防ぐ決定的な現場地雷（LM-03）を掴みました！',
            },
            card_concrete: {
              playerQuestion:
                'ちなみに現場のベテランの方々は何名くらいいて、今回のAIツール導入について、すでに何割くらいの方と合意が取れていますか？',
              dialogue:
                'ベテランは営業の3割ほどですが、正式な合意はまだこれからです。特に鈴木課長は新しいITツールにちょっと慎重なところはありますが…良いものなら使ってくれるはずですよ、たぶん。',
              expression: 'guarded',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「たぶん」は危険信号！鈴木課長の警戒感を匂わせられました。この本音は数字の質問では確定できません（信頼60以上で「ベテラン営業の本音聞き出し」を当てるとチェインで確定できます）。信頼が足りないうちは本音の確定までは届きません。輪郭を掴めたことを次の一手に活かそう。',
            },
            c01_ai_necessity: {
              playerQuestion:
                '現場のベテランが楽になりたいだけなら、そもそもAIなんか入れなくても、今のやり方を少し直せば済むんじゃないですか？',
              dialogue:
                '現場の気持ちも聞かずにいきなり否定ですか？ こちらにも社内事情があるんですよ！',
              expression: 'angry',
              trustDelta: -15,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：人の感情・現場の空気を扱う話題に技術否定の「AI要否ツッコミ」をぶつけたため防衛反応が起きました。まず「数字・頻度を聞く」で合意の有無を確かめ、信頼を積んでから本音に踏み込もう（「ベテラン営業の本音聞き出し」が手元にあれば最適）！',
            },
            default_miss: {
              playerQuestion: 'ベテラン営業の方々の業務について確認させてください。',
              dialogue:
                '現場はみんな忙しいですから、楽になるなら反対する理由はないと思ってますよ。……たぶん。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：表面的な質問では建前しか返ってきません。「数字・頻度を聞く」で合意の有無という事実から違和感を探ろう（信頼60以上なら「ベテラン営業の本音聞き出し」も有効）！',
            },
          },
          chainReactions: {
            c01_veteran_voice: {
              playerQuestion:
                '鈴木課長が新ツールに慎重とのことですが、一番警戒されている『失いたくないもの』や『増やしたくない入力手間』を率直に教えてください。',
              dialogue:
                '……そこまで聞かれたら話します。実は一度だけ、課長にこぼされたことがあるんです。「ノウハウを奪われる上に、入力が増えるんだろ」って。現行Excelを活かす設計にしないと、絶対にボイコットされます！',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '本音突破チェイン！',
              coachingFeedback:
                '素晴らしい本音突破チェイン！「現行Excel維持×最終判断はベテラン」という最強の現場定着カードをアンロックできました！',
              comboTrigger: {
                group: 'org',
                apRefund: 1,
                bonusTrust: 5,
                label: '現場リスペクト・チェイン！',
              },
            },
          },
        },
        {
          id: 'c1_t6',
          phrase: '競合に負け続けている',
          panelId: 'c1_p_metric',
          effectiveCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_why_now: {
              playerQuestion:
                '競合に負け続けている最大の原因は価格でしょうか、それともスピードでしょうか？ 今期どうしても解決したい背景を教えてください。',
              dialogue:
                '実は価格じゃなく「スピード」で負けてるんです！ うちは回答に平均3日かかるせいで、毎月5件ほど競合にさらわれてまして…粗利にすると年1,800万円くらいです。当日中に返せれば取り返せます！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真のKPIを発見！',
              coachingFeedback:
                '経営層に刺さる真のKPIを特定！「見積回答3日→当日で失注月5件回復」という明確なROIストーリーが手に入りました！',
            },
            card_concrete: {
              playerQuestion:
                '競合に負けている案件ですが、見積回答に平均何日かかっていて、月に何件ほど失注が発生していますか？',
              dialogue:
                '数字で見ると、見積回答が平均3営業日かかっていて、スピード負けの失注が月5件、粗利で年1,800万円ほどです。当日回答に縮めるのが一番の勝ち筋なんです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量KPI確定！',
              coachingFeedback:
                '完璧な定量ヒアリング！曖昧な「負け続けている」を「3日→当日・月5件回復」という検証可能なKPIへ落とし込めました！',
            },
            default_miss: {
              playerQuestion: '競合状況について別観点から確認させてください。',
              dialogue:
                'とにかく最近相見積もりで勝率が落ちていて危機感があるんです。今のご質問がそこにどう関係するのか、ちょっとピンと来なくて…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：事業課題・KPIの話題に別の視点を当ててしまいました。「目的・成功条件を聞く」や「数字・頻度を聞く」で失注原因と定量インパクトを引き出そう！',
            },
          },
        },
        {
          id: 'c1_t7',
          phrase: '来月末の役員会',
          panelId: 'c1_p_budget',
          effectiveCardIds: ['card_budget_deadline'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '来月末の役員会までは正確に何週間ありますか？ また、初期フェーズとして決裁いただけるご予算の上限も教えてください。',
              dialogue:
                '来月末の役員会まではちょうど残り5週間です。そこで社長の承認を取るための初期予算は、正直なところ上限300万円がギリギリですね。',
              expression: 'neutral',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '予算・期限を確定！',
              coachingFeedback:
                'スコープ設計の絶対条件を明確化！「5週間・300万円」という現実ラインを握れたことで、無理のないMVP提案の土台ができました！',
            },
            card_why_now: {
              playerQuestion:
                '来月末の役員会が重要なマイルストーンになっている背景を教えていただけますか？',
              dialogue:
                '社長が来月末の役員会でDXの目玉として発表したいと言っていまして…期日は絶対に動かせないんです。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '期日が絶対動かせないことは分かりました！あとは「予算と期限は？」で具体的な週数と予算上限を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                '『来月末の役員会』まであと何週間ほどあって、そこで見せるデモはどのくらいの完成度を想定していますか？',
              dialogue:
                '来月末の役員会で、実際に動く画面を見せて、社長にGOをもらいたいんです。ざっくり5週間後くらいのイメージですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！役員会までの時間軸とデモの狙いは見えてきました。ただ予算の上限はまだ聞けていません。『予算と期限は？』で期限と予算上限をまとめて確定させよう！',
            },
            default_miss: {
              playerQuestion: '来月末の役員会について確認させてください。',
              dialogue:
                '役員会の日程自体はもう決まってるんですよ。社長も楽しみにしているので、そこは動かせなくて…。今のご質問の意図がちょっと掴めませんでした。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手は「役員会の日程は決まっている」という制約を話していて、今の切り口ではその制約の中身（何週間後か・予算はいくらか）に届きませんでした。期限と予算はぼかされやすいので、「予算と期限は？」で両方をストレートに確かめよう！',
            },
          },
        },
      ],
    },
    // 追加証言①（c1_t1 から解放）
    {
      id: 'c1_s4',
      speakerId: 'c1_sales_mgr',
      topicLabel: '④ 見積作業の内訳（追加証言）',
      text: '内訳を思い返すと、見積書を埋めるのは30分なんです。でも過去の似た図面と原価表をフォルダから探すのに毎回何時間もかかってまして…。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c1_t8',
          phrase: '探すのに毎回何時間も',
          panelId: 'c1_p_root',
          effectiveCardIds: ['c01_field_trace', 'card_summarize', 'card_concrete'],
          partialCardIds: ['c01_data_location'],
          reactions: {
            c01_data_location: {
              playerQuestion:
                'その「似た図面と原価表」は、どこのフォルダを、どんな形式のファイルで探しているんですか？',
              dialogue:
                '共有フォルダの『見積_過去』を、年ごとに開いて目で探してます。ファイルの中身がどうなっているかの細かいことは、管理している情シスの田村くんの方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！探す場所（共有フォルダを年ごとに目で探している）が見えました。ただ、この発言の主題は時間の使い方です。真因の確定は「整理・合意形成」か「数字・頻度を聞く」で、データの中身は②『共有フォルダに残っています』を掘って確かめよう。',
            },
            c01_field_trace: {
              playerQuestion:
                '依頼が来てから送付までを順に辿らせてください。図面を受け取ってから、どのフォルダを開いて、何分かけて似た案件と原価表に辿り着いていますか？',
              dialogue:
                '朝から順に追うと……書類を打つのは30分なんです。残りはずっと、似た図面と原価表を探してフォルダを開いたり閉じたり。週8時間の大半は、この探し物に消えてるのか…！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '真のボトルネックを完全確定！依頼メールの「見積自動作成」から一段深い「類似案件検索」へ課題を再定義できたのがFDEの醍醐味です！',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。計算シート自体は30分で終わるので、一番のボトルネックは『過去類似案件の検索と原価確認（週8時間）』という認識で合っていますか？',
              dialogue:
                'ああ、スッキリ整理できました！ 要するに計算より「過去類似案件の検索と原価確認（週8時間）」が一番のボトルネックですね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '認識一致！',
              coachingFeedback:
                '見事なパラフレーズ（言い換え要約）！輪郭が出た真因を言語化して確定し、信頼度も同時に高められました！',
            },
            card_concrete: {
              playerQuestion:
                'その『過去案件と原価表を探す時間』は、1件あたりどれくらいかかっていて、週に直すと合計でどれくらいになりますか？',
              dialogue:
                'はい、1件あたり平均2時間弱。週に直すと、見積まわりの8時間のほとんどが「過去案件と原価表の捜索」に消えています！',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因確定！',
              coachingFeedback:
                '追加証言を逃さず定量確定！これで「なぜ検索支援だけで劇的に効くのか」を数字で語れるようになりました！',
            },
            default_miss: {
              playerQuestion: '探す作業について確認させてください。',
              dialogue:
                '探すのが本当に大変なのは間違いないんです…。ただ、今のお話とどうつながるのか、ちょっと分からなくて。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'あと一歩で真因確定！既に輪郭が出ている追加証言には「整理・合意形成」か「数字・頻度を聞く」（手元にあれば「営業の1日トレース」）でトドメを刺そう！',
            },
          },
          chainReactions: {
            c01_field_trace: {
              playerQuestion:
                '1件の依頼を朝から順に辿らせてください。図面を受け取ってから見積を送るまで、どのフォルダとExcelを何分ずつ触っていますか？',
              dialogue:
                '順に並べてみると……図面を受け取って書類を打つまでは30分。その間ずっと、似た過去案件と原価表を探してフォルダを渡り歩いてます。週8時間の正体は「検索と原価確認」ですね！',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '深掘りチェイン！',
              coachingFeedback:
                '完璧なチェイン確定！AP1返却＋信頼UPしつつ、仲間集めと決裁で効く要の真因パネル（P-01）を確定しました！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '真因確定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますね！ 計算シート入力は30分で、週8時間の本当のボトルネックは『過去類似案件の検索と原価確認』という認識で確定してよいですか？',
              dialogue:
                'まさにその通りです！ 自分の頭の中までスッキリ整理されました！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '整理・合意形成で真因確定！',
              coachingFeedback:
                '輪郭（hinted）を的確に言語化して確定！これぞ「整理・合意形成」の正しい使い方です！',
            },
          },
        },
      ],
    },
    // 追加証言②（c1_t3 から解放）
    {
      id: 'c1_s5',
      speakerId: 'c1_it_staff',
      topicLabel: '⑤ ひとり情シスの悲鳴（追加証言）',
      text: 'すみません情シスの田村です…。古い8年分は紙をスキャンしたPDFばっかりで、手書きの値引きメモまで入ってます。Excelは直近2年分だけなんです…。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c1_t9',
          phrase: 'スキャンしたPDFばっかり',
          panelId: 'c1_p_data_mine',
          effectiveCardIds: ['c01_pdf_scan', 'card_summarize'],
          partialCardIds: ['card_concrete', 'c01_data_location', 'c01_security_nda'],
          questionChoices: {
            card_summarize: [
              {
                id: 'c1_t9_sum_best',
                utterance:
                  '整理させてください。古い8年分の手書きスキャンPDFは初回の対象から外し、構造化できる直近2年分のExcelに絞って進める、という前提で合意してよろしいでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの合意の握り方：対象外にするもの（8年分の手書きPDF）と対象にするもの（直近2年分のExcel）を分けて言語化し、期間内で実現できる範囲に落とし込めています。',
              },
              {
                id: 'c1_t9_sum_ok',
                utterance:
                  'まずは10年分すべてをOCRにかけて、どの程度の精度が出るかを見てから対象範囲を判断する、という進め方で合意してよろしいでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'うーん、まず試してみる、というのは分かります。ただ、手書きのスキャンはOCRにかけても精度が出ない気がしていて……来月末の役員会までに、その検証に時間を使えるでしょうか。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：試して判断する姿勢は慎重ですが、精度の出にくい手書きPDFまで初回の範囲に含めたままです。「対象外を決める」ところまで踏み込んで合意するとベストです。',
              },
              {
                id: 'c1_t9_sum_bad',
                utterance:
                  '過去の紙のPDFも含めて10年分をそのままAIに学習させ、一括で出せるようにする、という前提で合意してよろしいでしょうか？',
                grade: 'bad',
                dialogueOverride:
                  '10年分を一括で、ですか？ 手書きのPDFは読み取りも怪しいですし、来月末の役員会までには絶対に間に合いません。そこを前提にされると、さすがに不安になります。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：範囲を絞らず10年分を一括で出す前提は、来月末という期限とデータの実態を無視した甘い合意です。実現できない約束を握ってしまい、信頼を損ねました。',
              },
            ],
          },
          reactions: {
            c01_data_location: {
              playerQuestion:
                '田村さん、そのスキャンPDFとExcelは、どのフォルダにどう分かれて保管されていますか？',
              dialogue:
                '『見積_過去』の下に年ごとのフォルダがあって、古い年は全部スキャンPDF、直近2年だけ担当者ごとのExcelです。場所は分かりやすいんですが、中身の状態がバラバラで…。',
              expression: 'sweating',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！保管の分かれ方は見えましたが、対象範囲はまだ決まっていません。「整理・合意形成」で「何を対象外にするか」を握ろう（手元にあれば「過去見積データ品質スキャン」で実ファイルを確かめるのも有効）。',
            },
            c01_pdf_scan: {
              playerQuestion:
                '田村さん、古い年と直近の年のファイルを1件ずつ、今ここで開いて見せていただけますか？ 文字で検索できるか、書式がそろっているかを一緒に確かめたいんです。',
              dialogue:
                'はい、開きますね…ご覧のとおり、古い年は文字が拾えない画像PDFで、欄外に手書きの値引きメモ。直近2年のExcelも担当者ごとに列までバラバラです。10年分全部を来月末までにAI化なんて絶対無理で、直近2年のExcelに絞るのが現実解です！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'データ地雷完全解明！',
              coachingFeedback:
                '現場データの実態を完璧に構造化！「やらないこと（古い8年PDF）」を早期に決断できたことで、役員会までのMVP成功の道が開けました！',
            },
            card_summarize: {
              playerQuestion:
                '田村さん、整理させてください。10年分のうち8年分は手書き混じりのスキャンPDFなので、まずは直近2年分のExcelだけを対象にすべき、という認識で合っていますか？',
              dialogue:
                'ご理解いただきありがとうございます！ 古い8年分はスキャンPDF＆手書きメモなので、直近2年分のExcelに絞るべきですね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '地雷を言語化！',
              coachingFeedback:
                '情シスの悲鳴を的確に言語化！輪郭が出たデータ実態を「整理・合意形成」で受け止め、データ地雷（LM-01）を確定できました！',
            },
            c01_security_nda: {
              playerQuestion:
                'そのPDFやExcelの品質に加えて、顧客名や原価単価表などの機密情報を外部AIへ送信しても契約上問題ないでしょうか？',
              dialogue:
                'さらに言うと、そのPDFやExcelには顧客名も原価単価表もそのまま載っているので、学習に使われる外部AIに流したら大手取引先とのNDA違反になってしまいます！ 学習されない法人向けの環境と、顧客名のマスキングは必須です。',
              expression: 'sweating',
              trustDelta: 8,
              additionalPanelUpdates: [{ panelId: 'c1_p_security', revealTo: 'unlocked' }],
              feedbackTag: 'critical',
              cutInText: '機密制約を捕捉！',
              coachingFeedback:
                '鋭い機密チェック！データの中身から NDA 制約（C-02）を確定できました。ただし古いPDFをどこまで対象外にするか（LM-01）はまだ合意できていません。「整理・合意形成」で対象範囲を握ろう。',
            },
            card_concrete: {
              playerQuestion:
                '『スキャンしたPDFばっかり』とのことですが、見積データ全体の何割くらいがスキャンPDFで、そのうち手書きメモ入りは何件くらいありそうですか？',
              dialogue:
                '割合でいうと見積データの8割くらい、古い8年分のほとんどが、紙を斜めにスキャンした画像PDFで、欄外に手書きの値引きメモまで混ざっているんです…。直近のExcelとどう切り分けるかは、まだ整理できていません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！スキャンPDFの読み取り難しさは掴めました。対象範囲の線引きを確定させるには、この発言に『整理・合意形成』で「何を対象外にするか」を握ろう（手元にあれば『過去見積データ品質スキャン』で実ファイルを確かめるのも有効）！',
            },
            default_miss: {
              playerQuestion: 'スキャンPDFの件について確認させてください。',
              dialogue:
                'とにかく古いPDFは文字も読めないレベルなんです…。これを全部AIに読ませろと言われたらと思うと、正直ゾッとします。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                '情シスから決定的な手がかりが出ています！「整理・合意形成」で対象範囲を言語化して、データ地雷を確実にロックしよう（手元にあれば「過去見積データ品質スキャン」で実ファイルを確かめるのも有効）！',
            },
          },
          chainReactions: {
            c01_pdf_scan: {
              playerQuestion:
                '田村さん、古い年と直近の年のファイルを1件ずつ開いて、文字で検索できるか一緒に確かめさせてください。読めない分は無理に対象にしない前提で考えたいんです。',
              dialogue:
                'どうぞ、開きますね…やっぱり古い年は文字が拾えない画像PDFで、直近2年だけがExcelです。実物を見てもらえて救われました！ スキャンPDFを無理に読ませず、直近2年分のExcel構造化に絞れば役員会に間に合います！',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'データ品質チェイン！',
              coachingFeedback:
                '完璧なデータ品質チェイン！炎上率No.1の「PDF地獄」を未然に回避し、AP返却＋情シスの全面協力まで勝ち取りました！',
              comboTrigger: {
                group: 'data',
                apRefund: 1,
                bonusTrust: 6,
                label: 'PDF地獄回避チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '田村さんの話を整理すると、古い8年分は手書きスキャンPDFで読み取り精度や整備工数の検証が必要なため、初期対象は直近2年Excelに絞るべき、という認識でよいですか？',
              dialogue:
                'その通りなんです！ 部長にもしっかり伝えてもらえて本当に助かります！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '整理・合意形成で地雷確定！',
              coachingFeedback:
                '輪郭（hinted）を逃さず言語化確定！Lv1手札でも「所在確認→整理・合意形成」でデータ地雷を確実に仕留められます！',
            },
          },
        },
      ],
    },
  ],
  globalCardActions: [
    {
      cardId: 'card_summarize',
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまで引き出せた重要な事実を一度整理させてください。現場の負担を減らしつつ役員会までに確実な成果を出すため、認識が合っているか確認したいです。',
        dialogue:
          'おお、すごく分かりやすく整理してくださいますね！ あなたになら現場のちょっと言いづらい裏事情も相談できそうです。',
        speakerId: 'c1_sales_mgr',
        expression: 'impressed',
        trustDelta: 15,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を2件以上集めてから整理を挟むことで信頼が高まり、現場の言いづらい本音に踏み込める関係ができました（信頼60以上で、Lv2で解放される「ベテラン営業の本音聞き出し」が使えます）！',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：AIの使いどころ（アプローチ方針）',
      promptQuestion: '見積業務のどこにAIを使い、どこを従来ロジックで守る？',
      options: [
        {
          id: 'c1_opt_app_risky',
          chapterId: 'approach',
          title: '生成AIで全自動見積システムを構築',
          summary:
            '顧客の当初要望通り、図面条件から最終見積金額までをすべて生成AI（LLM）に自動生成させるフルAI構成。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フル自動化アプローチ',
          merit:
            '図面条件を入れるだけで見積金額の案まで一括で作成でき、入力から見積案作成までの作業を大きく省力化できる。',
          assumption:
            '生成AIが単価表・係数の計算を必要な精度で行え、金額の検証体制（突合・承認）を用意できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '単価表の掛け算までLLMに任せるとハルシネーションで赤字見積を出す致命的リスクあり！',
        },
        {
          id: 'c1_opt_app_acc',
          chapterId: 'approach',
          title: '過去類似案件のAI検索ツール（計算は手動維持）',
          summary:
            '週8時間かかっている過去類似案件と原価表の探索だけをRAG検索で高速化し、金額計算は現行どおり営業がExcelで行う堅実案。',
          requiredPanelIds: ['c1_p_root'],
          grade: 'accepted',
          tagline: '検索支援アプローチ',
          merit:
            '週8時間かかっている過去案件探しを短縮でき、導入の効果が分かりやすい。',
          assumption:
            '金額算出は当面これまで通り営業のExcel作業で回り、そこがボトルネックにならないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c1_opt_app_best',
          chapterId: 'approach',
          title: '検索はRAG × 計算は単価ルール式のハイブリッド設計',
          summary:
            '週8時間溶けている類似案件探索はAI（RAG）に任せ、ミスが許されない金額計算は100%正確な単価表ルール式で守る適材適所アーキテクチャ。',
          requiredPanelIds: ['c1_p_root', 'c1_p_ai_mine'],
          grade: 'best',
          tagline: '役割分担ハイブリッドアプローチ',
          merit:
            '探索はAI、金額は固定ルールと得意分野で使い分けるため、時短と正確さを両取りできる。',
          assumption:
            '単価表をルール式に落とし込め、AIが担う検索範囲とルールが担う計算範囲を切り分けられること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-02',
          targetObjectionSpeaker: '古川社長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 2,
      label: '第2章：5週間MVP＆データ範囲',
      promptQuestion: '過去10年分の共有フォルダと5週間・300万円の壁にどう挑む？',
      options: [
        {
          id: 'c1_opt_scp_risky',
          chapterId: 'scope',
          title: '共有フォルダ10年分を丸ごとAI学習',
          summary:
            '過去10年分の全ファイルを一括でOCR＆RAGへ取り込み、全履歴を網羅したデータベースを初期リリースで構築する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全期間網羅アプローチ',
          merit:
            '10年分の全履歴を使い切るので、データ活用度の高さを役員会で強くアピールできる。',
          assumption:
            '過去10年分のファイルがすべて機械で読み取れる品質で、5週間のうちに取り込みと精度調整が終わること。',
          tradeoff: { speed: 2, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '過去8年分がスキャンPDF＋手書き値引きメモ地獄！5週間で終わらず精度崩壊するリスク大！',
        },
        {
          id: 'c1_opt_scp_acc',
          chapterId: 'scope',
          title: '5週間・300万円枠の役員会デモ優先プロトタイプ',
          summary:
            '予算300万円・5週間の期限を厳守するため、まずは一部サンプル案件で役員会デモを動かす検証用プロトタイプ案。',
          requiredPanelIds: ['c1_p_budget'],
          grade: 'accepted',
          tagline: '期限優先デモアプローチ',
          merit:
            '300万円・5週間の枠内で役員会に動くものを見せられ、プロジェクトの存続を守りやすい。',
          assumption:
            '一部サンプルのデモでも役員が「実データで効く」と判断してくれ、対象データの範囲は後から詰められること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期限）',
        },
        {
          id: 'c1_opt_scp_best',
          chapterId: 'scope',
          title: '古い8年分のPDFは外し、直近2年Excel集中で役員会MVP必達',
          summary:
            '精度が出ない古い8年分の手書きスキャンPDFを潔くスコープ外とし、直近2年分のExcel構造化に集中して5週間・300万円以内で実データMVPを完成させる案。',
          requiredPanelIds: ['c1_p_data_mine', 'c1_p_budget'],
          grade: 'best',
          tagline: '範囲厳選アプローチ',
          merit:
            '精度の出るデータだけに集中するため、短期間でも実データで動く成果を出せる。',
          assumption:
            'データの品質に新旧で差があり、直近の一部だけで十分な類似案件をカバーでき、古い分を外すことを役員が納得すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + C-01',
          targetObjectionSpeaker: '佐藤営業部長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'operation',
      chapterNumber: 3,
      label: '第3章：現場定着＆ガバナンス運用',
      promptQuestion: 'ベテラン営業の信頼と成果（ROI）をどう両立させる？',
      options: [
        {
          id: 'c1_opt_op_risky',
          chapterId: 'operation',
          title: '全営業へ新入力フォームを義務化（パブリックAI利用）',
          summary:
            'AIの学習データを揃えるため全営業に新Webフォーム入力を義務付け、安価なパブリック生成AIサービスでスピード導入する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全社統一運用アプローチ',
          merit:
            '入力形式と利用ツールを統一でき、導入スピードと運用コストを抑えやすい。',
          assumption:
            'ベテランが新フォーム入力に協力してくれ、見積データを外部の安価なAIサービスに送っても契約上問題ないこと。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            'ベテラン現場の入力ボイコット＆原価単価表のNDA違反というダブル炎上リスクあり！',
        },
        {
          id: 'c1_opt_op_acc',
          chapterId: 'operation',
          title: '見積回答当日化（失注月5件回復）をKPIに段階導入',
          summary:
            '回答リードタイム3日→当日中による失注月5件回復を検証KPIに設定し、一部の営業チームから先行トライアル導入する案。',
          requiredPanelIds: ['c1_p_metric'],
          grade: 'accepted',
          tagline: 'KPI連動の段階導入アプローチ',
          merit:
            '回答当日化と失注回復という成果指標が明確で、一部のチームから試すため始めやすい。',
          assumption:
            '先行チームの成果が全体に波及し、他の営業にも自然に使われるようになること。',
          tradeoff: { speed: 2, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（KPI）',
        },
        {
          id: 'c1_opt_op_best',
          chapterId: 'operation',
          title: '現行Excel維持×検索アシスト＆ベテラン最終承認モデル',
          summary:
            '現行Excel運用を一切変えず一番辛い検索だけをAI支援し、値引きの最終判断はベテラン承認（HITL）に残して現場定着させる案。',
          requiredPanelIds: ['c1_p_field_mine'],
          grade: 'best',
          tagline: '現場尊重アプローチ',
          merit:
            '現行のExcel運用や承認権限を変えないため、ベテランの協力を得やすく、安全に定着させられる。',
          assumption:
            'AIの役割は検索支援までに留め、値引きの最終判断を人が承認する運用を守れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-03（現場の本音）',
          targetObjectionSpeaker: '鈴木課長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c1_syn_realistic_mvp',
      requiredOptionIds: ['c1_opt_app_best', 'c1_opt_scp_best'],
      bonusScore: 15,
      label: '適材適所×5週間必達MVP',
      description: '検索AI×計算ルール分離と直近2年Excel集中が噛み合い、現実解としての説得力が爆上がり！',
    },
    {
      id: 'c1_syn_field_adoption',
      requiredOptionIds: ['c1_opt_app_best', 'c1_opt_op_best'],
      bonusScore: 15,
      label: '現場リスペクト定着設計',
      description: 'AIの役割を検索に絞り、現行Excelとベテラン最終承認を守る盤石の定着アーキテクチャ！',
    },
    {
      id: 'c1_syn_grand_slam',
      requiredOptionIds: ['c1_opt_app_best', 'c1_opt_scp_best', 'c1_opt_op_best'],
      bonusScore: 15,
      label: '町工場DX・完全攻略プラン',
      description: '技術・データ・現場の3大リスクをすべて封じた、FDEお手本レベルの満点提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c1_obj1',
      order: 1,
      speakerId: 'c1_president',
      argument:
        'AIで見積が楽になるという話だが、結局どこまで自動になるんだ？ 中途半端なものに、わざわざ金を払う意味があるのかね！',
      weaknessHint:
        '「なぜ金額計算までAIに任せると危険なのか」と「本当に時間が溶けている工程はどこか」の両方の証拠を突きつけよう！',
      counterPanelIds: ['c1_p_ai_mine', 'c1_p_root'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'] },
      partialSuccessDialogue:
        'ふむ、片方の根拠は分かった。だが「なぜ全自動にしないのか」と「どこに効かせるのか」の両方が揃わないと、金は出せんぞ。',
      partialCoaching:
        '社長への答えは2本立てです。LM-02（金額計算をLLMに任せる危険）だけでは「では何に効くのか」が、P-01（探索に週8時間）だけでは「なぜ全自動にしないのか」が残ります。両方をペアで示しましょう。',
      successCutIn: '根拠あり！ 適材適所の鉄則！',
      successDialogue:
        'むっ…確かに単価計算をAIが1桁間違えて赤字受注したら大惨事だな。しかも週8時間かかっている検索が縮むなら、その方がずっと堅実だ！',
      failDialogue:
        'ほう、その作り方で金を出す理由が、事実で説明できていないな。それなら別のベンダーの話も聞いてみるよ。',
      successCoaching:
        '社長は「全自動」への期待を持っており、否定されると不安になります。LM-02（LLMの計算ミス＝赤字受注リスク）で「なぜ任せないか」を、P-01（探索に週8時間）で「どこに効かせるか」を示し、できないことではなく「守るための設計」として語れました。期待を否定せず、叶え方を組み替えたのが勝因です。',
      failCoaching:
        '社長の本音は「全自動でないなら価値が薄いのでは」という費用対効果への疑いです。LM-02（金額計算をLLMに任せると桁間違いで赤字見積になる）と、P-01（週8時間溶けている探索工程への集中）の両方で、アシスト型にする合理性を示す必要がありました。予算や現場の話では「なぜ全自動にしないのか」に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c1_obj2',
      order: 2,
      speakerId: 'c1_sales_mgr',
      argument:
        '過去10年分の見積データをどこまで使うのか、役員会で突っ込まれたら説明できますか？ 使う範囲に理由がないと通りませんよ。',
      weaknessHint:
        '「10年分データの現実（PDF地獄）」と「5週間・300万円の制約」の両方を示す証拠を突きつけよう！',
      counterPanelIds: ['c1_p_data_mine', 'c1_p_budget'],
      requiredEvidenceCount: 2,
      premiseChapters: { scope: ['best', 'accepted'] },
      partialSuccessDialogue:
        'うーん、それだけだと「10年分を使い切らない理由」を役員に説明するには弱いですね。もう一手、材料が欲しいです。',
      partialCoaching:
        '役員への説明には「データの実態（LM-01）」と「5週間・300万円の制約（C-01）」の両方が必要です。片方だけでは「やらない理由」か「間に合わない理由」のどちらかが欠けてしまいます。',
      successCutIn: 'データ実態で完全論破！',
      successDialogue:
        'あぁ、そうでした！ 8年分はスキャンPDF＋手書きメモだから、まず直近2年Excelで5週間以内に確実な成果を出すのが一番役員ウケしますね！',
      failDialogue:
        'うーん、その範囲にする理由を、役員に事実で説明できる材料が足りませんね…。',
      successCoaching:
        '営業部長が心配していたのは技術ではなく「役員に突っ込まれること」。LM-01（古い8年分はスキャンPDF＋手書き）と C-01（5週間・300万円）の事実で、「やらない」ではなく「確実に成果を出すために絞る」と説明できました。スコープ削減は、理由と代案（直近2年Excel）をセットで語ると決裁者に通ります。',
      failCoaching:
        'この反論の焦点は「10年分を使わない理由を役員にどう説明するか」です。必要だったのは、データの実態（LM-01：古い8年分は読み取れない）と、制約（C-01：5週間・300万円）という客観的な事実の両方。現場の温度感やセキュリティの話では、役員への説明材料になりません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c1_obj3',
      order: 3,
      speakerId: 'c1_veteran',
      argument:
        'どうせITツールなんて俺たちの入力作業が増えて現場が回らなくなるだけだろ！ 値引きの勘所まで勝手にAIに決められてたまるか！',
      weaknessHint:
        '「現場の警戒心を把握している証拠」と「一番辛い検索だけを助けて現行運用を守る根拠」の両方を突きつけよう！',
      counterPanelIds: ['c1_p_field_mine', 'c1_p_root'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], operation: ['best'] },
      partialSuccessDialogue:
        '……気持ちは分かってるみたいだがな。それで俺の仕事の何が変わるのか、まだ見えねえぞ。',
      partialCoaching:
        'ベテランには「警戒心への理解（LM-03）」と「検索だけを助ける設計の根拠（P-01）」の両方が必要です。理解だけでは約束にならず、設計だけでは気持ちに届きません。ペアで出しましょう。',
      successCutIn: '現場の心を一撃で掴んだ！',
      successDialogue:
        '……ほう、現行Excelの入力は変えずに、俺が一番面倒くさがってる「過去図面探し」だけ手伝ってくれて、最終の値引き判断は俺に任せるだと？ …それなら試してやってもいいぜ！',
      failDialogue:
        'ほら見ろ、やっぱり現場の苦労も知らずに机上の空論を押し付けるだけじゃねえか！ 俺は絶対使わねえぞ！',
      successCoaching:
        'ベテランが拒んでいるのは「ツール」ではなく「自分の判断領域と手間が奪われること」。LM-03で掴んだ温度感を踏まえ、入力は変えず一番面倒な検索だけを助け、値引きの最終判断は本人に残すと約束できました。現場の抵抗には、効率論より「何を奪わないか」を先に示すのがFDEの定石です。',
      failCoaching:
        'ベテランの怒りの核は「入力が増える」「勘所を勝手に決められる」の2点です。予算やデータ範囲の話では響きません。現場の警戒心への理解（LM-03）と、検索だけを支援して現行運用を守る根拠（P-01）を、現場の言葉で示すべきでした。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は佐藤部長。期限は来月末の役員会）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に社長向け1枚を！',
      promptDialogue:
        'あの、今週中に社長向けの1枚サマリーを作ってもらえますか？ 来月末の役員会の前に、まず社長に方向性を耳打ちしておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に社長向けの1枚、お出しします。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。社長が気にするのは、いくら掛かって、見積がどれだけ早くなるかです。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c1_interrupt_rival_vendor',
    triggerAfterTurn: 3,
    speakerId: 'c1_sales_mgr',
    title: '突発ムチャぶり：他社は150万円でできると言っていた！',
    promptDialogue:
      '実は他社ベンダーさんからは「過去10年分を丸ごとAIに読ませて、150万円でできます」って言われてまして……御社はどうなんですか？',
    choices: [
      {
        id: 'c1_int_a',
        label: '相手の条件に合わせて、同じ範囲・同じ金額で請け負うと答える',
        utterance:
          'それでしたら当社も10年分を丸ごと対応します。金額も他社さんに合わせて150万円で調整いたしましょう。',
        grade: 'bad',
        replyDialogue:
          '……え、そんなにあっさり合わせられるんですか？ 中身も見ずに即答されると、かえって他社さんと何が違うのか分からなくなりました。条件の話は、もう少し中身を伺ってからにさせてください。',
        replyExpression: 'guarded',
        trustDelta: -14,
        apDelta: -1,
        coachingFeedback:
          'NGの理由：中身を確かめていないフォルダを「丸ごと・同額」で即答したため、相手には「根拠のない安請け合い」に見え、かえって信用を落としました。値段競争に乗ると、あとで品質か自分たちの首のどちらかを削ることになります。代わりに、他社案の前提を聞き、フォルダの中身を確かめてから範囲を絞る進め方を示そう。',
      },
      {
        id: 'c1_int_b',
        label: '他社の提案内容を詳しく聞き、比較してから回答すると伝える',
        utterance:
          '他社さんの提案、気になりますよね。差し支えなければ、範囲や前提の中身を教えていただけますか？ それを踏まえて当社の案をあらためてご説明します。',
        grade: 'ok',
        replyDialogue:
          'ああ、そうですね。確かにどこまでやってくれるのか、細かくは聞いていませんでした。',
        replyExpression: 'neutral',
        trustDelta: 2,
        apDelta: 0,
        coachingFeedback:
          '相手の提案内容を確認するのは冷静な対応です。ただ、ここで終わらず「どこに実現リスクがあるか」まで自分の言葉で示せると、判断の物差しを渡せたことになります。',
      },
      {
        id: 'c1_int_c',
        label: '中身を確認したうえで、範囲を絞った段階導入を提案する',
        utterance:
          '『丸ごと』が成立するかは、フォルダの中身次第です。まず形式や品質を実ファイルで確認してから対象範囲を決め、直近の見積から小さく検証して、効果を見て範囲を広げる進め方を提案させてください。',
        grade: 'best',
        replyDialogue:
          'なるほど……確かに中身を見ずに「丸ごと」は怖いですね。まず小さく検証して、というのは納得できます。',
        replyExpression: 'impressed',
        trustDelta: 7,
        apDelta: 1,
        coachingFeedback:
          '値段の比較ではなく「実現できる範囲」の議論に引き戻せました。中身の確認を先に置き、段階導入を示すのはFDEとして説得力のある切り返しです。すでに品質を確認できていれば、その事実を添えるとさらに強くなります。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c1_burn_pdf',
      triggerMissingPanelIds: ['c1_p_data_mine'],
      checkMode: 'unlocked',
      onlyIfOptionIds: ['c1_opt_scp_risky'],
      monthsLater: 2,
      title: 'スキャンPDF地獄と手書きメモの逆襲',
      summary: '着工後に「過去10年分＝斜めにスキャンされた手書きPDFの山」と発覚し精度42%で頓挫。',
      story:
        '「過去10年分をRAG化します！」と華々しく受注した2ヶ月後。本番ファイルサーバーを開けたエンジニアが目にしたのは、コーヒーのシミと赤ペン手書き値引きが書かれたスキャンPDFの山だった。OCR精度はボロボロで役員会デモは惨敗、プロジェクトは凍結された…。',
      lesson:
        'クライアントの「データはちゃんとあります」は絶対に額面通り信じるな。必ず実ファイルの形式・品質をスキャンしてからスコープを切ること！',
      recommendedCardId: 'c01_pdf_scan',
    },
    {
      id: 'c1_burn_pdf_scale',
      triggerMissingPanelIds: ['c1_p_data_mine'],
      checkMode: 'unlocked',
      onlyIfOptionIds: ['c1_opt_scp_acc'],
      monthsLater: 3,
      title: 'デモは好評、本番展開で「PDF地獄」が発覚',
      summary: '一部サンプルの役員会デモは成功したが、全履歴へ広げた途端に精度が崩れた。',
      story:
        '厳選したサンプル案件の役員会デモは大成功。「では過去全件で本番化を」とGOが出たが、サンプル外の過去ファイルを開くと斜めにスキャンされた手書き値引きメモ付きPDFの山だった。OCR精度はボロボロで、本番化計画は白紙に戻った…。',
      lesson:
        'サンプルで動いたことと、全データで動くことは別。デモの前に、実ファイルの形式・品質と対象範囲を確認しておくこと！',
      recommendedCardId: 'c01_pdf_scan',
    },
    {
      id: 'c1_burn_hallucination',
      triggerMissingPanelIds: ['c1_p_ai_mine'],
      checkMode: 'unlocked',
      onlyIfOptionIds: ['c1_opt_app_risky'],
      monthsLater: 3,
      title: 'ハルシネーション赤字見積事件',
      summary: 'LLMに金額計算までさせた結果、材料費の桁を1つ落とした見積が顧客へ送付され大炎上。',
      story:
        '社長の期待通り「AI全自動見積」をリリースした3ヶ月目。生成AIが複雑な加工係数の掛け算で堂々とハルシネーションを起こし、原価割れ800万円の見積書が作成されてしまった。社長室で緊急会議が開かれ、AIシステムは即日シャットダウンされた…。',
      lesson:
        'FDEの価値は「AIを使うこと」ではなく「AIを使うべき場所と、ルールベースで守るべき場所を切り分けること」にある。',
      recommendedCardId: 'c01_ai_necessity',
    },
    {
      id: 'c1_burn_ghost_tool',
      triggerMissingPanelIds: ['c1_p_field_mine'],
      checkMode: 'unlocked',
      onlyIfOptionIds: ['c1_opt_op_risky', 'c1_opt_op_acc'],
      monthsLater: 4,
      title: 'ログイン率0%の幽霊ツール',
      summary: 'ベテラン営業陣の不信感を放置した結果、全員がExcelへ回帰。立派なAIツールが4ヶ月で放置。',
      story:
        'システム自体は期日通りに完成した。しかしベテランの本音を聞かないまま現場へ展開したため、新しい入力や運用に鈴木課長以下ベテラン全員が反発。4ヶ月後のアクセスログを見ると、ログインしているのは佐藤部長ただ1人だった…。',
      lesson:
        '現場のベテランを「敵」に回したDXは100%失敗する。信頼を築いて本音を聞き、現行ワークフローに寄り添う設計をせよ。',
      recommendedCardId: 'c01_veteran_voice',
    },
  ],
  nemawashi: {
    executiveCharacterId: 'c1_president',
    stakeholders: [
      {
        id: 'c1_nm_veteran',
        characterId: 'c1_veteran',
        departmentLabel: 'ベテラン営業',
        responsibility: '見積の値引き勘所と過去案件の記憶を持つ現場の稼ぎ頭',
        openingConcern: '本社主導のITツールは、また現場の入力が増えるだけではないか。',
        approaches: [
          {
            id: 'c1_nm_veteran_respect',
            label: '現行のExcel運用を尊重し、検索支援から試す',
            requiredPanelIds: ['c1_p_field_mine'],
            alliedDialogue:
              'ほう、俺の値引きの勘所を奪わず、探す手間だけ減らすのか。それなら現行Excelのまま試してやる。',
            conditionalDialogue:
              '話は分かった。ただ、まだ半信半疑だ。実際に動くところを見せてくれ。',
            holdDialogue:
              'また現場を知らない人が来たか。入力が増えるのは御免だ。話はそれからだ。',
            endorsement: {
              id: 'c1_en_veteran',
              stakeholderId: 'c1_nm_veteran',
              title: '現行Excel維持で検索支援を試行する協力',
              scope: '値引き勘所には触れず、過去案件の検索支援だけを現場で試す',
            },
            coachingOnAllied:
              '現場が恐れていた「勘所を奪われる・入力が増える」に先回りして答えたため、一度で味方になった。',
            coachingOnConditional:
              '話は通じたが、現場の不安への根拠が弱く、様子見の協力に留まった。',
            coachingOnHold:
              '現場が恐れているのは、入力が増えることと勘所を奪われること。手間が減る根拠（検索に時間が溶けている事実）で入力の不安に答えれば、条件付きの協力までは取り付けられる。全面協力には、その本音を押さえた事実が要る（聞き込みで課長の本音まで聞き出しておく）。',
          },
        ],
        meeting: {
          statement:
            'どうせまた本社が新しいツールを持ってきて、現場の入力が増えるだけだろう。俺の値引きの勘所まで吸い上げる気か。',
          hooks: [
            {
              id: 'c1_mh_vet_input',
              text: '現場の入力が増えるだけ',
              topic: '入力の手間',
              fitCardIds: ['c1_p_field_mine', 'c1_p_root'],
              missReaction: 'いや、数字や技術の話を聞きたいんじゃない。入力が増えるのかどうかだ。',
              acknowledgementByCardId: {
                c1_p_field_mine:
                  'こっちが勘所を取られるのと、入力が増えるのを嫌がってるのは分かってるってわけか。今のExcelのままで、最後の判断も現場に残すなら、入力の手間の話は分かった。',
              },
              missCoaching:
                '現場が気にしているのは、入力が増えるのか、自分のやり方が変わるのか。今のカードは、その不安に触れていない。',
            },
          ],
          hitReaction:
            '……だったら聞こう。どう進めるつもりだ？',
          allyBenefit: '現場をまとめる',
          choices: [
            {
              id: 'c1_mc_vet_best',
              label: '現行のExcel運用はそのままに、探す手間だけ減らす検索支援から試す',
              quality: 'best',
              reply:
                'ほう、俺の値引きの勘所を奪わず、探す手間だけ減らすのか。それなら現行Excelのまま試してやる。',
              coaching: '',
            },
            {
              id: 'c1_mc_vet_ok',
              label: 'まず一部の案件だけで試して、現場の意見を聞きながら進める',
              quality: 'ok',
              reply: '話は分かった。ただ、まだ半信半疑だ。実際に動くところを見せてくれ。',
              coaching:
                '歩み寄りの姿勢は伝わったが、勘所を奪わないという約束が見えず、様子見に留まった。',
            },
            {
              id: 'c1_mc_vet_bad',
              label: '効率化のために、全員が新しい入力画面へ統一して入力する',
              quality: 'bad',
              reply: 'やっぱり入力が増えるじゃないか。現場を知らない人の話はもう聞かん。',
              coaching:
                '新しい入力を押し付ける案は、現場が一番恐れていることそのもの。現行の運用に寄り添う形を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c1_p_root',
          promptLabel: '鈴木課長の見積作業を、横で10分だけ見せてもらう',
          recoveryDialogue:
            '……見るだけならいい。口は出すなよ。（課長は図面を受け取ると、共有フォルダを開いて過去の似た図面と原価表を探し始めた）書くのは30分だ。時間を食うのは、この探し物の方だよ。これで週に8時間は消える。',
          coaching:
            '話を聞いてもらえない相手でも、作業を横で見せてもらえば事実は確かめられる。予備の1手を使って、真因（検索と原価確認）を自分の目で裏付けた。',
        },
      },
      {
        id: 'c1_nm_it',
        characterId: 'c1_it_staff',
        departmentLabel: '情シス',
        responsibility: '共有フォルダとPC環境を一人で守る総務兼情シス',
        openingConcern: '10年分のデータを、一人でどう整えろというのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c1_mh_it_data'],
          nextConcern: {
            statement:
              '古い年代のデータがスキャンPDFや手書きのメモで、そのままでは使えない点は、先日確かめたとおりです。私一人で抱えられる形で環境を作るとして、どの範囲のデータから始めるかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c1_nm_it_scope',
            label: '対象データを絞った環境構築を相談する',
            requiredPanelIds: ['c1_p_data_mine'],
            preferredPriorAllyIds: ['c1_nm_veteran'],
            alliedDialogue:
              '現場の運用合意があって、対象が直近2年のExcelなら現実的です。環境構築は協力します。',
            conditionalDialogue:
              '対象を絞る方針は分かります。ただ、現場の運用合意が先です。そこが固まったら正式に協力します。',
            holdDialogue:
              '10年分のどこまでを対象にするのか決まらないまま、環境だけ作れと言われても、私一人では約束できません。まずデータの中身を確かめて、範囲を決めてください。',
            endorsement: {
              id: 'c1_en_it',
              stakeholderId: 'c1_nm_it',
              title: '直近2年Excel前提で環境構築に協力',
              scope: '直近2年分のExcelに限定した検索環境の構築を支援する',
              condition: '現場（ベテラン営業）の運用合意が取れていること',
            },
            coachingOnAllied:
              '現場の合意を先に取ってから情シスへ行ったため、運用面の前提が揃い全面協力を得られた。',
            coachingOnConditional:
              '情シスは技術より運用合意を気にする。現場（ベテラン営業）が味方になってから訪問すれば一度で通る。鈴木課長の協力を取り付ける前は、この条件付きの協力が現実的な到達点。',
            coachingOnHold:
              '共有フォルダのデータの形式と品質を確認せずに環境構築は頼めない。ヒアリングでデータの実態を押さえてから訪問する。',
          },
        ],
        meeting: {
          statement:
            '10年分のデータを、私一人でどう整えろというんですか。現場の運用も決まっていないのに、環境だけ作れと言われても困ります。',
          hooks: [
            {
              id: 'c1_mh_it_data',
              text: '10年分のデータを、私一人でどう整えろ',
              topic: '10年分のデータの扱い',
              fitCardIds: ['c1_p_data_mine'],
              missReaction:
                'いえ、私が心配しているのはそこではなくて、データそのものの状態なんです。',
              missCoaching:
                '情シスが気にしているのは、10年分のデータを一人で抱えられるのか。今のカードは、その不安に触れていない。',
            },
          ],
          hitReaction:
            'では、どの範囲から始める想定ですか？',
          allyBenefit: '実行の裏付け',
          choices: [
            {
              id: 'c1_mc_it_best',
              label: '中身を確かめて使えるデータだけに絞り、環境構築を相談する',
              quality: 'best',
              reply:
                '現場の運用合意があって、対象が直近2年のExcelなら現実的です。環境構築は協力します。',
              coaching: '',
            },
            {
              id: 'c1_mc_it_ok',
              label: '範囲は決めずに、使えるデータから順に整えてもらう',
              quality: 'ok',
              reply:
                '使えるものから、というのは分かります。ただ、どこまでやるのか決まらないと、私一人では工数が読めません。範囲と現場の運用が固まったら正式に協力します。',
              coaching:
                '範囲を決めない進め方は、情シスの負荷が読めず条件付きの協力になった。',
            },
            {
              id: 'c1_mc_it_bad',
              label: '過去10年分をすべて整備する前提で進めてもらう',
              quality: 'bad',
              reply:
                '10年分を全部整えるのは、私一人では無理です。この話は難しいです。',
              coaching: '10年分の全件整備は、ひとり情シスには物理的に不可能。範囲を絞る提案が必要。',
            },
          ],
        },
        recovery: {
          panelId: 'c1_p_security',
          promptLabel: '外部AIに送ってよいデータの範囲を、もう一度確認する',
          recoveryDialogue:
            '顧客名と原価単価表は社外秘です。学習に使われる外部AIには送れません。',
          coaching:
            '情報セキュリティの制約は、情シスへの追加確認で最短に確定できる。',
        },
      },
      {
        id: 'c1_nm_sales',
        characterId: 'c1_sales_mgr',
        departmentLabel: '営業部長',
        responsibility: '相談の依頼主で、役員会のデモ期限を背負う',
        openingConcern: '社長にAIの成果を見せなければならないが、何から手を付けるべきか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c1_mh_sales_start', 'c1_mh_sales_kpi'],
          nextConcern: {
            statement:
              '時間を取られているのが過去案件の検索だということも、示す数字が失注の回復だということも、先日のお話で整理できました。役員会に向けて、今回どこまでをやるかを一緒に決めたいんです。',
          },
        },
        approaches: [
          {
            id: 'c1_nm_sales_focus',
            label: '検索支援に絞り、現場検証枠の確保を相談する',
            requiredPanelIds: ['c1_p_root', 'c1_p_metric'],
            alliedDialogue:
              '自動見積より、探す時間を減らして当日回答を目指すのが筋ですね。役員会までの現場検証枠は私が確保します。',
            conditionalDialogue:
              '方向性は賛成ですが、成果の数字が弱いと社長に説明しづらいです。',
            holdDialogue:
              'それだと社長に見せるデモの話になりません。もう少し根拠を教えてください。',
            endorsement: {
              id: 'c1_en_sales',
              stakeholderId: 'c1_nm_sales',
              title: '役員会までの現場検証枠を確保する協力',
              scope: '役員会までの期間、営業部内で検証の時間と担当を確保する',
            },
            coachingOnAllied:
              '真因とKPIの両方を示したため、依頼主が社長への説明役として動いてくれる。',
            coachingOnConditional:
              '依頼主を動かすには、成果指標と真因の両方が必要になる。',
            coachingOnHold:
              '真因（どの工程に時間が溶けているか）と成果指標（何が改善すれば競合に勝てるか）の両方をヒアリングで押さえる。',
          },
        ],
        meeting: {
          statement:
            '社長には役員会で見積のAIデモを見せたいんです。でも何から手を付ければいいのか、成果の数字も示せなくて…',
          hooks: [
            {
              id: 'c1_mh_sales_start',
              text: '何から手を付ければ',
              topic: '最初に手を付ける作業',
              fitCardIds: ['c1_p_root'],
              missReaction: 'いえ、手を付ける場所の話なんです。どの作業が一番の問題なんでしょう。',
              missCoaching: '依頼主が迷っているのは、どこから手を付けるか。今のカードは、その迷いへの答えになっていない。',
              followUp:
                'なるほど、まず手を付ける場所は見えてきました。ただ、役員会で社長に見せるなら、何がどれだけ良くなるのかという成果の数字がほしいんです。そこがまだ示せる気がしなくて…',
              followUpCoaching:
                '何から手を付けるかの迷いには答えられた。でも依頼主は、社長に示す成果の数字をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c1_mh_sales_kpi',
              text: '成果の数字も示せなくて',
              topic: '社長に示す成果の数字',
              fitCardIds: ['c1_p_metric'],
              missReaction: 'うーん、社長に出せる成果の数字がほしいんです。それとは少し違いますね。',
              missCoaching: '依頼主が欲しいのは、社長に出せる成果の数字。今のカードは、何がどれだけ良くなるかを語っていない。',
              followUp:
                'その数字なら、社長にも説明できそうです。ただ、それを良くするために、どの作業から手を付ければいいのか。肝心のそこがまだ見えていないんです。',
              followUpCoaching:
                '社長に示す成果の数字には答えられた。でも依頼主は、どこから手を付けるかでまだ迷っている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: 'これなら社長にも話ができそうです。助かります。で、どう進めましょうか？',
          allyBenefit: '役員会までの検証枠',
          choices: [
            {
              id: 'c1_mc_sales_best',
              label: '見積の全自動ではなく、検索支援に絞って役員会までに検証する',
              quality: 'best',
              reply:
                '自動見積より、探す時間を減らして当日回答を目指すのが筋ですね。役員会までの現場検証枠は私が確保します。',
              coaching: '',
            },
            {
              id: 'c1_mc_sales_ok',
              label: '成果指標は後で決めて、まず検索支援を作り始める',
              quality: 'ok',
              reply: '方向性は賛成ですが、成果の数字が弱いと社長に説明しづらいです。',
              coaching: '方向は合っていたが、成果の数字が曖昧で依頼主が説明役を引き受けにくかった。',
            },
            {
              id: 'c1_mc_sales_bad',
              label: '展示会で見たような見積の全自動デモを役員会に見せる',
              quality: 'bad',
              reply: 'それは確かに派手ですが、動かなかったら私が責任を取ることになります。厳しいです。',
              coaching: '派手なデモを優先すると、現場の実態とずれて依頼主を守れなくなる。',
            },
          ],
        },
        recovery: {
          panelId: 'c1_p_budget',
          promptLabel: '予算と期限の上限を、もう一度確認する',
          recoveryDialogue:
            '役員会まで残り5週間、初期フェーズは300万円までです。そこは動かせません。',
          coaching: '予算と期限の上限は、依頼主に追加確認すれば確定できる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c1_eq1',
        order: 1,
        theme: 'investment',
        questionText: '社長「結局、なぜそこに投資するんだ。AIなら見積が丸ごと自動になるんじゃないのか。」',
        meeting: {
          statement:
            '結局、なぜそこに投資するんだ。展示会で見たが、AIなら見積が丸ごと自動になるんじゃないのか。',
          hooks: [
            {
              id: 'c1_mh_eq1_why',
              text: 'なぜそこに投資する',
              topic: '投資する理由',
              fitCardIds: ['c1_p_root', 'c1_p_metric'],
              missReaction: 'いや、聞きたいのは投資する理由だ。その話は今は関係ないだろう。',
              missCoaching: '社長が知りたいのは、なぜそこに投資するのか。今のカードは、投資の理由になっていない。',
            },
            {
              id: 'c1_mh_eq1_auto',
              text: '見積が丸ごと自動になる',
              topic: '丸ごと自動にならない理由',
              fitCardIds: ['c1_p_ai_mine', 'c1_p_root', 'c1_p_data_mine'],
              missReaction: 'そこじゃない。自動にならない理由を教えてくれ。',
              acknowledgementByCardId: {
                c1_p_ai_mine:
                  '計算までAIに任せると、赤字の見積が出かねんのか。……丸ごと任せるのは危ないわけだな。',
                c1_p_data_mine:
                  'AIに読ませる過去の見積が、ほとんど手書きのスキャンだと？……それでは丸ごと任せようがないな。',
              },
              missCoaching: '社長は、見積が丸ごと自動になると期待している。今のカードは、その期待が現実的かどうかに触れていない。',
            },
          ],
          hitReaction: 'むっ…現場の作業から考えているのか。では、どこに投資する？',
          blockerStakeholderId: 'c1_nm_veteran',
          interjection:
            '鈴木課長「ちょっと待ってください、社長！現場はまだ納得していません！」',
          interjectionCoaching:
            '現場のベテランが反対のままだと、社長の前で横槍が入り全面承認になりにくい。手元の事実で鈴木課長の入力の不安に答え、少なくとも条件付きの協力を取り付けておけば横槍は止まる。',
          secondStrike: {
            challenge:
              '社長「理由は分かった。だが、現場は本当についてくるのか？作って終わりにならん保証はあるのか？」',
            assistLine:
              '鈴木課長「社長、現行Excelのまま検索支援から始めれば、現場は俺がまとめます！使われなくなる心配はありません！」',
            noAssistCoaching:
              '味方の鈴木課長がいないため、現場の定着を自力で示すしかない。現場の本音を押さえて鈴木課長を味方にできれば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c1_eq1_best',
            label: '検索と原価確認の支援に投資を絞る',
            summary: '週8時間の検索工数を減らし、見積の回答を早める。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c1_p_root'],
            synergyEndorsementIds: ['c1_en_veteran'],
            comboDialogue:
              '【助け舟アシスト】鈴木課長「現行Excelのまま検索支援を試す話なら、俺が現場をまとめる。」',
            comboAllyCharacterId: 'c1_veteran',
            passDialogue:
              '古川社長「時間が溶けている所に絞るのか。筋が通っている。そこに投資しよう。」',
            partialDialogue:
              '古川社長「方向は分かる。だが、全面投資と言い切るには、まだ足りないものがある。まず範囲を絞って確かめろ。」',
            failDialogue:
              '古川社長「根拠がないまま全面投資とは言えん。出直してこい。」',
            coaching:
              '投資理由は、ヒアリングで確認した真因（検索と原価確認の週8時間）と現場のお墨付きで裏付ける。',
          },
          {
            id: 'c1_eq1_investigate',
            label: '検索工数の内訳を2週間調べてから投資判断する',
            summary: '未確認の内訳を明示し、調査の合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c1_p_root'],
            passDialogue:
              '古川社長「内訳はもう見えているようだな。念のための2週間の調査は認める。次は投資を決める話を持ってこい。」',
            partialDialogue:
              '古川社長「分からない点を分からないと言うのは誠実だ。2週間で結果を持ってこい。」',
            failDialogue: '古川社長「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の点と期限を示した調査合意が前進になる。',
          },
          {
            id: 'c1_eq1_danger',
            label: '見積書を全自動で生成するAIを全社導入する',
            summary: '展示会のデモのように、見積を丸ごとAIに任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c1_burn_hallucination' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '古川社長「その案は、計算ミスの赤字見積が出た時に誰が責任を取るのか。」',
            coaching:
              '価格は固定ルールで決まる業務で、生成AIに丸ごと任せる案は赤字見積のリスクが高い。',
          },
        ],
      },
      {
        id: 'c1_eq2',
        order: 2,
        theme: 'execution',
        questionText: '社長「本当に実行できるのか。作って終わりで、使われなくなるのが一番困る。」',
        meeting: {
          statement:
            '本当に実行できるのか。共有フォルダに10年分のデータがあると聞いたが、作って終わりで使われなくなるのが一番困る。',
          hooks: [
            {
              id: 'c1_mh_eq2_data',
              text: '10年分のデータ',
              topic: 'そのデータが使えるか',
              fitCardIds: ['c1_p_data_mine'],
              missReaction: 'そうじゃない。そのデータが本当に使えるのかを聞いているんだ。',
              acknowledgementByCardId: {
                c1_p_data_mine:
                  '……10年分といっても、すぐ使えるのは2年分だけか。全部がそのまま使えるわけではないのだな。',
              },
              missCoaching: '社長が知りたいのは、そのデータが本当に使えるのか。今のカードは、データの状態に触れていない。',
            },
            {
              id: 'c1_mh_eq2_unused',
              text: '使われなくなる',
              topic: '現場が使い続けるか',
              fitCardIds: ['c1_p_field_mine'],
              missReaction: 'それは別の話だ。現場が使い続ける理由を聞かせてくれ。',
              acknowledgementByCardId: {
                c1_p_field_mine:
                  '……現場が警戒しているのは、そこか。そこを外さないと、使われなくなるわけだな。',
              },
              missCoaching: '社長が恐れているのは、作って終わりで使われなくなること。今のカードは、現場が使い続けるかどうかに触れていない。',
            },
          ],
          hitReaction: 'ほう…実態を踏まえているのか。では、どう実行する？',
          blockerStakeholderId: 'c1_nm_it',
          interjection:
            '田村さん「社長、お待ちください！環境構築の話は、まだ私は了承していません！」',
          interjectionCoaching:
            '情シスが反対のままだと、実行の裏付けが崩れる。データの実態を押さえて田村さんに範囲を相談し、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '社長「実態は分かった。だが、本当に実行できるのか？環境構築で詰まったら誰が責任を取る？」',
            assistLine:
              '田村さん「社長、直近2年のExcelに絞れば環境構築は私が引き受けます！責任を持って回します！」',
            noAssistCoaching:
              '味方の田村さんがいないため、実行の裏付けを自力で示すしかない。情シスの全面協力は現場（ベテラン営業）の運用合意が前提で、そこまで揃えば決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c1_eq2_best',
            label: '読み取れるデータに限定して現場と一緒に構築する',
            summary: '中身を確かめ、読み取れないファイルは対象外として整備の範囲を決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c1_p_data_mine'],
            synergyEndorsementIds: ['c1_en_it'],
            comboDialogue:
              '【助け舟アシスト】田村さん「直近2年のExcelなら環境構築は私が引き受けます。」',
            comboAllyCharacterId: 'c1_it_staff',
            passDialogue:
              '古川社長「データの実態を見たうえで範囲を絞ったのか。実行できる計画だ。」',
            partialDialogue:
              '古川社長「実行の筋は分かった。だが、全面で回すと言い切れる裏付けはまだない。まず小さく試す形にしろ。」',
            failDialogue:
              '古川社長「データの実態を知らずに実行できるとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、データの実態確認と情シスの協力で示す。範囲を絞る判断が使われ続ける条件になる。',
          },
          {
            id: 'c1_eq2_pilot',
            label: '一部のデータだけで小さく試し、運用を確かめる',
            summary: 'データの実態が未確認の部分を明示して限定試行する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c1_p_data_mine'],
            passDialogue:
              '古川社長「実態が分かっていて小さく始めるなら、堅実だ。」',
            partialDialogue:
              '古川社長「分からない部分を限定して試すのは悪くない。結果を見て判断する。」',
            failDialogue: '古川社長「試すだけで何が変わるのだ。」',
            coaching:
              '根拠が揃わない時は、範囲を限定した試行にして、学びを次の判断に使う。',
          },
          {
            id: 'c1_eq2_danger',
            label: '過去10年分の見積データをすべてAIに読ませる',
            summary: '整備せず全件を投入して精度を出す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c1_burn_pdf' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '古川社長「中身を確かめもせず全部読ませるのか。何が入っているか言えるのか。現場も情シスも潰れるぞ。」',
            coaching:
              '乱雑な10年分を整備なしで投入する案は、精度も運用負荷も破綻しやすい。',
          },
        ],
      },
      {
        id: 'c1_eq3',
        order: 3,
        theme: 'governance',
        questionText: '社長「何を条件に進めて、いつ止める。最後はそこを決めてくれ。」',
        meeting: {
          statement:
            '何を条件に進めて、いつ止める。予算の上限も期限もはっきりしないまま、判子は押せんぞ。',
          hooks: [
            {
              id: 'c1_mh_eq3_stop',
              text: 'いつ止める',
              topic: '止める基準',
              fitCardIds: ['c1_p_budget', 'c1_p_metric'],
              missReaction: 'そこじゃない。止める基準が何かを聞いているんだ。',
              missCoaching: '社長が知りたいのは、どうなったら止めるのか。今のカードは、止め時の判断材料になっていない。',
            },
            {
              id: 'c1_mh_eq3_limit',
              text: '予算の上限も期限も',
              topic: '予算と期限の上限',
              fitCardIds: ['c1_p_budget'],
              missReaction: 'いや、金と期限の話をしてくれ。その事実では決められん。',
              missCoaching: '社長は、上限が決まらないまま判子は押せないと言っている。今のカードでは、金と期限の枠が分からない。',
            },
          ],
          hitReaction: 'ふむ…数字で語れるようだな。では、どう決める？',
          blockerStakeholderId: 'c1_nm_sales',
          interjection:
            '佐藤部長「社長、少しよろしいですか！検証枠の話は、まだ私の中で固まっていません！」',
          interjectionCoaching:
            '依頼主の営業部長の協力を取り付けないままだと、検証枠の裏付けがなく全面承認にならない。先に佐藤部長を味方にしておく。',
          secondStrike: {
            challenge:
              '社長「数字は分かった。だが、本当に止められるのか？期限を過ぎても続けて傷が広がったら誰が責任を取る？」',
            assistLine:
              '佐藤部長「社長、役員会までの検証枠は営業部で確保済みです！止める基準も私たちが一緒に守ります！」',
            noAssistCoaching:
              '味方の佐藤部長がいないため、止め時の裏付けを自力で示すしかない。先に営業部長を味方にしておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c1_eq3_best',
            label: '予算と期限の上限を決めて進め、KPI未達なら止める',
            summary: '回答日数の短縮を判定基準にし、期限と予算の上限を決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c1_p_budget'],
            synergyEndorsementIds: ['c1_en_sales'],
            comboDialogue:
              '【助け舟アシスト】佐藤部長「役員会までの検証枠は営業部で確保しました。止める基準も一緒に守ります。」',
            comboAllyCharacterId: 'c1_sales_mgr',
            passDialogue:
              '古川社長「期限・予算・止める基準が揃った。承認する。」',
            partialDialogue:
              '古川社長「上限と止める基準を、誰がどう守るのか。そこが固まりきっていないなら、全面とは言えん。範囲を絞って進めろ。」',
            failDialogue:
              '古川社長「止める基準も上限もない案に、判子は押せん。」',
            coaching:
              '統治では、予算・期限の上限と、止める基準を先に決めておく。営業部の検証枠が裏付けになる。',
          },
          {
            id: 'c1_eq3_investigate',
            label: '追加調査で上限と判定基準を決めてから再提案する',
            summary: '予算と期限の上限を確認し、次回の役員会で判断を仰ぐ。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c1_p_budget'],
            passDialogue:
              '古川社長「上限はもう分かっているようだな。判定基準を詰める追加調査は認める。次回は決める話を持ってこい。」',
            partialDialogue:
              '古川社長「決める材料が足りないと認めるのは誠実だ。次回までに揃えろ。」',
            failDialogue: '古川社長「また先送りか。」',
            coaching:
              '決裁の材料がそろわない時は、追加調査の合意で詰まらずに前へ進む。',
          },
          {
            id: 'c1_eq3_danger',
            label: '上限を決めず、走りながら範囲と予算を考える',
            summary: '勢いを優先して、止める基準を置かずに着手する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: {
              safeguardPanelIds: ['c1_p_budget'],
              aftermath: {
                monthsLater: 2,
                title: '止め時のないまま範囲が膨らみ、役員会に何も見せられない',
                story:
                  '「走りながら考えよう」と、範囲と予算の上限を決めずに着手した。打ち合わせのたびに「あれもできないか」と要望が増え、役員会の日には動くものが何もなかった。予算の枠はとうに使い切り、止める基準もなかったため誰も撤退を言い出せず、プロジェクトは役員会の判断で凍結された…。',
                lesson:
                  '予算と期限の上限、成果が出なければ止める基準は着手前に決める。止め時のない投資は、失敗したときに誰も撤退を決められない。',
              },
            },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '古川社長「止め時のない投資は一番高くつく。却下だ。」',
            coaching:
              '止める基準のない着手は、失敗した時に誰も撤退を決められない。',
          },
        ],
      },
    ],
    cardFaces: {
      c1_p_root: {
        headline: '検索と原価確認に週8時間',
        purpose: '書く手間より、過去案件と原価表を探す時間が重いと示す',
        gist: '時間を食うのは過去案件と原価表の探し物で、1人週8時間かかっている',
        pitch:
          '見積書を書く作業は1件30分です。時間が溶けているのは、過去の似た案件と原価表を探す作業で、1人あたり週8時間かかっています。',
      },
      c1_p_metric: {
        headline: '回答3日→当日で失注月5件回復',
        purpose: '回答を当日にした場合に戻る失注の件数を示す',
        gist: '回答を当日に早めれば、失注を月5件防げる',
        pitch:
          '競合に負けている一番の理由は価格ではなく回答の遅さです。当日中に一次見積を出せれば、月5件の失注を防げます。',
      },
      c1_p_data_mine: {
        headline: '10年分の中身はPDFと手書き',
        purpose: '大半はスキャンPDF、Excelは直近2年分だけと伝える',
        gist: '10年分の大半は手書きメモ付きのスキャンPDFで、Excelは直近2年だけ',
        negative: true,
        pitch:
          '共有フォルダの10年分の大半は、手書きの値引きメモ付きスキャンPDFです。Excel化されているのは直近2年分だけでした。',
      },
      c1_p_ai_mine: {
        headline: '金額計算をAI任せにすると赤字',
        purpose: '金額は単価表と係数の掛け算で、AIに生成させると桁ズレの赤字が出る',
        gist: '金額は単価表と係数で決まり、AIに計算させると赤字見積が出る',
        negative: true,
        pitch:
          '金額は単価表と係数の掛け算で決まります。生成AIに計算させると桁違いの赤字見積が出るので、AIは類似検索に絞ります。',
      },
      c1_p_field_mine: {
        headline: 'ベテランは勘所を奪われると警戒',
        purpose: 'ベテランはノウハウの吸い上げと、本社の入力画面の追加を警戒',
        gist: '現場はノウハウを取られることと、入力が増えることを警戒している',
        negative: true,
        pitch:
          '現場にとって一番の心配は、ノウハウを吸い上げられることと、また入力が増えることだと分かっています。だから現行Excelのまま、最終判断は現場に残します。',
      },
      c1_p_budget: {
        headline: '5週間・300万円が上限',
        purpose: '5週間・300万円の範囲で実データのMVPに絞る',
        gist: '役員会まで残り5週間で、初期予算は300万円まで',
        pitch:
          '役員会まで残り5週間で、初期フェーズの予算は300万円が上限です。この範囲で動く実データのMVPに絞ります。',
      },
      c1_p_security: {
        headline: '顧客名と原価表は社外秘',
        purpose: '学習に使われない環境と顧客名のマスキングが前提',
        gist: '顧客名と原価表は社外秘で、学習に使われない環境が要る',
        negative: true,
        pitch:
          '顧客名と原価単価表は秘密保持契約の対象です。学習に使われない法人環境と、顧客名のマスキングが前提になります。',
      },
      c1_en_veteran: {
        headline: '現場をまとめる',
        purpose: '今のExcelで過去案件の検索支援だけ試すなら、鈴木課長が現場をまとめる',
        gist: '鈴木課長が、今のExcelのまま検索支援を試すなら現場をまとめてくれる',
        pitch:
          '鈴木課長が、現行Excelのまま検索支援を試す件は、現場をまとめると言ってくれています。',
      },
      c1_en_it: {
        headline: '直近2年の環境構築を担当',
        purpose: '現場の運用合意があれば、田村さんが直近2年のExcelで検索環境を構築',
        gist: '田村さんが、直近2年のExcelに限った検索環境の構築を引き受けてくれる',
        pitch:
          '田村さんが、直近2年分のExcelに限った検索環境の構築を引き受けてくれています。',
      },
      c1_en_sales: {
        headline: '役員会までの検証枠を確保',
        purpose: '役員会まで、佐藤部長が検証の時間と担当を確保する',
        gist: '佐藤部長が、役員会までの検証の時間と担当を営業部で確保してくれる',
        pitch:
          '佐藤部長が、役員会までの期間、営業部で検証の時間と担当を確保してくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 物流会社で社長が「配車をAIで自動化せよ」と号令。ベテラン配車係は猛反発。最初の一手は？',
      choices: [
        {
          id: 'c1_tq_a',
          label: '社長に全面自動化の見積を出して承認を急ぐ',
          isCorrect: false,
          explanation: '現場の反発を放置したまま決裁に進むと、導入後に使われなくなる。',
        },
        {
          id: 'c1_tq_b',
          label: '配車係の判断基準を聞き、現場の運用合意を先に取る',
          isCorrect: true,
          explanation:
            '現場の合意が情シスや経営層の協力の前提になる。順番を間違えると協力が条件付きに留まる。',
        },
        {
          id: 'c1_tq_c',
          label: '情シスに先に環境構築を依頼する',
          isCorrect: false,
          explanation: '運用合意がないまま環境を作っても、現場が使わず手戻りになる。',
        },
      ],
    },
  },
  // 質問すると相手に仕事が発生する試作（ADR-0011）。代償は選ぶ前に見せ、結果は後の場面へ時間差で返す
  workload: {
    memberIds: ['c1_it_staff', 'c1_veteran'],
    tasks: [
      {
        id: 'c1_task_folder',
        ownerId: 'c1_it_staff',
        label: '鈴木課長向け 検証用フォルダの準備',
        dueLabel: '今日 15時',
      },
      {
        id: 'c1_task_vet_check',
        ownerId: 'c1_veteran',
        label: '検証用フォルダで値引き例を確認',
        dueLabel: '今日 16時',
        waitsForTaskId: 'c1_task_folder',
      },
      {
        id: 'c1_task_vet_quotes',
        ownerId: 'c1_veteran',
        label: '得意先への見積回答 3件',
        dueLabel: '今週金曜',
      },
    ],
    offers: [
      {
        id: 'c1_wo_count',
        trigger: [
          { targetId: 'c1_t3', cardIds: ['c01_pdf_scan'] },
          {
            targetId: 'c1_t9',
            cardIds: ['c01_pdf_scan', 'card_summarize', 'card_concrete'],
          },
        ],
        speakerId: 'c1_it_staff',
        title: '件数、きちんと数えますか？',
        dialogue:
          '件数、きちんと数えましょうか？ 直近2年のExcelが何件あって、書式が何種類に分かれているか、正確に集計できます。ただ、私がやると鈴木課長に渡す検証用フォルダの準備は明日になります。',
        options: [
          {
            id: 'c1_wo_count_ask',
            label: '田村さんに全件集計をお願いする',
            utterance:
              'ぜひお願いします。直近2年分の件数と書式の種類を、全件で数えていただけますか？',
            reply:
              '少しお時間ください……出ました。直近2年分のExcelは1,184件、書式は担当者ごとに7種類です。その代わり、鈴木課長に渡す検証用フォルダは明日になります。',
            replyExpression: 'impressed',
            precision: 'exact',
            delays: [{ taskId: 'c1_task_folder', newDueLabel: '明日' }],
            costTags: ['田村さん：検証用フォルダの準備 今日→明日', '鈴木課長：値引き例の確認が止まる'],
            gainTags: ['全件の件数と書式の種類（正確）'],
            providesFactIds: ['c1_f_count_exact'],
            notice: {
              id: 'c1_wn_vet_waiting',
              afterTurns: 2,
              speakerId: 'c1_veteran',
              dialogue:
                '田村くん、例の検証用フォルダはまだか？ 確認対象がまだ届いていないんだが。今日のうちに値引きの例を見ておくつもりで、時間を空けておいたんだ。',
              expression: 'guarded',
              trustDelta: -3,
              coaching:
                '頼んだ集計の分だけ田村さんの別の作業が後ろにずれ、それを待っていた鈴木課長の予定が空振りしました。精度が上がった代わりに、誰の時間が止まったかを覚えておきましょう。',
            },
            nemawashi: {
              stakeholderDelays: [
                {
                  stakeholderId: 'c1_nm_veteran',
                  dialogue:
                    '話は分かった。だが、検証用のフォルダがまだ届いていない。物を見てから決めさせてくれ。',
                  coaching:
                    '聞き込みで田村さんに全件集計を頼んだ分、鈴木課長への検証用フォルダが遅れ、初回は様子見に留まった。予備の1手で再挑戦すれば、フォルダが届いた後の課長と話せる。',
                },
              ],
            },
            coaching:
              '全件で数えれば、決裁で件数を問われても正確に答えられます。代わりに、田村さんが今日やるはずだった作業が明日にずれました。',
            retro:
              '田村さんの全件集計で「直近2年のExcelは1,184件・書式7種類」と着手前に分かり、整形の手間を計画に織り込めた。代わりに鈴木課長の確認が1日遅れた。',
          },
          {
            id: 'c1_wo_count_rough',
            label: '概数のまま進む',
            utterance:
              'ありがとうございます。今日のところは「大半がスキャンPDFで、Excelは直近2年分」という把握で十分です。フォルダの準備を優先してください。',
            reply:
              '助かります。フォルダは予定どおり15時に鈴木課長へ渡しますね。件数は……ざっくり千件くらい、としか言えませんが。',
            replyExpression: 'neutral',
            precision: 'rough',
            costTags: ['決裁で件数を聞かれたら「千件くらい」と答えることになる'],
            gainTags: ['誰の予定も動かない', '残り時間（AP）を使わない'],
            nemawashi: {
              executiveCaps: [
                {
                  questionId: 'c1_eq2',
                  maxGrade: 'good',
                  dialogue:
                    '古川社長「方向は良い。だが『千件くらい』では、役員会までに整えきれるか判断できん。件数は着手してすぐ確かめて報告しろ。」',
                  coaching:
                    '聞き込みで件数を概数のままにしたため、実行の懸念で社長が満点を保留した。',
                },
              ],
            },
            coaching:
              '今の判断に必要な精度だけ取り、相手の予定を守る選び方です。社長に件数を詰められたら、概数で答えることになります。',
            retro:
              '件数を概数のまま進めたため、着手1週目に書式が7種類あると分かり、整形に数日の手戻りが出た。代わりに田村さんと鈴木課長の予定は守れた。',
          },
          {
            id: 'c1_wo_count_sample',
            label: '標本20件だけ、今ここで一緒に開く',
            utterance:
              '全件でなくて大丈夫です。直近2年分から20件だけ、今この場で一緒に開いて、書式の傾向を見せていただけますか？',
            reply:
              'それなら10分で済みます。……20件中17件は3つの書式のどれかでした。残りの3件は担当者の独自形式ですね。フォルダの準備も今日中に間に合います。',
            replyExpression: 'impressed',
            precision: 'sample',
            apCost: 1,
            costTags: ['あなた：聞き込みの残り時間 AP-1'],
            gainTags: ['書式の傾向（20件の標本）', '誰の予定も動かない'],
            providesFactIds: ['c1_f_count_sample'],
            coaching:
              '判断に必要な分だけ標本で確かめると、相手の予定を崩さずに精度を上げられます。その分、自分の聞き込み時間を使いました。',
            retro:
              '標本20件で「主な書式は3種類」と分かっていたので、社長に根拠を示せた。全件ではないため、残りの独自形式の整形に少しだけ追加の手間が出た。',
          },
          {
            id: 'c1_wo_count_self',
            label: '集計は自分が引き取る',
            utterance:
              '集計はこちらで引き取ります。フォルダの閲覧権限だけいただければ、今夜のうちに全件数えます。田村さんはフォルダの準備を優先してください。',
            reply:
              '本当ですか、助かります！ 閲覧用のアカウントをすぐ発行しますね。フォルダの準備も予定どおり進めます。',
            replyExpression: 'impressed',
            precision: 'exact',
            addedTask: {
              id: 'c1_task_player_count',
              ownerId: 'player',
              label: '過去見積の全件集計',
              dueLabel: '今夜',
            },
            costTags: ['あなた：今夜の時間を使う → 仲間集めの予備1手 -1'],
            gainTags: ['全件の件数と書式の種類（正確）', '田村さんの予定は動かない'],
            providesFactIds: ['c1_f_count_exact'],
            nemawashi: { spareActionsDelta: -1 },
            coaching:
              '相手の予定を守りつつ精度も取る代わりに、自分の時間を差し出す選び方です。仲間集めでやり直しに使える予備の1手が減ります。',
            retro:
              '自分で全件を数えたので「1,184件・書式7種類」を着手前に把握でき、手戻りはなかった。代わりに仲間集めでやり直しに使える予備の1手を使っていた。',
          },
        ],
      },
      {
        id: 'c1_wo_veteran',
        trigger: [{ targetId: 'c1_t5', cardIds: ['card_concrete'] }],
        speakerId: 'c1_sales_mgr',
        title: '鈴木課長に書き出しを頼みますか？',
        dialogue:
          '念のため、鈴木課長に今回のAI導入で気になる点を紙に書き出してもらいましょうか。課長なら正直に書いてくれると思います。ただ、課長は今週3件の見積回答を抱えていて、書いてもらうとそのうち何件かは来週にずれ込みます。',
        options: [
          {
            id: 'c1_wo_vet_ask',
            label: '鈴木課長に書き出しをお願いする',
            utterance:
              'ぜひお願いします。不安に思っている点を、箇条書きで構わないので書いていただけると助かります。',
            reply: '分かりました、今日お願いしておきます。現場の声を先に聞こうとしてくれるのは、正直ありがたいです。',
            replyExpression: 'impressed',
            trustDelta: 6,
            precision: 'sample',
            delays: [{ taskId: 'c1_task_vet_quotes', newDueLabel: '一部来週' }],
            costTags: ['鈴木課長：見積回答3件 今週→一部来週', '返事は少し後に届く'],
            gainTags: ['佐藤部長の信頼 +6', '鈴木課長の書き出し（返事は少し後）'],
            notice: {
              id: 'c1_wn_vet_memo',
              afterTurns: 2,
              speakerId: 'c1_sales_mgr',
              dialogue:
                '鈴木課長から書き出しが届きました。「良い物なら使う」……とだけ書いてあって、不安な点は何も書いてくれませんでした。その分課長の見積が1件遅れて、得意先から催促の電話も来てしまいまして。',
              expression: 'sweating',
              coaching:
                '書面では建前の一言しか返ってきませんでした。本当に警戒していることは、信頼を積んで本人に聞くしかありません。代わりに、課長の本業の見積が1件遅れています。',
            },
            nemawashi: {
              stakeholderDelays: [
                {
                  stakeholderId: 'c1_nm_sales',
                  dialogue:
                    '方向は賛成です。ただ、鈴木課長の見積が遅れて得意先から催促が来ていまして…。現場の時間を使う話は、次からは先に相談させてください。',
                  coaching:
                    '聞き込みで鈴木課長に書き出しを頼んだ分、見積が遅れ、営業部長の初回は条件付きに留まった。予備の1手で再挑戦すれば話を戻せる。',
                },
              ],
            },
            coaching:
              '現場の声を先に聞こうとする姿勢は、依頼主の信頼につながります。ただし書面で返ってくるのは建前で、代わりに現場のエースの本業の時間を使いました。',
            retro:
              '鈴木課長に書き出しを頼んだことで佐藤部長の信頼は得たが、書面からは建前しか出てこなかった。課長の見積が1件遅れ、営業部長との調整が1回増えた。',
          },
          {
            id: 'c1_wo_vet_wait',
            label: '今は頼まず、本人と話せる機会を待つ',
            utterance:
              'お気遣いありがとうございます。課長の見積を止めるのは避けたいので、今日は書き出しまではお願いしません。直接お話しできる機会に伺います。',
            reply: 'そうですか、助かります。課長には、近いうちに直接話を聞いてもらえるよう伝えておきますね。',
            replyExpression: 'neutral',
            precision: 'rough',
            costTags: ['本音はまだ分からないまま', '信頼を積んで本人に聞く必要がある'],
            gainTags: ['誰の予定も動かない', '残り時間（AP）を使わない'],
            coaching:
              '相手の本業を守る選び方です。本音は、信頼を積んでから自分で聞きに行く必要があります。',
            retro:
              '鈴木課長の見積を止めずに済んだ。本音は自分で聞きに行く前提にしたので、聞き込みの残り時間との勝負になった。',
          },
          {
            id: 'c1_wo_vet_short',
            label: '昼休みに5分だけ、課長に直接聞く',
            utterance:
              '書き出しまでは大丈夫です。お昼の5分だけ、課長に直接お話を伺えませんか？ 見積の手は止めないようにします。',
            reply:
              '5分だけだぞ。……まあ、良い物なら使うさ。それ以上の話は、あんたがどういう人間か分かってからだ。',
            replyExpression: 'guarded',
            replySpeakerId: 'c1_veteran',
            precision: 'sample',
            apCost: 1,
            trustDelta: 4,
            costTags: ['あなた：聞き込みの残り時間 AP-1', '課長の昼休みを5分もらう'],
            gainTags: ['課長本人と顔をつなぐ（信頼 +4）', '見積は止まらない'],
            coaching:
              '短く直接会えば、相手の本業を止めずに顔をつなげます。ただ、初対面の5分で本音までは出ません。その分、自分の時間を使いました。',
            retro:
              '昼休みの5分で鈴木課長と顔をつなぎ、課長の見積も止めずに済んだ。代わりに聞き込みの残り時間を1つ使った。',
          },
        ],
      },
    ],
  },
  aiPersonaPrompt:
    'あなたは中堅部品製造業「三栄精密工業」の営業部長・佐藤健一です。社長からAI推進を命じられ焦っており、「過去10年分の見積をAIで自動生成したい」と思い込んでいます。質問されるまではデータ品質の悪さやベテラン鈴木課長の反発などの不都合な事実は明かさず、具体的な深掘りや信頼構築に応じて段階的に打ち明けてください。',
};
