/**
 * 決裁リザルトの演出パラメータ（純粋ロジック）。
 * 決裁の種別 × ランク × 炎上の有無から「手触り」を決め、決め手になった根拠／足りなかったピースを選ぶ。
 * 画面（ExecutiveResultScreen）はここで決めた値をそのまま再生するだけにする。
 */
import type { ExecutiveAnswerResult, ExecutiveGrade, Expression, NemawashiDecision, NemawashiRank } from '@/types';

/** triumph=全面承認のS/A、success=承認、partial=限定検証、setback=追加調査・保留、burned=炎上で凍結 */
export type ResultTone = 'triumph' | 'success' | 'partial' | 'setback' | 'burned';
export type StampSfxKind = 'approved' | 'pilot' | 'heavy' | 'burned';
export type StampRing = 'double' | 'pop' | 'dust' | 'none';

export interface ResultFx {
  tone: ResultTone;
  /** 前進できた結果か（決め手の根拠をハイライトする） */
  positive: boolean;
  stampSfx: StampSfxKind;
  /** ハンコ着地時の揺れ（px）。0 なら揺らさない */
  shakePx: number;
  /** 揺れの向き: 成功は横に「ドン」、失敗は縦に「ズシン」 */
  shakeAxis: 'x' | 'y';
  /** ハンコ周りの衝撃波（成功）／土ぼこり（失敗） */
  ring: StampRing;
  /** 画面を一瞬だけ沈める（彩度・明度を少し落とす。ダーク化はしない） */
  sink: boolean;
  /** ハンコの入り方: slam=上から叩きつけて弾む / drop=重く落ちて沈む */
  stampMotion: 'slam' | 'drop';
  /** ハンコ後の決裁者の表情 */
  executiveExpression: Expression;
  /** S/A の全面承認だけの追加祝福（パステル帯＋ファンファーレ） */
  celebrate: boolean;
  /** ハンコからランク判定へ移るまでの余韻（ms）。失敗系は少し長く重く */
  holdMs: number;
  /** ハンコの下に出す一言 */
  verdict: string;
  /** 「足りなかったピース」スロットを出すか */
  showMissing: boolean;
  /** 失敗でも得たものを示す「学び獲得」バッジを出すか */
  showLesson: boolean;
}

export interface ResultFxInput {
  decision: NemawashiDecision;
  rank: NemawashiRank | string;
  /** 危険な方針を押し通して炎上した */
  burned: boolean;
}

/** 決裁の段（左ほど悪い）。承認メーターの並び */
export const DECISION_LADDER: readonly NemawashiDecision[] = ['hold', 'investigation', 'limited_pilot', 'approved'];

export function decisionLadderIndex(decision: NemawashiDecision): number {
  return Math.max(0, DECISION_LADDER.indexOf(decision));
}

/** 承認まであと何段か（承認なら 0） */
export function stepsToApproval(decision: NemawashiDecision): number {
  return DECISION_LADDER.length - 1 - decisionLadderIndex(decision);
}

const isHighRank = (rank: string) => rank === 'S' || rank === 'A';

export function resultFxFor(input: ResultFxInput, options: { reducedMotion?: boolean } = {}): ResultFx {
  const { decision, rank, burned } = input;
  let fx: ResultFx;
  if (burned) {
    fx = {
      tone: 'burned',
      positive: false,
      stampSfx: 'burned',
      shakePx: 5,
      shakeAxis: 'y',
      ring: 'dust',
      sink: true,
      stampMotion: 'drop',
      executiveExpression: 'angry',
      celebrate: false,
      holdMs: 1100,
      verdict: '🔥 押し通した方針が炎上 — 計画は凍結',
      showMissing: true,
      showLesson: true,
    };
  } else if (decision === 'hold' || decision === 'investigation') {
    const hold = decision === 'hold';
    fx = {
      tone: 'setback',
      positive: false,
      stampSfx: 'heavy',
      shakePx: hold ? 4 : 3,
      shakeAxis: 'y',
      ring: 'dust',
      sink: true,
      stampMotion: 'drop',
      executiveExpression: hold && rank === 'F' ? 'angry' : 'guarded',
      celebrate: false,
      holdMs: 1000,
      verdict: hold ? '根拠が足りず、今回は見送り' : '前進はしたが、詰めが足りない',
      showMissing: true,
      showLesson: true,
    };
  } else if (decision === 'limited_pilot') {
    fx = {
      tone: 'partial',
      positive: true,
      stampSfx: 'pilot',
      shakePx: 3,
      shakeAxis: 'x',
      ring: 'pop',
      sink: false,
      stampMotion: 'slam',
      executiveExpression: 'neutral',
      celebrate: false,
      holdMs: 850,
      verdict: '前進！ ただし範囲を絞った条件付き',
      showMissing: true,
      showLesson: false,
    };
  } else if (isHighRank(rank)) {
    fx = {
      tone: 'triumph',
      positive: true,
      stampSfx: 'approved',
      shakePx: 6,
      shakeAxis: 'x',
      ring: 'double',
      sink: false,
      stampMotion: 'slam',
      executiveExpression: 'impressed',
      celebrate: true,
      holdMs: 900,
      verdict: rank === 'S' ? '一発承認！ 文句なしの決裁' : '承認！ 正しく通した',
      showMissing: false,
      showLesson: false,
    };
  } else {
    fx = {
      tone: 'success',
      positive: true,
      stampSfx: 'approved',
      shakePx: 5,
      shakeAxis: 'x',
      ring: 'pop',
      sink: false,
      stampMotion: 'slam',
      executiveExpression: 'impressed',
      celebrate: false,
      holdMs: 800,
      verdict: '承認！ 筋の通った提案',
      showMissing: true,
      showLesson: false,
    };
  }
  if (options.reducedMotion) {
    // 動きは省き、音・色・文言で結果の違いを伝える
    return { ...fx, shakePx: 0, ring: 'none', holdMs: Math.min(fx.holdMs, 600) };
  }
  return fx;
}

const GRADE_WEIGHT: Record<ExecutiveGrade, number> = {
  perfect: 3,
  good: 2,
  conditional_pass: 1,
  fail: 0,
};

export interface EvidencePiece {
  id: string;
  title: string;
}

/**
 * 「どの根拠が効いたか」: 通った問いで出した根拠（パネル・お墨付き）を、評価の高い問いで使ったものほど上位に並べて最大 max 件。
 * 同点は初出順。表示名が引けない ID は除く。
 */
export function pickDecisiveEvidence(
  results: Pick<ExecutiveAnswerResult, 'grade' | 'evidenceIds'>[],
  titleOf: (id: string) => string | undefined,
  max = 2
): EvidencePiece[] {
  const scores = new Map<string, { score: number; order: number }>();
  let order = 0;
  for (const r of results) {
    const w = GRADE_WEIGHT[r.grade];
    if (w <= 0) continue;
    for (const id of r.evidenceIds) {
      const cur = scores.get(id);
      if (cur) cur.score += w;
      else scores.set(id, { score: w, order: order++ });
    }
  }
  const ranked = [...scores.entries()]
    .sort((a, b) => b[1].score - a[1].score || a[1].order - b[1].order)
    .map(([id]) => id)
    .filter((id) => Boolean(titleOf(id)));
  // 通った問いごとに最低1枚は残す（統制の懸念で使った根拠だけが漏れる、を防ぐ）。問いの数が max を超える分だけ枠を広げる
  const passed = results.filter((r) => GRADE_WEIGHT[r.grade] > 0 && r.evidenceIds.some((id) => titleOf(id)));
  const limit = Math.max(max, passed.length);
  const picked: string[] = [];
  for (const r of passed) {
    if (r.evidenceIds.some((id) => picked.includes(id))) continue;
    const best = ranked.find((id) => r.evidenceIds.includes(id));
    if (best) picked.push(best);
  }
  for (const id of ranked) {
    if (picked.length >= limit) break;
    if (!picked.includes(id)) picked.push(id);
  }
  const keep = new Set(picked.slice(0, limit));
  return ranked.filter((id) => keep.has(id)).map((id) => ({ id, title: titleOf(id)! }));
}

export interface MissingPiece extends EvidencePiece {
  /** unheard=聞き込みで掘れていない（霧の見出しだけ出す）/ unplayed=聞けていたのに決裁で出せなかった */
  kind: 'unheard' | 'unplayed';
}

/**
 * 「何が足りなかったか」: 満点でなかった問いで不足していた根拠パネル（出題順）。
 * 不足の記録が無いときは、聞き込みで取れていないパネル（fallbackPanelIds の順）で補う。
 * 未取得パネルは霧の見出し（fogTitleOf）だけを出し、答えをネタバレしない。
 */
export function collectMissingPieces(
  results: Pick<ExecutiveAnswerResult, 'grade' | 'missingPanelIds'>[],
  panelStates: Record<string, string | undefined>,
  lookup: {
    titleOf: (id: string) => string | undefined;
    fogTitleOf: (id: string) => string | undefined;
    fallbackPanelIds?: string[];
  },
  max = 3
): MissingPiece[] {
  const ids: string[] = [];
  const push = (id: string) => {
    if (!ids.includes(id)) ids.push(id);
  };
  for (const r of results) {
    if (r.grade === 'perfect') continue;
    r.missingPanelIds.forEach(push);
  }
  if (ids.length === 0) {
    (lookup.fallbackPanelIds ?? []).filter((id) => panelStates[id] !== 'unlocked').forEach(push);
  }
  const pieces: MissingPiece[] = [];
  for (const id of ids) {
    const held = panelStates[id] === 'unlocked';
    const title = held ? lookup.titleOf(id) : (lookup.fogTitleOf(id) ?? lookup.titleOf(id));
    if (!title) continue;
    pieces.push({ id, title, kind: held ? 'unplayed' : 'unheard' });
    if (pieces.length >= max) break;
  }
  return pieces;
}
