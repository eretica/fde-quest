import { describe, expect, it } from 'vitest';
import { SCENARIOS_BY_ID } from '@/data';
import {
  CARD_PURPOSE_FORBIDDEN_WORDS,
  CARD_PURPOSE_MAX_LENGTH,
  checkCardFacePurposes,
  findForbiddenPurposeWords,
} from '@/data/cardFacePurpose';
import type { NemawashiConfig } from '@/types';

/** 実案件（CASE-01）の会議設定に、指定カードの purpose だけを差し込んで検査する */
const base = SCENARIOS_BY_ID['case00_tutorial']!;
const withPurpose = (id: string, purpose: string): NemawashiConfig => {
  const cfg = base.nemawashi!;
  return { ...cfg, cardFaces: { ...cfg.cardFaces, [id]: { ...cfg.cardFaces[id]!, purpose } } };
};
const check = (id: string, purpose: string) => checkCardFacePurposes(withPurpose(id, purpose), base.panels);

describe('cardFaces.purpose の機械検査', () => {
  it('全案件の現データは検査を通る（未設定のカードは対象外）', () => {
    for (const sc of Object.values(SCENARIOS_BY_ID)) {
      if (!sc.nemawashi) continue;
      expect(checkCardFacePurposes(sc.nemawashi, sc.panels, sc.id)).toEqual([]);
    }
  });

  it('短い中立な要点は通る', () => {
    expect(check('c0_p_budget', '入社までの期限と初期予算の上限を伝える')).toEqual([]);
  });

  it('空・長すぎ・改行・句点・外側の鉤括弧は弾く', () => {
    expect(check('c0_p_budget', '  ').join()).toContain('空です');
    expect(check('c0_p_budget', 'あ'.repeat(CARD_PURPOSE_MAX_LENGTH + 1)).join()).toContain(`${CARD_PURPOSE_MAX_LENGTH}字以内`);
    expect(check('c0_p_budget', '期限を伝える\n予算も伝える').join()).toContain('改行');
    expect(check('c0_p_budget', '期限と予算の上限を伝える。').join()).toContain('句点');
    expect(check('c0_p_budget', '「期限と予算の上限」を伝える').join()).toContain('「」');
  });

  it('刺さり先・解消先を示す禁止語は弾く（間に合う等の事実の複合語は許す）', () => {
    expect(CARD_PURPOSE_FORBIDDEN_WORDS).toContain('解消');
    expect(check('c0_p_budget', '社長の予算の懸念を解消する').join()).toMatch(/解消.*懸念|懸念.*解消/);
    expect(findForbiddenPurposeWords('この相手に刺さる正解')).toEqual(expect.arrayContaining(['刺さ', '正解']));
    expect(findForbiddenPurposeWords('期限に間に合うかの積み上げ')).toEqual([]);
    expect(findForbiddenPurposeWords('期限に合うかを示す')).toEqual(['合う']);
  });

  it('見出しの言い直しなし・要約／台詞の逐語切り取りは弾く', () => {
    const face = base.nemawashi!.cardFaces.c0_p_budget!;
    expect(check('c0_p_budget', face.headline).join()).toContain('見出しと同じ');
    expect(check('c0_p_budget', '新入社員15名の入社まで残り4週間').join()).toContain('切り取って');
  });

  it('このカードが刺さる語句（hook.text）をそのまま含むと弾く', () => {
    const cfg = base.nemawashi!;
    const hook = [...cfg.stakeholders.flatMap((s) => s.meeting.hooks), ...cfg.executiveQuestions.flatMap((q) => q.meeting.hooks)]
      .find((h) => Array.from(h.text).length >= 4 && Array.from(h.text).length <= 20 && h.fitCardIds.length > 0)!;
    const errs = check(hook.fitCardIds[0]!, `${hook.text}について`);
    expect(errs.join()).toContain('刺さる語句');
  });
});
