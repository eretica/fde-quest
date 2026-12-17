/**
 * 決裁バトルの進行帯（手札トレイの位置に出す「次の懸念へ」）の状態を決める純関数。
 * 判定・スコアには関与しない（UI の導線だけ）。
 */

export type BossProgressKind = 'risk' | 'next' | 'final';

export interface BossProgress {
  /** risk: 念押し（再確認3択）待ちの懸念へ戻る／next: 未回答の懸念へ／final: 全件決着、最終決裁へ */
  kind: BossProgressKind;
  /** 主操作で進む懸念（final では undefined） */
  primaryKey?: string;
  /** 「別の懸念から答える」で選べる残り（primaryKey を除く） */
  others: string[];
}

/**
 * @param questionIds 懸念の並び（案件の定義順）
 * @param resultIds 結果配列に入っている懸念（念押し待ちも含む）
 * @param pendingRiskId 念押し（再確認3択）の回答待ち。結果配列にあっても未決着として扱う
 * @param currentId いま表示している懸念
 */
export function computeBossProgress(
  questionIds: readonly string[],
  resultIds: readonly string[],
  pendingRiskId: string | null | undefined,
  currentId: string
): BossProgress {
  // 念押し待ちは最優先で戻る（候補ゼロでも全件完了とはみなさない）
  if (pendingRiskId) {
    return { kind: 'risk', primaryKey: pendingRiskId, others: [] };
  }
  const start = Math.max(0, questionIds.indexOf(currentId));
  const ring: string[] = [];
  for (let i = 1; i <= questionIds.length; i += 1) {
    const id = questionIds[(start + i) % questionIds.length];
    if (id !== undefined && id !== currentId && !resultIds.includes(id) && !ring.includes(id)) ring.push(id);
  }
  // 現在の懸念自体が未回答なら（通常は進行帯を出さないが）候補の先頭に置く
  if (!resultIds.includes(currentId) && questionIds.includes(currentId)) ring.unshift(currentId);
  const [primaryKey, ...others] = ring;
  if (!primaryKey) return { kind: 'final', others: [] };
  return { kind: 'next', primaryKey, others };
}

/** 決裁者が次の問いを予告する台詞（決着の良し悪しには触れない＝一律に「納得した」と言わせない） */
export function bossPreviewLine(progress: BossProgress, labelOf: (key: string) => string): string {
  if (progress.kind === 'final') return 'これで、こちらの確認事項は一通り聞いた。最終的な判断に移ろう。';
  const label = progress.primaryKey ? labelOf(progress.primaryKey) : '';
  if (progress.kind === 'risk') return `まだ答えを聞いていない点がある。${label}の念押しに戻ろう。`;
  return `では次に、${label}を確認したい。`;
}
