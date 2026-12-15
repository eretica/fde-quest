/**
 * ヘッドレスCLIプレイテスター本体（scripts/playtest-cli.mjs が esbuild でバンドルして実行）。
 *
 * 実ゲームエンジンで「ネタバレなしのプレイヤー視点」を1手ずつ通しプレイする。
 * 大原則: 画面に出ない情報（未解放パネルの答え・reaction の grade・3択の best/ok/bad・未出現証言）は
 * フェーズ進行中の標準出力に出さない。最終リザルトのみ振り返りとして全開示する。
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  LEVEL_RULES,
  SCENARIOS_BY_ID,
  getScenarioCards,
  getScenarioCardsById,
  getUnlockedScenarioCards,
} from '@/data';
import {
  applyHearingOutcome,
  buildBalancedDeckFromCards,
  cardHearingEngine,
  createInitialHearingState,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  getInterruptChoicesForDisplay,
  getQuestionChoices,
  isProposalOptionUnlocked,
  resolveInterruptChoice,
  shuffleOptionsDeterministic,
  shuffleQuestionChoicesForDisplay,
} from '@/engine';
import type {
  CaseScenario,
  EvaluationResult,
  HearingSessionState,
  HearingTurnOutcome,
  InterruptEvent,
  ObjectionTurnResult,
  PlayerProgress,
  ProposalEvaluation,
  ProposalPlacement,
  SkillCard,
} from '@/types';

type Phase = 'hearing' | 'proposal' | 'objection' | 'result';

interface PlaytestState {
  version: 1;
  caseId: string;
  level: number;
  phase: Phase;
  hearing: HearingSessionState;
  proposalPlacement: ProposalPlacement;
  proposalEvaluation: ProposalEvaluation | null;
  objectionIndex: number;
  objectionResults: ObjectionTurnResult[];
  result: EvaluationResult | null;
}

class CliError extends Error {}

const out: string[] = [];
const say = (line = ''): void => {
  out.push(line);
};
const flush = (): void => {
  process.stdout.write(`${out.join('\n')}\n`);
  out.length = 0;
};

const EXPRESSION_LABEL: Record<string, string> = {
  neutral: '平常',
  guarded: '警戒',
  sweating: '冷や汗',
  impressed: '感心',
  angry: '怒り',
};

// ---------- 引数 ----------

interface ParsedArgs {
  command: string;
  opts: Record<string, string>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const [command = '', ...rest] = argv;
  const opts: Record<string, string> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i]!;
    if (!token.startsWith('--')) throw new CliError(`不明な引数: ${token}`);
    const key = token.slice(2);
    const next = rest[i + 1];
    if (next === undefined || next.startsWith('--')) {
      opts[key] = '';
    } else {
      opts[key] = next;
      i += 1;
    }
  }
  return { command, opts };
}

function need(opts: Record<string, string>, key: string): string {
  const v = opts[key];
  if (v === undefined || v === '') throw new CliError(`--${key} が必要です`);
  return v;
}

// ---------- 状態ファイル ----------

function loadState(opts: Record<string, string>): PlaytestState {
  const path = resolve(need(opts, 'state'));
  if (!existsSync(path)) throw new CliError(`状態ファイルがありません: ${path}`);
  return JSON.parse(readFileSync(path, 'utf8')) as PlaytestState;
}

function saveState(opts: Record<string, string>, state: PlaytestState): void {
  writeFileSync(resolve(need(opts, 'state')), JSON.stringify(state, null, 2));
}

function scenarioOf(state: PlaytestState): CaseScenario {
  const scenario = SCENARIOS_BY_ID[state.caseId];
  if (!scenario) throw new CliError(`未登録の案件です: ${state.caseId}`);
  return scenario;
}

// ---------- 表示ヘルパー ----------

const nameOf = (scenario: CaseScenario, speakerId: string): string =>
  scenario.characters.find((c) => c.id === speakerId)?.name ?? speakerId;

function targetModeOf(card: SkillCard): string {
  return card.canUseWithoutTarget ? 'optional（証言の語句を指定／盤面全体にも使用可）' : 'required（証言の語句を指定）';
}

function renderPanels(scenario: CaseScenario, state: HearingSessionState): void {
  say('■ 要件パネル');
  for (const panel of scenario.panels) {
    const st = state.panelStates[panel.id] ?? 'locked';
    if (st === 'unlocked') {
      say(`  [${panel.code}] ✅確定 ${panel.title}: ${panel.summary}`);
    } else if (st === 'hinted') {
      say(`  [${panel.code}] 🔍輪郭 ${panel.hintText}`);
    } else {
      say(`  [${panel.code}] 🌫未解放 ${panel.fogTitle}`);
    }
  }
}

function renderStatements(scenario: CaseScenario, state: HearingSessionState): void {
  say('■ 表示中の証言（🔥=今が聞きどき）');
  for (const st of scenario.statements) {
    if (!state.visibleStatementIds.includes(st.id)) continue;
    const hotSt = state.hotStatementIds.includes(st.id) ? ' 🔥NEW' : '';
    say(`  ${st.id} 【${st.topicLabel}】${nameOf(scenario, st.speakerId)}${hotSt}`);
    say(`    「${st.text}」`);
    for (const t of st.targets) {
      const hot = state.hotTargetIds.includes(t.id) ? ' 🔥' : '';
      say(`    - ハイライト: statementId=${st.id} targetId=${t.id} phrase=「${t.phrase}」${hot}`);
    }
  }
}

function renderHand(scenario: CaseScenario, state: HearingSessionState): void {
  const cardsById = getScenarioCardsById(scenario);
  say('■ 手札');
  for (const id of state.handCardIds) {
    const card = cardsById[id];
    if (!card) continue;
    const check = cardHearingEngine.canPlayCard?.(state, card, scenario);
    const mark = check && !check.playable ? ` ⛔${check.reason ?? '使用不可'}` : '';
    say(`  ${card.id} 「${card.name}」 AP${card.apCost} / ${card.effectSummary}`);
    say(`    targetMode=${targetModeOf(card)}${mark}`);
    say(`    例: ${card.exampleUtterance}`);
  }
}

function renderBoard(scenario: CaseScenario, state: HearingSessionState): void {
  say(
    `■ 盤面: ターン${state.turn} / AP ${state.remainingAp}/${state.maxAp} / 信頼 ${state.trust}/${state.maxTrust}`
  );
  if (state.pendingInterrupt) {
    renderInterrupt(state.pendingInterrupt);
    return;
  }
  renderStatements(scenario, state);
  renderPanels(scenario, state);
  renderHand(scenario, state);
  if (state.remainingAp <= 0) {
    say('※ APが尽きました。`proposal-view` で提案書フェーズへ進んでください。');
  }
}

function renderInterrupt(event: InterruptEvent): void {
  say(`⚡ 突発イベント「${event.title}」（先に対応が必要です）`);
  say(`  クライアント: 「${event.promptDialogue}」`);
  say('  選択肢（`interrupt --choice <A/B/C>` で回答）:');
  getInterruptChoicesForDisplay(event).forEach((c, i) => {
    say(`   - ${CHOICE_LABELS[i]}: ${c.label} — 「${c.utterance}」`);
  });
}

function renderBrief(scenario: CaseScenario): void {
  const b = scenario.brief;
  say(`■ ブリーフィング: ${scenario.title}（${scenario.subtitle}） [${b.caseCode}]`);
  say(`  クライアント: ${b.clientName}（${b.industry}） / 依頼者: ${b.senderName} ${b.senderTitle}`);
  say(`  件名: ${b.emailSubject}`);
  for (const line of b.emailBody.split('\n')) say(`  | ${line}`);
  say(`  予算感: ${b.budgetHint} / 納期感: ${b.deadlineHint}`);
  say(`  商談ゴール: ${b.meetingGoal}`);
  say('■ 出席者');
  for (const c of scenario.characters) {
    say(`  ${c.id}: ${c.name}（${c.title}）`);
  }
  if (b.preSharedMaterials?.length) {
    say('■ 事前共有資料');
    for (const m of b.preSharedMaterials) {
      say(`  [${m.docType}] ${m.title}: ${m.summary}`);
      for (const bullet of m.bullets) say(`    ・${bullet}`);
    }
  }
}

function renderTurnOutcome(
  scenario: CaseScenario,
  before: HearingSessionState,
  after: HearingSessionState,
  outcome: HearingTurnOutcome
): void {
  const cardsById = getScenarioCardsById(scenario);
  say(`🗣 あなた: 「${outcome.playerQuestion}」`);
  const expr = EXPRESSION_LABEL[outcome.clientReply.expression] ?? outcome.clientReply.expression;
  say(`💬 ${nameOf(scenario, outcome.clientReply.speakerId)}（表情:${expr}）: 「${outcome.clientReply.dialogue}」`);
  if (outcome.cutInText) say(`⚡ カットイン: ${outcome.cutInText}`);
  const apDelta = after.remainingAp - before.remainingAp;
  say(
    `信頼 ${before.trust} → ${after.trust}（${fmt(after.trust - before.trust)}） / AP ${before.remainingAp} → ${after.remainingAp}（${fmt(apDelta)}）`
  );
  if (outcome.comboTriggered) say(`🔗 コンボ: ${outcome.comboTriggered.label}`);
  if (outcome.hotWindowBonus) say(`🔥 ${outcome.hotWindowBonus.label}`);
  for (const upd of outcome.panelUpdates) {
    const panel = scenario.panels.find((p) => p.id === upd.panelId);
    if (!panel) continue;
    const now = after.panelStates[upd.panelId];
    if (now === before.panelStates[upd.panelId]) continue;
    if (now === 'unlocked') say(`📌 パネル更新 [${panel.code}] 確定: ${panel.title} — ${panel.summary}`);
    else if (now === 'hinted') say(`📌 パネル更新 [${panel.code}] 輪郭: ${panel.hintText}`);
  }
  for (const id of outcome.newStatementIds) {
    const st = scenario.statements.find((s) => s.id === id);
    if (st) say(`🆕 新しい証言が出現: ${id}【${st.topicLabel}】`);
  }
  for (const id of outcome.inspiredCardIds) {
    const card = cardsById[id];
    if (card) say(`💡 ひらめき! 手札に追加: ${card.id}「${card.name}」${card.inspireWhen ? `（${card.inspireWhen.hintLabel}）` : ''}`);
  }
  say(`🎓 コーチング: ${outcome.coachingFeedback}`);
}

/** 選択肢idに best/ok/bad が含まれ得るため、表示・指定は表示順の記号（A/B/C…）に置き換える */
const CHOICE_LABELS = 'ABCDEFGH';
function resolveChoiceId(displayOrder: Array<{ id: string }>, given: string): string | null {
  const idx = CHOICE_LABELS.indexOf(given.toUpperCase());
  if (given.length === 1 && idx >= 0 && idx < displayOrder.length) return displayOrder[idx]!.id;
  return null;
}

const slotLetter = (i: number): string => CHOICE_LABELS[i] ?? String(i + 1);

const fmt = (n: number): string => (n >= 0 ? `+${n}` : `${n}`);

// ---------- 結果判定 ----------

function buildProgress(level: number): PlayerProgress {
  const rule = LEVEL_RULES.find((r) => r.level === level) ?? LEVEL_RULES[0]!;
  return {
    schemaVersion: 0,
    level: rule.level,
    exp: rule.requiredExp,
    deckCapacity: rule.deckCapacity,
    unlockedCardIds: [],
    deckCardIds: [],
    stageDecks: {},
    stageRecords: {},
    settings: { muted: true, textSpeed: 'instant' },
  };
}

function finalize(
  state: PlaytestState,
  scenario: CaseScenario,
  abortedReason?: 'trust_depleted'
): void {
  const proposalEvaluation =
    state.proposalEvaluation ?? evaluateProposal(scenario, {}, state.hearing.panelStates);
  state.proposalEvaluation = proposalEvaluation;
  state.result = evaluateFinalResult({
    scenario,
    hearing: abortedReason ? { ...state.hearing, trust: 0 } : state.hearing,
    proposalEvaluation,
    objectionResults: state.objectionResults,
    progress: buildProgress(state.level),
    allCards: getScenarioCards(scenario),
    levelRules: LEVEL_RULES,
    abortedReason,
  });
  state.phase = 'result';
}

function renderResult(scenario: CaseScenario, state: PlaytestState): void {
  const r = state.result;
  if (!r) return;
  say('========== 最終リザルト（ここから全開示） ==========');
  if (r.abortedReason) say('⚠ 信頼度が0になり商談は打ち切りになりました');
  say(`ランク: ${r.rank} / 総合スコア: ${r.totalScore} / クリア: ${r.cleared ? 'はい' : 'いいえ'}`);
  say(
    `4軸: 要件発掘 ${r.axes.discovery} / 地雷回避 ${r.axes.landmineAvoidance} / 提案構築 ${r.axes.proposalQuality} / 説得・信頼 ${r.axes.persuasion}`
  );
  say(`発掘パネル: ${r.unlockedPanelIds.length}/${scenario.panels.length}`);
  if (r.missedLandmineIds.length) {
    say(`未回避の地雷パネル: ${r.missedLandmineIds.map((id) => scenario.panels.find((p) => p.id === id)?.title ?? id).join(' / ')}`);
  }
  say('■ 提案書の評価');
  for (const s of r.proposalEvaluation.slotResults) {
    say(`  ${s.slotId}: ${s.optionTitle ?? '(未選択)'} → ${s.grade} ${s.score}点 ${s.hasEvidenceBacking === false ? '[裏付け未確認]' : ''}`);
  }
  for (const syn of r.proposalEvaluation.triggeredSynergies) say(`  ✨シナジー: ${syn.label}`);
  say('■ 反論バトル');
  for (const o of r.objectionResults) say(`  ${o.objectionId}: ${o.outcome}（信頼${fmt(o.trustDelta)}） 根拠=${o.selectedPanelIds.join(',')}`);
  say(`■ 炎上IF（${r.triggeredBurnouts.length}件）`);
  for (const b of r.triggeredBurnouts) say(`  🔥 ${b.monthsLater}ヶ月後: ${b.title} — ${b.summary}`);
  say(`獲得EXP: ${r.expGained}`);
  say('■ 全ターンログ');
  for (const log of state.hearing.logs) {
    const tgt = log.targetPhrase ? ` →「${log.targetPhrase}」` : '';
    say(
      `  T${log.turn} ${log.actionLabel}${tgt} / 信頼${fmt(log.trustDelta)} AP${fmt(log.apDelta)} / ${log.feedbackTag}${log.questionChoiceGrade ? `(聞き方:${log.questionChoiceGrade})` : ''}${log.revealedPanelIds.length ? ` / パネル:${log.revealedPanelIds.join(',')}` : ''}`
    );
  }
}

// ---------- 反論表示 ----------

function renderObjection(scenario: CaseScenario, state: PlaytestState): void {
  const objection = scenario.objections[state.objectionIndex];
  if (!objection) return;
  say(
    `■ 決裁者反論 ${state.objectionIndex + 1}/${scenario.objections.length} / 信頼 ${state.hearing.trust}/${state.hearing.maxTrust}`
  );
  say(`🗣 ${nameOf(scenario, objection.speakerId)}: 「${objection.argument}」`);
  say(`  ヒント: ${objection.weaknessHint}`);
  say(`  必要な根拠枚数: ${objection.requiredEvidenceCount}枚`);
  say('  使用可能な解放済みパネル（`objection --panels "id1,id2"`）:');
  const unlocked = scenario.panels.filter((p) => state.hearing.panelStates[p.id] === 'unlocked');
  if (unlocked.length === 0) say('   （なし。`--panels none` で根拠なしのまま挑む）');
  for (const p of unlocked) say(`   - ${p.id} [${p.code}] ${p.title}: ${p.summary}`);
}

// ---------- コマンド ----------

function cmdStart(opts: Record<string, string>): void {
  const caseId = need(opts, 'case');
  const level = Number(opts.level ?? '1');
  if (!Number.isInteger(level) || level < 1) throw new CliError('--level は1以上の整数');
  need(opts, 'state');
  const scenario = SCENARIOS_BY_ID[caseId];
  if (!scenario) {
    throw new CliError(`未登録の案件: ${caseId}（登録済み: ${Object.keys(SCENARIOS_BY_ID).join(', ')}）`);
  }
  const rule = LEVEL_RULES.find((r) => r.level === level) ?? LEVEL_RULES[LEVEL_RULES.length - 1]!;
  const deck = buildBalancedDeckFromCards(getUnlockedScenarioCards(scenario, level), rule.deckCapacity);
  const seed = opts.seed !== undefined ? Number(opts.seed) >>> 0 : (Date.now() >>> 0);
  const hearing = createInitialHearingState(scenario, deck, {
    seed,
    interruptMode: 'random',
  });
  const state: PlaytestState = {
    version: 1,
    caseId,
    level,
    phase: 'hearing',
    hearing,
    proposalPlacement: {},
    proposalEvaluation: null,
    objectionIndex: 0,
    objectionResults: [],
    result: null,
  };
  saveState(opts, state);
  say(`=== ヒアリング開始: ${caseId} / Lv${level}（デッキ${deck.length}枚） ===`);
  renderBrief(scenario);
  say('');
  renderBoard(scenario, hearing);
}

async function cmdPlay(opts: Record<string, string>): Promise<void> {
  const state = loadState(opts);
  const scenario = scenarioOf(state);
  if (state.phase !== 'hearing') throw new CliError(`現在のフェーズは ${state.phase} です（play はヒアリング中のみ）`);
  const hearing = state.hearing;
  const cardId = need(opts, 'card');
  const cardsById = getScenarioCardsById(scenario);
  const card = cardsById[cardId];
  if (!card || !hearing.handCardIds.includes(cardId)) {
    throw new CliError(`手札にないカードです: ${cardId}（手札: ${hearing.handCardIds.join(', ')}）`);
  }
  const check = cardHearingEngine.canPlayCard?.(hearing, card, scenario);
  if (check && !check.playable) {
    say(`⛔ 使用不可: ${check.reason ?? 'このカードは現在使えません'}`);
    return;
  }

  const statementId = opts.statement || undefined;
  const targetId = opts.target || undefined;
  if (Boolean(statementId) !== Boolean(targetId)) {
    throw new CliError('--statement と --target は両方指定してください');
  }
  if (!statementId && !card.canUseWithoutTarget) {
    throw new CliError(`「${card.name}」は証言の語句指定が必要です（--statement/--target）`);
  }
  if (statementId && targetId) {
    const st = scenario.statements.find((s) => s.id === statementId);
    if (!st || !hearing.visibleStatementIds.includes(statementId)) {
      throw new CliError(`表示中でない証言です: ${statementId}`);
    }
    if (!st.targets.some((t) => t.id === targetId)) {
      throw new CliError(`証言 ${statementId} に存在しない targetId です: ${targetId}`);
    }
  }

  let questionChoiceId: string | undefined;
  if (statementId && targetId) {
    const choices = getQuestionChoices(scenario, statementId, targetId, cardId);
    if (choices) {
      const shuffled = shuffleQuestionChoicesForDisplay(
        choices,
        `${scenario.id}:${statementId}:${targetId}:${cardId}`
      );
      if (!opts.choice) {
        say(`🎯 勝負どころ! 「${card.name}」の聞き方を選んでください（--choice <A/B/C> を付けて再実行）`);
        shuffled.forEach((c, i) => say(`  - ${CHOICE_LABELS[i]}: 「${c.utterance}」`));
        return;
      }
      const picked = resolveChoiceId(shuffled, opts.choice);
      if (!picked) {
        throw new CliError(`不明な choice です: ${opts.choice}（候補: ${shuffled.map((_, i) => CHOICE_LABELS[i]).join('/')}）`);
      }
      questionChoiceId = picked;
    }
  }

  const input = { mode: 'card' as const, cardId, statementId, targetId, questionChoiceId };
  const outcome = await cardHearingEngine.resolveTurn(hearing, input, scenario, cardsById);
  const next = applyHearingOutcome(hearing, input, outcome, cardsById, scenario);
  state.hearing = next;

  renderTurnOutcome(scenario, hearing, next, outcome);
  say('');
  if (next.trust <= 0) {
    say('💥 信頼度が0になり、商談は打ち切りになりました。');
    finalize(state, scenario, 'trust_depleted');
    saveState(opts, state);
    renderResult(scenario, state);
    return;
  }
  saveState(opts, state);
  renderBoard(scenario, next);
}

function cmdInterrupt(opts: Record<string, string>): void {
  const state = loadState(opts);
  const scenario = scenarioOf(state);
  if (!state.hearing.pendingInterrupt) throw new CliError('対応待ちの割り込みはありません');
  const event = state.hearing.pendingInterrupt;
  const choiceId = resolveChoiceId(getInterruptChoicesForDisplay(event), need(opts, 'choice'));
  if (!choiceId) {
    throw new CliError(`不明な choice です（候補: ${event.choices.map((_, i) => CHOICE_LABELS[i]).join('/')}）`);
  }
  const before = state.hearing;
  const next = resolveInterruptChoice(before, scenario, choiceId);
  if (next === before || !next.lastInterruptResult) {
    throw new CliError(`選択肢の解決に失敗しました: ${choiceId}`);
  }
  state.hearing = next;
  const r = next.lastInterruptResult;
  say(`⚡ 「${r.eventTitle}」への回答: ${r.choiceLabel}`);
  say(`💬 ${nameOf(scenario, event.speakerId)}: 「${r.replyDialogue}」`);
  say(`信頼 ${before.trust} → ${next.trust}（${fmt(r.trustDelta)}） / AP ${before.remainingAp} → ${next.remainingAp}（${fmt(r.apDelta)}）`);
  for (const id of r.inspiredCardIds ?? []) {
    const card = getScenarioCardsById(scenario)[id];
    if (card) say(`💡 ひらめき! 手札に追加: ${card.id}「${card.name}」`);
  }
  say(`🎓 コーチング: ${r.coachingFeedback}`);
  say('');
  if (next.trust <= 0) {
    say('💥 信頼度が0になり、商談は打ち切りになりました。');
    finalize(state, scenario, 'trust_depleted');
    saveState(opts, state);
    renderResult(scenario, state);
    return;
  }
  saveState(opts, state);
  renderBoard(scenario, next);
}

function renderProposal(scenario: CaseScenario, state: PlaytestState): void {
  say('=== 提案書ビルダー（章ごとに1案を選択）===');
  say('提出: `proposal-submit --state <file> --slots "slotId=A,slotId=B,..."`（A/B/C は各章の案の記号）');
  for (const chapter of scenario.proposalChapters) {
    say(`■ 第${chapter.chapterNumber}章 slotId=${chapter.slotId}「${chapter.label}」`);
    say(`  問い: ${chapter.promptQuestion}`);
    shuffleOptionsDeterministic(chapter.options, scenario.id, chapter.slotId).forEach((opt, i) => {
      const backed = isProposalOptionUnlocked(opt, state.hearing.panelStates)
        ? '裏付け済み'
        : '裏付け未確認';
      say(`  - ${slotLetter(i)}: 「${opt.title}」[${backed}]`);
      say(`      ${opt.summary}`);
      if (opt.tagline) say(`      方向性: ${opt.tagline}`);
      if (opt.merit) say(`      魅力: ${opt.merit}`);
      if (opt.assumption) say(`      前提・トレードオフ: ${opt.assumption}`);
      if (opt.tradeoff) {
        say(`      速度${opt.tradeoff.speed} / インパクト${opt.tradeoff.impact} / 安全性${opt.tradeoff.safety}`);
      }
    });
  }
}

function cmdProposalView(opts: Record<string, string>): void {
  const state = loadState(opts);
  const scenario = scenarioOf(state);
  if (state.phase === 'objection' || state.phase === 'result') {
    throw new CliError(`現在のフェーズは ${state.phase} です`);
  }
  if (state.hearing.pendingInterrupt) throw new CliError('先に突発イベントに回答してください（interrupt）');
  state.phase = 'proposal';
  saveState(opts, state);
  say(`■ ヒアリング終了: ターン${state.hearing.turn} / 信頼 ${state.hearing.trust}/${state.hearing.maxTrust}`);
  renderPanels(scenario, state.hearing);
  say('');
  renderProposal(scenario, state);
}

function cmdProposalSubmit(opts: Record<string, string>): void {
  const state = loadState(opts);
  const scenario = scenarioOf(state);
  if (state.phase !== 'proposal') throw new CliError('先に `proposal-view` で提案書フェーズへ進んでください');
  const placement: ProposalPlacement = {};
  const spec = opts.slots ?? '';
  for (const pair of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const [slotId, pick] = pair.split('=').map((s) => s.trim());
    const chapter = scenario.proposalChapters.find((c) => c.slotId === slotId);
    if (!slotId || !pick || !chapter) throw new CliError(`不正なスロット指定: ${pair}`);
    const ordered = shuffleOptionsDeterministic(chapter.options, scenario.id, chapter.slotId);
    const option = ordered[CHOICE_LABELS.indexOf(pick.toUpperCase())];
    if (pick.length !== 1 || !option) {
      throw new CliError(`章 ${slotId} に存在しない案です: ${pick}（候補: ${ordered.map((_, i) => slotLetter(i)).join('/')}）`);
    }
    placement[slotId] = option.id;
  }
  state.proposalPlacement = placement;
  state.proposalEvaluation = evaluateProposal(scenario, placement, state.hearing.panelStates);
  say(`■ 提案書を提出しました（${Object.keys(placement).length}/${scenario.proposalChapters.length}章を選択）`);

  if (scenario.objections.length === 0) {
    finalize(state, scenario);
    saveState(opts, state);
    renderResult(scenario, state);
    return;
  }
  state.phase = 'objection';
  state.objectionIndex = 0;
  state.objectionResults = [];
  saveState(opts, state);
  say('');
  renderObjection(scenario, state);
}

function cmdObjection(opts: Record<string, string>): void {
  const state = loadState(opts);
  const scenario = scenarioOf(state);
  if (state.phase !== 'objection') throw new CliError(`現在のフェーズは ${state.phase} です（objection は反論フェーズのみ）`);
  const objection = scenario.objections[state.objectionIndex];
  if (!objection) throw new CliError('現在の反論がありません');
  const raw = opts.panels ?? '';
  const selected = raw === 'none' ? [] : raw.split(',').map((s) => s.trim()).filter(Boolean);
  for (const id of selected) {
    if (state.hearing.panelStates[id] !== 'unlocked') {
      throw new CliError(`解放済みでないパネルは使えません: ${id}`);
    }
  }
  const result = evaluateObjection(objection, selected, {
    chapters: scenario.proposalChapters,
    placement: state.proposalPlacement ?? {},
  });
  const label = { perfect: '成功', partial: '部分成功（あと一歩）', failed: '失敗' }[result.outcome];
  const before = state.hearing.trust;
  state.hearing = {
    ...state.hearing,
    trust: Math.max(0, Math.min(state.hearing.maxTrust, before + result.trustDelta)),
  };
  state.objectionResults.push(result);
  say(`■ 反論 ${state.objectionIndex + 1}/${scenario.objections.length} の結果: ${label}`);
  if (result.cutInText) say(`⚡ ${result.cutInText}`);
  say(`💬 ${nameOf(scenario, objection.speakerId)}: 「${result.responseDialogue}」`);
  say(`信頼 ${before} → ${state.hearing.trust}（${fmt(result.trustDelta)}）`);
  say(`🎓 コーチング: ${result.coachingFeedback}`);
  say('');

  const trustZero = state.hearing.trust <= 0;
  const nextIndex = state.objectionIndex + 1;
  if (!trustZero && nextIndex < scenario.objections.length) {
    state.objectionIndex = nextIndex;
    saveState(opts, state);
    renderObjection(scenario, state);
    return;
  }
  finalize(state, scenario, trustZero ? 'trust_depleted' : undefined);
  saveState(opts, state);
  renderResult(scenario, state);
}

function cmdStatus(opts: Record<string, string>): void {
  const state = loadState(opts);
  const scenario = scenarioOf(state);
  say(`=== 状態: ${state.caseId} / Lv${state.level} / フェーズ: ${state.phase} ===`);
  switch (state.phase) {
    case 'hearing':
      renderBoard(scenario, state.hearing);
      break;
    case 'proposal':
      renderPanels(scenario, state.hearing);
      say('');
      renderProposal(scenario, state);
      break;
    case 'objection':
      renderObjection(scenario, state);
      break;
    case 'result':
      renderResult(scenario, state);
      break;
  }
}

const USAGE = `使い方: npm run playtest -- <subcommand> [options]
  start --case <caseId> --level <N> --state <file> [--seed <n>]
  play --state <file> --card <cardId> [--statement <id> --target <id>] [--choice <A/B/C>]
  interrupt --state <file> --choice <A/B/C>
  proposal-view --state <file>
  proposal-submit --state <file> --slots "slotId1=A,slotId2=C"   （A/B/C は proposal-view の案の記号）
  objection --state <file> --panels "p1,p2"   （根拠なしは --panels none）
  status --state <file>`;

export async function main(argv: string[]): Promise<number> {
  try {
    const { command, opts } = parseArgs(argv);
    switch (command) {
      case 'start':
        cmdStart(opts);
        break;
      case 'play':
        await cmdPlay(opts);
        break;
      case 'interrupt':
        cmdInterrupt(opts);
        break;
      case 'proposal-view':
        cmdProposalView(opts);
        break;
      case 'proposal-submit':
        cmdProposalSubmit(opts);
        break;
      case 'objection':
        cmdObjection(opts);
        break;
      case 'status':
        cmdStatus(opts);
        break;
      default:
        say(USAGE);
        flush();
        return command ? 1 : 0;
    }
    flush();
    return 0;
  } catch (err) {
    flush();
    process.stderr.write(`ERROR: ${err instanceof Error ? err.message : String(err)}\n`);
    return 1;
  }
}
