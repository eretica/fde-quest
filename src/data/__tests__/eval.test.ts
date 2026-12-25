import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  formatEvalReport,
  runContentEval,
  type ContentEvalReport,
} from '@/data/eval';

describe('FDEクエスト 裏データ総合EVALスイート（実エンジン駆動）', () => {
  let report: ContentEvalReport;

  beforeAll(async () => {
    report = await runContentEval();
  }, 30_000);

  afterAll(() => {
    if (report && process.env.PRINT_EVAL_REPORT === '1') {
      // eslint-disable-next-line no-console
      console.log('\n' + formatEvalReport(report));
    }
  });

  it('[EVAL-1] 構造＆案件特化カード整合性（validateAllData）がエラー0である', () => {
    expect(report.integrity.errors).toEqual([]);
    expect(report.integrity.valid).toBe(true);
  });

  it('[EVAL-2] 全ステージでSランク到達ルートが実在する（チュートリアルはLv1初期デッキでS到達）', () => {
    expect(report.solvability.failures).toEqual([]);
    expect(report.solvability.passed).toBe(true);
    for (const stage of report.solvability.stages) {
      expect(stage.bestRank).toBe('S');
      expect(stage.triggeredBurnouts).toBe(0);
      // 厳格化された新Sランク条件（地雷100%・全提案に根拠・反論全問perfect）で証明されていること
      expect(stage.sRankBlockers).toEqual([]);
      expect(stage.perfectObjections).toBe(stage.totalObjections);
    }
    expect(report.solvability.stages.map((s) => s.caseCode)).toEqual([
      'CASE-01',
      'CASE-02',
      'CASE-03',
      'CASE-04',
      'CASE-05',
      'CASE-06',
      'CASE-07',
      'CASE-08',
      'CASE-09',
      'CASE-10',
      'CASE-11',
      'CASE-12',
    ]);
  });

  it('[EVAL-3] 最悪プレイ（0枚パネル突入・ミス連打）でも詰まず最低保証EXPが得られる', () => {
    expect(report.softlockPrevention.passed).toBe(true);
    for (const ck of report.softlockPrevention.checks) {
      expect(ck.passed).toBe(true);
      expect(ck.zeroPanelExpGained).toBeGreaterThanOrEqual(ck.minExpectedExp);
      expect(ck.missSpamExpGained).toBeGreaterThanOrEqual(ck.minExpectedExp);
    }
  });

  it('[EVAL-4] 死にカード0・無限AP増殖0・整理・合意形成開幕ぶっぱ防止が機能している', () => {
    expect(report.cardBalance.deadCardIds).toEqual([]);
    expect(report.cardBalance.infiniteApDetected).toBe(false);
    expect(report.cardBalance.infiniteApDetails).toEqual([]);
    expect(report.cardBalance.summarizeSpamGuarded).toBe(true);
    expect(report.cardBalance.summarizeSpamDetails).toEqual([]);
    expect(report.cardBalance.passed).toBe(true);
  });

  it('[EVAL-5] 全提案章が3段階構成・全シナジーが達成可能・用語辞書が機能している', () => {
    expect(report.proposalAndGlossary.summary.chapterGradeIssues).toEqual([]);
    expect(report.proposalAndGlossary.summary.unreachableSynergyIds).toEqual([]);
    expect(report.proposalAndGlossary.summary.achievableSynergies).toBe(
      report.proposalAndGlossary.summary.totalSynergies
    );
    expect(
      report.proposalAndGlossary.summary.glossaryMatchedInScenarios
    ).toBeGreaterThan(0);
    expect(report.proposalAndGlossary.passed).toBe(true);
  });

  it('[EVAL-6] 初期手札常時オープン・💡ひらめき派生・聞き方3択・突発イベント解決が全案件で成立する', () => {
    expect(report.handAndEvents.failures).toEqual([]);
    expect(report.handAndEvents.checkedHands).toBeGreaterThan(0);
    expect(report.handAndEvents.passed).toBe(true);
  });

  it('[EVAL-ALL] 総合EVALステータスがPASSかつレポート整形できる', () => {
    const text = formatEvalReport(report);
    expect(text).toContain('FDEクエスト コンテンツ品質 EVAL レポート');
    expect(report.passed).toBe(true);
  });
});
