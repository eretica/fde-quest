import { describe, expect, it } from 'vitest';
import {
  applyTurnToDiagnosisStats,
  buildFdeProfile,
  createEmptyDiagnosisStats,
  pickWeaknessDrills,
} from '../fdeDiagnosis';

describe('FDEクセ診断カルテ＆30秒マイクロドリル', () => {
  it('専門用語連発や安請け合いが重なると該当軸スコアが下がり弱点として抽出される', () => {
    let stats = createEmptyDiagnosisStats();
    stats = applyTurnToDiagnosisStats(stats, {
      utterance: 'RAGとベクトルDBでチャンク化しましょう',
      intents: ['use_heavy_jargon', 'premature_solution'],
      matchedFactIds: [],
      probedSlipId: null,
      citedLineId: null,
      jargonTerms: ['RAG', 'ベクトルDB'],
    });
    stats = applyTurnToDiagnosisStats(stats, {
      utterance: '月に何件くらいで権限はどうなっていますか？情シス承認も要りますか？',
      intents: ['quantify', 'check_data_permission', 'ask_stakeholder'],
      matchedFactIds: [],
      probedSlipId: null,
      citedLineId: null,
      jargonTerms: [],
    });

    const profile = buildFdeProfile(stats);
    expect(profile.totalTurns).toBe(2);
    expect(['jargon', 'discipline']).toContain(profile.weakestAxis.id);
    const drills = pickWeaknessDrills(profile.weakestAxis.id, 3);
    expect(drills).toHaveLength(3);
    expect(drills[0]!.axis).toBe(profile.weakestAxis.id);
  });
});
