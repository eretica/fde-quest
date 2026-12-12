import type { LevelRule } from '@/types';

/**
 * FDEレベルアップ＆持ち込みデッキ枠ルール
 * - deckCapacity: 案件に持ち込めるデッキ枠（Lv1=6 → Lv2=7 → Lv3=8 → Lv4=9 → Lv5=10）
 * - 手札は常時オープン。inspireWhen 付きの上位特化カードは商談中の💡ひらめきで手札へ飛び込む
 */
export const LEVEL_RULES: LevelRule[] = [
  {
    level: 1,
    requiredExp: 0,
    title: '見習いFDE',
    deckCapacity: 6,
  },
  {
    level: 2,
    requiredExp: 80,
    title: '現場ディスカバリー担当',
    deckCapacity: 7,
  },
  {
    level: 3,
    requiredExp: 200,
    title: 'アーキテクトFDE',
    deckCapacity: 8,
  },
  {
    level: 4,
    requiredExp: 360,
    title: 'プリンシパルFDE',
    deckCapacity: 9,
  },
  {
    level: 5,
    requiredExp: 550,
    title: '伝説の現場突破FDE',
    deckCapacity: 10,
  },
];
