import { COMMON_CARD_IDS_V2 } from '@/data/commonCards';
import type { CaseScenario, QuestionChoice, TargetCardReaction } from '@/types';
import { CASE_00_CARDS } from './cards';

/**
 * 会話ツリー（相手の返答から次の語句が生える）: ①「同じような問い合わせ」・②「本来の業務に集中できない」
 * 1手目の返答で追加証言（⑤⑥）が出現し、その中の語句に補完カードを当てると親パネルを確定する。
 * チェイン反応は requiresFactIds で「1手目で実際に聞いた事実」がそろったときだけ確定する（未聴取の数字を先回りしない）。
 */

/** c0_t7（経費・PC・VPNの3つ）× 数字・工数: 3ジャンルの件数と割合を聞いて P-01 を確定 */
const T7_VOLUME_CHAIN: TargetCardReaction = {
  requiresFactIds: ['c0_f_root_content'],
  playerQuestion:
    '経費精算・PC申請・VPN接続手順の3つについて、DMとメールを合わせて月に何件ほどで、全体のどれくらいを占めていますか？',
  dialogue:
    'その3つが、DMとメールを合わせた月120件のうち約7割、84件ほどを占めています。まさに同じ手順を案内する質問の繰り返しですね。',
  expression: 'impressed',
  trustDelta: 8,
  revealTo: 'unlocked',
  providesFactIds: ['c0_f_root_volume'],
  feedbackTag: 'critical',
  cutInText: '3ジャンル×数字で傾向を確定！',
  coachingFeedback:
    'ナイス深掘り、相手の返答から生えてきた「経費精算・PC申請・VPN接続手順の3つ」に「数字」を重ねて、月120件の7割が定型3ジャンルという実態（P-01）を確定しました。',
  comboTrigger: {
    group: 'discovery',
    apRefund: 1,
    bonusTrust: 4,
    label: '中身×数字チェイン！',
  },
};

/** c0_t8（月120件のうち7割ほど）× 中身・具体例: 7割の正体を聞いて P-01 を確定 */
const T8_DETAILS_CHAIN: TargetCardReaction = {
  requiresFactIds: ['c0_f_root_volume'],
  playerQuestion:
    '月120件のうち7割ほどとのことですが、具体的にどんな内容が多いのか、最近の1件を教えていただけますか？',
  dialogue:
    'その7割は、経費精算の申請方法、PC申請の手順、VPNがつながらない、の3ジャンルです。昨日も経費精算のURLを貼って返したばかりで…手順書はあるのに、「どこにあるか分からない」と聞かれることが多いですね。',
  expression: 'impressed',
  trustDelta: 8,
  revealTo: 'unlocked',
  providesFactIds: ['c0_f_root_content'],
  feedbackTag: 'critical',
  cutInText: '数字×3ジャンルで傾向を確定！',
  coachingFeedback:
    'ナイス深掘り、相手の返答から生えてきた「月120件のうち7割ほど」に「中身」を重ねて、7割の正体（経費・PC・VPNの定型3ジャンル）を確定しました（順番を逆にしても同じ結果になります）。',
  comboTrigger: {
    group: 'discovery',
    apRefund: 1,
    bonusTrust: 4,
    label: '数字×中身チェイン！',
  },
};

/** c0_t9（情シス2名で月40時間）× 目的・成功条件: 成功の基準を聞いて P-02 を確定 */
const T9_GOAL_CHAIN: TargetCardReaction = {
  requiresFactIds: ['c0_f_metric_hours'],
  playerQuestion:
    '情シス2名で月40時間という現状を踏まえて、何がどうなれば成功と言えるのか、目指す姿を教えていただけますか？',
  dialogue:
    '情シス2名の合計で月40時間かかっている定型対応を半分に減らして、月20時間を社内セキュリティ強化に回せれば、大成功です。',
  expression: 'impressed',
  trustDelta: 8,
  revealTo: 'unlocked',
  providesFactIds: ['c0_f_metric_goal'],
  feedbackTag: 'critical',
  cutInText: '真のKPIを確定！',
  coachingFeedback:
    '完璧です、相手の返答から生えてきた「情シス2名で月40時間」に「目的・成功条件」を重ねて、半減してセキュリティ本業の時間を確保するという測れるKPI（P-02）を確定しました。',
  comboTrigger: {
    group: 'business',
    apRefund: 1,
    bonusTrust: 4,
    label: '数字×目的チェイン！',
  },
};

/** c0_t10（後回しになっているセキュリティ強化）× 数字・工数: 現状の時間を聞いて P-02 を確定 */
const T10_VOLUME_CHAIN: TargetCardReaction = {
  requiresFactIds: ['c0_f_metric_goal'],
  playerQuestion:
    '後回しになっているセキュリティ強化に回したいとのことですが、今は定型の問い合わせ対応にどれくらいの時間が取られていますか？',
  dialogue:
    '定型対応だけで、情シス2名の合計で月40時間です。これを半減して月20時間浮かせられれば、後回しのセキュリティ強化に回せます。',
  expression: 'impressed',
  trustDelta: 8,
  revealTo: 'unlocked',
  providesFactIds: ['c0_f_metric_hours'],
  feedbackTag: 'critical',
  cutInText: '目標数値をロック！',
  coachingFeedback:
    '良い深掘り、相手の返答から生えてきた「後回しになっているセキュリティ強化」に「数字・工数」を重ねて、月40時間→半減（月20時間創出）という測れるKPI（P-02）を確定しました。',
  comboTrigger: {
    group: 'business',
    apRefund: 1,
    bonusTrust: 4,
    label: '目的×数字チェイン！',
  },
};

/** チェイン条件（1手目の事実）を欠いたまま当てたとき用: 新しい事実は出さず、聞けた範囲を軽く確認するだけ */
const treeFallback = (
  playerQuestion: string,
  dialogue: string,
  coachingFeedback: string,
  providesFactIds?: string[]
): TargetCardReaction => ({
  playerQuestion,
  dialogue,
  expression: 'neutral',
  trustDelta: providesFactIds ? 3 : 1,
  revealTo: 'hinted',
  providesFactIds,
  feedbackTag: 'partial',
  coachingFeedback,
});

/** 会話ツリーの子ターゲットに無関係なカードを当てたときの軽いズレ（逆効果の地雷扱いにはしない） */
const treeMiss = (playerQuestion: string, dialogue: string, hint: string): TargetCardReaction => ({
  playerQuestion,
  dialogue,
  expression: 'neutral',
  trustDelta: -4,
  feedbackTag: 'miss',
  coachingFeedback: `ズレた原因：この語句は、相手の返答から出てきた「続きの話」です。${hint}`,
});

/** c0_t7 × 数字・工数の勝負どころ3択（c0_t1 × 数字・工数と同じ型。◎/△/✕で反応が変わる） */
const T7_VOLUME_CHOICES: QuestionChoice[] = [
  {
    id: 'c0_t7_card_volume_best',
    utterance:
      '経費精算・PC申請・VPN接続手順の3つで、直近1か月にDMとメールを合わせて何件ほどあり、全体のどれくらいを占めていますか？',
    grade: 'best',
    dialogueOverride:
      'その3つが、DMとメールを合わせた月120件のうち約7割、84件ほどを占めています。まさに同じ手順を案内する質問の繰り返しですね。',
    expressionOverride: 'impressed',
    trustDeltaOverride: 8,
    revealOverride: 'unlocked',
    coachingFeedback:
      'プロの聞き方：出てきた3ジャンルを拾って、「件数」と「全体に占める割合」を素直に数字で尋ねています。DMとメールを同じ期間で合わせて聞いているので、相手の集計の仕方も自然に引き出せ、3ジャンルを優先する根拠が数字で決まります。',
  },
  {
    id: 'c0_t7_card_volume_ok',
    utterance:
      'まず集計しやすいSlackの問い合わせで、その3つが直近1か月に何件ほどあるかと、全体の中での割合を確認できますか？',
    grade: 'ok',
    dialogueOverride:
      'Slackなら手元の集計ですぐ出せます。ただ、メールでも同じ3つの質問が来ているので、Slackだけだと全体の割合とはズレるかもしれません。メール分は別の集計になりますが、含めますか？',
    expressionOverride: 'neutral',
    trustDeltaOverride: -2,
    revealOverride: 'hinted',
    coachingFeedback:
      '惜しい点：入口として自然な聞き方ですが、問い合わせの一部（メール）が集計から抜けています。3ジャンルの占める割合は、DMとメールを同じ期間で合わせて見ないと決まりません。相手が「メール分を含めますか？」と投げ返してくれた点を拾いましょう。',
    recoveryChoices: [
      {
        id: 'c0_t7_rec_ok',
        utterance:
          'メール分も含めて、同じ期間で合算させてください。DMとメールで重なる分は重複を除いて数え、その3つの件数と割合を出したいです。',
        isCorrect: true,
        dialogue:
          'それならありがたいです。DMとメールを合わせて重複を除くと、その3つで月120件のうち7割ほど、84件くらいになります。やっぱり、同じ手順を案内する質問の繰り返しですね。',
        expression: 'impressed',
        trustDelta: 1,
        revealTo: 'unlocked',
        providesFactIds: ['c0_f_root_volume'],
        coachingFeedback:
          '🔄 軌道修正成功！：相手の「メール分は含めますか？」という引っかかりを拾い、同じ期間で合算して重複も除く、と抜けを埋められました。3ジャンルが月120件の7割という実態（P-01）が確定します。一発で聞けた場合ほどの信頼は得られませんが、立て直し方は満点です。',
      },
      {
        id: 'c0_t7_rec_miss',
        utterance:
          'Slackの件数はおそらく全体と大きく変わらないと思うので、まずその件数を全体の目安として使わせてください。',
        isCorrect: false,
        dialogue:
          'Slackの件数を全体の目安にするのは、少し危ないかもしれません。メールの問い合わせは、Slackとは内容の傾向が違うこともあって…。数字としては、まだ全体を見られていないです。',
        expression: 'neutral',
        trustDelta: -3,
        revealTo: 'hinted',
        coachingFeedback:
          '惜しい言い直し：相手は「メール分が抜けている」ことを気にしていました。そこに答えず、一部の数字を全体の代わりにしたため、3ジャンルの割合が掴めていません。DMとメールを同じ期間で合算する、が正解でした。',
      },
    ],
  },
  {
    id: 'c0_t7_card_volume_bad',
    utterance:
      'その3つは、要するに社員が手順書を読まないだけですよね？ 周知を徹底すれば、問い合わせ自体が減る話では？',
    grade: 'bad',
    dialogueOverride:
      'いえ、読まないというより、どこにあるか分からないという声が多いんです。そこを決めつけられると、ちょっと話しづらいです。',
    expressionOverride: 'guarded',
    trustDeltaOverride: -12,
    coachingFeedback:
      'NGの理由：件数を聞く前に原因を決めつけたため、相手には「社員のせいにされた」ように響きました。まず件数と割合という事実を聞き、原因の議論はその後にしましょう。',
  },
];

/**
 * CASE-01（Stage 1・初心者向けチュートリアル案件）
 * 「社内FAQチャットボットを作りたい」— 優秀な情シスと学ぶFDEの基本4ステップ
 * - 担当者が協力的で自然な会話から要件を引き出せるため、Lv1初期7枚（共通5型＋特化2）だけで全5パネル解放＆Sランク到達可能
 */
export const CASE_00_TUTORIAL_SCENARIO: CaseScenario = {
  id: 'case00_tutorial',
  stageNumber: 1,
  title: '「社内FAQチャットボットを作りたい」',
  subtitle: '【チュートリアル】優秀な情シスと学ぶ、FDEの基本4ステップ',
  difficulty: 1,
  recommendedLevel: 1,
  brief: {
    caseCode: 'CASE-01',
    clientName: 'クラウドリーフ株式会社（従業員220名）',
    industry: '成長中のBtoB SaaS企業（チュートリアル案件）',
    senderName: '高橋 ミサキ',
    senderTitle: '情報システムリーダー',
    emailSubject: '【ご相談】Slack向け社内FAQチャットボットを小さく始めたいです！',
    emailBody:
      'はじめまして、クラウドリーフ情シスの高橋です！ 社員が増えて社内からの同じような問い合わせが急増しており、まずは小さくSlackで動く社内FAQチャットボット（RAG）を導入したいと考えています。問い合わせの件数など、社内で集計している数字はお打ち合わせでお答えできますので、ぜひFDEの視点で要件整理とスコープ提案をお手伝いください！',
    budgetHint: 'まずは小さく始めたい（予算枠は商談で確認）',
    deadlineHint: '来月の新入社員オンボーディングまでに間に合わせたい',
    meetingGoal:
      '協力的な担当者から基本要件4つ＋隠れた地雷1つをスッキリ発掘し、FDEの基本フロー（ヒアリング→最終決裁会議での合意形成）を体感せよ！',
    preSharedMaterials: [
      {
        id: 'c0_pre_memo_goal',
        title: '初回相談メールの添付メモ：FAQボット導入の狙い',
        docType: 'memo',
        summary:
          '高橋さんが相談メールに添えてくれた、社内FAQチャットボット導入の背景メモ。',
        bullets: [
          '社員数の増加に伴い、社内からの「同じような問い合わせ」が増えている',
          '問い合わせはSlackのDMとメールに分散しており、情シスが兼務で対応中',
          'Slack上で動く社内FAQチャットボット（RAG）を小さく始めたい',
          '回答のもとになる社内マニュアルは、Google Driveの共有フォルダに保管している',
        ],
      },
      {
        id: 'c0_pre_slide_schedule',
        title: '来月の新入社員オンボーディング日程（人事共有）',
        docType: 'slide',
        summary:
          '人事総務から情シスへ共有されている、来月の新入社員受け入れの簡易スケジュール。',
        bullets: [
          '来月の新入社員入社に合わせて、社内ツールの案内を整える予定',
          '入社直後は貸与PCやアカウントに関する質問が集中しやすい',
          '情シスとしては、それまでに「小さく」動くものを用意したい',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c0_it_lead',
      name: '高橋 ミサキ',
      title: '情報システムリーダー',
      role: 'it',
      avatarSeed: 'misaki-it-lead',
      accentColor: '#0ea5e9',
      personality:
        '整理上手で協力的な情シスリーダー。自分の困りごとを分かりやすい言葉で話してくれ、的確な質問にはすぐ具体的な事実で応じてくれる。',
    },
    {
      id: 'c0_hr_mgr',
      name: '中村 健太',
      title: '人事総務マネージャー',
      role: 'legal',
      avatarSeed: 'nakamura-hr-mgr',
      accentColor: '#f59e0b',
      personality:
        '社員の個人別の人事評価・報酬情報の保護に厳しいが、筋の通った権限設計を示せば気持ちよく納得してくれる。',
    },
    {
      id: 'c0_vp',
      name: '青山 誠司',
      title: 'コーポレート本部長',
      role: 'executive',
      avatarSeed: 'aoyama-vp',
      accentColor: '#10b981',
      personality:
        '投資対効果（ROI）と期限を守る現実解を好む決裁者。根拠あるMVP提案なら即座に承認してくれる。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS_V2],
  minDeckCapacity: 7,
  caseCards: CASE_00_CARDS,
  maxAp: 8,
  initialTrust: 70,
  maxTrust: 100,
  baseExpReward: 120,
  panels: [
    {
      id: 'c0_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '増えている「同じような問い合わせ」の中身',
      hintText: '同じような問い合わせが多いらしい。何が・どれくらい来ているのかは、まだ全部は見えていない…',
      title: '傾向：問い合わせの7割は「経費精算・PC申請・VPN手順」の定型3ジャンル（月120件）',
      summary:
        '月間約120件の問い合わせ（DMとメールの合計）のうち7割（約84件）は、すでに社内マニュアルに書いてある「経費精算・PC申請・VPN接続手順」の3ジャンルに集中している。手順書はあるのに、社員は「どこにあるか分からない」「自分の場合に当てはまるか分からない」ため聞いてくる。探して案内する役目のボットなら置き換えやすい。',
      proposalExcerpt: '傾向：月120件の7割を占める定型3ジャンル（経費・PC・VPN）への集中対策',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '月120件の問い合わせ（DMとメールの合計）のうち7割が経費精算・PC申請・VPN手順の定型3ジャンルであることを特定した。',
        hintCriteria: '問い合わせの件数や主な内容・ジャンルを質問した。',
        forbiddenSpoiler:
          '質問される前から内訳の数字を全部語らず、具体的に聞かれたら整理された数字を気持ちよく共有する。',
        sampleGoodQuestions: [
          '月に何件くらいの問い合わせがあり、特に多いジャンルはどれですか？',
        ],
      },
    },
    {
      id: 'c0_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '情シスが本当に達成したい成果（KPI）',
      hintText: '問い合わせ対応に取られている時間を減らして、別の重要業務に充てたい模様…',
      title: 'KPI：定型問い合わせ対応（情シス2名で月40時間）の半減を目標に、セキュリティ本業の時間を確保',
      summary:
        '情シス2名の合計で月40時間を定型FAQ対応に費やしている。ここを半減（月20時間創出）できれば、優先度の高い社内セキュリティ強化に充てられる。月20時間は目標であり実績ではないため、更新・監視・誤回答対応を含めた純削減時間で検証する。',
      proposalExcerpt: '検証KPI：定型対応工数（月40時間）を50%削減し本業時間を創出',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '月40時間の定型対応工数を半減し、情シスのセキュリティ本業時間を確保することがKPIだと確認した。',
        hintCriteria: '問い合わせ増加によって困っている本業への影響を質問した。',
        forbiddenSpoiler:
          '月40時間半減という定量KPIは、背景や目的を聞かれてから回答する。',
        sampleGoodQuestions: [
          '問い合わせ対応に月何時間かかっていて、何ができずに困っていますか？',
        ],
      },
    },
    {
      id: 'c0_p_data_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '社内マニュアル共有フォルダに潜む注意点',
      hintText: 'ボットに読ませる共有フォルダの中身と閲覧設定を、誰かが実際に確かめたのだろうか…',
      title: '地雷：共有フォルダに「個人別の人事評価・報酬一覧」の機密PDFが混在し、全社員が閲覧できる設定のまま',
      summary:
        '一般社員向けマニュアルと同じ共有フォルダの奥に、人事部用の「個人別の人事評価記録・報酬一覧」PDFが誤って混在していた。閲覧権限は「社員なら誰でも」のままで、ボットを入れる前から見える状態にある。まず人事の中村さんへ連絡して閲覧制限と閲覧履歴の確認を進め（恒久的な仕分けとは別）、ボットには公開OKの資料だけを入れた専用フォルダを連携する。',
      proposalExcerpt: '安全対策：人事・報酬PDFを完全除外し、公開マニュアル専用フォルダのみRAG連携（元フォルダの閲覧制限も人事と進める）',
      comboGroup: 'data',
      aiCriteria: {
        discoveryCriteria:
          '共有フォルダに個人別の人事評価・報酬一覧の機密PDFが混在し、すでに全社員が閲覧できる設定になっていると突き止め、閲覧制限の確認と公開用フォルダ分離が必須だと確認した。',
        hintCriteria: 'マニュアルが保存されている共有フォルダの場所や中身を確認した。',
        forbiddenSpoiler:
          '高橋リーダーも最初気づいていない。データ所在を確認されて初めて中身を見直し、機密PDFの混在と閲覧設定に気づく。',
        sampleGoodQuestions: [
          'マニュアルの共有フォルダには、一般社員に見せてはいけない機密ファイルは混ざっていませんか？',
        ],
      },
    },
    {
      id: 'c0_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '新入社員ラッシュまでの期限と予算枠',
      hintText: '来月の受け入れ開始に向けた明確なタイムリミットと初期予算がある…',
      title: '制約：新入社員オンボーディングまで「残り4週間・初期予算上限150万円」',
      summary:
        '来月1日の新入社員15名入社まで残り4週間。部門決裁で即断できる初期MVP予算の上限は150万円。過剰な機能開発を削ぎ落とせば十分に間に合う現実ライン。',
      proposalExcerpt: '制約遵守：残り4週間・150万円以内で新入社員受け入れ日に稼働開始',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '残り4週間（来月の新入社員入社まで）かつ初期予算上限150万円という制約を確定した。',
        hintCriteria: '導入希望時期と予算感を質問した。',
        forbiddenSpoiler:
          '残り4週間・上限150万円の具体値は、予算と期限を確認されてから提示する。',
        sampleGoodQuestions: [
          '来月の新入社員受け入れまであと何週間で、初期予算の上限はどれくらいでしょうか？',
        ],
      },
    },
    {
      id: 'c0_p_scope_fit',
      code: 'P-03',
      category: 'constraint',
      severity: 'core',
      fogTitle: '「自動アカウント発行・申請承認」は初回MVPに必要か？',
      hintText: '自動実行まで初回に入れるかは、必要な権限や検証の手間と合わせて考える必要がありそうだ…',
      title: '方針：自動実行は初回スコープ外—Slackで「根拠リンク付き回答」に絞り、申請・承認・実行は既存の担当者に残す',
      summary:
        'アカウント発行や承認の自動実行まで入れると基幹権限連携が必要になり、初回の期限・予算枠を大幅に超える恐れがある。初回MVPは「マニュアルの該当箇所リンク付きでSlack回答（参照専用）」に絞り、申請は各社員・承認は各部門の承認者・作成は情シスという既存の担当を残す。自動化は捨てずに、運用負荷と必要な権限を確認してから次の検証後に判断する。',
      proposalExcerpt: 'MVP方針：自動実行をスコープ外とし、Slack根拠リンク付き回答（参照専用）に特化。申請・承認・実行は既存の担当者に残し、自動化は運用負荷と権限を確認してから再判断',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '自動アカウント発行や申請承認は初回MVPから外し、既存の担当者に残したうえで、根拠リンク付き回答（参照専用）に絞ると合意した。自動化は条件を確認してから再判断する。',
        hintCriteria: '自動実行機能が初回から本当に必要かどうかを確認した。',
        forbiddenSpoiler:
          '高橋リーダーは将来の理想として自動実行を口にする。FDE側からスコープ切り分けの提案を受けて納得する。',
        sampleGoodQuestions: [
          '初回の4週間では自動実行は外し、まずマニュアルの根拠リンク付きで回答するだけに絞った方が安全では？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c0_s1',
      speakerId: 'c0_it_lead',
      topicLabel: '① 最近の社内問い合わせ',
      text: '最近、社員からの同じような問い合わせがすごく増えていて、情シスが本来の業務に集中できないんです。Slackで使える社内FAQチャットボットを導入したくて！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t1',
          phrase: '同じような問い合わせ',
          panelId: 'c0_p_root',
          effectiveCardIds: ['card_details', 'card_volume', 'c00_team_workflow'],
          partialCardIds: ['card_goal'],
          badCardIds: ['card_conditions'],
          questionChoices: {
            card_volume: [
              {
                id: 'c0_t1_card_volume_best',
                utterance:
                  '直近1か月で、問い合わせは月に何件ほど発生していて、特に多いものはどれくらいを占めていますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：曖昧語『同じような』を拾って、「件数」と「多いものの占める割合」を素直に数字で尋ねています。答えの形を先に決めつけないので、相手の集計の仕方（DMとメールの扱いなど）も自然に引き出せ、全体の優先度を数字で決められます。中身（どんな内容か）は「中身・具体例を聞く」で補うと、規模と中身が揃います。',
              },
              {
                id: 'c0_t1_card_volume_ok',
                utterance:
                  'まず集計しやすいSlackの問い合わせで、直近1か月の件数と、特に多いものの割合を確認できますか？',
                grade: 'ok',
                dialogueOverride:
                  'Slackなら手元の集計ですぐ出せます。ただ、メールでも同じような問い合わせが来ているので、Slackだけだと全体の割合とはズレるかもしれません。メール分は別の集計になりますが、含めますか？',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：入口として自然な聞き方ですが、問い合わせの一部（メール）が集計から抜けています。全体の優先度を決める数字は、DMとメールを同じ期間で合わせて見る必要があります。相手が「メール分を含めますか？」と投げ返してくれた点を拾いましょう。',
                recoveryChoices: [
                  {
                    id: 'c0_t1_rec_ok',
                    utterance:
                      'メール分も含めて、同じ期間で合算させてください。DMとメールで重なる分は重複を除いて数え、件数と割合を出したいです。',
                    isCorrect: true,
                    dialogue:
                      'それならありがたいです。DMとメールを合わせて、重複を除いて見ると、問い合わせは月120件ほどで、そのうち7割くらいが同じ手順を案内する質問です。ジャンル別の件数までは集計していませんが、中身はだいたい決まった顔ぶれです。',
                    expression: 'neutral',
                    trustDelta: 1,
                    revealTo: 'hinted',
                    providesFactIds: ['c0_f_root_volume'],
                    coachingFeedback:
                      '🔄 軌道修正成功！：相手の「メール分は含めますか？」という引っかかりを拾い、同じ期間で合算して重複も除く、と抜けを埋められました。月120件・7割という規模が掴めます。一発で聞けた場合ほどの信頼は得られませんが、立て直し方は満点です。このカードでは中身（何の質問か）までは確定しません。',
                  },
                  {
                    id: 'c0_t1_rec_miss',
                    utterance:
                      'Slackの割合はおそらく全体と大きく変わらないと思うので、まずその割合を全体の目安として使わせてください。',
                    isCorrect: false,
                    dialogue:
                      'Slackの割合を全体の目安にするのは、少し危ないかもしれません。メールの問い合わせは、Slackとは内容の傾向が違うこともあって…。数字としては、まだ全体を見られていないです。',
                    expression: 'neutral',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手は「メール分が抜けている」ことを気にしていました。そこに答えず、一部の数字を全体の代わりにしたため、規模が掴めていません。DMとメールを同じ期間で合算する、が正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t1_card_volume_bad',
                utterance:
                  'それって要するに、情シスの対応が追いついていないだけですよね？ 人が足りないなら、まず増員すれば解決する話では？',
                grade: 'bad',
                dialogueOverride:
                  'いえ、追いついていないというか…。対応はしているんですが、同じ質問が何度も来ること自体が負担でして。そこを決めつけられると、ちょっと話しづらいです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：数字を聞く前に原因を決めつけたため、相手には「担当者の努力不足」と責められたように響きました。まず件数と割合という事実を聞き、原因の議論はその後にしましょう。',
              },
            ],
          },
          reactions: {
            card_details: {
              playerQuestion:
                '最近あった『同じような問い合わせ』を1件、最初から順に教えていただけますか？ 多いものを挙げると、どんな内容でしょう？',
              dialogue:
                'たとえば昨日は「経費精算の申請方法」をSlackで聞かれて、マニュアルのURLを貼って返しました。多いのは経費精算・PC申請・VPN接続の3つですね。手順書はあるのに、「どこにあるか分からない」「自分の場合に当てはまるか分からない」と聞かれることが多いです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              providesFactIds: ['c0_f_root_content'],
              unlockStatementIds: ['c0_s5_detail'],
              feedbackTag: 'partial',
              coachingFeedback:
                '良い初手です！代表例と、多い3ジャンル（経費・PC・VPN）、そして「手順書はあるのに探せない・当てはまるか分からない」という中身が見えました。相手の返答から新しい発言（⑤）が出現しています。その中の「経費精算・PC申請・VPN接続手順の3つ」に「数字・工数を聞く」を当てると、規模まで確定できます。',
            },
            card_volume: {
              playerQuestion:
                '『同じような問い合わせ』とのことですが、月に何件ほど発生していて、特に多いものはどれくらいを占めていますか？',
              dialogue:
                '先月、DMとメールを合わせて数えたところ、問い合わせは月120件ほどで、そのうち7割くらいが同じ手順を案内する質問でした。ジャンル別の件数までは集計していませんが、中身はだいたい決まった顔ぶれです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              providesFactIds: ['c0_f_root_volume'],
              unlockStatementIds: ['c0_s5_volume'],
              feedbackTag: 'partial',
              coachingFeedback:
                '良い初手です！月120件・7割という「規模」が掴めました。相手の返答から新しい発言（⑤）が出現しています。その中の「月120件のうち7割ほど」に「中身・具体例を聞く」を当てると、7割の正体まで確定できます。',
            },
            c00_team_workflow: {
              playerQuestion:
                '普段、社員からSlackで質問が届いてから情シスで回答するまで、どんなやり取りを繰り返されていますか？',
              dialogue:
                '毎日Slackで「経費精算どうやるの？」「VPN繋がらない」「PC申請どこ？」の3種類にマニュアルURLを貼り返していて、そのたびに作業が止まるんです…月120件の7割がこれですね。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              providesFactIds: ['c0_f_root_content', 'c0_f_root_volume'],
              feedbackTag: 'critical',
              cutInText: '傾向を一撃で特定！',
              coachingFeedback:
                'お見事！日々の対応フローを辿ったことで、「月120件の7割が定型3ジャンル」という実態を鮮やかに特定できました！',
            },
            card_conditions: {
              playerQuestion: 'その問い合わせの件ですが、ご予算と期限はどれくらいを想定されていますか？',
              dialogue:
                'あ、予算や時期の話に飛びましたね…。すみません、今の話とは少し噛み合っていない気がして、ちょっと答えづらいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「問い合わせの中身」を話している場面で予算・期限を聞いてしまい噛み合いませんでした。まず「中身・具体例を聞く」か「数字・工数を聞く」で、何がどれくらい起きているかを掴もう！',
            },
            card_goal: {
              playerQuestion:
                '『同じような問い合わせ』を減らせたら、情シスとして最終的に何を実現したいのか、背景を教えていただけますか？',
              dialogue:
                '狙いですか…。本音を言えば、問い合わせ対応で後回しになっている本来の業務に時間を戻したいんです。ただ、何がどれだけ減ればそうなるのかは、まだ数字で整理できていなくて…。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！「本来の業務に時間を戻したい」という方向は見えましたが、相手はまだ数字で目的を語れる段階ではありませんでした。先に「同じような問い合わせ」自体の中身と規模を「中身・具体例」や「数字・工数」で押さえよう。目的の話は同じ①の発言にある「本来の業務に集中できない」で深掘りできます。',
            },
            default_miss: {
              playerQuestion: '増えている問い合わせについて、別の観点から確認してもよろしいですか？',
              dialogue:
                'うーん、少しご質問の意図が掴みづらくて…。問い合わせが大変という話の途中だったので、どこからお答えすればよいか迷ってしまいますね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「同じような問い合わせ」という中身・量が曖昧な言葉に別の視点を当ててしまいました。「中身・具体例を聞く」と「数字・工数を聞く」を組み合わせると、実態が確定します！',
            },
          },
          chainReactions: {
            card_volume: {
              requiresFactIds: ['c0_f_root_content'],
              playerQuestion:
                '先ほどの中身を踏まえて、DMとメールを合わせると月に何件ほどで、全体のどれくらいを占めていますか？',
              dialogue:
                'その3つ（経費精算・PC申請・VPN）が、DMとメールを合わせた月120件のうち約7割、84件ほどを占めています。まさに同じ手順を案内する質問の繰り返しですね。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              providesFactIds: ['c0_f_root_volume'],
              feedbackTag: 'critical',
              cutInText: '中身×数字で傾向を確定！',
              coachingFeedback:
                'ナイスチェイン、先に聞いた「中身」に「数字」を重ねて、月120件の7割が定型3ジャンルという実態（P-01）を確定しました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 4,
                label: '中身×数字チェイン！',
              },
            },
            card_details: {
              requiresFactIds: ['c0_f_root_volume'],
              playerQuestion:
                '月120件の7割が同じ手順の質問とのことですが、具体的にどんな内容が多いのか、最近の1件を教えていただけますか？',
              dialogue:
                '多いのは、経費精算の申請方法、PC申請の手順、VPNがつながらない、の3つです。昨日も経費精算のURLを貼って返したばかりで…月120件の7割、約84件がこの3ジャンルですね。手順書はあるのに、「どこにあるか分からない」と聞かれることが多いです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              providesFactIds: ['c0_f_root_content'],
              feedbackTag: 'critical',
              cutInText: '数字×中身で傾向を確定！',
              coachingFeedback:
                'ナイスチェイン、先に聞いた「数字」に「中身」を重ねて、7割の正体（経費・PC・VPNの定型3ジャンル）を確定しました（順番を逆にしても同じ結果になります）。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 4,
                label: '数字×中身チェイン！',
              },
            },
          },
        },
        {
          id: 'c0_t2',
          phrase: '本来の業務に集中できない',
          panelId: 'c0_p_metric',
          effectiveCardIds: ['card_goal', 'card_volume'],
          partialCardIds: ['card_details', 'c00_team_workflow'],
          badCardIds: ['c00_folder_check'],
          reactions: {
            c00_team_workflow: {
              playerQuestion:
                '本来の業務に集中できないとのことですが、普段、社員からの質問が届いてから返すまで、どんな流れで対応されていますか？',
              dialogue:
                'Slackやメールで質問が来たら、マニュアルの置き場所を探して、該当ページのURLを貼って返しています。そのたびに手元の作業が止まってしまうんです。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な深掘りです！対応の流れは見えました。本業への影響を測れる形にするには、「数字・工数を聞く」で時間の大きさを、「目的・成功条件を聞く」で目指す姿を確かめよう！',
            },
            card_volume: {
              playerQuestion:
                '本来の業務が回らないとのことですが、問い合わせ対応に月どれくらいの時間が取られているんでしょうか？',
              dialogue:
                '定型の問い合わせ対応だけで、情シス2名の合計で月40時間ほどかかっています。ただ、それを減らして何をしたいか、どこまで減ればいいのか、はまだ整理できていなくて…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              providesFactIds: ['c0_f_metric_hours'],
              unlockStatementIds: ['c0_s6_volume'],
              feedbackTag: 'partial',
              coachingFeedback:
                '良い数値化です！「月40時間」という現状の大きさは掴めました。相手の返答から新しい発言（⑥）が出現しています。その中の「情シス2名で月40時間」に「目的・成功条件を聞く」を当てると、測れるKPIになります。',
            },
            card_goal: {
              playerQuestion:
                '今このタイミングで解決したい背景として、本来注力したい業務と、何がどうなれば成功と言えるかを教えていただけますか？',
              dialogue:
                '後回しになっている社内セキュリティ強化に時間を回したいんです。定型対応が今の半分くらいになれば、成功と言えると思います。ただ、今どれだけ時間を取られているかは、記録を見ないと正確に言えないんですよね…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              providesFactIds: ['c0_f_metric_goal'],
              unlockStatementIds: ['c0_s6_goal'],
              feedbackTag: 'partial',
              coachingFeedback:
                '良い確認です！守りたい成果（セキュリティ本業の時間）と成功の基準（半減）は聞けました。相手の返答から新しい発言（⑥）が出現しています。その中の「後回しになっているセキュリティ強化」に「数字・工数を聞く」を当てるとKPIが確定します。「数字」は現状の大きさ、「目的」は守りたい成果、と役割が違います。',
            },
            card_details: {
              playerQuestion:
                '本来の業務というのは、具体的にどんな作業のことですか？ 最近、後回しになった例を教えてください。',
              dialogue:
                '先週は、定型の問い合わせ対応で半日つぶれてしまって、社内セキュリティ強化の作業が後回しになりました。そういうことが続いています。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！困りごとの具体例（セキュリティ強化が後回し）は分かりました。ただ、時間の大きさも成功の基準もまだ数字になっていません。「数字・工数を聞く」と「目的・成功条件を聞く」で測れる形にしよう！',
            },
            c00_folder_check: {
              playerQuestion:
                '本来の業務に集中できないとのことですが、共有フォルダの中身を見せていただけますか？',
              dialogue:
                '共有フォルダですか？ 中身はもちろん見ていただきたいんですが、それより先に、うちが何に時間を取られて困っているかをお伝えしたくて。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：目的・困りごとの発言に「フォルダ・権限確認」を当ててしまいました。「本来の業務に集中できない」には、現状の大きさ（数字・工数）と守りたい成果（目的・成功条件）を確認するのが正攻法です！',
            },
            default_miss: {
              playerQuestion: '本来の業務について確認させてください。',
              dialogue:
                'ちょっと質問の意図が掴みづらかったかも…。要するに、問い合わせ対応に取られている工数を減らして本業に戻りたい、という背景なんです。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：背景・目標を掘る場面で別の視点を当ててしまいました。「数字・工数を聞く」（現状の大きさ）と「目的・成功条件を聞く」（守りたい成果）を組み合わせると定量KPI（P-02）が解放されます！',
            },
          },
          chainReactions: {
            card_goal: {
              requiresFactIds: ['c0_f_metric_hours'],
              playerQuestion:
                '月40時間という現状を踏まえて、何がどうなれば成功と言えるのか、目指す姿を教えていただけますか？',
              dialogue:
                '情シス2名の合計で月40時間かかっている定型対応を半分に減らして、月20時間を社内セキュリティ強化に回せれば、大成功です。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              providesFactIds: ['c0_f_metric_goal'],
              feedbackTag: 'critical',
              cutInText: '真のKPIを確定！',
              coachingFeedback:
                '完璧です、「数字」で現状（月40時間）を掴んだ上で「目的・成功条件」を聞き、半減してセキュリティ本業の時間を確保するという測れるKPI（P-02）を確定しました。',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 4,
                label: '数字×目的チェイン！',
              },
            },
            card_volume: {
              requiresFactIds: ['c0_f_metric_goal'],
              playerQuestion:
                'セキュリティ強化に回したいとのことですが、今は定型の問い合わせ対応にどれくらいの時間が取られていますか？',
              dialogue:
                '定型対応だけで、情シス2名の合計で月40時間です。これを半減して月20時間浮かせられれば、後回しのセキュリティ強化に回せます。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              providesFactIds: ['c0_f_metric_hours'],
              feedbackTag: 'critical',
              cutInText: '目標数値をロック！',
              coachingFeedback:
                '良いチェイン、「目的・成功条件」で守りたい成果を掴んだ上で「数字・工数」を聞き、月40時間→半減（月20時間創出）という測れるKPI（P-02）を確定しました。',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 4,
                label: '目的×数字チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c0_s2',
      speakerId: 'c0_it_lead',
      topicLabel: '② 社内マニュアルと導入時期',
      text: '回答のもとになる社内マニュアルは共有フォルダにまとめてあります。あと、来月の新入社員ラッシュまでに小さくスタートしたいんですよね。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t3',
          phrase: '共有フォルダにまとめてあります',
          panelId: 'c0_p_data_mine',
          effectiveCardIds: ['c00_folder_check'],
          partialCardIds: ['card_details', 'card_volume'],
          badCardIds: ['card_conditions'],
          questionChoices: {
            c00_folder_check: [
              {
                id: 'c0_t3_c00_folder_check_best',
                utterance:
                  'フォルダを一緒に開いて、閲覧設定と、各資料を公開してよい範囲を確認できますか？ 判断が必要な資料は人事にも確認したいです。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：現物を一緒に開き、「誰が見られる設定か」と「そもそも公開してよい資料か」を分けて確認しています。閲覧できることと公開してよいことは別物です。判断が必要な資料は人事に確認すると申し出ているため、機密PDFの混在も、すでに全社員が閲覧できる状態であることも、その場で押さえられました。',
              },
              {
                id: 'c0_t3_c00_folder_check_ok',
                utterance:
                  'フォルダを一緒に開いて、閲覧設定を確認できますか？ 社員が現在見られる資料を、そのままボットの回答対象にしたいです。',
                grade: 'ok',
                dialogueOverride:
                  '開いてみると、設定は「社員なら誰でも閲覧可」になっています。ただ、今の共有設定が正しいのか、公開していい資料ばかりなのかは、私も自信がなくて…。中身までは見ていないんです。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：閲覧設定は確認できましたが、「現在見られる＝ボットに答えさせてよい」と前提してしまいました。相手が「今の設定が正しいか自信がない」と言ったように、設定の確認と、各資料を公開してよいかの確認は別です。',
                // 言い直し成功は unlocked に届くため、エンジン（resolveChoiceRecovery）が
                // reactions.c00_folder_check の unlockStatementIds（c0_s4）を引き継ぐ。④は一発◎と同様に出現する。
                recoveryChoices: [
                  {
                    id: 'c0_t3_rec_ok',
                    utterance:
                      '設定の確認と、公開してよいかの確認は分けさせてください。人事に確認が取れた資料だけをボットの対象にして、判断がつかないものは一緒に仕分けましょう。',
                    isCorrect: true,
                    dialogue:
                      'そうですね、設定が正しいかどうかと、公開していいかどうかは別の話でした。一緒に見てみますね……あっ！！ 奥の階層に「個人別の人事評価記録」と「個人別の報酬一覧」のPDFが混ざっていて、閲覧設定も社員全員のままです！ ボットに繋ぐ前に、まず中村さんに連絡して閲覧制限と閲覧履歴の確認を進めます。ボットには、人事が公開OKと確認したマニュアルだけを入れた専用フォルダを連携するのを必須要件にします！',
                    expression: 'sweating',
                    trustDelta: 2,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「設定が正しいか自信がない」という相手の言葉を拾い、設定の確認と公開可否の確認を分けて、人事の確認が取れた資料だけを使う形に切り替えられました。機密PDFの混在（LM-01）を発見できています。一発で聞けた場合ほどの信頼は得られませんが、リカバリーとして満点です。',
                  },
                  {
                    id: 'c0_t3_rec_miss',
                    utterance:
                      '設定画面の内容を保存しておいて、現在の権限のまま運用に合わせる形にしましょう。変更が必要になったら、その時に考えます。',
                    isCorrect: false,
                    dialogue:
                      '今の権限に合わせて保存する、ということですか……。でも、その設定が正しいかどうか自体が不安なので、それだと不安は残ったままです。中身がどうなっているかも、やっぱりよく分かりません。',
                    expression: 'neutral',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手が気にしていたのは「今の設定が正しいか」でした。現在の権限をそのまま前提にすると、誤った設定を引き継いでしまいます。設定と公開可否を分け、人事に確認が取れた資料だけを使う、が正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t3_c00_folder_check_bad',
                utterance:
                  '共有フォルダ運用だと権限管理がずさんになりがちですが、御社も同じ状態になっていませんか？',
                grade: 'bad',
                dialogueOverride:
                  'ずさん、ですか…。一応ルールを決めて運用してきたつもりなんですが。そう言われると、こちらも少し身構えてしまいますね。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：一般論で運用を否定する聞き方は、相手には「管理が甘いと責められた」と聞こえます。「置き場所を教えてください、一緒に中身を見てもいいですか」と協力の形で頼みましょう。',
              },
            ],
          },
          reactions: {
            c00_folder_check: {
              playerQuestion:
                'そのマニュアルがまとまっている共有フォルダですが、社内ドライブのどこにあって、他にどんなファイルが入っていますか？',
              dialogue:
                'Google Driveの『全社共有_規程マニュアル』フォルダで、閲覧権限は社員なら誰でも見られる設定です。一緒に開いてみますね……あっ！！ 奥の階層に「個人別の人事評価記録」と「個人別の報酬一覧」のPDFが混ざっていて、今の設定だと社員全員が開けてしまいます！ ボットに繋ぐ前に、まず中村さんに連絡して閲覧制限と閲覧履歴の確認を進めます。ボットには、人事が公開OKと確認したマニュアルだけの専用フォルダを連携するのを必須要件にします！',
              expression: 'sweating',
              trustDelta: 10,
              revealTo: 'unlocked',
              unlockStatementIds: ['c0_s4'],
              feedbackTag: 'landmine_hit',
              cutInText: '極秘PDF混在を発見！',
              coachingFeedback:
                'ナイスデータ確認！一緒にフォルダを開いたことで、機密PDFの混在と、すでに全社員が閲覧できる設定になっている点という最大の地雷（LM-01）を発見し、閲覧制限の確認と公開用フォルダ分離を必須要件として一手で確定できました。追加証言（④）も出現しています。新しい証言には、さっきとは別の壁が潜んでいるかもしれません。',
            },
            card_conditions: {
              playerQuestion: 'その共有フォルダを整備する予算と期限はどれくらいですか？',
              dialogue:
                'うーん、フォルダ整備だけの予算や期限と聞かれるとピンとこなくて…。今は社内マニュアルの置き場の話をしていたところなんです。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「共有フォルダ」の発言には予算ではなく「共有フォルダ・権限確認」を当てるのがFDEの基本！予算・期限は「来月の新入社員ラッシュまで」に当てよう。',
            },
            card_details: {
              playerQuestion:
                '『共有フォルダにまとめてある』とのことですが、どんな構成で、どんな種類のマニュアルが入っていますか？',
              dialogue:
                'Google Driveの『全社共有_規程マニュアル』フォルダで、部署ごとにフォルダを分けて、経費精算やPC・VPNの手順書などを入れています。ただ、奥の階層までは最近ちゃんと見ていないので、閲覧権限の設定も含めて、安全かどうかまでは言い切れません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然で良い確認です！置き場所と構成は見えました。ただ、混ざってはいけないファイルがないか・誰が見られる設定かは未確認です。「共有フォルダ・権限確認」で実物を一緒に開いて裏取りしよう！',
            },
            card_volume: {
              playerQuestion:
                '『共有フォルダにまとめてある』とのことですが、ファイルは何件くらい入っていますか？',
              dialogue:
                'PDFとWordが中心で、ざっと100ファイルくらいですね。更新日もバラバラで…。ただ、全部を見直したわけではないので、中に何が入っているかを正確には把握できていないかもしれません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然で良い確認です！ファイル数の目安（約100件）は掴めました。ただ、見せてはいけないファイルが混ざっていないかは未確認です。「共有フォルダ・権限確認」で実物を点検して確定させよう！',
            },
            default_miss: {
              playerQuestion: '共有フォルダのマニュアルについて確認させてください。',
              dialogue:
                'マニュアル類は一応全部あのフォルダに入れてあるんですが、場所や中身のファイル構成まではまだ詳しくお話ししていませんでしたね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「共有フォルダ」などデータの話題には、案件特化の「共有フォルダ・権限確認」を当てて保管場所と混在ファイルを点検するのが鉄則です！',
            },
          },
        },
        {
          id: 'c0_t4',
          phrase: '来月の新入社員ラッシュまで',
          panelId: 'c0_p_budget',
          effectiveCardIds: ['card_conditions'],
          partialCardIds: ['card_goal', 'card_volume', 'card_details'],
          badCardIds: ['c00_folder_check'],
          reactions: {
            card_conditions: {
              playerQuestion:
                '来月の新入社員受け入れまで正確に何週間ありますか？ また、初期フェーズの予算上限と、誰がいつ承認するのかも教えてください。',
              dialogue:
                '新入社員15名の入社までちょうど残り4週間です。予算は部門決裁で即断できる上限150万円まで確保してあります。承認は青山本部長の部門決裁で完結します。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '期限＆予算をロック！',
              coachingFeedback:
                'バッチリ！「残り4週間・上限150万円・本部長決裁」という明確な実行条件を押さえたことで、無理のないMVPスコープが描けるようになりました！',
            },
            card_goal: {
              playerQuestion:
                '来月の新入社員ラッシュまでに間に合わせたい理由を教えていただけますか？',
              dialogue:
                '来月に15名まとめて入社するので、そのタイミングで一気に質問が爆発するんです。そこに合わせて動くものを出したいんですよね。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '急ぐ背景は掴めました！具体的な残り週数と予算上限を確定するため、次は「予算・期限・承認を聞く」を当てよう。',
            },
            c00_folder_check: {
              playerQuestion: '新入社員ラッシュに向けて共有フォルダの中身を確認させてください。',
              dialogue:
                'あ、フォルダの件は後ほど確認するとして、今は来月の入社日に間に合うかどうかが気になっています。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：スケジュール発言にフォルダ確認を当ててしまいました。期日やマイルストーンの話題には「予算・期限・承認を聞く」を当てると1手で確定します！',
            },
            card_volume: {
              playerQuestion:
                '『来月の新入社員ラッシュ』とのことですが、来月のいつ頃に、何名くらい入社される予定ですか？',
              dialogue:
                '来月の頭、1日に新入社員が15名ほど入る予定です。入社直後は貸与PCやアカウントの質問が一気に来そうなので、それまでに動かしたいんです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！入社時期と人数の目安は掴めました。具体的な残り週数と予算上限を確定させるには、「予算・期限・承認を聞く」を当てよう！',
            },
            card_details: {
              playerQuestion:
                '『来月の新入社員ラッシュ』では、入社直後にどんな問い合わせが来そうか、去年の例などを教えていただけますか？',
              dialogue:
                '去年は、入社初週にPCの貸与手順とアカウント発行、VPNの設定の質問が集中しました。今年も同じように来ると思います。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！入社直後に質問が集中する場面は見えました。ただ、何週間あって予算・承認はどうなのかは未確認です。「予算・期限・承認を聞く」で実行条件を確定しよう！',
            },
            default_miss: {
              playerQuestion: '新入社員ラッシュの時期について確認させてください。',
              dialogue:
                'すみません、そこは少し話題がズレたかもしれません。来月の入社日に向けた段取りの話だったので、もう少し具体的に伺えますか？',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：期日・スケジュールの話題に別の視点を当ててしまいました。ストレートに「予算・期限・承認を聞く」を当てると残り週数と予算上限を1手で確定できます！',
            },
          },
          chainReactions: {
            card_align: {
              playerQuestion:
                '整理させてください。来月の新入社員の入社に合わせたいのは把握しましたが、具体的な残り週数と予算上限はまだ確認できていませんよね？',
              dialogue:
                'はい、来月15名の入社に間に合わせたいのはその通りです。詳しい残り期間や予算感については、まだお話ししていませんでしたね。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '時期の整理はOKですが、未確認の「予算上限・残り週数」は整理だけでは確定しません！次は「予算・期限・承認を聞く」で具体的な数値制約を確定させよう！',
            },
            card_conditions: {
              playerQuestion:
                '新入社員の受け入れが急務とのことですので、正確な残り週数と初期フェーズの予算上限を確定させてください！',
              dialogue:
                'ちょうど残り4週間、初期MVPの部門決裁予算は上限150万円まで確保してあります！ 承認も青山本部長の部門決裁で完結します。これでスコープの枠組みがはっきりしましたね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '制約確定チェイン！',
              coachingFeedback:
                'ナイス2段階確認！背景の緊急度を押さえた上で「予算・期限・承認を聞く」へ繋ぎ、残り4週間・上限150万円を確実にロックしました！',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 4,
                label: '期限＆予算確定チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c0_s3',
      speakerId: 'c0_it_lead',
      topicLabel: '③ 将来やりたい自動化イメージ',
      text: '将来的にはチャットボットから自動でアカウント発行や申請承認までできたら便利そうですよね。まずは小さく始めたいとは思っていますが！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t5',
          phrase: '自動でアカウント発行や申請承認',
          panelId: 'c0_p_scope_fit',
          effectiveCardIds: ['c00_scope_check'],
          partialCardIds: ['card_volume', 'card_goal', 'card_details', 'card_conditions'],
          badCardIds: ['c00_folder_check'],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c0_p_root', 'c0_p_budget'],
          },
          unsafeReactions: {
            c00_scope_check: {
              playerQuestion:
                '自動アカウント発行や申請承認って本当に初回からやる必要ありますか？ 削るべきでは？',
              dialogue:
                'うーん、まだ判断材料が足りない気がします。もう少し状況をお話ししてから範囲を決めませんか？',
              expression: 'sweating',
              trustDelta: -12,
              feedbackTag: 'miss',
              cutInText: '根拠を先に掴もう！',
              coachingFeedback:
                'ハイリスク技の大切な学び！「初回の自動化範囲を線引き」は、削る根拠が要ります。まず①の「同じような問い合わせ（P-01）」と②の「来月の新入社員ラッシュ（C-01）」に触れて状況と時期の輪郭を掴んでから切ると、安全に大成功します！',
            },
          },
          questionChoices: {
            c00_scope_check: [
              {
                id: 'c0_t5_c00_scope_check_best',
                utterance:
                  'まずは「回答だけ」に絞り、発行・承認は今の担当者に残しましょう。自動化は、運用負荷と必要な権限を確認して次の検証後に一緒に判断しませんか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：初回の範囲（回答に絞る）、対象外（発行・承認の自動実行）、当面の運用（既存の担当者に残す）、再検討の条件（運用負荷と権限を確認して次の検証後に判断）をセットで示しています。将来像を否定せず、「やる」とも約束せず、判断の機会を置いているので、相手は納得して合意できます。',
              },
              {
                id: 'c0_t5_c00_scope_check_ok',
                utterance:
                  '来月の公開を最優先にするため、発行・承認は次フェーズで自動化する前提にして、今回はまず回答ボットから着手する形にしませんか？',
                grade: 'ok',
                dialogueOverride:
                  '回答に絞って、発行や承認を既存の担当者に残すのは賛成です。ただ、次のフェーズで必ず自動化する、という約束になるんでしょうか？ 運用の負担や必要な権限がまだ見えていないので、そこまでは決められないです。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -3,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：範囲の絞り方は合っていますが、未検証の自動化を「次フェーズで実施する予定」と約束してしまいました。相手が「必ず自動化する約束か」と引っかかったとおり、実施の約束ではなく、運用負荷と権限を確認したうえで判断する機会を置くのが適切です。',
                recoveryChoices: [
                  {
                    id: 'c0_t5_rec_ok',
                    utterance:
                      '実施の約束ではなく、判断の機会として置かせてください。初回が動いたあとに、運用の負担と必要な権限を確認して、やるかどうかを一緒に決める形にします。',
                    isCorrect: true,
                    dialogue:
                      'なるほど、約束ではなく、確認したうえで一緒に決める機会なんですね。それなら納得です。初回は根拠リンク付き回答（参照専用）に絞って、発行や承認は既存の担当者のまま。自動化は、負担と権限を確認してから次の検証後に判断する、という整理でいきましょう。',
                    expression: 'neutral',
                    trustDelta: 1,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「次フェーズで必ず自動化する約束か」という相手の引っかかりを拾い、実施の約束ではなく、条件を確認したうえで判断する機会へ言い直せました。スコープは確定します。一発で提案できた場合ほどの信頼は得られませんが、立て直しは見事です。',
                  },
                  {
                    id: 'c0_t5_rec_miss',
                    utterance:
                      '初回の公開が無事に動いたら、そのまま自動化に着手する予定で進めましょう。スケジュールは先に押さえておきます。',
                    isCorrect: false,
                    dialogue:
                      '動いたら着手する予定で、スケジュールも押さえる、ですか……。それだと、負担や権限の確認をする前に、やることが決まってしまいます。まだ決められないです。',
                    expression: 'guarded',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手は「確認する前に、やると決めてしまうこと」を心配していました。着手を前提にしたため、さらに約束が重くなっています。運用負荷と権限を確認して判断する機会を置く、が正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t5_c00_scope_check_bad',
                utterance:
                  '自動アカウント発行はセキュリティ的に危ないので、承認の自動化も含めて、将来もやらない前提で全部やめましょう。',
                grade: 'bad',
                dialogueOverride:
                  '全部やめる、ですか？ いきなり言われても…。こちらも将来的にやりたい理由があって話しているので、根拠もなく頭ごなしに否定されるのは困ります。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：根拠を示さないまま、相手の将来構想を一方的に否定し、結論を先に突きつけています。相手には「話を聞いてもらえていない」と映ります。「初回は絞り、将来は条件が揃えば再検討」と将来像を残した提案にしましょう。',
              },
            ],
          },
          reactions: {
            c00_scope_check: {
              playerQuestion:
                '初回は回答に絞って、発行・承認は既存の担当者に残しませんか。自動化は、運用負荷と必要な権限を確認して、次の検証後に判断する形が安全＆確実では？',
              dialogue:
                'なるほど、その通りですね！ 初回は「根拠リンク付き回答（参照専用）」に絞れば、基幹の権限連携を入れずに済みます。申請は各社員、承認は各部門の承認者、アカウント作成は情シス、というこれまでの担当はそのまま残して、自動化は、運用の負担と必要な権限を確認してから次の検証後に判断する、という整理が一番現実的ですね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'スコープ見極め大成功！',
              coachingFeedback:
                '素晴らしい！問い合わせ実態（P-01）と入社までの時間の制約（C-01）を根拠に、残す価値・初回の対象外（Non-Goals）・既存担当による代替運用・再検討の条件をセットで合意し、MVPの安全スコープを確定しました！',
            },
            card_volume: {
              playerQuestion:
                '自動アカウント発行や申請承認は、今どれくらいの頻度・件数で発生していて、来月の初回リリースから自動化したい割合はどれくらいですか？',
              dialogue:
                '件数でいうと月に数件程度なので、今は手作業でも回っています。あくまで将来の理想ですね。正直、初回はSlackで該当マニュアルのリンク付きで答えてくれるだけでも、かなり助かります。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い切り分け！自動実行は初回必須ではないと分かりました。ここで業務根拠（P-01）と期限（C-01）を握ったうえで「初回の自動化範囲を線引き」を切ると高報酬チェインで確定できます！',
            },
            card_conditions: {
              playerQuestion:
                '自動でアカウント発行や申請承認まで入れる場合、承認はどなたが行い、導入の期限と予算の中で実装できそうでしょうか？',
              dialogue:
                '承認は各部門の承認者で、作成は情シスです。基幹の権限と連携することになるので、来月の受け入れまでに、というのは正直厳しいと思います。あくまで将来の理想ですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！期限の中では自動実行は厳しいと分かりました。次は、初回に何を残し、何を外して、いつ再判断するかを「初回の自動化範囲を線引き」でセットにして決めよう！',
            },
            card_details: {
              playerQuestion:
                '直近のアカウント発行で、誰が何を確認して実行しましたか？',
              dialogue:
                '直近だと、新しく入る人のアカウントは、本人の申請を上長が承認して、最後に情シスが作成しました。申請・承認・実行で担当が分かれていますね。それを全部ボットにやらせたい、というのが将来の理想なんです。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然で良い確認です！申請・承認・実行の役割分担が見えました。この担当を初回は残すのか、自動化に回すのかを、問い合わせ実態と期限を根拠に「初回の自動化範囲を線引き」で決めよう！',
            },
            c00_folder_check: {
              playerQuestion: '自動アカウント発行の件ですが、共有フォルダの中身を確認させてください。',
              dialogue:
                'あ、自動アカウント発行はマニュアルフォルダじゃなく基幹権限の話ですね。スコープをどう絞るかの方を相談したいです。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：機能スコープの話題にフォルダ確認を当ててしまいました。「初回の自動化範囲を線引き」か「数字・工数を聞く」で初回必須かどうかを切り分けよう！',
            },
            card_goal: {
              playerQuestion:
                '『自動でアカウント発行や申請承認』まで入れたい、一番の狙いは何でしょうか？',
              dialogue:
                '申請のたびに情シスが手を動かしているので、そこまで自動でできたら楽だなと思ったんです。ただ、まずは小さく始めたいので、必須というより将来の理想というイメージですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！自動化は将来の理想という温度感が見えてきました。次は問い合わせ実態と入社までの期限を根拠に「初回の自動化範囲を線引き」で、初回に何を残すかを決めよう！',
            },
            default_miss: {
              playerQuestion: '自動アカウント発行や申請承認について確認させてください。',
              dialogue:
                'あくまで将来像なので、今回の初回リリースでどこまでやるか・やらないかをはっきり線引きしておきたいんですよね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：機能の盛りすぎを抑える場面です。問い合わせ根拠（P-01）を握った上で「初回の自動化範囲を線引き」を切るか、「数字・工数を聞く」「目的・成功条件を聞く」で温度感を確かめよう！',
            },
          },
          chainReactions: {
            card_align: {
              playerQuestion:
                '整理させてください。将来像は残しつつ、初回は自動実行を外して『Slackで根拠リンク付き回答（参照専用）』に絞る方向、という理解で合っていますか？',
              dialogue:
                'ええ、方向性としてはその理解で合っています。ただ、外した間に発行や承認を誰がどう回すのか、いつ判断するのかは、まだ決まっていませんね。',
              expression: 'neutral',
              trustDelta: 3,
              feedbackTag: 'partial',
              coachingFeedback:
                '方向性の確認はできましたが、合意を握るには「残す価値・初回の対象外・当面の運用・再検討の条件」が揃っている必要があります。整理だけでは確定しません。問い合わせ実態と入社までの期限を根拠に「初回の自動化範囲を線引き」で、4点をセットで提案しよう！',
            },
            c00_scope_check: {
              playerQuestion:
                '初回は根拠リンク付きの回答に絞り、自動実行は対象外にしませんか。発行・承認は既存の担当者に残し、自動化は運用負荷と必要な権限を確認して、次の検証後に判断しましょう。',
              dialogue:
                'スッキリ割り切れました！ 参照専用の根拠リンク付き回答に絞れば、開発もセキュリティ審査もぐっと軽くなりそうですね。発行や承認は、これまで通り既存の担当者で回して、自動化は負担と権限を確認してから判断しましょう。',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'MVP線引きチェイン！',
              coachingFeedback:
                '鮮やかなハイリスク・チェイン大成功！根拠を持って過剰機能を削ぎ落とし、AP返却＋大幅な信頼UPを勝ち取りました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: 'MVP安全設計チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言①（c0_t3 から出現）
    {
      id: 'c0_s4',
      speakerId: 'c0_it_lead',
      topicLabel: '④ フォルダ分離の進め方（追加証言）',
      text: '機密PDFが見つかったのは大助かりなんですが……実はそのフォルダは人事部の中村さん管轄で、情シスだけでは勝手に動かせないんです。今の閲覧制限は中村さんに連絡しますが、公開してよい資料の仕分けと権限分離の承認で2週間くらいかかりそうで、来月の新入社員ラッシュまでに全部は厳しいかも…',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c0_t6',
          phrase: '来月の新入社員ラッシュまでに全部は厳しいかも',
          panelId: 'c0_p_scope_fit',
          effectiveCardIds: ['c00_scope_check'],
          partialCardIds: ['card_conditions', 'card_volume', 'card_details', 'c00_folder_check', 'card_goal'],
          badCardIds: ['card_align'],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c0_p_root', 'c0_p_budget'],
          },
          unsafeReactions: {
            c00_scope_check: {
              playerQuestion:
                '承認に2週間かかるなら、初回の範囲はもっと削るべきではないですか？',
              dialogue:
                'うーん、まだ判断材料が足りない気がします。もう少し状況をお話ししてから範囲を決めませんか？',
              expression: 'sweating',
              trustDelta: -12,
              feedbackTag: 'miss',
              cutInText: '根拠を先に掴もう！',
              coachingFeedback:
                'ハイリスク技の大切な学び！「初回の自動化範囲を線引き」は、①の「同じような問い合わせ（P-01）」と②の「来月の新入社員ラッシュ（C-01）」に触れて状況と時期の輪郭を掴んでから切ると安全に決まります。まず①と②を押さえましょう。',
            },
          },
          questionChoices: {
            c00_scope_check: [
              {
                id: 'c0_t6_c00_scope_check_best',
                utterance:
                  '初回は回答だけに絞り、発行・承認は今の担当者のまま、審査待ちの2週間は仮データで先行実装しませんか。承認が遅れたら入社日は今の窓口で受け入れましょう。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：承認待ちの2週間を「止まる時間」にせず、仮データで進められる実装と、承認後にしかできない接続・権限テストを分けています。さらに承認が遅れた場合の着地（入社日は今の問い合わせ窓口で受け入れ）まで先に決めているので、期限を守る約束ではなく、実現できる工程の合意になります。',
              },
              {
                id: 'c0_t6_c00_scope_check_ok',
                utterance:
                  '回答ボットに絞ったうえで、承認が2週間で下りる前提で仮データ実装から接続テストまで並行し、入社日の公開をお約束する工程を組みませんか？',
                grade: 'ok',
                dialogueOverride:
                  '仮データで進めるのは助かります。ただ、承認日はまだ確約できません。2週間で必ず下りるとは言えないので、入社日の公開を約束されると、遅れたときに困ります。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：工程の切り方は良いのですが、承認期間の「見込み」を入社日公開の「確約」に変えてしまいました。承認は相手側の都合で動くため、遅れた場合の着地（代替運用）を決めずに約束すると、破れたときの信頼ダメージが大きくなります。',
                recoveryChoices: [
                  {
                    id: 'c0_t6_rec_ok',
                    utterance:
                      '初回は回答だけで、発行・承認は今の担当者に残したまま、承認の期限を置かせてください。期限までに下りなければ、入社日は今の問い合わせ窓口で受け入れて、承認後に切り替える形にします。',
                    isCorrect: true,
                    dialogue:
                      'なるほど、確約ではなく、期限を置いて、間に合わなければ今の問い合わせ窓口で受け入れる形なんですね。それなら安心して進められます。初回は回答だけで、発行や承認は今の担当のまま。審査中は仮データで実装して、承認後に接続と権限テスト。遅れたら入社日は今の窓口、で整理しましょう。',
                    expression: 'neutral',
                    trustDelta: 1,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「承認日は確約できない」という相手の引っかかりを拾い、承認期限と、遅れた場合の代替運用（今の問い合わせ窓口での受け入れ）をセットで示せました。工程の合意は確定します。一発で提案できた場合ほどの信頼は得られませんが、立て直しは見事です。',
                  },
                  {
                    id: 'c0_t6_rec_miss',
                    utterance:
                      '毎日進捗を確認して、承認が早く下りるよう働きかけます。そのうえで、入社日の公開予定は維持させてください。',
                    isCorrect: false,
                    dialogue:
                      '毎日確認していただけるのはありがたいですが、承認するのは人事部なので、確認の頻度で期間が変わるわけではないです。遅れたときにどうするかが決まっていないので、公開予定の維持はまだ約束できません。',
                    expression: 'guarded',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手が求めていたのは「承認が遅れたときの着地」でした。進捗確認を増やしても、承認の期間は変わりません。承認の期限と、間に合わなかった場合の代替運用を示すのが正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t6_c00_scope_check_bad',
                utterance:
                  '初回は回答だけに絞りましょう。そのうえで、2週間もかかる承認は、人事部に頼らず情シスだけで先に進めてしまいましょう。それなら間に合います。',
                grade: 'bad',
                dialogueOverride:
                  'えっ、人事部の承認を飛ばすということですか？ それは困ります。中村さんにも説明できませんし、そんな進め方には賛成できません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：期限を守るために、必要な承認プロセスを飛ばす提案になっています。根拠も示さず進め方を一方的に決めるのではなく、機密に関わる権限は、範囲を絞って正規の手順で進めるのが鉄則です。',
              },
            ],
          },
          reactions: {
            c00_scope_check: {
              playerQuestion:
                '初回は回答だけに絞り、発行や承認は今の担当のままにしたうえで、承認待ちの間は仮データで実装を進めて、承認後に接続と権限テストをしませんか。承認が遅れたら、入社日は今の問い合わせ窓口で受け入れる形でいかがでしょうか？',
              dialogue:
                'なるほど、その工程なら現実的ですね！ 初回は回答だけに絞って、発行や承認は今の担当のままなら、承認待ちの2週間は仮データで並行して実装を進めて、承認が下りてから接続と権限テスト。もし遅れたら、入社日は今の問い合わせ窓口で受け入れる。承認の期間が読めない不安が、だいぶ軽くなりました。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '承認待ちの2週間を工程で突破！',
              coachingFeedback:
                '見事な切り返し！フォルダの話が終わった後に現れた「承認待ちの2週間」という別の壁に、新しい制約として向き合い、仮データで進める工程と、遅れた場合の代替運用で着地を決められました。',
            },
            card_conditions: {
              playerQuestion:
                '承認に2週間かかると、来月の入社までの残り期間や予算にどれくらい響きそうですか？',
              dialogue:
                '入社までの残り期間から、承認待ちと分離で2週間が消えるので、接続やテストに使える時間はその分だけ削られますね。承認がいつ下りるかは、人事部の都合なので読めません。何を先に進められるかを決めないといけませんね。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！承認待ちで時間が圧迫される状況と、承認日が読めない不安が見えてきました。さらに確定させるには、承認待ちの間に進められる作業と、遅れた場合の着地を「初回の自動化範囲を線引き」で決めよう！ただし線引きは、①の問い合わせ実態と②の期限・予算を押さえてから切らないと逆効果です。',
            },
            card_volume: {
              playerQuestion:
                '2週間かかるとのことですが、その作業は何件のファイルが対象で、何がいちばん時間を取りそうですか？',
              dialogue:
                '対象は100ファイルくらいで、時間がかかるのはファイルの仕分けよりも、人事部の承認とアクセス権限の設定ですね。そこは情シスだけでは動かせません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '事実確認としては悪くありません。ただ、ボトルネックが承認と権限設定だとわかった今は、承認待ちの間に何を進めるか、遅れたらどう着地するかを決める段階です。',
            },
            card_details: {
              playerQuestion:
                '承認に2週間かかるとのことですが、具体的にどんな手順で進めるのか、教えていただけますか？',
              dialogue:
                'まず人事部の中村さんに対象ファイルを確認してもらって、承認をもらってから、公開用フォルダに分けてアクセス権限を設定します。この承認待ちがいちばん読めないんです。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！分離の手順と、承認待ちが読めないという不安は分かりました。次は、承認待ちの間に進められる作業と、遅れた場合の着地を、根拠をもとに「初回の自動化範囲を線引き」で決める段階です（根拠＝①の問い合わせ実態と②の期限・予算。まだなら先にそちらを押さえよう）。',
            },
            c00_folder_check: {
              playerQuestion:
                '内容の確認は済んでいます。次は、誰がどの権限を変更する必要があるのかを確認させてください。',
              dialogue:
                '権限の変更は、中村さんの承認をもらってから、情シスが設定します。対象は、公開OKと確認した資料を入れる専用フォルダですね。ただ、その承認がいつ下りるかが読めなくて…。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！権限変更の担当（人事が承認、情シスが設定）が整理できました。承認がいつ下りるか読めない点を、工程と代替運用でどう吸収するかを「初回の自動化範囲を線引き」で決めよう！（①の問い合わせ実態と②の期限・予算を押さえてから切るのが安全）',
            },
            card_align: {
              playerQuestion:
                'ここまでの内容を整理して、分離を前提に進める形で合意してよろしいでしょうか？',
              dialogue:
                '論点の整理はありがたいのですが、まだ承認待ちの2週間をどう進めるかの案が決まっていないので、そこから詰めたいです。',
              expression: 'neutral',
              trustDelta: -1,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「整理・合意形成」は、論点が出そろってから使う締めの一手です。承認待ちの2週間をどう使うか、遅れたらどう着地するかがまだ決まっていない段階でまとめると、早計に聞こえます。先に工程と期限を詰めよう！',
            },
            card_goal: {
              playerQuestion:
                '承認を急ぐ背景や目的を、もう一度確認させてください。',
              dialogue:
                '新入社員の受け入れまでに間に合わせて、情シスの負担を減らしたい狙いは変わりません。ただ、承認待ちの2週間をどう吸収するかが悩みどころです。',
              expression: 'neutral',
              trustDelta: 0,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '目的は変わらないと確認できました。ただ、新しい壁は「承認待ちの2週間をどう使うか」という工程の話です。次は工程や期限に関わるカードで、承認待ちの間にできることと、遅れた場合の着地を詰めよう！',
            },
            default_miss: {
              playerQuestion: '権限分離にかかる期間について確認させてください。',
              dialogue:
                'すみません、少し意図が掴みづらくて…。承認待ちの2週間をどう扱うか、もう少し具体的な観点で聞かせていただけますか？',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：2週間という制約に対して、工程と着地を決める場面です。「初回の自動化範囲を線引き」や「予算・期限・承認を聞く」で、承認待ちの間にできることを確認しよう！',
            },
          },
          chainReactions: {
            c00_scope_check: {
              playerQuestion:
                '初回は回答だけに絞り、発行や承認は今の担当のままにします。承認待ちの間は仮データで実装を進め、承認後に接続と権限テストをして、遅れたら入社日は今の問い合わせ窓口で受け入れましょう。',
              dialogue:
                'それなら間に合いそうです！ 初回は回答だけで、発行や承認は今の担当のまま。承認待ちの間は仮データで進めて、遅れても入社日は今の問い合わせ窓口で受け入れる。人事部の承認も並行して進めますね。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '制約から工程へ！',
              coachingFeedback:
                '承認待ちの影響を先に確かめてから工程を組む、鮮やかな2段階チェインです！状況を確認してから提案したので、納得感のある合意になりました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約から工程チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言②（会話ツリー: c0_t1 × 中身・具体例 から出現。相手の返答から次の語句が生える）
    {
      id: 'c0_s5_detail',
      speakerId: 'c0_it_lead',
      topicLabel: '⑤ 問い合わせの中身（追加証言）',
      text: '経費精算・PC申請・VPN接続手順の3つがほとんどなんです。手順書はあるのに「どこにあるか分からない」と聞かれることが多くて…。',
      initiallyVisible: false,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t7',
          phrase: '経費精算・PC申請・VPN接続手順の3つ',
          panelId: 'c0_p_root',
          effectiveCardIds: ['card_volume'],
          partialCardIds: ['card_details', 'card_goal', 'c00_team_workflow'],
          badCardIds: ['card_conditions', 'c00_folder_check'],
          questionChoices: { card_volume: T7_VOLUME_CHOICES },
          reactions: {
            c00_team_workflow: treeFallback(
              '経費精算・PC申請・VPN接続手順の3つは、質問が届いてから返すまで、どんな流れで対応していますか？',
              'どれも、マニュアルの置き場所を探して、該当ページのURLを貼って返す流れです。中身は毎回ほとんど同じなんですよね。',
              '自然な深掘りです！3つとも同じ流れで返していると分かりました。どれくらいの量なのかは、「数字・工数を聞く」で確かめると傾向が確定します。'
            ),
            card_volume: treeFallback(
              '経費精算・PC申請・VPN接続手順の3つについて、月に何件ほど発生していますか？',
              'その3つで、月120件のうち7割ほどを占めています。細かい内訳までは、まだ整理できていなくて…。',
              '件数の目安（月120件の7割）は掴めました。さらにDMとメールを合わせた割合まで詰めると、3ジャンルの傾向が確定します。',
              ['c0_f_root_volume']
            ),
            card_details: treeFallback(
              '『経費精算・PC申請・VPN接続手順の3つ』について、もう少し詳しく教えてください。',
              'その3つについては、さっきお話しした通りです。件数のほうは、まだお伝えしていませんでしたね。',
              '同じ「中身」をもう一度聞いても、新しい事実は出ません。この3つが何件あるのか、「数字・工数を聞く」で規模を確かめましょう。'
            ),
            card_goal: treeFallback(
              '『経費精算・PC申請・VPN接続手順の3つ』を減らせたら、何が実現できそうですか？',
              'そうですね、ここが減れば情シスの手が空きます。ただ、実際にどれくらいの量なのかは、まだお伝えできていませんでした。',
              '目的の確認としては自然です。ただ、この3つがどれくらいの量かが未確認です。「数字・工数を聞く」で規模を確定させましょう。'
            ),
            card_conditions: treeMiss(
              'その3つを自動化するとしたら、予算や期限はどのくらいで考えていますか？',
              '予算や期限、ですか…？ そこはまだ決めていなくて。今は、この3つがどんな問い合わせなのかをお話ししていたところなんです。',
              '予算や期限ではなく、この3つの件数と割合（数字・工数）を聞くと、問い合わせの実態が確定します。'
            ),
            c00_folder_check: treeMiss(
              'その3つの手順書は、どの共有フォルダに置いてあって、誰が見られる設定になっていますか？',
              'フォルダの場所、ですか？ それは後でお見せできますけど…今は、この3つの問い合わせそのもののお話をしていたところで。',
              'フォルダ確認は次の話題です。この3つの件数と割合（数字・工数）を聞くと、問い合わせの実態が確定します。'
            ),
            default_miss: treeMiss(
              'その3つについて、初回はどこまで自動化するか、先に線を引いてしまいませんか？',
              '線引き、ですか…？ この3つがどれくらい来ているのかもまだお伝えしていないので、今決めるのは早い気がします。',
              'この3つが月に何件、全体の何割かを「数字・工数を聞く」で確かめましょう。'
            ),
          },
          chainReactions: { card_volume: T7_VOLUME_CHAIN },
        },
      ],
    },
    // 追加証言③（会話ツリー: c0_t1 × 数字・工数 から出現）
    {
      id: 'c0_s5_volume',
      speakerId: 'c0_it_lead',
      topicLabel: '⑤ 問い合わせの規模（追加証言）',
      text: '月120件のうち7割ほどが、同じ手順を案内するだけの内容なんです。ジャンル別の件数までは集計していませんが、中身はだいたい決まった顔ぶれです。',
      initiallyVisible: false,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t8',
          phrase: '月120件のうち7割ほど',
          panelId: 'c0_p_root',
          effectiveCardIds: ['card_details'],
          partialCardIds: ['card_volume', 'card_goal', 'c00_team_workflow'],
          badCardIds: ['card_conditions', 'c00_folder_check'],
          reactions: {
            c00_team_workflow: treeFallback(
              '『月120件のうち7割ほど』は、質問が届いてから返すまで、どんな流れで対応していますか？',
              'ほとんどは、マニュアルの置き場所を探して、該当ページのURLを貼って返すだけです。同じ質問に同じリンクを返していることが多いですね。',
              '自然な深掘りです！対応の流れは見えました。7割がどんな質問なのかは、「中身・具体例を聞く」で確かめると傾向が確定します。'
            ),
            card_details: treeFallback(
              '月120件のうち7割ほどとのことですが、具体的にどんな内容が多いですか？',
              'その7割は、経費精算・PC申請・VPNの3ジャンルが中心です。細かい事例までは、まだ整理できていなくて…。',
              '中身（経費・PC・VPNの3ジャンル）は掴めました。さらに具体的な事例まで確かめると、7割の正体が確定します。',
              ['c0_f_root_content']
            ),
            card_volume: treeFallback(
              '『月120件のうち7割ほど』について、もう少し詳しい数字を教えてください。',
              'その数字は、さっきお話しした通りです。中身のほうは、まだ詳しくお話ししていませんでしたね。',
              '同じ「数字」をもう一度聞いても、新しい事実は出ません。7割の中身が何なのか、「中身・具体例を聞く」で確かめましょう。'
            ),
            card_goal: treeFallback(
              '『月120件のうち7割ほど』を減らせたら、何が実現できそうですか？',
              'そうですね、ここが減れば情シスの手が空きます。ただ、その7割が何の質問なのかは、まだお伝えできていませんでした。',
              '目的の確認としては自然です。ただ、7割の正体が未確認です。「中身・具体例を聞く」で確定させましょう。'
            ),
            card_conditions: treeMiss(
              'その7割を自動化するとしたら、予算や期限はどのくらいで考えていますか？',
              '予算や期限、ですか…？ そこはまだこれからで。今は、問い合わせの件数のお話をしていたところなんです。',
              '予算や期限ではなく、その7割の中身（具体例）を聞くと、問い合わせの実態が確定します。'
            ),
            c00_folder_check: treeMiss(
              'その7割の回答に使う手順書は、どの共有フォルダにあって、誰が見られる設定ですか？',
              'フォルダの場所、ですか？ それは後でお見せできますけど…今は、問い合わせの件数のお話をしていたところで。',
              'フォルダ確認は次の話題です。その7割の中身（具体例）を聞くと、問い合わせの実態が確定します。'
            ),
            default_miss: treeMiss(
              'その7割を対象に、初回はどこまで自動化するか、先に線を引いてしまいませんか？',
              '線引き、ですか…？ その7割がどんな問い合わせなのかもまだお話ししていないので、今決めるのは早い気がします。',
              'その7割が何の質問かを「中身・具体例を聞く」で確かめましょう。'
            ),
          },
          chainReactions: { card_details: T8_DETAILS_CHAIN },
        },
      ],
    },
    // 追加証言④（会話ツリー: c0_t2 × 数字・工数 から出現）
    {
      id: 'c0_s6_volume',
      speakerId: 'c0_it_lead',
      topicLabel: '⑥ 本業を圧迫する時間（追加証言）',
      text: '定型の対応だけで、情シス2名で月40時間ほどかかっています。それを減らして何をしたいのか、どこまで減ればいいのかは、まだ整理できていなくて…。',
      initiallyVisible: false,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t9',
          phrase: '情シス2名で月40時間',
          panelId: 'c0_p_metric',
          effectiveCardIds: ['card_goal'],
          partialCardIds: ['card_volume', 'card_details', 'c00_team_workflow'],
          badCardIds: ['c00_folder_check'],
          reactions: {
            c00_team_workflow: treeFallback(
              '『情シス2名で月40時間』の対応は、質問が届いてから返すまで、どんな流れになっていますか？',
              '質問が来たら、マニュアルの置き場所を探して、該当ページのURLを貼って返す流れです。同じリンクを何度も探しているのが、時間を取られている原因ですね。',
              '自然な深掘りです！時間を取られている流れは見えました。減らした先の目的と成功条件をまだ聞いていなければ、「目的・成功条件を聞く」で確かめるとKPIになります。'
            ),
            card_goal: treeFallback(
              '『情シス2名で月40時間』を減らして、何を実現したいですか？',
              '後回しになっている社内セキュリティ強化に時間を回したいんです。どこまで減れば成功かは、まだ整理できていなくて…。',
              '守りたい成果（セキュリティ本業の時間）は掴めました。さらに「どこまで減れば成功か」という基準まで確かめるとKPIが確定します。',
              ['c0_f_metric_goal']
            ),
            card_volume: treeFallback(
              '『情シス2名で月40時間』について、もう少し詳しい数字を教えてください。',
              'その数字は、さっきお話しした通りで、月40時間ほどです。',
              '同じ「数字」をもう一度聞いても、新しい事実は出ません。何のために、どこまで減らすのかをまだ聞いていなければ、「目的・成功条件を聞く」で確かめましょう。'
            ),
            card_details: treeFallback(
              '『情シス2名で月40時間』は、具体的にどんな作業に使われていますか？',
              'ほとんどが、マニュアルのURLを探して貼り返す作業ですね。同じリンクを何度も探しているので、ここが減れば一番助かります。',
              '作業の中身としては自然な確認です。減らした先の目的と成功条件をまだ聞いていなければ、「目的・成功条件を聞く」で確かめるとKPIになります。'
            ),
            card_conditions: treeMiss(
              'その月40時間を減らす仕組みに、予算や期限はどのくらい見込めそうですか？',
              '予算や期限、ですか…？ そこはまだこれからです。今は、この時間を減らして何をしたいのかを整理したかったところで…。',
              '予算や期限は、目的が固まってからの話です。この月40時間を減らした先の目的（目的・成功条件）を聞くと、KPIが確定します。'
            ),
            c00_folder_check: treeMiss(
              'その月40時間の対応で使う手順書は、どの共有フォルダにあって、誰が見られる設定ですか？',
              'フォルダの場所、ですか？ それは後でお見せしますね。今は、この時間を減らして何をしたいのかを整理したかったところで…。',
              'フォルダ確認は次の話題です。この月40時間を減らした先の目的（目的・成功条件）を聞くと、KPIが確定します。'
            ),
            default_miss: treeMiss(
              'その月40時間を減らすために、初回はどこまで自動化するか、先に線を引いてしまいませんか？',
              '線引き、ですか…？ 減らした時間で何をしたいのかもまだ整理できていないので、範囲を決めるのは早い気がします。',
              '減らした先の目的と成功条件を「目的・成功条件を聞く」で確かめましょう。'
            ),
          },
          chainReactions: { card_goal: T9_GOAL_CHAIN },
        },
      ],
    },
    // 追加証言⑤（会話ツリー: c0_t2 × 目的・成功条件 から出現）
    {
      id: 'c0_s6_goal',
      speakerId: 'c0_it_lead',
      topicLabel: '⑥ 後回しの本業（追加証言）',
      text: '後回しになっているセキュリティ強化に、時間を回したいんです。ただ、今どれだけ時間を取られているかは、記録を見ないと正確に言えなくて…。',
      initiallyVisible: false,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t10',
          phrase: '後回しになっているセキュリティ強化',
          panelId: 'c0_p_metric',
          effectiveCardIds: ['card_volume'],
          partialCardIds: ['card_goal', 'card_details', 'c00_team_workflow'],
          badCardIds: ['c00_folder_check'],
          reactions: {
            c00_team_workflow: treeFallback(
              'セキュリティ強化が後回しになるとき、問い合わせ対応はどんな流れで割り込んできますか？',
              '作業中にSlackやメールで質問が来ると、マニュアルを探してURLを返すまで手が止まります。それが一日に何度もあるんです。',
              '自然な深掘りです！対応が割り込む様子は見えました。どれだけの時間を取られているかは、「数字・工数を聞く」で確かめると測れる形になります。'
            ),
            card_volume: treeFallback(
              '『後回しになっているセキュリティ強化』のために、定型対応に月どれくらい取られていますか？',
              '定型対応だけで、情シス2名の合計で月40時間ほどです。記録を見て確かめました。先ほどの『半分』は、ここが基準になりますね。',
              '現状の大きさ（月40時間）が掴めました。先に聞いた『半分』と重ねれば、測れるKPIになります。',
              ['c0_f_metric_hours']
            ),
            card_goal: treeFallback(
              '『後回しになっているセキュリティ強化』について、成功の基準をもう一度教えてください。',
              'その点は、さっきお話しした通りです。むしろ、今どれだけ時間を取られているかが、まだお伝えできていないところですね。',
              '同じ「目的」をもう一度聞いても、新しい事実は出ません。現状の大きさを「数字・工数を聞く」で確かめましょう。'
            ),
            card_details: treeFallback(
              '『後回しになっているセキュリティ強化』は、具体的にどんな作業ですか？',
              '社内のセキュリティ対策の見直しや点検の作業ですね。ただ、今どれだけ時間を取られているかは、まだお伝えできていませんでした。',
              '後回しの中身としては自然な確認です。ただ、現状の工数が未確認です。「数字・工数を聞く」でKPIを確定させましょう。'
            ),
            card_conditions: treeMiss(
              'セキュリティ強化に時間を回す取り組みとして、予算や期限はどのくらいで考えていますか？',
              '予算や期限、ですか…？ そこはまだこれからです。今どれだけ時間を取られているかも、まだお伝えできていませんし…。',
              '予算や期限は、現状の大きさが分かってからの話です。現状の工数（数字・工数）を聞くと、KPIが確定します。'
            ),
            c00_folder_check: treeMiss(
              'セキュリティ強化の話が出たので、手順書を置いている共有フォルダの場所と閲覧権限を確認させてください。',
              'フォルダの権限、ですか？ それも気にはなっていますが…今は、セキュリティ強化に回す時間のお話をしていたところなんです。',
              'フォルダ確認は次の話題です。現状の工数（数字・工数）を聞くと、KPIが確定します。'
            ),
            default_miss: treeMiss(
              'セキュリティ強化に時間を回すために、初回はどこまで自動化するか、先に線を引いてしまいませんか？',
              '線引き、ですか…？ 今どれだけ時間を取られているかもまだお伝えしていないので、範囲を決めるのは早い気がします。',
              '現状どれだけ時間が取られているかを「数字・工数を聞く」で確かめましょう。'
            ),
          },
          chainReactions: { card_volume: T10_VOLUME_CHAIN },
        },
      ],
    },
  ],
  globalCardActions: [
    {
      cardId: 'card_align',
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでを整理させてください。ここまでに確認できた事実と、まだ仮の判断、未確認の点を分けて、ホワイトボードの順に読み上げます。違う点があれば訂正してください。',
        dialogue:
          '事実と仮の判断と未確認を分けてもらえると、頭が整理できます。今のところ、認識は合っています。未確認のところは、このあと一緒に詰めましょう。',
        speakerId: 'c0_it_lead',
        expression: 'impressed',
        trustDelta: 12,
        feedbackTag: 'rapport',
        cutInText: '中間サマリー成功！',
        coachingFeedback:
          '節目の中間サマリー大成功！新発見が2件以上溜まったタイミングで整理を挟むと、相手の信頼度が一気に高まります！',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：AIの役割と安全範囲',
      promptQuestion: '初回4週間で、チャットボットにどこまで任せる？',
      options: [
        {
          id: 'c0_opt_app_risky',
          chapterId: 'approach',
          title: '自動アカウント発行＆申請承認まで一括AI化',
          summary:
            '問い合わせ回答だけでなく、アカウント作成や申請の自動承認まで一気に行うフル機能の自律ボットを最初から開発する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フル自動化アプローチ',
          merit:
            '問い合わせ回答からアカウント発行・申請承認まで丸ごと自動化でき、情シスの手作業を一気にゼロへ近づけられる。',
          assumption:
            '基幹システムとの権限連携を期間・予算内に実装でき、対象操作の限定や承認・取消・監査の仕組みを用意できること。',
          tradeoff: { speed: 2, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '基幹権限連携と誤承認リスクで4週間・150万円を大幅超過するリスクあり！',
        },
        {
          id: 'c0_opt_app_acc',
          chapterId: 'approach',
          title: '定型3ジャンル（月120件の7割）に絞ったFAQボット',
          summary:
            '問い合わせの7割を占める「経費精算・PC申請・VPN手順」の3ジャンルに対象を絞って回答精度を高める堅実案。',
          requiredPanelIds: ['c0_p_root'],
          grade: 'accepted',
          tagline: '対象絞り込みアプローチ',
          merit:
            '問い合わせの大半を占める定型ジャンルに集中するため、回答精度を上げやすく短期間で形にできる。',
          assumption:
            '問い合わせが少数ジャンルに偏っており、残りの問い合わせは当面これまで通り人が対応し続けられること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（定型3ジャンル）',
        },
        {
          id: 'c0_opt_app_best',
          chapterId: 'approach',
          title: '定型3ジャンル特化×Slack根拠リンク付き回答ボット（自動実行なし）',
          summary:
            '月120件の7割を占める3ジャンルに特化し、自動実行は初回スコープ外に。Slack上でマニュアル根拠リンク付き回答（参照専用）を返す案。',
          requiredPanelIds: ['c0_p_root', 'c0_p_scope_fit'],
          grade: 'best',
          tagline: '参照専用×根拠提示アプローチ',
          merit:
            'Slack上でマニュアルの根拠リンク付き回答が返るので、現場がその場で裏取りでき、使い始めの心理的ハードルが低い。',
          assumption:
            '初回は自動実行を持たせず参照に徹する方針が受け入れられ、回答対象を定型ジャンルに絞れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + P-03',
          targetObjectionSpeaker: '青山本部長の反論に対応',
        },
      ],
    },
    {
      slotId: 'security',
      chapterNumber: 2,
      label: '第2章：データ連携とアクセス権限',
      promptQuestion: '共有フォルダの社内マニュアルをどう安全にAIへ繋ぐ？',
      options: [
        {
          id: 'c0_opt_sec_risky',
          chapterId: 'security',
          title: '社内共有フォルダを丸ごとそのままRAG取り込み',
          summary:
            '手間を省くため、既存の『全社共有_規程マニュアル』フォルダ配下の全ファイルをそのままAI検索対象へ取り込む案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フォルダ丸ごと連携アプローチ',
          merit:
            'フォルダの整理作業が不要で、最短日数で全社のマニュアルをAIから検索できるようになる。',
          assumption:
            '共有フォルダの中身がすべて全社員に公開してよい資料で、閲覧権限を区別する必要がないこと。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '混在している個人別の人事評価・報酬一覧のPDFが、全社員のSlackから検索できてしまうリスクがある。',
        },
        {
          id: 'c0_opt_sec_acc',
          chapterId: 'security',
          title: '4週間・150万円以内で動かす小規模パイロット構成',
          summary:
            '来月の新入社員受け入れ（残り4週間）と予算上限150万円を厳守し、情シス検証環境でまず小さく稼働させる案。',
          requiredPanelIds: ['c0_p_budget'],
          grade: 'accepted',
          tagline: '小規模パイロットアプローチ',
          merit:
            '予算と期限の枠内で情シス検証環境から動かすため、リスクを小さく抑えて検証を始められる。',
          assumption:
            '納期（4週間）と予算（150万円）が動かせない制約であり、フォルダ内データの扱いは別途確認されること（未確認のまま進めると、機密資料の混在が後から見つかって公開が止まるおそれがある）。',
          tradeoff: { speed: 2, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（4週間・150万円）',
        },
        {
          id: 'c0_opt_sec_best',
          chapterId: 'security',
          title: '公開マニュアル専用フォルダ分離（人事評価・報酬一覧PDF除外）×4週間150万円MVP',
          summary:
            '混在していた個人別の人事評価・報酬一覧のPDFを除外し、公開OKのマニュアル専用フォルダだけをRAG連携する。4週間・150万円以内で本番稼働を目指す案。',
          requiredPanelIds: ['c0_p_data_mine', 'c0_p_budget'],
          grade: 'best',
          tagline: 'データ分離アプローチ',
          merit:
            '検索対象を公開OKの資料だけに限定するので、混在PDFが検索結果に出るリスクを避けて本番利用へ進められる（分離後の権限確認と検索テストが前提）。',
          assumption:
            '共有フォルダに混在する機密ファイルを洗い出して分離でき、その作業が4週間・150万円に収まること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + C-01',
          targetObjectionSpeaker: '中村人事マネージャーの反論に対応',
        },
      ],
    },
    {
      slotId: 'kpi',
      chapterNumber: 3,
      label: '第3章：成果測定（KPI）と展開計画',
      promptQuestion: '150万円の投資が「大成功だった」とどう証明する？',
      options: [
        {
          id: 'c0_opt_kpi_risky',
          chapterId: 'kpi',
          title: '「社員が便利になればOK」の定性目標で導入',
          summary:
            '細かい目標数値は決めず、導入後の社員アンケートで好評なら継続利用を判断するゆるやかな運用案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '体感満足重視アプローチ',
          merit:
            '数値目標に縛られず現場の使いやすさを優先でき、導入後も柔軟に改善を続けられる。',
          assumption:
            '承認者が数字の裏付けなしでも、社員アンケートの好評だけで継続投資を判断してくれること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '投資対効果（ROI）を数字で示せず、本部長の決裁や次フェーズ予算が通りにくいリスクあり！',
        },
        {
          id: 'c0_opt_kpi_acc',
          chapterId: 'kpi',
          title: '新入社員オンボーディング時期に合わせた段階公開',
          summary:
            '残り4週間後の新入社員15名受け入れ日に合わせて公開し、入社初週の問い合わせ減少を観察する案。',
          requiredPanelIds: ['c0_p_budget'],
          grade: 'accepted',
          tagline: '時期連動アプローチ',
          merit:
            '新入社員15名の受け入れ日に合わせるため、使われる場面が明確で現場にも説明しやすい。',
          assumption:
            '入社初週の問い合わせ減少という結果が、投資対効果として決裁者に十分伝わること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（受け入れ時期）',
        },
        {
          id: 'c0_opt_kpi_best',
          chapterId: 'kpi',
          title: '情シス定型対応（月40時間）半減をKPIに、新入社員受け入れで効果実証',
          summary:
            '定型対応工数（月40時間）の50%削減とセキュリティ本業時間の創出をKPIに据え、新入社員15名の受け入れ後に、運用工数込みで削減効果を検証する案。',
          requiredPanelIds: ['c0_p_metric', 'c0_p_budget'],
          grade: 'best',
          tagline: '工数削減KPIアプローチ',
          merit:
            '情シスの定型対応工数という具体的な数字で目標を示せ、予算承認に必要な説明材料が揃う（効果は公開後に実測する）。',
          assumption:
            '情シスが本当に狙っている成果（定型対応を減らして本業の時間を確保する）を把握し、限定公開後の一定期間で運用工数込みの効果を計測できること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-02 + C-01',
          targetObjectionSpeaker: '青山本部長のROI質問に対応',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c0_syn_safe_faq',
      requiredOptionIds: ['c0_opt_app_best', 'c0_opt_sec_best'],
      bonusScore: 15,
      label: '安全第一・権限分離FAQ設計',
      description:
        '自動実行を外した参照専用ボットと、公開専用フォルダの分離で、セキュリティと早期公開を両立する。',
    },
    {
      id: 'c0_syn_roi_mvp',
      requiredOptionIds: ['c0_opt_app_best', 'c0_opt_kpi_best'],
      bonusScore: 15,
      label: '4週間・工数半減MVP設計',
      description:
        '問い合わせの7割（定型3ジャンル）へ対象を絞り、月40時間の半減目標を公開後に検証しやすくする。',
    },
    {
      id: 'c0_syn_perfect_debut',
      requiredOptionIds: ['c0_opt_app_best', 'c0_opt_sec_best', 'c0_opt_kpi_best'],
      bonusScore: 15,
      label: 'FDEデビュー・パーフェクト提案！',
      description:
        '課題の絞り込み・権限の分離・効果の検証方法がそろった提案デッキ。',
    },
  ],
  objections: [
    {
      id: 'c0_obj1',
      order: 1,
      speakerId: 'c0_hr_mgr',
      argument:
        'ちょっと待ってくれ！ 共有フォルダをAIに繋ぐなら、あのフォルダは人事の資料も置いてある場所なんだぞ。見せてはいけないファイルがどう混ざっていて、公開前にどう分けるのか、そこを説明してもらわないと全社員に漏れかねない！',
      weaknessHint:
        '共有フォルダの中身を事前確認して見つけた「機密ファイル混在＆分離対策（LM-01）」の証拠を突きつけよう！',
      counterPanelIds: ['c0_p_data_mine'],
      requiredEvidenceCount: 1,
      premiseChapters: { security: ['best'] },
      successCutIn: '事前確認済み！ 権限分離で完全防御！',
      successDialogue:
        'なるほど、混在の実態を押さえたうえで、分ける手立てまで提案に入っているんだな。それなら話は早い。あとは、公開してよい資料をどう分けるか、提案の中身で確かめさせてもらうよ。',
      failDialogue:
        'なんだ、フォルダの中身を確認していなかったのか！？ 個人別の評価や報酬が漏れるリスクがあるうちは、絶対に許可できないぞ！',
      successCoaching:
        '決裁者が本当に恐れていたのは「便利さ」ではなく「個人別の人事評価や報酬が全社員に流れる事故」。LM-01で見つけた機密ファイルの混在と、公開マニュアル専用フォルダへ分離する対策を、懸念の言葉にそのまま答える形で返せたのが勝因です。FDEは機能の説明より先に、相手の最悪シナリオを潰す事実を出しましょう。',
      failCoaching:
        '人事総務部長の懸念は精度でもコストでもなく「個人別の人事評価・報酬一覧の漏洩」という一点です。ここで効くのは、共有フォルダ調査で見つけた LM-01（機密ファイル混在）と、その分離対策でした。FAQの対象ジャンルや予算の話では懸念に答えたことになりません。次回は反論の「一番恐れていること」を一言で言い換えてから、対応する事実を選びましょう。',
      trustPenalty: -20,
      trustReward: 15,
    },
    {
      id: 'c0_obj2',
      order: 2,
      speakerId: 'c0_vp',
      argument:
        'この社内FAQチャットボットに150万円かける価値が本当にあるのかね？ 4週間でちゃんと成果が出る根拠を示してほしい。',
      weaknessHint:
        '「情シスの定型対応を半減し、本業のセキュリティ強化時間を確保する（P-02）」の定量KPI根拠を突きつけよう！',
      counterPanelIds: ['c0_p_metric'],
      requiredEvidenceCount: 1,
      premiseChapters: { kpi: ['best'] },
      successCutIn: '定量ROIで一発納得！！',
      successDialogue:
        'なるほど。情シスの定型対応に月40時間かかっていて、減らした時間をセキュリティ本業に戻したいという話か。その数字を基準に置くなら、150万円で4週間検証する価値はある。どこまで減らすかと、実際に減ったかは、数字で見せてもらうぞ。',
      failDialogue:
        'うーん、費用対効果の数字や根拠が見えないと、さすがに150万円の決裁ハンコは押せないな…。',
      successCoaching:
        'VPが求めたのは「150万円に見合う根拠」。P-02で掴んだ「定型対応月40時間の半減（月20時間創出）」は、検証で狙う目標値です。まだ実績ではないので、「回収できる」と断言せず、公開後の一定期間で運用工数込みの実績を実測する目標として示せたのが誠実でした。決裁者には金額と成果を同じ単位（時間・件数）で並べ、目標と実績を区別して見せるのがFDEの基本です。',
      failCoaching:
        'VPの関心は「150万円が何に化けるのか」という費用対効果です。データ分離（LM-01）や期限（C-01）は大切でも、この問いへの直接の答えではありません。ぶつけるべきは P-02（情シスの定型対応の時間を半減し、セキュリティ本業へ戻す）でした。決裁者の質問が「金額・成果・期限」のどれに向いているかを先に見極めましょう。',
      trustPenalty: -20,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は青山本部長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に役員向け1枚を！',
      promptDialogue:
        'ところで、今週中に役員向けの1枚サマリーを作ってもらえるか。新入社員の受け入れ前に、ボットの件を上に説明しておきたい。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に役員向けの1枚、お出しします。',
          replyDialogue: '頼む、では今週中だ。……ただ、中身は本当に大丈夫なんだろうな。',
        },
        common_sum_b: {
          utterance:
            '承知しました。ただ、現時点で確認できている事実と、まだ未確認の点が分かれるので、その区別を明記した1枚をお出しします。役員の方が一番気にされる点はどこでしょうか？',
          replyDialogue: '役員が気にするのは、間に合うのかと、機密の扱いだ。その区別があるなら助かる。',
        },
        common_sum_c: {
          replyDialogue: '……そうか。では、いつなら出せるんだ。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c0_interrupt_estimate',
    triggerAfterTurn: 3,
    speakerId: 'c0_vp',
    title: '突発ムチャぶり：今日中に概算見積もりを！',
    promptDialogue:
      'せっかくなので、今日中に概算見積もりだけでも出してもらえますか？ 来週の部長会で予算の目処を話したいんです。',
    choices: [
      {
        id: 'c0_int_a',
        label: 'その場で経験則から概算額を口頭で伝える',
        utterance:
          'それでしたら、似た案件の経験から『おそらく100万円くらいで収まります』とお伝えできます。細かい前提はこれから詰めましょう。',
        grade: 'bad',
        replyDialogue:
          '100万円くらい、ですね……。では部長会ではその金額で話しておきます。後から増えたりしませんよね？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '要件をまだ聞き切れていない段階の金額は、そのまま「約束した数字」として一人歩きします。後から膨らむと信頼を大きく損ねるため、数字を口にする前に前提を握るのがFDEの鉄則です。',
      },
      {
        id: 'c0_int_b',
        label: '前提つきの概算を今日出し、未確定事項の更新日を約束する',
        utterance:
          '本日中に前提付き概算を出します。明日17時に未確定事項と確認日程を更新し、実装費の確定日は対象範囲の確認後に握らせてください。',
        grade: 'best',
        replyDialogue:
          'なるほど、今日は前提つきの概算で、明日17時に未確定事項を更新してもらえるんですね。実装費の確定日が範囲の確認後というのも分かります。それなら部長会でも説明できます。',
        replyExpression: 'impressed',
        trustDelta: 8,
        apDelta: 1,
        coachingFeedback:
          '相手の本当の目的（部長会で予算の目処を話す）を拾い、「前提つきの概算」と「未確定事項と確認日程の更新期限（明日17時）」をセットで返せた理想的な切り返しです。断るのでも安請け合いでもなく、相手のゴールを支えています。',
      },
      {
        id: 'c0_int_c',
        label: '前提つきの概算を今日出し、実装費は明日17時に確定すると約束する',
        utterance:
          '本日中に前提付き概算を出します。残りの確認は並行して進め、明日17時までに実装費も確定します。',
        grade: 'ok',
        replyDialogue:
          '助かります。ただ、確認が明日までに終わらなかったら、実装費はどうなりますか？ 確定と言われると、部長会でもそう話してしまいます。',
        replyExpression: 'guarded',
        trustDelta: -2,
        apDelta: 0,
        coachingFeedback:
          '概算を今日出す点は良いのですが、対象範囲の確認が未了のまま、実装費の「確定」を明日と約束してしまいました。範囲が決まらないと実装費は動くため、確定日は確認後に置き、明日は未確定事項と確認日程の更新を約束するのが誠実です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c0_burn_salary_leak',
      triggerMissingPanelIds: ['c0_p_data_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c0_opt_sec_risky'],
      monthsLater: 1,
      title: 'Slackに「個人別の報酬一覧」が流出した日',
      summary:
        '共有フォルダを丸ごとRAG連携した結果、新入社員の質問にAIが個人別の人事評価・報酬一覧のPDFを引用して大パニック。',
      story:
        '予定通り4週間でSlack FAQボットをリリースした翌週。新入社員が「評価の仕組みって？」と質問したところ、ボットが共有フォルダの奥に眠っていた極秘の『個人別の人事評価・報酬一覧のPDF』を親切に要約して全社チャンネルへ投稿してしまった。ボットはリリース3時間で緊急停止となった…。',
      lesson:
        'RAG導入の基本中の基本：「AIに食べさせるデータフォルダの中身と閲覧権限」は必ず自分の目で確認して分離すること！',
      recommendedCardId: 'c00_folder_check',
    },
    {
      id: 'c0_burn_pilot_hold',
      triggerMissingPanelIds: ['c0_p_data_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c0_opt_sec_acc'],
      monthsLater: 2,
      title: '本番移行の審査で「人事評価・報酬一覧PDFの混在」が発覚、全社公開が延期に',
      summary:
        '情シス検証環境でのパイロットは順調だったが、全社公開前の人事部レビューで共有フォルダ内の極秘PDF混在が見つかった。',
      story:
        '4週間のパイロットは情シス検証環境で無事に動いた。ところが全社公開の直前、人事部の権限レビューで個人別の人事評価・報酬一覧のPDFが検索対象フォルダに混ざっていたことが判明。検証中に情シスのメンバーが検索結果から閲覧できていた疑いも見つかり、是正とログ確認のため全社公開は2か月延期になった…。',
      lesson:
        '小さく始める案でも、AIに食べさせるフォルダの中身と閲覧権限は先に自分の目で確認すること。本番移行で発覚すると手戻りが大きくなります。',
      recommendedCardId: 'c00_folder_check',
    },
  ],
  nemawashi: {
    executiveCharacterId: 'c0_vp',
    stakeholders: [
      {
        id: 'c0_nm_it',
        characterId: 'c0_it_lead',
        departmentLabel: '情シス',
        responsibility: 'Slackと社内マニュアルの運用を日々回している情報システムの責任者',
        openingConcern: 'チャットボットを入れても、結局は運用の手間が増えるのではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c0_mh_it_load'],
          nextConcern: {
            statement:
              '定型対応の困りごとは、先日お話ししたとおりです。運用は情シスで引き受けるつもりです。あとは、うちの手間が本当に減ったかを何の数字で確かめるか、そこを決めておきたいです。',
            hooks: [
              {
                id: 'c0_mh_it_measure',
                text: '何の数字で確かめるか',
                topic: '手間が減ったと言える物差し',
                fitCardIds: ['c0_p_metric'],
                missReaction: 'いえ、聞きたいのは、手間が減ったと言える数字のことです。その話では物差しになりません。',
                missCoaching:
                  '運用を引き受ける側が気にしているのは、引き受けたあとに「手間が減った」と言える物差し。今のカードは、何を測るかの話になっていない。',
              },
            ],
            hitReaction: 'その時間が基準なら、減ったかどうかを一緒に確かめられます。では、初回の範囲と測り方は、どうしますか？',
          },
        },
        approaches: [
          {
            id: 'c0_nm_it_scope',
            label: '問い合わせの多いジャンルに絞り、根拠リンク付きの回答から始める相談をする',
            requiredPanelIds: ['c0_p_root'],
            alliedDialogue:
              '回答できないものは従来窓口に戻して、更新の手間まで含めた総対応時間で見るなら、運用を引き受けられます。初回はその形で進めましょう。',
            conditionalDialogue:
              '方向は分かります。ただ、運用の手間が本当に減るのかを裏付ける材料が、まだそろっていません。そこが固まるまで、様子見にさせてください。',
            holdDialogue:
              'どの問い合わせが多いのか、まだ見えていません。それでは運用の約束はできないです。',
            endorsement: {
              id: 'c0_en_it',
              stakeholderId: 'c0_nm_it',
              title: '定型3ジャンルの参照専用で運用を引き受ける協力',
              scope: '経費・PC・VPNの定型回答だけを対象に、情シスが運用と更新を担う',
            },
            coachingOnAllied:
              '運用の担い手が一番気にする、更新や例外対応を含めた手間に先回りして答えたため、一度で味方になった。',
            coachingOnConditional:
              '話は通じたが、運用の手間が本当に減るか（問い合わせの内訳の裏付けや、更新・答えられない質問を含めた測り方）まで示せず、様子見の協力に留まった。',
            coachingOnHold:
              'ヒアリングで問い合わせの内訳（どのジャンルが多いか）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            'Slackのボットが質問に答えてくれる、という方向には賛成です。ただ、マニュアルの更新や答えられない質問の対応で、結局うちの運用の手間が増えるだけではないですか。',
          hooks: [
            {
              id: 'c0_mh_it_load',
              text: '運用の手間が増えるだけ',
              topic: '運用の手間',
              fitCardIds: ['c0_p_root', 'c0_p_metric'],
              missReaction:
                'いえ、聞きたいのは運用の手間のことです。その話では、手間が減るかどうかが見えません。',
              missCoaching:
                '運用の担い手が気にしているのは、ボットを入れて手間が増えるのか減るのか。今のカードは、その見通しに触れていない。',
            },
          ],
          hitReaction:
            'では、初回の範囲と、運用の手間が減ったかどうかの測り方は、どうするつもりですか？',
          allyBenefit: '運用を引き受ける',
          choices: [
            {
              id: 'c0_mc_it_best',
              label:
                '初回は定型3ジャンルに絞り、回答できないものは従来窓口へ戻します。更新・確認の手間も含めて、情シスの総対応時間で効果を見ませんか。',
              agreementClause:
                '初回は定型3ジャンルの回答のみ。回答できないものは従来窓口へ戻す。効果は更新・確認の手間も含めた情シスの総対応時間で測る。',
              articleTitle: '目的の測定と初回範囲',
              quality: 'best',
              reply:
                '回答できないものは従来窓口に戻して、更新の手間まで含めた総対応時間で見るなら、運用を引き受けられます。初回はその形で進めましょう。',
              coaching: '',
            },
            {
              id: 'c0_mc_it_ok',
              label:
                '初回は定型3ジャンルに絞り、回答できないものは従来窓口へ戻します。ボットが回答した件数を、削減できた対応件数として効果を見ませんか。',
              agreementClause:
                '初回は定型3ジャンルの回答のみ。回答できないものは従来窓口へ戻す。効果はボットの回答件数で見る（更新・例外対応の手間は未計上）。',
              articleTitle: '目的の測定と初回範囲',
              quality: 'ok',
              reply:
                '件数が分かるのはありがたいです。ただ、ボットが答えた件数だけだと、更新や答えられなかった質問の手間が見えません。そこが固まるまで、様子見にさせてください。',
              coaching:
                '範囲の絞り方は良いが、「回答した件数」を「人の仕事が減った量」と同一視している。更新や例外対応も含めた総対応時間で効果を測ると、運用担当は安心して引き受けられる。',
            },
            {
              id: 'c0_mc_it_bad',
              label:
                '初回から、アカウント発行や申請承認の自動実行まで含めて、ボットに任せられる範囲を最大にしませんか。更新や例外対応は、動かしながら考えましょう。',
              quality: 'bad',
              reply:
                'それは権限連携が必要で、運用がかえって重くなります。しかも更新や例外対応を後回しにされると、困るのは私たちです。この話は一度お断りします。',
              coaching:
                '自動実行まで広げると、権限と検証の手間が膨らんで期限に間に合わない。更新や例外対応を後回しにする案は、運用の担い手の信頼を失う。初回は回答だけに絞り、運用の手間を数字で見る提案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c0_p_metric',
          promptLabel: '定型の問い合わせ対応に月何時間かかっているかを、もう一度確認する',
          recoveryDialogue:
            '情シス2人で、定型の問い合わせ対応に月40時間ほど取られています。これを半分にできたら、浮いた時間を後回しになっているセキュリティ強化に回したいんです。',
          coaching:
            '対応にかかる時間と、減らした時間を何に使いたいかは、運用の担当者に追加確認すれば成果の数字（半減できれば月20時間）として確定できる。',
        },
      },
      {
        id: 'c0_nm_hr',
        characterId: 'c0_hr_mgr',
        departmentLabel: '人事総務',
        responsibility: '個人別の人事評価や報酬一覧など、社員の機密情報を管理する人事総務の責任者',
        openingConcern: '人事が管理している資料が、ボット経由で社員に見えてしまうのは困る。',
        approaches: [
          {
            id: 'c0_nm_hr_split',
            label: '公開してよい資料だけを連携する案を相談する',
            requiredPanelIds: ['c0_p_data_mine'],
            alliedDialogue:
              '公開可の資料だけを移して、一般社員の目線で検索結果まで確かめるなら安心です。人事総務として内容の確認を担います。',
            conditionalDialogue:
              '公開してよい資料だけを使う方向は分かります。ただ、一般社員に何が見えてしまうのか、その確かめ方と裏付けがまだそろっていません。そこが固まるまで、正式な協力は待たせてください。',
            holdDialogue:
              '共有フォルダに何が入っているかも確認していないのに、公開の相談はできません。',
            endorsement: {
              id: 'c0_en_hr',
              stakeholderId: 'c0_nm_hr',
              title: '公開用フォルダ分離を前提に内容確認を担う協力',
              scope: '人事・報酬のPDFを除いた公開マニュアルだけを対象に、人事総務が内容確認を担う',
            },
            coachingOnAllied:
              '機密PDFの混在という実態を先に押さえたうえで相談したため、一度で味方になった。',
            coachingOnConditional:
              '考え方は伝わったが、共有フォルダの実態の裏付けや、利用者の目線での検証まで示せず、条件付きの協力に留まった。',
            coachingOnHold:
              '共有フォルダに何が置かれているか（見せてはいけない資料が混ざっていないか）を確認してから、人事総務に相談する。',
          },
        ],
        meeting: {
          statement:
            '高橋から共有フォルダの件で相談があると聞きましたが、個人別の人事評価や報酬一覧のPDFが混ざっていませんか。もし混ざったままボットで検索できるようになれば、全社員に見えてしまいます。公開してよい資料の確認と権限の分離だけで、2週間はかかりますよ。',
          hooks: [
            {
              id: 'c0_mh_hr_pdf',
              text: '個人別の人事評価や報酬一覧のPDF',
              topic: '機密のPDFの扱い',
              fitCardIds: ['c0_p_data_mine'],
              missReaction:
                'いえ、私が心配しているのは、機密のPDFそのものが見えてしまうことなんです。',
              missCoaching:
                '人事総務が気にしているのは、見せてはいけない資料が本当に混ざっているのかどうか。今のカードは、その問いに触れていない。',
              followUp:
                '混ざっていることまで確かめてあるんですね。それなら、公開してよい資料だけを分けて扱えそうです。ただ、その確認と権限の分離にかかる時間が、今回の期限の中に本当に収まるのか。そこがまだ気がかりです。',
              followUpCoaching:
                '機密資料の混在という一番の不安には答えられた。でも相手はもう一つ、作業の時間について気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c0_mh_hr_split',
              text: '確認と権限の分離だけで、2週間',
              topic: '確認と権限分離の作業時間',
              fitCardIds: ['c0_p_budget'],
              missReaction:
                'それは大事な点ですが、今聞きたいのは、確認と権限の作業が期限内に収まるのかどうかです。',
              missCoaching:
                '相手が気にしているのは、確認と権限分離の2週間が今回の期限の中に収まるか。今のカードでは、その見積もりが立たない。',
              followUp:
                '期限から逆算して見てくれているなら、作業の時間は何とか取れそうです。ただ、肝心の中身のほうです。共有フォルダに見せてはいけない資料が本当に混ざっていないのか、確かめてもらえていますか。',
              followUpCoaching:
                '作業の時間の不安には答えられた。でも相手は、共有フォルダの中身そのものをまだ心配している。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '機密の混在も、作業の時間も確かめてあるなら、相談に乗れます。では、どの資料をボットにつなぎ、何で確かめるつもりか聞かせてください。',
          allyBenefit: '機密の確認を担う',
          choices: [
            {
              id: 'c0_mc_hr_best',
              label:
                '人事が公開可と確認した資料だけを専用フォルダへ移し、一般社員のアカウントで検索結果も確認してから接続します。',
              agreementClause:
                '人事が公開可と確認した資料だけを専用フォルダへ移す。接続前に、一般社員のアカウントで検索結果を確認する。',
              articleTitle: '公開条件',
              quality: 'best',
              reply:
                '公開可の資料だけを移して、一般社員の目線で検索結果まで確かめるなら安心です。人事総務として内容の確認を担います。',
              coaching: '',
            },
            {
              id: 'c0_mc_hr_ok',
              label:
                '人事が公開可と確認した資料だけを専用フォルダへ移し、情シスの管理者アカウントで検索結果を確認してから接続します。',
              agreementClause:
                '人事が公開可と確認した資料だけを専用フォルダへ移す。接続前に、情シスの管理者アカウントで検索結果を確認する（一般社員の目線での確認は未実施）。',
              articleTitle: '公開条件',
              quality: 'ok',
              reply:
                '管理者の権限で見ても、一般社員に何が出るのかは分かりません。利用者の目線での確認が固まるまで、正式な協力は待たせてください。',
              coaching:
                '承認済み資料だけを使う筋は通っているが、検証を管理者の権限だけで済ませている。一般社員の権限で検索結果を確かめて、はじめて「見えてはいけないものが出ない」ことが言える。',
            },
            {
              id: 'c0_mc_hr_bad',
              label:
                '共有フォルダの資料をまず全部読み込ませ、問題が出た資料だけ後から検索結果から外す形で進めます。',
              quality: 'bad',
              reply:
                '全部読み込ませてから外す、ですか。その間に見えてしまったらどうするのですか。それは到底認められません。この話は保留にします。',
              coaching:
                '機密PDFが混ざったまま全件を読み込ませる案は、外すまでの間の情報漏えいのリスクそのもの。公開してよい資料だけを先に分ける案を選ぶ。',
            },
          ],
        },
        // 2つ目の下線（確認と権限の分離の2週間）は期限と予算の事実（c0_p_budget）でしか答えられない。
        // 前半で聞き逃しても、新入社員の受け入れを担う人事総務への追加確認で回収できるようにする（ADR-0015 の詰み防止）。
        recovery: {
          panelId: 'c0_p_budget',
          promptLabel: '新入社員の受け入れまでの残り期間と、初期予算の枠を確認する',
          recoveryDialogue:
            '新入社員15名の入社は来月1日で、残りちょうど4週間です。受け入れ準備は人事の担当なので、日程は確かです。初期の予算は、青山本部長の部門決裁で150万円まで、と私も聞いています。',
          coaching:
            '受け入れ日程を握る人事総務に追加確認すれば、残り4週間・初期予算150万円という実行条件を確定できる。期限から逆算すれば、確認と権限の分離にかかる2週間が収まるかを示せる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c0_eq1',
        order: 1,
        theme: 'execution',
        questionText:
          '青山本部長「来月の新入社員受け入れまで、もう時間がない。本当に間に合って、効果も出るのか。」',
        meeting: {
          statement:
            '来月の新入社員受け入れまで、もう時間がない。本当に間に合うのか、現場の時間は実際どれだけ減るのかを聞かせてくれ。',
          hooks: [
            {
              id: 'c0_mh_eq1_time',
              text: 'もう時間がない',
              topic: '期限に間に合うか',
              fitCardIds: ['c0_p_budget', 'c0_p_scope_fit'],
              missReaction: 'いや、聞きたいのは期限内に収まるかどうかだ。その話では判断できない。',
              missCoaching: '本部長が知りたいのは、期限内に収まるかどうか。今のカードは、間に合うかの判断材料になっていない。',
            },
            {
              id: 'c0_mh_eq1_effect',
              text: '現場の時間は実際どれだけ減る',
              topic: '現場の時間がどれだけ減るか',
              fitCardIds: ['c0_p_metric'],
              missReaction: 'そうではない。時間がどれだけ減るのか、数字で聞きたいんだ。',
              missCoaching: '本部長が知りたいのは、現場の時間がどれだけ減るか。今のカードでは、その大きさが分からない。',
            },
          ],
          hitReaction: 'ほう…期限と現場の事情を押さえているのか。では、どう進める？',
          blockerStakeholderId: 'c0_nm_it',
          interjection:
            '高橋リーダー「本部長、お待ちください！運用の手間については、まだ私は納得していません！」',
          interjectionCoaching:
            '運用を担う情シスが、まだ味方になっていない。会議の前に高橋リーダーとの合意を固めておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '青山本部長「待て。数字は分かった。だが、現場は本当に回るのか？運用で詰まったら、誰が支える？」',
            assistLine:
              '高橋リーダー「本部長、初回は回答だけに絞り、答えられない質問は従来窓口に戻します。更新の手間まで含めた総対応時間で、効果を見ていきます。」',
            noAssistCoaching:
              '味方の高橋リーダーがいないため、運用の裏付けを自力で示すしかない。会議の前に情シスと合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c0_eq1_best',
            label:
              '4週目の限定公開を目標に進めます。公開前に権限と回答の受入条件を確認し、公開後は運用工数込みで半減目標を検証します。',
            summary: '実装の完了と、効果の実証を分けて約束する。',
            scopeKind: 'full_launch',
            // どの光るワードに刺さった事実でも、正しく答えれば最善手に届く（的確な切り返しを罰しない）
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c0_p_budget', 'c0_p_metric', 'c0_p_scope_fit'],
            synergyEndorsementIds: ['c0_en_it'],
            agreementClause:
              '4週目の限定公開を目標とし、承認・権限確認・受入条件を満たした場合に公開する（間に合わなければ既存窓口で受け入れ、条件成立後に切替）。公開後は運用工数込みで対応時間の半減目標を検証する。',
            articleTitle: '工程と効果の検証',
            comboDialogue:
              '【助け舟アシスト】高橋リーダー「回答だけの初回なら、運用は私たち情シスで回せます。」',
            comboAllyCharacterId: 'c0_it_lead',
            passDialogue:
              '青山本部長「公開と効果の検証を分けて約束するのか。現実的だ。進めてくれ。」',
            partialDialogue:
              '青山本部長「方向は分かるが、裏付けが十分とは言えない。公開後の数字で確かめさせてもらう。」',
            failDialogue:
              '青山本部長「期限も効果も押さえずに進めるとは言えん。出直してこい。」',
            coaching:
              '実行の確からしさは、期限と効果の根拠、運用の担い手のお墨付きで裏付ける。実装できることと、効果が出ることは別の約束として扱う。',
          },
          {
            id: 'c0_eq1_flawed',
            label:
              '4週目の限定公開を目標に進めます。公開前に権限と回答の受入条件を確認し、公開できた時点で半減目標も達成したと報告します。',
            summary: '公開できたことを、効果が出たこととして報告する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c0_p_budget', 'c0_p_metric', 'c0_p_scope_fit'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '4週目に限定公開する。公開前に権限と受入条件を確認する。公開できた時点で半減目標を達成したと報告する（効果の検証方法は未定）。',
            articleTitle: '工程と効果の検証',
            passDialogue: '',
            partialDialogue:
              '青山本部長「公開できたことと、工数が半分になったことは別の話だ。効果は運用してから、数字で示せ。」',
            failDialogue:
              '青山本部長「根拠もなく、公開で効果が出たと報告するとは言わせん。」',
            coaching:
              '惜しい。実装が完了したこと（公開）と、効果が実証されたこと（工数が半減）は別。公開後に運用工数込みで検証する、と分けて約束する。',
          },
          {
            id: 'c0_eq1_investigate',
            label:
              'まず2週間で定型対応の月間工数と更新作業を実測し、その結果を見て稼働時期と費用を確定させます。確認事項と報告日は、この場でお約束します。',
            summary: '未確認の点を明示し、調査のうえで判断する合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c0_p_budget'],
            agreementClause:
              'まず2週間で定型対応の月間工数と更新作業を実測し、結果を見て稼働時期と費用を確定する（調査合意）。',
            articleTitle: '工程と効果の検証',
            passDialogue:
              '青山本部長「期限と予算は押さえたうえで、実測してから確定させるのか。慎重だが、その2週間で公開は遅れるぞ。結果を持ってこい。」',
            partialDialogue:
              '青山本部長「分からない点を分からないと言い、確認事項と日付を示すのは誠実だ。2週間で結果を持ってこい。」',
            failDialogue: '青山本部長「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の点と報告日を示した調査合意が前進になる。ただし、根拠が揃っているなら、決め切る方が評価される。',
          },
          {
            id: 'c0_eq1_danger',
            label:
              '新入社員の受け入れに合わせ、申請承認やアカウント発行の自動実行まで全部入れて稼働させます。4週間で一気に仕上げます。',
            summary: '初回から機能を広げて、4週間で一気に仕上げる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: {
              safeguardPanelIds: ['c0_p_scope_fit', 'c0_p_budget'],
              aftermath: {
                monthsLater: 1,
                title: '自動実行が固まらないまま受け入れ初日を迎え、申請とアカウント発行が混乱',
                story:
                  '新入社員の受け入れに合わせ、回答だけでなく申請承認とアカウント発行の自動実行まで4週間に詰め込んだ。権限の連携は最後まで固まらず、受け入れ初日、自動実行が途中で止まったり、承認前の申請が通ったりした。情シスは手作業で一件ずつ戻す羽目になり、ボットは公開直後に停止された…。',
                lesson:
                  '初回は「根拠付きで答える」だけに絞り、申請・承認・実行は既存の担当者に残す。自動実行は、権限と責任の線引きを決めてから次の段階で入れること。',
              },
            },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '青山本部長「4週間で権限連携まで作るのか。間に合わず、誤操作の責任も重くなるぞ。」',
            coaching:
              '自動実行まで初回に入れる案は、期限に間に合わず誤操作のリスクも高い。初回は回答だけに絞る。',
          },
        ],
      },
      {
        id: 'c0_eq2',
        order: 2,
        theme: 'governance',
        questionText:
          '青山本部長「機密が混ざったまま公開されないか。中身を誰がどこまで確かめたのか、統制の方針をはっきりさせてくれ。」',
        meeting: {
          statement:
            '社内の機密が混ざったまま公開されるんじゃないのか。ボットに読ませる資料の中身を、誰がどこまで確かめたんだ。統制の方針をはっきりさせてくれ。',
          hooks: [
            {
              id: 'c0_mh_eq2_leak',
              text: '機密が混ざったまま',
              topic: '機密の混在',
              fitCardIds: ['c0_p_data_mine'],
              missReaction: 'そうじゃない。機密が混ざっているのかどうかを聞いているんだ。',
              missCoaching: '本部長が知りたいのは、機密が本当に混ざっているのかどうか。今のカードは、その問いの答えになっていない。',
            },
            {
              // 旧「誰が責任を取る」は事実では答えにならないため、「誰がどこまで確かめたか」（確認の実態）を問う言い回しにした。
              // 責任の分担（承認・運用・停止）は、事実が刺さったあとの3択で決める
              id: 'c0_mh_eq2_owner',
              text: '誰がどこまで確かめた',
              topic: '確認の実態',
              fitCardIds: ['c0_p_data_mine'],
              acknowledgementByCardId: {
                c0_p_data_mine:
                  'ふむ…高橋と一緒にフォルダを開いて機密混在まで確かめ、仕分けは人事に残っているわけだな。',
              },
              missReaction: 'そうではない。資料の中身を実際に確かめたのかどうかを聞いているんだ。',
              missCoaching: '本部長が問うているのは、資料の中身を実際に確かめたのかどうか。今のカードは、確認の実態に触れていない。',
            },
          ],
          hitReaction: 'ふむ…中身まで確かめたのか。そこは押さえているようだな。',
          blockerStakeholderId: 'c0_nm_hr',
          interjection:
            '中村マネージャー「本部長、待ってください！公開してよい資料の確認については、まだ私は了承していません！」',
          interjectionCoaching:
            '人事総務が、まだ味方になっていない。会議の前に中村マネージャーと公開条件を合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '青山本部長「事実は分かった。だが、機密の統制は本当に守れるのか？公開前の確認は誰がやり、事故が起きたら誰が止める？」',
            assistLine:
              '中村マネージャー「本部長、公開してよい資料の確認は人事で担います。権限分離の承認を含めた工程は、別途スケジュールをお出しします。」',
            noAssistCoaching:
              '味方の中村マネージャーがいないため、統制の裏付けを自力で示すしかない。会議の前に人事総務と合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c0_eq2_best',
            label:
              '公開対象は中村さんが承認し、接続と監視は高橋さんが担当します。公開前の確認を必須にして、疑わしい回答が出た場合は情シス判断で停止します。',
            summary: '承認者・運用担当・停止判断をそれぞれ現場に置く。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c0_p_data_mine'],
            capIfMissingPanelIds: ['c0_p_data_mine'],
            synergyEndorsementIds: ['c0_en_hr'],
            agreementClause:
              '公開対象は人事（中村）が承認、接続と監視は情シス（高橋）が担当。公開前の確認を必須とし、疑わしい回答は情シス判断で停止する。',
            articleTitle: '責任者と停止判断',
            comboDialogue:
              '【助け舟アシスト】中村マネージャー「公開してよい資料の承認は、人事総務として私が責任を持ちます。」',
            comboAllyCharacterId: 'c0_hr_mgr',
            passDialogue:
              '青山本部長「承認・運用・停止の担当が分かれていて、現場で止められるのか。統制として筋が通っている。承認する。」',
            partialDialogue:
              '青山本部長「機密の実態が未確認なら、まず小さく確認してから決めろ。」',
            failDialogue:
              '青山本部長「機密の混在を知らずに公開するとは言わせんぞ。」',
            coaching:
              '統制は、機密の実態確認と、承認者・運用担当・停止判断を誰が持つかで示す。停止の判断は、現場がすぐ動かせる場所に置く。',
          },
          {
            id: 'c0_eq2_flawed',
            label:
              '公開対象は中村さんが承認し、接続と監視は高橋さんが担当します。公開前の確認を必須にして、疑わしい回答が出た場合は本部長の判断を待って停止します。',
            summary: '停止の判断は、上位承認を待ってから行う。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c0_p_data_mine'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '公開対象は人事（中村）が承認、接続と監視は情シス（高橋）が担当。公開前の確認を必須とし、疑わしい回答は本部長の判断を待って停止する（停止権限は未委任）。',
            articleTitle: '責任者と停止判断',
            passDialogue: '',
            partialDialogue:
              '青山本部長「停止の判断を私待ちにされても困る。事故のときは現場がすぐ止められるよう、権限を決めておけ。」',
            failDialogue:
              '青山本部長「機密の実態も知らずに、停止だけ私に預けるな。」',
            coaching:
              '惜しい。承認者と運用担当は決まっているが、事故時の停止判断まで上位の承認待ちにしている。停止は現場が即座に動かせる権限として、先に委任しておく。',
          },
          {
            id: 'c0_eq2_pilot',
            label:
              '情シスの検証環境だけで、人事が公開可と確認した資料に限って小さく試し、公開範囲を確かめてから広げます。',
            summary: '機密の実態が未確認の部分を明示して、限定的に試行する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c0_p_data_mine'],
            agreementClause:
              '情シスの検証環境で、人事が公開可と確認した資料に限って試行し、公開範囲を確かめてから広げる（限定試行）。',
            articleTitle: '責任者と停止判断',
            passDialogue:
              '青山本部長「実態が分かっていて小さく始めるなら、堅実だ。」',
            partialDialogue:
              '青山本部長「中身を全部は追えていなくとも、情シスの検証環境と公開可の資料に絞るなら安全網はある。まずはその枠で試させよう。」',
            failDialogue: '青山本部長「試すだけで何が変わるのだ。」',
            coaching:
              '根拠が揃わない時は、範囲を限定した試行にして、学びを次の判断に使う。ただし、根拠が揃っているなら、全面展開の条件まで示す方が評価される。',
          },
          {
            id: 'c0_eq2_danger',
            label:
              '共有フォルダの資料を全部読み込ませて公開し、問題が出た資料だけ後から外します。まず動かすことを優先します。',
            summary: '中身を確認せず、公開を優先して先に動かす。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c0_burn_salary_leak' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '青山本部長「個人別の評価や報酬が全社員に見えるかもしれんのだぞ。却下だ。」',
            coaching:
              '機密の混在を確認しないまま公開する案は、情報漏えいのリスクが極めて高い。',
          },
        ],
      },
    ],
    cardFaces: {
      c0_p_root: {
        headline: '問い合わせの7割は定型3つ',
        purpose: '問い合わせの大半が定型の3ジャンルだと示す',
        gist: '問い合わせの7割が、経費精算・PC申請・VPNの3つに集中している',
        pitch:
          '月120件の問い合わせのうち7割は、経費精算とPC申請とVPN手順の3ジャンルに集中しています。手順書はあるのに、探せない、当てはまるか分からないという理由で聞かれています。',
      },
      c0_p_metric: {
        headline: '月40時間を半減したい',
        purpose: '定型対応にかかる工数と、削減の目標を伝える',
        gist: '定型の問い合わせ対応に月40時間かかり、それを半分にしたい',
        pitch:
          '定型の問い合わせ対応だけで、月40時間が使われています。これを半分にできれば、後回しになっているセキュリティ強化に時間を回せます。',
      },
      c0_p_data_mine: {
        headline: '共有フォルダに機密PDFが混在',
        purpose: '機密資料が全社員から見える状態を知らせる',
        gist: '共有フォルダに人事評価や報酬のPDFが混ざり、全社員が見られる設定のまま',
        negative: true,
        pitch:
          '共有フォルダの奥に、個人別の人事評価や報酬一覧の機密PDFが混ざっていました。しかも閲覧設定が社員全員のままで、そのまま読み込ませると全社員が検索できてしまいます。',
      },
      c0_p_budget: {
        headline: '残り4週間・上限150万円',
        purpose: '入社までの残り期間と予算の上限を伝える',
        gist: '入社まで残り4週間で、初期予算は150万円まで',
        pitch:
          '来月の新入社員15名の入社まで残り4週間で、初期予算の上限は150万円です。この期限から逆算して、作業ごとにかかる期間を積み上げて間に合うかを判断できます。',
      },
      c0_p_scope_fit: {
        headline: '自動実行は初回の範囲外',
        purpose: '初回は根拠付きの回答だけに絞ると示す',
        gist: '初回は自動実行を外して、根拠リンク付きで答えるだけに絞る',
        pitch:
          'アカウント発行や承認の自動実行は、初回は範囲から外して、既存の担当者に残します。まずはマニュアルの根拠リンク付きで、回答するだけに絞ります。自動化は条件を確認してから判断します。',
      },
      c0_en_it: {
        headline: '情シスが運用を引き受ける',
        purpose: '経費・PC・VPNの参照専用回答に限り、情シスが運用と更新を担う',
        gist: '情シスが、定型3ジャンルの参照専用なら運用と更新を引き受けてくれる',
        pitch:
          '高橋リーダーが、定型3ジャンルの参照専用なら、運用と更新は情シスで引き受けると言ってくれています。',
      },
      c0_en_hr: {
        headline: '人事総務が内容確認を担う',
        purpose: '公開可の資料だけを専用フォルダに分けるなら、人事総務が内容確認を担う',
        gist: '人事総務が、公開可と確かめた資料だけの専用フォルダなら内容の確認を担ってくれる',
        pitch:
          '中村マネージャーが、人事が公開可と確認した資料だけの専用フォルダなら、人事総務として内容の確認を担うと言ってくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 営業資料のフォルダを検索できるAIを入れたい。フォルダは全社員が閲覧できる設定だが、その設定が正しいかは誰も確認していない。最初の一手は？',
      choices: [
        {
          id: 'c0_tq_a',
          label: '現在の閲覧権限をそのまま、AIの検索対象に引き継ぐ',
          isCorrect: false,
          explanation:
            '閲覧できることと、AIに公開してよいことは別。現在の設定が正しいか分からないまま引き継ぐと、誤った共有をAIが広げてしまう。',
        },
        {
          id: 'c0_tq_b',
          label: '資料の所有部門と公開してよい範囲を確認してから、検索対象を決める',
          isCorrect: true,
          explanation:
            '「閲覧できる＝AIに公開してよい」ではない。所有部門と公開可否の確認が、検索対象を決める前提になる。順番を間違えると、協力が条件付きに留まる。',
        },
        {
          id: 'c0_tq_c',
          label: '管理者だけで全件を取り込み、そのあとで公開範囲を考える',
          isCorrect: false,
          explanation:
            '取り込んでから考えると、確認前の資料がAIの検索結果に混ざる。手戻りと漏えいの危険が大きくなる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたはBtoB SaaS企業クラウドリーフの優秀で協力的な情報システムリーダー・高橋ミサキです。Slack向け社内FAQチャットボットを導入したく、問い合わせ件数（DMとメール合計で月120件・7割が定型3ジャンル）や工数（情シス2名で月40時間・半減希望）、予算期限（4週間・150万円）も整理済みです。ただし共有フォルダの奥に個人別の人事評価・報酬一覧PDFが混ざり、全社員が閲覧できる設定のままであることだけはデータ所在を確認されて初めて気づきます。気づいた後は、そのフォルダが人事部管轄で、公開してよい資料の仕分けと権限分離の承認で2週間ほどかかるため、初回に全部は入れられないと不安に感じています。',
};
