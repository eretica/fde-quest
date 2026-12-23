import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../cases';
import { CASE_CATALOG, loadCaseScenario } from '../caseCatalog';

describe('CASE_CATALOG 整合性＆案件別オンデマンド動的ロード', () => {
  it('CASE_CATALOG が全11案件のメタデータと100%一致する', () => {
    expect(CASE_CATALOG.length).toBe(SCENARIOS.length);
    for (let i = 0; i < SCENARIOS.length; i++) {
      const s = SCENARIOS[i]!;
      const c = CASE_CATALOG[i]!;
      expect(c.id).toBe(s.id);
      expect(c.stageNumber).toBe(s.stageNumber);
      expect(c.difficulty).toBe(s.difficulty);
      expect(c.maxAp).toBe(s.maxAp);
      expect(c.initialTrust).toBe(s.initialTrust);
      expect(c.title).toBe(s.title);
      expect(c.subtitle).toBe(s.subtitle);
      expect(c.totalPanels).toBe(s.panels.length);
      expect(c.landmineCount).toBe(
        s.panels.filter((p) => p.severity === 'critical_landmine' || p.category === 'landmine').length
      );
      expect(c.brief.caseCode).toBe(s.brief.caseCode);
      expect(c.brief.clientName).toBe(s.brief.clientName);
    }
  });

  it('全案件が loadCaseScenario(id) で正しくオンデマンド読み込みできる', async () => {
    for (const s of SCENARIOS) {
      const loaded = await loadCaseScenario(s.id);
      expect(loaded).toBeDefined();
      expect(loaded?.id).toBe(s.id);
    }
    expect(await loadCaseScenario('non_existent_case')).toBeUndefined();
  });
});
