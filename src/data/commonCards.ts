import type { SkillCard } from '@/types';

/**
 * 全案件共通の基礎FDEスキルカード（全4枚・すべてLv1初期解放）
 */
export const COMMON_CARDS: SkillCard[] = [
  {
    id: 'card_concrete',
    name: '数字・頻度を聞く',
    shortName: '数字・頻度',
    scope: 'common',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「すごく大変」「すぐやりたい」などの曖昧な表現を、件数・時間・金額・割合などの定量的事実に変換する基礎カード。連続使用すると尋問疲れで信頼低下（-8）。',
    effectSummary: '曖昧な表現を件数・時間・割合などの定量事実へ掘り下げる',
    actionPreview:
      '件数・時間・頻度・規模などの定量事実を確認します（連続使用は尋問疲れ）。',
    exampleUtterance:
      'ちなみに『すごく時間がかかる』とのことですが、1件あたり何分くらい、週に何件ほど発生していますか？',
    icon: 'Search',
    asksSlot: 'volume',
    comboGroup: 'discovery',
  },
  {
    id: 'card_why_now',
    name: '目的・成功条件を聞く',
    shortName: '目的・成功条件',
    scope: 'common',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '表面的な「AI導入」の裏にある本当の目的・解決したい事業課題・成功のゴール（KPI）を引き出す。',
    effectSummary: 'プロジェクトの真の目的・優先度・KPIの輪郭を掴む',
    actionPreview:
      '何のために導入し、何がどうなれば成功と言えるのか（事業上のゴール・KPI）を尋ねます。',
    exampleUtterance:
      '今回の導入で一番解決したい課題と、何がどう改善できたら「成功」と言えるか、ゴールのイメージを教えていただけますか？',
    icon: 'Target',
    asksSlot: 'goal',
    comboGroup: 'business',
  },
  {
    id: 'card_budget_deadline',
    name: '予算と期限は？',
    shortName: '予算と期限',
    scope: 'common',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      'スコープ設計の大前提となる予算上限・必達マイルストーン・承認スケジュールを明確化する。',
    effectSummary: '予算・期限・承認ゲートなどの制約パネルを解放',
    actionPreview:
      'いつまでに何が必要か、初期の予算上限や必須の審査期間を確認します。',
    exampleUtterance:
      '本番移行や役員会のゴールから逆算すると、初期フェーズの予算上限と必達スケジュールはどのあたりでしょう？',
    icon: 'CalendarClock',
    asksSlot: 'budget_deadline',
    comboGroup: 'constraint',
  },
  {
    id: 'card_summarize',
    name: '整理・合意形成',
    shortName: '整理・合意',
    scope: 'common',
    category: 'rapport_struct',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      'ここまでの確認内容を整理し、引き出した手がかり（輪郭・hinted）を要件・前提として言語化して握る。新発見が2件以上溜まった節目の中間整理で信頼も高まる。何も聞いていない開幕・連打は逆効果！',
    effectSummary: '輪郭(hinted)を整理して前提として確定／新発見2件以上の節目で信頼+12（開幕・連打NG）',
    actionPreview:
      'ここまでの確認を整理し、輪郭が出た話題を要件・前提として合意（確定）します。節目の中間整理は信頼UPにも。',
    exampleUtterance:
      'ここまでのお話を整理させてください。一番のボトルネックと優先条件は〇〇という前提で進めてよろしいでしょうか？',
    icon: 'ClipboardCheck',
    condition: {
      prefersHintedTarget: true,
    },
    canUseWithoutTarget: true,
    defaultTrustDelta: 12,
    asksSlot: 'align',
    comboGroup: 'rapport',
  },
];

/**
 * 新体系「共通5型（シチュエーションタグ付き）」。
 * 旧4枚（COMMON_CARDS）とはIDを分け、V2を参照する案件（現状 case00_tutorial のみ）だけで使う段階移行用セット。
 * - 役割: 中身（何が起きているか）→ 数字（どれくらいか）→ 目的（何を守るか）→ 条件（何ならできるか）→ 整理（認識を揃える）
 * - situationTags はカード表面にだけ表示する（発言側に正解タグは出さない）
 */
export const COMMON_CARDS_V2: SkillCard[] = [
  {
    id: 'card_details',
    name: '中身・具体例を聞く',
    shortName: '中身・具体例',
    scope: 'common',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '曖昧な言葉の裏で「実際に何が起きているか」を、直近の1件や多い順の例で具体化する。数字を聞く前に、まず中身を知るための基礎カード。',
    effectSummary: '曖昧な内容を、直近の1件・代表例・多い順の内訳で具体化する',
    actionPreview:
      '直近の1件を最初から辿ってもらい、代表的な例や多い順の中身を確認します。',
    exampleUtterance:
      '最近あった1件を、最初から順に教えていただけますか？ 多いものを挙げると、どんな内容でしょう？',
    icon: 'Search',
    situationTags: ['曖昧な内容', '業務が見えない'],
    asksSlot: 'details',
    comboGroup: 'discovery',
  },
  {
    id: 'card_volume',
    name: '数字・工数を聞く',
    shortName: '数字・工数',
    scope: 'common',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「多い」「大変」を件数・時間・割合に変換して、現状の大きさを測る。論点が違えば続けて使ってOK。同じ発言に重ねて聞くと詰問に聞こえて信頼低下（-8）。',
    effectSummary: '多い・大変を件数・工数・割合などの数字で測る',
    actionPreview:
      '月何件・1件何分・何人で対応しているかなど、現状の規模を数字で確認します（同じ発言への重ね聞きは詰問に聞こえます）。',
    exampleUtterance:
      '月に何件くらいで、1件あたり何分くらいかかっていますか？',
    icon: 'BarChart3',
    situationTags: ['多い・大変', '規模が不明'],
    asksSlot: 'volume',
    comboGroup: 'discovery',
  },
  {
    id: 'card_goal',
    name: '目的・成功条件を聞く',
    shortName: '目的・成功条件',
    scope: 'common',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '手段（AI導入）の先にある、守りたい成果・KPI・成功の基準を聞き出す。何を優先し、何を諦めてよいかを決める軸になる。',
    effectSummary: '守りたい成果・KPI・成功の基準を知る',
    actionPreview:
      '何のために行い、何がどう変われば成功と言えるのか（成果・KPI）を確認します。',
    exampleUtterance:
      '何がどう変われば、今回は成功だったと言えますか？',
    icon: 'Target',
    situationTags: ['手段が先行', '優先度が不明'],
    asksSlot: 'goal',
    comboGroup: 'business',
  },
  {
    id: 'card_conditions',
    name: '予算・期限・承認を聞く',
    shortName: '予算・期限・承認',
    scope: 'common',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '実現できる範囲を決める予算上限・必達日・承認者（決める人）と審査の流れを押さえる。',
    effectSummary: '予算・期限・承認者などの実行条件を確認する',
    actionPreview:
      '予算の上限、必達の日付、誰がいつ承認するのかを確認します。',
    exampleUtterance:
      '予算の上限と必達の日付、それから最終的に承認される方を教えていただけますか？',
    icon: 'CalendarClock',
    situationTags: ['実行条件が不明', '決める人が不明'],
    asksSlot: 'budget_deadline',
    comboGroup: 'constraint',
  },
  {
    id: 'card_align',
    name: '整理・合意形成',
    shortName: '整理・合意',
    scope: 'common',
    category: 'rapport_struct',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      'ここまでに聞いた事実と判断を言葉にして揃える。輪郭（hinted）が出た話題を前提として握る。新発見が2件以上溜まった節目の中間整理で信頼も高まる。何も聞いていない開幕・連打は逆効果！',
    effectSummary: '輪郭(hinted)を整理して前提として確定／新発見2件以上の節目で信頼+12（開幕・連打NG）',
    actionPreview:
      'ここまでの確認を整理し、輪郭が出た話題を前提として合意（確定）します。節目の中間整理は信頼UPにも。',
    exampleUtterance:
      'ここまでの理解は、こちらで合っていますか？ 違う点があれば教えてください。',
    icon: 'ClipboardCheck',
    situationTags: ['情報が増えた', '認識が分かれた'],
    condition: {
      prefersHintedTarget: true,
    },
    canUseWithoutTarget: true,
    defaultTrustDelta: 12,
    asksSlot: 'align',
    comboGroup: 'rapport',
  },
];

/** 全共通カード（旧4枚＋新5型）。カード解決・検証・図鑑用 */
export const ALL_COMMON_CARDS: SkillCard[] = [...COMMON_CARDS, ...COMMON_CARDS_V2];

export const COMMON_CARDS_BY_ID: Record<string, SkillCard> = Object.fromEntries(
  ALL_COMMON_CARDS.map((card) => [card.id, card])
);

/** 旧4枚セットのID（case01〜case07が参照） */
export const COMMON_CARD_IDS: string[] = COMMON_CARDS.map((card) => card.id);

/** 新5型セットのID（case00_tutorial が参照） */
export const COMMON_CARD_IDS_V2: string[] = COMMON_CARDS_V2.map((card) => card.id);

/** 「数字を聞く」系カード（連続使用で尋問疲れ）のID */
export const VOLUME_CARD_IDS: readonly string[] = ['card_concrete', 'card_volume'];

/** 「整理・合意形成」系の共通カードID */
export const SUMMARIZE_CARD_IDS: readonly string[] = ['card_summarize', 'card_align'];
