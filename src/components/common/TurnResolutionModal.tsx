import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  HeartHandshake,
  Lightbulb,
  MessageSquarePlus,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { sfx } from '@/audio/sfx';
import { splitCoachingFeedback, wrapDialogueQuote } from '@/engine';
import type {
  CaseScenario,
  FeedbackTag,
  HearingTurnOutcome,
  PanelRevealState,
  PlayerSettings,
  SkillCard,
} from '@/types';
import {
  CharacterAvatar,
  FdePlayerAvatar,
  type FdePlayerExpression,
} from './CharacterAvatar';
import { GlossaryText } from './GlossaryText';
import { RequirementPanelCard } from './RequirementPanelCard';
import { TypewriterText } from './TypewriterText';
import { resolveTurnDialogInput, type TurnDialogInput } from './turnResolutionInput';

const CHOICE_GRADE_BADGE = {
  best: { label: '✨ 刺さる切り出し！', color: 'bg-sticky-mint' },
  ok: { label: '💬 まずまずの切り出し', color: 'bg-sticky-yellow' },
  bad: { label: '⚡ 切り出しが噛み合わなかった', color: 'bg-sticky-rose' },
} as const;

/** 文字送り完了後、次のステップへ自動進行するまでの「読む間」 */
const BEAT1_PAUSE_MS = 380;
const BEAT2_PAUSE_MS = 420;

export interface TurnResolutionModalProps {
  open: boolean;
  card: SkillCard | null;
  targetPhrase?: string;
  outcome: HearingTurnOutcome | null;
  scenario: CaseScenario;
  previousTrust: number;
  nextTrust: number;
  /** 文字送り速度（既定 'normal'） */
  textSpeed?: PlayerSettings['textSpeed'];
  /** 現在のパネル状態（書き込みが無いターンで「確定済み」を伝えるため） */
  panelStates?: Record<string, string>;
  onConfirm: () => void;
}

interface OutcomeTheme {
  headerBg: string;
  badgeText: string;
  badgeClass: string;
  isNegative: boolean;
  isCelebration: boolean;
  playerExpression: FdePlayerExpression;
}

function getOutcomeTheme(outcome: HearingTurnOutcome): OutcomeTheme {
  const hasUnlock = outcome.panelUpdates.some((u) => u.nextState === 'unlocked');

  if (outcome.comboTriggered) {
    return {
      headerBg: 'bg-sticky-yellow',
      badgeText: outcome.cutInText || 'チェインコンボ発動！',
      badgeClass: 'bg-accent-primary text-white',
      isNegative: false,
      isCelebration: true,
      playerExpression: 'excited',
    };
  }

  // 単発で地雷パネルを発見・解放した大成功（trustDelta >= 0 または unlocked あり）
  if (
    outcome.feedbackTag === 'landmine_hit' &&
    (hasUnlock || outcome.trustDelta >= 0)
  ) {
    return {
      headerBg: 'bg-sticky-yellow',
      badgeText: outcome.cutInText || '地雷を発見！',
      badgeClass: 'bg-sticky-coral-deep text-white',
      isNegative: false,
      isCelebration: true,
      playerExpression: 'excited',
    };
  }

  const byTag: Record<FeedbackTag, OutcomeTheme> = {
    critical: {
      headerBg: 'bg-sticky-mint',
      badgeText: outcome.cutInText || '核心を突いた！',
      badgeClass: 'bg-accent-success text-white',
      isNegative: false,
      isCelebration: true,
      playerExpression: 'excited',
    },
    partial: {
      headerBg: 'bg-sticky-sky',
      badgeText: outcome.cutInText || '手がかりを掴んだ！',
      badgeClass: 'bg-sticky-sky-deep text-white',
      isNegative: false,
      isCelebration: hasUnlock,
      playerExpression: 'confident',
    },
    rapport: {
      headerBg: 'bg-sticky-mint',
      badgeText: outcome.cutInText || '認識が噛み合った！',
      badgeClass: 'bg-sticky-mint-deep text-white',
      isNegative: false,
      isCelebration: hasUnlock,
      playerExpression: 'confident',
    },
    miss: {
      headerBg: 'bg-sticky-coral',
      badgeText: outcome.cutInText || '少しズレたかも…',
      badgeClass: 'bg-sticky-coral-deep text-white',
      isNegative: true,
      isCelebration: false,
      playerExpression: 'sweating',
    },
    landmine_hit: {
      headerBg: 'bg-sticky-rose',
      badgeText: outcome.cutInText || '警戒された！',
      badgeClass: 'bg-accent-danger text-white',
      isNegative: true,
      isCelebration: false,
      playerExpression: 'sweating',
    },
  };

  return byTag[outcome.feedbackTag];
}

interface ImpactShake {
  animate: { x: number[]; y?: number[] };
  duration: number;
  /** インパクトフラッシュ枠の色クラス（なしは枠なし） */
  flash: string | null;
}

/** ヒット種別ごとのダイアログ振動（クリティカル＝高周波／通常＝コツン／ミス＝重いガタガタ） */
function getImpact(outcome: HearingTurnOutcome, theme: OutcomeTheme): ImpactShake {
  if (theme.isNegative) {
    return {
      animate: { x: [0, -10, 10, -8, 8, -4, 4, 0] },
      duration: 0.44,
      flash: 'border-accent-danger',
    };
  }
  const big =
    Boolean(outcome.comboTriggered) ||
    Boolean(outcome.hotWindowBonus) ||
    outcome.feedbackTag === 'critical' ||
    outcome.feedbackTag === 'landmine_hit';
  if (big) {
    return {
      animate: { x: [0, -7, 7, -5, 5, -2, 2, 0], y: [0, -4, 3, -2, 2, 0] },
      duration: 0.36,
      flash: 'border-sticky-yellow',
    };
  }
  return { animate: { x: [0, -3, 3, -1, 0] }, duration: 0.22, flash: null };
}

function formatStateStep(
  prev: PanelRevealState,
  next: PanelRevealState
): { label: string; badgeBg: string } {
  if (next === 'unlocked') {
    return {
      label: prev === 'hinted' ? '輪郭 → 確定解放！' : '一撃で確定解放！',
      badgeBg: 'bg-sticky-yellow text-ink',
    };
  }
  return {
    label: '霧が晴れて輪郭判明！',
    badgeBg: 'bg-sticky-sky text-ink',
  };
}

export const TurnResolutionModal: React.FC<TurnResolutionModalProps> = ({
  open,
  card,
  targetPhrase,
  outcome,
  scenario,
  previousTrust,
  nextTrust,
  textSpeed = 'normal',
  panelStates,
  onConfirm,
}) => {
  const [beat, setBeat] = useState<1 | 2 | 3>(1);
  /** Step 3 到達時に信頼度カウントアップさせる表示値 */
  const [displayTrust, setDisplayTrust] = useState(previousTrust);
  /** Step 2 のコンボSEと同時に一瞬だけ見せる軽量コンボフラッシュ帯 */
  const [comboFlash, setComboFlash] = useState<string | null>(null);
  /** 「次の一手ヒント」を開いているか（ターンごとに自動で閉じる） */
  const [showNextHint, setShowNextHint] = useState(false);
  useEffect(() => {
    setShowNextHint(false);
    setComboFlash(null);
    setDisplayTrust(previousTrust);
  }, [open, outcome, previousTrust]);
  useEffect(() => {
    if (!open || beat !== 3 || previousTrust === nextTrust) {
      setDisplayTrust(beat === 3 ? nextTrust : previousTrust);
      return;
    }
    const start = performance.now();
    const duration = 360;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setDisplayTrust(Math.round(previousTrust + (nextTrust - previousTrust) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, beat, previousTrust, nextTrust]);
  useEffect(() => {
    if (!open || beat !== 2 || !outcome) return;
    const label = outcome.comboTriggered
      ? `🔥 チェイン発動：${outcome.comboTriggered.label}`
      : outcome.hotWindowBonus
        ? `⚡ 絶好のタイミング！（信頼+${outcome.hotWindowBonus.bonusTrust}）`
        : null;
    if (!label) return;
    setComboFlash(label);
    const id = window.setTimeout(() => setComboFlash(null), 780);
    return () => window.clearTimeout(id);
  }, [open, beat, outcome]);
  const feedbackParts = useMemo(
    () => splitCoachingFeedback(outcome?.coachingFeedback ?? ''),
    [outcome?.coachingFeedback]
  );
  // 会話ログ（質問＋応答）は内容に合わせて伸び、長いときはスクロール。応答が出たら見える位置へ寄せる
  const dialogueScrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (beat !== 2) return;
    const el = dialogueScrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [beat]);
  /** 現在のステップの文字送りが完了したか */
  const [typed, setTyped] = useState(false);
  const beatRef = useRef<1 | 2 | 3>(1);
  beatRef.current = beat;
  const beat2PlayedRef = useRef(false);
  /** 最終ステップに到達した時刻（確定の誤操作ガード用） */
  const finalBeatAtRef = useRef(0);
  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const speaker = useMemo(() => {
    if (!outcome) return scenario.characters[0] ?? null;
    return (
      scenario.characters.find((c) => c.id === outcome.clientReply.speakerId) ??
      scenario.characters[0] ??
      null
    );
  }, [outcome, scenario.characters]);

  const updatedPanels = useMemo(() => {
    if (!outcome) return [];
    return outcome.panelUpdates
      .map((u) => {
        const panel = scenario.panels.find((p) => p.id === u.panelId);
        return panel ? { panel, update: u } : null;
      })
      .filter(
        (
          item
        ): item is {
          panel: CaseScenario['panels'][number];
          update: HearingTurnOutcome['panelUpdates'][number];
        } => item !== null
      );
  }, [outcome, scenario.panels]);

  // 書き込みが無いターンでも、狙った論点がすでに確定済みなら「確定済み」と伝える（同じ論点を別の言葉から固めた場合）
  const targetPanel = useMemo(() => {
    if (!targetPhrase) return null;
    for (const st of scenario.statements) {
      const t = st.targets.find((x) => x.phrase === targetPhrase);
      if (t) return scenario.panels.find((p) => p.id === t.panelId) ?? null;
    }
    return null;
  }, [targetPhrase, scenario.statements, scenario.panels]);

  // 💡このターンでひらめいたカード（名前＋ひらめき理由）
  const inspiredCards = useMemo(() => {
    const ids = outcome?.inspiredCardIds ?? [];
    return ids
      .map((id) => scenario.caseCards.find((c) => c.id === id))
      .filter((c): c is SkillCard => Boolean(c));
  }, [outcome, scenario.caseCards]);

  const playBeat2Sfx = (currentOutcome: HearingTurnOutcome) => {
    if (beat2PlayedRef.current) return;
    beat2PlayedRef.current = true;

    const hasUnlock = currentOutcome.panelUpdates.some(
      (u) => u.nextState === 'unlocked'
    );
    const hasHint = currentOutcome.panelUpdates.some(
      (u) => u.nextState === 'hinted'
    );

    if (currentOutcome.comboTriggered) {
      sfx.playCombo(2);
      if (hasUnlock) {
        sfx.playPanelFanfare();
      }
    } else if (hasUnlock) {
      sfx.playPanelFanfare();
    } else if (
      currentOutcome.feedbackTag === 'miss' ||
      (currentOutcome.feedbackTag === 'landmine_hit' &&
        currentOutcome.trustDelta < 0)
    ) {
      sfx.playBadHit();
    } else if (hasHint) {
      sfx.playPanelHint();
    } else {
      sfx.playPanelUnlock();
    }
  };

  const enterBeat = (next: 2 | 3) => {
    beatRef.current = next;
    if (next === 3) finalBeatAtRef.current = Date.now();
    setBeat(next);
    setTyped(false);
  };

  /** 自動進行：1ステップ進める（Step 1 → 2 → 3）。Step 3 以降は何もしない */
  const advance = () => {
    if (beatRef.current >= 3) return;
    enterBeat((beatRef.current + 1) as 2 | 3);
  };

  /**
   * 手動入力の処理：途中ならクリック / Space / Enter で最終ステップまで一気にスキップ、
   * 最終ステップでは確認ボタン / Enter のみ閉じる（到達直後の連打は無視）
   */
  const handleInput = (input: TurnDialogInput) => {
    const action = resolveTurnDialogInput(
      beatRef.current,
      input,
      Date.now() - finalBeatAtRef.current
    );
    if (action === 'skip') {
      enterBeat(3);
    } else if (action === 'close') {
      sfx.playClick();
      onConfirmRef.current();
    }
  };

  // モーダルが開くたびに Step 1 からスタート（自動では絶対に閉じない）
  useEffect(() => {
    beatRef.current = 1;
    setBeat(1);
    setTyped(false);
    beat2PlayedRef.current = false;
    if (!open || !outcome) return;
    sfx.playModalPop();
    sfx.playPlayerSpeak();
  }, [open, outcome]);

  // Step 2 突入時（スキップで Step 3 へ飛んだ場合も）にクライアント反応のSEを鳴らす
  useEffect(() => {
    if (open && outcome && beat >= 2) {
      playBeat2Sfx(outcome);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, outcome, beat]);

  // 文字送り完了後、落ち着いた間を置いて次のステップへ自動進行
  useEffect(() => {
    if (!open || !outcome || !typed || beat >= 3) return;
    const timer = window.setTimeout(
      advance,
      beat === 1 ? BEAT1_PAUSE_MS : BEAT2_PAUSE_MS
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, outcome, typed, beat]);

  const handleTypingDone = (step: 1 | 2) => {
    if (beatRef.current === step) setTyped(true);
  };

  // キーボード操作（Space: 最終ステップまでスキップ、Enter: スキップ／最終ステップでは確定して閉じる）
  useEffect(() => {
    if (!open || !outcome) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        handleInput('space');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleInput('enter');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, outcome]);

  /** ダイアログ内クリック：最終ステップまでスキップ（最終ステップでは閉じない） */
  const handleFastForward = () => {
    handleInput('click');
  };

  const handleConfirmClick = () => {
    handleInput('confirm');
  };

  /** スキップ後は文字送りを完了扱い（全文を即表示） */
  const lineSpeed: PlayerSettings['textSpeed'] = beat >= 3 ? 'instant' : textSpeed;

  const theme = outcome ? getOutcomeTheme(outcome) : null;

  const trustDelta = nextTrust - previousTrust;
  const impact = outcome && theme ? getImpact(outcome, theme) : null;

  // AP0 で閉じても聞き込み画面に留まり、盤面を見返してから帯のボタンで仲間集めへ進む
  const confirmBaseLabel = outcome?.isTrustDepleted
    ? '信頼度0 — 結果を確認する'
    : outcome?.shouldAdvanceToProposal
      ? 'AP使い切り — 閉じて盤面を確認'
      : '確認して商談を続ける';

  return (
    <AnimatePresence>
      {open && outcome && theme && (
        <motion.div
          key="turn-resolution-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          onClick={handleFastForward}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="ヒアリング応答結果"
        >
          {/* 結果に応じた一瞬の背景閃光 */}
          {beat >= 2 && (theme.isCelebration || theme.isNegative) && (
            <motion.div
              key={`flash-${outcome.feedbackTag}`}
              initial={{ opacity: 0.45 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className={`pointer-events-none fixed inset-0 ${
                theme.isNegative ? 'bg-accent-danger' : 'bg-sticky-yellow'
              }`}
            />
          )}

          {/* メイン演出ダイアログ */}
          <motion.div
            key="turn-resolution-card"
            initial={{ opacity: 0, scale: 0.86, y: 20 }}
            animate={{ opacity: 1, scale: 1, ...(beat >= 2 && impact ? impact.animate : { x: 0, y: 0 }) }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={
              beat >= 2 && impact
                ? { duration: impact.duration, ease: 'easeOut' }
                : { type: 'spring', stiffness: 360, damping: 24 }
            }
            onClick={(e) => {
              e.stopPropagation();
              handleFastForward();
            }}
            className="relative w-[94vw] max-w-4xl h-[min(94vh,720px)] flex flex-col rounded-2xl border-[3px] border-ink bg-board-bg shadow-pop-lg overflow-hidden"
          >
            {/* ヒット瞬間のインパクトフラッシュ枠 */}
            {beat >= 2 && impact?.flash && (
              <motion.div
                key={`impact-${beat}-${outcome.feedbackTag}`}
                aria-hidden
                initial={{ opacity: 0.95 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className={`pointer-events-none absolute inset-0 z-10 rounded-2xl border-[6px] ${impact.flash}`}
              />
            )}

            {/* === 上部インパクトヘッダー === */}
            <div
              className={`relative shrink-0 min-h-12 py-1.5 flex items-center border-b-[3px] border-ink px-2.5 sm:px-4 bg-comic-dots ${theme.headerBg}`}
            >
              <div className="flex w-full items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
                  {card && (
                    <span className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-lg border-2 border-ink bg-board-surface px-2 py-0.5 text-xs sm:text-sm font-black text-ink shadow-pop-sm">
                      {card.scope === 'case' && (
                        <Star
                          className="w-3.5 h-3.5 text-sticky-yellow-deep fill-sticky-yellow shrink-0"
                          strokeWidth={2.5}
                        />
                      )}
                      <span className="truncate">{card.name}</span>
                    </span>
                  )}

                  <span className="hidden sm:inline-flex min-w-0 max-w-[16rem] truncate items-center rounded-lg border-2 border-ink bg-board-subtle px-2 py-0.5 text-xs font-extrabold text-ink">
                    {targetPhrase ? `対象：「${targetPhrase}」` : '対象：盤面全体'}
                  </span>

                  {/* 言い直し成功は右側のカットインバッジ（🔄 軌道修正成功！）と同じ文言になるため、左の評価バッジは出さない */}
                  {outcome.questionChoiceGrade && !(outcome.recovery?.success && theme.badgeText.includes('軌道修正')) && (
                    <span
                      className={`hidden sm:inline-flex shrink-0 items-center rounded-lg border-2 border-ink px-2 py-0.5 text-xs font-extrabold text-ink ${
                        outcome.recovery
                          ? outcome.recovery.success
                            ? 'bg-sticky-sky'
                            : 'bg-sticky-yellow'
                          : CHOICE_GRADE_BADGE[outcome.questionChoiceGrade].color
                      }`}
                    >
                      {outcome.recovery
                        ? outcome.recovery.success
                          ? '🔄 軌道修正成功！'
                          : '🔄 言い直しは噛み合わず'
                        : CHOICE_GRADE_BADGE[outcome.questionChoiceGrade].label}
                    </span>
                  )}
                </div>

                {/* カットイン＆AP返却バッジ */}
                <div className="flex items-center gap-2 shrink-0">
                  {beat >= 2 && outcome.apRefund > 0 && (
                    <motion.span
                      initial={{ scale: 0.4, rotate: -12 }}
                      animate={{ scale: [0.4, 1.2, 1], rotate: [-12, 4, -2] }}
                      transition={{ duration: 0.35 }}
                      className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-sticky-yellow px-2.5 py-0.5 text-xs font-black text-ink shadow-pop-sm"
                    >
                      <Zap
                        className="w-4 h-4 text-accent-primary fill-sticky-sky"
                        strokeWidth={2.6}
                      />
                      AP +{outcome.apRefund} 返却！
                    </motion.span>
                  )}

                  {beat >= 2 && (
                    <motion.span
                      initial={{ scale: 1.5, opacity: 0, rotate: -6 }}
                      animate={{ scale: 1, opacity: 1, rotate: -1.5 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                      className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs sm:text-sm font-black shadow-pop-sm ${theme.badgeClass}`}
                    >
                      {theme.isCelebration ? (
                        <Sparkles className="w-3.5 h-3.5" strokeWidth={2.6} />
                      ) : theme.isNegative ? (
                        <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2.6} />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
                      )}
                      {theme.badgeText}
                    </motion.span>
                  )}
                </div>
              </div>
            </div>

            {/* === 本文エリア（PCは上下独立枠、スマホは1本の縦スクロールで返答途切れ・重なりゼロ） === */}
            <div className="flex-1 min-h-0 flex flex-col overflow-y-auto overscroll-contain md:overflow-hidden">
            {/* 上段：会話ログ（Step 1 / 2） */}
            <div
              ref={dialogueScrollRef}
              className="shrink-0 md:min-h-[120px] md:max-h-[52%] md:overflow-y-auto px-2.5 pt-2 pb-1.5 sm:px-5 sm:pt-3 sm:pb-2 space-y-1.5 sm:space-y-2.5"
            >
              {/* BEAT 1：あなた（FDE）の質問 */}
              <motion.div
                initial={{ opacity: 0, x: 24, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="flex items-start justify-end gap-2 sm:gap-2.5"
              >
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-sky/25 px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-pop-sm">
                  <div className="flex items-center justify-end gap-1.5 mb-0.5">
                    <span className="rounded-md border border-ink/30 bg-white px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-extrabold text-accent-primary">
                      あなた（FDE）の質問
                    </span>
                  </div>
                  <TypewriterText
                    key={`q-${outcome.playerQuestion}`}
                    text={wrapDialogueQuote(outcome.playerQuestion)}
                    speed={lineSpeed}
                    speakerPitch={1}
                    onComplete={() => handleTypingDone(1)}
                    className="text-xs sm:text-[15px] leading-snug sm:leading-normal font-bold text-ink"
                  />
                </div>

                <FdePlayerAvatar
                  expression={beat >= 2 ? theme.playerExpression : 'confident'}
                  size="md"
                  speaking={beat === 1}
                  className="!w-10 !h-10 sm:!w-14 sm:!h-14"
                />
              </motion.div>

              {/* BEAT 2：クライアントの応答 */}
              <AnimatePresence>
                {beat >= 2 && speaker && (
                  <motion.div
                    key="beat-2-client"
                    initial={{ opacity: 0, x: -26, scale: 0.94 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className="flex items-start gap-2 sm:gap-2.5"
                  >
                    <CharacterAvatar
                      character={speaker}
                      expression={outcome.clientReply.expression}
                      size="md"
                      speaking={beat === 2}
                      className="!w-10 !h-10 sm:!w-14 sm:!h-14"
                    />

                    <div
                      className={`flex-1 rounded-2xl rounded-tl-sm border-2 border-ink px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-pop-sm ${
                        theme.isNegative ? 'bg-sticky-rose/15' : 'bg-board-surface'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-0.5">
                        <span className="font-display text-xs sm:text-sm font-black text-ink">
                          {speaker.name}
                        </span>
                        <span className="text-[10px] sm:text-xs font-bold text-ink-muted">
                          {speaker.title}
                        </span>
                      </div>
                      <TypewriterText
                        key={`r-${outcome.clientReply.dialogue}`}
                        text={outcome.clientReply.dialogue}
                        speed={lineSpeed}
                        speakerPitch={speaker?.role === 'executive' ? 0.85 : 1}
                        onComplete={() => handleTypingDone(2)}
                        className="text-xs sm:text-base leading-snug sm:leading-normal font-bold text-ink"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* 下段：結果エリア（PCは残り高さ＋左右2カラム、スマホは会話ログの下に自然展開） */}
            <div className="shrink-0 md:shrink md:flex-1 md:min-h-0 md:overflow-hidden px-3 pb-3 pt-1 sm:px-5">
              {beat < 3 && (
                <div
                  aria-hidden
                  className="h-full min-h-16 rounded-xl border-2 border-dashed border-ink/20 bg-board-subtle/40 flex items-center justify-center text-xs font-bold text-ink/30"
                >
                  {beat === 1 ? '…' : '結果を整理中…'}
                </div>
              )}
              {/* BEAT 3：ホワイトボード追加（左）／信頼度＋コーチング（右） */}
              <AnimatePresence>
                {beat >= 3 && (
                  <motion.div
                    key="beat-3-rewards"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 md:h-full"
                  >
                    {/* 左：ホワイトボードに書き込まれた要件 */}
                    <div className="md:col-span-6 min-h-0 flex flex-col gap-2 md:overflow-y-auto">
                      {outcome.hotWindowBonus && (
                        <motion.div
                          initial={{ scale: 0.85, opacity: 0 }}
                          animate={{ scale: [0.85, 1.05, 1], opacity: 1 }}
                          className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-ink bg-sticky-coral px-3 py-1.5 shadow-pop-sm"
                        >
                          <Flame
                            className="w-4 h-4 text-sticky-coral-deep fill-sticky-coral shrink-0"
                            strokeWidth={2.5}
                          />
                          <span className="font-display text-xs font-black text-ink">
                            {/* AP返却は右上の「AP +N 返却！」に合計で1か所だけ出す */}
                            🔥 絶好のタイミング！（信頼+{outcome.hotWindowBonus.bonusTrust}）
                          </span>
                        </motion.div>
                      )}

                      {outcome.comboTriggered && (
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="flex shrink-0 items-center justify-between gap-2 rounded-xl border-2 border-ink bg-sticky-yellow px-3 py-1.5 shadow-pop-sm"
                        >
                          <div className="flex items-center gap-1.5">
                            <Flame
                              className="w-4 h-4 text-sticky-coral-deep fill-sticky-coral shrink-0"
                              strokeWidth={2.5}
                            />
                            <span className="font-display text-xs font-black text-ink">
                              チェイン：{outcome.comboTriggered.label}
                            </span>
                          </div>
                          <span className="text-xs font-extrabold text-sticky-coral-deep shrink-0">
                            信頼+{outcome.comboTriggered.bonusTrust}
                          </span>
                        </motion.div>
                      )}

                      <div className="flex-1 min-h-0 rounded-xl border-2 border-ink bg-whiteboard-grid p-2.5 shadow-pop-sm">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Sparkles
                            className="w-4 h-4 text-accent-secondary"
                            strokeWidth={2.6}
                          />
                          <span className="font-display text-xs sm:text-sm font-black text-ink">
                            ✨ ホワイトボードに書き込まれた要件
                          </span>
                        </div>

                        {updatedPanels.length > 0 ? (
                          <div className="space-y-2">
                            {updatedPanels.map(({ panel, update }, idx) => {
                              const stepBadge = formatStateStep(
                                update.previousState,
                                update.nextState
                              );
                              return (
                                <motion.div
                                  key={panel.id}
                                  initial={{ opacity: 0, scale: 0.9, y: 8 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  transition={{
                                    delay: idx * 0.1,
                                    type: 'spring',
                                    stiffness: 340,
                                    damping: 20,
                                  }}
                                  className="space-y-1"
                                >
                                  <span
                                    className={`inline-flex items-center rounded-full border-2 border-ink px-2 py-0.5 text-[11px] font-black shadow-pop-sm ${stepBadge.badgeBg}`}
                                  >
                                    {stepBadge.label}
                                  </span>
                                  <RequirementPanelCard
                                    panel={panel}
                                    state={update.nextState}
                                    compact
                                  />
                                </motion.div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="rounded-lg border border-dashed border-ink/25 bg-white/60 px-3 py-4 text-center text-xs font-bold text-ink-soft">
                            {targetPanel && !theme.isNegative && panelStates?.[targetPanel.id] === 'unlocked'
                              ? `「${targetPanel.title}」はすでに確定済みです。今回のやり取りで、その裏付けがさらに固まりました`
                              : '今回は新しい書き込みはありませんでした'}
                          </p>
                        )}

                        {inspiredCards.length > 0 && (
                          <motion.div
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.15 }}
                            className="mt-2 rounded-lg border-2 border-ink bg-sticky-yellow/40 px-2.5 py-1.5 shadow-pop-sm"
                          >
                            <div className="text-xs font-black text-ink">
                              💡 新たな質問がひらめいた！
                            </div>
                            <ul className="mt-0.5 space-y-0.5">
                              {inspiredCards.map((c) => (
                                <li
                                  key={c.id}
                                  className="text-[11px] font-bold leading-snug text-ink"
                                >
                                  <span className="font-black">{c.name}</span>
                                  {c.inspireWhen?.hintLabel && (
                                    <span className="text-ink-muted">
                                      {' '}
                                      ／ {c.inspireWhen.hintLabel}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}

                        {outcome.newStatementIds.length > 0 && (
                          <motion.div
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            className="mt-2 flex items-center gap-2 rounded-lg border-2 border-ink bg-sticky-yellow px-2.5 py-1.5 shadow-pop-sm"
                          >
                            <MessageSquarePlus
                              className="w-4 h-4 text-ink shrink-0"
                              strokeWidth={2.5}
                            />
                            <div className="text-xs font-black text-ink leading-snug">
                              ✨ 追加証言が {outcome.newStatementIds.length} 件 届きます！
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>

                    {/* 右：信頼度の変動バッジ＋FDEコーチング */}
                    <div className="md:col-span-6 min-h-0 flex flex-col gap-2">
                      <div
                        className={`flex shrink-0 items-center justify-between gap-2 rounded-xl border-2 border-ink px-3 py-1.5 shadow-pop-sm ${
                          trustDelta < 0 ? 'bg-sticky-rose/40' : trustDelta > 0 ? 'bg-sticky-mint/40' : 'bg-board-surface'
                        }`}
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5 text-xs sm:text-sm font-extrabold text-ink">
                          <HeartHandshake
                            className={`w-4 h-4 shrink-0 ${
                              trustDelta < 0 ? 'text-accent-danger' : 'text-accent-success'
                            }`}
                            strokeWidth={2.6}
                          />
                          <span className="truncate">
                            信頼・心開き：
                            <span className="font-mono">
                              {trustDelta === 0
                                ? `${previousTrust}（変動なし）`
                                : `${previousTrust} → ${displayTrust}`}
                            </span>
                          </span>
                        </span>
                        {trustDelta !== 0 && (
                          <motion.span
                            initial={{ scale: 0.5, y: 6 }}
                            animate={{ scale: [0.5, 1.25, 1], y: 0 }}
                            transition={{ duration: 0.28 }}
                            className={`shrink-0 rounded-full border-2 border-ink px-2.5 py-0.5 font-mono text-sm font-black ${
                              trustDelta > 0
                                ? 'bg-sticky-mint text-ink'
                                : 'bg-accent-danger text-white'
                            }`}
                          >
                            {trustDelta > 0 ? `+${trustDelta}` : trustDelta}
                          </motion.span>
                        )}
                      </div>

                      {/* FDE コーチング解説ボックス */}
                      <div
                        className={`flex-1 min-h-0 overflow-y-auto rounded-xl border-2 border-ink px-3.5 py-2.5 shadow-pop-sm ${
                          theme.isNegative
                            ? 'bg-sticky-rose/25'
                            : 'bg-sticky-mint/25'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          {theme.isNegative ? (
                            <AlertTriangle
                              className="w-4 h-4 text-accent-danger shrink-0"
                              strokeWidth={2.6}
                            />
                          ) : (
                            <Lightbulb
                              className="w-4 h-4 text-sticky-yellow-deep shrink-0"
                              strokeWidth={2.6}
                            />
                          )}
                          <span
                            className={`font-display text-sm font-black ${
                              theme.isNegative
                                ? 'text-accent-danger'
                                : 'text-sticky-mint-deep'
                            }`}
                          >
                            {theme.isNegative
                              ? '⚠️ FDEフィードバック'
                              : '💡 FDEナイスポイント'}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-ink leading-relaxed">
                          <GlossaryText text={feedbackParts.point} />
                        </p>
                        {feedbackParts.nextHint && (
                          <div className="mt-2 pt-2 border-t border-ink/15">
                            <button
                              type="button"
                              aria-expanded={showNextHint}
                              onClick={(e) => {
                                e.stopPropagation();
                                sfx.playClick();
                                setShowNextHint((v) => !v);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink/70 bg-sticky-yellow/65 hover:bg-sticky-yellow px-2.5 py-1 text-xs font-black text-ink transition-colors"
                            >
                              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {showNextHint
                                  ? '次の一手ヒントを閉じる'
                                  : '次の一手ヒントを見る（迷ったとき用）'}
                              </span>
                            </button>
                            {showNextHint && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="mt-1.5 rounded-lg border border-ink/40 bg-sticky-yellow/35 px-2.5 py-2 text-xs sm:text-sm font-bold text-ink leading-relaxed"
                              >
                                <GlossaryText text={feedbackParts.nextHint} />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            </div>

            {/* === 下部固定アクションフッター === */}
            <AnimatePresence>
              {comboFlash && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.05, y: -8 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-4 border-ink bg-sticky-yellow px-5 py-2.5 shadow-pop-lg text-sm sm:text-base font-black text-ink whitespace-nowrap"
                >
                  {comboFlash}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="shrink-0 min-h-14 py-2 sm:py-0 sm:h-14 flex items-center justify-between gap-2 border-t-2 border-ink bg-board-surface px-3 sm:px-5">
              <div className="hidden sm:block text-xs font-bold text-ink-muted">
                {beat < 3
                  ? `STEP ${beat} / 3 ・ 自動で進みます（クリックで結果まで飛ばせます）`
                  : '専門用語の下線にホバーすると解説を確認できます'}
              </div>

              {beat < 3 ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sfx.playClick();
                    handleInput('click');
                  }}
                  className="btn-pop w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-sticky-yellow px-4 py-2 sm:py-1.5 text-sm sm:text-base font-black text-ink whitespace-nowrap"
                >
                  <span className="sm:hidden">タップで結果へ</span>
                  <span className="hidden sm:inline">クリック / Space で結果へ</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.8} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmClick}
                  className={`btn-pop w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 sm:py-1.5 text-sm sm:text-base font-black whitespace-nowrap ${
                    outcome.isTrustDepleted
                      ? 'bg-accent-danger text-white'
                      : 'bg-accent-primary text-white'
                  }`}
                >
                  <span>
                    {confirmBaseLabel}
                    <span className="hidden sm:inline">（Enter）</span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.8} />
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
