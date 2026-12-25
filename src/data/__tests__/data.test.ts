import { describe, expect, it } from 'vitest';
import {
  COMMON_CARDS,
  COMMON_CARDS_BY_ID,
  COMMON_CARDS_V2,
  GLOSSARY_ENTRIES,
  INITIAL_UNLOCKED_CARD_IDS,
  LEVEL_RULES,
  SCENARIOS,
  SCENARIOS_BY_ID,
  SKILL_CARDS,
  SKILL_CARDS_BY_ID,
  getScenarioCards,
  getUnlockedScenarioCards,
  validateAllData,
} from '@/data';
import { ALL_COMMON_CARDS, SUMMARIZE_CARD_IDS } from '@/data/commonCards';
import { validateGameData } from '@/data/validate';
import { checkScenarioSolvability } from '@/data/solvability';
import { shuffleOptionsDeterministic } from '@/engine';

describe('FDEクエスト データ層 整合性＆案件特化カード検証', () => {
  it('validateAllData() がエラー0件で通過する', () => {
    const result = validateAllData();
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('共通基礎カード4枚と各案件の特化カードが正しく登録され、全カードに actionPreview がある', () => {
    expect(COMMON_CARDS).toHaveLength(4);
    expect(COMMON_CARDS_V2).toHaveLength(5);
    expect(Object.keys(COMMON_CARDS_BY_ID)).toHaveLength(9);
    expect(INITIAL_UNLOCKED_CARD_IDS.length).toBeGreaterThanOrEqual(4);
    expect(SKILL_CARDS.length).toBe(Object.keys(SKILL_CARDS_BY_ID).length);

    for (const card of SKILL_CARDS) {
      expect(card.actionPreview.trim().length).toBeGreaterThanOrEqual(10);
      expect(card.exampleUtterance.startsWith('「')).toBe(false);
      expect(card.exampleUtterance.endsWith('」')).toBe(false);
    }

    for (const scenario of SCENARIOS) {
      const scenarioCards = getScenarioCards(scenario);
      expect(scenario.commonCardIds.length).toBeGreaterThanOrEqual(4);
      expect(scenario.caseCards.length).toBeGreaterThanOrEqual(2);
      expect(scenarioCards.length).toBe(
        scenario.commonCardIds.length + scenario.caseCards.length
      );
      // ADR-0016: レベルによる絞り込みはなく、案件の全カードを持ち込む
      expect(getUnlockedScenarioCards(scenario, 1).map((c) => c.id)).toEqual(
        scenarioCards.map((c) => c.id)
      );
      expect(scenarioCards.filter((c) => !c.inspireWhen).length).toBeGreaterThanOrEqual(6);
    }
  });

  it('レベルルールは Lv1〜Lv5 の称号とEXP閾値のみ（ADR-0016: デッキ枠は廃止）', () => {
    expect(LEVEL_RULES).toHaveLength(5);
    expect(LEVEL_RULES.map((r) => r.requiredExp)).toEqual([0, 80, 200, 360, 550]);
    for (const r of LEVEL_RULES) expect(r.title.trim().length).toBeGreaterThan(0);
  });

  it('専門用語辞書（GLOSSARY_ENTRIES）が40語以上定義され、全5カテゴリを網羅している', () => {
    expect(GLOSSARY_ENTRIES.length).toBeGreaterThanOrEqual(40);
    const categories = new Set(GLOSSARY_ENTRIES.map((e) => e.category));
    expect(categories).toEqual(
      new Set(['fde', 'ai', 'business', 'system', 'governance'])
    );
  });

  it('12ステージが定義され、CASE-01(チュートリアル)とCASE-02は3章×3択、CASE-03〜CASE-12は4章×3択の提案デッキ構成である', () => {
    expect(SCENARIOS).toHaveLength(12);
    const case00 = SCENARIOS_BY_ID.case00_tutorial;
    const case01 = SCENARIOS_BY_ID.case01;
    const case02 = SCENARIOS_BY_ID.case02;
    const case03 = SCENARIOS_BY_ID.case03_retail_forecast;
    const case04 = SCENARIOS_BY_ID.case04_buzzword_corp;
    const case05 = SCENARIOS_BY_ID.case05_land_infra;
    const case06 = SCENARIOS_BY_ID.case06_factory_ops;
    const case07 = SCENARIOS_BY_ID.case07_maritime_logistics;
    expect(case00).toBeDefined();
    expect(case01).toBeDefined();
    expect(case02).toBeDefined();
    expect(case03).toBeDefined();
    expect(case04).toBeDefined();
    expect(case05).toBeDefined();
    expect(case06).toBeDefined();
    expect(case07).toBeDefined();

    expect(case00?.stageNumber).toBe(1);
    expect(case00?.brief.caseCode).toBe('CASE-01');
    expect(case01?.stageNumber).toBe(2);
    expect(case01?.brief.caseCode).toBe('CASE-02');
    expect(case02?.stageNumber).toBe(3);
    expect(case02?.brief.caseCode).toBe('CASE-03');
    expect(case03?.stageNumber).toBe(4);
    expect(case03?.brief.caseCode).toBe('CASE-04');
    expect(case04?.stageNumber).toBe(5);
    expect(case04?.brief.caseCode).toBe('CASE-05');

    expect(case00?.proposalChapters).toHaveLength(3);
    expect(case01?.proposalChapters).toHaveLength(3);
    expect(case02?.proposalChapters).toHaveLength(4);
    expect(case03?.proposalChapters).toHaveLength(4);
    expect(case04?.proposalChapters).toHaveLength(4);

    for (const scenario of SCENARIOS) {
      for (const ch of scenario.proposalChapters) {
        expect(ch.options).toHaveLength(3);
        expect(
          ch.options.some(
            (o) => o.requiredPanelIds.length === 0 && o.grade === 'risky'
          )
        ).toBe(true);
        expect(ch.options.some((o) => o.grade === 'accepted')).toBe(true);
        expect(ch.options.some((o) => o.grade === 'best')).toBe(true);
      }
    }
  });

  it('全ステージに事前共有資料（preSharedMaterials）が2枚以上あり、ID重複・空要約がない', () => {
    for (const scenario of SCENARIOS) {
      const materials = scenario.brief.preSharedMaterials ?? [];
      expect(materials.length, scenario.id).toBeGreaterThanOrEqual(2);
      expect(new Set(materials.map((m) => m.id)).size).toBe(materials.length);
      for (const m of materials) {
        expect(m.summary.length).toBeGreaterThan(0);
        expect(m.bullets.length).toBeGreaterThan(0);
      }
    }
  });

  it('全ステージの全反応に playerQuestion と coachingFeedback が設定されている', () => {
    for (const scenario of SCENARIOS) {
      for (const st of scenario.statements) {
        for (const target of st.targets) {
          const allReactions = [
            ...Object.entries(target.reactions),
            ...Object.entries(target.chainReactions ?? {}),
            ...Object.entries(target.unsafeReactions ?? {}),
          ];
          for (const [key, reaction] of allReactions) {
            expect(
              reaction.playerQuestion && reaction.playerQuestion.trim().length > 0,
              `${scenario.id}/${target.id}/${key} に playerQuestion がありません`
            ).toBe(true);
            expect(
              reaction.coachingFeedback &&
                reaction.coachingFeedback.trim().length > 0,
              `${scenario.id}/${target.id}/${key} に coachingFeedback がありません`
            ).toBe(true);
          }
        }
      }
      for (const gAction of scenario.globalCardActions ?? []) {
        expect(gAction.reaction.playerQuestion).toBeTruthy();
        expect(gAction.reaction.coachingFeedback).toBeTruthy();
      }
    }
  });

  it('全ステージのすべての要件パネルがいずれかの反応で unlocked に到達可能である', () => {
    for (const scenario of SCENARIOS) {
      const unlockablePanels = new Set<string>();

      for (const st of scenario.statements) {
        for (const target of st.targets) {
          const allReactions = [
            ...Object.values(target.reactions),
            ...Object.values(target.chainReactions ?? {}),
          ];
          for (const reaction of allReactions) {
            if (reaction.revealTo === 'unlocked') {
              unlockablePanels.add(target.panelId);
            }
            for (const upd of reaction.additionalPanelUpdates ?? []) {
              if (upd.revealTo === 'unlocked') {
                unlockablePanels.add(upd.panelId);
              }
            }
          }
        }
      }

      for (const gAction of scenario.globalCardActions ?? []) {
        for (const upd of gAction.reaction.additionalPanelUpdates ?? []) {
          if (upd.revealTo === 'unlocked') {
            unlockablePanels.add(upd.panelId);
          }
        }
      }

      for (const panel of scenario.panels) {
        expect(
          unlockablePanels.has(panel.id),
          `${scenario.id} のパネル ${panel.id} を unlocked にできるルートが存在しません`
        ).toBe(true);
      }
    }
  });

  it('CASE-02（case01）初見失敗時（45%報酬）でもちょうど Lv2 (80EXP) に到達する設計である', () => {
    const case01 = SCENARIOS_BY_ID.case01;
    expect(case01).toBeDefined();
    const minFailExp = Math.round((case01?.baseExpReward ?? 0) * 0.45);
    const lv2Exp = LEVEL_RULES[1]?.requiredExp ?? 999;
    expect(minFailExp).toBeGreaterThanOrEqual(lv2Exp);
  });

  it('提案カードは中立メタ情報を持ち、表示順は決定論的で正解が常に同じ位置にならない', () => {
    const bestPositions = new Set<number>();
    for (const scenario of SCENARIOS) {
      for (const chapter of scenario.proposalChapters) {
        for (const opt of chapter.options) {
          expect(opt.tagline && opt.merit && opt.assumption && opt.tradeoff).toBeTruthy();
        }
        const a = shuffleOptionsDeterministic(chapter.options, scenario.id, chapter.slotId);
        const b = shuffleOptionsDeterministic(chapter.options, scenario.id, chapter.slotId);
        expect(a.map((o) => o.id)).toEqual(b.map((o) => o.id));
        expect(a).toHaveLength(chapter.options.length);
        bestPositions.add(a.findIndex((o) => o.grade === 'best'));
      }
    }
    // 真打案が常に同じ位置（例: 右端）に来ない
    expect(bestPositions.size).toBeGreaterThan(1);
  });

  it('全反論にコーチング文が執筆されている', () => {
    for (const scenario of SCENARIOS) {
      for (const obj of scenario.objections) {
        expect(obj.successCoaching).toBeTruthy();
        expect(obj.failCoaching).toBeTruthy();
        if (obj.requiredEvidenceCount === 2) expect(obj.partialCoaching).toBeTruthy();
      }
    }
  });

  it('二重カギカッコ根治: 全反応の playerQuestion・全聞き方の utterance・exampleUtterance が「で始まらない', () => {
    const offenders: string[] = [];
    const check = (where: string, text: string | undefined) => {
      if (text && text.trimStart().startsWith('「')) offenders.push(`${where}: ${text.slice(0, 24)}`);
    };
    for (const scenario of SCENARIOS) {
      for (const card of getScenarioCards(scenario)) check(`${card.id}.exampleUtterance`, card.exampleUtterance);
      for (const st of scenario.statements) {
        for (const t of st.targets) {
          const reactions = [
            ...Object.entries(t.reactions),
            ...Object.entries(t.chainReactions ?? {}),
            ...Object.entries(t.unsafeReactions ?? {}),
          ];
          for (const [k, r] of reactions) check(`${scenario.id}/${t.id}/${k}`, r.playerQuestion);
          for (const [k, list] of Object.entries(t.questionChoices ?? {})) {
            for (const c of list) check(`${scenario.id}/${t.id}/${k}/${c.id}`, c.utterance);
          }
        }
      }
      for (const g of scenario.globalCardActions ?? []) check(`${scenario.id}/global/${g.cardId}`, g.reaction.playerQuestion);
      for (const c of scenario.interruptEvent?.choices ?? []) check(`${scenario.id}/interrupt/${c.id}`, c.utterance);
      for (const o of scenario.objections) {
        check(`${scenario.id}/objection/${o.id}.argument`, o.argument);
        check(`${scenario.id}/objection/${o.id}.successDialogue`, o.successDialogue);
        check(`${scenario.id}/objection/${o.id}.failDialogue`, o.failDialogue);
      }
      if (scenario.nemawashi) {
        for (const s of scenario.nemawashi.stakeholders) {
          check(`${scenario.id}/nemawashi/${s.id}.meeting.statement`, s.meeting.statement);
          check(`${scenario.id}/nemawashi/${s.id}.nextConcern.statement`, s.continuity?.nextConcern?.statement);
        }
        for (const q of scenario.nemawashi.executiveQuestions) {
          check(`${scenario.id}/nemawashi/${q.id}.meeting.statement`, q.meeting.statement);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('答えバレ根治: 全案件の決裁バトル選択肢（label/summary）に「危険案」「NG」「ダメ案」「無謀」等の評価語が入らない', () => {
    const SPOILER_RE = /(危険案|NG案|ダメ案|無謀|無視した|を招く|正解案|最善案)/;
    const offenders: string[] = [];
    for (const scenario of SCENARIOS) {
      for (const q of scenario.nemawashi?.executiveQuestions ?? []) {
        for (const p of q.policies) {
          if (SPOILER_RE.test(p.label) || SPOILER_RE.test(p.summary)) {
            offenders.push(`${scenario.id}/${q.id}/${p.id}: ${p.label} | ${p.summary}`);
          }
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('全12案件に勝負どころの聞き方3択が4箇所ずつ（CASE-01のみ会話ツリーで5箇所）あり、best/ok/bad が揃っている', () => {
    expect(SCENARIOS).toHaveLength(12);
    for (const scenario of SCENARIOS) {
      let count = 0;
      for (const st of scenario.statements) {
        for (const t of st.targets) {
          for (const list of Object.values(t.questionChoices ?? {})) {
            count += 1;
            expect(list.map((c) => c.grade).sort()).toEqual(['bad', 'best', 'ok']);
          }
        }
      }
      // CASE-01 は会話ツリー化で c0_t7（中身→追加証言→数字）にも数字の3択を持つため5箇所
      expect(count).toBe(scenario.id === 'case00_tutorial' ? 5 : 4);
    }
  });

  it('各案件に初期手札（inspireWhen なし）と💡ひらめき待機（inspireWhen あり）の両方がある（ADR-0016）', () => {
    for (const scenario of SCENARIOS) {
      const cards = getScenarioCards(scenario);
      expect(cards.filter((c) => !c.inspireWhen).length, scenario.id).toBeGreaterThan(0);
      expect(scenario.caseCards.filter((c) => c.inspireWhen).length, scenario.id).toBeGreaterThan(0);
      for (const card of cards) {
        if (card.scope !== 'case') expect(card.inspireWhen, card.id).toBeUndefined();
      }
    }
  });

  it('inspireWhen の検証はレベルに依存しない（Lv1カードにひらめき条件を付けても整合なら通る）', () => {
    const scenario = structuredClone(SCENARIOS_BY_ID.case01!);
    const lv1 = scenario.caseCards.find((c) => !c.inspireWhen)!;
    const donor = scenario.caseCards.find((c) => c.inspireWhen)!;
    lv1.inspireWhen = structuredClone(donor.inspireWhen);
    const cards = SKILL_CARDS.map((c) => (c.id === lv1.id ? lv1 : c));
    const scenarios = SCENARIOS.map((s) => (s.id === scenario.id ? scenario : s));
    const result = validateGameData({
      cards,
      commonCards: ALL_COMMON_CARDS,
      scenarios,
      levelRules: LEVEL_RULES,
      glossaryEntries: GLOSSARY_ENTRIES,
    });
    expect(result.errors.filter((e) => e.includes(lv1.id))).toEqual([]);
  });

  it('inspireWhen が存在しないパネルを指すと検証エラーになる', () => {
    const scenario = structuredClone(SCENARIOS_BY_ID.case01!);
    const inspired = scenario.caseCards.find((c) => c.inspireWhen)!;
    inspired.inspireWhen = { ...inspired.inspireWhen!, anyPanelIds: ['no_such_panel'] };
    const cards = SKILL_CARDS.map((c) => (c.id === inspired.id ? inspired : c));
    const scenarios = SCENARIOS.map((s) => (s.id === scenario.id ? scenario : s));
    const result = validateGameData({
      cards,
      commonCards: ALL_COMMON_CARDS,
      scenarios,
      levelRules: LEVEL_RULES,
      glossaryEntries: GLOSSARY_ENTRIES,
    });
    expect(result.errors.some((e) => e.includes(inspired.id) && e.includes('no_such_panel'))).toBe(true);
  });
});

describe('攻略不能パターンの自動検知ゲート（checkScenarioSolvability）', () => {
  const clone = (id: string) => structuredClone(SCENARIOS_BY_ID[id]!);
  const run = (s: (typeof SCENARIOS)[number]) =>
    checkScenarioSolvability(s, getScenarioCards(s), SUMMARIZE_CARD_IDS);

  it('全8案件で不整合が検知されない', () => {
    for (const s of SCENARIOS) expect(run(s)).toEqual([]);
  });

  it('ターゲットを解決できるカードが無い（攻略不能）と弾く', () => {
    const s = clone('case00_tutorial');
    const target = s.statements[0]!.targets[0]!;
    target.effectiveCardIds = [];
    target.partialCardIds = [];
    target.reactions = {};
    const errors = run(s);
    expect(errors.some((e) => e.includes(`[target:${target.id}]`) && e.includes('攻略不能'))).toBe(true);
  });

  it('ハイリスク安全条件の前提が自己循環（前提パネルに到達できない）だと弾く', () => {
    const s = clone('case07_maritime_logistics');
    const target = s.statements.flatMap((st) => st.targets).find((t) => t.highRiskSafeCondition)!;
    // 前提パネルをどのターゲットでも触れない孤立パネルにする
    const orphan = { ...s.panels[0]!, id: 'orphan_panel' };
    s.panels.push(orphan);
    target.highRiskSafeCondition = { requiredUnlockedPanelIds: ['orphan_panel'] };
    const errors = run(s);
    expect(errors.some((e) => e.includes(`[target:${target.id}]`) && e.includes('前提詰まり'))).toBe(true);
  });

  it('ハイリスク条件付きターゲットで unsafeReactions が欠けると弾く', () => {
    const s = clone('case07_maritime_logistics');
    const target = s.statements
      .flatMap((st) => st.targets)
      .find((t) => t.highRiskSafeCondition && Object.keys(t.unsafeReactions ?? {}).length > 0)!;
    target.unsafeReactions = {};
    const errors = run(s);
    expect(errors.some((e) => e.includes(`[target:${target.id}]`) && e.includes('unsafeReactions'))).toBe(true);
  });

  it('パネル共有の追加証言が miss 反応しかないと弾く（c0_t6 型）', () => {
    const s = clone('case00_tutorial');
    const shared = s.statements.find((st) => !st.initiallyVisible && st.targets.some((t) =>
      s.statements.some((o) => o.id !== st.id && o.targets.some((x) => x.panelId === t.panelId))
    ))!;
    const target = shared.targets.find((t) =>
      s.statements.some((o) => o.id !== shared.id && o.targets.some((x) => x.panelId === t.panelId))
    )!;
    for (const r of Object.values(target.reactions)) r.feedbackTag = 'miss';
    const errors = run(s);
    expect(errors.some((e) => e.includes(`[target:${target.id}]`) && e.includes('パネル共有'))).toBe(true);
  });

  it('会話ツリー（c0_t1→c0_t7/c0_t8, c0_t2→c0_t9/c0_t10）は正常データで誤検知しない', () => {
    expect(run(clone('case00_tutorial'))).toEqual([]);
  });

  it('会話ツリーの親が追加証言を生やさないと、子ターゲットを到達不能として弾く', () => {
    const s = clone('case00_tutorial');
    const t1 = s.statements.flatMap((st) => st.targets).find((t) => t.id === 'c0_t1')!;
    delete t1.reactions['card_details']!.unlockStatementIds;
    const errors = run(s);
    expect(errors.some((e) => e.includes('c0_s5_detail') && e.includes('到達不能'))).toBe(true);
  });

  it('会話ツリーのチェイン前提事実を誰も出さないと弾く', () => {
    const s = clone('case00_tutorial');
    const t1 = s.statements.flatMap((st) => st.targets).find((t) => t.id === 'c0_t1')!;
    // 数字の事実（c0_f_root_volume）を出す反応をすべて外す → c0_t8 のチェインが発火しない
    for (const r of [...Object.values(t1.reactions), ...Object.values(t1.chainReactions ?? {})]) {
      r.providesFactIds = (r.providesFactIds ?? []).filter((f) => f !== 'c0_f_root_volume');
    }
    for (const c of t1.questionChoices?.['card_volume'] ?? []) {
      for (const rc of c.recoveryChoices ?? []) {
        rc.providesFactIds = (rc.providesFactIds ?? []).filter((f) => f !== 'c0_f_root_volume');
      }
    }
    for (const st of s.statements) {
      for (const t of st.targets) {
        if (t.id === 'c0_t7') continue;
        for (const r of [...Object.values(t.reactions), ...Object.values(t.chainReactions ?? {})]) {
          r.providesFactIds = (r.providesFactIds ?? []).filter((f) => f !== 'c0_f_root_volume');
        }
      }
    }
    const t7 = s.statements.flatMap((st) => st.targets).find((t) => t.id === 'c0_t7')!;
    for (const r of [...Object.values(t7.reactions), ...Object.values(t7.chainReactions ?? {})]) {
      r.providesFactIds = (r.providesFactIds ?? []).filter((f) => f !== 'c0_f_root_volume');
    }
    const errors = run(s);
    expect(errors.some((e) => e.includes('c0_t8') && e.includes('c0_f_root_volume'))).toBe(true);
  });
});
