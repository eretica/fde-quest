export const APP_META = {
  title: 'FDEクエスト',
  subtitle: '〜フワフワ現場の要件発掘〜',
  fullTitle: 'FDEクエスト 〜フワフワ現場の要件発掘〜',
  tagline:
    'クライアントの“ふわっと相談”から真の要件と地雷を暴き、刺さる提案で決裁者を論破せよ！',
  version: '0.1.0-mvp',
  storageKey: 'fde-quest-progress-v1',
  shareHashtags: ['#FDEクエスト', '#要件定義ゲーム'],
} as const;

export type AppMeta = typeof APP_META;
