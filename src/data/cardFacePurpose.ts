import type { NemawashiConfig, RequirementPanel } from '@/types';

/**
 * 手札カードの「要点」（MeetingCardFace.purpose）の書き方ガイドと機械検査。
 *
 * purpose は表示専用（判定・手札・適合IDには使わない）。カード面には「見出し＋要点1行」だけを出し、
 * 要約（panel.summary）と台詞（pitch）の全文は手札トレイの詳細帯で読ませる。
 *
 * 書き方:
 * - 「このカードで何を伝えるか」を1行で。目安 20〜26字、上限 {@link CARD_PURPOSE_MAX_LENGTH} 字
 * - 体言止めか「〜を伝える／〜と示す」。句点（。）で終えない。外側に「」を付けない。改行しない
 * - 否定・条件・数値など、比べるのに必要な条件は残す（例: 「4週間・150万円の枠を伝える」）
 * - どの相手のどの語句に刺さるか、どの懸念を解消するかは書かない（{@link CARD_PURPOSE_FORBIDDEN_WORDS}）
 * - 見出しの言い直しや、要約・台詞の一節をそのまま切り取っただけの文にしない
 */
export const CARD_PURPOSE_MAX_LENGTH = 40;
/** 執筆の目安（検査はしない。カード幅140pxでも3行以内に収まる長さ） */
export const CARD_PURPOSE_TARGET_LENGTH = { min: 20, max: 26 } as const;

/**
 * 要点に入れてはいけない語。「どの語句に刺さるか」「どの懸念を解消するか」「正解か」を示す言い回し。
 * 事実そのものに出てくる複合語は {@link CARD_PURPOSE_ALLOWED_COMPOUNDS} で除外してから照合する。
 */
export const CARD_PURPOSE_FORBIDDEN_WORDS = [
  '解消',
  '刺さ',
  '正解',
  '合う',
  '突破',
  '効く',
  '効果的',
  '響く',
  '決め手',
  '切り札',
  '懸念',
  '納得',
  '説得',
  '攻略',
  '論破',
  '黙らせ',
  '味方に',
  '最適',
  '有効',
  '安心させ',
  '反論',
  '口説',
] as const;

/** 禁止語の照合前に取り除く、事実の記述として自然な複合語（例: 間に合う） */
export const CARD_PURPOSE_ALLOWED_COMPOUNDS = ['間に合う', '話し合う', '付き合う', '見合う', '釣り合う'] as const;

/** 逐語コピー判定に使う最小の長さ（これ未満の一致は数値・固有語の共有として許す） */
const COPY_MIN_LENGTH = 12;
/** 語句（hook.text / topic）の引用判定に使う最小の長さ */
const HOOK_QUOTE_MIN_LENGTH = 4;

const normalize = (s: string) => s.replace(/[\s、。・，．,.「」『』（）()！!？?…ー―-]/g, '');
const len = (s: string) => Array.from(s).length;

/** 要点から禁止語を探す（複合語の例外を除いたうえで） */
export function findForbiddenPurposeWords(purpose: string): string[] {
  let text = purpose;
  for (const ok of CARD_PURPOSE_ALLOWED_COMPOUNDS) text = text.split(ok).join('');
  return CARD_PURPOSE_FORBIDDEN_WORDS.filter((w) => text.includes(w));
}

/** カードID → そのカードが刺さる語句（text / topic）。仲間集め・引き継ぎ後の懸念・決裁の全語句 */
function fitHookPhrases(config: NemawashiConfig): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const add = (ids: string[] | undefined, text?: string, topic?: string) => {
    for (const id of ids ?? []) {
      const list = out.get(id) ?? [];
      for (const p of [text, topic]) if (p) list.push(p);
      out.set(id, list);
    }
  };
  for (const s of config.stakeholders) {
    for (const h of s.meeting.hooks) add(h.fitCardIds, h.text, h.topic);
    for (const h of s.continuity?.nextConcern?.hooks ?? []) {
      const base = s.meeting.hooks.find((b) => b.id === h.id);
      add(h.fitCardIds ?? base?.fitCardIds, h.text, h.topic ?? base?.topic);
    }
  }
  for (const q of config.executiveQuestions) {
    for (const h of q.meeting.hooks) add(h.fitCardIds, h.text, h.topic);
  }
  return out;
}

/**
 * cardFaces[*].purpose の機械検査。purpose 未設定のカードは対象外（表示は見出し＋短縮要約にフォールバック）。
 * 意味の中立性（言い回しで刺さり先を匂わせていないか）は eval:llm と人の目で見る。
 */
export function checkCardFacePurposes(
  config: NemawashiConfig,
  panels: RequirementPanel[],
  prefix = ''
): string[] {
  const errors: string[] = [];
  const panelById = new Map(panels.map((p) => [p.id, p]));
  const hookPhrases = fitHookPhrases(config);
  for (const [id, face] of Object.entries(config.cardFaces)) {
    if (face.purpose === undefined) continue;
    const ctx = `${prefix}[cardFace:${id}] purpose`;
    const purpose = face.purpose.trim();
    if (!purpose) {
      errors.push(`${ctx} が空です（不要なら項目ごと消す）`);
      continue;
    }
    if (len(purpose) > CARD_PURPOSE_MAX_LENGTH) {
      errors.push(`${ctx} は${CARD_PURPOSE_MAX_LENGTH}字以内にしてください（現在${len(purpose)}字。目安${CARD_PURPOSE_TARGET_LENGTH.min}〜${CARD_PURPOSE_TARGET_LENGTH.max}字）`);
    }
    if (/[\r\n]/.test(face.purpose)) errors.push(`${ctx} に改行を入れないでください（1行の要点）`);
    if (purpose.startsWith('「') || purpose.startsWith('『')) errors.push(`${ctx} の外側に「」を付けないでください`);
    if (purpose.endsWith('。')) errors.push(`${ctx} は句点（。）で終えないでください`);
    const banned = findForbiddenPurposeWords(purpose);
    if (banned.length > 0) {
      errors.push(`${ctx} に刺さり先・解消先を示す語「${banned.join('」「')}」が入っています`);
    }
    const p = normalize(purpose);
    if (p === normalize(face.headline)) errors.push(`${ctx} が見出しと同じです（伝える中身を書く）`);
    const sources = [face.pitch, panelById.get(id)?.summary].filter((s): s is string => Boolean(s));
    if (len(p) >= COPY_MIN_LENGTH && sources.some((s) => normalize(s).includes(p))) {
      errors.push(`${ctx} が要約・台詞の一節をそのまま切り取っています（要点として言い直す）`);
    }
    for (const phrase of hookPhrases.get(id) ?? []) {
      const q = normalize(phrase);
      if (len(q) >= HOOK_QUOTE_MIN_LENGTH && p.includes(q)) {
        errors.push(`${ctx} がこのカードの刺さる語句「${phrase}」を含んでいます（刺さり先を示さない）`);
      }
    }
  }
  return errors;
}
