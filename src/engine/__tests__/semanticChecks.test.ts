/**
 * ADR-0013 決定論の意味整合検査: 各検査に意図的な欠陥を与えると検出すること、
 * および実データで FAIL 0（既知は allowlist）であることを確かめる（npm run verify の [3/5] で実行される）。
 */
import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import { CASE_04_SCENARIO } from '@/data/cases/case04_buzzword_corp';
import { applyAllowlist, runSemanticChecks, type SemanticFinding } from '@/data/semantic';
import { checkDialoguePresence, stripSpeakerLabel } from '@/data/semantic/checkDialoguePresence';
import { checkMetaWords, findMetaWords } from '@/data/semantic/checkMetaWords';
import { checkObjectionPremise } from '@/data/semantic/checkObjectionPremise';
import { checkScoringInvariants, scoreProposalPlacement } from '@/data/semantic/checkScoringInvariants';
import { checkUnheardNumbers } from '@/data/semantic/checkUnheardNumbers';
import { collectNpcLines } from '@/data/semantic/npcLines';
import { extractNumberTokens, tokenAppearsIn, tokensOf } from '@/data/semantic/numbers';
import type { CaseScenario, ClientStatement, ProposalPlacement } from '@/types';

const clone = (s: CaseScenario): CaseScenario => structuredClone(s);
/** 旧フロー（提案書ビルダー＋反論）の検査を確かめるため、根回し設定を外した複製を作る（全案件が根回しへ移行済みのため） */
const legacy = (s: CaseScenario): CaseScenario => {
  const c = structuredClone(s);
  delete c.nemawashi;
  return c;
};
const codes = (fs: SemanticFinding[]): string[] => fs.map((f) => f.code);
const firstReaction = (st: ClientStatement) => Object.values(st.targets[0]!.reactions)[0]!;

describe('数値トークン', () => {
  it('表記ゆれ（全角・桁区切り・週/週間・割/%）を同じ数値として扱う', () => {
    expect(extractNumberTokens('予算は２５０万円、期間は6週間').map((t) => t.canonical)).toEqual(['250万円', '6週']);
    expect(tokenAppearsIn(extractNumberTokens('6週')[0]!, tokensOf('６週間で'))).toBe(true);
    expect(tokenAppearsIn(extractNumberTokens('250万円')[0]!, tokensOf('250万の枠'))).toBe(true);
    expect(tokenAppearsIn(extractNumberTokens('20%')[0]!, tokensOf('2割ほど'))).toBe(true);
    expect(tokenAppearsIn(extractNumberTokens('1,500枚')[0]!, tokensOf('1500枚'))).toBe(true);
    expect(tokenAppearsIn(extractNumberTokens('300万円')[0]!, tokensOf('250万円'))).toBe(false);
  });
  it('単位のない数字（P-01・年号のない番号）は拾わない', () => {
    expect(extractNumberTokens('P-01 と LM-02 を出す')).toEqual([]);
  });
});

describe('検査A: 反論×許容提案', () => {
  it('成功台詞が、許容された別の案にしかない数値を言うと FAIL', () => {
    const s = legacy(CASE_04_SCENARIO);
    const scope = s.proposalChapters.find((c) => c.slotId === 'scope')!;
    const best = scope.options.find((o) => o.grade === 'best')!;
    best.summary += '（7人体制で回す）';
    const obj = s.objections.find((o) => o.id === 'c4_obj3')!;
    obj.premiseChapters = { scope: ['best', 'accepted'] };
    obj.successDialogue += ' 7人体制なら回せますね。';
    const r = checkObjectionPremise([s]);
    const f = r.findings.find((x) => x.code === 'number_from_other_option');
    expect(f?.level).toBe('FAIL');
    expect(f?.message).toContain('7人');
  });
  it('出典のない数値は WARN（number_unsourced）', () => {
    const s = legacy(CASE_04_SCENARIO);
    s.objections[0]!.successDialogue += ' 99時間は減るだろう。';
    const r = checkObjectionPremise([s]);
    expect(r.findings.find((x) => x.code === 'number_unsourced')?.level).toBe('WARN');
  });
  it('許容案の根拠パネルが counterPanelIds と無関係なら WARN', () => {
    const s = legacy(CASE_04_SCENARIO);
    const obj = s.objections.find((o) => o.id === 'c4_obj3')!;
    obj.counterPanelIds = ['c4_p_roi_mine'];
    obj.mustIncludePanelIds = undefined;
    const r = checkObjectionPremise([s]);
    expect(r.findings.some((x) => x.code === 'premise_panels_not_in_counter' && x.key.includes('c4_obj3'))).toBe(true);
  });
  it('premiseChapters 未宣言の反論は合格扱いにせず、検査対象率から外す', () => {
    const s = legacy(CASE_04_SCENARIO);
    s.objections[0]!.premiseChapters = undefined;
    const cov = checkObjectionPremise([s]).coverage[0]!;
    expect(cov.examined).toBe(s.objections.length - 1);
    expect(cov.total).toBe(s.objections.length);
  });
});

describe('検査B: 採点不変条件', () => {
  it('実エンジンでは、全 best 構成が危険案入り構成より上の rank になる', () => {
    const s = legacy(CASE_04_SCENARIO);
    const place = (grade: 'best' | 'risky') =>
      Object.fromEntries(s.proposalChapters.map((c) => [c.slotId, c.options.find((o) => o.grade === grade)!.id]));
    expect(scoreProposalPlacement(s, place('best')).rank).toBe('S');
    expect(scoreProposalPlacement(s, place('risky')).axes.landmineAvoidance).toBeLessThanOrEqual(40);
  });
  it('地雷回避の上限を掛け忘れた採点（意図的な欠陥）を検出する', () => {
    const broken = (scenario: CaseScenario, placement: ProposalPlacement) => {
      const r = scoreProposalPlacement(scenario, placement);
      return { ...r, rank: 'S' as const, totalScore: 100, axes: { ...r.axes, landmineAvoidance: 100 }, triggeredBurnouts: [] };
    };
    const r = checkScoringInvariants([legacy(CASE_04_SCENARIO)], { scorer: broken });
    expect(codes(r.findings)).toEqual(
      expect.arrayContaining(['risky_landmine_axis_uncapped', 'risky_rank_not_below_best', 'risky_without_penalty'])
    );
    // 炎上IFを全部消す欠陥は (3) の WARN でも拾う。それ以外は FAIL
    expect(codes(r.findings)).toContain('risky_burnout_not_fired');
    expect(r.findings.filter((f) => f.code !== 'risky_burnout_not_fired').every((f) => f.level === 'FAIL')).toBe(true);
  });
  it('best 案のない章があると FAIL', () => {
    const s = legacy(CASE_04_SCENARIO);
    s.proposalChapters[0]!.options = s.proposalChapters[0]!.options.filter((o) => o.grade !== 'best');
    expect(codes(checkScoringInvariants([s]).findings)).toContain('no_all_best_combo');
  });

  // Codexレビュー P1: 別章の根拠パネルで in_proposal 判定が満たされ、危険な約束をしたのに炎上IFゼロになる抜け
  const CASE02 = legacy(SCENARIOS.find((s) => s.id === 'case02')!);
  const bestPlacementWith = (s: CaseScenario, overrides: Record<string, string>): ProposalPlacement =>
    Object.fromEntries(
      s.proposalChapters.map((c) => [c.slotId, overrides[c.slotId] ?? c.options.find((o) => o.grade === 'best')!.id])
    );
  it('CASE-03: 第1章だけ「自動契約変更」にして他章を best にしても、法務ストップの炎上IFが発火する', () => {
    const r = scoreProposalPlacement(CASE02, bestPlacementWith(CASE02, { approach: 'c2_opt_app_risky' }));
    expect(r.triggeredBurnouts.map((b) => b.id)).toContain('c2_burn_legal_stop');
    expect(r.rank).not.toBe('S');
  });
  it('CASE-03: 危険案を含む全構成で炎上IFが1つ以上発火する（81構成）', () => {
    const r = checkScoringInvariants([CASE02]);
    expect(r.findings.filter((f) => f.code === 'risky_burnout_not_fired')).toEqual([]);
  });
  it('危険案の炎上IFが別章の根拠で解除される抜け（修正前の CASE-03）を WARN で検出する', () => {
    const s = clone(CASE02);
    s.burnoutIfs.find((b) => b.id === 'c2_burn_legal_stop')!.triggerMissingPanelIds = ['c2_p_legal_mine'];
    const f = checkScoringInvariants([s]).findings.filter((x) => x.code === 'risky_burnout_not_fired');
    expect(f.map((x) => x.key)).toEqual([expect.stringContaining('c2_opt_app_risky')]);
    expect(f[0]!.level).toBe('WARN');
  });
});

describe('検査C: 登場者・「先ほど」', () => {
  it('同席していない人物への呼びかけ・自分への敬称・同席者の不在扱い・第一声の「先ほど」を WARN', () => {
    const s = legacy(CASE_04_SCENARIO);
    s.characters.push({ ...s.characters[0]!, id: 'zz_absent', name: '欠席 太郎' });
    const st0 = s.statements.find((x) => x.initiallyVisible)!;
    const speaker = s.characters.find((c) => c.id === st0.speakerId)!;
    const hearingSpeakers = new Set(
      collectNpcLines(s).filter((l) => l.scene.startsWith('hearing')).map((l) => l.speakerId)
    );
    const other = s.characters.find((c) => c.id !== speaker.id && hearingSpeakers.has(c.id))!;
    const fam = (n: string) => n.split(' ')[0];
    st0.text = `先ほど申し上げた通りです。${st0.text}`;
    firstReaction(st0).dialogue = `欠席さん、どう思います？ ${fam(speaker.name)}さんとしては賛成です。${fam(other.name)}は今日は不在ですが。`;
    const r = checkDialoguePresence([s]);
    expect(codes(r.findings)).toEqual(
      expect.arrayContaining(['first_line_back_reference', 'absent_addressed', 'self_honorific', 'present_said_absent'])
    );
    expect(r.findings.every((f) => f.level === 'WARN')).toBe(true);
  });
  it('先頭の話者ラベルは台詞本文から外す', () => {
    expect(stripSpeakerLabel('【助け舟アシスト】田村さん「直近2年なら私が引き受けます。」')).toBe('直近2年なら私が引き受けます。');
    expect(stripSpeakerLabel('そのままの台詞です。')).toBe('そのままの台詞です。');
  });
});

describe('検査D: メタ語', () => {
  it('ゲームの仕組みの語は検出し、普通の複合語・普通語は許可する', () => {
    expect(findMetaWords('そのカードを切ってください').map((m) => m.word)).toEqual(['カード']);
    expect(findMetaWords('プレイヤーの手札が足りない').map((m) => m.word)).toEqual(['プレイヤー', '手札']);
    expect(findMetaWords('ICカードとタッチパネルで受付し、権限を解放します')).toEqual([]);
  });
  it('NPC台詞にメタ語を入れると FAIL', () => {
    const s = legacy(CASE_04_SCENARIO);
    s.statements[0]!.text += ' この設計意図はパネルを開けば分かります。';
    const r = checkMetaWords([s]);
    expect(r.findings.filter((f) => f.level === 'FAIL').map((f) => f.message).join()).toMatch(/設計意図|パネル/);
  });
});

describe('検査E: 未聴取数値の漏れ', () => {
  it('根拠パネルにしかない数値を反論の失敗コーチングで言うと WARN', () => {
    const s = legacy(CASE_04_SCENARIO);
    const obj = s.objections[0]!;
    const panel = s.panels.find((p) => p.id === obj.counterPanelIds[0])!;
    panel.summary += ' 対象は777件。';
    obj.failCoaching = `${obj.failCoaching ?? ''} 777件の実態を示すべきでした。`;
    const r = checkUnheardNumbers([s]);
    const f = r.findings.find((x) => x.location === `objections[${obj.id}].failCoaching` && x.message.includes('777件'));
    expect(f?.level).toBe('WARN');
  });
  it('その場で確定したパネルの数値は漏れにしない', () => {
    const s = legacy(CASE_04_SCENARIO);
    const before = checkUnheardNumbers([s]).findings.length;
    const st = s.statements[0]!;
    const t = st.targets[0]!;
    const r = Object.values(t.reactions).find((x) => x.revealTo === 'unlocked');
    if (r) {
      s.panels.find((p) => p.id === t.panelId)!.summary += ' 年間888時間。';
      r.coachingFeedback = `${r.coachingFeedback ?? ''} 年間888時間が見えました。`;
    }
    expect(checkUnheardNumbers([s]).findings.length).toBe(before);
  });

  describe('仲間集め・決裁の台詞（nemawashi）', () => {
    const meetingLeaks = (s: CaseScenario, location: string, raw: string) =>
      checkUnheardNumbers([s]).findings.filter(
        (f) => f.code === 'meeting_line_reveals_unheard_number' && f.location === location && f.message.includes(raw)
      );
    /** 語句に刺さるパネル／刺さらないパネルを1枚ずつ選ぶ */
    const pickPanels = (s: CaseScenario, fitIds: string[]) => ({
      fit: s.panels.find((p) => fitIds.includes(p.id))!,
      other: s.panels.find((p) => !fitIds.includes(p.id))!,
    });

    it('相手の第一声（statement）が、まだ出していないパネルの数値を言うと WARN', () => {
      const s = clone(CASE_04_SCENARIO);
      const sh = s.nemawashi!.stakeholders[0]!;
      s.panels[0]!.summary += ' 対象は777件。';
      sh.meeting.statement += ' 777件もあるんだぞ。';
      const f = meetingLeaks(s, `nemawashi.stakeholders[${sh.id}].meeting.statement`, '777件');
      expect(f).toHaveLength(1);
      expect(f[0]!.level).toBe('WARN');
    });

    it('刺さったあとの返し（hitReaction）は、刺さるカードのパネルの数値なら許容し、別パネルの数値は WARN', () => {
      const s = clone(CASE_04_SCENARIO);
      const sh = s.nemawashi!.stakeholders[0]!;
      const { fit, other } = pickPanels(s, sh.meeting.hooks.flatMap((h) => h.fitCardIds));
      fit.summary += ' 年間888時間。';
      other.summary += ' 対象は999件。';
      sh.meeting.hitReaction += ' 年間888時間か。999件の件も聞いている。';
      const loc = `nemawashi.stakeholders[${sh.id}].meeting.hitReaction`;
      expect(meetingLeaks(s, loc, '888時間')).toHaveLength(0);
      expect(meetingLeaks(s, loc, '999件')).toHaveLength(1);
    });

    it('3択の返答・お墨付き・決裁の質問／追及／助け舟も検査対象になる', () => {
      const s = clone(CASE_04_SCENARIO);
      const cfg = s.nemawashi!;
      const q = cfg.executiveQuestions[0]!;
      const fitIds = q.meeting.hooks.flatMap((h) => h.fitCardIds);
      const blocker = cfg.stakeholders.find((x) => x.id === q.meeting.blockerStakeholderId)!;
      const blockerReq = blocker.approaches[0]!.requiredPanelIds;
      const other = s.panels.find((p) => !fitIds.includes(p.id) && !blockerReq.includes(p.id))!;
      // 先に聞いた台詞に出た数値は以降の場面で既知になるため、場面ごとに別の数値を入れる
      other.summary += ' 対象は4321件、うち4322件、4323件。';
      q.questionText += ' 4321件をどうする？';
      q.meeting.secondStrike.challenge += ' 4322件は？';
      q.meeting.secondStrike.assistLine += ' 4323件は把握しています。';
      const sh = cfg.stakeholders[0]!;
      sh.meeting.choices[0]!.reply += ' 4321件ですね。';
      const endorsed = sh.approaches.find((a) => a.endorsement)!;
      endorsed.endorsement!.scope += '（4321件まで）';
      const found = checkUnheardNumbers([s]).findings
        .filter((f) => f.code === 'meeting_line_reveals_unheard_number' && /432[123]件/.test(f.message))
        .map((f) => f.location);
      expect(found).toEqual(
        expect.arrayContaining([
          `nemawashi.executiveQuestions[${q.id}].questionText`,
          `nemawashi.executiveQuestions[${q.id}].meeting.secondStrike.challenge`,
          `nemawashi.executiveQuestions[${q.id}].meeting.secondStrike.assistLine`,
          `nemawashi.stakeholders[${sh.id}].meeting.choices[${sh.meeting.choices[0]!.id}].reply`,
          `nemawashi.stakeholders[${sh.id}].approaches[${endorsed.id}].endorsement`,
        ])
      );
    });

    it('助け舟は、味方の部長の協力に要った根拠パネルの数値なら許容する', () => {
      const s = clone(CASE_04_SCENARIO);
      const cfg = s.nemawashi!;
      const q = cfg.executiveQuestions[0]!;
      const blocker = cfg.stakeholders.find((x) => x.id === q.meeting.blockerStakeholderId)!;
      const req = s.panels.find((p) => blocker.approaches[0]!.requiredPanelIds.includes(p.id))!;
      req.summary += ' 年間5555時間。';
      q.meeting.secondStrike.assistLine += ' 年間5555時間の話です。';
      expect(meetingLeaks(s, `nemawashi.executiveQuestions[${q.id}].meeting.secondStrike.assistLine`, '5555時間')).toHaveLength(0);
    });
  });
});

describe('allowlist', () => {
  const f: SemanticFinding = {
    check: 'A',
    code: 'number_from_other_option',
    level: 'FAIL',
    caseId: 'x',
    key: 'A:number_from_other_option:x:o1',
    location: 'objections[o1]',
    message: 'm',
  };
  it('登録済みの FAIL は理由付きで ALLOWED に落とし、未使用の登録は古い登録として返す', () => {
    const r = applyAllowlist([f], [
      { key: f.key, reason: '別タスクで修正予定' },
      { key: 'A:number_from_other_option:x:gone', reason: '直した' },
    ]);
    expect(r.findings[0]!.level).toBe('ALLOWED');
    expect(r.findings[0]!.allowReason).toBe('別タスクで修正予定');
    expect(r.staleAllowKeys).toEqual(['A:number_from_other_option:x:gone']);
  });
});

describe('実データ（verify ゲート）', () => {
  const report = runSemanticChecks(SCENARIOS);
  it('FAIL 0（既知の指摘は allowlist に理由付きで登録）', () => {
    const fails = report.findings.filter((x) => x.level === 'FAIL').map((x) => `${x.key} ${x.message}`);
    expect(fails).toEqual([]);
  });
  it('allowlist に古い登録がない', () => {
    expect(report.staleAllowKeys).toEqual([]);
  });
  it('8検査すべての検査対象率を出し、検査F・G・H（追撃整合・意味フレーム整合・根回し決裁対話整合）が WARN 0', () => {
    expect(report.coverage.map((c) => c.check)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
    expect(report.coverage.find((c) => c.check === 'A')!.examined).toBe(35);
    const fghWarns = report.findings.filter((x) => x.check === 'F' || x.check === 'G' || x.check === 'H');
    expect(fghWarns).toEqual([]);
  });
  it('検査G（意味フレーム整合）は「台帳の古さ」×手順カードのような不整合を確実に検知する', () => {
    const broken = clone(SCENARIOS.find((s) => s.id === 'case08_realestate_migration')!);
    const t1 = broken.statements.find((s) => s.id === 'c8_s1')!.targets.find((t) => t.id === 'c8_t1')!;
    t1.phrase = '台帳の古さ';
    const r = runSemanticChecks([broken], { only: ['G'] });
    expect(r.findings.some((f) => f.code === 'frame_mismatch_quality_vs_workflow' && f.location === 'c8_s1/c8_t1')).toBe(true);
  });
  it('検査G（スキーマ駆動 asksSlot）は既出数値語句に volume 単体を当てる冗長設計を検知する', () => {
    const broken = clone(SCENARIOS.find((s) => s.id === 'case00_tutorial')!);
    const t9 = broken.statements.flatMap((s) => s.targets).find((t) => t.id === 'c0_t9')!;
    t9.effectiveCardIds = ['card_volume'];
    const r = runSemanticChecks([broken], { only: ['G'] });
    expect(r.findings.some((f) => f.code === 'redundant_volume_ask' && f.location.endsWith('/c0_t9'))).toBe(true);
  });
  it('検査G-3（ハイライト外れ検知）は本文に本命手がかりがあるのに phrase から漏れている設計を検知する', () => {
    const broken = clone(SCENARIOS.find((s) => s.id === 'case11_knowledge_foundation')!);
    const t4 = broken.statements.find((s) => s.id === 'c11_s2')!.targets.find((t) => t.id === 'c11_t4')!;
    t4.phrase = '全メンバーで一斉に書き溜め';
    const r = runSemanticChecks([broken], { only: ['G'] });
    expect(r.findings.some((f) => f.code === 'highlight_omits_effective_cue' && f.location === 'c11_s2/c11_t4')).toBe(true);
  });
  it('検査G-4（共起ミス落ち検知）は phrase 喚起フレームと一致する初期特化カードの default_miss 落ちを検知する', () => {
    const broken = clone(SCENARIOS.find((s) => s.id === 'case11_knowledge_foundation')!);
    const t4 = broken.statements.find((s) => s.id === 'c11_s2')!.targets.find((t) => t.id === 'c11_t4')!;
    t4.phrase = '来月から全メンバーで一斉に書き溜め';
    t4.partialCardIds = (t4.partialCardIds ?? []).filter((id) => id !== 'c11_support_flow');
    delete t4.reactions.c11_support_flow;
    const r = runSemanticChecks([broken], { only: ['G'] });
    expect(
      r.findings.some((f) => f.code === 'phrase_frame_falls_to_miss' && f.location === 'c11_s2/c11_t4/c11_support_flow')
    ).toBe(true);
  });
  it('検査H（根回し・決裁対話整合）は pitch にない数値を hitReaction が先読みして納得する設計を検知する', () => {
    const broken = clone(SCENARIOS.find((s) => s.id === 'case11_knowledge_foundation')!);
    const sup = broken.nemawashi!.stakeholders.find((s) => s.id === 'c11_nm_support')!;
    sup.meeting.hooks[0]!.fitCardIds = ['c11_p_metric'];
    const r = runSemanticChecks([broken], { only: ['H'] });
    expect(
      r.findings.some(
        (f) => f.code === 'nemawashi_hit_unspoken_number' && f.location === 'stakeholder:c11_nm_support/c11_mh_sup_load/c11_p_metric'
      )
    ).toBe(true);
  });
});
