import type { SkillCard } from '@/types';

/**
 * キャリブレーション用ミニ案件（cal_mini）特化カード（全2枚）
 * Judge の校正専用フィクスチャ。実シナリオと同構造の軽量版。
 */
export const CAL_MINI_CARDS: SkillCard[] = [
  {
    id: 'cal_sample_check',
    name: '請求書サンプル確認',
    shortName: 'サンプル確認',
    scope: 'case',
    caseId: 'cal_mini',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description: '実際に処理している請求書のサンプルを見せてもらい、形式や混在の有無を確認する。',
    effectSummary: '請求書の形式混在と読み取りリスクを確認',
    actionPreview: '実際の請求書サンプルを見せてもらい、形式の混在がないか点検します。',
    exampleUtterance: '普段処理されている請求書を何枚か見せていただけますか？ 形式がバラバラのものはありますか？',
    icon: 'Database',
    comboGroup: 'data',
  },
  {
    id: 'cal_ai_need',
    name: 'それ本当にAI要ります？',
    shortName: 'AI要否確認',
    scope: 'case',
    caseId: 'cal_mini',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description: '【ハイリスク技】「その課題は本当にAIで解くべきか？」を問い直す。根拠を掴んでから使うと安全。',
    effectSummary: '根拠ありでAI適用範囲を絞れる／根拠なしは信頼-12',
    actionPreview: '「定型処理ならルールベースで足りるのでは？」とAI導入の要否そのものにツッコミます。',
    exampleUtterance: '請求書の大半が定型なら、AIではなくルール設定だけで済む部分も多いのでは？',
    icon: 'Zap',
    condition: { requiresEvidenceForSafeUse: true, unsafeTrustPenalty: -12 },
    comboGroup: 'tech',
  },
];
