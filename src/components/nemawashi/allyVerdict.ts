/**
 * 仲間集め（部長との相談）の「進め方の3択」の結果を、決裁バトルと同じ形の「手応え」＋「総評」に言い換える純関数（表示専用）。
 * 判定・スコア・ステータスには関与しない。エンジンが返した結果（到達した態度・打ち切り・コーチング）を人の言葉にするだけ。
 *
 * ネタバレ方針:
 * - 手応えは「相手の態度がどうなったか」（協力／条件付き／保留／打ち切り）だけで決める。選んだ選択肢の良し悪しは言わない
 *   （同じ「条件付き」でも、選んだ案のせいか根拠不足かは区別して見せない）。
 * - 根拠の名前は、エンジンのコーチングがすでに挙げている「足りなかった根拠」だけを使う。
 * - コーチングは「次に活かす」に入れ、別の吹き出しには出さない（同じ文を2回出さない）。
 * - 打ち切り（ADR-0019）は見出しで一度だけ告げ、コーチング末尾の打ち切り文は落とす（振り返りカードとも重ねない）。
 */
import type { StakeholderStatus } from '../../types/nemawashi';
import { dropShownSentences, joinLabels, type BossReview, type BossVerdict, type ReviewLine } from './bossVerdict';

export type AllyChoiceQuality = 'best' | 'ok' | 'bad';

export interface AllyVerdictSource {
  /** 選んだ進め方の質（表示には出さない。「足りなかった根拠」をコーチングと同じ条件で出すためだけに使う） */
  quality: AllyChoiceQuality;
  /** この3択のあとの相手の態度 */
  status: StakeholderStatus | undefined;
  /** この3択で話し合いが打ち切られた（ADR-0019） */
  closed: boolean;
}

export interface AllyReviewContext {
  /** エンジンのコーチング（「次に活かす」に再利用する） */
  coaching: string;
  /** 全面協力に足りなかった根拠の見出し（取得済みは見出し、未取得は霧の見出し） */
  missingLabels: readonly string[];
  /** すでに会話欄に出ている文（打ち切り文など）。同じ文は「次に活かす」から落とす */
  shownTexts?: readonly string[];
}

/** 3択の結果を、決裁バトルと同じ手応えの語彙で言い換える（態度だけで決める） */
export function allyVerdict(src: AllyVerdictSource): BossVerdict {
  const keptConditional = src.status === 'conditional';
  if (src.closed) {
    return {
      tone: 'bad',
      mark: '🛑',
      word: '打ち切り',
      headline: keptConditional
        ? '打ち切り。論点のずれが3回続き、再交渉はここまで（条件付きの合意はそのまま）'
        : '打ち切り。論点のずれが3回続き、この相手との相談はここまで',
    };
  }
  if (src.quality === 'bad') {
    // bad は必ず「保留」に着地する（エンジンの規則）。態度の結果をそのまま言う
    return {
      tone: 'bad',
      mark: '🔴',
      word: 'いまいち',
      headline: keptConditional
        ? '手応えはいまいち。今日は前に進まなかった（条件付きの合意はそのまま）'
        : '手応えはいまいち。今日は前に進まなかった',
    };
  }
  if (src.status === 'allied') {
    return { tone: 'good', mark: '🟢', word: '好感触', headline: '好感触。協力を約束してくれた' };
  }
  return { tone: 'fair', mark: '🟡', word: 'まずまず', headline: 'まずまず。条件付きで協力を取り付けた' };
}

/** 打ち切りの定型文（engine/meetingFeedback の TENSION_CLOSED_COACHING と同じ文）。見出しで告げるので重ねない */
export const ALLY_CLOSED_SENTENCE = '論点のずれが3回続き、この話し合いは打ち切りになった。';

const NEXT_FALLBACK = {
  allied: 'この相手のお墨付きを、決裁で懸念に答える根拠として使おう。',
  conditional: '相手が何を気にしているかを、もう一度言葉から拾ってから進め方を選ぶ。',
  hold: '相手の関心を言葉から拾い直してから、進め方を選ぶ。',
} as const;

export function buildAllyReview(src: AllyVerdictSource, ctx: AllyReviewContext): BossReview {
  const verdict = allyVerdict(src);
  const lines: ReviewLine[] = [];
  const missing = joinLabels(ctx.missingLabels);
  let missingShown = false;
  let fallback: string = NEXT_FALLBACK.hold;

  if (src.closed) {
    lines.push({ kind: 'bad', label: 'ダメだった点', text: '提案が相手の関心とかみ合わないまま、論点のずれが重なった。' });
  } else if (src.quality === 'bad') {
    lines.push({ kind: 'bad', label: '惜しかった点', text: '提案は相手の関心とかみ合わず、今回は保留になった。' });
  } else if (src.status === 'allied') {
    fallback = NEXT_FALLBACK.allied;
    lines.push({ kind: 'good', label: '良かった点', text: '相手の関心に沿った進め方で、協力を取り付けた。' });
    lines.push({ kind: 'bad', label: '惜しかった点', text: 'なし。この相手とはこの形で十分。' });
  } else {
    fallback = NEXT_FALLBACK.conditional;
    lines.push({ kind: 'good', label: '良かった点', text: '条件付きながら、協力の約束までは取り付けた。' });
    // 足りなかった根拠は、エンジンのコーチングが挙げるのと同じ条件（最善の進め方で根拠が欠けていた）でだけ出す
    if (src.quality === 'best' && missing) {
      lines.push({ kind: 'bad', label: '惜しかった点', text: `選んだ進め方は合っていたが、${missing}の裏付けが足りず全面協力には届かなかった。` });
      missingShown = true;
    } else {
      lines.push({ kind: 'bad', label: '惜しかった点', text: '選んだ進め方が一歩控えめで、全面的な協力までは届かなかった。' });
    }
  }

  let next = ctx.coaching.replace(/\s+/g, ' ').trim();
  if (missingShown) next = next.replace(/（足りなかった根拠:[^）]*）/g, '');
  next = dropShownSentences(next, [ALLY_CLOSED_SENTENCE, ...(ctx.shownTexts ?? [])]).trim();
  if (!next) next = fallback;
  if (!lines.some((l) => l.text === next)) lines.push({ kind: 'next', label: '次に活かす', text: next });
  return { verdict, lines };
}
