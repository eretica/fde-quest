import type { LevelRule } from '@/types';

/**
 * FDEレベル（称号・成長記録のみ。ADR-0016）
 * - レベルはカード解放・持ち込み枠に影響しない。案件のカードはすべて持ち込む
 * - deckCapacity は旧仕様（持ち込みデッキ枠）の名残。旧セーブ互換のため値だけ残し、ゲームでは使わない
 * - 手札は常時オープン。inspireWhen 付きの特化カードは商談中の💡ひらめきで手札へ飛び込む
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
