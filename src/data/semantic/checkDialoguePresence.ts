/**
 * 検査C: NPC台詞の登場者・「先ほど」検査（ADR-0013。すべて WARN）。
 *  - absent_addressed: その場面にいない登場人物へ、名前で呼びかけている（例: 聞き込みに出ない社長へ「青山さん、」）
 *  - self_honorific: 話者が自分の姓に「さん」等の敬称を付けている
 *  - present_said_absent: 同席している人物を「今日はいない／不在」と言っている
 *  - first_line_back_reference: 開始時から見える発言・突発の第一声に「先ほど／申し上げた通り」がある（前の発言が存在しない）
 * 場面の同席者: 聞き込み・突発・反論＝聞き込みで発言する人物（＋反論の話者）、仲間集め＝部長、決裁バトル＝決裁者＋部長。
 */
import type { CaseScenario } from '@/types';
import { collectNpcLines, type NpcLine, type NpcScene } from './npcLines';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

const HONORIFICS = '(?:さん|様|さま|部長|課長|社長|本部長|専務|常務|室長|所長|主任|係長|店長|工場長|センター長|CTO|CIO|CFO)';
const BACK_REFERENCE_RE = /先ほど|さきほど|先程|申し上げた通り|申し上げたとおり|お伝えした通り|お伝えしたとおり|言った通り|言ったとおり/;
const ABSENT_RE = '(?:は|が)?(?:今日は|本日は|今日|本日)?(?:不在|欠席|来ていない|来ていません|いない|いません|おりません)';

const familyName = (name: string): string => name.split(/[\s　]/)[0] ?? name;
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 先頭の話者ラベル（例: 【助け舟アシスト】田村さん「…」）を外し、「」の中身だけにする */
export function stripSpeakerLabel(text: string): string {
  const m = text.match(/^(?:【[^】]*】)?[^「」。、]{1,12}「([\s\S]*)」\s*$/);
  return m ? (m[1] ?? text) : text;
}

function presentBySpeaker(scenario: CaseScenario): Record<NpcScene, Set<string>> {
  const lines = collectNpcLines(scenario);
  const hearing = new Set(
    lines.filter((l) => l.scene === 'hearing' || l.scene === 'hearing_initial').flatMap((l) => (l.speakerId ? [l.speakerId] : []))
  );
  const withSpeakers = (scenes: NpcScene[]) =>
    new Set([...hearing, ...lines.filter((l) => scenes.includes(l.scene)).flatMap((l) => (l.speakerId ? [l.speakerId] : []))]);
  const stakeholders = new Set((scenario.nemawashi?.stakeholders ?? []).map((s) => s.characterId));
  const executive = new Set([...stakeholders, ...(scenario.nemawashi ? [scenario.nemawashi.executiveCharacterId] : [])]);
  return {
    hearing_initial: hearing,
    hearing,
    interrupt: withSpeakers(['interrupt']),
    objection: withSpeakers(['objection']),
    nemawashi: stakeholders,
    executive,
  };
}

export function checkDialoguePresenceLines(scenario: CaseScenario, lines: NpcLine[]): SemanticFinding[] {
  const findings: SemanticFinding[] = [];
  const present = presentBySpeaker(scenario);
  const chars = scenario.characters.map((c) => ({ id: c.id, family: familyName(c.name) }));
  const push = (code: string, line: NpcLine, detail: string, message: string) =>
    findings.push({
      check: 'C',
      code,
      level: 'WARN',
      caseId: scenario.id,
      key: makeKey('C', code, scenario.id, `${line.location}:${detail}`),
      location: line.location,
      message,
    });

  for (const raw of lines) {
    // 「田村さん「…」」「【助け舟アシスト】田村さん「…」」のような話者ラベルは台詞本文から外す
    const line = { ...raw, text: stripSpeakerLabel(raw.text) };
    const here = present[line.scene];
    for (const c of chars) {
      const fam = escapeRe(c.family);
      // 文頭（または区切りの直後）での呼びかけ: 「青山さん、」「青山部長、」
      const vocative = new RegExp(`(?:^|[。！？!?」\\s…])${fam}${HONORIFICS}?[、,]`);
      if (c.id !== line.speakerId && !here.has(c.id) && vocative.test(line.text)) {
        push('absent_addressed', line, c.id, `この場面（${line.scene}）にいない ${c.family} へ名前で呼びかけています。`);
      }
      if (c.id === line.speakerId && new RegExp(`${fam}(?:さん|様|さま)`).test(line.text)) {
        push('self_honorific', line, c.id, `話者 ${c.family} が自分の姓に敬称を付けています。`);
      }
      if (c.id !== line.speakerId && here.has(c.id) && new RegExp(`${fam}${HONORIFICS}?${ABSENT_RE}`).test(line.text)) {
        push('present_said_absent', line, c.id, `同席している ${c.family} を不在のように言っています。`);
      }
    }
    const isFirstLine = line.scene === 'hearing_initial' || line.location.endsWith('.promptDialogue');
    if (isFirstLine && BACK_REFERENCE_RE.test(line.text)) {
      push('first_line_back_reference', line, 'back_ref', `最初の発言なのに「${line.text.match(BACK_REFERENCE_RE)?.[0]}」と、前の発言を前提にしています。`);
    }
  }
  return findings;
}

export function checkDialoguePresence(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let examined = 0;
  let total = 0;
  for (const scenario of scenarios) {
    const lines = collectNpcLines(scenario);
    total += lines.length;
    const withSpeaker = lines.filter((l) => l.speakerId);
    examined += withSpeaker.length;
    findings.push(...checkDialoguePresenceLines(scenario, withSpeaker));
  }
  return {
    findings,
    coverage: [{ check: 'C', label: 'NPC台詞の登場者', examined, total, note: '話者を特定できない台詞（全体アクション等）は対象外' }],
  };
}
