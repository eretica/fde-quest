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
 * 文末が過去形の振り返り・結果報告である文を判定する。
 * 「〜を当てて〜を確定しました。」のような振り返り文が誤って次の一手ヒントに吸われるのを防ぐ。
 */
const PAST_REFLECTION_END_RE =
  /(?:しました|できました|掴みました|掴めました|見えました|分かりました|引き出せました|引き出しました|得られました|獲得しました|獲得です|獲得！|確定！|なりました|受け止めました|防げました|守れました|示せました|答えてくれました|打ち明けてくれました|でした)[。！]?$/;

/**
 * 文が「次の一手ヒント（次に出すべきカード・当て先・言い換え指示）」にあたるか判定する。
 * 1文目（今の一手への評価・理由）は呼び出し側で常に point に残す。
 */
const NEXT_HINT_START_RE =
  /^(?:次は|次に|続いて|続けて|このあとは|この後は|あとは|代わりに|まずは|まず[「『①②③④⑤⑥]|まず真因|まず現場|まず発言|先に[「『①②③④⑤⑥]|ここで|ここでは|この発言では|この地雷を確定させるのは|さらに確定|確定させるには|真因を確定させるには|突破するには|引き出すには|押さえるには|進めるには|同じ整理を繰り返しても|同じ質問を繰り返しても|線引きの根拠になるのは|現場を知る|実態を知る|差異の出方を知る|追加証言|相手の返答から新しい発言)/;

const NEXT_HINT_ACTION_RE =
  /(?:当てよう|当てましょう|重ねよう|重ねましょう|切ろう|切りましょう|ぶつけよう|ぶつけましょう|掘ろう|掘りましょう|確定しよう|確定させよう|確定させましょう|確認しよう|確認しましょう|確かめよう|確かめましょう|押さえよう|押さえましょう|聞こう|聞きましょう|聞き切ろう|聞き切りましょう|聞いてみよう|掴もう|掴みましょう|握ろう|握りましょう|引き出そう|引き出しましょう|整理しよう|整理しましょう|合意しよう|合意しましょう|提案しよう|提案しましょう|線引きしよう|絞り込もう|固めよう|固めましょう|切り分けよう|解決しよう|狙おう|繋ごう|試そう|使おう|選ぼう|揃えよう|尋ねよう|問いかけよう|と言い換えると|に変えましょう|にしてみましょう|を求めましょう|から進もう|から入ろう|を当てると|に当てると|を切ると|を重ねると|を聞くと|で聞くと|で掘ると|を引き出すと|を掴むと|を掴んでから|を聞いてから|を握ってから|を握ったうえで|を握った上で|が定石|が正攻法|が筋です|が近道|とベストです|が最短です|で深掘りできます|で確定できます|を確定できます|へ切り込)/;

function isNextHintSentence(sentence: string): boolean {
  if (PAST_REFLECTION_END_RE.test(sentence)) return false;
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
