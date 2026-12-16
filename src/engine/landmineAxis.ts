/**
 * 「地雷回避力」軸の共通補正。
 * 選んだ提案が危険案（地雷に触れた）なら、取りこぼしや味方の数が良くても高得点にしない。
 */
export const DANGEROUS_LANDMINE_AXIS_CAP = 40;

export function capLandmineAvoidance(value: number, touchedLandmine: boolean): number {
  return touchedLandmine ? Math.min(value, DANGEROUS_LANDMINE_AXIS_CAP) : value;
}

/**
 * 危険な方針の帰結ごとの地雷回避軸の上限。回避（立ち止まって取り下げ）が最も高く、炎上が最も低い。
 * いずれも DANGEROUS_LANDMINE_AXIS_CAP 以下（危険案を出した事実は残る）。再確認の記録がなければ従来どおり共通上限。
 */
export const RISK_OUTCOME_LANDMINE_CAP = { avoided: DANGEROUS_LANDMINE_AXIS_CAP, mitigated: 25, burned: 10 } as const;

/** 根回し経路の地雷回避軸: 味方にした部長の割合。危険案を採用した場合は上限を掛け、炎上・軽減はさらに下げる */
export function nemawashiLandmineAvoidance(
  alliedCount: number,
  stakeholderCount: number,
  executiveResults: ReadonlyArray<{ isDangerous: boolean; riskRecheck?: { outcome: keyof typeof RISK_OUTCOME_LANDMINE_CAP } }>
): number {
  const base = capLandmineAvoidance(
    Math.round((alliedCount / Math.max(stakeholderCount, 1)) * 100),
    executiveResults.some((r) => r.isDangerous)
  );
  const caps = executiveResults.flatMap((r) => (r.riskRecheck ? [RISK_OUTCOME_LANDMINE_CAP[r.riskRecheck.outcome]] : []));
  return caps.length > 0 ? Math.min(base, ...caps) : base;
}
