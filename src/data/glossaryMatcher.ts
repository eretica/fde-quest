import type { GlossaryEntry } from '@/types';

/**
 * 用語ホバー（GlossaryText）の照合ロジック（React非依存・テスト可能）
 * - 共通用語＋プレイ中案件の業界用語（caseIds）だけを対象にする
 * - 文字数の長い表記を優先（例: 「通関士」>「通関」、「段取り替え」>「段取り」）
 * - 英数字の語は前後が英数字でないときだけ一致（例: AIS は AISLE に一致しない）
 * - 一致は重ならない（既に下線を引いた範囲は再装飾しない）。oncePerBlock で同じ語は初出のみ
 */

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface CompiledGlossary {
  regex: RegExp | null;
  lookup: Map<string, GlossaryEntry>;
}

const compiledCache = new Map<string, CompiledGlossary>();
let cachedSourceEntries: readonly GlossaryEntry[] | null = null;

/** 案件IDに応じた有効用語（共通用語＋その案件の業界用語）。テストからも利用する */
export function getActiveGlossaryEntries(
  entries: readonly GlossaryEntry[],
  caseId: string | null
): GlossaryEntry[] {
  return entries.filter(
    (entry) => !entry.caseIds || (caseId !== null && entry.caseIds.includes(caseId))
  );
}

export function getCompiledGlossary(
  entries: readonly GlossaryEntry[],
  caseId: string | null
): CompiledGlossary {
  if (cachedSourceEntries !== entries) {
    compiledCache.clear();
    cachedSourceEntries = entries;
  }
  const cacheKey = caseId ?? '';
  const cached = compiledCache.get(cacheKey);
  if (cached) return cached;

  const lookup = new Map<string, GlossaryEntry>();
  const allTerms: string[] = [];

  for (const entry of getActiveGlossaryEntries(entries, caseId)) {
    const candidates = [entry.term, ...(entry.aliases ?? [])];
    for (const raw of candidates) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, entry);
        allTerms.push(trimmed);
      }
    }
  }

  if (allTerms.length === 0) {
    const empty: CompiledGlossary = { regex: null, lookup };
    compiledCache.set(cacheKey, empty);
    return empty;
  }

  // 文字数降順でソートして最長一致を保証（例: "REST API" > "API", "生成AI" > "AI"）
  allTerms.sort((a, b) => b.length - a.length);

  const patterns = allTerms.map((term) => {
    const escaped = escapeRegExp(term);
    const startsAscii = /^[A-Za-z0-9]/.test(term);
    const endsAscii = /[A-Za-z0-9]$/.test(term);
    const prefix = startsAscii ? '(?<![A-Za-z0-9])' : '';
    const suffix = endsAscii ? '(?![A-Za-z0-9])' : '';
    return `${prefix}${escaped}${suffix}`;
  });

  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  const compiled: CompiledGlossary = { regex, lookup };
  compiledCache.set(cacheKey, compiled);
  return compiled;
}

export type TextSegment =
  | { type: 'text'; value: string }
  | { type: 'term'; value: string; entry: GlossaryEntry };

export function tokenizeText(
  text: string,
  compiled: CompiledGlossary,
  oncePerBlock: boolean
): TextSegment[] {
  if (!text || !compiled.regex) {
    return [{ type: 'text', value: text }];
  }

  const segments: TextSegment[] = [];
  const seenIds = new Set<string>();
  const regex = new RegExp(compiled.regex.source, compiled.regex.flags);

  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match !== null) {
    const matchedText = match[0];
    const start = match.index;

    if (matchedText.length === 0) {
      regex.lastIndex += 1;
      match = regex.exec(text);
      continue;
    }

    const entry = compiled.lookup.get(matchedText.toLowerCase());
    if (entry && (!oncePerBlock || !seenIds.has(entry.id))) {
      if (start > lastIndex) {
        segments.push({ type: 'text', value: text.slice(lastIndex, start) });
      }
      segments.push({ type: 'term', value: matchedText, entry });
      seenIds.add(entry.id);
      lastIndex = start + matchedText.length;
    }

    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', value: text }];
}
