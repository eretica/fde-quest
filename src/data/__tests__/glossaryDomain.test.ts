import { describe, expect, it } from 'vitest';
import { ALL_COMMON_CARDS, GLOSSARY_ENTRIES, SCENARIOS } from '@/data';
import { buildCommonInterrupts } from '@/data/commonInterrupts';
import { LIVE_MEETING_SCENARIOS } from '@/data/liveMeetings';
import { DOMAIN_GLOSSARY_ENTRIES } from '@/data/glossaryDomain';
import {
  getActiveGlossaryEntries,
  getCompiledGlossary,
  tokenizeText,
} from '@/data/glossaryMatcher';
import type { GlossaryEntry } from '@/types';

/** 画面に出る日本語テキストだけを集める（ID等の英数字だけの文字列は除外） */
function collectTexts(value: unknown, out: string[]): string[] {
  if (typeof value === 'string') {
    if (/[぀-ヿ一-鿿]/.test(value)) out.push(value);
  } else if (Array.isArray(value)) {
    for (const v of value) collectTexts(v, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectTexts(v, out);
  }
  return out;
}

const CASE_TEXTS: Record<string, string[]> = Object.fromEntries(
  SCENARIOS.map((s) => [s.id, collectTexts(s, [])])
);
const COMMON_TEXTS = collectTexts(
  [ALL_COMMON_CARDS, buildCommonInterrupts('speaker'), LIVE_MEETING_SCENARIOS],
  []
);
/** 案件データ外（AI音声ヒアリング・ライブ会議の画面/エンジン文言）でのみ使う既存の基本語 */
const BASE_TERMS_USED_OUTSIDE_CASE_DATA = new Set(['term_sfa', 'term_pain', 'term_usecase']);
const formsOf = (e: GlossaryEntry) => [e.term, ...(e.aliases ?? [])];

/** その案件の画面で、実際に GlossaryText がこの用語に下線を引くか */
function isUnderlinedInCase(entry: GlossaryEntry, caseId: string): boolean {
  const compiled = getCompiledGlossary(GLOSSARY_ENTRIES, caseId);
  return (CASE_TEXTS[caseId] ?? []).some((text) =>
    tokenizeText(text, compiled, false).some(
      (seg) => seg.type === 'term' && seg.entry.id === entry.id
    )
  );
}

describe('用語辞書（業界・ドメイン用語を含む）の整合性', () => {
  it('用語IDが重複していない', () => {
    const ids = GLOSSARY_ENTRIES.map((e) => e.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dup).toEqual([]);
  });

  it('用語名・ひとこと定義・FDE現場のツボが空でない', () => {
    const empty = GLOSSARY_ENTRIES.filter(
      (e) =>
        !e.term.trim() ||
        e.shortDef.trim().length < 8 ||
        e.fdeTip.trim().length < 8 ||
        (e.aliases ?? []).some((a) => !a.trim()) ||
        (e.reading !== undefined && !e.reading.trim())
    ).map((e) => e.id);
    expect(empty).toEqual([]);
  });

  it('表記（用語名・別表記）が大文字小文字を無視しても重複しない', () => {
    const seen = new Map<string, string>();
    const dup: string[] = [];
    for (const e of GLOSSARY_ENTRIES) {
      for (const form of formsOf(e)) {
        const key = form.trim().toLowerCase();
        const owner = seen.get(key);
        if (owner && owner !== e.id) dup.push(`${form}（${owner} / ${e.id}）`);
        seen.set(key, e.id);
      }
    }
    expect(dup).toEqual([]);
  });

  it('caseIds は実在する案件IDで、空配列ではない', () => {
    const ids = new Set(SCENARIOS.map((s) => s.id));
    const bad = GLOSSARY_ENTRIES.filter(
      (e) => e.caseIds !== undefined && (e.caseIds.length === 0 || e.caseIds.some((c) => !ids.has(c)))
    ).map((e) => e.id);
    expect(bad).toEqual([]);
  });

  it('案件スコープの用語は、指定した案件のプレイ中だけ有効になる', () => {
    const scoped = DOMAIN_GLOSSARY_ENTRIES.filter((e) => e.caseIds);
    expect(scoped.length).toBeGreaterThan(0);
    for (const e of scoped) {
      expect(getActiveGlossaryEntries(GLOSSARY_ENTRIES, null)).not.toContain(e);
      for (const s of SCENARIOS) {
        const active = getActiveGlossaryEntries(GLOSSARY_ENTRIES, s.id).includes(e);
        expect(active, `${e.id} @ ${s.id}`).toBe(e.caseIds!.includes(s.id));
      }
    }
  });

  it('業界用語の全表記が対象案件のテキストに実在する（未使用・誤字の語がない）', () => {
    const missing: string[] = [];
    for (const e of DOMAIN_GLOSSARY_ENTRIES) {
      const targetCases = e.caseIds ?? SCENARIOS.map((s) => s.id);
      for (const form of formsOf(e)) {
        const hitCases = targetCases.filter((c) =>
          (CASE_TEXTS[c] ?? []).some((t) => t.toLowerCase().includes(form.toLowerCase()))
        );
        const ok = e.caseIds ? hitCases.length === e.caseIds.length : hitCases.length > 0;
        if (!ok) missing.push(`${e.id}: '${form}'`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('業界用語は対象案件で実際に下線が引かれる（より長い別の語に常に飲み込まれていない）', () => {
    const shadowed: string[] = [];
    for (const e of DOMAIN_GLOSSARY_ENTRIES) {
      const targetCases = e.caseIds ?? SCENARIOS.map((s) => s.id);
      const ok = e.caseIds
        ? targetCases.every((c) => isUnderlinedInCase(e, c))
        : targetCases.some((c) => isUnderlinedInCase(e, c));
      if (!ok) shadowed.push(e.id);
    }
    expect(shadowed).toEqual([]);
  });

  it('基本語も案件・共通カードのどこかに登場する', () => {
    const all = [...Object.values(CASE_TEXTS).flat(), ...COMMON_TEXTS].join('\n').toLowerCase();
    const unused = GLOSSARY_ENTRIES.filter((e) => !e.caseIds)
      .filter((e) => !BASE_TERMS_USED_OUTSIDE_CASE_DATA.has(e.id))
      .filter((e) => !formsOf(e).some((f) => all.includes(f.toLowerCase())))
      .map((e) => e.id);
    expect(unused).toEqual([]);
  });

  it('照合仕様: 長い語を優先し、重ねて装飾せず、oncePerBlock では同じ語を初出だけにする', () => {
    const compiled = getCompiledGlossary(GLOSSARY_ENTRIES, 'case07_maritime_logistics');
    const segs = tokenizeText('通関士が通関書類を確認し、通関士が再確認する', compiled, true);
    const terms = segs.filter((s) => s.type === 'term').map((s) => s.value);
    expect(terms).toEqual(['通関士', '通関']);
    expect(segs.map((s) => s.value).join('')).toBe('通関士が通関書類を確認し、通関士が再確認する');

    // 英数字の語は前後が英数字のときは一致しない
    const ascii = tokenizeText('AISLE と AIS', compiled, false)
      .filter((s) => s.type === 'term')
      .map((s) => s.value);
    expect(ascii).toEqual(['AIS']);

    // 工場案件の「段取り」は他案件では一般語なので下線を引かない
    const other = getCompiledGlossary(GLOSSARY_ENTRIES, 'case00_tutorial');
    expect(tokenizeText('段取りを決める', other, true).some((s) => s.type === 'term')).toBe(false);
    const factory = getCompiledGlossary(GLOSSARY_ENTRIES, 'case06_factory_ops');
    const f = tokenizeText('段取り替えと段取り', factory, false).filter((s) => s.type === 'term');
    expect(f.map((s) => s.value)).toEqual(['段取り替え', '段取り']);
  });
});
