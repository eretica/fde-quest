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
    comboGroup: 'discovery',
  },
  {
    id: 'card_why_now',
    name: '目的とゴールは？',
    shortName: '目的・ゴール',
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
    comboGroup: 'rapport',
  },
];

export const COMMON_CARDS_BY_ID: Record<string, SkillCard> = Object.fromEntries(
  COMMON_CARDS.map((card) => [card.id, card])
);

export const COMMON_CARD_IDS: string[] = COMMON_CARDS.map((card) => card.id);
