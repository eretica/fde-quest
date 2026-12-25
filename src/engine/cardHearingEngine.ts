import type {
  AmbiguousTarget,
  CardPlayability,
  CaseScenario,
  ComboTrigger,
  GlobalCardAction,
  HearingEngineAdapter,
  HearingInput,
  HearingLogEntry,
  HearingSessionState,
  HearingTurnOutcome,
  HighRiskSafeCondition,
  InterruptChoice,
  InterruptEvent,
  InterruptPlan,
  InterruptResult,
  PanelRevealState,
  PanelStateUpdate,
  QuestionChoice,
  SkillCard,
  TargetCardReaction,
} from '@/types';
import { buildCommonInterrupts } from '@/data/commonInterrupts';
import {
  COMMON_CARDS_BY_ID,
  SUMMARIZE_CARD_IDS,
  VOLUME_CARD_IDS,
} from '@/data/commonCards';
import { normalizeDialogueBody } from './dialogueQuote';
import { adaptCoachingToHand, dropResolvedAdvice } from './coachingHand';

const REVEAL_ORDER: Record<PanelRevealState, number> = {
  locked: 0,
  hinted: 1,
  unlocked: 2,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function upgradeRevealState(
  current: PanelRevealState,
  desired?: PanelRevealState
): PanelRevealState {
  if (!desired) return current;
  return REVEAL_ORDER[desired] > REVEAL_ORDER[current] ? desired : current;
}

function countUnlockedPanels(panelStates: Record<string, PanelRevealState>): number {
  return Object.values(panelStates).filter((s) => s === 'unlocked').length;
}

function getDiscoveredPanelIds(
  panelStates: Record<string, PanelRevealState>
): string[] {
  return Object.entries(panelStates)
    .filter(([, st]) => st === 'hinted' || st === 'unlocked')
    .map(([id]) => id);
}

function isSummarizeCard(card: SkillCard): boolean {
  return (
    SUMMARIZE_CARD_IDS.includes(card.id) ||
    (card.category === 'rapport_struct' && Boolean(card.canUseWithoutTarget))
  );
}

function resolvePlayerQuestion(
  reaction: TargetCardReaction,
  card: SkillCard,
  target?: AmbiguousTarget
): string {
  const custom = reaction.playerQuestion?.trim();
  if (custom) return custom;

  const fromCard = card.exampleUtterance.trim();
  if (fromCard) return fromCard;

  if (target) {
    return `『${target.phrase}』とのことですが、もう少し具体的に現場の状況を教えていただけますか？`;
  }
  return 'ここまでの状況を一度整理させてください。認識にズレはないでしょうか？';
}

function suggestPerspectiveNames(
  target: AmbiguousTarget,
  scenario: CaseScenario,
  excludeCardId: string
): string[] {
  const ids = [...target.effectiveCardIds, ...(target.partialCardIds ?? [])];
  const names: string[] = [];
  for (const id of ids) {
    if (id === excludeCardId || SUMMARIZE_CARD_IDS.includes(id)) continue;
    const name =
      scenario.caseCards.find((c) => c.id === id)?.name ??
      COMMON_CARDS_BY_ID[id]?.name;
    if (name && !names.includes(name)) names.push(name);
  }
  return names.slice(0, 2);
}

/** 輪郭（hinted）の発言を確定（unlocked）まで持っていけるカード名（チェイン・固有反応の定義から） */
function suggestConfirmCardNames(target: AmbiguousTarget, scenario: CaseScenario): string[] {
  const ids = [
    ...Object.entries(target.chainReactions ?? {}),
    ...Object.entries(target.reactions),
  ]
    .filter(([, r]) => r?.revealTo === 'unlocked' && (r.requiresFactIds ?? []).length === 0)
    .map(([id]) => id);
  const names: string[] = [];
  for (const id of ids) {
    const name =
      scenario.caseCards.find((c) => c.id === id)?.name ?? COMMON_CARDS_BY_ID[id]?.name;
    if (name && !names.includes(name)) names.push(name);
  }
  return names.slice(0, 2);
}

function resolveCoachingFeedback(params: {
  reaction: TargetCardReaction;
  card: SkillCard;
  scenario: CaseScenario;
  panelUpdates: PanelStateUpdate[];
  comboTriggered?: ComboTrigger;
  target?: AmbiguousTarget;
  isUnsafeHighRisk?: boolean;
}): string {
  const {
    reaction,
    card,
    scenario,
    panelUpdates,
    comboTriggered,
    target,
    isUnsafeHighRisk,
  } = params;

  const custom = reaction.coachingFeedback?.trim();
  if (custom) return custom;

  if (isUnsafeHighRisk) {
    const need = target?.highRiskSafeCondition;
    const needIds = [
      ...(need?.requiredUnlockedPanelIds ?? []),
      ...(need?.requiredHintedPanelIds ?? []),
    ];
    const needTitles = needIds
      .map((id) => scenario.panels.find((p) => p.id === id)?.title)
      .filter((t): t is string => Boolean(t));
    const basis =
      needTitles.length > 0
        ? `先に「${needTitles.join('」「')}」を確認して`
        : target
          ? `先に「${target.phrase}」の中身を確認して`
          : '先に現場の事実を確認して';
    const trustNote =
      need?.minTrust !== undefined ? `（信頼${need.minTrust}以上も目安）` : '';
    return `「${card.name}」のような踏み込んだ切り返しは、根拠が無いまま使うと否定に聞こえます。${basis}${trustNote}から使うのがFDEの鉄則です。まずは発掘系やデータ確認カードで土台を固めましょう。`;
  }

  const unlockedUpdate = panelUpdates.find((u) => u.nextState === 'unlocked');
  const unlockedPanel = unlockedUpdate
    ? scenario.panels.find((p) => p.id === unlockedUpdate.panelId)
    : undefined;

  if (comboTriggered) {
    return `素晴らしい連係です（${comboTriggered.label}）！関連する論点を続けて深掘りしたことで、会議APを節約しながら核心に迫れました。`;
  }

  switch (reaction.feedbackTag) {
    case 'critical': {
      if (unlockedPanel) {
        return `ナイスヒアリング！「${card.name}」で「${unlockedPanel.title}」を確定できました。この事実は、仲間集めで味方を増やし、決裁で承認を取る強力な根拠になります。`;
      }
      const targetPanel = target
        ? scenario.panels.find((p) => p.id === target.panelId)
        : undefined;
      return `「${targetPanel?.title ?? 'この論点'}」はすでに発掘済みです。残りAPを活かすため、まだ霧に包まれた別の曖昧語へ切り込みましょう。`;
    }
    case 'partial': {
      // 次の一手は「この発言を実際に確定できるカード」だけを名指しする（効かないカードを勧めて堂々巡りさせない）
      const names = target ? suggestConfirmCardNames(target, scenario) : [];
      const next =
        names.length > 0
          ? `次はこの発言（マーカー）に「${names.join('」か「')}」を当てると確定できます。`
          : '次は別の切り口のカードで、この発言をもう一段深掘りしましょう。';
      return `良い入り口で手がかり（輪郭）を掴みました！まだ表層情報です。${next}`;
    }
    case 'rapport':
      if (unlockedPanel) {
        return `引き出した手がかりを言語化して「${unlockedPanel.title}」を確定できました！曖昧な輪郭を自分の言葉で確認する理想的なFDEムーブです。`;
      }
      return `新発見が溜まった節目での中間サマリーが絶妙でした！クライアントの警戒が解け、踏み込んだ質問も通りやすくなります。`;
    case 'landmine_hit': {
      const names = target ? suggestPerspectiveNames(target, scenario, card.id) : [];
      const hint =
        names.length > 0
          ? `この発言は「${names.join('」「')}」のような視点で確認するのが近道です。`
          : '先に信頼を回復するか、別の切り口から事実を積み上げましょう。';
      if (target) {
        return `「${target.phrase}」に対して「${card.name}」は、相手の事情を汲まずに詰める聞き方になり警戒されました。${hint}`;
      }
      return `クライアントが警戒してしまいました。「${card.name}」はこの場面では強引に映ったようです。${hint}`;
    }
    case 'miss':
    default: {
      if (target) {
        const names = suggestPerspectiveNames(target, scenario, card.id);
        const hint =
          names.length > 0
            ? `この発言は「${names.join('」「')}」のような視点で確認すると噛み合います。`
            : '発言が「課題・データ・期限・体制」のどれに関わるかを見極めてカードを選びましょう。';
        return `「${target.phrase}」に対して「${card.name}」は確認したい論点とズレていて、相手の発言に答えてもらえませんでした。${hint}`;
      }
      return `このタイミングでは大きな進展がありませんでした。発言内のハイライトされた曖昧語に合うカードを狙ってみましょう。`;
    }
  }
}

function isHighRiskConditionMet(
  condition: HighRiskSafeCondition | undefined,
  targetPanelId: string,
  state: HearingSessionState
): boolean {
  if (!condition) {
    const current = state.panelStates[targetPanelId] ?? 'locked';
    return REVEAL_ORDER[current] >= REVEAL_ORDER.hinted;
  }

  if (condition.minTrust !== undefined && state.trust < condition.minTrust) {
    return false;
  }

  if (condition.requiredUnlockedPanelIds) {
    const allUnlocked = condition.requiredUnlockedPanelIds.every(
      (id) => state.panelStates[id] === 'unlocked'
    );
    if (!allUnlocked) return false;
  }

  if (condition.requiredHintedPanelIds) {
    const allHintedOrMore = condition.requiredHintedPanelIds.every((id) => {
      const st = state.panelStates[id] ?? 'locked';
      return REVEAL_ORDER[st] >= REVEAL_ORDER.hinted;
    });
    if (!allHintedOrMore) return false;
  }

  return true;
}

function findMatchingGlobalAction(
  scenario: CaseScenario,
  state: HearingSessionState,
  cardId: string
): GlobalCardAction | undefined {
  const actions = scenario.globalCardActions ?? [];
  const unlockedCount = countUnlockedPanels(state.panelStates);

  return actions.find((action) => {
    if (action.cardId !== cardId) return false;
    if (
      action.oncePerStage &&
      state.usedGlobalActionCardIds.includes(action.cardId)
    ) {
      return false;
    }
    if (
      action.minUnlockedPanels !== undefined &&
      unlockedCount < action.minUnlockedPanels
    ) {
      return false;
    }
    if (action.minTrust !== undefined && state.trust < action.minTrust) {
      return false;
    }
    if (action.requiredPanelIds) {
      const hasAll = action.requiredPanelIds.every(
        (id) => state.panelStates[id] === 'unlocked'
      );
      if (!hasAll) return false;
    }
    return true;
  });
}

function collectPanelUpdates(
  state: HearingSessionState,
  primaryPanelId: string | null,
  reaction: TargetCardReaction
): PanelStateUpdate[] {
  const desiredMap = new Map<string, PanelRevealState>();

  if (primaryPanelId && reaction.revealTo) {
    desiredMap.set(primaryPanelId, reaction.revealTo);
  }

  if (reaction.additionalPanelUpdates) {
    for (const upd of reaction.additionalPanelUpdates) {
      const existing = desiredMap.get(upd.panelId);
      if (!existing || REVEAL_ORDER[upd.revealTo] > REVEAL_ORDER[existing]) {
        desiredMap.set(upd.panelId, upd.revealTo);
      }
    }
  }

  const updates: PanelStateUpdate[] = [];
  for (const [panelId, desired] of desiredMap.entries()) {
    const previousState = state.panelStates[panelId] ?? 'locked';
    const nextState = upgradeRevealState(previousState, desired);
    if (nextState !== previousState) {
      updates.push({
        panelId,
        previousState,
        nextState,
      });
    }
  }
  return updates;
}

function buildFallbackTargetReaction(
  target: AmbiguousTarget,
  card: SkillCard,
  defaultSpeakerId: string
): TargetCardReaction {
  if (target.effectiveCardIds.includes(card.id)) {
    return {
      dialogue:
        'なるほど、そこを突かれますか……正直にお話しすると、実態はこうなんです。',
      speakerId: defaultSpeakerId,
      expression: 'sweating',
      trustDelta: 5,
      revealTo: 'unlocked',
      feedbackTag: 'critical',
      cutInText: 'そこだ！',
    };
  }

  if (target.partialCardIds?.includes(card.id)) {
    return {
      dialogue:
        'うーん、ざっくり言うとそういう状況ですね。もう少し詳しく見ないと分からない点もありますが……',
      speakerId: defaultSpeakerId,
      expression: 'guarded',
      trustDelta: 0,
      revealTo: 'hinted',
      feedbackTag: 'partial',
    };
  }

  if (target.badCardIds?.includes(card.id)) {
    return {
      dialogue:
        'ちょっと待ってください、その聞き方は少し強引じゃないですか？こちらの事情も汲んでほしいです。',
      speakerId: defaultSpeakerId,
      expression: 'angry',
      trustDelta: -15,
      feedbackTag: 'landmine_hit',
    };
  }

  const defaultMiss = target.reactions.default_miss;
  if (defaultMiss) {
    // 共通・案件特化を問わず、default_miss に落ちたときは出したカードの観点で聞いた質問に揃える（カード名と台詞を食い違わせない）
    if (!isSummarizeCard(card)) {
      const topic = (card.shortName ?? card.name).replace(/(は？|を聞く|の確認|確認)$/, '');
      return {
        ...defaultMiss,
        playerQuestion: `『${target.phrase}』の件で、${topic}について伺ってもよろしいですか？`,
      };
    }
    return defaultMiss;
  }

  return {
    dialogue:
      'なるほど、その点も気になりますが……今お話ししている論点とは少し焦点がずれている気がします。別の切り口で確認してもらえますか？',
    speakerId: defaultSpeakerId,
    expression: 'neutral',
    trustDelta: -6,
    feedbackTag: 'miss',
  };
}

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 ベースの決定論的乱数（seed -> [0,1) と次seed） */
function nextRandom(seed: number): { value: number; nextSeed: number } {
  const nextSeed = (seed + 0x6d2b79f5) >>> 0;
  let t = nextSeed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, nextSeed };
}

function seededShuffle<T>(
  items: T[],
  seed: number
): { items: T[]; nextSeed: number } {
  const arr = [...items];
  let cur = seed;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const { value, nextSeed } = nextRandom(cur);
    cur = nextSeed;
    const j = Math.floor(value * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return { items: arr, nextSeed: cur };
}

/** シナリオ内で使えるカード（共通＋案件特化）の参照テーブル */
function buildCardLookup(scenario: CaseScenario): Record<string, SkillCard> {
  const lookup: Record<string, SkillCard> = { ...COMMON_CARDS_BY_ID };
  for (const c of scenario.caseCards) lookup[c.id] = c;
  return lookup;
}

/** 💡ひらめき条件（panel / statement / trust のいずれか1つ満たせば成立） */
function isInspireConditionMet(
  card: SkillCard,
  panelStates: Record<string, PanelRevealState>,
  visibleStatementIds: readonly string[],
  trust: number
): boolean {
  const cond = card.inspireWhen;
  if (!cond) return false;
  if (
    cond.anyPanelIds?.some(
      (id) => REVEAL_ORDER[panelStates[id] ?? 'locked'] >= REVEAL_ORDER.hinted
    )
  ) {
    return true;
  }
  if (cond.anyStatementIds?.some((id) => visibleStatementIds.includes(id))) {
    return true;
  }
  return cond.minTrust !== undefined && trust >= cond.minTrust;
}

/** 待機中カードのうち、指定の盤面・信頼で💡ひらめく（手札へ飛び込む）カードID */
function collectInspiredCardIds(
  reserveCardIds: readonly string[],
  cardsById: Record<string, SkillCard>,
  panelStates: Record<string, PanelRevealState>,
  visibleStatementIds: readonly string[],
  trust: number
): string[] {
  return reserveCardIds.filter((id) => {
    const card = cardsById[id];
    return card
      ? isInspireConditionMet(card, panelStates, visibleStatementIds, trust)
      : false;
  });
}

/** 商談ごとの割り込み発生確率（約60%。残り約40%は割り込みなし） */
export const INTERRUPT_OCCURRENCE_RATE = 0.6;
/** 発火ターンを揺らす範囲（中盤） */
const INTERRUPT_TURN_MIN = 2;
const INTERRUPT_TURN_MAX = 4;
/** 案件固有イベントを選ぶ重み（汎用イベントは各1） */
const SCENARIO_INTERRUPT_WEIGHT = 3;

export type InterruptMode =
  | 'scenario' // 案件固有イベントを規定ターンで必ず発火（テスト/EVAL用の決定論）
  | 'random' // 約60%で発生・候補プールから抽選・発火ターンを2〜4で揺らす
  | 'none';

/** 商談開始時に「今回の割り込み」を決定する（seed 固定で再現可能） */
export function planInterrupt(
  scenario: CaseScenario,
  seed: number,
  mode: InterruptMode
): InterruptPlan | null {
  const own = scenario.interruptEvent;
  if (mode === 'none') return null;
  if (mode === 'scenario') {
    return own ? { event: own, triggerAfterTurn: own.triggerAfterTurn } : null;
  }

  const occur = nextRandom(hashString(`interrupt:${scenario.id}:${seed}`));
  if (occur.value >= INTERRUPT_OCCURRENCE_RATE) return null;

  const speakerId = own?.speakerId ?? scenario.characters[0]?.id ?? '';
  const pool: InterruptEvent[] = [
    ...(own ? Array(SCENARIO_INTERRUPT_WEIGHT).fill(own) : []),
    ...buildCommonInterrupts(speakerId, scenario.commonInterruptOverrides),
  ];
  const pick = nextRandom(occur.nextSeed);
  const event = pool[Math.floor(pick.value * pool.length)]!;

  // 終盤で発火しないよう maxAp-2 を上限にする
  const maxTurn = Math.max(1, Math.min(INTERRUPT_TURN_MAX, scenario.maxAp - 2));
  const minTurn = Math.min(INTERRUPT_TURN_MIN, maxTurn);
  const turnRoll = nextRandom(pick.nextSeed);
  const triggerAfterTurn =
    minTurn + Math.floor(turnRoll.value * (maxTurn - minTurn + 1));
  return { event, triggerAfterTurn };
}

export function createInitialHearingState(
  scenario: CaseScenario,
  deckCardIds: string[],
  options?: {
    /** 割り込み抽選用の決定論シード */
    seed?: number;
    /** 既定は 'scenario'（決定論）。実プレイは 'random' を明示する */
    interruptMode?: InterruptMode;
  }
): HearingSessionState {
  const visibleStatements = scenario.statements.filter((s) => s.initiallyVisible);
  const firstStatement = visibleStatements[0] ?? scenario.statements[0];

  const panelStates: Record<string, PanelRevealState> = {};
  for (const panel of scenario.panels) {
    panelStates[panel.id] = 'locked';
  }

  const deck = [...deckCardIds];
  const seed =
    (options?.seed ?? hashString(`${scenario.id}:${deck.join(',')}`)) >>> 0;

  // 手札常時オープン: inspireWhen 未設定のカードは開始時から手札、設定ありは💡ひらめき待機
  const lookup = buildCardLookup(scenario);
  const handCardIds = deck.filter((id) => !lookup[id]?.inspireWhen);
  const reserveCardIds = deck.filter((id) => Boolean(lookup[id]?.inspireWhen));

  return {
    scenarioId: scenario.id,
    turn: 0,
    remainingAp: scenario.maxAp,
    maxAp: scenario.maxAp,
    trust: scenario.initialTrust,
    maxTrust: scenario.maxTrust,
    deckCardIds: deck,
    usedCardIds: [],
    usedGlobalActionCardIds: [],
    lastSummarizedPanelIds: [],
    lastComboGroup: null,
    comboStreak: 0,
    visibleStatementIds: visibleStatements.map((s) => s.id),
    panelStates,
    activeExpression: firstStatement?.defaultExpression ?? 'neutral',
    activeSpeakerId:
      firstStatement?.speakerId ?? scenario.characters[0]?.id ?? '',
    logs: [],
    lastPlayedCardId: null,
    handCardIds,
    reserveCardIds,
    hotTargetIds: [],
    hotStatementIds: [],
    interruptPlan: planInterrupt(
      scenario,
      seed,
      options?.interruptMode ?? 'scenario'
    ),
    pendingInterrupt: null,
    interruptResolved: false,
    lastInterruptResult: null,
  };
}

export function canPlayHearingCard(
  state: HearingSessionState,
  card: SkillCard,
  _scenario: CaseScenario
): CardPlayability {
  if (state.pendingInterrupt) {
    return {
      playable: false,
      reason: 'クライアントの突発ムチャぶりに先に対応しましょう',
    };
  }

  if (state.remainingAp < card.apCost) {
    return {
      playable: false,
      reason: `残りAPが足りません（必要AP: ${card.apCost}）`,
    };
  }

  const cond = card.condition;
  if (cond?.minTrust !== undefined && state.trust < cond.minTrust) {
    return {
      playable: false,
      reason: `まだ警戒されており本音を聞き出せません（信頼あと${cond.minTrust - state.trust}で解禁）`,
    };
  }

  if (cond?.minUnlockedPanels !== undefined) {
    const unlocked = countUnlockedPanels(state.panelStates);
    if (unlocked < cond.minUnlockedPanels) {
      return {
        playable: false,
        reason: `提案を切り出す前に現場の事実をあと${cond.minUnlockedPanels - unlocked}件掴みましょう`,
      };
    }
  }

  return { playable: true };
}

function resolveGlobalCardTurn(
  state: HearingSessionState,
  card: SkillCard,
  scenario: CaseScenario
): HearingTurnOutcome {
  const matchedAction = findMatchingGlobalAction(scenario, state, card.id);
  const fallbackSpeakerId =
    state.activeSpeakerId || scenario.characters[0]?.id || '';

  let reaction: TargetCardReaction;
  let panelUpdates: PanelStateUpdate[] = [];

  if (isSummarizeCard(card)) {
    const discoveredIds = getDiscoveredPanelIds(state.panelStates);
    const prevSummarizedSet = new Set(state.lastSummarizedPanelIds);
    const newDiscoveries = discoveredIds.filter(
      (id) => !prevSummarizedSet.has(id)
    );
    const hasHinted = Object.values(state.panelStates).includes('hinted');
    const isInitialMilestoneWithHint =
      state.lastSummarizedPanelIds.length === 0 &&
      newDiscoveries.length >= 1 &&
      hasHinted &&
      Boolean(matchedAction);

    const canSucceedSummary =
      newDiscoveries.length >= 2 || isInitialMilestoneWithHint;

    if (!canSucceedSummary) {
      // 開幕ぶっぱ・新発見不足での連打ペナルティ
      reaction = {
        playerQuestion:
          'ここまでの内容を一度整理させてください。認識は合っていますでしょうか？',
        dialogue:
          'すみません、まだ整理するほど話が出ていませんよ……結局、今何を確認されたいんでしょうか？',
        speakerId: fallbackSpeakerId,
        expression: 'guarded',
        trustDelta: -8,
        feedbackTag: 'miss',
        cutInText: 'まだ早い…！',
        coachingFeedback:
          '整理・合意形成（全体）は新しい事実を2件以上引き出した節目の中間整理で真価を発揮します！開幕や連打は「話を聞かずにまとめようとしている」と受け取られるため、先に発掘カードで情報を引き出しましょう。',
      };
    } else if (matchedAction) {
      // シナリオ固有の中間サマリー反応（無条件の自動パネル昇格は行わない）
      reaction = matchedAction.reaction;
      panelUpdates = collectPanelUpdates(state, null, reaction);
    } else {
      const trustGain = card.defaultTrustDelta ?? 12;
      reaction = {
        playerQuestion:
          'ここまでお聞きした重要なポイントを一度整理させてください。この認識でズレはないでしょうか？',
        dialogue:
          'はい、まさにその通りです！要点をスッキリ整理してくれて安心しました。続きも率直にお話ししますよ。',
        speakerId: fallbackSpeakerId,
        expression: 'impressed',
        trustDelta: trustGain,
        feedbackTag: 'rapport',
        cutInText: '中間サマリー成功！',
        coachingFeedback:
          '新発見が2件以上溜まった節目での中間整理が見事です！クライアントの信頼度が高まり、次の深掘りや本音ヒアリングが通りやすくなりました。',
      };
    }
  } else if (matchedAction) {
    reaction = matchedAction.reaction;
    panelUpdates = collectPanelUpdates(state, null, reaction);
  } else if (
    state.usedGlobalActionCardIds.includes(card.id) &&
    (scenario.globalCardActions ?? []).some(
      (a) =>
        a.cardId === card.id &&
        a.oncePerStage &&
        collectPanelUpdates(state, null, a.reaction).length === 0
    )
  ) {
    // 一度合意を得た提案カードの再使用（ADR-0012）: 「事実が足りない」と合意を忘れた返答にしない
    const hasOpenPanels = scenario.panels.some(
      (p) => (state.panelStates[p.id] ?? 'locked') !== 'unlocked'
    );
    reaction = {
      dialogue: 'その方向性は、先ほど合意した通りで進めましょう。ほかに確認したい点があれば、そちらを聞いてください。',
      speakerId: fallbackSpeakerId,
      expression: 'neutral',
      trustDelta: -2,
      feedbackTag: 'miss',
      coachingFeedback: `「${card.name}」の提案は、すでに相手と合意できています。同じカードを重ねても新しい話は出ません。${
        hasOpenPanels
          ? 'まだ輪郭のままの論点や、聞けていない発言に切り替えよう。'
          : '必要な事実はそろっています。提案へ進もう。'
      }`,
    };
  } else {
    // シナリオ固有の反応条件（必要パネル・信頼）を満たしていない場合は、方向性の共有に留める
    reaction = {
      dialogue:
        'ご提案の方向性は分かりました。ただ、その前提になる事実がまだ十分に見えていない気がします。もう少し状況を確認してから進めませんか？',
      speakerId: fallbackSpeakerId,
      expression: 'neutral',
      trustDelta: 2,
      feedbackTag: 'partial',
      coachingFeedback: `「${card.name}」は、現場の真因・技術や法務の制約など、提案の前提になる事実を集めてから使うと真価を発揮します。今は方向性の共有に留まったので、先に発掘系カードで根拠を固めましょう。`,
    };
  }

  const comboTriggered: ComboTrigger | undefined =
    panelUpdates.length > 0 ? reaction.comboTrigger : undefined;
  const apRefund = comboTriggered?.apRefund ?? 0;
  const totalTrustDelta =
    reaction.trustDelta + (comboTriggered?.bonusTrust ?? 0);

  const nextTrust = clamp(state.trust + totalTrustDelta, 0, state.maxTrust);
  const nextAp = clamp(
    state.remainingAp - card.apCost + apRefund,
    0,
    state.maxAp
  );

  const newStatementIds = (reaction.unlockStatementIds ?? []).filter(
    (id) => !state.visibleStatementIds.includes(id)
  );

  const isTrustDepleted = nextTrust <= 0;
  const playerQuestion = resolvePlayerQuestion(reaction, card);
  const coachingFeedback = resolveCoachingFeedback({
    reaction,
    card,
    scenario,
    panelUpdates,
    comboTriggered,
  });

  return {
    playerQuestion,
    clientReply: {
      speakerId: reaction.speakerId ?? fallbackSpeakerId,
      dialogue: reaction.dialogue,
      expression: reaction.expression,
    },
    panelUpdates,
    newStatementIds,
    apCost: card.apCost,
    apRefund,
    trustDelta: totalTrustDelta,
    comboTriggered,
    feedbackTag: reaction.feedbackTag,
    cutInText: reaction.cutInText,
    coachingFeedback,
    inspiredCardIds: [],
    isTrustDepleted,
    shouldAdvanceToProposal: !isTrustDepleted && nextAp <= 0,
  };
}

/** ok / bad の聞き方を選んだときのクライアント反応を組み立てる */
function buildChoiceReaction(
  choice: QuestionChoice,
  base: TargetCardReaction,
  fallbackSpeakerId: string
): TargetCardReaction {
  const common = {
    playerQuestion: choice.utterance,
    speakerId: base.speakerId ?? fallbackSpeakerId,
    coachingFeedback: choice.coachingFeedback,
    cutInText: choice.cutInOverride,
  };
  if (choice.grade === 'ok') {
    const baseReveal =
      base.revealTo === 'unlocked' ? 'hinted' : base.revealTo;
    return {
      ...common,
      dialogue:
        choice.dialogueOverride ??
        'ええ、まあそういう状況ではあるんですが……細かいところまでは、まだ整理できていなくて。',
      expression: choice.expressionOverride ?? 'neutral',
      trustDelta: choice.trustDeltaOverride ?? 0,
      revealTo: choice.revealOverride ?? baseReveal,
      feedbackTag: 'partial',
    };
  }
  return {
    ...common,
    dialogue:
      choice.dialogueOverride ??
      'うーん、その聞き方はちょっと……こちらの事情も汲んでもらえませんか。',
    expression: choice.expressionOverride ?? 'guarded',
    trustDelta: choice.trustDeltaOverride ?? -10,
    revealTo: choice.revealOverride,
    feedbackTag: 'miss',
  };
}

/**
 * △（ok）選択後の「言い直し」2択を決定論的に解決する純粋関数。
 * 成功: 元反応の追加証言を引き継ぎ、解放段階は一発◎（元反応）を超えない。失敗: ok 止まり。
 */
export function resolveChoiceRecovery(
  choice: QuestionChoice,
  recoveryChoiceId: string,
  base: TargetCardReaction,
  fallbackSpeakerId: string
): { reaction: TargetCardReaction; success: boolean } | null {
  if (choice.grade !== 'ok') return null;
  const rc = choice.recoveryChoices?.find((r) => r.id === recoveryChoiceId);
  if (!rc) return null;
  const common = {
    playerQuestion: rc.utterance,
    speakerId: base.speakerId ?? fallbackSpeakerId,
    dialogue: rc.dialogue,
    expression: rc.expression,
    coachingFeedback: rc.coachingFeedback,
  };
  if (!rc.isCorrect) {
    return {
      success: false,
      reaction: {
        ...common,
        trustDelta: rc.trustDelta,
        revealTo: rc.revealTo ?? 'hinted',
        feedbackTag: 'partial',
      },
    };
  }
  const wanted = rc.revealTo ?? base.revealTo;
  const revealTo =
    wanted && base.revealTo && REVEAL_ORDER[wanted] > REVEAL_ORDER[base.revealTo]
      ? base.revealTo
      : wanted;
  return {
    success: true,
    reaction: {
      ...common,
      trustDelta: rc.trustDelta,
      revealTo,
      // 元の◎と同じ段階まで届いた言い直しだけ、追加証言（会話ツリーの次の語句）を引き継ぐ
      unlockStatementIds:
        REVEAL_ORDER[revealTo ?? 'locked'] >= REVEAL_ORDER[base.revealTo ?? 'locked']
          ? base.unlockStatementIds
          : undefined,
      providesFactIds: rc.providesFactIds,
      feedbackTag: 'partial',
      cutInText: '🔄 軌道修正成功！',
    },
  };
}

/** 聞き出し済みの事実がそろっているときだけ、2段階深掘りチェイン反応を返す（未聴取の事実を先回りしない） */
function pickChainReaction(
  state: HearingSessionState,
  target: AmbiguousTarget,
  cardId: string
): TargetCardReaction | undefined {
  const chain = target.chainReactions?.[cardId];
  if (!chain) return undefined;
  const confirmed = state.confirmedFactIds ?? [];
  const ok = (chain.requiresFactIds ?? []).every((id) => confirmed.includes(id));
  return ok ? chain : undefined;
}

/** 同じ発言に同じカードをもう一度使ったとき。新しい事実は出さず、別の観点へ誘導するだけの軽い返し */
/** 事実の聞き取りを追跡するターゲットか（チェインに requiresFactIds を持つ）。同じカードの再質問検知はここだけに適用する */
function tracksFacts(target: AmbiguousTarget): boolean {
  return Object.values(target.chainReactions ?? {}).some(
    (r) => (r.requiresFactIds ?? []).length > 0
  );
}

function buildRepeatProbeReaction(
  target: AmbiguousTarget,
  fallbackSpeakerId: string
): TargetCardReaction {
  return {
    playerQuestion: `『${target.phrase}』の件、もう一度確認させてください。`,
    dialogue:
      'その点は先ほどお伝えした通りです。別の観点から確認してもらえると、もう少し具体的にお話しできると思います。',
    speakerId: fallbackSpeakerId,
    expression: 'neutral',
    trustDelta: -2,
    feedbackTag: 'miss',
    coachingFeedback:
      '同じ発言に同じカードを重ねても、新しい事実は出ません。先ほど聞けた内容を踏まえて、まだ聞けていない観点（件数なら中身、現状なら目的、など）のカードに切り替えましょう。',
  };
}

/**
 * 確定済み（unlocked）パネルの発言にカードを当てても、新しい情報が何も出ないか（ADR-0012）。
 * そのまま反応を返すと、初回（または未確定時）の返答・カットイン・「証言が出現」「確定できました」の
 * コーチングが再生されるため、短い「先ほどの通り」に差し替える。次のときは対象外:
 *  - 輪郭（hinted）以下のパネル（重ね聞きで確定する正規ルート）
 *  - まだ出ていない証言・パネル更新・未取得の事実（CASE-01 系の事実追跡）を生む反応
 *  - 共有パネルの追加証言を、効くカードで自力攻略（✅）する手（未攻略の追加証言は同じカードの重ね聞きだけ止める）
 *  - 外した・踏み込みすぎた反応（ズレの学びとペナルティは残す）
 */
function isAnsweredRepeatOnUnlocked(
  state: HearingSessionState,
  scenario: CaseScenario,
  statementId: string,
  target: AmbiguousTarget,
  card: SkillCard
): boolean {
  if ((state.panelStates[target.panelId] ?? 'locked') !== 'unlocked') return false;
  const resolved = isTargetResolved(state, scenario, statementId, target.id);
  if (target.effectiveCardIds.includes(card.id) && !resolved) return false;
  const probed = (state.probedCardIdsByTarget?.[target.id] ?? []).includes(card.id);
  const reaction = target.reactions[card.id];
  if (!reaction) return probed && !isSummarizeCard(card) && !tracksFacts(target);
  if ((reaction.unlockStatementIds ?? []).some((id) => !state.visibleStatementIds.includes(id))) {
    return false;
  }
  if (collectPanelUpdates(state, target.panelId, reaction).length > 0) return false;
  const confirmed = state.confirmedFactIds ?? [];
  if ((reaction.providesFactIds ?? []).some((id) => !confirmed.includes(id))) return false;
  const isPositive =
    reaction.feedbackTag === 'critical' ||
    reaction.feedbackTag === 'partial' ||
    reaction.feedbackTag === 'rapport' ||
    (reaction.feedbackTag === 'landmine_hit' && reaction.trustDelta >= 0);
  // 未攻略の追加証言（同じパネルを共有する独立した壁）は、新しい制約として返す反応を残し、同じカードの重ね聞きだけ止める
  if (!resolved) return probed;
  return isPositive || probed;
}

/** 確定済みの論点への同じカードの重ね聞き。新しい話は出さず、次の一手（未確定の論点か提案）へ案内する */
function buildAnsweredRepeatReaction(
  state: HearingSessionState,
  scenario: CaseScenario,
  target: AmbiguousTarget,
  fallbackSpeakerId: string
): TargetCardReaction {
  const panel = scenario.panels.find((p) => p.id === target.panelId);
  const hasOpenPanels = scenario.panels.some(
    (p) => (state.panelStates[p.id] ?? 'locked') !== 'unlocked'
  );
  const next = hasOpenPanels
    ? 'まだ輪郭のままの論点や、聞けていない発言に切り替えよう。'
    : '必要な事実はそろっています。提案へ進もう。';
  return {
    playerQuestion: `『${target.phrase}』の件、もう一度確認させてください。`,
    dialogue: 'その件は先ほどお話しした通りです。ほかに気になる点があれば、そちらを聞いてください。',
    speakerId: fallbackSpeakerId,
    expression: 'neutral',
    trustDelta: -2,
    feedbackTag: 'miss',
    coachingFeedback: `「${panel?.title ?? 'この論点'}」はすでに確定済みです。同じカードを重ねても新しい話は出ません。${next}`,
  };
}

function resolveTargetedCardTurn(
  state: HearingSessionState,
  card: SkillCard,
  scenario: CaseScenario,
  statementId: string,
  targetId: string,
  questionChoiceId?: string,
  recoveryChoiceId?: string
): HearingTurnOutcome {
  const statement = scenario.statements.find((s) => s.id === statementId);
  const target = statement?.targets.find((t) => t.id === targetId);
  const fallbackSpeakerId =
    statement?.speakerId ?? state.activeSpeakerId ?? scenario.characters[0]?.id ?? '';

  if (!statement || !target) {
    const trustDelta = -5;
    const nextTrust = clamp(state.trust + trustDelta, 0, state.maxTrust);
    const nextAp = Math.max(0, state.remainingAp - card.apCost);
    return {
      playerQuestion:
        card.exampleUtterance.trim() || '今の件について詳しく教えてください。',
      clientReply: {
        speakerId: fallbackSpeakerId,
        dialogue: 'すみません、どの発言についての質問でしょうか？',
        expression: 'guarded',
      },
      panelUpdates: [],
      newStatementIds: [],
      apCost: card.apCost,
      apRefund: 0,
      trustDelta,
      feedbackTag: 'miss',
      coachingFeedback:
        '質問対象の発言が定まらなかったため噛み合いませんでした。発言内のハイライト語句を指定して切り込みましょう。',
      inspiredCardIds: [],
      isTrustDepleted: nextTrust <= 0,
      shouldAdvanceToProposal: nextTrust > 0 && nextAp <= 0,
    };
  }

  const currentPanelState = state.panelStates[target.panelId] ?? 'locked';
  let reaction: TargetCardReaction;
  let isChainHit = false;
  let isUnsafeHighRisk = false;
  let isGenericUnsafe = false;
  const isFactRepeatProbe =
    !isSummarizeCard(card) &&
    tracksFacts(target) &&
    (state.probedCardIdsByTarget?.[target.id] ?? []).includes(card.id);
  const isAnsweredRepeat =
    !isFactRepeatProbe && isAnsweredRepeatOnUnlocked(state, scenario, statementId, target, card);
  const isRepeatProbe = isFactRepeatProbe || isAnsweredRepeat;

  // 0a. 同じ発言に同じカードの再質問: 新しい事実は出さない
  if (isFactRepeatProbe) {
    reaction = buildRepeatProbeReaction(target, fallbackSpeakerId);
  } else if (isAnsweredRepeat) {
    // 0b. 確定済みの論点に当てても新しい情報が出ない: 初回の返答・カットインを再生しない
    reaction = buildAnsweredRepeatReaction(state, scenario, target, fallbackSpeakerId);
  } else if (isSummarizeCard(card)) {
  // 0. 整理・合意形成カードのターゲット指定特別ルール（hinted時のみ言語化確定、lockedは逆効果！）
    const targetPanel = scenario.panels.find((p) => p.id === target.panelId);
    if (currentPanelState === 'hinted') {
      if (target.chainReactions?.[card.id]) {
        reaction = target.chainReactions[card.id]!;
        isChainHit = true;
      } else if (target.reactions[card.id]) {
        reaction = target.reactions[card.id]!;
        isChainHit = reaction.revealTo === 'unlocked';
      } else {
        // 専用の整理・合意形成反応が無い hinted ターゲットは確定させない（未聴取の数値・結論の先回りを防ぐ）
        const isLandmine = targetPanel?.severity === 'critical_landmine';
        reaction = {
          playerQuestion: `『${target.phrase}』の件、ここまでの方向性はこの認識で合っていますか？ 具体的な中身はこのあと確認させてください。`,
          dialogue: isLandmine
            ? 'うーん、方向性はそうなんですが…まだ実態や細かいリスクの中身を見ていないので、この場で前提を握るのは少し早い気がします。'
            : 'ええ、方向性としてはその理解で大丈夫です。ただ、具体的な中身はまだこれからですね。',
          speakerId: fallbackSpeakerId,
          expression: isLandmine ? 'guarded' : 'neutral',
          trustDelta: isLandmine ? 0 : 3,
          feedbackTag: 'partial',
          coachingFeedback: isLandmine
            ? `重要な地雷論点（${targetPanel?.code ?? 'LM'}）は、「整理・合意形成」だけでは確定できません！まずは案件特化カードで実物・現場本音・システム仕様の裏取りをしてから合意を握ろう。`
            : `「${targetPanel?.title ?? 'この論点'}」の方向性の整理はできましたが、具体的な裏取り（数値・実物・本音）はまだ確認できていません。次はこの切り口で、数値・実物・担当者の本音を確認する発掘系カードで裏取りしましょう。`,
        };
      }
    } else if (currentPanelState === 'locked') {
      // 未聴取の論点に整理・合意形成を先打ちしたペナルティ（ただし明示的にシナリオで effectiveCardIds に入っている追加証言専用ターゲットは尊重）
      if (
        target.effectiveCardIds.includes(card.id) &&
        target.reactions[card.id]
      ) {
        reaction = target.reactions[card.id]!;
      } else {
        reaction = {
          playerQuestion: `『${target.phrase}』の件ですが、こちらで把握した内容を整理して、前提として合意してもよろしいですか？`,
          dialogue:
            'えっ、まだその件は詳しくお話ししていませんよね？ 先に中身を聞いてからまとめてもらえますか。',
          speakerId: fallbackSpeakerId,
          expression: 'guarded',
          trustDelta: -8,
          feedbackTag: 'miss',
          cutInText: '決めつけNG！',
          coachingFeedback:
            'まだ詳しく聞いていない（未確認の）論点に「整理・合意形成」を使ってしまいました。まずは発掘系・専門確認カードで手がかり（輪郭）を引き出してから言語化確認に使いましょう！',
        };
      }
    } else if (!statement.initiallyVisible && target.reactions[card.id]) {
      // 追加証言（新しい壁）は同じパネルを共有していても新しい制約として扱い、専用の反応を返す
      reaction = target.reactions[card.id]!;
    } else {
      reaction = {
        playerQuestion: `『${target.phrase}』の件をもう一度確認させてください。`,
        dialogue:
          'そこは先ほど確認済みですよ。まだ話せていない別の論点に移りましょう。',
        speakerId: fallbackSpeakerId,
        expression: 'neutral',
        trustDelta: -4,
        feedbackTag: 'miss',
        coachingFeedback:
          'すでに確定済みの要件パネルです。残りAPを温存して、別の未確認ターゲットを狙いましょう。',
      };
    }
  } else {
    // 1. ハイリスクカードの根拠不足チェック
    const needsEvidence = Boolean(card.condition?.requiresEvidenceForSafeUse);
    isUnsafeHighRisk =
      needsEvidence &&
      !isHighRiskConditionMet(
        target.highRiskSafeCondition,
        target.panelId,
        state
      );

    if (isUnsafeHighRisk) {
      // 優先順: 明示 unsafeReactions → badCardIds かつ明示 reactions → 汎用 unsafe
      const explicitUnsafe = target.unsafeReactions?.[card.id];
      const explicitBad = target.badCardIds?.includes(card.id)
        ? target.reactions[card.id]
        : undefined;
      reaction = explicitUnsafe ??
        explicitBad ?? {
          playerQuestion: `『${target.phrase}』の件ですが、まだ裏付けは取れていないものの、『${card.name}』の観点から率直に切り込ませてください。`,
          dialogue:
            '根拠もなく頭ごなしに否定されるのは心外です！もう少しこちらの現場を聞いてからにしてください。',
          speakerId: fallbackSpeakerId,
          expression: 'angry',
          trustDelta: card.condition?.unsafeTrustPenalty ?? -20,
          feedbackTag: 'landmine_hit',
          cutInText: '時期尚早…！',
        };
      if (!explicitUnsafe && !explicitBad) {
        isGenericUnsafe = true;
      }
    } else if (
      currentPanelState === 'hinted' &&
      pickChainReaction(state, target, card.id)
    ) {
      // 2. hinted 状態に対する 2段階深掘りチェイン反応（必要な事実を聞き出し済みのときだけ）
      reaction = pickChainReaction(state, target, card.id)!;
      isChainHit = true;
    } else if (target.reactions[card.id]) {
      // 3. シナリオ定義済みの固有反応
      reaction = target.reactions[card.id]!;
    } else {
      // 4. effective / partial / bad / default_miss のフォールバック
      reaction = buildFallbackTargetReaction(target, card, fallbackSpeakerId);
    }
  }

  // 勝負どころの「具体的な聞き方3択」: 選んだ言い回しの質で反応・信頼・解放段階が変わる
  const choice =
    questionChoiceId && !isRepeatProbe
      ? target.questionChoices?.[card.id]?.find((c) => c.id === questionChoiceId)
      : undefined;
  let choiceGrade: QuestionChoice['grade'] | undefined;
  let recovery: HearingTurnOutcome['recovery'];
  if (choice) {
    choiceGrade = choice.grade;
    // 整理・合意形成の誤爆（locked先打ち・既解放無駄撃ち）や根拠不足ハイリスクは本来の反応を優先
    const isSummarizeBlocked =
      isSummarizeCard(card) && reaction.feedbackTag === 'miss';
    if (!isSummarizeBlocked && !isUnsafeHighRisk) {
      if (choice.grade === 'best') {
        const baseUpdates = collectPanelUpdates(state, target.panelId, reaction);
        // 地雷パネルの発掘成功は landmine_hit タグ＋非負の信頼変化で表現される
        const isSuccessTag =
          reaction.feedbackTag === 'critical' ||
          reaction.feedbackTag === 'partial' ||
          reaction.feedbackTag === 'rapport' ||
          (reaction.feedbackTag === 'landmine_hit' && reaction.trustDelta >= 0);
        if (baseUpdates.length > 0 && isSuccessTag) {
          reaction = {
            ...reaction,
            trustDelta: choice.trustDeltaOverride ?? reaction.trustDelta + 2,
            cutInText: choice.cutInOverride ?? reaction.cutInText,
            coachingFeedback: choice.coachingFeedback,
          };
        }
      } else {
        const recovered =
          recoveryChoiceId !== undefined
            ? resolveChoiceRecovery(choice, recoveryChoiceId, reaction, fallbackSpeakerId)
            : null;
        if (recovered) {
          recovery = { choiceId: recoveryChoiceId!, success: recovered.success };
          reaction = recovered.reaction;
        } else {
          reaction = buildChoiceReaction(choice, reaction, fallbackSpeakerId);
        }
      }
    }
  }

  const panelUpdates = collectPanelUpdates(state, target.panelId, reaction);
  const newlyUnlockedUpdates = panelUpdates.filter(
    (u) => u.nextState === 'unlocked'
  );

  // コンボ／チェイン判定（既に解放済みパネルの再打撃で無限AP稼ぎさせない）
  let comboTriggered: ComboTrigger | undefined;
  if (panelUpdates.length > 0) {
    if (reaction.comboTrigger) {
      comboTriggered = reaction.comboTrigger;
    } else if (
      isChainHit &&
      newlyUnlockedUpdates.length > 0 &&
      !isSummarizeCard(card)
    ) {
      const targetPanel = scenario.panels.find((p) => p.id === target.panelId);
      comboTriggered = {
        group: targetPanel?.comboGroup ?? card.comboGroup ?? 'chain',
        apRefund: 1,
        bonusTrust: 5,
        label: '深掘りチェイン！ AP+1',
      };
    } else if (newlyUnlockedUpdates.length > 0 && state.lastComboGroup) {
      const matchingPanel = newlyUnlockedUpdates
        .map((u) => scenario.panels.find((p) => p.id === u.panelId))
        .find((p) => p?.comboGroup && p.comboGroup === state.lastComboGroup);

      if (matchingPanel?.comboGroup) {
        comboTriggered = {
          group: matchingPanel.comboGroup,
          apRefund: 1,
          bonusTrust: 5,
          label: '連続要件コンボ！ AP+1',
        };
      }
    }
  }

  const apRefund = comboTriggered?.apRefund ?? 0;
  const totalTrustDelta =
    reaction.trustDelta + (comboTriggered?.bonusTrust ?? 0);

  const nextTrust = clamp(state.trust + totalTrustDelta, 0, state.maxTrust);
  const nextAp = clamp(
    state.remainingAp - card.apCost + apRefund,
    0,
    state.maxAp
  );

  const newStatementIds = (reaction.unlockStatementIds ?? []).filter(
    (id) => !state.visibleStatementIds.includes(id)
  );

  const isTrustDepleted = nextTrust <= 0;
  // 言い直し（recovery）を経たターンは、言い直した発言を「あなたの質問」として残す（言い直し前の発言のままにしない）
  const playerQuestion =
    (recovery ? reaction.playerQuestion?.trim() : undefined) ||
    choice?.utterance.trim() ||
    resolvePlayerQuestion(reaction, card, target);
  const coachingFeedback = resolveCoachingFeedback({
    reaction,
    card,
    scenario,
    panelUpdates,
    comboTriggered,
    target,
    isUnsafeHighRisk: isGenericUnsafe,
  });

  return {
    playerQuestion,
    clientReply: {
      speakerId: reaction.speakerId ?? fallbackSpeakerId,
      dialogue: reaction.dialogue,
      expression: reaction.expression,
    },
    panelUpdates,
    newStatementIds,
    apCost: card.apCost,
    apRefund,
    trustDelta: totalTrustDelta,
    comboTriggered,
    questionChoiceGrade: choiceGrade,
    recovery,
    feedbackTag: reaction.feedbackTag,
    cutInText: reaction.cutInText,
    coachingFeedback,
    inspiredCardIds: [],
    providedFactIds:
      isRepeatProbe || reaction.feedbackTag === 'miss' ? [] : [...(reaction.providesFactIds ?? [])],
    isRepeatProbe,
    isTrustDepleted,
    shouldAdvanceToProposal: !isTrustDepleted && nextAp <= 0,
  };
}

const INTERROGATION_FATIGUE_PENALTY = -8;
const INTERROGATION_FATIGUE_COACHING =
  '【同じ質問の繰り返し】同じ発言に同じ「数字を聞く」系の確認を続けると、詰問されていると感じて信頼が下がります（信頼-8）。違う論点の数字確認は普通の業務把握なのでOK。同じ論点は、切り口を変えるか「整理・合意形成」でまとめよう！';

/** 「数字・頻度を聞く」を2ターン連続で使った場合の尋問疲れペナルティを適用する */
function applyInterrogationFatigue(
  state: HearingSessionState,
  card: SkillCard,
  outcome: HearingTurnOutcome,
  targetId?: string
): HearingTurnOutcome {
  // 新カード体系（card_volume）では、別の論点への数字確認は通常の業務把握。同じ発言に重ねたときだけ詰問とみなす
  // また直前に出現した「🔥今が聞きどき！」（hotTargetIds）への追撃は自然な深掘りのため尋問疲れを免除する
  const sameTarget = (targetId ?? null) === (state.lastPlayedTargetId ?? null);
  const isHotFollowup = Boolean(targetId && state.hotTargetIds.includes(targetId));
  if (
    !VOLUME_CARD_IDS.includes(card.id) ||
    state.lastPlayedCardId !== card.id ||
    (card.id === 'card_volume' && !sameTarget) ||
    (!sameTarget && isHotFollowup) ||
    outcome.isRepeatProbe
  ) {
    return outcome;
  }

  const expression =
    outcome.clientReply.expression === 'impressed' ||
    outcome.clientReply.expression === 'neutral'
      ? 'guarded'
      : outcome.clientReply.expression;

  const cutIn = outcome.cutInText?.trim();
  const trustDelta = outcome.trustDelta + INTERROGATION_FATIGUE_PENALTY;
  // 画面の信頼の増減（上限・下限で丸めた実際の差）と、減点-8 の表記を食い違わせない
  const netTrust = clamp(state.trust + trustDelta, 0, state.maxTrust) - state.trust;
  const fatigueLabel =
    netTrust === INTERROGATION_FATIGUE_PENALTY
      ? `尋問疲れ…（信頼${INTERROGATION_FATIGUE_PENALTY}）`
      : `尋問疲れ…（減点${INTERROGATION_FATIGUE_PENALTY}・差し引き${signedTrustDelta(netTrust)}）`;
  const fatigueCoaching =
    netTrust === INTERROGATION_FATIGUE_PENALTY
      ? INTERROGATION_FATIGUE_COACHING
      : INTERROGATION_FATIGUE_COACHING.replace(
          `信頼が下がります（信頼${INTERROGATION_FATIGUE_PENALTY}）`,
          `信頼が下がります（この減点は信頼${INTERROGATION_FATIGUE_PENALTY}。${fatigueNetNote(state, trustDelta, netTrust)}）`
        );
  return {
    ...outcome,
    clientReply: {
      ...outcome.clientReply,
      expression,
      dialogue: `同じ確認が続いて、詰められている気分になりますが……${outcome.clientReply.dialogue}`,
    },
    trustDelta,
    cutInText: cutIn ? `${fatigueLabel}／${cutIn}` : fatigueLabel,
    coachingFeedback: `${outcome.coachingFeedback} ${fatigueCoaching}`.trim(),
  };
}

function signedTrustDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '±0';
}

/** 尋問疲れの減点が加点と相殺された／上限・下限で丸められたときの補足 */
function fatigueNetNote(state: HearingSessionState, rawDelta: number, netTrust: number): string {
  const net = signedTrustDelta(netTrust);
  if (state.trust + rawDelta > state.maxTrust) {
    return netTrust === 0
      ? `ほかの加点と差し引きでも信頼は上限${state.maxTrust}のままで、このターンの信頼は${net}`
      : `ほかの加点と差し引きで信頼は上限${state.maxTrust}に届き、このターンの信頼は${net}`;
  }
  if (state.trust + rawDelta < 0) return `信頼は0で止まり、このターンの信頼は${net}`;
  return `ほかの加点と差し引きで、このターンの信頼は${net}`;
}

const HOT_WINDOW_BONUS_TRUST = 5;
const HOT_WINDOW_LABEL = '🔥 絶好のタイミング！（今が聞きどき成功！）';

/** 信頼・AP変化後に打ち切り／提案遷移フラグを再計算する */
function refreshOutcomeFlags(
  state: HearingSessionState,
  outcome: HearingTurnOutcome
): HearingTurnOutcome {
  const nextTrust = clamp(state.trust + outcome.trustDelta, 0, state.maxTrust);
  const nextAp = clamp(
    state.remainingAp - outcome.apCost + outcome.apRefund,
    0,
    state.maxAp
  );
  const isTrustDepleted = nextTrust <= 0;
  return {
    ...outcome,
    isTrustDepleted,
    shouldAdvanceToProposal: !isTrustDepleted && nextAp <= 0,
  };
}

/** 「🔥 今が聞きどき！」点灯中のターゲットへ有効ヒット／チェインを決めた場合のボーナス */
function applyHotWindowBonus(
  state: HearingSessionState,
  input: Extract<HearingInput, { mode: 'card' }>,
  outcome: HearingTurnOutcome
): HearingTurnOutcome {
  if (!input.targetId || !state.hotTargetIds.includes(input.targetId)) {
    return outcome;
  }
  const isPositiveHit =
    outcome.panelUpdates.length > 0 &&
    outcome.trustDelta >= 0 &&
    (outcome.feedbackTag === 'critical' ||
      outcome.feedbackTag === 'rapport' ||
      outcome.feedbackTag === 'landmine_hit');
  if (!isPositiveHit) return outcome;

  // 無限AP防止: 合計の apRefund は常に apCost 以下
  const refundRoom = Math.max(0, outcome.apCost - outcome.apRefund);
  const hotRefund = Math.min(1, refundRoom);
  const hotWindowBonus = {
    bonusTrust: HOT_WINDOW_BONUS_TRUST,
    apRefund: hotRefund,
    label: HOT_WINDOW_LABEL,
  };
  const praise = `🔥 今が聞きどきのタイミングで切り込めました！直前に出た手がかりや新証言の「熱が冷めないうちに」深掘りするのがヒアリングの勘所です（信頼+${HOT_WINDOW_BONUS_TRUST}${hotRefund > 0 ? '、AP+1' : ''}）。`;

  return {
    ...outcome,
    apRefund: outcome.apRefund + hotRefund,
    trustDelta: outcome.trustDelta + HOT_WINDOW_BONUS_TRUST,
    hotWindowBonus,
    coachingFeedback: `${outcome.coachingFeedback} ${praise}`.trim(),
  };
}

export const cardHearingEngine: HearingEngineAdapter = {
  mode: 'card',
  canPlayCard: canPlayHearingCard,
  async resolveTurn(
    state: HearingSessionState,
    input: HearingInput,
    scenario: CaseScenario,
    cardsById: Record<string, SkillCard>
  ): Promise<HearingTurnOutcome> {
    if (input.mode !== 'card') {
      throw new Error(
        `cardHearingEngine does not support input mode "${input.mode}"`
      );
    }

    const card = cardsById[input.cardId];
    if (!card) {
      throw new Error(`Unknown cardId: ${input.cardId}`);
    }

    const playability = canPlayHearingCard(state, card, scenario);
    if (!playability.playable) {
      const reason = playability.reason ?? 'このカードは現在使用できません。';
      return {
        playerQuestion: card.exampleUtterance.trim() || `${card.name}を試みた。`,
        clientReply: {
          speakerId: state.activeSpeakerId,
          dialogue: reason,
          expression: state.activeExpression,
        },
        panelUpdates: [],
        newStatementIds: [],
        apCost: 0,
        apRefund: 0,
        trustDelta: 0,
        feedbackTag: 'miss',
        coachingFeedback: `${reason} 条件を満たすか、別のカードを選びましょう。`,
        inspiredCardIds: [],
        isTrustDepleted: state.trust <= 0,
        shouldAdvanceToProposal: false,
      };
    }

    const baseOutcome =
      !input.statementId || !input.targetId
        ? resolveGlobalCardTurn(state, card, scenario)
        : resolveTargetedCardTurn(
            state,
            card,
            scenario,
            input.statementId,
            input.targetId,
            input.questionChoiceId,
            input.recoveryChoiceId
          );

    const hotApplied = applyHotWindowBonus(state, input, baseOutcome);
    const fatigued = applyInterrogationFatigue(state, card, hotApplied, input.targetId);
    const refreshed = refreshOutcomeFlags(state, fatigued);

    // 💡ひらめき: このターンの結果（パネル・新証言・信頼）で条件を満たした待機カードが手札へ
    const nextPanelStates = { ...state.panelStates };
    for (const upd of refreshed.panelUpdates) {
      nextPanelStates[upd.panelId] = upgradeRevealState(
        nextPanelStates[upd.panelId] ?? 'locked',
        upd.nextState
      );
    }
    const inspiredCardIds = collectInspiredCardIds(
      state.reserveCardIds,
      cardsById,
      nextPanelStates,
      [...state.visibleStatementIds, ...refreshed.newStatementIds],
      clamp(state.trust + refreshed.trustDelta, 0, state.maxTrust)
    );
    // 手札（持ち込みデッキ）にないカードをコーチングで名指ししない（ADR-0012）
    // 確定済みの論点を確かめるカードは、もう勧めない
    const coachingFeedback = dropResolvedAdvice(
      adaptCoachingToHand(
        refreshed.coachingFeedback,
        [...state.deckCardIds, ...state.handCardIds, ...inspiredCardIds],
        Object.values(cardsById)
      ),
      scenario,
      nextPanelStates,
      Object.values(cardsById)
    );
    return { ...refreshed, coachingFeedback, inspiredCardIds };
  },
};

export function applyHearingOutcome(
  state: HearingSessionState,
  input: HearingInput,
  outcome: HearingTurnOutcome,
  cardsById: Record<string, SkillCard>,
  scenario: CaseScenario
): HearingSessionState {
  const nextPanelStates: Record<string, PanelRevealState> = {
    ...state.panelStates,
  };
  for (const upd of outcome.panelUpdates) {
    const current = nextPanelStates[upd.panelId] ?? 'locked';
    nextPanelStates[upd.panelId] = upgradeRevealState(current, upd.nextState);
  }

  const nextVisibleStatementIds = [...state.visibleStatementIds];
  for (const stmtId of outcome.newStatementIds) {
    if (!nextVisibleStatementIds.includes(stmtId)) {
      nextVisibleStatementIds.push(stmtId);
    }
  }

  const nextTurn = state.turn + 1;
  const apDelta = -outcome.apCost + outcome.apRefund;
  const nextAp = clamp(state.remainingAp + apDelta, 0, state.maxAp);
  const nextTrust = clamp(state.trust + outcome.trustDelta, 0, state.maxTrust);

  const usedCardIds =
    input.mode === 'card'
      ? [...state.usedCardIds, input.cardId]
      : [...state.usedCardIds];

  const isGlobalCardSuccess =
    input.mode === 'card' &&
    !input.targetId &&
    outcome.feedbackTag !== 'miss' &&
    outcome.feedbackTag !== 'landmine_hit';

  const usedGlobalActionCardIds = isGlobalCardSuccess
    ? state.usedGlobalActionCardIds.includes(input.cardId)
      ? state.usedGlobalActionCardIds
      : [...state.usedGlobalActionCardIds, input.cardId]
    : state.usedGlobalActionCardIds;

  // 整理・合意形成（全体）が成功した時点の発見済みパネルID一覧を記憶（連打防止）
  let nextLastSummarizedPanelIds = state.lastSummarizedPanelIds;
  if (input.mode === 'card' && !input.targetId) {
    const card = cardsById[input.cardId];
    if (
      card &&
      isSummarizeCard(card) &&
      (outcome.feedbackTag === 'rapport' || outcome.feedbackTag === 'critical')
    ) {
      nextLastSummarizedPanelIds = getDiscoveredPanelIds(nextPanelStates);
    }
  }

  // コンボ状態更新
  let nextComboGroup: string | null = state.lastComboGroup;
  let nextComboStreak = state.comboStreak;

  if (
    outcome.feedbackTag === 'miss' ||
    (outcome.feedbackTag === 'landmine_hit' && outcome.trustDelta < 0)
  ) {
    nextComboGroup = null;
    nextComboStreak = 0;
  } else if (outcome.comboTriggered) {
    nextComboGroup = outcome.comboTriggered.group;
    nextComboStreak = state.comboStreak + 1;
  } else {
    const unlockedPanel = outcome.panelUpdates
      .filter((u) => u.nextState === 'unlocked')
      .map((u) => scenario.panels.find((p) => p.id === u.panelId))
      .find((p) => Boolean(p?.comboGroup));

    if (unlockedPanel?.comboGroup) {
      nextComboGroup = unlockedPanel.comboGroup;
      nextComboStreak = 1;
    }
  }

  let actionLabel = '';
  let targetPhrase: string | undefined;

  if (input.mode === 'card') {
    actionLabel = cardsById[input.cardId]?.name ?? input.cardId;
    if (input.statementId && input.targetId) {
      const stmt = scenario.statements.find((s) => s.id === input.statementId);
      targetPhrase = stmt?.targets.find((t) => t.id === input.targetId)?.phrase;
    }
  } else if (input.mode === 'free_text') {
    actionLabel = input.text;
  } else {
    actionLabel = input.transcript;
  }

  const logEntry: HearingLogEntry = {
    id: `log-${nextTurn}-${state.logs.length + 1}`,
    turn: nextTurn,
    mode: input.mode,
    actionLabel,
    targetPhrase,
    playerQuestion: outcome.playerQuestion,
    speakerId: outcome.clientReply.speakerId,
    dialogue: outcome.clientReply.dialogue,
    expression: outcome.clientReply.expression,
    trustDelta: outcome.trustDelta,
    apDelta,
    revealedPanelIds: outcome.panelUpdates.map((u) => u.panelId),
    feedbackTag: outcome.feedbackTag,
    coachingFeedback: outcome.coachingFeedback,
    comboLabel: outcome.comboTriggered?.label,
    questionChoiceGrade: outcome.questionChoiceGrade,
    inspiredCardIds:
      outcome.inspiredCardIds.length > 0 ? [...outcome.inspiredCardIds] : undefined,
    hotWindowLabel: outcome.hotWindowBonus?.label,
  };

  // 同じ発言への再質問検知: 新しい情報（パネル更新・事実）が出たカードだけを記録する（△止まりの聞き方は言い直し可能）
  const nextProbed: Record<string, string[]> = { ...(state.probedCardIdsByTarget ?? {}) };
  if (
    input.mode === 'card' &&
    input.targetId &&
    !outcome.isRepeatProbe &&
    (outcome.panelUpdates.length > 0 || (outcome.providedFactIds ?? []).length > 0) &&
    !(outcome.questionChoiceGrade === 'ok' && !outcome.recovery?.success) &&
    outcome.questionChoiceGrade !== 'bad'
  ) {
    const prev = nextProbed[input.targetId] ?? [];
    if (!prev.includes(input.cardId)) nextProbed[input.targetId] = [...prev, input.cardId];
  } else if (
    // ADR-0012: 確定済みの論点で答えを得たカードも記録する（同じカードの重ね聞きで初回の返答を再生しない）。
    // 事実追跡ターゲット（CASE-01 系）は従来どおり新しい情報が出たときだけ記録する
    input.mode === 'card' &&
    input.targetId &&
    input.statementId &&
    !outcome.isRepeatProbe &&
    outcome.feedbackTag !== 'miss' &&
    outcome.questionChoiceGrade !== 'bad'
  ) {
    const rTarget = scenario.statements
      .find((st) => st.id === input.statementId)
      ?.targets.find((t) => t.id === input.targetId);
    if (rTarget && !tracksFacts(rTarget) && nextPanelStates[rTarget.panelId] === 'unlocked') {
      const prev = nextProbed[input.targetId] ?? [];
      if (!prev.includes(input.cardId)) nextProbed[input.targetId] = [...prev, input.cardId];
    }
  }

  // ターゲット単位の攻略済み判定（同じパネルを共有する追加証言でも✅を個別に付けるため）
  const nextResolved = [...(state.resolvedTargetIds ?? [])];
  if (input.mode === 'card' && input.targetId && input.statementId && !outcome.isRepeatProbe) {
    const rTarget = scenario.statements
      .find((s) => s.id === input.statementId)
      ?.targets.find((t) => t.id === input.targetId);
    const gradeOk =
      outcome.questionChoiceGrade === undefined ||
      outcome.questionChoiceGrade === 'best' ||
      (outcome.questionChoiceGrade === 'ok' && outcome.recovery?.success === true);
    if (
      rTarget &&
      rTarget.effectiveCardIds.includes(input.cardId) &&
      nextPanelStates[rTarget.panelId] === 'unlocked' &&
      gradeOk &&
      outcome.feedbackTag !== 'miss' &&
      // 地雷パネルの発掘成功は landmine_hit＋非負の信頼変化で表現される（逆効果の landmine_hit は負）
      (outcome.feedbackTag !== 'landmine_hit' || outcome.trustDelta >= 0) &&
      !nextResolved.includes(rTarget.id)
    ) {
      nextResolved.push(rTarget.id);
    }
  }

  // 会話ツリー: 親の語句から生えた追加証言の語句は、同じパネルが確定した時点で親子ともに✅にする
  // （c0_t6 のように別の壁として独立解決させる追加証言は、親の反応が unlockStatementIds で生やしたものではないため対象外）
  for (const u of outcome.panelUpdates) {
    if (u.nextState !== 'unlocked') continue;
    for (const st of scenario.statements) {
      if (!nextVisibleStatementIds.includes(st.id) || !isConversationTreeChild(scenario, st.id, u.panelId)) {
        continue;
      }
      for (const t of st.targets) {
        if (t.panelId === u.panelId && !nextResolved.includes(t.id)) nextResolved.push(t.id);
      }
    }
  }

  // 手札は常時オープン（使ったカードも手札に残る）。💡ひらめいたカードだけ待機から手札へ飛び込む
  const inspiredIds = outcome.inspiredCardIds.filter((id) =>
    state.reserveCardIds.includes(id)
  );
  const nextHand = [
    ...state.handCardIds,
    ...inspiredIds.filter((id) => !state.handCardIds.includes(id)),
  ];
  const nextReserve = state.reserveCardIds.filter(
    (id) => !inspiredIds.includes(id)
  );

  // 「🔥 今が聞きどき！」: 今ターンで新たに hinted になった論点・新着証言のターゲットを次ターン限定で点灯
  const hotTargetSet = new Set<string>();
  const newlyHintedPanelIds = outcome.panelUpdates
    .filter((u) => u.nextState === 'hinted' && u.previousState === 'locked')
    .map((u) => u.panelId);
  const newStatementIdSet = new Set(outcome.newStatementIds);
  for (const st of scenario.statements) {
    const isNewStatement = newStatementIdSet.has(st.id);
    for (const t of st.targets) {
      if (isNewStatement) {
        hotTargetSet.add(t.id);
      } else if (
        newlyHintedPanelIds.includes(t.panelId) &&
        nextVisibleStatementIds.includes(st.id) &&
        nextPanelStates[t.panelId] !== 'unlocked'
      ) {
        hotTargetSet.add(t.id);
      }
    }
  }

  // 突発ムチャぶり割り込み: 規定ターン完了後（AP・信頼が残っている最初の機会）に1回だけ発火
  // interruptPlan 未設定（旧状態）は案件固有イベントにフォールバック
  const plan: InterruptPlan | null =
    state.interruptPlan !== undefined
      ? state.interruptPlan
      : scenario.interruptEvent
        ? {
            event: scenario.interruptEvent,
            triggerAfterTurn: scenario.interruptEvent.triggerAfterTurn,
          }
        : null;
  const interrupt = plan?.event;
  const shouldFireInterrupt =
    Boolean(interrupt) &&
    !state.interruptResolved &&
    !state.pendingInterrupt &&
    nextTurn >= (plan?.triggerAfterTurn ?? Number.POSITIVE_INFINITY) &&
    nextAp > 0 &&
    nextTrust > 0;

  const nextState: HearingSessionState = {
    ...state,
    turn: nextTurn,
    remainingAp: nextAp,
    trust: nextTrust,
    usedCardIds,
    usedGlobalActionCardIds,
    lastSummarizedPanelIds: nextLastSummarizedPanelIds,
    lastComboGroup: nextComboGroup,
    comboStreak: nextComboStreak,
    visibleStatementIds: nextVisibleStatementIds,
    panelStates: nextPanelStates,
    activeExpression: outcome.clientReply.expression,
    activeSpeakerId: outcome.clientReply.speakerId,
    logs: [...state.logs, logEntry],
    lastPlayedCardId: input.mode === 'card' ? input.cardId : null,
    lastPlayedTargetId: input.mode === 'card' ? (input.targetId ?? null) : null,
    confirmedFactIds: [
      ...new Set([...(state.confirmedFactIds ?? []), ...(outcome.providedFactIds ?? [])]),
    ],
    probedCardIdsByTarget: nextProbed,
    resolvedTargetIds: nextResolved,
    handCardIds: nextHand,
    reserveCardIds: nextReserve,
    hotTargetIds: Array.from(hotTargetSet),
    hotStatementIds: [...outcome.newStatementIds],
    pendingInterrupt: shouldFireInterrupt && interrupt ? interrupt : null,
  };
  // 確定済み（✅）のターゲットは押せないので「聞きどき」を点灯しない。
  // 点灯ターゲットが1つも残らない新着証言は「このターン限定チャンス」も出さない
  const liveHotTargetIds = nextState.hotTargetIds.filter((tid) =>
    scenario.statements.some(
      (s) =>
        nextState.visibleStatementIds.includes(s.id) &&
        s.targets.some((t) => t.id === tid) &&
        !isTargetResolved(nextState, scenario, s.id, tid)
    )
  );
  const liveHotStatementIds = nextState.hotStatementIds.filter((sid) => {
    const targets = scenario.statements.find((s) => s.id === sid)?.targets ?? [];
    return targets.length === 0 || targets.some((t) => liveHotTargetIds.includes(t.id));
  });
  return { ...nextState, hotTargetIds: liveHotTargetIds, hotStatementIds: liveHotStatementIds };
}

/** 突発ムチャぶりの選択肢を決定論的にシャッフルした表示順で返す（正解位置を固定させない） */
export function getInterruptChoicesForDisplay(
  event: InterruptEvent
): InterruptChoice[] {
  return seededShuffle(event.choices, hashString(event.id)).items;
}

/** 突発ムチャぶりへの回答を反映する（信頼・AP補正、pendingInterrupt クリア） */
export function resolveInterruptChoice(
  state: HearingSessionState,
  scenario: CaseScenario,
  choiceId: string
): HearingSessionState {
  const event = state.pendingInterrupt;
  if (!event) return state;
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) return state;

  const nextTrust = clamp(state.trust + choice.trustDelta, 0, state.maxTrust);
  const nextAp = clamp(state.remainingAp + choice.apDelta, 0, state.maxAp);
  const result: InterruptResult = {
    eventTitle: event.title,
    choiceLabel: choice.label,
    grade: choice.grade,
    trustDelta: choice.trustDelta,
    apDelta: choice.apDelta,
    replyDialogue: choice.replyDialogue,
    coachingFeedback: adaptCoachingToHand(
      choice.coachingFeedback,
      [...state.deckCardIds, ...state.handCardIds],
      Object.values(buildCardLookup(scenario))
    ),
  };

  // 割り込み回答で信頼が動いた結果、minTrust 条件を満たしたカードも💡ひらめく
  const inspiredIds = collectInspiredCardIds(
    state.reserveCardIds,
    buildCardLookup(scenario),
    state.panelStates,
    state.visibleStatementIds,
    nextTrust
  );
  if (inspiredIds.length > 0) result.inspiredCardIds = inspiredIds;

  return {
    ...state,
    trust: nextTrust,
    remainingAp: nextAp,
    handCardIds: [...state.handCardIds, ...inspiredIds],
    reserveCardIds: state.reserveCardIds.filter((id) => !inspiredIds.includes(id)),
    activeExpression: choice.replyExpression,
    activeSpeakerId: event.speakerId || scenario.characters[0]?.id || '',
    pendingInterrupt: null,
    interruptResolved: true,
    lastInterruptResult: result,
    lastPlayedCardId: null,
    interruptTrustLog: [
      ...(state.interruptTrustLog ?? []),
      { turn: state.turn, speakerId: event.speakerId, trustDelta: choice.trustDelta },
    ],
  };
}

/** 勝負どころの具体的な聞き方3択を取得する（未定義なら null） */
export function getQuestionChoices(
  scenario: CaseScenario,
  statementId: string,
  targetId: string,
  cardId: string
): QuestionChoice[] | null {
  const target = scenario.statements
    .find((s) => s.id === statementId)
    ?.targets.find((t) => t.id === targetId);
  const choices = target?.questionChoices?.[cardId];
  return choices && choices.length > 0 ? choices : null;
}

/** 聞き方3択を決定論的にシャッフルした表示順で返す（正解位置を固定させない） */
export function shuffleQuestionChoicesForDisplay(
  choices: QuestionChoice[],
  key: string
): QuestionChoice[] {
  return seededShuffle(choices, hashString(`qc:${key}`)).items;
}

export type HearingQuestionPreview =
  | { kind: 'exact'; text: string }
  | { kind: 'choice3'; text: string }
  | { kind: 'generic'; text: string };

const CHOICE3_PREVIEW_TEXT =
  '実行すると「3つの具体的な聞き方」から選べます（選んだ聞き方で相手の反応が変わります）';

/**
 * 使用前に「実際に投げる予定の質問」をネタバレなしで返す。
 * クライアント返答・パネル名・gradeは返さない。
 */
export function previewHearingQuestion(
  state: HearingSessionState,
  card: SkillCard,
  scenario: CaseScenario,
  statementId?: string,
  targetId?: string
): HearingQuestionPreview {
  const generic = (): HearingQuestionPreview => ({
    kind: 'generic',
    text: card.exampleUtterance.trim() || card.actionPreview,
  });
  const exact = (q?: string): HearingQuestionPreview | null => {
    const text = q?.trim();
    return text ? { kind: 'exact', text: normalizeDialogueBody(text) } : null;
  };

  if (statementId && targetId) {
    const target = scenario.statements
      .find((s) => s.id === statementId)
      ?.targets.find((t) => t.id === targetId);
    if (!target) return generic();
    // 既出の再質問は3択より先に判定する（UI も3択を出さない）
    const alreadyProbed = (state.probedCardIdsByTarget?.[target.id] ?? []).includes(card.id);
    if (alreadyProbed && tracksFacts(target) && !isSummarizeCard(card)) {
      return exact(buildRepeatProbeReaction(target, '').playerQuestion) ?? generic();
    }
    if (isAnsweredRepeatOnUnlocked(state, scenario, statementId, target, card)) {
      return exact(buildAnsweredRepeatReaction(state, scenario, target, '').playerQuestion) ?? generic();
    }
    if (
      getQuestionChoices(scenario, statementId, targetId, card.id) &&
      !getHighRiskGuide(state, card, scenario, targetId)
    ) {
      return { kind: 'choice3', text: CHOICE3_PREVIEW_TEXT };
    }

    const panelState = state.panelStates[target.panelId] ?? 'locked';
    if (isSummarizeCard(card)) {
      const r =
        panelState === 'hinted'
          ? (target.chainReactions?.[card.id] ?? target.reactions[card.id])
          : panelState === 'locked' && target.effectiveCardIds.includes(card.id)
            ? target.reactions[card.id]
            : undefined;
      return exact(r?.playerQuestion) ?? generic();
    }
    const needsEvidence = Boolean(card.condition?.requiresEvidenceForSafeUse);
    const unsafe =
      needsEvidence &&
      !isHighRiskConditionMet(target.highRiskSafeCondition, target.panelId, state);
    const r = unsafe
      ? (target.unsafeReactions?.[card.id] ??
        (target.badCardIds?.includes(card.id) ? target.reactions[card.id] : undefined))
      : panelState === 'hinted' && pickChainReaction(state, target, card.id)
        ? pickChainReaction(state, target, card.id)
        : target.reactions[card.id];
    return exact(r?.playerQuestion) ?? generic();
  }

  const action = (scenario.globalCardActions ?? []).find((a) => a.cardId === card.id);
  return exact(action?.reaction.playerQuestion) ?? generic();
}


/** ハイリスク技の根拠が足りないとき、先に押さえるべき論点を返す（満たしていれば null） */
export function getHighRiskGuide(
  state: HearingSessionState,
  card: SkillCard,
  scenario: CaseScenario,
  targetId: string
): { missingTitles: string[]; message: string } | null {
  if (!card.condition?.requiresEvidenceForSafeUse) return null;
  const target = scenario.statements
    .flatMap((s) => s.targets)
    .find((t) => t.id === targetId);
  if (!target) return null;
  if (isHighRiskConditionMet(target.highRiskSafeCondition, target.panelId, state)) return null;
  const cond = target.highRiskSafeCondition;
  const need = [
    ...(cond?.requiredUnlockedPanelIds ?? []).filter((id) => state.panelStates[id] !== 'unlocked'),
    ...(cond?.requiredHintedPanelIds ?? []).filter(
      (id) => REVEAL_ORDER[state.panelStates[id] ?? 'locked'] < REVEAL_ORDER.hinted
    ),
  ];
  const missingTitles = need
    .map((id) => scenario.panels.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => `${p.code ? `${p.code} ` : ''}${p.title}`);
  const what = missingTitles.length > 0 ? `「${missingTitles.join('」「')}」` : '現場の事実';
  return {
    missingTitles,
    message: `⚠️ 先に${what}を押さえると安全に切れます（このまま使うと信頼が下がります）`,
  };
}

/**
 * 会話ツリーの子証言か（同じパネルを持つ別の発言のターゲット反応が、この証言を unlockStatementIds で生やしている）。
 * 親の語句を深掘りしたときの返答から出現した「続きの発言」であり、独立した別の壁（c0_t6 型）とは区別する。
 */
export function isConversationTreeChild(
  scenario: CaseScenario,
  statementId: string,
  panelId: string
): boolean {
  return scenario.statements.some(
    (parent) =>
      parent.id !== statementId &&
      parent.targets.some(
        (t) =>
          t.panelId === panelId &&
          [...Object.values(t.reactions), ...Object.values(t.chainReactions ?? {})].some((r) =>
            (r.unlockStatementIds ?? []).includes(statementId)
          )
      )
  );
}

/**
 * 発言ターゲットを攻略済み（✅）と扱うか。
 * 追加証言が他の発言と同じパネルを共有する場合は、そのターゲット自身を解決したときだけ✅にする。
 */
export function isTargetResolved(
  state: HearingSessionState,
  scenario: CaseScenario,
  statementId: string,
  targetId: string
): boolean {
  const statement = scenario.statements.find((s) => s.id === statementId);
  const target = statement?.targets.find((t) => t.id === targetId);
  if (!statement || !target) return false;
  if ((state.panelStates[target.panelId] ?? 'locked') !== 'unlocked') return false;
  const sharesPanel =
    !statement.initiallyVisible &&
    scenario.statements.some(
      (s) => s.id !== statement.id && s.targets.some((t) => t.panelId === target.panelId)
    );
  if (!sharesPanel) return true;
  return (state.resolvedTargetIds ?? []).includes(target.id);
}

/** 同じ発言に同じカードを重ねた「既出の再質問」か（UI で聞き方3択を出さない判定に使う） */
export function isRepeatedHearingProbe(
  state: HearingSessionState,
  scenario: CaseScenario,
  statementId: string,
  targetId: string,
  card: SkillCard
): boolean {
  const target = scenario.statements
    .find((s) => s.id === statementId)
    ?.targets.find((t) => t.id === targetId);
  if (!target) return false;
  const probed = (state.probedCardIdsByTarget?.[target.id] ?? []).includes(card.id);
  if (probed && tracksFacts(target) && !isSummarizeCard(card)) return true;
  return isAnsweredRepeatOnUnlocked(state, scenario, statementId, target, card);
}
