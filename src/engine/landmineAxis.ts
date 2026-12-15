/**
 * 「地雷回避力」軸の共通補正。
 * 選んだ提案が危険案（地雷に触れた）なら、取りこぼしや味方の数が良くても高得点にしない。
 */
export const DANGEROUS_LANDMINE_AXIS_CAP = 40;

export function capLandmineAvoidance(value: number, touchedLandmine: boolean): number {
  return touchedLandmine ? Math.min(value, DANGEROUS_LANDMINE_AXIS_CAP) : value;
}

/** 根回し経路の地雷回避軸: 味方にした部長の割合。危険案を採用した場合は上限を掛ける */
export function nemawashiLandmineAvoidance(
  alliedCount: number,
  stakeholderCount: number,
  executiveResults: ReadonlyArray<{ isDangerous: boolean }>
): number {
  return capLandmineAvoidance(
    Math.round((alliedCount / Math.max(stakeholderCount, 1)) * 100),
    executiveResults.some((r) => r.isDangerous)
  );
}
