import type { CaseScenario, PanelRevealState, SkillCard } from '@/types';

/**
 * コーチング文を手札（持ち込みデッキ）に合わせて言い換える（ADR-0012）。
 * 手札にないカードを「」で名指しする部分を、次の順で取り除く。
 *  1. そのカード名を含む括弧書き（（手元にあれば「X」も有効）等）を丸ごと削る
 *  2. 並列の言い回し（「A」か「X」／「X」や「A」／「A」（または「X」）等）から X だけを外す
 *  3. それでも残る文は文ごと削る。まだひらめいていないカード（inspireWhen 付き）なら
 *     「💡ひらめきで手札に加わると〜」の一文に置き換える（ADR-0016: レベルによる解放は廃止）
 * 文がすべて消えた場合は、手札で続けるよう促す汎用文を返す。
 */

const INSPIRE_NOTE = 'この先は、💡ひらめきで手札に加わるカードで確かめられるようになります。';
const GENERIC_NOTE = '今の手札のカードで、同じ狙いの確認を続けよう。';

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 「…」内の句読点では区切らずに、。！ で文を分ける */
function splitSentences(text: string): string[] {
  const out: string[] = [];
  let buf = '';
  let depth = 0;
  for (const ch of text) {
    buf += ch;
    if (ch === '「' || ch === '『' || ch === '（') depth += 1;
    else if ((ch === '」' || ch === '』' || ch === '）') && depth > 0) depth -= 1;
    else if (depth === 0 && (ch === '。' || ch === '！')) {
      out.push(buf);
      buf = '';
    }
  }
  if (buf) out.push(buf);
  return out;
}

/**
 * 括弧書き（全角）のうち指定の語を含むものから、その語を含む文だけを削る。
 * 残る文がなければ括弧ごと削る（入れ子は内側から）。
 */
function removeParentheticals(text: string, quoted: string): string {
  let prev: string;
  let cur = text;
  do {
    prev = cur;
    cur = cur.replace(/（([^（）]*)）/g, (m, inner: string) => {
      if (!inner.includes(quoted)) return m;
      const rest = splitSentences(inner)
        .filter((sentence) => !sentence.includes(quoted))
        .join('')
        .replace(/[。、]+$/, '');
      return rest ? `（${rest}）` : '';
    });
  } while (cur !== prev);
  return cur;
}

/** 「A」か「X」／「X」か「A」などの並列から、手札にない X だけを外す */
function removeAlternatives(text: string, quoted: string): string {
  const q = escapeRegExp(quoted);
  const conj = '(?:か|や|または|もしくは|、)';
  return text
    .replace(new RegExp(`(」)${conj}${q}`, 'g'), '$1')
    .replace(new RegExp(`${q}${conj}(?=「)`, 'g'), '');
}

export function adaptCoachingToHand(
  text: string,
  handCardIds: readonly string[],
  allCards: readonly SkillCard[]
): string {
  if (!text) return text;
  const hand = new Set(handCardIds);
  const missing = allCards.filter((c) => !hand.has(c.id) && text.includes(`「${c.name}」`));
  if (missing.length === 0) return text;

  let cur = text;
  for (const card of missing) {
    const quoted = `「${card.name}」`;
    cur = removeParentheticals(cur, quoted);
    cur = removeAlternatives(cur, quoted);
  }

  let addedInspireNote = false;
  const kept: string[] = [];
  let dropped = false;
  for (const sentence of splitSentences(cur)) {
    const hit = missing.filter((c) => sentence.includes(`「${c.name}」`));
    if (hit.length === 0) {
      kept.push(sentence);
      continue;
    }
    dropped = true;
    if (!addedInspireNote && hit.some((c) => Boolean(c.inspireWhen))) {
      kept.push(INSPIRE_NOTE);
      addedInspireNote = true;
    }
  }

  const result = kept.join('').replace(/\s{2,}/g, ' ').trim();
  if (!result) return GENERIC_NOTE;
  if (dropped && !addedInspireNote) return `${result}${GENERIC_NOTE}`;
  return result;
}

/**
 * 「「X」で確定させましょう」のような助言のうち、X で確かめられる論点（X が効くパネル）が
 * すでに全部確定しているものを外す（別の言葉から先に確定させた場合に、済んだ確認を勧め続けない）。
 * 文がすべて消える場合は元の文を返す。
 */
export function dropResolvedAdvice(
  text: string,
  scenario: Pick<CaseScenario, 'statements'>,
  panelStates: Record<string, PanelRevealState>,
  allCards: readonly SkillCard[]
): string {
  if (!text) return text;
  const resolved = allCards.filter((c) => {
    const panels = scenario.statements
      .flatMap((st) => st.targets)
      .filter((t) => t.effectiveCardIds.includes(c.id))
      .map((t) => t.panelId);
    return panels.length > 0 && panels.every((id) => panelStates[id] === 'unlocked');
  });
  if (resolved.length === 0) return text;
  const labels = resolved.flatMap((c) => [c.name, c.shortName].filter(Boolean).map((n) => `「${n}」`));
  const kept = splitSentences(text).filter(
    (sentence) =>
      !(
        /確定|確かめ/.test(sentence) &&
        /ましょう|よう(?:[。！!]|$)|次は/.test(sentence) &&
        labels.some((l) => sentence.includes(l))
      )
  );
  const out = kept.join('').trim();
  return out ? out : text;
}
