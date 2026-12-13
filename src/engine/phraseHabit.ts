/**
 * プレイヤー発話の「同じ言い回しクセ」検知（決定論・副作用なし）。
 * 直近Nターンで同じ口癖が2回以上出たら、言い換えの角度を提案するための材料を返す。
 */

export const PHRASE_HABIT_PATTERNS: readonly string[] = [
  '具体的',
  '確認',
  'どう',
  '教えて',
  'よろしいでしょうか',
  'いかがでしょうか',
  'ちなみに',
  'もう少し',
];

export interface PhraseHabit {
  phrase: string;
  /** 直近ウィンドウ内の総出現回数 */
  count: number;
}

export function detectPhraseHabits(
  utterances: readonly string[],
  windowSize = 3,
  minCount = 2,
  patterns: readonly string[] = PHRASE_HABIT_PATTERNS
): PhraseHabit[] {
  const recent = utterances.slice(-windowSize);
  return patterns
    .map((phrase) => ({
      phrase,
      count: recent.reduce((n, u) => n + (u.split(phrase).length - 1), 0),
    }))
    .filter((h) => h.count >= minCount)
    .sort((a, b) => b.count - a.count);
}

export interface HabitRephrase {
  style: 'empathy' | 'structure' | 'hypothesis';
  label: string;
  text: string;
}

/** クセ補正用の3角度（共感型・構造化型・仮説提示型）の言い換え例 */
export function buildHabitRephrases(habit: PhraseHabit): HabitRephrase[] {
  return [
    {
      style: 'empathy',
      label: '共感型',
      text: `「${habit.phrase}」を使わず、「普段いちばん大変なのはどんな瞬間ですか？」と相手の感覚から聞いてみる。`,
    },
    {
      style: 'structure',
      label: '構造化型',
      text: '「①誰が ②どのくらいの頻度で ③どこで詰まるか、の順に整理させてください」と枠を先に示す。',
    },
    {
      style: 'hypothesis',
      label: '仮説提示型',
      text: '「もしかして〇〇が原因ではないでしょうか？違っていたら教えてください」と仮説をぶつけて反応を見る。',
    },
  ];
}
