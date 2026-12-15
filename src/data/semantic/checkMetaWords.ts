/**
 * 検査D: NPC台詞のメタ語辞書検査（ADR-0013）。
 * 登場人物がゲームの仕組み（カード・パネル・プレイヤー等）を口にしていないかを見る。
 * 「ICカード」「タッチパネル」のような普通の複合語、「解放」のような普通語は許可する。
 */
import type { CaseScenario } from '@/types';
import { collectNpcLines, type NpcLine } from './npcLines';
import { makeKey, type SemanticCheckResult, type SemanticFinding, type SemanticLevel } from './types';

interface MetaWord {
  word: string;
  level: SemanticLevel;
  /** この語を含んでも許す普通の複合語・言い回し */
  allow?: string[];
}

/** FAIL: ゲームの仕組みそのもの / WARN: 文脈次第で普通語にもなる語 */
export const META_WORDS: MetaWord[] = [
  {
    word: 'カード',
    level: 'FAIL',
    allow: ['ICカード', 'クレジットカード', 'ポイントカード', 'カードリーダー', 'カード決済', '会員カード', 'タイムカード', 'SDカード', '社員証カード', 'カード会社', 'カード払い', 'キャッシュカード', 'デビットカード', '名刺カード'],
  },
  { word: 'パネル', level: 'FAIL', allow: ['タッチパネル', '操作パネル', 'ソーラーパネル', '太陽光パネル', 'パネルディスカッション', '制御パネル', '配電パネル', 'パネル展示'] },
  { word: 'プレイヤー', level: 'FAIL', allow: ['市場のプレイヤー', '業界のプレイヤー', '主要プレイヤー', '大手プレイヤー'] },
  { word: '設計意図', level: 'FAIL' },
  { word: '手札', level: 'FAIL' },
  { word: '行動ポイント', level: 'FAIL' },
  { word: '信頼度', level: 'FAIL' },
  { word: '経験値', level: 'FAIL' },
  { word: 'EXP', level: 'FAIL' },
  { word: 'コンボ', level: 'FAIL' },
  { word: 'ひらめき', level: 'WARN' },
  { word: 'チェイン', level: 'WARN', allow: ['サプライチェイン'] },
  { word: 'レベルが上が', level: 'WARN' },
  { word: 'ランク', level: 'WARN', allow: ['ランク付け', 'ランキング', '顧客ランク', '優先ランク'] },
  { word: '炎上IF', level: 'FAIL' },
  { word: 'お墨付きカード', level: 'FAIL' },
];

export function findMetaWords(text: string): MetaWord[] {
  return META_WORDS.filter((m) => {
    if (!text.includes(m.word)) return false;
    let stripped = text;
    for (const a of m.allow ?? []) stripped = stripped.split(a).join('');
    return stripped.includes(m.word);
  });
}

export function checkMetaWordsLines(caseId: string, lines: NpcLine[]): SemanticFinding[] {
  const findings: SemanticFinding[] = [];
  for (const line of lines) {
    for (const m of findMetaWords(line.text)) {
      const code = m.level === 'FAIL' ? 'meta_word' : 'meta_word_maybe';
      findings.push({
        check: 'D',
        code,
        level: m.level,
        caseId,
        key: makeKey('D', code, caseId, `${line.location}:${m.word}`),
        location: line.location,
        message: `NPC台詞にメタ語「${m.word}」があります: 「${excerpt(line.text, m.word)}」`,
      });
    }
  }
  return findings;
}

function excerpt(text: string, word: string): string {
  const i = text.indexOf(word);
  return text.slice(Math.max(0, i - 15), Math.min(text.length, i + word.length + 15));
}

export function checkMetaWords(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let total = 0;
  for (const scenario of scenarios) {
    const lines = collectNpcLines(scenario);
    total += lines.length;
    findings.push(...checkMetaWordsLines(scenario.id, lines));
  }
  return {
    findings,
    coverage: [{ check: 'D', label: 'メタ語辞書', examined: total, total, note: `辞書 ${META_WORDS.length} 語・NPC台詞のみ（FDEの発話・コーチングは対象外）` }],
  };
}
