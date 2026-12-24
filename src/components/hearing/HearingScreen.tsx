import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  ClipboardList,
  Flame,
  Lightbulb,
  MessageSquare,
  MessagesSquare,
  Search,
  Sparkles,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { getScenarioCardsByIdFromScenario, useCaseScenario } from '@/data/caseCatalog';
import {
  cardHearingEngine,
  getQuestionChoices,
  isRepeatedHearingProbe,
  previewHearingQuestion,
  getHighRiskGuide,
  isTargetResolved,
  buildStatementTree,
  normalizeDialogueBody,
  splitCoachingFeedback,
  wrapDialogueQuote,
} from '@/engine';
import { InterruptModal } from './InterruptModal';
import { WorkOfferModal } from './WorkOfferModal';
import { WorkloadBoard } from './WorkloadBoard';
import { groupPanelsByGenre } from './panelGenres';
import {
  decideSnapshot,
  freezeSnapshot,
  resolveDisplayState,
  SNAPSHOT_ARM_TIMEOUT_MS,
  type DisplaySnapshot,
  type SnapshotReason,
} from '@/components/common/displaySnapshot';
import {
  getPendingWorkOffer,
  getUnseenWorkNotices,
  projectedSpareActions,
} from '@/engine/workloadEngine';
import { QuestionChoiceModal } from './QuestionChoiceModal';
import { useGameStore, useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { isLocalDebugEnabled } from '@/config/debug';
import {
  CARD_THROW_DURATION_MS,
  CardThrowOverlay,
  CharacterAvatar,
  useMediaQuery,
  ClientEmotionStage,
  FdePlayerAvatar,
  GameStageShell,
  GlossaryText,
  PreSharedMaterialsList,
  PreSharedMaterialsModal,
  RequirementPanelCard,
  RewardFlyOverlay,
  ResourceBars,
  SkillCardView,
  TurnResolutionModal,
  planTrustOrbs,
  type RewardFlyPlan,
  type RewardPanelChip,
  type TrustCellPulse,
  type TrustOrbPlan,
} from '@/components/common';
import type {
  AmbiguousTarget,
  CharacterProfile,
  ClientStatement,
  FeedbackTag,
  HearingTurnOutcome,
  PanelRevealState,
  QuestionChoice,
  SkillCard,
} from '@/types';

interface TextSegment {
  type: 'text' | 'target';
  text: string;
  target?: AmbiguousTarget;
}

function splitStatementSegments(
  text: string,
  targets: AmbiguousTarget[]
): TextSegment[] {
  if (targets.length === 0) {
    return [{ type: 'text', text }];
  }

  const matches: Array<{ start: number; end: number; target: AmbiguousTarget }> = [];
  for (const target of targets) {
    if (!target.phrase) continue;
    const idx = text.indexOf(target.phrase);
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + target.phrase.length, target });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start < cursor) continue;
    if (match.start > cursor) {
      segments.push({ type: 'text', text: text.slice(cursor, match.start) });
    }
    segments.push({
      type: 'target',
      text: text.slice(match.start, match.end),
      target: match.target,
    });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', text: text.slice(cursor) });
  }

  return segments;
}

function getFdeExpression(
  tag?: FeedbackTag,
  trustDelta = 0
): 'confident' | 'thinking' | 'excited' | 'sweating' {
  if (tag === 'critical') return 'excited';
  if (tag === 'landmine_hit') {
    return trustDelta < 0 ? 'sweating' : 'excited';
  }
  if (tag === 'miss') return 'sweating';
  if (tag === 'partial') return 'thinking';
  return 'confident';
}

interface ResolutionModalState {
  open: boolean;
  card: SkillCard | null;
  targetPhrase?: string;
  outcome: HearingTurnOutcome | null;
  previousTrust: number;
  nextTrust: number;
  actedStatementId?: string;
  actedTargetId?: string;
}

/** 応答モーダルを閉じてから割り込みモーダルを出すまでの間（この間は他操作をロック） */
const INTERRUPT_AFTER_MODAL_MS = 220;
/** 💡ひらめきカードのキラキラ枠を残す時間 */
const INSPIRE_HIGHLIGHT_MS = 2000;
/** 盤面反映直後の語句マーカー／新しい往復の強調時間 */
const REFLECT_FLASH_MS = 900;

interface PendingQuestionChoice {
  card: SkillCard;
  statementId: string;
  targetId: string;
  phrase: string;
  choices: QuestionChoice[];
}

export function HearingScreen() {
  const liveHearing = useGameStore((s) => s.hearing);
  const phase = useGameStore((s) => s.phase);
  // 結果ダイアログ表示中は操作前の盤面を描く（閉じた瞬間に最新へ切り替えて反映演出）
  const [displaySnapshot, setDisplaySnapshot] = useState<DisplaySnapshot<
    NonNullable<typeof liveHearing>
  > | null>(null);
  const hearing = resolveDisplayState(liveHearing, displaySnapshot);
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const isResolvingTurn = useGameStore((s) => s.isResolvingTurn);
  const playHearingCard = useGameStore((s) => s.playHearingCard);
  const proceedToProposal = useGameStore((s) => s.proceedToProposal);
  const abortByTrustDepleted = useGameStore((s) => s.abortByTrustDepleted);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const resolveInterruptChoice = useGameStore((s) => s.resolveInterruptChoice);
  const resolveWorkOffer = useGameStore((s) => s.resolveWorkOffer);
  const acknowledgeWorkNotices = useGameStore((s) => s.acknowledgeWorkNotices);
  const debugFillWhiteboard = useGameStore((s) => s.debugFillWhiteboard);

  const settings = useProgressStore((s) => s.settings);

  const { scenario } = useCaseScenario(hearing?.scenarioId ?? selectedScenarioId);

  const scenarioCardsById = useMemo(
    () => (scenario ? getScenarioCardsByIdFromScenario(scenario) : {}),
    [scenario]
  );

  // 商談開始時（turn 0 の初回マウント）のみ事前資料を自動オープンする
  const [openMaterialsOnStart] = useState(() => hearing?.turn === 0);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<{
    statementId: string;
    targetId: string;
    phrase: string;
  } | null>(null);
  // スマホのボトムシート（制御モード）。商談開始時のみ事前資料シートを自動で開く
  const [openSheetId, setOpenSheetId] = useState<string | null>(() =>
    hearing?.turn === 0 ? 'materials' : null
  );
  const [recentPanelIds, setRecentPanelIds] = useState<string[]>([]);
  const [insertedOrderIds, setInsertedOrderIds] = useState<string[]>([]);
  const [newlyAddedStatementIds, setNewlyAddedStatementIds] = useState<string[]>([]);
  // 照準ロックオン（カード選択中にホバーしている曖昧語）と、カード投擲演出の状態
  const [aimedTargetKey, setAimedTargetKey] = useState<string | null>(null);
  const [throwingCard, setThrowingCard] = useState<SkillCard | null>(null);
  const [isFaceHit, setIsFaceHit] = useState(false);
  const isThrowingRef = useRef(false);
  // 応答モーダルを閉じた直後(約220ms後)に割り込みを出すためのゲート。true になるまで InterruptModal は出さない
  const [interruptGateOpen, setInterruptGateOpen] = useState(false);
  const interruptGateTimerRef = useRef<number | null>(null);
  const [resolutionModal, setResolutionModal] = useState<ResolutionModalState>({
    open: false,
    card: null,
    outcome: null,
    previousTrust: 0,
    nextTrust: 0,
  });

  // 応答モーダルを閉じた後の飛翔演出。着弾するまで信頼度・ボードは「反映前」をホールドする
  const [rewardPlan, setRewardPlan] = useState<RewardFlyPlan | null>(null);
  const [heldTrust, setHeldTrust] = useState<number | null>(null);
  const [heldPanels, setHeldPanels] = useState<Record<string, PanelRevealState> | null>(null);
  const [trustImpact, setTrustImpact] = useState<TrustCellPulse>({ tick: 0, slot: -1, gain: true });
  const [justLandedPanelIds, setJustLandedPanelIds] = useState<string[]>([]);
  const modalBusy = resolutionModal.open || rewardPlan !== null || displaySnapshot !== null;
  // 突発割り込みの結果表示中は、作業の申し出・連絡を重ねない（閉じてから出す）
  const [interruptResultOpen, setInterruptResultOpen] = useState(false);
  // 作業の申し出の結果表示中（この間も盤面はスナップショットのまま）
  const [workOfferResultOpen, setWorkOfferResultOpen] = useState(false);
  // 割り込み回答でひらめいたカード。結果を閉じて盤面へ反映するときに手札へ着弾させる
  const pendingInterruptInspiredRef = useRef<string[]>([]);
  // 反映直後の控えめな強調：使った語句マーカーの光、タイムラインの新しい往復のフェードイン
  const [flashTargetKey, setFlashTargetKey] = useState<string | null>(null);
  const [freshLogId, setFreshLogId] = useState<string | null>(null);

  // 勝負どころの聞き方3択（選択待ち）
  const [pendingChoice, setPendingChoice] = useState<PendingQuestionChoice | null>(null);
  // 💡ひらめき：飛翔中は手札トレイに出さず保持し、着弾後に約2秒キラキラ枠で強調する
  const [heldInspiredIds, setHeldInspiredIds] = useState<string[]>([]);
  const [recentlyInspiredCardIds, setRecentlyInspiredCardIds] = useState<string[]>([]);
  const handTrayRef = useRef<HTMLElement | null>(null);
  const [reserveHover, setReserveHover] = useState(false);
  const [reservePinned, setReservePinned] = useState(false);
  const reserveRef = useRef<HTMLDivElement | null>(null);

  const topicsScrollRef = useRef<HTMLDivElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const scrollChatToBottom = useCallback(() => {
    window.requestAnimationFrame(() => {
      const el = chatScrollRef.current;
      if (!el) return;
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    });
  }, []);

  /** 結果ダイアログを開く操作の直前に、操作前の盤面を表示用スナップショットとして凍結する */
  const freezeDisplay = useCallback((reason: SnapshotReason) => {
    const current = useGameStore.getState().hearing;
    if (!current) return;
    setDisplaySnapshot((prev) =>
      freezeSnapshot(prev, current, reason, current.scenarioId, Date.now())
    );
  }, []);

  const charactersById = useMemo(() => {
    const map: Record<string, CharacterProfile> = {};
    if (!scenario) return map;
    for (const c of scenario.characters) {
      map[c.id] = c;
    }
    return map;
  }, [scenario]);

  const deckCards = useMemo(() => {
    if (!hearing) return [];
    return hearing.handCardIds
      .filter((id) => !heldInspiredIds.includes(id))
      .map((id) => scenarioCardsById[id])
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [hearing, scenarioCardsById, heldInspiredIds]);

  // 追加証言は解放元の親発言の直下に一段インデントして表示（親不明の突発由来のみルート先頭へ）
  const statementTree = useMemo(() => {
    if (!scenario || !hearing) return [];
    return buildStatementTree(scenario, hearing.visibleStatementIds, insertedOrderIds);
  }, [scenario, hearing, insertedOrderIds]);

  // 会話ツリー: この語句への返答から生えた追加証言のうち、未攻略の語句（最初の1つ）を返す
  const findOpenFollowUp = useCallback(
    (statement: ClientStatement, target: AmbiguousTarget) => {
      if (!scenario || !hearing) return null;
      if (isTargetResolved(hearing, scenario, statement.id, target.id)) return null;
      for (const child of scenario.statements) {
        if (child.id === statement.id) continue;
        if (!hearing.visibleStatementIds.includes(child.id)) continue;
        const unlockedByTarget = Object.values(target.reactions).some((r) =>
          (r.unlockStatementIds ?? []).includes(child.id)
        );
        if (!unlockedByTarget) continue;
        const childTarget = child.targets.find(
          (ct) => !isTargetResolved(hearing, scenario, child.id, ct.id)
        );
        if (childTarget) return { child, childTarget };
      }
      return null;
    },
    [scenario, hearing]
  );

  // 選択中の語句が解決済み／親ロックになったら、選択解除（親なら子語句へ移動）
  useEffect(() => {
    if (!selectedTarget || !scenario || !hearing) return;
    const statement = scenario.statements.find((s) => s.id === selectedTarget.statementId);
    const target = statement?.targets.find((t) => t.id === selectedTarget.targetId);
    if (!statement || !target) return;
    const followUp = findOpenFollowUp(statement, target);
    if (followUp) {
      setSelectedTarget({
        statementId: followUp.child.id,
        targetId: followUp.childTarget.id,
        phrase: followUp.childTarget.phrase,
      });
    } else if (isTargetResolved(hearing, scenario, statement.id, target.id)) {
      setSelectedTarget(null);
    }
  }, [selectedTarget, scenario, hearing, findOpenFollowUp]);

  const panelStates = useMemo(
    () => ({ ...(hearing?.panelStates ?? {}), ...(heldPanels ?? {}) }),
    [hearing?.panelStates, heldPanels]
  );

  const panelStats = useMemo(() => {
    if (!scenario || !hearing) {
      return { unlocked: 0, hinted: 0, total: 0, landminesUnlocked: 0, landminesTotal: 0 };
    }
    let unlocked = 0;
    let hinted = 0;
    let landminesUnlocked = 0;
    let landminesTotal = 0;
    for (const p of scenario.panels) {
      const st = panelStates[p.id] ?? 'locked';
      if (st === 'unlocked') unlocked += 1;
      if (st === 'hinted') hinted += 1;
      if (p.severity === 'critical_landmine') {
        landminesTotal += 1;
        if (st === 'unlocked') landminesUnlocked += 1;
      }
    }
    return {
      unlocked,
      hinted,
      total: scenario.panels.length,
      landminesUnlocked,
      landminesTotal,
    };
  }, [scenario, hearing, panelStates]);

  // 手札は4〜6枚：全文が読める大きな1行グリッド（6枚を5列にすると2段になり、右のホワイトボードが潰れる）
  // 7枚以上（全カード持ち込みで最大10枚）も lg 以上では1行に収める（2行目が画面下端で切れるのを防ぐ）
  const WIDE_COLS: Record<number, string> = {
    7: 'lg:grid-cols-7',
    8: 'lg:grid-cols-8',
    9: 'lg:grid-cols-9',
    10: 'lg:grid-cols-10',
  };
  const cardGridColsClass =
    deckCards.length >= 7
      ? `grid-cols-2 sm:grid-cols-4 ${WIDE_COLS[Math.min(deckCards.length, 10)]}`
      : deckCards.length === 6
        ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
        : deckCards.length >= 5
        ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-5'
        : 'grid-cols-2 sm:grid-cols-4';

  const executeCardPlay = useCallback(
    async (
      cardId: string,
      statementId?: string,
      targetId?: string,
      targetPhrase?: string,
      questionChoiceId?: string,
      recoveryChoiceId?: string
    ) => {
      if (!hearing || !scenario || isResolvingTurn || modalBusy) return;
      if (isThrowingRef.current || hearing.pendingInterrupt) return;
      if (hearing.trust <= 0 || hearing.remainingAp <= 0) return;

      const card = scenarioCardsById[cardId];
      if (!card) return;

      const playability = cardHearingEngine.canPlayCard?.(hearing, card, scenario) ?? {
        playable: true,
      };
      if (!playability.playable) {
        sfx.playBadHit();
        return;
      }

      const previousTrust = hearing.trust;
      setSelectedCardId(null);
      setSelectedTarget(null);
      setAimedTargetKey(null);
      // 判定（ストア更新）より先に操作前の盤面を凍結する。投擲演出〜応答モーダルを閉じるまで背景は変わらない
      freezeDisplay('card');

      sfx.playCardPlay();

      // 「シュッ→ドンッ！」の投擲演出（約320ms）を、判定処理と並行して挟んでからモーダルへ繋ぐ
      isThrowingRef.current = true;
      setThrowingCard(card);
      let outcome: HearingTurnOutcome | null | undefined;
      try {
        [outcome] = await Promise.all([
          playHearingCard(cardId, statementId, targetId, questionChoiceId, recoveryChoiceId),
          new Promise<void>((resolve) =>
            window.setTimeout(resolve, CARD_THROW_DURATION_MS)
          ),
        ]);
      } finally {
        setThrowingCard(null);
        isThrowingRef.current = false;
      }
      if (!outcome) return;

      const nextTrust =
        useGameStore.getState().hearing?.trust ??
        Math.max(0, Math.min(hearing.maxTrust, previousTrust + outcome.trustDelta));

      // インタラクティブ応答モーダルを開く（ユーザーが確認するまで閉じない！）
      setResolutionModal({
        open: true,
        card,
        targetPhrase,
        outcome,
        previousTrust,
        nextTrust,
        actedStatementId: statementId,
        actedTargetId: targetId,
      });
    },
    [
      hearing,
      scenario,
      isResolvingTurn,
      modalBusy,
      scenarioCardsById,
      playHearingCard,
      freezeDisplay,
    ]
  );

  /** 勝負どころ（3択あり）なら聞き方モーダルを先に出し、なければ従来どおり即実行 */
  const startTargetedPlay = useCallback(
    (card: SkillCard, statementId: string, targetId: string, phrase: string) => {
      if (!scenario) return;
      const choices = getQuestionChoices(scenario, statementId, targetId, card.id);
      // 根拠不足のハイリスク技は3択を出さず、プレビューどおりの「時期尚早」反応を返す
      const unsafe = hearing ? getHighRiskGuide(hearing, card, scenario, targetId) : null;
      // 既出の再質問（同じ発言に同じカード）は3択を出さず、短い「先ほどの通り」の返答にする
      const repeated = hearing
        ? isRepeatedHearingProbe(hearing, scenario, statementId, targetId, card)
        : false;
      if (choices && choices.length > 0 && !unsafe && !repeated) {
        sfx.playClick();
        setPendingChoice({ card, statementId, targetId, phrase, choices });
        return;
      }
      void executeCardPlay(card.id, statementId, targetId, phrase);
    },
    [scenario, hearing, executeCardPlay]
  );

  const handleQuestionChoose = useCallback(
    (choice: QuestionChoice, recoveryChoiceId?: string) => {
      if (!pendingChoice) return;
      const { card, statementId, targetId, phrase } = pendingChoice;
      setPendingChoice(null);
      void executeCardPlay(card.id, statementId, targetId, phrase, choice.id, recoveryChoiceId);
    },
    [pendingChoice, executeCardPlay]
  );

  const handleQuestionCancel = useCallback(() => setPendingChoice(null), []);

  /** 💡ひらめきカードが手札トレイへ着弾：手札へ出し、キラキラ枠＋SE */
  const handleInspiredLand = useCallback((cardIds: string[]) => {
    setHeldInspiredIds((prev) => prev.filter((id) => !cardIds.includes(id)));
    setRecentlyInspiredCardIds((prev) => [...new Set([...prev, ...cardIds])]);
    sfx.playInspire();
    window.setTimeout(
      () => setRecentlyInspiredCardIds((prev) => prev.filter((id) => !cardIds.includes(id))),
      INSPIRE_HIGHLIGHT_MS
    );
  }, []);

  /** 割り込み回答：結果表示中は盤面を凍結し、閉じたときに信頼・パネル・ひらめきをまとめて反映する */
  const handleInterruptChoose = useCallback(
    (choiceId: string) => {
      freezeDisplay('interrupt');
      const result = resolveInterruptChoice(choiceId);
      if (!result) {
        setDisplaySnapshot(null);
        return result;
      }
      pendingInterruptInspiredRef.current = result.inspiredCardIds ?? [];
      return result;
    },
    [resolveInterruptChoice, freezeDisplay]
  );

  /** 作業の申し出への回答：結果表示中は盤面（予定表・AP等）を凍結する */
  const handleWorkOfferChoose = useCallback(
    (optionId: string) => {
      freezeDisplay('workOffer');
      const r = resolveWorkOffer(optionId);
      if (!r) setDisplaySnapshot(null);
      return r;
    },
    [resolveWorkOffer, freezeDisplay]
  );

  /** 応答モーダルを閉じた(または飛翔演出が終わった)直後、約220ms置いて割り込みモーダルを出す */
  const scheduleInterrupt = useCallback(() => {
    if (!useGameStore.getState().hearing?.pendingInterrupt) return;
    if (interruptGateTimerRef.current !== null) {
      window.clearTimeout(interruptGateTimerRef.current);
    }
    interruptGateTimerRef.current = window.setTimeout(() => {
      interruptGateTimerRef.current = null;
      setInterruptGateOpen(true);
    }, INTERRUPT_AFTER_MODAL_MS);
  }, []);

  // 飛翔粒が1個着弾：表示信頼度を1段階進め、着弾マスのパルス＋SE
  const handleTrustImpact = useCallback((orb: TrustOrbPlan, k: number) => {
    setHeldTrust(orb.value);
    setTrustImpact((p) => ({ tick: p.tick + 1, slot: orb.cell, gain: orb.gain }));
    sfx.playDotHit(k, orb.gain);
  }, []);

  // パネル付箋が着弾：該当パネルを確定／ヒント表示へ切り替え、光輪パルス＋SE
  const handlePanelImpact = useCallback((chip: RewardPanelChip) => {
    setHeldPanels((prev) =>
      prev ? Object.fromEntries(Object.entries(prev).filter(([id]) => id !== chip.panelId)) : prev
    );
    setRecentPanelIds((prev) => [...prev, chip.panelId]);
    setJustLandedPanelIds((prev) => [...prev, chip.panelId]);
    window.setTimeout(
      () => setJustLandedPanelIds((prev) => prev.filter((id) => id !== chip.panelId)),
      900
    );
    if (chip.nextState === 'hinted') sfx.playPanelHint();
    else sfx.playPanelUnlock();
  }, []);

  // 演出完了：表示を最新状態へ同期し、控えている割り込みがあれば開く
  const handleRewardDone = useCallback(() => {
    setRewardPlan(null);
    setHeldTrust(null);
    setHeldPanels(null);
    setHeldInspiredIds([]);
    scheduleInterrupt();
  }, [scheduleInterrupt]);

  /** 盤面へ反映した直後の控えめな強調（使った語句マーカーの光・タイムラインの新しい往復） */
  const flashReflect = useCallback((targetKey: string | null) => {
    const logs = useGameStore.getState().hearing?.logs ?? [];
    const lastLogId = logs[logs.length - 1]?.id ?? null;
    setFlashTargetKey(targetKey);
    setFreshLogId(lastLogId);
    window.setTimeout(() => {
      setFlashTargetKey((k) => (k === targetKey ? null : k));
      setFreshLogId((id) => (id === lastLogId ? null : id));
    }, REFLECT_FLASH_MS);
  }, []);

  /**
   * 割り込み・作業の申し出の結果を閉じたとき：操作前→最新の差分（信頼・パネル・ひらめき）を
   * 既存の飛翔演出で盤面へ反映する。差分が無ければ何もしない（表示はそのまま最新へ）。
   */
  const startReflectFx = useCallback(
    (
      prev: NonNullable<typeof liveHearing>,
      next: NonNullable<typeof liveHearing>,
      inspiredIds: string[]
    ) => {
      if (!scenario) return;
      const orbs = planTrustOrbs(prev.trust, next.trust, scenario.maxTrust);
      const chips: RewardPanelChip[] = scenario.panels.flatMap((p) => {
        const before = prev.panelStates[p.id] ?? 'locked';
        const after = next.panelStates[p.id] ?? 'locked';
        return before !== after
          ? [{ panelId: p.id, code: p.code, previousState: before, nextState: after }]
          : [];
      });
      const inspiredCards = inspiredIds.flatMap((id) => {
        const c = scenarioCardsById[id];
        return c && next.handCardIds.includes(id) ? [{ cardId: id, cardName: c.name }] : [];
      });
      if (orbs.length === 0 && chips.length === 0 && inspiredCards.length === 0) return;
      setHeldTrust(prev.trust);
      setHeldPanels(Object.fromEntries(chips.map((c) => [c.panelId, c.previousState])));
      setRecentPanelIds([]);
      setHeldInspiredIds(inspiredCards.map((c) => c.cardId));
      setRewardPlan({
        key: `${Date.now()}-reflect`,
        trustDelta: next.trust - prev.trust,
        orbs,
        panels: chips,
        inspiredCards: inspiredCards.length > 0 ? inspiredCards : undefined,
        handTrayRect: handTrayRef.current?.getBoundingClientRect() ?? null,
      });
    },
    [scenario, scenarioCardsById]
  );

  // 表示用スナップショットの監視：ダイアログが開いたら確定、閉じたら最新へ。
  // ウォッチドッグ：フェーズ/案件が変わった、またはダイアログが開かないまま時間切れなら破棄する
  const cardDialogOpen = throwingCard !== null || resolutionModal.open || isResolvingTurn;
  const snapshotDialogOpen =
    displaySnapshot?.reason === 'card'
      ? cardDialogOpen
      : displaySnapshot?.reason === 'interrupt'
        ? interruptResultOpen
        : workOfferResultOpen;
  const [snapshotWatchdogTick, setSnapshotWatchdogTick] = useState(0);
  useEffect(() => {
    if (!displaySnapshot) return;
    const decision = decideSnapshot(displaySnapshot, {
      dialogOpen: snapshotDialogOpen,
      liveScenarioId: liveHearing?.scenarioId ?? null,
      phase,
      now: Date.now(),
    });
    if (decision === 'arm') {
      setDisplaySnapshot((p) => (p ? { ...p, armed: true } : p));
      return;
    }
    if (decision === 'release') {
      setDisplaySnapshot(null);
      const inspired = pendingInterruptInspiredRef.current;
      pendingInterruptInspiredRef.current = [];
      if (
        displaySnapshot.reason !== 'card' &&
        displaySnapshot.armed &&
        liveHearing &&
        phase === 'hearing'
      ) {
        startReflectFx(displaySnapshot.state, liveHearing, inspired);
      }
      return;
    }
    if (!displaySnapshot.armed) {
      const wait = Math.max(0, displaySnapshot.frozenAt + SNAPSHOT_ARM_TIMEOUT_MS - Date.now());
      const t = window.setTimeout(() => setSnapshotWatchdogTick((n) => n + 1), wait + 16);
      return () => window.clearTimeout(t);
    }
  }, [
    displaySnapshot,
    snapshotDialogOpen,
    liveHearing,
    phase,
    snapshotWatchdogTick,
    startReflectFx,
  ]);

  // モーダル確認ボタン押下後に盤面更新・追加証言インサート・タイムラインスクロール・打ち切り遷移を実行
  const handleConfirmResolution = useCallback(() => {
    const { outcome, actedStatementId, actedTargetId, previousTrust, nextTrust } = resolutionModal;
    setResolutionModal((prev) => ({ ...prev, open: false }));
    // 閉じた瞬間に表示用スナップショットを破棄し、最新の盤面へ切り替える（以下の演出と同じ描画で反映）
    setDisplaySnapshot(null);

    if (!outcome) return;

    if (actedStatementId && actedTargetId) flashReflect(`${actedStatementId}:${actedTargetId}`);
    else flashReflect(null);

    // 戦利品の飛翔演出（信頼度変動 or パネル更新があるときだけ）。信頼切れ終了時は演出なしで遷移
    const trustDelta = nextTrust - previousTrust;
    const chips: RewardPanelChip[] = outcome.panelUpdates.flatMap((u) => {
      const panel = scenario?.panels.find((p) => p.id === u.panelId);
      return panel
        ? [
            {
              panelId: u.panelId,
              code: panel.code,
              previousState: u.previousState,
              nextState: u.nextState,
            },
          ]
        : [];
    });
    const orbs = scenario ? planTrustOrbs(previousTrust, nextTrust, scenario.maxTrust) : [];
    const inspiredCards = (outcome.inspiredCardIds ?? []).flatMap((id) => {
      const c = scenarioCardsById[id];
      return c ? [{ cardId: id, cardName: c.name }] : [];
    });
    const willFly =
      !outcome.isTrustDepleted &&
      (orbs.length > 0 || chips.length > 0 || inspiredCards.length > 0);

    if (willFly) {
      setHeldTrust(previousTrust);
      setHeldPanels(Object.fromEntries(chips.map((c) => [c.panelId, c.previousState])));
      setRecentPanelIds([]);
      setHeldInspiredIds(inspiredCards.map((c) => c.cardId));
      setRewardPlan({
        key: `${Date.now()}-${outcome.playerQuestion}`,
        trustDelta,
        orbs,
        panels: chips,
        inspiredCards: inspiredCards.length > 0 ? inspiredCards : undefined,
        handTrayRect: handTrayRef.current?.getBoundingClientRect() ?? null,
      });
    } else {
      setRecentPanelIds(outcome.panelUpdates.map((u) => u.panelId));
      // 信頼切れで終了する場合を除き、割り込み待ちがあれば閉じた直後に220ms置いて表示する
      if (!outcome.isTrustDepleted) scheduleInterrupt();
    }


    scrollChatToBottom();

    if (outcome.isTrustDepleted) {
      sfx.playBurnout();
      abortByTrustDepleted();
      return;
    }

    if (outcome.newStatementIds.length > 0) {
      setInsertedOrderIds((prev) => [
        ...outcome.newStatementIds,
        ...prev.filter((id) => !outcome.newStatementIds.includes(id)),
      ]);
      setNewlyAddedStatementIds(outcome.newStatementIds);
      window.setTimeout(() => {
        sfx.playNewStatement();
        const firstNewId = outcome.newStatementIds[0];
        const el = topicsScrollRef.current?.querySelector<HTMLElement>(
          `[data-statement-id="${firstNewId}"]`
        );
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
    } else {
      setNewlyAddedStatementIds((prev) =>
        actedStatementId ? prev.filter((id) => id !== actedStatementId) : []
      );
    }
  }, [
    resolutionModal,
    scenario,
    scenarioCardsById,
    scrollChatToBottom,
    abortByTrustDepleted,
    scheduleInterrupt,
    flashReflect,
  ]);

  // 割り込みが解決したらゲートを閉じる／アンマウント時にタイマー解放
  const hasPendingInterrupt = Boolean(hearing?.pendingInterrupt);
  useEffect(() => {
    if (!hasPendingInterrupt) setInterruptGateOpen(false);
  }, [hasPendingInterrupt]);
  useEffect(
    () => () => {
      if (interruptGateTimerRef.current !== null) {
        window.clearTimeout(interruptGateTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (!modalBusy && (hearing?.logs.length ?? 0) > 0) {
      scrollChatToBottom();
    }
  }, [modalBusy, hearing?.logs.length, scrollChatToBottom]);

  // ひらめき待機ポップオーバー：固定表示中は外側クリック／待機が空になったら閉じる
  useEffect(() => {
    if (!reservePinned) return;
    const onDown = (e: MouseEvent) => {
      if (!reserveRef.current?.contains(e.target as Node)) setReservePinned(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [reservePinned]);

  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const handleCardClick = (cardId: string) => {
    if (!hearing || !scenario || isResolvingTurn || modalBusy) return;
    if (hearing.pendingInterrupt) return;
    if (hearing.workload?.pendingOfferId) return;
    if (hearing.trust <= 0 || hearing.remainingAp <= 0) return;

    const card = scenarioCardsById[cardId];
    if (!card) return;

    const playability = cardHearingEngine.canPlayCard?.(hearing, card, scenario) ?? {
      playable: true,
    };
    if (!playability.playable) {
      sfx.playBadHit();
      return;
    }

    if (selectedTarget && isDesktop) {
      startTargetedPlay(
        card,
        selectedTarget.statementId,
        selectedTarget.targetId,
        selectedTarget.phrase
      );
      return;
    }

    sfx.playClick();
    setSelectedCardId((prev) => (prev === cardId ? null : cardId));
  };

  const handleCardImpact = useCallback(() => {
    setIsFaceHit(true);
    window.setTimeout(() => setIsFaceHit(false), 140);
  }, []);

  const handleTargetClick = (statement: ClientStatement, target: AmbiguousTarget) => {
    if (!hearing || isResolvingTurn || modalBusy || isThrowingRef.current) return;
    if (hearing.pendingInterrupt) return;
    if (hearing.workload?.pendingOfferId) return;
    if (hearing.trust <= 0 || hearing.remainingAp <= 0) return;

    if (newlyAddedStatementIds.includes(statement.id)) {
      setNewlyAddedStatementIds((prev) => prev.filter((id) => id !== statement.id));
    }

    if (scenario && isTargetResolved(hearing, scenario, statement.id, target.id)) return;

    // 深掘り中の親語句は、直下の未攻略の子語句へ誘導する。
    // カード選択中でも勝手に子語句へ出さない（意図しない付け替えでAPを失わせない）。
    // 子語句を選択＆光らせて見せ、カードは持ったまま→子語句をクリックすれば1回で実行できる
    const followUp = findOpenFollowUp(statement, target);
    if (followUp) {
      sfx.playClick();
      setSelectedTarget({
        statementId: followUp.child.id,
        targetId: followUp.childTarget.id,
        phrase: followUp.childTarget.phrase,
      });
      const childKey = `${followUp.child.id}:${followUp.childTarget.id}`;
      setFlashTargetKey(childKey);
      window.setTimeout(
        () => setFlashTargetKey((k) => (k === childKey ? null : k)),
        REFLECT_FLASH_MS
      );
      window.setTimeout(() => {
        const el = topicsScrollRef.current?.querySelector<HTMLElement>(
          `[data-statement-id="${followUp.child.id}"]`
        );
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
      return;
    }

    if (selectedCardId && isDesktop) {
      const card = scenarioCardsById[selectedCardId];
      if (card) startTargetedPlay(card, statement.id, target.id, target.phrase);
      return;
    }

    sfx.playClick();
    setSelectedTarget((prev) =>
      prev && prev.targetId === target.id && prev.statementId === statement.id
        ? null
        : { statementId: statement.id, targetId: target.id, phrase: target.phrase }
    );
  };

  if (!scenario || !hearing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">商談セッションが見つかりません。</p>
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            returnToTitle();
          }}
          className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm"
        >
          案件ボードへ戻る
        </button>
      </div>
    );
  }

  const openingStatement = scenario.statements[0];
  const openingSpeaker = openingStatement
    ? charactersById[openingStatement.speakerId] ?? scenario.characters[0]
    : scenario.characters[0];

  const selectedCard = selectedCardId ? scenarioCardsById[selectedCardId] : undefined;
  const hoveredCard = hoveredCardId ? scenarioCardsById[hoveredCardId] : undefined;
  const previewCard = selectedCard ?? hoveredCard;
  const questionPreview =
    previewCard && hearing && (selectedTarget || previewCard.canUseWithoutTarget)
      ? previewHearingQuestion(
          hearing,
          previewCard,
          scenario,
          selectedTarget?.statementId,
          selectedTarget?.targetId
        )
      : null;
  const highRiskGuide =
    previewCard && hearing && selectedTarget
      ? getHighRiskGuide(hearing, previewCard, scenario, selectedTarget.targetId)
      : null;
  const globalCards = deckCards.filter((c) => c.canUseWithoutTarget);
  const isApEmpty = hearing.remainingAp <= 0 && hearing.trust > 0;
  const isTrustZero = hearing.trust <= 0;
  // 全要件パネルが揃い、まだAPが残っているときのスッキリ切り上げ案内
  const isAllPanelsUnlocked =
    panelStats.total > 0 && panelStats.unlocked === panelStats.total;
  const showAllClearBanner = isAllPanelsUnlocked && hearing.remainingAp > 0 && !isTrustZero;
  const hasAnyPlayableCard = deckCards.some(
    (card) => cardHearingEngine.canPlayCard?.(hearing, card, scenario)?.playable ?? true
  );
  const isNoPlayableCards = !isTrustZero && !isApEmpty && !hasAnyPlayableCard;

  const statementNodes = (
              <AnimatePresence initial={false}>
                {statementTree.map(({ statement, depth }) => {
                  const speaker = charactersById[statement.speakerId];
                  const isNewlyInserted = newlyAddedStatementIds.includes(
                    statement.id
                  );
                  const isChild = depth > 0;
                  const segments = splitStatementSegments(
                    statement.text,
                    statement.targets
                  );
                  // 会話ツリー: この語句への返答から生えた追加証言に、まだ攻略していない語句が残っている
                  const isFollowUpOpen = (target: (typeof statement.targets)[number]) =>
                    findOpenFollowUp(statement, target) !== null;
                  // 親が深掘り中なら「聞きどき」は子側だけに出す
                  const parentDeepDiving = statement.targets.some(isFollowUpOpen);

                  return (
                    <motion.div
                      key={statement.id}
                      layout
                      data-statement-id={statement.id}
                      data-depth={depth}
                      initial={
                        isChild
                          ? { opacity: 0, y: -8, scale: 0.98 }
                          : { opacity: 0, height: 0, scale: 0.94, y: -14 }
                      }
                      animate={{ opacity: 1, height: 'auto', scale: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                      className={
                        isChild
                          ? `relative border-l-2 border-ink/40 pl-2 ${
                              depth === 1 ? 'ml-5 sm:ml-6' : 'ml-4 sm:ml-5'
                            }`
                          : 'overflow-hidden'
                      }
                    >
                      {isChild && (
                        <span
                          aria-hidden
                          data-testid="tree-connector"
                          className="absolute -left-0.5 top-5 w-3 border-t-2 border-ink/40"
                        />
                      )}
                      <div
                        className={`rounded-xl border-2 px-2 py-1.5 lg:px-3 lg:py-2.5 space-y-1 lg:space-y-1.5 relative transition-colors ${
                          isNewlyInserted
                            ? 'border-ink/25 bg-sticky-yellow/35 ring-2 ring-accent-secondary border-l-[6px] border-l-accent-secondary'
                            : 'border-ink/25 bg-board-bg'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1 lg:gap-1.5">
                          <div className="flex items-center gap-1 lg:gap-1.5 min-w-0">
                            {speaker && (
                              <span
                                className="w-2 h-2 lg:w-2.5 lg:h-2.5 rounded-full border border-ink shrink-0"
                                style={{ backgroundColor: speaker.accentColor }}
                              />
                            )}
                            {isChild && (
                              <span aria-hidden className="text-[11px] lg:text-xs font-black text-ink-muted">↳</span>
                            )}
                            <span className="text-[11px] lg:text-xs font-black text-ink truncate">
                              {speaker?.name ?? statement.speakerId}
                            </span>
                            <span className="px-1 py-0 lg:px-1.5 lg:py-0.5 rounded bg-board-surface border border-ink/20 text-[10px] lg:text-xs font-extrabold text-ink-muted truncate">
                              {statement.topicLabel}
                            </span>
                          </div>

                          {hearing.hotStatementIds.includes(statement.id) &&
                            !parentDeepDiving && (
                            <motion.span
                              initial={{ scale: 0.7 }}
                              animate={{ scale: [1, 1.08, 1] }}
                              transition={{ repeat: Infinity, duration: 1.2 }}
                              className="px-2 py-0.5 rounded-full bg-sticky-coral-deep text-white border-2 border-ink text-xs font-black shadow-pop-sm inline-flex items-center gap-1 shrink-0"
                            >
                              <Flame className="w-3 h-3" />
                              <span>🔥 このターン限定チャンス！</span>
                            </motion.span>
                          )}

                          {isNewlyInserted && (
                            <motion.span
                              initial={{ scale: 0.7, rotate: -4 }}
                              animate={{ scale: 1, rotate: 0 }}
                              className="px-2 py-0.5 rounded-full bg-accent-danger text-white border-2 border-ink text-xs font-black shadow-pop-sm inline-flex items-center gap-1 shrink-0 animate-pulse"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>✨ 引き出した証言！</span>
                            </motion.span>
                          )}
                        </div>

                        <p className="text-xs leading-relaxed lg:text-sm lg:leading-loose text-ink font-medium">
                          {segments.map((seg, idx) => {
                            if (seg.type === 'text' || !seg.target) {
                              return (
                                <GlossaryText
                                  key={idx}
                                  text={seg.text}
                                  oncePerBlock
                                />
                              );
                            }

                            const target = seg.target;
                            const rawPanelState: PanelRevealState =
                              panelStates[target.panelId] ?? 'locked';
                            // 共有パネルの追加証言は、自分自身を攻略するまで✅にしない
                            const targetResolved = isTargetResolved(
                              hearing,
                              scenario,
                              statement.id,
                              target.id
                            );
                            const panelState: PanelRevealState =
                              rawPanelState === 'unlocked' && !targetResolved
                                ? 'hinted'
                                : rawPanelState;
                            const hasOpenFollowUp = isFollowUpOpen(target);
                            const isSelected =
                              selectedTarget?.statementId === statement.id &&
                              selectedTarget?.targetId === target.id;
                            const targetKey = `${statement.id}:${target.id}`;
                            const isAimed =
                              Boolean(selectedCardId) &&
                              !targetResolved &&
                              !hasOpenFollowUp &&
                              aimedTargetKey === targetKey &&
                              !isApEmpty &&
                              !isTrustZero &&
                              !isResolvingTurn &&
                              !modalBusy &&
                              !throwingCard;

                            const isHot =
                              hearing.hotTargetIds.includes(target.id) &&
                              !hasOpenFollowUp &&
                              !targetResolved;
                            const chipStyle = targetResolved
                              ? 'bg-sticky-mint/40 border-sticky-mint-deep/60 text-ink-muted'
                              : hasOpenFollowUp
                                ? 'bg-sticky-sky/40 border-accent-primary/50 text-ink-muted'
                                : isHot
                              ? 'bg-sticky-coral/25 border-sticky-coral-deep text-ink ring-2 ring-sticky-coral'
                              : panelState === 'unlocked'
                                ? 'bg-sticky-mint/70 border-sticky-mint-deep text-ink'
                                : panelState === 'hinted'
                                  ? 'bg-sticky-sky/80 border-accent-primary text-ink'
                                  : 'bg-sticky-yellow border-ink text-ink';

                            return (
                              <button
                                key={`${statement.id}-${target.id}`}
                                type="button"
                                disabled={
                                  targetResolved ||
                                  isApEmpty ||
                                  isTrustZero ||
                                  isResolvingTurn ||
                                  modalBusy
                                }
                                onClick={() => handleTargetClick(statement, target)}
                                onMouseEnter={() => setAimedTargetKey(targetKey)}
                                onMouseLeave={() =>
                                  setAimedTargetKey((prev) =>
                                    prev === targetKey ? null : prev
                                  )
                                }
                                onFocus={() => setAimedTargetKey(targetKey)}
                                onBlur={() =>
                                  setAimedTargetKey((prev) =>
                                    prev === targetKey ? null : prev
                                  )
                                }
                                className={`relative inline-flex items-center gap-0.5 mx-0.5 px-1.5 py-px rounded-md border-2 font-black transition-all align-baseline ${chipStyle} ${
                                  flashTargetKey === targetKey
                                    ? 'ring-4 ring-sticky-yellow shadow-pop-sm'
                                    : ''
                                } ${
                                  isAimed
                                    ? 'z-10 ring-2 ring-accent-danger bg-sticky-yellow cursor-crosshair'
                                    : isSelected
                                      ? 'ring-2 ring-accent-primary ring-offset-1 shadow-pop-sm'
                                      : selectedCardId && !targetResolved && !hasOpenFollowUp
                                        ? 'hover:shadow-pop-sm cursor-crosshair animate-pulse'
                                        : 'hover:shadow-pop-sm cursor-pointer'
                                } ${
                                  targetResolved
                                    ? 'opacity-75 cursor-default'
                                    : 'disabled:opacity-60 disabled:cursor-not-allowed'
                                }`}
                                title={
                                  targetResolved
                                    ? '✅ 探り終わった語句です（もうカードは不要）'
                                    : hasOpenFollowUp
                                    ? '深掘り中！クリックすると続きの語句（↳の発言）へ移動します。カードはそちらに出そう'
                                    : rawPanelState === 'unlocked' && !targetResolved
                                    ? '新しい制約！この発言はまだ攻略していません（解決すると✅）'
                                    : panelState === 'hinted'
                                    ? '手がかり発見済み！チェイン深掘りのチャンス'
                                    : panelState === 'unlocked'
                                      ? '関連要件は解放済み（再質問も可能）'
                                      : 'クリックして曖昧語を深掘り'
                                }
                              >
                                {/* 聞きどきバッジは語句の直前にインライン配置（absolute で上の行に被せない）。
                                    照準中も出したままにして、ホバーで幅が変わり行が折り返さないようにする */}
                                {isHot && (
                                  <span
                                    data-testid="hot-badge"
                                    className="inline-flex items-center gap-0.5 shrink-0 px-1.5 rounded-full bg-sticky-coral-deep text-white border border-ink text-[11px] leading-4 font-black animate-pulse"
                                  >
                                    🔥 今が聞きどき
                                  </span>
                                )}
                                {/* 照準バッジはレイアウトに参加させず語句の上に重ねる（マーカーがカーソルの下から逃げない） */}
                                {isAimed && (
                                  <span
                                    aria-hidden
                                    data-testid="aim-badge"
                                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-4 z-20 whitespace-nowrap inline-flex items-center gap-0.5 px-1.5 rounded-full bg-accent-danger text-white border border-ink text-[11px] leading-4 font-black shadow-pop-sm"
                                  >
                                    🎯 ぶつける！
                                  </span>
                                )}
                                <span>
                                  <GlossaryText text={seg.text} oncePerBlock />
                                </span>
                                {panelState === 'unlocked' && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-accent-success shrink-0" />
                                )}
                                {panelState === 'hinted' && (
                                  <Zap className="w-3.5 h-3.5 text-accent-primary shrink-0" />
                                )}
                                {hasOpenFollowUp && (
                                  <span
                                    data-testid="follow-up-badge"
                                    className="inline-flex items-center shrink-0 px-1.5 rounded-full bg-accent-primary text-white border border-ink text-[11px] leading-4 font-black"
                                  >
                                    ↳ 深掘り中
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
  );

  const chatNodes = (
    <>
              {/* 初期挨拶（クライアント冒頭＋FDE主人公意気込み） */}
              {openingSpeaker && openingStatement && (
                <div className="flex items-start gap-2.5">
                  <div className="shrink-0 flex flex-col items-center gap-0.5">
                    <CharacterAvatar
                      character={openingSpeaker}
                      expression={openingStatement.defaultExpression ?? 'neutral'}
                      size="sm"
                    />
                    <span className="text-xs font-black text-ink max-w-[64px] truncate">
                      {openingSpeaker.name}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 bg-board-bg border-2 border-ink rounded-2xl rounded-tl-sm px-3 py-2 text-xs sm:text-sm font-bold text-ink leading-relaxed">
                    <div className="text-xs font-black text-ink-muted mb-0.5">
                      商談スタート
                    </div>
                    <GlossaryText text={openingStatement.text} oncePerBlock />
                  </div>
                </div>
              )}

              {hearing.logs.length === 0 && (
              <div className="flex items-start justify-end gap-2.5">
                <div className="flex-1 min-w-0 bg-sticky-sky/25 border-2 border-accent-primary rounded-2xl rounded-tr-sm px-3 py-2 text-xs sm:text-sm font-bold text-ink leading-relaxed">
                  <div className="text-xs font-black text-accent-primary mb-0.5">
                    あなた（FDE）
                  </div>
                  <span>
                    よし、左の証言の<strong>黄色マーカー</strong>と下の手札カードを選んで確認してみよう！
                  </span>
                </div>
                <div className="shrink-0 flex flex-col items-center gap-0.5">
                  <FdePlayerAvatar expression="confident" size="sm" />
                  <span className="text-xs font-black text-accent-primary">あなた</span>
                </div>
              </div>
              )}

              {/* 全ターンの確定済みQ&A＋FDEコーチング履歴 */}
              {hearing.logs.map((log) => {
                const speaker =
                  charactersById[log.speakerId] ?? scenario.characters[0];
                const isNeg =
                  log.feedbackTag === 'miss' ||
                  (log.feedbackTag === 'landmine_hit' && log.trustDelta < 0);
                const fdeExpr = getFdeExpression(log.feedbackTag, log.trustDelta);

                return (
                  <motion.div
                    key={log.id}
                    initial={log.id === freshLogId ? { opacity: 0, y: 10 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="space-y-1.5 pt-1.5 border-t-2 border-dashed border-ink/15"
                  >
                    {/* あなた（FDE主人公）の右寄せ吹き出し */}
                    <div className="flex items-start justify-end gap-2.5">
                      <div className="flex-1 min-w-0 bg-sticky-sky/30 border-2 border-accent-primary rounded-2xl rounded-tr-sm px-3 py-2 space-y-1">
                        <div className="flex flex-wrap items-center gap-1 text-xs">
                          <span className="px-2 py-0.5 rounded bg-board-surface border border-ink/30 font-black text-accent-primary">
                            T{log.turn} {log.actionLabel}
                            {log.targetPhrase ? ` → 「${log.targetPhrase}」` : ''}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-ink leading-relaxed">
                          「<GlossaryText text={normalizeDialogueBody(log.playerQuestion)} oncePerBlock />」
                        </p>
                      </div>
                      <div className="shrink-0 flex flex-col items-center gap-0.5">
                        <FdePlayerAvatar expression={fdeExpr} size="sm" />
                        <span className="text-xs font-black text-accent-primary">
                          あなた
                        </span>
                      </div>
                    </div>

                    {/* クライアント返答吹き出し */}
                    <div className="flex items-start gap-2.5">
                      {speaker && (
                        <div className="shrink-0 flex flex-col items-center gap-0.5">
                          <CharacterAvatar
                            character={speaker}
                            expression={log.expression}
                            size="sm"
                          />
                          <span className="text-xs font-black text-ink max-w-[64px] truncate">
                            {speaker.name}
                          </span>
                        </div>
                      )}

                      <div className="flex-1 min-w-0 bg-board-bg border-2 border-ink rounded-2xl rounded-tl-sm px-3 py-2 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                          <span className="font-black text-ink-muted">
                            {speaker?.title ?? ''}
                          </span>
                          <div className="flex flex-wrap items-center gap-1 font-black">
                            {log.trustDelta !== 0 && (
                              <span
                                className={`px-1.5 py-0.5 rounded-full border border-ink ${
                                  log.trustDelta > 0
                                    ? 'bg-sticky-mint text-ink'
                                    : 'bg-sticky-rose text-ink'
                                }`}
                              >
                                信頼 {log.trustDelta > 0 ? '+' : ''}
                                {log.trustDelta}
                              </span>
                            )}
                            {log.revealedPanelIds.length > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full border border-ink bg-sticky-yellow text-ink">
                                要件 +{log.revealedPanelIds.length}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-xs sm:text-sm font-bold text-ink leading-relaxed">
                          <GlossaryText text={log.dialogue} oncePerBlock />
                        </div>
                      </div>
                    </div>

                    {/* FDEコーチング帯 */}
                    {log.coachingFeedback && (() => {
                      const feedbackParts = splitCoachingFeedback(log.coachingFeedback);
                      return (
                        <div
                          className={`rounded-xl border-2 px-3 py-1.5 flex items-start gap-2 text-xs font-bold leading-snug ${
                            isNeg
                              ? 'bg-sticky-rose/40 border-accent-danger text-ink'
                              : 'bg-sticky-mint/45 border-accent-success text-ink'
                          }`}
                        >
                          {isNeg ? (
                            <AlertTriangle className="w-4 h-4 text-accent-danger shrink-0 mt-0.5" />
                          ) : (
                            <Lightbulb className="w-4 h-4 text-accent-success shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div>
                              <span className="font-black mr-1">
                                {isNeg
                                  ? 'なぜダメだったか：'
                                  : 'FDEナイスポイント：'}
                              </span>
                              <GlossaryText text={feedbackParts.point} oncePerBlock />
                            </div>
                            {feedbackParts.nextHint && (
                              <details className="pt-0.5">
                                <summary className="cursor-pointer select-none inline-flex items-center gap-1 rounded-md border border-ink/40 bg-sticky-yellow/60 hover:bg-sticky-yellow px-2 py-0.5 text-[11px] font-black text-ink">
                                  💡 次の一手ヒントを見る
                                </summary>
                                <div className="mt-1 rounded-lg border border-ink/30 bg-sticky-yellow/35 px-2 py-1 text-xs font-bold text-ink leading-relaxed">
                                  <GlossaryText text={feedbackParts.nextHint} oncePerBlock />
                                </div>
                              </details>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </motion.div>
                );
              })}
    </>
  );

  const boardNodes = (
              <div className="space-y-2 pb-1">
                {/* ジャンル枠ごとに表示（見た目の整理のみ・枠ごとの総数は出さない）。未発掘パネルは従来どおり霧カード（fogTitle）がヒントになる */}
                {groupPanelsByGenre(scenario.panels).map((genre) => {
                  return (
                    <div key={genre.id} data-panel-genre={genre.id}>
                      <div className="flex items-center gap-2 mb-1 text-[11px] font-black text-ink-muted">
                        <span className="shrink-0">{genre.label}</span>
                        <span className="h-px flex-1 bg-ink/15" />
                      </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {genre.panels.map((panel) => {
                  const state = panelStates[panel.id] ?? 'locked';
                  const isRecent = recentPanelIds.includes(panel.id);
                  const justLanded = justLandedPanelIds.includes(panel.id);
                  return (
                    <motion.div
                      key={panel.id}
                      data-panel-id={panel.id}
                      animate={justLanded ? { scale: [1, 1.06, 0.98, 1] } : { scale: 1 }}
                      transition={{ duration: 0.4 }}
                      className={`relative rounded-xl ${
                        justLanded ? 'ring-4 ring-sticky-yellow shadow-pop' : ''
                      }`}
                    >
                      {justLanded && (
                        <motion.span
                          aria-hidden
                          initial={{ opacity: 0.9, scale: 0.9 }}
                          animate={{ opacity: 0, scale: 1.12 }}
                          transition={{ duration: 0.6 }}
                          className="pointer-events-none absolute inset-0 z-10 rounded-xl border-4 border-ink/60"
                        />
                      )}
                      <RequirementPanelCard
                        panel={panel}
                        state={state}
                        compact
                        badgeText={isRecent ? 'NEW!' : undefined}
                      />
                    </motion.div>
                  );
                })}
                </div>
                    </div>
                  );
                })}
              </div>
  );

  // ===== スマホ（lg 未満）レイアウト：GameStageShell の各スロット =====
  const displayTrust =
    resolutionModal.open && resolutionModal.outcome
      ? resolutionModal.previousTrust
      : (heldTrust ?? hearing.trust);
  const lastLog = hearing.logs[hearing.logs.length - 1];
  const lastLogSpeaker = lastLog
    ? (charactersById[lastLog.speakerId] ?? scenario.characters[0])
    : undefined;
  const preSharedMaterials = scenario.brief.preSharedMaterials ?? [];
  // 全要件揃い／AP切れ／出せるカード無しのとき、ヘッダーに「次へ進む」を出す
  const showMobileNext = isAllPanelsUnlocked || isApEmpty || isNoPlayableCards;
  const nextLabel = scenario?.nemawashi ? '🤝 次へ進む' : '📝 次へ進む';

  const mobileHeader = (
    <header className="border-b-2 border-ink bg-board-surface px-2 py-1 flex items-center gap-1.5 min-w-0">
      <span className="px-1.5 py-0.5 rounded bg-board-manila border border-ink text-[10px] font-black shrink-0">
        {scenario.brief.caseCode}
      </span>
      <span className="text-[10px] font-mono font-black px-1 py-0.5 rounded bg-board-subtle border border-ink/25 shrink-0">
        T{hearing.turn}
      </span>
      <span className="px-1.5 py-0.5 rounded-full border border-ink bg-sticky-mint/60 text-[10px] font-black shrink-0">
        📋 {panelStats.unlocked}/{panelStats.total}
      </span>
      <span
        className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border border-ink text-[10px] font-mono font-black shrink-0 ${
          hearing.remainingAp <= 1 ? 'bg-sticky-rose text-ink' : 'bg-sticky-sky/60 text-ink'
        }`}
        aria-label={`残りAP ${hearing.remainingAp}/${hearing.maxAp}`}
      >
        <Zap className="w-3 h-3 shrink-0" />
        AP {hearing.remainingAp}/{hearing.maxAp}
      </span>
      <div className="flex-1" />
      {isTrustZero ? (
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            abortByTrustDepleted();
          }}
          className="btn-pop min-h-[32px] px-2.5 rounded-lg bg-sticky-rose font-black text-[11px] text-ink shrink-0"
        >
          結果を見る
        </button>
      ) : (
        showMobileNext && (
          <motion.button
            type="button"
            disabled={modalBusy}
            onClick={() => {
              sfx.playStamp();
              proceedToProposal();
            }}
            animate={isAllPanelsUnlocked ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ repeat: isAllPanelsUnlocked ? Infinity : 0, duration: 1.2 }}
            className="btn-pop min-h-[32px] px-2.5 rounded-lg bg-sticky-yellow disabled:opacity-50 font-black text-[11px] text-ink shrink-0"
          >
            {nextLabel}
          </motion.button>
        )
      )}
    </header>
  );

  const mobileMain = (
    <div className="px-1.5 py-1 space-y-1">
      <motion.div
        animate={{ x: isFaceHit ? [0, -7, 6, -4, 3, 0] : 0 }}
        transition={{ duration: 0.14 }}
      >
        <ClientEmotionStage
          compact
          characters={scenario.characters}
          activeSpeakerId={hearing.activeSpeakerId}
          activeExpression={hearing.activeExpression}
          trust={displayTrust}
          trustControlled={rewardPlan !== null && rewardPlan.orbs.length > 0}
          trustImpact={trustImpact}
          maxTrust={hearing.maxTrust}
          comboStreak={hearing.comboStreak}
          unlockedCount={panelStats.unlocked}
          totalPanelCount={panelStats.total}
        />
      </motion.div>

      {/* 直近の返答（最新1往復のみ。初期ターンは下の証言ツリーと重複するため出さない） */}
      {lastLog && (
        <div className="card-pop-sm bg-board-surface px-2 py-1.5 space-y-1">
          <motion.div
            key={lastLog.id}
            initial={lastLog.id === freshLogId ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-1"
          >
            <p className="text-[11px] font-black text-accent-primary truncate">
              T{lastLog.turn} {lastLog.actionLabel}
              {lastLog.targetPhrase ? ` → 「${lastLog.targetPhrase}」` : ''}
            </p>
            <div className="flex items-start gap-1.5">
              {lastLogSpeaker && (
                <CharacterAvatar
                  character={lastLogSpeaker}
                  expression={lastLog.expression}
                  size="sm"
                />
              )}
              <div className="flex-1 min-w-0 bg-board-bg border-2 border-ink rounded-xl rounded-tl-sm px-2 py-1 text-xs font-bold text-ink leading-relaxed">
                <GlossaryText text={lastLog.dialogue} oncePerBlock />
                <div className="mt-0.5 flex flex-wrap gap-1 text-[11px] font-black">
                  {lastLog.trustDelta !== 0 && (
                    <span
                      className={`px-1.5 rounded-full border border-ink ${
                        lastLog.trustDelta > 0 ? 'bg-sticky-mint' : 'bg-sticky-rose'
                      }`}
                    >
                      信頼 {lastLog.trustDelta > 0 ? '+' : ''}
                      {lastLog.trustDelta}
                    </span>
                  )}
                  {lastLog.revealedPanelIds.length > 0 && (
                    <span className="px-1.5 rounded-full border border-ink bg-sticky-yellow">
                      要件 +{lastLog.revealedPanelIds.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* 証言ツリー（光る語句をタップ→下の手札をタップで確認へ） */}
      <div className="card-pop-sm bg-board-surface p-1.5 space-y-1">
        <h2 className="text-[11px] font-black text-ink flex items-center gap-1 px-0.5">
          <MessageSquare className="w-3 h-3 text-accent-primary" />
          <span>証言（光る語句をタップ）</span>
        </h2>
        <div ref={topicsScrollRef} className="space-y-1">
          {statementNodes}
        </div>
      </div>
    </div>
  );

  const mobileReadyToConfirm = Boolean(selectedCard && selectedTarget) && !isApEmpty && !isTrustZero;
  const mobileBottom = (
    <section ref={handTrayRef} data-hand-tray="true" className="px-2 pt-1.5 space-y-1">
      {mobileReadyToConfirm && selectedCard && selectedTarget ? (
        <div
          data-testid="mobile-hearing-confirm"
          className="rounded-xl border-2 border-ink bg-board-surface p-2.5 space-y-2 shadow-pop-sm"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1 text-[11px] font-black">
                <span className="px-1.5 py-0.5 rounded bg-sticky-yellow border border-ink">
                  {selectedCard.name}（⚡{selectedCard.apCost}）
                </span>
                <span className="text-ink-muted">→</span>
                <span className="px-1.5 py-0.5 rounded bg-sticky-sky border border-ink">
                  「{selectedTarget.phrase}」
                </span>
              </div>
              <p className="text-xs font-bold text-ink leading-snug">
                {questionPreview && questionPreview.kind !== 'generic'
                  ? questionPreview.text
                  : selectedCard.actionPreview}
              </p>
              {highRiskGuide && (
                <p className="rounded-lg border border-ink bg-sticky-coral/35 px-2 py-1 text-[11px] font-black text-ink leading-snug">
                  ⚠️ {highRiskGuide.message}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="選択を解除"
              onClick={() => {
                sfx.playClick();
                setSelectedCardId(null);
              }}
              className="btn-pop shrink-0 min-h-[40px] min-w-[40px] rounded-lg bg-board-subtle text-xs font-black text-ink inline-flex items-center justify-center"
            >
              ✕
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setSelectedCardId(null);
              }}
              className="btn-pop min-h-[44px] px-3 rounded-xl bg-board-surface text-xs font-black text-ink shrink-0"
            >
              カード変更
            </button>
            <button
              type="button"
              data-testid="mobile-hearing-submit"
              disabled={isResolvingTurn || modalBusy}
              onClick={() =>
                startTargetedPlay(
                  selectedCard,
                  selectedTarget.statementId,
                  selectedTarget.targetId,
                  selectedTarget.phrase
                )
              }
              className="btn-pop flex-1 min-h-[44px] px-3 rounded-xl bg-sticky-yellow text-sm font-black text-ink disabled:opacity-50"
            >
              🗣️ この質問をする（AP -{selectedCard.apCost}）
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1.5 bg-board-surface border-2 border-ink rounded-lg px-2 py-0.5 min-h-[28px] text-[10px] font-bold text-ink">
            {previewCard || selectedTarget ? (
              <>
                <Search className="w-3.5 h-3.5 text-accent-primary shrink-0" />
                {previewCard && (
                  <span className="px-1.5 rounded bg-sticky-yellow border border-ink font-black shrink-0 max-w-[96px] truncate">
                    {previewCard.name}
                  </span>
                )}
                {selectedTarget && (
                  <span className="px-1.5 rounded bg-sticky-sky border border-ink font-black shrink-0 max-w-[96px] truncate">
                    「{selectedTarget.phrase}」
                  </span>
                )}
                <span className="flex-1 min-w-0 truncate">
                  {previewCard
                    ? '上の光る語句をタップして確認へ'
                    : '下の手札から質問カードを選ぼう'}
                </span>
                <button
                  type="button"
                  aria-label="選択を解除"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedCardId(null);
                    setSelectedTarget(null);
                  }}
                  className="shrink-0 min-w-[36px] min-h-[36px] rounded-md bg-board-subtle border border-ink/40 inline-flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-accent-primary shrink-0" />
                <span className="flex-1 min-w-0 truncate">
                  語句と手札を選んで確認 → 質問実行！
                </span>
                <span className="shrink-0 font-black">🃏 {deckCards.length}</span>
              </>
            )}
            {selectedCard?.canUseWithoutTarget && !isApEmpty && !isTrustZero && (
              <button
                type="button"
                disabled={isResolvingTurn || modalBusy}
                onClick={() => void executeCardPlay(selectedCard.id)}
                className="btn-pop shrink-0 min-h-[36px] px-2.5 rounded-md bg-sticky-mint font-black text-[11px] text-ink inline-flex items-center gap-1"
              >
                <Wand2 className="w-3 h-3" />
                全体に使う
              </button>
            )}
          </div>

          <div className="mobile-hand-strip pb-1.5 px-0.5 -mx-0.5">
            {deckCards.map((card) => {
              const check = cardHearingEngine.canPlayCard?.(hearing, card, scenario) ?? {
                playable: true,
              };
              const disabled =
                !check.playable || isApEmpty || isTrustZero || isResolvingTurn || modalBusy;
              const disabledReason = isTrustZero
                ? '商談終了'
                : isApEmpty
                  ? 'AP不足'
                  : check.reason;
              const inspired = recentlyInspiredCardIds.includes(card.id);
              return (
                <div
                  key={card.id}
                  className={`relative w-[142px] shrink-0 snap-start flex flex-col rounded-xl ${
                    inspired ? 'animate-bounce ring-4 ring-sticky-yellow shadow-pop' : ''
                  }`}
                >
                  {inspired && (
                    <motion.span
                      initial={{ scale: 2, rotate: -14, opacity: 0 }}
                      animate={{ scale: [2, 0.92, 1], rotate: [-14, 3, 0], opacity: 1 }}
                      transition={{ duration: 0.36, delay: 0.12, ease: 'easeOut' }}
                      className="pointer-events-none absolute -top-2 right-1 z-10 rounded-full border-2 border-ink bg-sticky-yellow px-1.5 text-[10px] font-black text-ink shadow-pop-sm"
                    >
                      💡 NEW
                    </motion.span>
                  )}
                  <SkillCardView
                    card={card}
                    variant="grid"
                    compact
                    dense
                    selected={selectedCardId === card.id}
                    disabled={disabled}
                    disabledReason={disabledReason}
                    onClick={() => handleCardClick(card.id)}
                  />
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );

  const mobileSheets = [
    {
      id: 'board',
      label: 'ボード',
      icon: <ClipboardList className="w-4 h-4 shrink-0" />,
      badge: `${panelStats.unlocked}/${panelStats.total}`,
      pulseKey: panelStats.unlocked,
      pulseTone: 'yellow' as const,
      content: (
        <div className="space-y-2">
          <WorkloadBoard
            scenario={scenario}
            hearing={hearing}
            spareActions={projectedSpareActions(hearing, scenario)}
          />
          <p className="text-xs font-bold text-ink-muted">
            確定 {panelStats.unlocked} / ヒント {panelStats.hinted}
            {panelStats.landminesUnlocked < panelStats.landminesTotal && ' ／ ⚠ 地雷潜伏'}
          </p>
          <div data-whiteboard-target="true">{boardNodes}</div>
        </div>
      ),
    },
    {
      id: 'log',
      label: '会話ログ',
      icon: <MessagesSquare className="w-4 h-4 shrink-0" />,
      badge: hearing.logs.length,
      pulseKey: hearing.logs.length,
      pulseTone: 'sky' as const,
      content: <div className="space-y-2">{chatNodes}</div>,
    },
    ...(preSharedMaterials.length > 0
      ? [
          {
            id: 'materials',
            label: '事前資料',
            icon: <FileText className="w-4 h-4 shrink-0" />,
            badge: preSharedMaterials.length,
            content: <PreSharedMaterialsList materials={preSharedMaterials} />,
          },
        ]
      : []),
  ];

  return (
    <>
      {/* インタラクティブ3ビート応答モーダル（ユーザーが確認ボタンを押すまで閉じない！） */}
      <CardThrowOverlay
        card={throwingCard}
        onImpact={handleCardImpact}
      />
      {/* 投擲演出・応答モーダルの表示中は絶対に出さず、閉じた直後(220ms後)にだけ表示する */}
      <InterruptModal
        event={
          modalBusy || throwingCard || !interruptGateOpen
            ? null
            : (hearing.pendingInterrupt ?? null)
        }
        speaker={charactersById[hearing.pendingInterrupt?.speakerId ?? '']}
        onChoose={handleInterruptChoose}
        onResultOpenChange={setInterruptResultOpen}
      />
      {/* ADR-0011: 相手の作業の申し出／時間差の連絡（応答モーダル・割り込みが閉じた後にだけ出す） */}
      <WorkOfferModal
        scenario={scenario}
        offer={
          modalBusy || throwingCard || hearing.pendingInterrupt || interruptResultOpen || pendingChoice
            ? null
            : getPendingWorkOffer(hearing, scenario)
        }
        notice={
          modalBusy || throwingCard || hearing.pendingInterrupt || interruptResultOpen || pendingChoice
            ? null
            : (getUnseenWorkNotices(hearing, scenario)[0] ?? null)
        }
        hearing={liveHearing ?? hearing}
        charactersById={charactersById}
        onChoose={handleWorkOfferChoose}
        onAcknowledgeNotice={acknowledgeWorkNotices}
        onResultOpenChange={setWorkOfferResultOpen}
      />
      <QuestionChoiceModal
        pending={pendingChoice}
        turn={hearing.turn}
        onChoose={handleQuestionChoose}
        onCancel={handleQuestionCancel}
      />
      <TurnResolutionModal
        open={resolutionModal.open}
        card={resolutionModal.card}
        targetPhrase={resolutionModal.targetPhrase}
        outcome={resolutionModal.outcome}
        scenario={scenario}
        textSpeed={settings.textSpeed}
        panelStates={hearing?.panelStates}
        previousTrust={resolutionModal.previousTrust}
        nextTrust={resolutionModal.nextTrust}
        onConfirm={handleConfirmResolution}
      />

      {rewardPlan && (
        <RewardFlyOverlay
          key={rewardPlan.key}
          plan={rewardPlan}
          onTrustImpact={handleTrustImpact}
          onPanelImpact={handlePanelImpact}
          onInspiredLand={handleInspiredLand}
          onDone={handleRewardDone}
        />
      )}

      <GameStageShell
        openSheetId={openSheetId}
        onOpenSheetChange={setOpenSheetId}
        mobileHeader={mobileHeader}
        mobileMain={mobileMain}
        mobileBottom={mobileBottom}
        sheets={mobileSheets}
        desktopLayout={
    <div className="max-w-[1680px] w-full mx-auto px-3 sm:px-4 py-1 lg:h-[calc(100dvh-48px)] lg:overflow-y-auto flex flex-col gap-1">
      <PreSharedMaterialsModal
        brief={scenario.brief}
        defaultOpen={openMaterialsOnStart}
      />

      {/* 上段：1本スリムHUDバー */}
      <header className="shrink-0 card-pop-sm bg-board-surface px-3 py-1 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-md bg-board-manila border-2 border-ink text-xs font-black shrink-0">
            {scenario.brief.caseCode}
          </span>
          <h1 className="text-sm sm:text-base font-black text-ink truncate max-w-[200px] xl:max-w-[340px]">
            {scenario.title}
          </h1>
          <span className="text-xs font-mono font-black px-2 py-0.5 rounded bg-board-subtle border border-ink/25 shrink-0">
            T{hearing.turn}
          </span>
        </div>

        {/* スリム1行リソースゲージ */}
        <div data-tutorial="hearing-ap" className="w-full lg:w-auto lg:flex-1 lg:max-w-[540px] order-3 lg:order-2">
          <ResourceBars
            compact
            hideTrust
            remainingAp={hearing.remainingAp}
            maxAp={hearing.maxAp}
            trust={hearing.trust}
            maxTrust={hearing.maxTrust}
            comboStreak={hearing.comboStreak}
          />
        </div>

        {/* 右側アクション群 */}
        <div className="flex items-center gap-2 shrink-0 order-2 lg:order-3">
          <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sticky-mint/60 border border-ink text-xs font-black">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>
              発掘 {panelStats.unlocked}/{panelStats.total}
            </span>
          </span>

          <button
            type="button"
            data-tutorial="hearing-to-nemawashi"
            disabled={isTrustZero || modalBusy}
            onClick={() => {
              sfx.playStamp();
              proceedToProposal();
            }}
            className="btn-pop px-3.5 py-1 rounded-lg bg-sticky-yellow disabled:opacity-50 font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1"
          >
            <span>{scenario?.nemawashi ? '🤝 仲間集めへ（根回し）' : '提案書作成へ'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {!modalBusy && showAllClearBanner && (
          <motion.div
            key="all-requirements-clear"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 overflow-hidden"
          >
            <div
              data-tutorial="hearing-all-clear"
              className="bg-sticky-mint border-2 border-ink shadow-pop-sm rounded-lg px-4 py-2 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-ink">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>✨ 全要件が揃いました！残りAPを残したまま次へ進めます</span>
                <span className="hidden sm:inline text-xs font-bold text-ink/85">
                  （残りAPで続けるのも自由です）
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playStamp();
                  proceedToProposal();
                }}
                className="btn-pop px-4 py-1.5 rounded-lg bg-sticky-yellow font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1.5"
              >
                <span>{scenario?.nemawashi ? '🤝 仲間集めへ進む →' : '📝 提案書へ進む →'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AP0 / 全使用不可 / 信頼0 インライン案内帯（モーダル終了後に表示） */}
      <AnimatePresence>
        {!modalBusy && (isApEmpty || isNoPlayableCards) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 overflow-hidden"
          >
            <div className="card-pop-sm bg-sticky-yellow px-4 py-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-ink">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {isApEmpty
                    ? '会議時間終了（残りAP 0）！'
                    : '現在使用できるカードがありません！'}
                </span>
                <span className="hidden sm:inline text-xs sm:text-sm font-bold text-ink/85">
                  {scenario?.nemawashi
                    ? `盤面を見返したら、発掘した ${panelStats.unlocked} 枚の要件パネルを武器に仲間集め（根回し）へ進みましょう。`
                    : `発掘した ${panelStats.unlocked} 枚の要件パネルを鍵にして提案書を作りましょう。`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playStamp();
                  proceedToProposal();
                }}
                className="btn-pop px-4 py-1.5 rounded-lg bg-board-surface font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1.5"
              >
                <span>{scenario?.nemawashi ? '🤝 仲間集めへ（根回し）' : '提案書ビルダーへ進む'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {!modalBusy && isTrustZero && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="shrink-0 overflow-hidden"
          >
            <div className="card-pop-sm bg-sticky-rose px-4 py-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-ink">
                <Flame className="w-4 h-4 text-accent-danger shrink-0" />
                <span>クライアントの信頼が尽き、商談が打ち切られました…</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  abortByTrustDepleted();
                }}
                className="btn-pop px-4 py-1.5 rounded-lg bg-board-surface font-black text-xs sm:text-sm text-ink"
              >
                結果レポートを見る
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 中段：PC 3カラム固定領域（左：証言 / 真ん中：会話タイムライン / 右：ホワイトボード） */}
      <div className="lg:flex-1 lg:min-h-[300px] grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] gap-2">
        {/* 左カラム（4列）：クライアント証言トピック一覧 */}
        <section
          className={`lg:col-span-4 flex flex-col lg:min-h-0 flex`}
        >
          <div className="flex-1 lg:min-h-0 card-pop-sm bg-board-surface p-3 flex flex-col gap-2">
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 pb-1.5 border-b-2 border-ink/15">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="text-sm font-black text-ink flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-accent-primary" />
                  <span>クライアント証言（マーカーをクリック）</span>
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sticky-yellow border border-ink" />
                  未発掘
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sticky-sky border border-ink" />
                  深掘り
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sticky-mint border border-ink" />
                  済
                </span>
              </div>
            </div>

            <div
              ref={topicsScrollRef}
              className="flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-2 pb-1"
            >
              {statementNodes}
            </div>
          </div>
        </section>

        {/* 真ん中カラム（4列）：上部=商談相手顔アップ＆感情パラメーター / 下部=リアルタイム会話ログ */}
        <section
          className={`lg:col-span-4 flex flex-col lg:min-h-0 gap-1.5 flex`}
        >
          {/* 商談相手の顔アップ＆リアルタイム感情パラメーター */}
          <motion.div
            className="shrink-0"
            animate={{ x: isFaceHit ? [0, -7, 6, -4, 3, 0] : 0 }}
            transition={{ duration: 0.14 }}
          >
            <ClientEmotionStage
              compact
              characters={scenario.characters}
              activeSpeakerId={hearing.activeSpeakerId}
              activeExpression={hearing.activeExpression}
              trust={
                resolutionModal.open && resolutionModal.outcome
                  ? resolutionModal.previousTrust
                  : (heldTrust ?? hearing.trust)
              }
              trustControlled={rewardPlan !== null && rewardPlan.orbs.length > 0}
              trustImpact={trustImpact}
              maxTrust={hearing.maxTrust}
              comboStreak={hearing.comboStreak}
              unlockedCount={panelStats.unlocked}
              totalPanelCount={panelStats.total}
            />
          </motion.div>

          <div className="flex-1 lg:min-h-0 card-pop-sm bg-board-surface px-2.5 py-1.5 flex flex-col gap-1">
            <div className="shrink-0 flex items-center justify-between gap-2 pb-1 border-b-2 border-ink/15">
              <h2 className="text-xs font-black text-ink flex items-center gap-1.5">
                <MessagesSquare className="w-4 h-4 text-accent-primary" />
                <span>商談タイムライン（会話ログ）</span>
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-board-subtle border border-ink/25 font-mono text-xs font-black text-ink">
                {hearing.logs.length} 往復
              </span>
            </div>

            <div
              ref={chatScrollRef}
              className="flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-2 pb-1"
            >
              {chatNodes}
            </div>
          </div>
        </section>

        {/* 右カラム（4列）：ホワイトボード要件パネル一覧（非圧縮内部スクロール維持） */}
        <section
          className={`lg:col-span-4 flex flex-col lg:min-h-0 flex`}
        >
          <WorkloadBoard
            scenario={scenario}
            hearing={hearing}
            spareActions={projectedSpareActions(hearing, scenario)}
          />
          <div
            className={`flex-1 lg:min-h-0 card-pop-sm bg-board-surface flex flex-col ${
              scenario.workload ? 'mt-1.5 px-2.5 py-2 gap-1.5' : 'p-3 gap-2'
            }`}
          >
            <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5 border-b-2 border-ink/15">
              <div className="min-w-0">
                <h2 className="text-sm font-black text-ink flex items-center gap-1.5 whitespace-nowrap">
                  <ClipboardList className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>ホワイトボード：発掘要件</span>
                </h2>
                <p className="text-xs font-bold text-ink-muted truncate">
                  確定 {panelStats.unlocked} / ヒント {panelStats.hinted}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {isLocalDebugEnabled() && (
                  <button
                    type="button"
                    onClick={debugFillWhiteboard}
                    disabled={modalBusy || panelStats.unlocked === panelStats.total}
                    className="btn-pop px-2 py-0.5 rounded-md bg-board-surface text-xs font-black text-ink disabled:opacity-40"
                  >
                    🐞 全部埋める
                  </button>
                )}
                {panelStats.landminesUnlocked < panelStats.landminesTotal && (
                  <span className="px-2 py-0.5 rounded-md bg-sticky-rose/60 border border-ink text-xs font-black text-ink inline-flex items-center gap-1 shrink-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-accent-danger" />
                    地雷潜伏
                  </span>
                )}
              </div>
            </div>

            <div
              data-whiteboard-target="true"
              className="flex-1 lg:min-h-0 lg:overflow-y-auto pr-1"
            >
              {boardNodes}
            </div>
          </div>
        </section>
      </div>

      {/* 下段：行動プレビュー帯 ＋ 横スクロール完全廃止の全手札一覧グリッド */}
      <section
        ref={handTrayRef}
        data-hand-tray="true"
        className="relative shrink-0 card-pop-sm bg-board-manila px-2 py-1 space-y-1"
      >
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 bg-board-surface border-2 border-ink rounded-xl px-3 py-1 min-h-[36px]">
          <div className="flex items-start gap-2 min-w-0 flex-1 text-xs sm:text-sm font-bold text-ink">
            {previewCard ? (
              <>
                <Search className="w-4 h-4 text-accent-primary shrink-0" />
                <div className="flex flex-wrap items-start gap-x-2 gap-y-1 min-w-0 flex-1">
                  <span className="px-2 py-0.5 rounded bg-sticky-yellow border border-ink font-black shrink-0 text-xs">
                    {previewCard.name}
                  </span>
                  <div className="min-w-0 flex-1 basis-60 whitespace-normal break-words leading-relaxed">
                    {highRiskGuide && (
                      <span className="block mb-0.5 font-black text-accent-danger">
                        {highRiskGuide.message}
                      </span>
                    )}
                    {questionPreview && questionPreview.kind !== 'generic' ? (
                      <span className="font-extrabold text-ink">
                        {questionPreview.kind === 'exact'
                          ? `💬 この質問を投げかけます：${wrapDialogueQuote(questionPreview.text)}`
                          : `🎯 ${questionPreview.text}`}
                      </span>
                    ) : (
                      <>
                        <span className="font-extrabold text-ink">
                          確認すること：{previewCard.actionPreview}
                        </span>
                        <span className="ml-1 text-xs text-ink-muted font-medium">
                          （例：{wrapDialogueQuote(previewCard.exampleUtterance)}）
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : selectedTarget ? (
              <>
                <Sparkles className="w-4 h-4 text-accent-primary shrink-0" />
                <div className="whitespace-normal break-words leading-relaxed">
                  曖昧語{' '}
                  <span className="px-2 py-0.5 rounded bg-sticky-yellow border border-ink font-black mx-0.5">
                    「{selectedTarget.phrase}」
                  </span>{' '}
                  を選択中！下のカード一覧からぶつける質問を選ぼう
                </div>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-accent-primary shrink-0" />
                <span className="whitespace-normal break-words leading-relaxed">
                  <strong>手札 → 曖昧語</strong> でも <strong>曖昧語 → 手札</strong> でも即実行！カードにカーソルを合わせると「何を確認するか」が出ます
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto lg:shrink-0">
            {/* 手札常時オープン＋💡ひらめき待機カウンター */}
            <div className="flex items-center gap-1 text-xs font-black">
              <span className="px-2 py-0.5 rounded-full border border-ink bg-board-surface">
                🃏 手札 {hearing.handCardIds.filter((id) => !heldInspiredIds.includes(id)).length}枚
              </span>
              {hearing.reserveCardIds.length > 0 && (
                <div
                  ref={reserveRef}
                  className="relative"
                  onMouseEnter={() => setReserveHover(true)}
                  onMouseLeave={() => setReserveHover(false)}
                >
                  <button
                    type="button"
                    aria-expanded={reserveHover || reservePinned}
                    onClick={() => {
                      sfx.playClick();
                      setReservePinned((v) => !v);
                    }}
                    className="px-2 py-0.5 rounded-full border border-ink bg-sticky-yellow font-black"
                  >
                    💡 ひらめき待機 {hearing.reserveCardIds.length}枚
                  </button>
                  {(reserveHover || reservePinned) && (
                    <div
                      role="tooltip"
                      className="absolute right-0 bottom-full z-30 mb-1 w-72 max-w-[85vw] rounded-xl border-2 border-ink bg-board-surface p-2 shadow-pop-sm"
                    >
                      <div className="mb-1 text-xs font-black text-ink">
                        💡 条件を満たすと手札にひらめく
                      </div>
                      <ul className="space-y-1">
                        {hearing.reserveCardIds.map((id) => {
                          const c = scenarioCardsById[id];
                          if (!c) return null;
                          return (
                            <li key={id} className="text-xs leading-snug text-ink">
                              <span className="font-black">{c.name}</span>
                              {c.inspireWhen?.hintLabel && (
                                <div className="font-bold text-ink-muted">
                                  {c.inspireWhen.hintLabel}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {selectedCard?.canUseWithoutTarget && !isApEmpty && !isTrustZero && (
              <button
                type="button"
                disabled={isResolvingTurn || modalBusy}
                onClick={() => void executeCardPlay(selectedCard.id)}
                className="btn-pop px-3 py-1 rounded-lg bg-sticky-mint font-black text-xs text-ink inline-flex items-center gap-1"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>盤面全体に使う</span>
              </button>
            )}
            {/* 整理・合意形成は「盤面全体＝節目の中間整理」と「輪郭の出た語句へ当てる＝確定」の2通り */}
            {selectedCard?.canUseWithoutTarget &&
              selectedCard.category === 'rapport_struct' &&
              !isApEmpty &&
              !isTrustZero && (
                <span className="text-xs font-bold text-ink-muted">
                  または輪郭(⚡)の語句マーカーに当てて確定
                </span>
              )}

            {!selectedCard &&
              !isApEmpty &&
              !isTrustZero &&
              globalCards.map((card) => {
                const check = cardHearingEngine.canPlayCard?.(hearing, card, scenario) ?? {
                  playable: true,
                };
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={!check.playable || isResolvingTurn || modalBusy}
                    onClick={() => void executeCardPlay(card.id)}
                    title={check.reason ?? `${card.name}を盤面全体に使う（${card.actionPreview}）`}
                    className="btn-pop px-2.5 py-0.5 rounded-full bg-sticky-mint disabled:opacity-45 disabled:cursor-not-allowed text-xs font-black text-ink inline-flex items-center gap-1"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>全体:{card.shortName}</span>
                    <span className="font-mono text-xs px-1.5 rounded-full bg-board-surface border border-ink">
                      {card.apCost}
                    </span>
                  </button>
                );
              })}

            {(selectedCardId || selectedTarget) && (
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setSelectedCardId(null);
                  setSelectedTarget(null);
                }}
                className="px-2.5 py-0.5 rounded-md bg-board-subtle border border-ink/40 text-xs font-extrabold text-ink inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>解除</span>
              </button>
            )}
          </div>
        </div>

        {/* 横スクロール完全廃止：6枚〜10枚すべて一覧で目に入るグリッド表示 */}
        <div className={`grid items-stretch auto-rows-fr gap-1.5 ${cardGridColsClass}`}>
          <AnimatePresence mode="popLayout" initial={false}>
          {deckCards.map((card) => {
            const check = cardHearingEngine.canPlayCard?.(hearing, card, scenario) ?? {
              playable: true,
            };
            const disabled =
              !check.playable ||
              isApEmpty ||
              isTrustZero ||
              isResolvingTurn ||
              modalBusy;
            const disabledReason = isTrustZero
              ? '商談終了'
              : isApEmpty
                ? 'AP不足'
                : check.reason;

            return (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, rotateY: 90, y: 14 }}
                animate={{ opacity: 1, rotateY: 0, y: 0 }}
                exit={{ opacity: 0, rotateY: -90, y: -10 }}
                transition={{ duration: 0.28 }}
                className="min-w-0 h-full w-full flex flex-col"
                onMouseEnter={() => setHoveredCardId(card.id)}
                onMouseLeave={() =>
                  setHoveredCardId((prev) => (prev === card.id ? null : prev))
                }
              >
                <div
                  className={`relative flex flex-col flex-1 h-full w-full rounded-xl ${
                    recentlyInspiredCardIds.includes(card.id)
                      ? 'animate-bounce ring-4 ring-sticky-yellow shadow-pop'
                      : ''
                  }`}
                >
                  {recentlyInspiredCardIds.includes(card.id) && (
                    <motion.span
                      initial={{ scale: 2, rotate: -14, opacity: 0 }}
                      animate={{ scale: [2, 0.92, 1], rotate: [-14, 3, 0], opacity: 1 }}
                      transition={{ duration: 0.36, delay: 0.12, ease: 'easeOut' }}
                      className="pointer-events-none absolute -top-2 right-1 z-10 rounded-full border-2 border-ink bg-sticky-yellow px-1.5 text-[10px] font-black text-ink shadow-pop-sm"
                    >
                      💡 NEW
                    </motion.span>
                  )}
                  <SkillCardView
                    card={card}
                    variant="grid"
                    compact
                    dense={deckCards.length >= 9}
                    selected={selectedCardId === card.id}
                    disabled={disabled}
                    disabledReason={disabledReason}
                    onClick={() => handleCardClick(card.id)}
                  />
                </div>
              </motion.div>
            );
          })}
          </AnimatePresence>
        </div>
      </section>
    </div>
        }
      />
    </>
  );
}
