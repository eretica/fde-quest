/**
 * FDEコーチング解説（coachingFeedback）を、
 * - point: 常時表示する「今の一手の評価・FDEポイント（褒め／ズレた理由）」
 * - nextHint: 迷ったときだけボタンで開く「次の一手ヒント（次に使うカードや狙い先）」
 * に分離する決定論ユーティリティ。
 *
 * 目的：カードを切るたびに「次は〇〇を当てよう」が常時見えていると
 * プレイヤーが自分で考えずに作業化してしまうのを防ぎ、
 * まず自力で考え、迷ったときだけヒントを開ける体験にする。
 */

export interface SplitCoachingFeedback {
  /** 常時表示する FDEポイント（今の一手の振り返り・褒め・ズレた原因） */
  point: string;
  /** ボタン押下で開く「次の一手ヒント」（誘導文が無い場合は null） */
  nextHint: string | null;
}

/**
 * 鉤括弧「」『』や（）内の句点・感嘆符では分割せず、文単位に区切る。
 */
export function splitJapaneseSentences(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const sentences: string[] = [];
  let buf = '';
  let depth = 0;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    buf += ch;

    if (ch === '「' || ch === '『' || ch === '（' || ch === '(') {
      depth += 1;
    } else if (ch === '」' || ch === '』' || ch === '）' || ch === ')') {
      depth = Math.max(0, depth - 1);
    }

    if (depth === 0 && (ch === '。' || ch === '！' || ch === '？' || ch === '!')) {
      // 連続する記号（！？など）は同じ文に含める
      const next = trimmed[i + 1];
      if (next === '！' || next === '？' || next === '!' || next === '。') {
        continue;
      }
      const s = buf.trim();
      if (s) sentences.push(s);
      buf = '';
    }
  }

  const rest = buf.trim();
  if (rest) sentences.push(rest);
  return sentences;
}

/**
 * 文が「次の一手ヒント（次に出すべきカード・当て先・言い換え指示）」にあたるか判定する。
 * 1文目（今の一手への評価・理由）は呼び出し側で常に point に残す。
 */
const NEXT_HINT_START_RE =
  /^(?:次は|次に|続いて|このあとは|この後は|あとは|代わりに|まずは|まず[「『]|先に[「『]|さらに確定|確定させるには|突破するには|引き出すには|押さえるには|進めるには|同じ整理を繰り返しても|同じ質問を繰り返しても|線引きの根拠になるのは|現場を知る|実態を知る|差異の出方を知る|追加証言|まず発言|まず①|まず②|まず③|まず④)/;

const NEXT_HINT_ACTION_RE =
  /(?:を当てよう|を当てて|を重ねよう|を重ねて|を切ろう|を切って|をぶつけよう|をぶつけて|で掘ろう|で確定しよう|を確定しよう|で確定させよう|を確定させよう|で確認しよう|で確かめよう|で押さえよう|で聞こう|で聞いてみよう|で引き出そう|で整理しよう|で合意しよう|で提案しよう|で線引きしよう|で絞り込もう|で固めましょう|で土台を固め|で切り分けよう|で解決しよう|を狙おう|へ繋ごう|を試そう|を使おう|を選ぼう|に当てよう|と言い換えると|に変えましょう|にしてみましょう|を聞いてから|を押さえましょう|を当てましょう|を確かめましょう|を聞きましょう|を提案しよう|を提案しましょう|を求めましょう|とベストです|が最短です)/;

function isNextHintSentence(sentence: string): boolean {
  return NEXT_HINT_START_RE.test(sentence) || NEXT_HINT_ACTION_RE.test(sentence);
}

/**
 * coachingFeedback を「常時表示の FDEポイント」と「折りたたみ式の次の一手ヒント」に分ける。
 *
 * - 1文目（今の一手への褒め・理由）は必ず point に残す。
 * - 2文目以降で最初に「次の一手ヒント」に該当した文以降を nextHint とする。
 * - ヒント文が無い場合は nextHint: null を返す。
 */
export function splitCoachingFeedback(feedback: string): SplitCoachingFeedback {
  const sentences = splitJapaneseSentences(feedback);
  if (sentences.length <= 1) {
    return { point: feedback.trim(), nextHint: null };
  }

  const hintIdx = sentences.findIndex((s, idx) => idx >= 1 && isNextHintSentence(s));
  if (hintIdx === -1) {
    return { point: feedback.trim(), nextHint: null };
  }

  const point = sentences.slice(0, hintIdx).join('');
  const nextHint = sentences.slice(hintIdx).join('');

  if (!point.trim() || !nextHint.trim()) {
    return { point: feedback.trim(), nextHint: null };
  }

  return { point, nextHint };
}
