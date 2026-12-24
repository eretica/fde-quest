import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  BookOpen,
  Lightbulb,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Quote,
  Send,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { APP_META } from '@/config/appMeta';
import { getLiveMeetingScenario, getNextLiveMeetingScenario } from '@/data/liveMeetings';
import {
  buildLiveBoard,
  applyFinalCheckOption,
  buildLiveMeetingReview,
  endMeetingWithoutAgreement,
  LIVE_BOARD_SLOTS,
  LIVE_BOARD_STATUS_LABEL,
  LIVE_MEETING_SCORE_WEIGHT,
  type LiveBoardFactEvidence,
  checkAiServerHealth,
  checkBrowserAiAvailability,
  warmupBrowserAiSession,
  buildHabitRephrases,
  createInitialLiveMeetingState,
  detectPhraseHabits,
  resetLiveMeetingSession,
  warmupLiveMeetingSession,
  fetchAsyncMentorHint,
  fetchAsyncReviewFeedback,
  runLiveMeetingRecap,
  runLiveMeetingSilence,
  runLiveMeetingTurn,
  type AiConnectionMode,
  type AiServerHealth,
  type BrowserAiAvailability,
} from '@/engine';
import { getTopicGuide, isTopicGrounded } from '@/engine/liveMeetingDirector';
import { recordDiagnosisTurn } from '@/engine/fdeDiagnosis';
import { useGameStore, useProgressStore } from '@/store';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  GameStageShell,
  GlossaryText,
  PANEL_CATEGORY_VISUALS,
  useMediaQuery,
  RankSlotReveal,
  TrustDotMeter,
  type MobileSheetSpec,
} from '@/components/common';
import { BrowserAiGuideModal } from './BrowserAiGuideModal';
import { FdeDiagnosisModal } from './FdeDiagnosisModal';
import { LivePipelineMini, OtelBottomDock, OtelDockToggle, useOtelDockOpen } from './OtelBottomDock';
import { liveTracer, type SpanContext } from '@/telemetry/otelTracer';
import type {
  CharacterProfile,
  CitedMaterialLine,
  Expression,
  FinalCheckOption,
  LiveBoardSlotId,
  LiveMeetingReview,
  LiveMeetingScenario,
  LiveBoardSlotStatus,
  LiveMeetingRank,
  LiveMeetingState,
  MentorWhisper,
  PanelCategory,
  TechLiteracy,
} from '@/types';


const LITERACY_LABEL: Record<TechLiteracy, string> = {
  low: 'IT用語: かみ砕き推奨',
  medium: 'IT用語: 基本は通じる',
  high: 'IT用語: そのままでOK',
};

interface Exchange {
  id: string;
  turn: number;
  kind: 'opening' | 'turn' | 'silence' | 'recap';
  playerText: string | null;
  cited: string | null;
  clientText: string;
  expression: Expression;
  /** What-If 1ターンやり直し用：このターン実行直前の商談状態スナップショット */
  stateBefore?: LiveMeetingState;
}

interface CutIn {
  key: string;
  text: string;
  /** good=付箋イエロー / goal=必須論点のミント斜めバンド / bad=警告 */
  tone: 'good' | 'bad' | 'goal';
}

const CUTIN_TONE_STYLE: Record<CutIn['tone'], string> = {
  good: 'bg-sticky-yellow text-ink',
  goal: 'bg-sticky-mint text-ink -rotate-2 px-10 text-xl sm:text-2xl',
  bad: 'bg-accent-danger text-white',
};

/** 事実カード飛来の1枚（ホワイトボードの枠へ着地する） */
interface FactFlightItem {
  slotId: string;
  kind: 'testimony' | 'verified';
  label: string;
  /** 必須ゴール枠が裏取り済みになった */
  goalVerified: boolean;
}

interface FactFlightPlan {
  key: string;
  items: FactFlightItem[];
}

const SLOT_RANK: Record<LiveBoardSlotStatus, number> = { unconfirmed: 0, testimony: 1, verified: 2 };

/** 発話前後のボードを比べ、証言ゲット／裏取り確定になった枠を飛来カード計画にする */
function planFactFlight(
  before: LiveMeetingState,
  after: LiveMeetingState,
  scenario: LiveMeetingScenario
): FactFlightItem[] {
  const prev = buildLiveBoard(before, scenario);
  const next = buildLiveBoard(after, scenario);
  const items: FactFlightItem[] = [];
  next.forEach((slot, i) => {
    const old = prev[i];
    if (!old) return;
    const upgraded = SLOT_RANK[slot.status] > SLOT_RANK[old.status];
    const oldRevealed = old.facts.filter((f) => f.revealed).length;
    const newRevealed = slot.facts.filter((f) => f.revealed).length;
    if (slot.status === 'verified' && upgraded) {
      items.push({ slotId: slot.def.id, kind: 'verified', label: '🔎 裏取り確定！', goalVerified: slot.goal });
    } else if (upgraded || newRevealed > oldRevealed) {
      items.push({ slotId: slot.def.id, kind: 'testimony', label: '✨ 証言ゲット！', goalVerified: false });
    }
  });
  return items.slice(0, 3);
}

function countConfirmedSlots(state: LiveMeetingState, scenario: LiveMeetingScenario): number {
  return buildLiveBoard(state, scenario).filter((s) => s.status !== 'unconfirmed').length;
}

const LIVE_BOARD_SLOT_COUNT = LIVE_BOARD_SLOTS.length;
const FLY_MS = 650;
const FLY_STAGGER_MS = 130;

/** 相手の吹き出し付近 → ライブホワイトボードの枠へ、獲得した事実カードを飛来させる */
function FactFlyOverlay({
  plan,
  onLand,
  onDone,
}: {
  plan: FactFlightPlan;
  onLand: (item: FactFlightItem) => void;
  onDone: () => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [geo, setGeo] = useState<{ start: { x: number; y: number }; targets: { x: number; y: number }[] } | null>(null);
  const [landed, setLanded] = useState<number[]>([]);
  const cbRef = useRef({ onLand, onDone });
  cbRef.current = { onLand, onDone };

  useEffect(() => {
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };
    setLanded([]);
    if (reduceMotion) {
      plan.items.forEach((it, i) => later(120 + i * 60, () => cbRef.current.onLand(it)));
      later(220 + plan.items.length * 60, () => cbRef.current.onDone());
      return () => timers.forEach((t) => window.clearTimeout(t));
    }
    const center = (sel: string) => {
      const el = document.querySelector<HTMLElement>(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r } : null;
    };
    const bubble = center('[data-live-latest-client="true"]');
    const start = bubble
      ? { x: bubble.x, y: Math.min(Math.max(bubble.r.bottom - 24, 40), window.innerHeight - 40) }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const targets = plan.items.map((it) => {
      const t =
        center(`[data-board-slot="${CSS.escape(it.slotId)}"]`) ??
        center('[data-whiteboard-target="true"]') ??
        // スマホ：シートが閉じている間は、下部タブバーの「📋 ボード」へ飛ばす
        center('nav[aria-label="ボードと資料"] button');
      if (!t) return { x: window.innerWidth - 80, y: 80 };
      return { x: t.x, y: Math.min(Math.max(t.y, 32), window.innerHeight - 32) };
    });
    setGeo({ start, targets });
    plan.items.forEach((it, i) => {
      later(i * FLY_STAGGER_MS + FLY_MS, () => {
        setLanded((l) => [...l, i]);
        cbRef.current.onLand(it);
      });
    });
    later((plan.items.length - 1) * FLY_STAGGER_MS + FLY_MS + 250, () => cbRef.current.onDone());
    return () => timers.forEach((t) => window.clearTimeout(t));
    // plan.key が同じ間は再実行しない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.key]);

  if (reduceMotion || !geo) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {plan.items.map((it, i) => {
        if (landed.includes(i)) return null;
        const t = geo.targets[i];
        if (!t) return null;
        const sx = geo.start.x;
        const sy = geo.start.y;
        const apex = Math.min(sy, t.y) - 90 - i * 14;
        const midX = (sx + t.x) / 2;
        return (
          <motion.div
            key={`${plan.key}-${i}`}
            initial={{ x: sx, y: sy, opacity: 0, scale: 0.4, rotate: -6 }}
            animate={{
              x: [sx, midX, t.x],
              y: [sy, apex, t.y],
              opacity: [1, 1, 1],
              scale: [0.9, 1.15, 0.85],
              rotate: [-6, 4, 0],
            }}
            transition={{
              x: { duration: FLY_MS / 1000, ease: 'linear', delay: i * (FLY_STAGGER_MS / 1000) },
              y: { duration: FLY_MS / 1000, ease: ['easeOut', 'easeIn'], delay: i * (FLY_STAGGER_MS / 1000) },
              default: { duration: FLY_MS / 1000, delay: i * (FLY_STAGGER_MS / 1000) },
            }}
            className="absolute left-0 top-0 h-0 w-0"
          >
            <span
              className={`absolute left-0 top-0 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-md border-2 border-ink px-2.5 py-1 text-xs font-black text-ink shadow-pop-sm ${
                it.kind === 'verified' ? 'bg-sticky-mint' : 'bg-sticky-yellow'
              }`}
            >
              {it.label}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

function toCharacter(scenario: LiveMeetingScenario): CharacterProfile {
  const p = scenario.persona;
  return {
    id: p.id,
    name: p.name,
    title: p.title,
    role: 'sponsor',
    avatarSeed: p.avatarSeed,
    accentColor: p.accentColor,
    personality: p.personality,
  };
}

/** 📖 お手本トーク台本（PC>=lgは右サイドパネルでメイン画面を操作可能、小画面はモーダルダイアログ） */
function TalkScriptModal({
  scenario,
  onPick,
  onClose,
}: {
  scenario: LiveMeetingScenario;
  onPick: (text: string, keepOpen?: boolean) => void;
  onClose: () => void;
}) {
  const isWide = useMediaQuery('(min-width: 1024px)');
  const steps = scenario.talkScript ?? [];

  const body = (
    <>
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-black text-ink inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate">お手本トーク台本（{scenario.stage.code}）</span>
          </h2>
          <p className="text-[11px] sm:text-xs font-bold text-ink/80 leading-snug mt-0.5">
            ①信頼→②数字→③制約→④KPI・基準→⑤まとめの順が王道。一言例をクリックで入力欄に入ります。
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="btn-pop min-h-[36px] min-w-[36px] p-1 rounded-lg bg-white inline-flex items-center justify-center shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <ol className="space-y-2 list-none flex-1 min-h-0 overflow-y-auto pr-0.5">
        {steps.map((step) => (
          <li
            key={step.id}
            data-talk-step={step.id}
            className="rounded-xl border-2 border-ink bg-white p-2.5 space-y-1.5"
          >
            <div className="text-xs sm:text-sm font-black text-ink">{step.title}</div>
            <p className="text-[11px] font-bold text-ink/80 leading-snug">
              <span className="font-black">狙い: </span>
              {step.aim}
            </p>
            <div className="space-y-1">
              {step.samples.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onPick(sample, isWide);
                  }}
                  className="btn-pop w-full text-left max-lg:min-h-[44px] rounded-lg border-2 border-ink bg-sticky-sky/40 px-2.5 py-1.5 text-xs font-bold text-ink leading-snug"
                >
                  🗣️ {sample}
                  <span className="ml-1 text-[10px] font-black text-ink-muted">
                    （{isWide ? 'クリックで入力欄へ' : 'タップで入力欄へ'}）
                  </span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </>
  );

  // PC（フルサイズ）: 右端から生える非モーダルサイドパネル（左のチャット・入力欄をそのまま操作可能）
  if (isWide) {
    return (
      <motion.aside
        initial={{ x: '100%', opacity: 0.7 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0.7 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        aria-label="お手本トーク台本"
        data-talk-script-modal="true"
        data-talk-script-mode="side-panel"
        className="fixed top-12 right-0 bottom-0 z-40 w-[390px] max-w-[36vw] border-l-[3px] border-ink bg-board-surface shadow-pop-lg p-3.5 flex flex-col gap-2.5"
      >
        {body}
      </motion.aside>
    );
  }

  // 小画面（スマホ・タブレット）: モーダルダイアログ
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="お手本トーク台本"
      data-talk-script-modal="true"
      data-talk-script-mode="modal"
    >
      <div className="card-pop bg-board-surface max-w-2xl w-full max-h-[90dvh] flex flex-col gap-3 p-3 sm:p-5 overflow-hidden">
        {body}
      </div>
    </motion.div>
  );
}

function MaterialsPane({
  scenario,
  cited,
  onCite,
}: {
  scenario: LiveMeetingScenario;
  cited: CitedMaterialLine | null;
  onCite: (line: CitedMaterialLine) => void;
}) {
  const p = scenario.persona;
  const topicGuide = getTopicGuide(scenario);
  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 rounded-2xl border-2 border-ink bg-board-surface shadow-pop-sm overflow-hidden">
      <div className="flex-1 lg:min-h-0 overflow-y-auto p-3 space-y-3">
        {topicGuide && (
          <details open className="rounded-xl border-2 border-dashed border-ink/40 bg-white/70 px-2.5 py-1.5">
            <summary className="cursor-pointer text-xs font-black text-ink-muted select-none">
              🌱 話し始めのヒント（折りたたみ可）
            </summary>
            <p className="mt-1 text-[11px] font-bold text-ink/80 leading-snug">{topicGuide}</p>
          </details>
        )}
        <section className="rounded-xl border-2 border-ink bg-sticky-yellow/40 p-2.5 space-y-1.5">
          <div className="text-sm font-black text-ink">📌 商談の前提・ゴール</div>
          <dl className="space-y-1 text-xs font-bold text-ink/90 leading-snug">
            <div>
              <dt className="text-[11px] font-black text-ink-muted">
                {scenario.stage.code}「{scenario.stage.label}」で身に付けること
              </dt>
              <dd>
                <GlossaryText text={scenario.stage.goal} caseId={null} />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">顧客企業</dt>
              <dd>{scenario.companyName}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">相手</dt>
              <dd>
                {p.name}（{p.title}）／ {LITERACY_LABEL[p.techLiteracy]}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">本日の商談ゴール</dt>
              <dd>
                <GlossaryText
                  caseId={null}
                  text={
                    scenario.closing.requiredTopics.length > 0
                      ? `最後に「${scenario.closing.requiredTopics.map((t) => t.label).join('」「')}」を、今日聞いた事実に沿って口頭でまとめて合意する`
                      : '課題を引き出し、口頭で合意をまとめる'
                  }
                />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">初期状況</dt>
              <dd>
                <GlossaryText text={scenario.summary} caseId={null} />
              </dd>
            </div>
          </dl>
        </section>
        <div className="font-black text-sm text-ink">
          📄 事前共有資料
          <span className="ml-1.5 text-[11px] font-bold text-ink-muted">（行クリックで会話に引用）</span>
        </div>
        {scenario.materials.map((m) => (
          <div key={m.id} className="rounded-xl border-2 border-ink/30 bg-white p-2.5 space-y-1.5">
            <div className="text-xs font-black text-ink">
              <GlossaryText text={m.title} caseId={null} />
            </div>
            <ul className="space-y-1">
              {m.lines.map((line) => {
                const active = cited?.lineId === line.id;
                return (
                  <li key={line.id}>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        onCite({ materialId: m.id, lineId: line.id, text: line.text });
                      }}
                      className={`w-full text-left px-2 py-1.5 max-lg:min-h-[44px] rounded-lg border text-xs font-bold leading-snug transition ${
                        active
                          ? 'bg-sticky-yellow border-ink text-ink'
                          : 'bg-board-subtle/60 border-transparent hover:border-ink hover:bg-sticky-yellow/50 text-ink/90'
                      }`}
                    >
                      ・<GlossaryText text={line.text} caseId={null} oncePerBlock />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

const SLOT_STATUS_STYLE: Record<LiveBoardSlotStatus, string> = {
  unconfirmed: 'bg-white text-ink-muted border-dashed',
  testimony: 'bg-sticky-yellow text-ink',
  verified: 'bg-sticky-mint text-ink',
};

const EVIDENCE_BADGE: Record<Exclude<LiveBoardFactEvidence, 'fog'>, { label: string; tone: string; card: string }> = {
  estimate: { label: '体感値・未集計', tone: 'bg-sticky-coral/60', card: 'bg-sticky-coral/15' },
  testimony: { label: '証言', tone: 'bg-sticky-yellow', card: 'bg-sticky-yellow/25' },
  verified: { label: '裏取り済み', tone: 'bg-sticky-mint', card: 'bg-sticky-mint/30' },
};

/** AIモードの各スロットをカードモード（RequirementPanelCard）のカラーカテゴリへ1対1マッピング */
const SLOT_TO_PANEL_CATEGORY: Record<LiveBoardSlotId, PanelCategory> = {
  kpi: 'metric',
  success_criteria: 'root_cause',
  scope_budget: 'constraint',
  data_access: 'landmine',
  approval: 'stakeholder',
  operation: 'past_failure',
};

/** 確認項目ボード（ADR-0020）: カードモードの RequirementPanelCard と完全統一した「マスキングテープ付きカラー付箋＋霧カード」 */
function WhiteboardPane({
  scenario,
  state,
  highlightIds,
  popSlotIds,
  showHints,
  onPickSample,
}: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  highlightIds: string[];
  popSlotIds: string[];
  showHints: boolean;
  onPickSample: (text: string) => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const board = buildLiveBoard(state, scenario);
  return (
    <div className="space-y-3">
      {board.map((slot) => {
        const opened = slot.facts.filter((f) => f.revealed);
        const fog = slot.facts.filter((f) => !f.revealed);
        const isPopped = popSlotIds.includes(slot.def.id);
        const isConfirmed = slot.status !== 'unconfirmed';
        const isVerified = slot.status === 'verified';
        const slotCategory = SLOT_TO_PANEL_CATEGORY[slot.def.id];
        const slotVisual = PANEL_CATEGORY_VISUALS[slotCategory];

        return (
          <motion.section
            key={slot.def.id}
            data-board-slot={slot.def.id}
            animate={
              isPopped && !reduceMotion
                ? { scale: [0.96, 1.03, 0.99, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2"
          >
            {/* カードモードのジャンル見出しと同等のすっきりしたヘッダー行 */}
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-md border-2 border-ink px-1.5 py-0.5 text-[10px] font-black text-ink shrink-0 ${slotVisual.headerBg}`}
              >
                {slotVisual.icon}
                <GlossaryText text={slot.def.label} caseId={null} />
              </span>
              {slot.goal && (
                <span className="px-1.5 py-0.5 rounded-full border border-ink bg-ink text-sticky-yellow text-[10px] font-black leading-none shrink-0">
                  ゴール
                </span>
              )}
              <span className="h-px flex-1 bg-ink/15 min-w-[8px]" />
              <span
                className={`shrink-0 px-2 py-0.5 rounded-full border-2 border-ink text-[10px] font-black leading-none ${
                  SLOT_STATUS_STYLE[slot.status]
                }`}
              >
                {isVerified ? '✅ ' : isConfirmed ? '★ ' : ''}
                {LIVE_BOARD_STATUS_LABEL[slot.status]}
              </span>
            </div>

            {/* 獲得済み事実カード：カードモードの RequirementPanelCard (unlocked) と同一トークン */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {opened.map(({ fact, evidence }) => {
                const base = EVIDENCE_BADGE[evidence as Exclude<LiveBoardFactEvidence, 'fog'>];
                // 体感値が記録と突き合わさった場合は「体感値そのものが確定した」とは見せない
                const badge =
                  evidence === 'verified' && fact.estimate ? { ...base, label: '記録と照合済み' } : base;
                const isLandmine = fact.layer === 'landmine';
                const isHighlighted = highlightIds.includes(fact.id);
                const visual = isLandmine ? PANEL_CATEGORY_VISUALS.landmine : slotVisual;

                return (
                  <motion.div
                    key={fact.id}
                    layout
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.92, rotate: -1.5 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className={`sticky-note relative overflow-hidden px-2.5 py-2 text-left border-ink ${visual.bodyBg} ${
                      isHighlighted ? 'ring-4 ring-sticky-yellow shadow-pop' : ''
                    }`}
                  >
                    {/* 上部マスキングテープ装飾 */}
                    <div
                      aria-hidden="true"
                      className="sticky-tape pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-sm"
                    />

                    {/* 新規獲得時のキラッと黄色フラッシュ */}
                    {isHighlighted && !reduceMotion && (
                      <motion.div
                        initial={{ opacity: 0.8 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.65 }}
                        className="pointer-events-none absolute inset-0 bg-sticky-yellow/60 z-10"
                      />
                    )}

                    {/* 右上 NEW! ピル（カードモード準拠） */}
                    {isHighlighted && (
                      <div className="absolute top-1.5 right-1.5 z-10">
                        <span className="inline-flex items-center rounded-full border-2 border-ink bg-sticky-yellow px-1.5 py-0.5 text-[10px] font-extrabold text-ink shadow-pop-sm leading-none">
                          NEW!
                        </span>
                      </div>
                    )}

                    {/* ヘッダータグ行（アイコン付きコードバッジ＋地雷ピル＋裏取りバッジ） */}
                    <div className={`flex flex-wrap items-center gap-1.5 mb-1 ${isHighlighted ? 'pr-11' : ''}`}>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border-2 border-ink px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-ink leading-none ${visual.headerBg}`}
                      >
                        {visual.icon}
                        {fact.code}
                      </span>
                      <span className={`text-[11px] font-extrabold ${visual.accentText}`}>
                        {visual.label}
                      </span>
                      {isLandmine && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border-2 border-ink bg-accent-danger px-1.5 py-0.5 text-[10px] font-extrabold text-white leading-none">
                          <AlertTriangle className="w-3 h-3" strokeWidth={2.6} />
                          地雷
                        </span>
                      )}
                      <span
                        className={`ml-auto px-1.5 py-0.5 rounded-full border border-ink text-[10px] font-extrabold text-ink leading-none ${badge.tone}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    {/* 正式タイトル */}
                    <h4 className="font-display font-black text-sm text-ink leading-snug">
                      <GlossaryText text={fact.title} caseId={null} />
                    </h4>

                    {/* 本文 */}
                    <p className="mt-1 text-xs font-medium text-ink-muted leading-snug">
                      <GlossaryText text={fact.content} caseId={null} />
                    </p>
                  </motion.div>
                );
              })}

              {/* 未発掘の霧カード：カードモードの RequirementPanelCard (locked) と同一トークン */}
              {fog.map(({ fact }) => (
                <div
                  key={fact.id}
                  className="sticky-note relative overflow-hidden px-2.5 py-2 text-left bg-fog-pattern border-ink"
                >
                  <div
                    aria-hidden="true"
                    className="sticky-tape pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-sm"
                  />
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="inline-flex items-center gap-1 rounded-md border border-ink/30 bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink-muted leading-none">
                      <Lock className="w-3 h-3" strokeWidth={2.4} />
                      {fact.code}
                    </span>
                    <span className="text-[11px] font-bold text-ink-soft tracking-wide">
                      未発掘
                    </span>
                  </div>
                  <p className="font-display font-bold text-xs sm:text-[13px] text-ink-muted leading-snug">
                    <GlossaryText text={fact.fogHint} caseId={null} />
                  </p>
                </div>
              ))}
            </div>

            {showHints && opened.length === 0 && (
              <p className="text-[11px] font-bold text-ink-muted leading-snug px-1">
                🔎 <GlossaryText text={slot.hint} caseId={null} />
              </p>
            )}
            {showHints && (scenario.slotHints?.[slot.def.id]?.length ?? 0) > 0 && (
              <details
                data-slot-hint={slot.def.id}
                className={`rounded-xl border-2 border-dashed border-ink/40 px-2.5 py-1.5 ${slotVisual.bodyBg}`}
              >
                <summary className="cursor-pointer max-lg:py-1.5 text-[11px] font-black text-ink select-none">
                  💡 質問ヒント
                </summary>
                <div className="mt-1.5 space-y-1.5">
                  {scenario.slotHints![slot.def.id]!.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        onPickSample(q);
                      }}
                      className="btn-pop w-full text-left max-lg:min-h-[44px] rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink leading-snug"
                    >
                      🗣️ <GlossaryText text={q} caseId={null} oncePerBlock />
                    </button>
                  ))}
                  <p className="text-[10px] font-bold text-ink-muted">タップで入力欄に入ります（声に出してもOK）</p>
                </div>
              </details>
            )}
          </motion.section>
        );
      })}
    </div>
  );
}

function HabitCheck({ playerUtterances }: { playerUtterances: string[] }) {
  const habits = detectPhraseHabits(playerUtterances);
  const top = habits[0];
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-black text-ink-muted">🗣️ 言い回しクセチェック</div>
      {!top ? (
        <div className="text-[11px] font-bold text-ink-muted">今のところ同じ言い回しの連続はありません。</div>
      ) : (
        <>
          <p className="rounded-xl bg-sticky-coral/30 border-2 border-ink/40 px-2.5 py-1.5 text-xs font-bold text-ink">
            同じ言い回しが続いています（例: 『{top.phrase}』×{top.count}回）
          </p>
          {buildHabitRephrases(top).map((o) => (
            <div key={o.style} className="rounded-xl border-2 border-ink/40 bg-sticky-sky/30 px-2.5 py-1.5 space-y-0.5">
              <div className="text-[11px] font-black text-ink">{o.label}</div>
              <p className="text-xs font-bold text-ink/90 leading-snug">{o.text}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

const HINTS_STORAGE_KEY = 'fde-quest-live-show-hints';
const TTS_SPEED_STORAGE_KEY = 'fde-quest-live-tts-speed';
const TTS_SPEEDS = [1, 1.5, 2, 2.5, 3] as const;

function readTtsSpeed(): number {
  try {
    const v = Number(window.localStorage.getItem(TTS_SPEED_STORAGE_KEY));
    return (TTS_SPEEDS as readonly number[]).includes(v) ? v : 1.5;
  } catch {
    return 1.5;
  }
}

function readShowHints(): boolean {
  try {
    return window.localStorage.getItem(HINTS_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function HintToggle({ showHints, onToggle }: { showHints: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={showHints}
      className="w-full max-lg:min-h-[44px] rounded-xl border-2 border-ink/40 bg-white px-2.5 py-1 text-[11px] font-black text-ink hover:bg-sticky-yellow/30"
    >
      🧭 ヒント表示: {showHints ? 'ON（クリックで実戦モード＝非表示）' : 'OFF（実戦モード・クリックで再表示）'}
    </button>
  );
}

function WhisperPane({
  whisper,
  playerUtterances,
  showHints,
  onToggleHints,
  onPickSample,
  enhancing,
}: {
  whisper: MentorWhisper | null;
  playerUtterances: string[];
  showHints: boolean;
  onToggleHints: () => void;
  onPickSample?: (text: string) => void;
  enhancing?: boolean;
}) {
  if (!whisper) {
    return (
      <div className="space-y-3">
        <HintToggle showHints={showHints} onToggle={onToggleHints} />
        <div className="text-xs font-bold text-ink-muted p-2">
          最初の発話をすると、メンターの囁き（印象・言い換え・次に効く質問案）がここに届きます。
        </div>
        <HabitCheck playerUtterances={playerUtterances} />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex-1 min-w-0">
          <HintToggle showHints={showHints} onToggle={onToggleHints} />
        </div>
        {!enhancing && whisper.enhancedByAi && (
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-sticky-mint border border-ink px-2 py-0.5 text-[10px] font-black text-ink">
            ✨ AIメンター提案
          </span>
        )}
      </div>
      {enhancing && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border-2 border-ink bg-sticky-sky/35 px-3 py-2.5 space-y-1.5 shadow-pop-sm"
        >
          <div className="flex items-center gap-2 text-xs font-black text-ink">
            <Loader2 className="w-4 h-4 animate-spin shrink-0 text-accent-primary" />
            <span>🤖 AIメンターが今の会話を分析中…</span>
          </div>
          <p className="text-[11px] font-bold text-ink/75 leading-snug">
            直前のやり取りに合わせた言い換えと、次に投げると効く質問を作成しています（このまま会話を続けられます）
          </p>
          <div className="space-y-1 pt-0.5" aria-hidden="true">
            <div className="h-2.5 w-4/5 rounded-full bg-ink/15 animate-pulse" />
            <div className="h-2.5 w-3/5 rounded-full bg-ink/10 animate-pulse" />
          </div>
        </div>
      )}
      <HabitCheck playerUtterances={playerUtterances} />
      {whisper.nextQuestions && whisper.nextQuestions.length > 0 && showHints && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-black text-ink-muted">
            ✨ 次に投げると効く質問（タップで入力欄へ）
          </div>
          <div className="space-y-1.5">
            {whisper.nextQuestions.map((q, idx) => (
              <button
                key={`${idx}-${q.text.slice(0, 12)}`}
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onPickSample?.(q.text);
                }}
                className="w-full text-left rounded-xl border-2 border-ink bg-sticky-yellow/35 hover:bg-sticky-yellow/65 active:scale-[0.99] transition-colors px-2.5 py-2 space-y-1"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-block rounded-full bg-white border border-ink/50 px-2 py-0.5 text-[10px] font-black text-ink">
                    {q.slotLabel ?? '次の一手'}
                  </span>
                  <span className="text-[10px] font-black text-accent-primary">📥 入力欄へコピー</span>
                </div>
                <p className="text-xs font-extrabold text-ink leading-snug">「{q.text}」</p>
                <p className="text-[11px] font-bold text-ink/75 leading-snug">
                  💡 <GlossaryText text={q.reason} oncePerBlock caseId={null} />
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="space-y-1">
        <div className="text-[11px] font-black text-ink-muted">👀 今クライアントが受けた印象</div>
        <p className="rounded-xl bg-white border-2 border-ink/30 px-2.5 py-1.5 text-xs font-bold text-ink">
          <GlossaryText text={whisper.clientImpression} oncePerBlock caseId={null} />
        </p>
      </div>
      <div className="space-y-1.5">
        <div className="text-[11px] font-black text-ink-muted">
          🗣️ プロFDEの言い換え幅（2パターン・タップで入力欄へ）
        </div>
        {whisper.rephraseOptions.length === 0 && (
          <div className="text-[11px] font-bold text-ink-muted">（今回は言い換え例なし）</div>
        )}
        {whisper.rephraseOptions.map((o) => (
          <button
            key={o.style}
            type="button"
            onClick={() => {
              sfx.playClick();
              onPickSample?.(o.text);
            }}
            className={`w-full text-left rounded-xl border-2 border-ink/40 hover:border-ink px-2.5 py-1.5 space-y-0.5 transition-colors ${
              o.style === 'soft'
                ? 'bg-sticky-coral/25 hover:bg-sticky-coral/40'
                : 'bg-sticky-sky/30 hover:bg-sticky-sky/50'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[11px] font-black text-ink">
              <span>{o.style === 'soft' ? '柔らかめ（共感型）' : '構造化（切り分け型）'}</span>
              <span className="text-[10px] text-ink-muted">📥 コピー</span>
            </div>
            <p className="text-xs font-bold text-ink/90 leading-snug">{o.text}</p>
          </button>
        ))}
      </div>
      {whisper.focusHint && showHints && (
        <details open className="rounded-xl border-2 border-dashed border-ink/40 px-2.5 py-1.5">
          <summary className="cursor-pointer text-[11px] font-black text-ink-muted">
            🧭 次の観点ヒント
          </summary>
          <p className="mt-1.5 rounded-xl bg-sticky-yellow/40 border-2 border-ink/30 px-2.5 py-1.5 text-xs font-bold text-ink">
            <GlossaryText text={whisper.focusHint} oncePerBlock caseId={null} />
          </p>
        </details>
      )}
    </div>
  );
}

const REVIEW_RANK_STYLE: Record<LiveMeetingRank, string> = {
  S: 'bg-sticky-yellow',
  A: 'bg-sticky-mint',
  B: 'bg-sticky-sky',
  C: 'bg-sticky-coral',
  F: 'bg-sticky-rose',
};

function reviewVerdict(review: LiveMeetingReview, scenario: LiveMeetingScenario): { text: string; tone: string } {
  if (review.cleared) {
    return { text: `✅ ${scenario.stage.code}「${scenario.stage.label}」クリア`, tone: 'bg-sticky-mint' };
  }
  if (review.rank === 'F') {
    return { text: '合意に至らず（未クリア）。聞けた事実に沿って、もう一度まとめに挑戦しよう', tone: 'bg-sticky-rose/60' };
  }
  return {
    text: '合意はできたが、聞き出せた根拠が薄い（未クリア・Bランク以上でクリア）',
    tone: 'bg-sticky-coral/50',
  };
}

function ReviewView({
  review,
  scenario,
  nextScenario,
  feedbackLoading,
  onRetry,
  onNext,
  onTitle,
}: {
  review: LiveMeetingReview;
  scenario: LiveMeetingScenario;
  nextScenario?: LiveMeetingScenario;
  feedbackLoading?: boolean;
  onRetry: () => void;
  onNext: () => void;
  onTitle: () => void;
}) {
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 1200;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setDisplayScore(Math.round(review.score * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [review.score]);
  const verdict = reviewVerdict(review, scenario);
  const sceneStyle = {
    caught_slip: { icon: '⚡', tone: 'bg-sticky-mint/50' },
    missed_moment: { icon: '🫥', tone: 'bg-sticky-coral/40' },
    agreement_driver: { icon: '🤝', tone: 'bg-sticky-yellow/50' },
  } as const;
  return (
    <div className="flex-1 lg:min-h-0 overflow-y-auto p-3 sm:p-5">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="card-pop bg-board-surface p-3 sm:p-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <div className="text-xs font-black text-ink-muted">{scenario.title}</div>
            <h2 className="text-xl sm:text-3xl font-black text-ink">🎯 決定的な3場面レビュー</h2>
          </div>
          <div className="flex w-full sm:w-auto items-center justify-around sm:justify-start gap-4">
            <div className="text-center">
              <div className="text-[11px] font-black text-ink-muted">総合スコア</div>
              <div className="text-3xl font-black font-mono text-ink">{displayScore}</div>
            </div>
            <RankSlotReveal rank={review.rank} className={REVIEW_RANK_STYLE[review.rank]} />
          </div>
        </div>

        <div className={`rounded-xl border-2 border-ink px-3 py-2 text-sm font-black text-ink ${verdict.tone}`}>
          {verdict.text}
        </div>

        {/* 会話全体の総評＆流れ・タイミングのフィードバック */}
        <section
          aria-label="会話の総評と改善フィードバック"
          className="rounded-2xl border-2 border-ink bg-board-surface p-3.5 sm:p-4 space-y-3 shadow-pop-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-ink">
                  💬 会話の総評＆改善フィードバック
                </h3>
                {review.conversationFeedback.enhancedByAi && !feedbackLoading && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sticky-mint border border-ink px-2 py-0.5 text-[10px] font-black text-ink">
                    ✨ AIメンター詳細分析
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-black text-accent-primary leading-snug">
                {review.conversationFeedback.overallHeadline}
              </p>
            </div>
          </div>

          {feedbackLoading && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border-2 border-ink bg-sticky-sky/35 px-3 py-2.5 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-black text-ink">
                <Loader2 className="w-4 h-4 animate-spin shrink-0 text-accent-primary" />
                <span>🤖 AIメンターが会話ログ全体から「良かった点・悪かった点・今後のアクション」を詳細分析中…</span>
              </div>
              <div className="space-y-1" aria-hidden="true">
                <div className="h-2.5 w-3/4 rounded-full bg-ink/15 animate-pulse" />
                <div className="h-2.5 w-1/2 rounded-full bg-ink/10 animate-pulse" />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div className="rounded-xl border-2 border-ink/80 bg-sticky-mint/35 p-3 space-y-1.5">
              <div className="text-xs font-black text-ink">👍 良かった点</div>
              <ul className="space-y-1">
                {review.conversationFeedback.goodPoints.map((pt, idx) => (
                  <li key={idx} className="text-xs font-bold text-ink leading-relaxed">
                    ・{pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border-2 border-ink/80 bg-sticky-coral/35 p-3 space-y-1.5">
              <div className="text-xs font-black text-ink">⚠️ 悪かった点・もったいなかった点</div>
              <ul className="space-y-1">
                {(review.conversationFeedback.badPoints && review.conversationFeedback.badPoints.length > 0
                  ? review.conversationFeedback.badPoints
                  : ['大きな見落としはありませんでした。さらに伏線回収のスピードを高めると盤石です。']
                ).map((pt, idx) => (
                  <li key={idx} className="text-xs font-bold text-ink leading-relaxed">
                    ・{pt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border-2 border-ink/80 bg-sticky-yellow/35 p-3 space-y-1.5">
              <div className="text-xs font-black text-ink">🚀 次回・今後に活かすアクション</div>
              <ul className="space-y-1">
                {review.conversationFeedback.nextTips.map((tip, idx) => (
                  <li key={idx} className="text-xs font-bold text-ink leading-relaxed">
                    ・{tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="rounded-lg border border-dashed border-ink/40 bg-board-manila px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-ink leading-relaxed">
            🧭 {review.conversationFeedback.idealFlowHint}
          </p>
        </section>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2 text-center text-xs font-black">
          {(
            [
              ['信頼', review.breakdown.trust, LIVE_MEETING_SCORE_WEIGHT.trust],
              ['引き出した事実', review.breakdown.facts, LIVE_MEETING_SCORE_WEIGHT.facts],
              ['伏線・先回り', review.breakdown.slips, LIVE_MEETING_SCORE_WEIGHT.slips],
              ['裏取り', review.breakdown.verification, LIVE_MEETING_SCORE_WEIGHT.verification],
              ['合意', review.breakdown.agreement, LIVE_MEETING_SCORE_WEIGHT.agreement],
              ['地雷減点', -review.breakdown.landminePenalty, null],
            ] as const
          ).map(([label, v, max]) => (
            <div key={label} className="rounded-xl border-2 border-ink/30 bg-white py-1.5">
              <div className="text-[10px] text-ink-muted">{label}</div>
              <div className="font-mono text-base text-ink">
                {v}
                {max !== null && <span className="text-[10px] text-ink-muted">/{max}</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border-2 border-ink bg-white p-3 space-y-1.5 shadow-pop-sm">
          <div className="text-sm font-black text-ink">📋 確認項目の到達状況</div>
          <div className="flex flex-wrap gap-1.5">
            {review.board.map((b) => (
              <span
                key={b.slotId}
                className={`px-2 py-0.5 rounded-full border border-ink text-[11px] font-black ${SLOT_STATUS_STYLE[b.status]}`}
              >
                {b.goal ? '★' : ''}
                {b.label}: {LIVE_BOARD_STATUS_LABEL[b.status]}
              </span>
            ))}
          </div>
          <p className="text-[11px] font-bold text-ink-muted">
            ★はこのステージのゴール枠。未確認の枠は、次回までの確認事項として持ち帰れていれば十分です。
          </p>
        </div>

        <div className="space-y-2.5">
          {review.scenes.map((scene, i) => (
            <div
              key={`${scene.kind}-${i}`}
              className={`rounded-2xl border-2 border-ink p-3.5 space-y-1.5 shadow-pop-sm ${sceneStyle[scene.kind].tone}`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-black text-ink">
                <span>
                  {sceneStyle[scene.kind].icon} 場面{i + 1}: {scene.title}
                </span>
                {scene.turn > 0 && (
                  <span className="text-[11px] font-mono text-ink-muted">Turn {scene.turn}</span>
                )}
              </div>
              {scene.quote && (
                <p className="text-xs font-bold text-ink/80 border-l-4 border-ink/40 pl-2">「{scene.quote}」</p>
              )}
              <p
                className={`text-xs sm:text-sm font-bold leading-relaxed ${
                  scene.kind === 'missed_moment' && scene.turn > 0 ? 'text-accent-danger' : 'text-ink/90'
                }`}
              >
                ✍️ {scene.commentary}
              </p>
            </div>
          ))}
        </div>

        {review.agreement && (
          <div className="rounded-2xl border-2 border-ink bg-white p-3.5 space-y-1.5 shadow-pop-sm">
            <div className="text-sm font-black text-ink">📝 合意メモ一覧</div>
            <ul className="space-y-1">
              {review.agreement.summaryLines.map((line, i) => (
                <li key={i} className="text-xs font-bold text-ink/90">
                  ・{line}
                </li>
              ))}
            </ul>
            {review.agreement.openItems.length > 0 && (
              <div className="text-[11px] font-bold text-ink-muted">
                未整理: {review.agreement.openItems.join(' / ')}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-1 pb-2 max-lg:[&>button]:min-h-[44px] max-lg:[&>button]:w-full">
          <button
            type="button"
            onClick={onRetry}
            className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm text-ink"
          >
            🔁 もう一度挑戦
          </button>
          {nextScenario && (
            <button
              type="button"
              onClick={onNext}
              className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-mint font-black text-sm text-ink"
            >
              ▶ {nextScenario.stage.code}「{nextScenario.stage.label}」へ進む
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setDiagnosisOpen(true);
            }}
            className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-sky font-black text-sm text-ink"
          >
            🩺 FDEクセ診断＆30秒ドリル
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="btn-pop px-5 py-2.5 rounded-xl bg-ink text-sticky-yellow font-black text-sm"
          >
            タイトルへ戻る
          </button>
        </div>
      </div>
      <FdeDiagnosisModal open={diagnosisOpen} onClose={() => setDiagnosisOpen(false)} />
    </div>
  );
}

export function LiveMeetingScreen() {
  const selectedLiveMeetingId = useGameStore((s) => s.selectedLiveMeetingId);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const scenario = selectedLiveMeetingId
    ? getLiveMeetingScenario(selectedLiveMeetingId)
    : undefined;

  if (!scenario) {
    return (
      <div className="p-8 text-center font-black text-ink space-y-3">
        <div>商談シナリオが選択されていません。</div>
        <button type="button" className="btn-pop px-4 py-2 rounded-xl bg-sticky-yellow" onClick={returnToTitle}>
          タイトルへ戻る
        </button>
      </div>
    );
  }
  return <LiveMeetingRoom key={scenario.id} scenario={scenario} />;
}

function LiveMeetingRoom({ scenario }: { scenario: LiveMeetingScenario }) {
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const startLiveMeeting = useGameStore((s) => s.startLiveMeeting);
  const applyLiveMeetingResult = useProgressStore((s) => s.applyLiveMeetingResult);
  const nextScenario = useMemo(() => getNextLiveMeetingScenario(scenario.id), [scenario.id]);
  const character = useMemo(() => toCharacter(scenario), [scenario]);

  const [meeting, setMeeting] = useState<LiveMeetingState>(() =>
    createInitialLiveMeetingState(scenario)
  );
  const [exchanges, setExchanges] = useState<Exchange[]>(() => [
    {
      id: 'opening',
      turn: 0,
      kind: 'opening',
      playerText: null,
      cited: null,
      clientText: scenario.openingStatement,
      expression: 'neutral',
    },
  ]);
  const [prevTrust, setPrevTrust] = useState<number>(scenario.initialTrust);
  const [whisper, setWhisper] = useState<MentorWhisper | null>(null);
  const [whisperUnread, setWhisperUnread] = useState(false);
  const [whisperOpen, setWhisperOpen] = useState(false);
  const [whisperEnhancing, setWhisperEnhancing] = useState(false);
  const whisperTurnRef = useRef(0);
  const [leftOpen, setLeftOpen] = useState(false);
  const [highlightIds, setHighlightIds] = useState<string[]>([]);
  const [cutIn, setCutIn] = useState<CutIn | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const [trustPop, setTrustPop] = useState<{ key: string; delta: number } | null>(null);
  const [shake, setShake] = useState(false);
  const [factFlight, setFactFlight] = useState<FactFlightPlan | null>(null);
  const [popSlotIds, setPopSlotIds] = useState<string[]>([]);
  const [shownConfirmed, setShownConfirmed] = useState<number>(() =>
    countConfirmedSlots(createInitialLiveMeetingState(scenario), scenario)
  );
  const shakeTimerRef = useRef<number | null>(null);
  const [cited, setCited] = useState<CitedMaterialLine | null>(null);
  const [draft, setDraft] = useState('');
  const [usedVoice, setUsedVoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'talk' | 'recap'>('talk');
  const [recapCovered, setRecapCovered] = useState<string[]>([]);
  const [recapObjections, setRecapObjections] = useState<string[]>([]);
  const [finalCheckFeedback, setFinalCheckFeedback] = useState<{ tone: 'bad' | 'ok'; text: string } | null>(null);
  const [finalCheckTriedIds, setFinalCheckTriedIds] = useState<string[]>([]);
  const [recapUngrounded, setRecapUngrounded] = useState<string[]>([]);
  const [stamp, setStamp] = useState(false);
  const [review, setReview] = useState<LiveMeetingReview | null>(null);
  const [reviewFeedbackLoading, setReviewFeedbackLoading] = useState(false);
  const reviewTokenRef = useRef(0);
  const exchangesRef = useRef(exchanges);
  exchangesRef.current = exchanges;
  const [serverHealth, setServerHealth] = useState<AiServerHealth>({ online: false });
  const [pending, setPending] = useState<{ text: string; cited: string | null; recap: boolean } | null>(null);
  const [streamingDialogue, setStreamingDialogue] = useState('');
  const [connectionMode, setConnectionMode] = useState<AiConnectionMode>('demo');
  const [browserAi, setBrowserAi] = useState<{ status: BrowserAiAvailability; detail: string }>({
    status: 'unavailable',
    detail: '確認中…',
  });
  const [guideOpen, setGuideOpen] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(false);
  const [traceOpen, setTraceOpen] = useOtelDockOpen();
  // スマホのボトムシート（board / materials / mentor / otel）。制御モードで開閉する
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [whisperCount, setWhisperCount] = useState(0);
  // トレース本数（プリミティブ selector なので、本数が変わった時だけ再描画される）
  const traceCount = useSyncExternalStore(liveTracer.subscribe, () => liveTracer.getSnapshot().traces.length);
  const modeChosenRef = useRef(false);
  const newSessionKey = useCallback(
    () => `${scenario.id}:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    [scenario.id]
  );
  const sessionKeyRef = useRef<string>(`${scenario.id}:${Date.now()}`);
  // このルームの会話だけを観測・セッション管理する（再挑戦・次ステージでは前の会話のトレースもサーバーセッションも持ち越さない）
  useEffect(() => {
    liveTracer.clear();
    sessionKeyRef.current = newSessionKey();
    if (connectionModeRef.current === 'server') {
      void resetLiveMeetingSession();
    }
    return () => {
      if (connectionModeRef.current === 'server') {
        void resetLiveMeetingSession();
      }
    };
  }, [newSessionKey]);

  // ステージ入室時（事前資料を読んでいるアイドル時間）に裏でセッションを先読みし、1ターン目から差分プロトコルで応答できるようにする
  useEffect(() => {
    if (connectionMode === 'server' && serverHealth.online) {
      void warmupLiveMeetingSession(scenario, sessionKeyRef.current);
    } else if (connectionMode === 'browser_ai' && browserAi.status === 'available') {
      void warmupBrowserAiSession(scenario);
    }
  }, [connectionMode, serverHealth.online, browserAi.status, scenario]);
  const timelineEndRef = useRef<HTMLDivElement>(null);
  const [fellBack, setFellBack] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState<number>(readTtsSpeed);
  const tts = useSpeechSynthesis(ttsSpeed);
  const cycleTtsSpeed = useCallback(() => {
    setTtsSpeed((cur) => {
      const next = TTS_SPEEDS[(TTS_SPEEDS.indexOf(cur as (typeof TTS_SPEEDS)[number]) + 1) % TTS_SPEEDS.length] ?? 1.5;
      try {
        window.localStorage.setItem(TTS_SPEED_STORAGE_KEY, String(next));
      } catch {
        /* localStorage 不可でもセッション内では切替可能 */
      }
      return next;
    });
  }, []);
  const [showHints, setShowHints] = useState<boolean>(readShowHints);
  const toggleHints = useCallback(() => {
    setShowHints((v) => {
      try {
        window.localStorage.setItem(HINTS_STORAGE_KEY, String(!v));
      } catch {
        /* localStorage 不可でもセッション内では切替可能 */
      }
      return !v;
    });
  }, []);

  const meetingRef = useRef(meeting);
  meetingRef.current = meeting;
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const connectionModeRef = useRef(connectionMode);
  connectionModeRef.current = connectionMode;

  // 初期モード自動選択: サーバーオンライン → server / オフライン+ブラウザ内蔵AI可 → browser_ai / どちらも不可 → demo
  useEffect(() => {
    let active = true;
    Promise.all([checkAiServerHealth(), checkBrowserAiAvailability()]).then(([h, b]) => {
      if (!active) return;
      setServerHealth(h);
      setBrowserAi(b);
      if (modeChosenRef.current) return;
      if (h.online) setConnectionMode('server');
      else if (b.status === 'available') setConnectionMode('browser_ai');
      else {
        setConnectionMode('demo');
        setGuideOpen(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const recheckBrowserAi = useCallback(async () => {
    const b = await checkBrowserAiAvailability();
    setBrowserAi(b);
    if (b.status === 'available' && !modeChosenRef.current && connectionModeRef.current === 'demo') {
      setConnectionMode('browser_ai');
    }
  }, []);

  const {
    supported: speechSupported,
    listening,
    interimTranscript,
    error: speechError,
    toggleListening,
    stopListening,
  } = useSpeechRecognition({
    lang: 'ja-JP',
    onFinalTranscript: useCallback((chunk: string) => {
      setDraft((prev) => (prev ? `${prev} ${chunk}` : chunk));
      setUsedVoice(true);
    }, []),
  });

  // マイク録音開始時は読み上げを止める（自分の声と被らないように）
  const { cancel: cancelTts, speak: speakTts } = tts;
  useEffect(() => {
    if (listening) cancelTts();
  }, [listening, cancelTts]);

  // ④ 音声合成。trace を渡したターンは layer4.tts_speak を子Spanとして記録する（VOICEVOX / WebSpeech）
  const ttsSupported = tts.supported;
  const ttsEnabled = tts.enabled;
  const ttsEngineLabel =
    tts.engine === 'voicevox' ? 'VOICEVOX' : tts.engine === 'webspeech' ? 'WebSpeech' : 'None';
  const speakClient = useCallback(
    (text: string, expression: Expression, trust: number, trace?: SpanContext) => {
      const span = trace
        ? liveTracer.startSpan('layer4.tts_speak', {
            parent: trace,
            kind: 'CLIENT',
            attributes: {
              'fde.layer': 4,
              'fde.engine': ttsEngineLabel,
              'fde.tts_chars': text.length,
              'fde.tts_enabled': ttsSupported && ttsEnabled,
              'fde.tts_supported': ttsSupported,
            },
          })
        : null;
      try {
        speakTts(text, { seed: scenario.persona.avatarSeed, expression, trust });
        span?.end('OK');
      } catch (err) {
        span?.end('ERROR', err instanceof Error ? err.message : String(err));
        throw err;
      }
    },
    [speakTts, scenario.persona.avatarSeed, ttsSupported, ttsEnabled, ttsEngineLabel]
  );

  const showCutIn = useCallback((text: string, tone: CutIn['tone']) => {
    const key = `cut-${Date.now()}`;
    setCutIn({ key, text, tone });
    window.setTimeout(() => setCutIn((cur) => (cur?.key === key ? null : cur)), 1700);
  }, []);

  /** 信頼度の増減バッジをゲージ横へポンッと浮かせる */
  const popTrust = useCallback((delta: number) => {
    if (delta === 0) return;
    const key = `tp-${Date.now()}`;
    setTrustPop({ key, delta });
    window.setTimeout(() => setTrustPop((cur) => (cur?.key === key ? null : cur)), 1400);
  }, []);

  /** 中央ペインのクライアントヘッダー（アバター）を微揺れさせる */
  const triggerShake = useCallback(() => {
    if (reduceMotion) return;
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    setShake(false);
    window.requestAnimationFrame(() => {
      setShake(true);
      shakeTimerRef.current = window.setTimeout(() => setShake(false), 400);
    });
  }, [reduceMotion]);

  /** 事実カードがホワイトボードの枠へ着地：枠ポップ＋SE＋達成カウンター更新 */
  const handleFactLand = useCallback(
    (item: FactFlightItem) => {
      if (item.goalVerified) sfx.playPanelFanfare();
      else sfx.playPanelUnlock();
      setPopSlotIds((ids) => (ids.includes(item.slotId) ? ids : [...ids, item.slotId]));
      window.setTimeout(() => setPopSlotIds((ids) => ids.filter((id) => id !== item.slotId)), 1000);
      setShownConfirmed(countConfirmedSlots(meetingRef.current, scenario));
    },
    [scenario]
  );

  // 飛来演出がない場合（リトライ・省略時）でもカウンターを実値へ同期する
  useEffect(() => {
    if (factFlight) return;
    setShownConfirmed(countConfirmedSlots(meeting, scenario));
  }, [meeting, scenario, factFlight]);

  useEffect(
    () => () => {
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    },
    []
  );

  /** レビューを確定し、ステージ記録へ保存（ADR-0020）。クリア・終了時はサーバーセッションも必ずリセットし、裏でAI総評を生成 */
  const finishWithReview = useCallback(
    (final: LiveMeetingState) => {
      const rv = buildLiveMeetingReview(final, scenario);
      setReview(rv);
      applyLiveMeetingResult(scenario.id, { rank: rv.rank, score: rv.score, cleared: rv.cleared });
      sessionKeyRef.current = newSessionKey();
      const currentMode = connectionModeRef.current;
      if (currentMode === 'server') {
        void resetLiveMeetingSession();
      }

      const token = reviewTokenRef.current + 1;
      reviewTokenRef.current = token;
      const logPairs = exchangesRef.current
        .filter((ex) => ex.turn > 0 && ex.playerText)
        .map((ex) => ({ turn: ex.turn, playerText: ex.playerText!, clientText: ex.clientText }));
      if ((currentMode === 'server' || currentMode === 'browser_ai') && logPairs.length > 0) {
        setReviewFeedbackLoading(true);
        void fetchAsyncReviewFeedback({
          scenario,
          review: rv,
          exchanges: logPairs,
          connectionMode: currentMode,
        })
          .then((aiFeedback) => {
            if (reviewTokenRef.current !== token || !aiFeedback) return;
            setReview((cur) => (cur ? { ...cur, conversationFeedback: aiFeedback } : cur));
          })
          .finally(() => {
            if (reviewTokenRef.current === token) setReviewFeedbackLoading(false);
          });
      } else {
        setReviewFeedbackLoading(false);
      }
    },
    [scenario, applyLiveMeetingResult, newSessionKey]
  );

  /** What-If 1ターンやり直し：指定ターン直前の決定論状態へ巻き戻し、元の発話を入力欄へ戻す */
  const handleRewindToTurn = useCallback(
    (exchangeIndex: number) => {
      if (busy || mode !== 'talk') return;
      const target = exchanges[exchangeIndex];
      if (!target || target.kind !== 'turn' || !target.stateBefore) return;
      sfx.playClick();
      cancelTts();
      setMeeting(target.stateBefore);
      setPrevTrust(target.stateBefore.trust);
      setExchanges((prev) => prev.slice(0, exchangeIndex));
      setDraft(target.playerText ?? '');
      setCited(null);
      setHighlightIds([]);
      setPopSlotIds([]);
      sessionKeyRef.current = newSessionKey();
      if (connectionModeRef.current === 'server') {
        void resetLiveMeetingSession();
      }
      showCutIn('↩ タイムリープ！別表現で聞き直そう', 'good');
      window.setTimeout(() => textareaRef.current?.focus(), 60);
    },
    [busy, mode, exchanges, cancelTts, newSessionKey, showCutIn]
  );

  const pushWhisper = useCallback((w: MentorWhisper) => {
    setWhisper(w);
    setWhisperUnread(true);
    setWhisperCount((n) => n + 1);
  }, []);
  useEffect(() => {
    if (whisperOpen) setWhisperUnread(false);
  }, [whisperOpen, whisper]);

  // ---- 沈黙（ユーザーが明示的に促したときのみ） ---------------------------------------------------------
  const latest = exchanges[exchanges.length - 1];
  const atTurnLimit = meeting.status === 'ended' || meeting.turn >= scenario.maxTurns;
  // 必須論点のうち、まだ相手から根拠を聞けていないもの（ルール上、これが残ると合意に至れない）
  const ungroundedMandatoryLabels = scenario.closing.requiredTopics
    .filter((t) => t.mandatory && !isTopicGrounded(t, meeting))
    .map((t) => t.label);
  const mandatoryLabelText = ungroundedMandatoryLabels.join('」「');
  const nearTurnLimit = !atTurnLimit && meeting.turn >= scenario.maxTurns - 2;

  // 新着時は会話タイムラインの最下部へ自動スクロール
  useEffect(() => {
    timelineEndRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  }, [exchanges.length, pending, busy]);

  // 送信後・応答完了後に入力欄へフォーカスを戻す
  useEffect(() => {
    if (busy || listening || review || stamp) return;
    if (typeof window.matchMedia === 'function' && !window.matchMedia('(min-width: 1024px)').matches) return;
    const t = window.setTimeout(() => textareaRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [busy, listening, review, stamp, mode]);

  const fireSilence = useCallback(async () => {
    const current = meetingRef.current;
    setBusy(true);
    try {
      const out = await runLiveMeetingSilence({
        scenario,
        state: current,
        connectionMode: connectionModeRef.current,
      });
      setFellBack(connectionModeRef.current !== 'demo' && out.source === 'offline');
      setPrevTrust(current.trust);
      setMeeting(out.state);
      popTrust(out.state.trust - current.trust);
      setExchanges((prev) => [
        ...prev,
        {
          id: `sil-${out.state.events.length}`,
          turn: out.state.turn,
          kind: 'silence',
          playerText: null,
          cited: null,
          clientText: out.result.text,
          expression: 'neutral',
        },
      ]);
      sfx.playPanelHint();
      speakClient(out.result.text, 'neutral', out.state.trust);
    } finally {
      setBusy(false);
    }
  }, [scenario, speakClient, popTrust]);

  // ---- 通常ターン / リキャップ送信 -------------------------------------------
  const handleSend = useCallback(async () => {
    const text = `${draft}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim();
    if (!text || busy) return;
    if (listening) stopListening();
    sfx.playClick();
    const inputMode: 'voice' | 'free_text' = usedVoice ? 'voice' : 'free_text';
    const citation = cited;
    const before = meetingRef.current;
    setDraft('');
    setUsedVoice(false);
    setCited(null);
    cancelTts();
    setPending({ text, cited: citation?.text ?? null, recap: mode === 'recap' });
    setBusy(true);
    try {
      if (mode === 'recap') {
        const out = await runLiveMeetingRecap({
          scenario,
          state: before,
          recapText: text,
          inputMode,
          connectionMode: connectionModeRef.current,
        });
        setFellBack(connectionModeRef.current !== 'demo' && out.source === 'offline');
        speakClient(out.result.clientReply, out.expression, out.state.trust);
        setPrevTrust(before.trust);
        setMeeting(out.state);
        popTrust(out.state.trust - before.trust);
        setRecapCovered(out.result.coveredTopicIds);
        setRecapUngrounded(out.result.ungroundedTopicIds);
        setRecapObjections(out.result.agreed ? [] : out.result.objectionPoints);
        setExchanges((prev) => [
          ...prev,
          {
            id: `recap-${out.state.turn}`,
            turn: out.state.turn,
            kind: 'recap',
            playerText: text,
            cited: null,
            clientText: out.result.clientReply,
            expression: out.expression,
          },
        ]);
        if (out.result.agreed) {
          sfx.playStamp();
          sfx.playApprovalFanfare();
          setStamp(true);
          window.setTimeout(() => {
            setStamp(false);
            finishWithReview(out.state);
          }, 1900);
        } else {
          sfx.playBadHit();
          triggerShake();
          showCutIn(
            out.result.violatedPromises.length > 0
              ? '⚠️ 未確認の約束に異議あり！'
              : out.result.ungroundedTopicIds.length > 0
                ? '🤔 まだ聞いていない話が混ざっている…'
                : '📝 論点がまだ足りない…',
            'bad'
          );
        }
        return;
      }

      // ストリーミング中のリアルタイム表示＋1文目先行読み上げ状態
      const streamVoice = {
        started: false,
        firstSentence: '',
        firstEnded: false,
        restToSpeak: null as { text: string; expression: Expression; trust: number } | null,
      };
      setStreamingDialogue('');

      const recentExchanges = exchanges
        .filter((e) => e.playerText && e.clientText)
        .slice(-6)
        .map((e) => ({ playerText: e.playerText!, clientText: e.clientText }));

      const out = await runLiveMeetingTurn({
        scenario,
        state: before,
        utterance: text,
        inputMode,
        citedMaterialLine: citation,
        connectionMode: connectionModeRef.current,
        sessionKey: sessionKeyRef.current,
        recentExchanges,
        onDialogueStream: (partial) => {
          setStreamingDialogue(partial);
          // 1文目（句点・感嘆符・疑問符）が10文字以上で確定したら即座に先行読み上げ開始
          if (!streamVoice.started && ttsSupported && ttsEnabled) {
            const match = /^(.{8,}?[。！？])/.exec(partial);
            if (match && match[1]) {
              streamVoice.started = true;
              streamVoice.firstSentence = match[1];
              speakTts(match[1], {
                seed: scenario.persona.avatarSeed,
                expression: 'neutral',
                trust: before.trust,
                onEnd: () => {
                  streamVoice.firstEnded = true;
                  if (streamVoice.restToSpeak) {
                    const next = streamVoice.restToSpeak;
                    streamVoice.restToSpeak = null;
                    speakTts(next.text, {
                      seed: scenario.persona.avatarSeed,
                      expression: next.expression,
                      trust: next.trust,
                    });
                  }
                },
              });
            }
          }
        },
      });
      setStreamingDialogue('');
      recordDiagnosisTurn(out.classification);
      setFellBack(connectionModeRef.current !== 'demo' && out.source === 'offline');
      // 人格の誘導（案内・主導・話題フック）は liveMeetingClient 側で台詞に反映済み（ADR-0021）
      const clientText = out.clientDialogue;
      const clientExpression = out.expression;
      if (streamVoice.started && clientText.startsWith(streamVoice.firstSentence)) {
        const rest = clientText.slice(streamVoice.firstSentence.length).trim();
        if (rest) {
          if (streamVoice.firstEnded) {
            speakClient(rest, clientExpression, out.state.trust, out.trace);
          } else {
            streamVoice.restToSpeak = { text: rest, expression: clientExpression, trust: out.state.trust };
          }
        }
      } else {
        // 先行読み上げ未発火、または漏洩ガード等で差し替わった場合は確定テキストを頭から再生
        if (streamVoice.started) cancelTts();
        speakClient(clientText, clientExpression, out.state.trust, out.trace);
      }
      setPrevTrust(before.trust);
      setMeeting(out.state);
      const trustDelta = out.state.trust - before.trust;
      popTrust(trustDelta);
      setExchanges((prev) => [
        ...prev,
        {
          id: out.event.id,
          turn: out.event.turn,
          kind: 'turn',
          playerText: text,
          cited: citation?.text ?? null,
          clientText,
          expression: clientExpression,
          stateBefore: before,
        },
      ]);
      pushWhisper(out.mentorWhisper);
      if (out.source === 'llm') setServerHealth((h) => ({ ...h, online: true }));

      // メイン応答を一切ブロックせず、裏でAIメンターの詳細提案（具体的質問案＆言い換え）を非同期生成する
      const targetTurn = out.state.turn;
      whisperTurnRef.current = targetTurn;
      if (connectionModeRef.current === 'server') {
        setWhisperEnhancing(true);
        void fetchAsyncMentorHint({
          scenario,
          stateAfter: out.state,
          utterance: text,
          clientDialogue: clientText,
          fallbackWhisper: out.mentorWhisper,
          connectionMode: connectionModeRef.current,
        })
          .then((enhanced) => {
            if (whisperTurnRef.current !== targetTurn) return;
            if (enhanced) {
              setWhisper(enhanced);
              setWhisperUnread(true);
            }
          })
          .finally(() => {
            if (whisperTurnRef.current === targetTurn) {
              setWhisperEnhancing(false);
            }
          });
      } else {
        setWhisperEnhancing(false);
      }

      const ev = out.event;
      const newlyOpened = scenario.facts.filter((f) => ev.revealedFactIds.includes(f.id));
      setHighlightIds([...newlyOpened.map((f) => f.id), ...ev.verifiedFactIds]);
      window.setTimeout(() => setHighlightIds([]), 2400);

      const flightItems = planFactFlight(before, out.state, scenario);
      const goalVerified = flightItems.some((it) => it.goalVerified);
      if (flightItems.length > 0) setFactFlight({ key: `ff-${Date.now()}`, items: flightItems });

      if (ev.recoveredSlipIds.length > 0) {
        sfx.playPanelFanfare();
        showCutIn('⚡ 伏線回収！', 'good');
      } else if (out.classification.intents.includes('use_heavy_jargon') || ev.landmineIds.length > 0) {
        sfx.playBadHit();
        triggerShake();
        showCutIn(
          out.classification.intents.includes('use_heavy_jargon')
            ? '⚠️ 専門用語で戸惑い…'
            : '⚠️ 地雷を踏んだ…',
          'bad'
        );
      } else {
        if (goalVerified) showCutIn('🎯 必須論点を裏取り！', 'goal');
        else if (ev.verifiedFactIds.length > 0 && newlyOpened.length === 0) showCutIn('🔍 裏取りできた！', 'good');
        // 事実獲得のSE（パネル解放／ファンファーレ）は、カードがホワイトボードへ着地した瞬間に鳴らす
        if (trustDelta < 0) {
          sfx.playBadHit();
          triggerShake();
        } else {
          sfx.playCardImpact();
        }
      }
    } finally {
      setStreamingDialogue('');
      setPending(null);
      setBusy(false);
    }
  }, [
    draft,
    interimTranscript,
    busy,
    listening,
    stopListening,
    usedVoice,
    cited,
    exchanges,
    mode,
    scenario,
    showCutIn,
    popTrust,
    triggerShake,
    pushWhisper,
    cancelTts,
    speakTts,
    ttsSupported,
    ttsEnabled,
    speakClient,
    finishWithReview,
  ]);

  const handleWait = () => {
    if (busy || atTurnLimit || mode !== 'talk' || meeting.turn < 1) return;
    sfx.playClick();
    void fireSilence();
  };

  /** 質問ヒント／お手本台本の一言例を入力欄へ入れる（送信はしない。PCサイドパネル時は開いたままにする） */
  const handlePickSample = (text: string, keepOpen = false) => {
    setDraft(text);
    setUsedVoice(false);
    if (!keepOpen) setScriptOpen(false);
    setSheetId(null);
    textareaRef.current?.focus();
  };

  const handleCite = (line: CitedMaterialLine) => {
    setCited(line);
    setSheetId(null);
    textareaRef.current?.focus();
  };

  const handleRetry = () => {
    sfx.playClick();
    const fresh = createInitialLiveMeetingState(scenario);
    setMeeting(fresh);
    setPrevTrust(fresh.trust);
    setExchanges([
      {
        id: 'opening',
        turn: 0,
        kind: 'opening',
        playerText: null,
        cited: null,
        clientText: scenario.openingStatement,
        expression: 'neutral',
      },
    ]);
    setWhisper(null);
    setWhisperUnread(false);
    setWhisperOpen(false);
    setWhisperEnhancing(false);
    whisperTurnRef.current = 0;
    setReviewFeedbackLoading(false);
    reviewTokenRef.current += 1;
    setWhisperCount(0);
    setSheetId(null);
    setHighlightIds([]);
    setFactFlight(null);
    setPopSlotIds([]);
    setTrustPop(null);
    setShake(false);
    setShownConfirmed(countConfirmedSlots(fresh, scenario));
    setCited(null);
    setDraft('');
    setMode('talk');
    setRecapCovered([]);
    setRecapObjections([]);
    setRecapUngrounded([]);
    setReview(null);
    setStamp(false);
    setPending(null);
    setFellBack(false);
    cancelTts();
  };

  const handleEndWithoutAgreement = () => {
    if (busy) return;
    sfx.playClick();
    cancelTts();
    const ended = endMeetingWithoutAgreement(meetingRef.current);
    setMeeting(ended);
    finishWithReview(ended);
  };

  /** 案2: 「最後の1球（うっかり確認）」の3択切り返しを処理 */
  const handlePickFinalCheck = (option: FinalCheckOption) => {
    if (busy) return;
    cancelTts();
    const res = applyFinalCheckOption(meetingRef.current, option, scenario);
    meetingRef.current = res.state;
    setMeeting(res.state);
    setExchanges((prev) => [
      ...prev,
      {
        id: `fc-${Date.now()}`,
        turn: res.state.turn,
        playerText: option.label,
        cited: null,
        clientText: res.clientReply,
        expression: option.expression,
        kind: 'recap',
      },
    ]);
    popTrust(res.event.trustDelta);
    speakClient(res.clientReply, option.expression, res.state.trust);

    if (!res.agreed) {
      sfx.playBadHit();
      triggerShake();
      setFinalCheckTriedIds((ids) => (ids.includes(option.id) ? ids : [...ids, option.id]));
      setFinalCheckFeedback({ tone: 'bad', text: res.feedback });
      return;
    }

    sfx.playPanelFanfare();
    setFinalCheckFeedback({ tone: 'ok', text: res.feedback });
    showCutIn(
      option.grade === 'good' ? '🤝 合意成立！ナイスな締め！' : '🤝 条件つきで合意成立！',
      'goal'
    );
    window.setTimeout(() => {
      finishWithReview(res.state);
    }, 1100);
  };

  const handleNextStage = () => {
    if (!nextScenario) return;
    sfx.playClick();
    cancelTts();
    startLiveMeeting(nextScenario.id);
  };

  const handleToTitle = () => {
    sfx.playClick();
    cancelTts();
    returnToTitle();
  };

  const openSlips = meeting.slips
    .filter((s) => s.status === 'open')
    .map((rec) => {
      const slip = scenario.slips.find((x) => x.id === rec.slipId);
      if (!slip) return null;
      const remaining = Math.max(0, slip.recoveryWindowTurns - (meeting.turn - rec.firedAtTurn));
      return { slip, remaining, total: slip.recoveryWindowTurns };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  // 「聞けた事実（開示）＋裏取り済み」の合計。増えるたびにボードタブがバウンスする
  const boardGainCount = buildLiveBoard(meeting, scenario).reduce(
    (n, slot) => n + slot.facts.filter((f) => f.revealed).length + slot.facts.filter((f) => f.evidence === 'verified').length,
    0
  );
  const canSend = (draft.trim() || interimTranscript.trim()) && !busy && !(mode === 'talk' && atTurnLimit);
  const trustLow = meeting.trust <= 30;
  const playerUtterances = meeting.events.filter((e) => e.kind === 'turn').map((e) => e.utterance);

  const renderTimeline = (otelOpen: boolean, onOpenOtel: () => void) => (
    <>
              {exchanges.map((e, idx) => (
                <div key={e.id} className="space-y-3">
                  {e.playerText && (
                    <div className="flex justify-end">
                      <div className="max-w-[92%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-sky/50 px-3 py-2 sm:px-4 sm:py-2.5 space-y-0.5 sm:space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-black text-ink-muted">
                          <span>{e.kind === 'recap' ? 'あなたのまとめ' : 'あなた（FDE）'}</span>
                          {e.kind === 'turn' && e.stateBefore && !busy && mode === 'talk' && (
                            <button
                              type="button"
                              data-whatif-rewind={e.turn}
                              onClick={() => handleRewindToTurn(idx)}
                              className="px-1.5 py-0.5 rounded-full border border-ink/50 bg-white/85 hover:bg-sticky-yellow text-[10px] font-black text-ink leading-none transition-colors"
                              title="このターンの直前に戻って別の言い方で試す（What-If）"
                            >
                              ↩ 別表現で試す
                            </button>
                          )}
                        </div>
                        {e.cited && (
                          <div className="text-[10px] sm:text-[11px] font-bold text-ink/70 inline-flex items-center gap-1">
                            <Quote className="w-3 h-3" />
                            引用: {e.cited}
                          </div>
                        )}
                        <p className="text-xs sm:text-base font-bold text-ink leading-snug sm:leading-relaxed whitespace-pre-wrap">
                          {e.playerText}
                        </p>
                      </div>
                    </div>
                  )}
                  {e.kind === 'silence' && (
                    <div className="text-center text-[11px] font-black text-ink-muted">…（続きを促した）…</div>
                  )}
                  <div
                    data-live-latest-client={idx === exchanges.length - 1 ? 'true' : undefined}
                    className="rounded-2xl rounded-tl-sm border-2 sm:border-[3px] border-ink bg-white px-3 py-2 sm:px-4 sm:py-3.5 space-y-1 sm:space-y-1.5 shadow-pop-sm"
                  >
                    <div className="text-[11px] sm:text-xs font-black text-ink">{scenario.persona.name}</div>
                    <p className="text-sm sm:text-lg font-bold text-ink leading-snug sm:leading-relaxed whitespace-pre-wrap">
                      「<GlossaryText text={e.clientText} caseId={null} oncePerBlock />」
                    </p>
                  </div>
                </div>
              ))}
              {pending && (
                <div className="flex justify-end">
                  <div className="max-w-[90%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-sky/50 px-4 py-2.5 space-y-1">
                    <div className="text-[11px] font-black text-ink-muted">
                      {pending.recap ? 'あなたのまとめ' : 'あなた（FDE）'}
                    </div>
                    {pending.cited && (
                      <div className="text-[11px] font-bold text-ink/70 inline-flex items-center gap-1">
                        <Quote className="w-3 h-3" />
                        引用: {pending.cited}
                      </div>
                    )}
                    <p className="text-sm sm:text-base font-bold text-ink leading-relaxed whitespace-pre-wrap">{pending.text}</p>
                  </div>
                </div>
              )}
              {busy && (
                <div className="rounded-2xl rounded-tl-sm border-2 sm:border-[3px] border-ink bg-white px-3 py-2.5 sm:px-4 sm:py-3.5 space-y-1.5 shadow-pop-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-black text-ink">{scenario.persona.name}</div>
                    {streamingDialogue && (
                      <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 border border-emerald-400 rounded-full px-2 py-0.5">
                        LIVE応答中…
                      </span>
                    )}
                  </div>
                  {streamingDialogue ? (
                    <p
                      data-streaming-dialogue="true"
                      className="text-sm sm:text-base font-bold text-ink leading-relaxed whitespace-pre-wrap"
                    >
                      「{streamingDialogue}
                      <span className="inline-block w-1.5 h-4 ml-0.5 align-middle bg-ink/70 animate-pulse" />
                    </p>
                  ) : (
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-ink">
                      <span className="inline-flex gap-1 shrink-0">
                        <span className="w-2 h-2 rounded-full bg-ink animate-bounce" />
                        <span className="w-2 h-2 rounded-full bg-ink animate-bounce" style={{ animationDelay: '120ms' }} />
                        <span className="w-2 h-2 rounded-full bg-ink animate-bounce" style={{ animationDelay: '240ms' }} />
                      </span>
                      <span>
                        {pending
                          ? scenario.persona.techLiteracy === 'high'
                            ? '「なるほど、少し整理しますね……」'
                            : '「えっと、少々お待ちくださいね……」'
                          : '考えています…'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-end pt-0.5">
                    <LivePipelineMini
                      dockOpen={otelOpen}
                      onOpenDock={onOpenOtel}
                    />
                  </div>
                </div>
              )}

              {/* ポロッと伏線カード */}
              <AnimatePresence>
                {mode === 'talk' &&
                  openSlips.map(({ slip, remaining, total }) => (
                    <motion.button
                      key={slip.id}
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, boxShadow: ['0 0 0 0px #facc15', '0 0 0 4px #facc15', '0 0 0 0px #facc15'] }}
                      transition={{ boxShadow: { repeat: Infinity, duration: 1.8 } }}
                      exit={{ opacity: 0 }}
                      onClick={() => {
                        sfx.playClick();
                        handleCite({ lineId: `slip:${slip.id}`, text: slip.text });
                      }}
                      className="w-full text-left rounded-2xl border-[3px] border-ink bg-sticky-yellow px-3.5 py-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-black text-ink">
                        <span>✨ ポロッと一言（クリックで引用して掘り下げ）</span>
                        <span className="font-mono">回収猶予 あと{remaining}往復</span>
                      </div>
                      <p className="text-sm font-bold text-ink">「{slip.text}」</p>
                      <div className="flex gap-1">
                        {Array.from({ length: total }).map((_, i) => (
                          <span
                            key={i}
                            className={`h-2 flex-1 rounded-full border border-ink ${i < remaining ? 'bg-ink' : 'bg-white/60'}`}
                          />
                        ))}
                      </div>
                    </motion.button>
                  ))}
              </AnimatePresence>

              {/* ゴール枠がすべて揃ったときの「最後の確認へ進む」案内バナー */}
              {mode === 'talk' &&
                !busy &&
                meeting.turn >= 1 &&
                buildLiveBoard(meeting, scenario)
                  .filter((s) => s.goal)
                  .every((s) => s.status !== 'unconfirmed') && (
                  <div className="rounded-2xl border-2 border-ink bg-sticky-mint/60 p-3 flex flex-wrap items-center justify-between gap-2 shadow-pop-sm">
                    <div className="text-xs sm:text-sm font-black text-ink">
                      ✨ 聞くべきポイントが揃いました！このまま最後の確認へ進めます
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setMode('recap');
                      }}
                      className="btn-pop px-3.5 py-2 rounded-xl bg-sticky-yellow text-xs sm:text-sm font-black text-ink shrink-0"
                    >
                      🎯 最後の確認へ進む →
                    </button>
                  </div>
                )}

              {/* 締めモード：案2「相手の最後の1球（うっかり確認）」＋スキップ可（未定義時は従来リキャップ） */}
              {mode === 'recap' && (
                scenario.closing.finalCheck ? (
                  <div
                    data-final-check="true"
                    className="rounded-2xl border-[3px] border-ink bg-sticky-yellow/35 p-3 sm:p-4 space-y-2.5 shadow-pop-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-black text-ink">
                        🎯 最後のひと押し確認（ひとこと返して合意しよう！）
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleEndWithoutAgreement}
                        className="btn-pop px-2.5 py-1 rounded-lg bg-white text-[11px] font-black text-ink shrink-0"
                      >
                        ⏭️ スキップして総評へ
                      </button>
                    </div>

                    <div className="rounded-xl border-2 border-ink bg-white px-3 py-2 space-y-1">
                      <div className="text-[11px] font-black text-accent-primary">
                        {scenario.persona.name}からの確認
                      </div>
                      <p className="text-xs sm:text-sm font-black text-ink leading-relaxed">
                        「{scenario.closing.finalCheck.clientPrompt}」
                      </p>
                    </div>

                    {finalCheckFeedback && (
                      <div
                        className={`rounded-xl border-2 border-ink px-3 py-2 text-xs font-black text-ink ${
                          finalCheckFeedback.tone === 'bad' ? 'bg-sticky-coral/60' : 'bg-sticky-mint/70'
                        }`}
                      >
                        {finalCheckFeedback.tone === 'bad' ? '⚠️ ' : '✅ '}
                        {finalCheckFeedback.text}
                        {finalCheckFeedback.tone === 'bad' && '（別の切り返しで言い直してみよう！）'}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      {scenario.closing.finalCheck.options.map((opt) => {
                        const tried = finalCheckTriedIds.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={busy || tried}
                            data-final-check-option={opt.id}
                            onClick={() => handlePickFinalCheck(opt)}
                            className={`btn-pop w-full text-left min-h-[44px] rounded-xl border-2 border-ink px-3 py-2 text-xs sm:text-sm font-bold leading-snug ${
                              tried
                                ? 'bg-board-subtle text-ink-muted line-through opacity-60'
                                : 'bg-white text-ink hover:bg-sticky-sky/30'
                            }`}
                          >
                            🗣️ 「{opt.label}」
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] font-bold text-ink-muted">
                      ※ 自分の言葉でまとめて返したい場合は、下の入力欄（音声／テキスト）からもそのまま送れます。
                    </p>
                  </div>
                ) : (
                <div className="rounded-2xl border-2 border-dashed border-ink bg-sticky-yellow/30 p-3 space-y-2">
                  <div className="text-sm font-black text-ink">
                    📝 口頭リキャップ合意：{scenario.closing.requiredTopics.length}観点のうち{scenario.closing.passTopicCount}つ以上（必須は全部）を、今日聞いた事実に沿ってまとめよう
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.closing.requiredTopics.map((t) => (
                      <span
                        key={t.id}
                        title={t.description}
                        className={`px-2.5 py-1 rounded-full border-2 border-ink text-xs font-black ${
                          recapCovered.includes(t.id)
                            ? 'bg-sticky-mint'
                            : recapUngrounded.includes(t.id)
                              ? 'bg-sticky-coral/60'
                              : 'bg-white'
                        }`}
                      >
                        {recapCovered.includes(t.id) ? '✓ ' : recapUngrounded.includes(t.id) ? '？ ' : ''}
                        {t.label}
                        {t.mandatory && <span className="ml-1 text-[10px] text-accent-danger">必須</span>}
                      </span>
                    ))}
                  </div>
                  {recapObjections.length > 0 && (
                    <ul className="text-xs font-bold text-accent-danger space-y-0.5">
                      {recapObjections.map((o, i) => (
                        <li key={i}>・{o}</li>
                      ))}
                    </ul>
                  )}
                  {(meeting.recapAttempts > 0 || atTurnLimit) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span
                        className={`text-[11px] font-bold ${
                          atTurnLimit && ungroundedMandatoryLabels.length > 0 ? 'text-accent-danger' : 'text-ink-muted'
                        }`}
                      >
                        {atTurnLimit && ungroundedMandatoryLabels.length > 0
                          ? `必須項目（「${mandatoryLabelText}」）が未確認のため今回は合意に至れません。未確認のまま終える理由を整理して終了してください。`
                          : '聞けていないことは、まとめに入れず「次回確認」に回して構いません。'}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleEndWithoutAgreement}
                        className="px-2.5 py-1 rounded-lg bg-white border-2 border-ink/50 text-[11px] font-black text-ink hover:bg-sticky-rose/40 disabled:opacity-40"
                      >
                        🚪 合意せずに商談を終える
                      </button>
                    </div>
                  )}
                </div>
                )
              )}

              {/* 自動スクロールの終端（締めモードでは観点チップと異議まで見せる） */}
              <div ref={timelineEndRef} />
    </>
  );

  const inputStatus = (
    <>
              {cited && (
                <div className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-full bg-sticky-yellow border-2 border-ink text-xs font-black text-ink">
                  <span className="truncate">📄 引用: {cited.text}</span>
                  <button type="button" aria-label="引用を外す" onClick={() => setCited(null)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {speechError && (
                <div className="text-[11px] font-bold text-accent-danger bg-rose-50 border border-accent-danger/40 rounded-lg px-2.5 py-1">
                  {speechError}
                </div>
              )}
              {listening && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 border-2 border-accent-danger px-3 py-1.5 text-xs font-black text-accent-danger">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-danger opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-danger" />
                  </span>
                  <span className="truncate">
                    {interimTranscript ? `🎙️ 認識中: 「${interimTranscript}」` : '🎙️ 録音中… 話しかけてください'}
                  </span>
                </div>
              )}
    </>
  );

  const limitNotices = (
    <>
              {mode === 'talk' && nearTurnLimit && ungroundedMandatoryLabels.length > 0 && (
                <div className="rounded-xl bg-sticky-coral/40 border-2 border-ink px-3 py-2 text-xs font-black text-ink">
                  ⚠️ 必須の確認項目（「{mandatoryLabelText}」）がまだ聞けていません。残りの往復で確認しましょう。
                </div>
              )}
              {mode === 'talk' && atTurnLimit && (
                <div className="rounded-xl bg-sticky-yellow/80 border-2 border-ink px-3 py-2 text-xs font-black text-ink">
                  商談時間いっぱいです。「📝 今日の整理・合意へ進む」で口頭リキャップに入りましょう。
                  {ungroundedMandatoryLabels.length > 0 &&
                    `（必須項目「${mandatoryLabelText}」が未確認のため、今回は合意に至れません。）`}
                </div>
              )}
    </>
  );

  const overlays = (
    <>
      {/* カットインフラッシュ（スマホヘッダー被りを避け画面中央寄りに表示＋スパーク演出） */}
      <AnimatePresence>
        {cutIn && (
          <motion.div
            key={cutIn.key}
            initial={{ opacity: 0, scale: 0.78, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.06, y: -20 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="pointer-events-none fixed inset-x-0 top-1/3 lg:top-24 z-50 flex justify-center px-4"
          >
            <div className="relative">
              {[-1, 1, -0.6, 0.6].map((dir, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className={`pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-sm border border-ink ${
                    i % 2 === 0 ? 'bg-sticky-yellow' : 'bg-sticky-mint'
                  }`}
                  initial={{ x: 0, y: 0, scale: 0.5, opacity: 1 }}
                  animate={{
                    x: dir * (70 + i * 18),
                    y: (i < 2 ? -1 : 1) * (32 + i * 8),
                    scale: [0.8, 1.2, 0.2],
                    opacity: [1, 1, 0],
                    rotate: dir * 110,
                  }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                />
              ))}
              <div
                className={`relative max-w-full text-center px-6 py-2.5 rounded-2xl border-[3px] border-ink shadow-pop-lg font-black text-lg sm:text-xl -rotate-1 ${CUTIN_TONE_STYLE[cutIn.tone]}`}
              >
                {cutIn.text}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 事実カード飛来（相手の吹き出し → ホワイトボード枠） */}
      {factFlight && (
        <FactFlyOverlay plan={factFlight} onLand={handleFactLand} onDone={() => setFactFlight(null)} />
      )}

      {/* 合意メモ確定スタンプ（衝撃波リング＋紙ふぶき＋微振動） */}
      <AnimatePresence>
        {stamp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, x: [0, -5, 5, -3, 3, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 pointer-events-none"
          >
            <motion.div
              aria-hidden
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="absolute w-44 h-44 rounded-full border-[6px] border-sticky-yellow"
            />
            {[
              { x: -130, y: -85, r: -45, cls: 'bg-sticky-yellow' },
              { x: 135, y: -78, r: 40, cls: 'bg-sticky-mint' },
              { x: -145, y: 45, r: -80, cls: 'bg-sticky-sky' },
              { x: 145, y: 52, r: 75, cls: 'bg-sticky-coral' },
              { x: -55, y: -115, r: 25, cls: 'bg-sticky-lavender' },
              { x: 65, y: 105, r: -30, cls: 'bg-sticky-yellow' },
            ].map((p, idx) => (
              <motion.span
                key={idx}
                aria-hidden
                className={`absolute w-3.5 h-3.5 rounded-sm border-2 border-ink ${p.cls}`}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.x,
                  y: p.y,
                  scale: [0.6, 1.25, 0.2],
                  opacity: [1, 1, 0],
                  rotate: p.r * 2,
                }}
                transition={{ duration: 0.7, delay: 0.06, ease: 'easeOut' }}
              />
            ))}
            <motion.div
              initial={{ scale: 2.4, rotate: -16, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className="relative px-8 py-4 rounded-3xl border-[6px] border-accent-danger bg-white text-accent-danger text-3xl sm:text-5xl font-black shadow-pop-lg"
            >
              🤝 合意メモ確定！
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {guideOpen && (
          <BrowserAiGuideModal
            status={browserAi.status}
            detail={browserAi.detail}
            onClose={() => setGuideOpen(false)}
            onRecheck={recheckBrowserAi}
            onUseDemo={() => {
              modeChosenRef.current = true;
              setConnectionMode('demo');
              setFellBack(false);
              setGuideOpen(false);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {scriptOpen && (
          <TalkScriptModal scenario={scenario} onPick={handlePickSample} onClose={() => setScriptOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );

  const desktopLayout = (
    <div className="relative flex flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* 上部バー */}
      <div className="shrink-0 bg-board-manila/95 border-b-2 border-ink px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ink text-sticky-yellow border-2 border-ink text-xs font-black shrink-0">
            🎙️ <span className="font-mono">{scenario.stage.code}</span>
            {scenario.stage.label}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 border-ink text-xs font-extrabold ${
              serverHealth.online ? 'bg-sticky-mint text-ink' : 'bg-sticky-coral/60 text-ink'
            }`}
            title={serverHealth.online ? 'AIサーバーに接続できます' : 'AIサーバー未起動（npm run play:stable で起動）'}
          >
            {serverHealth.online ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-accent-success" />
                AIサーバー稼働中{serverHealth.engine ? ` (${serverHealth.engine})` : ''}
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-accent-danger" />
                AIサーバー未起動
              </>
            )}
          </span>
          <div className="inline-flex rounded-xl border-2 border-ink overflow-hidden text-xs font-black">
            {(
              [
                { id: 'server', label: '⚡ AIサーバー連携', on: 'bg-sticky-mint' },
                { id: 'browser_ai', label: '🌐 ブラウザ内蔵AI', on: 'bg-sticky-sky' },
                { id: 'demo', label: '🧪 デモ応答（AIなし）', on: 'bg-sticky-yellow' },
              ] as const
            ).map((m, i) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={connectionMode === m.id}
                onClick={() => {
                  sfx.playClick();
                  modeChosenRef.current = true;
                  setConnectionMode(m.id);
                  setFellBack(false);
                  if (m.id === 'browser_ai' && browserAi.status !== 'available') setGuideOpen(true);
                }}
                className={`px-2.5 py-1 ${i > 0 ? 'border-l-2 border-ink' : ''} ${
                  connectionMode === m.id ? `${m.on} text-ink` : 'bg-white text-ink-muted'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setGuideOpen(true);
            }}
            className="btn-pop px-2.5 py-1 rounded-xl bg-white font-black text-xs text-ink"
          >
            ❓ ガイド
          </button>
          <button
            type="button"
            disabled={!tts.supported}
            onClick={() => {
              sfx.playClick();
              tts.toggleEnabled();
            }}
            title={tts.supported ? undefined : 'このブラウザは音声読み上げ非対応です'}
            className="btn-pop px-2.5 py-1 rounded-xl bg-white font-black text-xs text-ink disabled:opacity-40"
          >
            🔊 音声 {tts.supported && tts.enabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            disabled={!tts.supported}
            onClick={() => {
              sfx.playClick();
              cycleTtsSpeed();
            }}
            title="読み上げ速度（クリックで 1.0x → 1.5x → 2.0x → 2.5x → 3.0x）"
            aria-label={`読み上げ速度 ${ttsSpeed}倍`}
            className="btn-pop px-2.5 py-1 rounded-xl bg-white font-black text-xs text-ink font-mono disabled:opacity-40"
          >
            {ttsSpeed.toFixed(1)}x
          </button>
          {tts.speaking && (
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                tts.cancel();
              }}
              className="btn-pop px-2.5 py-1 rounded-xl bg-accent-danger text-white font-black text-xs"
            >
              ⏹ 停止
            </button>
          )}
          <OtelDockToggle open={traceOpen} onClick={() => { sfx.playClick(); setTraceOpen((v) => !v); }} />
          <span className="hidden 2xl:inline text-xs font-extrabold text-ink-muted truncate">
            {scenario.companyName}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!review && mode === 'talk' && (
            <button
              type="button"
              disabled={busy || meeting.turn < 1}
              onClick={() => {
                sfx.playClick();
                setMode('recap');
              }}
              className="btn-pop px-3 py-1.5 rounded-xl bg-sticky-yellow font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1.5 disabled:opacity-40"
              title={meeting.turn < 1 ? '少し話を聞いてから締めましょう' : undefined}
            >
              <span>📝 今日の整理・合意へ進む</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {!review && mode === 'recap' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                sfx.playClick();
                setMode('talk');
              }}
              className="btn-pop px-3 py-1.5 rounded-xl bg-sticky-sky font-black text-xs sm:text-sm text-ink"
            >
              ↩ 商談に戻る
            </button>
          )}
          <button
            type="button"
            onClick={handleToTitle}
            className="btn-pop px-2.5 py-1.5 rounded-xl bg-board-subtle font-black text-xs text-ink"
          >
            案件ボードへ戻る
          </button>
        </div>
      </div>

      {fellBack && (
        <div className="shrink-0 px-4 py-1 bg-sticky-coral/40 border-b border-ink/40 text-[11px] font-bold text-ink">
          {connectionMode === 'server' ? (
            <>
              AIサーバー未接続のためデモ応答で返しました（<code>npm run play:stable</code> で起動
              {browserAi.status === 'available' ? '、または「🌐 ブラウザ内蔵AI」に切替' : ''}）
            </>
          ) : (
            'ブラウザ内蔵AIの生成に失敗したためデモ応答で返しました'
          )}
        </div>
      )}


      {review ? (
        <ReviewView
          review={review}
          scenario={scenario}
          nextScenario={nextScenario}
          feedbackLoading={reviewFeedbackLoading}
          onRetry={handleRetry}
          onNext={handleNextStage}
          onTitle={handleToTitle}
        />
      ) : (
        <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 max-w-[1920px] w-full mx-auto">
          {/* 左ペイン：前提・事前共有資料 */}
          <div className="lg:col-span-3 xl:col-span-2 flex flex-col lg:min-h-0 gap-2">
            <button
              type="button"
              aria-expanded={leftOpen}
              onClick={() => {
                sfx.playClick();
                setLeftOpen((v) => !v);
              }}
              className="lg:hidden btn-pop px-3 py-2 rounded-xl bg-board-manila font-black text-sm text-ink"
            >
              📌 前提・事前資料を{leftOpen ? '閉じる' : '開く'}
            </button>
            <div className={`${leftOpen ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-1 lg:min-h-0 max-h-[60vh] lg:max-h-none`}>
              <MaterialsPane scenario={scenario} cited={cited} onCite={handleCite} />
            </div>
          </div>

          {/* 中央ペイン：会話タイムライン */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col lg:min-h-0 gap-2.5">
            {/* クライアントヘッダー */}
            <div className="shrink-0 rounded-2xl border-2 border-ink bg-board-surface shadow-pop-sm p-3 flex items-center gap-3">
              <div className={shake ? 'animate-shake-hit' : ''}>
                <CharacterAvatar character={character} expression={latest?.expression ?? 'neutral'} size="lg" speaking={busy} />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-black text-ink">{scenario.persona.name}</span>
                  <span className="text-xs font-bold text-ink-muted">{scenario.persona.title}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {scenario.guidance?.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-sticky-mint/60 border border-ink/40 text-[11px] font-black text-ink">
                      {scenario.guidance.badge}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-sticky-sky/60 border border-ink/40 text-[11px] font-black text-ink">
                    {LITERACY_LABEL[scenario.persona.techLiteracy]}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-ink/30 text-[11px] font-mono font-black text-ink-muted">
                    往復 {meeting.turn}/{scenario.maxTurns}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black text-ink-muted shrink-0">信頼</span>
                  <TrustDotMeter
                    value={meeting.trust}
                    previousValue={prevTrust}
                    animateKey={meeting.events.length}
                    compact
                  />
                  <span className={`text-xs font-mono font-black ${trustLow ? 'text-accent-danger' : 'text-ink'}`}>
                    {meeting.trust}
                  </span>
                  <span className="relative inline-block h-0 w-0">
                    <AnimatePresence>
                      {trustPop && (
                        <motion.span
                          key={trustPop.key}
                          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.4 }}
                          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: -18, scale: 1 }}
                          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -34, scale: 0.9 }}
                          transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                          className={`pointer-events-none absolute -top-2 left-1 z-10 whitespace-nowrap rounded-full border-2 border-ink px-2 py-0.5 font-mono text-sm font-black text-ink shadow-pop-sm ${
                            trustPop.delta > 0 ? 'bg-sticky-mint' : 'bg-sticky-rose'
                          }`}
                        >
                          {trustPop.delta > 0 ? `+${trustPop.delta}` : `−${Math.abs(trustPop.delta)}`}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </div>
              </div>
            </div>

            {/* 会話タイムライン（純粋な会話ログ。コーチングは右ペインのメンター囁き） */}
            <div className="flex-1 lg:min-h-0 overflow-y-auto rounded-2xl border-2 border-ink bg-board-surface p-3 sm:p-4 space-y-3 shadow-pop-sm">
              {renderTimeline(traceOpen, () => {
                sfx.playClick();
                setTraceOpen(true);
              })}
            </div>

            {/* 入力ドック */}
            <div className="shrink-0 rounded-2xl border-2 border-ink bg-board-manila p-3 space-y-2 shadow-pop-sm">
              {mode === 'talk' && !busy && meeting.turn >= 1 && !atTurnLimit && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleWait}
                    className="px-2 py-0.5 rounded-full bg-white border border-ink/50 text-[11px] font-extrabold text-ink hover:bg-sticky-yellow"
                  >
                    💬 続きを促す（相手に話してもらう）
                  </button>
                </div>
              )}

              {inputStatus}
              {limitNotices}

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    sfx.playClick();
                    cancelTts();
                    toggleListening();
                  }}
                  title={speechSupported ? (listening ? '音声入力を停止' : 'マイクで話しかける') : 'このブラウザは音声認識非対応です'}
                  className={`shrink-0 h-14 w-14 rounded-2xl border-2 border-ink flex items-center justify-center transition shadow-pop-sm ${
                    listening
                      ? 'bg-accent-danger text-white animate-pulse'
                      : speechSupported
                        ? 'bg-sticky-yellow hover:bg-amber-300 text-ink'
                        : 'bg-board-subtle text-ink-muted'
                  }`}
                >
                  {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={draft}
                  disabled={busy || (mode === 'talk' && atTurnLimit)}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setUsedVoice(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder={
                    mode === 'recap'
                      ? '今日のまとめを、相手に話すように入力（観点は上のチップ／Enterで送信）'
                      : '🎙️ マイクで話すか入力（Enterで送信 / Shift+Enterで改行）'
                  }
                  className="flex-1 resize-none rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-bold text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent-primary"
                />
                <button
                  type="button"
                  disabled={!canSend}
                  onClick={() => void handleSend()}
                  className="btn-pop shrink-0 h-14 px-4 rounded-2xl bg-ink text-sticky-yellow disabled:opacity-40 disabled:cursor-not-allowed font-black text-sm inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{mode === 'recap' ? '合意を提案' : '話す'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 右1ペイン：ホワイトボード常時表示（lg〜xl未満では下部にメンター折りたたみも配置） */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col min-h-[320px] lg:min-h-0 rounded-2xl border-2 border-ink bg-board-surface shadow-pop-sm overflow-hidden">
            <div className="shrink-0 px-3 py-2 border-b-2 border-ink bg-board-manila font-black text-sm text-ink flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" />
              ライブホワイトボード
              <motion.span
                key={shownConfirmed}
                initial={reduceMotion ? false : { scale: 1.6, rotate: -6 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 14 }}
                className="ml-auto shrink-0 rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5 font-mono text-[11px] font-black text-ink shadow-pop-sm"
                aria-label={`確認済み ${shownConfirmed} / ${LIVE_BOARD_SLOT_COUNT}`}
              >
                確認済み {shownConfirmed} / {LIVE_BOARD_SLOT_COUNT}
              </motion.span>
            </div>
            {showHints && (scenario.talkScript?.length ?? 0) > 0 && (
              <button
                type="button"
                data-talk-script-open="true"
                onClick={() => {
                  sfx.playClick();
                  setScriptOpen(true);
                }}
                className="btn-pop shrink-0 w-full px-3 py-1.5 border-b-2 border-ink bg-sticky-sky text-xs font-black text-ink inline-flex items-center justify-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                📖 お手本トーク台本（進め方ガイド）
              </button>
            )}
            <div data-whiteboard-target="true" className="flex-1 min-h-0 overflow-y-auto p-3">
              <WhiteboardPane
                scenario={scenario}
                state={meeting}
                highlightIds={highlightIds}
                popSlotIds={popSlotIds}
                showHints={showHints}
                onPickSample={handlePickSample}
              />
            </div>
            <div className="xl:hidden shrink-0 border-t-2 border-ink flex flex-col min-h-0">
              <button
                type="button"
                aria-expanded={whisperOpen}
                onClick={() => {
                  sfx.playClick();
                  setWhisperOpen((v) => !v);
                  setWhisperUnread(false);
                }}
                className="relative shrink-0 w-full px-3 py-2 bg-board-manila hover:bg-white/60 text-sm font-black text-ink inline-flex items-center gap-1.5"
              >
                <Lightbulb className="w-4 h-4" />
                💡 メンター囁き（印象・言い換え・クセ補正・ヒント）
                {whisperEnhancing && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-primary shrink-0" />
                )}
                <span className="ml-auto text-xs">{whisperOpen ? '▼' : '▲'}</span>
                {whisperUnread && !whisperOpen && (
                  <span className="absolute top-1.5 right-7 h-2.5 w-2.5 rounded-full bg-accent-danger border border-white" />
                )}
              </button>
              {whisperOpen && (
                <div className="max-h-[44%] lg:max-h-[44vh] overflow-y-auto p-3 border-t-2 border-ink/30">
                  <WhisperPane
                    whisper={whisper}
                    playerUtterances={playerUtterances}
                    showHints={showHints}
                    onToggleHints={toggleHints}
                    onPickSample={(t) => handlePickSample(t, true)}
                    enhancing={whisperEnhancing}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 右2ペイン（xl以上）：💡 メンター囁き 常時表示カラム */}
          <div className="hidden xl:flex xl:col-span-3 flex-col min-h-0 rounded-2xl border-2 border-ink bg-board-surface shadow-pop-sm overflow-hidden">
            <div className="shrink-0 px-3 py-2 border-b-2 border-ink bg-board-manila font-black text-sm text-ink flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 shrink-0" />
              <span>💡 メンター囁き</span>
              {whisperEnhancing && (
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-sticky-sky border border-ink px-2 py-0.5 text-[10px] font-black text-ink">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  分析中…
                </span>
              )}
              {!whisperEnhancing && whisper?.enhancedByAi && (
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-sticky-mint border border-ink px-2 py-0.5 text-[10px] font-black text-ink">
                  ✨ AI更新済
                </span>
              )}
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto p-3">
              <WhisperPane
                whisper={whisper}
                playerUtterances={playerUtterances}
                showHints={showHints}
                onToggleHints={toggleHints}
                onPickSample={(t) => handlePickSample(t, true)}
                enhancing={whisperEnhancing}
              />
            </div>
          </div>
        </div>
      )}
      {traceOpen && (
        <OtelBottomDock
          onClose={() => setTraceOpen(false)}
          scenario={scenario}
          exchanges={exchanges}
          connectionMode={connectionMode}
        />
      )}
      <footer className="shrink-0 pt-1 border-t border-dashed border-ink/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
        <span>
          <span className="font-extrabold text-ink">{APP_META.title}</span>{' '}
          <span className="font-mono">{APP_META.version}</span>
        </span>
        <a
          href="https://github.com/eretica/fde-quest"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-extrabold text-accent-primary hover:underline"
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18.92-.26 1.9-.38 2.88-.39.98.01 1.96.13 2.88.39 2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
          </svg>
          <span>Created by @eretica（GitHub / 設計を見る）</span>
        </a>
      </footer>
    </div>
  );

  // =====================================================================
  // スマホ（< lg）：GameStageShell 用の構成（PCレイアウトには一切触れない）
  // =====================================================================
  const CONNECTION_MODES = [
    { id: 'server', icon: '⚡', label: 'AIサーバー連携', on: 'bg-sticky-mint' },
    { id: 'browser_ai', icon: '🌐', label: 'ブラウザ内蔵AI', on: 'bg-sticky-sky' },
    { id: 'demo', icon: '🧪', label: 'デモ応答（AIなし）', on: 'bg-sticky-yellow' },
  ] as const;
  const chooseConnection = (id: AiConnectionMode) => {
    sfx.playClick();
    modeChosenRef.current = true;
    setConnectionMode(id);
    setFellBack(false);
    if (id === 'browser_ai' && browserAi.status !== 'available') setGuideOpen(true);
  };
  const currentConnection = CONNECTION_MODES.find((m) => m.id === connectionMode) ?? CONNECTION_MODES[2];
  const cycleConnection = () => {
    const idx = CONNECTION_MODES.findIndex((m) => m.id === connectionMode);
    chooseConnection(CONNECTION_MODES[(idx + 1) % CONNECTION_MODES.length]!.id);
  };

  const mobileHeader = (
    <div className="border-b-2 border-ink bg-board-manila px-2.5 py-1.5 space-y-1">
      <div className="flex items-center gap-2">
        <div className={shake ? 'animate-shake-hit' : ''}>
          <CharacterAvatar character={character} expression={latest?.expression ?? 'neutral'} size="sm" speaking={busy} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 rounded bg-ink px-1.5 py-0.5 font-mono text-[11px] font-black leading-none text-sticky-yellow">
              {scenario.stage.code}
            </span>
            <span className="truncate text-sm font-black text-ink">{scenario.persona.name}</span>
          </div>
          <div className="truncate text-[11px] font-bold text-ink-muted">
            {scenario.stage.label} ／ 往復{' '}
            <span className="font-mono font-black text-ink">
              {meeting.turn}/{scenario.maxTurns}
            </span>
          </div>
        </div>
        {!review && mode === 'talk' && (
          <button
            type="button"
            disabled={busy || meeting.turn < 1}
            onClick={() => {
              sfx.playClick();
              setMode('recap');
            }}
            className="btn-pop shrink-0 min-h-[44px] rounded-xl bg-sticky-yellow px-2.5 text-xs font-black text-ink inline-flex items-center gap-1 disabled:opacity-40"
          >
            📝 まとめへ
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
        {!review && mode === 'recap' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              sfx.playClick();
              setMode('talk');
            }}
            className="btn-pop shrink-0 min-h-[44px] rounded-xl bg-sticky-sky px-2.5 text-xs font-black text-ink disabled:opacity-40"
          >
            ↩ 商談へ
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <span className="shrink-0 text-[11px] font-black text-ink-muted">信頼</span>
        <div className="min-w-0 flex-1">
          <TrustDotMeter value={meeting.trust} previousValue={prevTrust} animateKey={meeting.events.length} compact />
        </div>
        <span className={`shrink-0 text-xs font-mono font-black ${trustLow ? 'text-accent-danger' : 'text-ink'}`}>
          {meeting.trust}
        </span>
        <span className="relative inline-block h-0 w-0 shrink-0">
          <AnimatePresence>
            {trustPop && (
              <motion.span
                key={trustPop.key}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.4 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: -4, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 460, damping: 16 }}
                className={`pointer-events-none absolute -top-3 -left-6 z-10 whitespace-nowrap rounded-full border-2 border-ink px-2 py-0.5 font-mono text-sm font-black text-ink shadow-pop-sm ${
                  trustPop.delta > 0 ? 'bg-sticky-mint' : 'bg-sticky-rose'
                }`}
              >
                {trustPop.delta > 0 ? `+${trustPop.delta}` : `−${Math.abs(trustPop.delta)}`}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <button
          type="button"
          onClick={cycleConnection}
          aria-label={`AI接続: ${currentConnection.label}（タップで切替）`}
          className={`btn-pop shrink-0 h-10 px-2 rounded-xl text-[11px] font-black text-ink inline-flex items-center gap-1 ${currentConnection.on}`}
        >
          <span>{currentConnection.icon}</span>
          <span>
            {connectionMode === 'server'
              ? 'サーバー'
              : connectionMode === 'browser_ai'
                ? '内蔵AI'
                : 'デモ'}
          </span>
        </button>
        <button
          type="button"
          disabled={!tts.supported}
          onClick={() => {
            sfx.playClick();
            tts.toggleEnabled();
          }}
          aria-label={`音声 ${tts.supported && tts.enabled ? 'ON' : 'OFF'}`}
          className="btn-pop shrink-0 h-10 min-w-10 rounded-xl bg-board-surface text-sm font-black text-ink disabled:opacity-40"
        >
          {tts.supported && tts.enabled ? '🔊' : '🔇'}
        </button>
        <button
          type="button"
          disabled={!tts.supported}
          onClick={() => {
            sfx.playClick();
            cycleTtsSpeed();
          }}
          aria-label={`読み上げ速度 ${ttsSpeed}倍`}
          className="btn-pop shrink-0 h-10 min-w-10 rounded-xl bg-board-surface px-1 font-mono text-[11px] font-black text-ink disabled:opacity-40"
        >
          {ttsSpeed.toFixed(1)}x
        </button>
        {tts.speaking && (
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              tts.cancel();
            }}
            aria-label="読み上げを停止"
            className="btn-pop shrink-0 h-10 min-w-10 rounded-xl bg-accent-danger text-sm font-black text-white"
          >
            ⏹
          </button>
        )}
      </div>
    </div>
  );

  const mobileMain = review ? (
    <ReviewView
      review={review}
      scenario={scenario}
      nextScenario={nextScenario}
      feedbackLoading={reviewFeedbackLoading}
      onRetry={handleRetry}
      onNext={handleNextStage}
      onTitle={handleToTitle}
    />
  ) : (
    <div className="space-y-3 p-2.5">
      {fellBack && (
        <div className="rounded-xl border-2 border-ink bg-sticky-coral/40 px-3 py-1.5 text-[11px] font-bold text-ink">
          {connectionMode === 'server'
            ? 'AIサーバー未接続のためデモ応答で返しました（右上の接続ボタンで切替／OTelタブにガイド）'
            : 'ブラウザ内蔵AIの生成に失敗したためデモ応答で返しました'}
        </div>
      )}
      <div className="space-y-3">
        {renderTimeline(sheetId === 'otel', () => {
          sfx.playClick();
          setSheetId('otel');
        })}
      </div>
      {limitNotices}
      <footer className="pt-2 border-t border-dashed border-ink/15 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-ink-muted">
        <span>
          <span className="font-extrabold text-ink">{APP_META.title}</span>{' '}
          <span className="font-mono">{APP_META.version}</span>
        </span>
        <a
          href="https://github.com/eretica/fde-quest"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-extrabold text-accent-primary hover:underline"
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18.92-.26 1.9-.38 2.88-.39.98.01 1.96.13 2.88.39 2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
          </svg>
          <span>Created by @eretica</span>
        </a>
      </footer>
    </div>
  );

  const mobileBottom = review ? undefined : (
    <div className="space-y-1.5 px-2.5 pt-2">
      {(cited || (mode === 'talk' && !busy && meeting.turn >= 1 && !atTurnLimit)) && (
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">{inputStatus}</div>
          {mode === 'talk' && !busy && meeting.turn >= 1 && !atTurnLimit && (
            <button
              type="button"
              onClick={handleWait}
              className="btn-pop shrink-0 min-h-[40px] rounded-full bg-board-surface px-3 text-[11px] font-extrabold text-ink"
            >
              💬 続きを促す
            </button>
          )}
        </div>
      )}
      {!(cited || (mode === 'talk' && !busy && meeting.turn >= 1 && !atTurnLimit)) && inputStatus}
      <div className="flex items-end gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            sfx.playClick();
            cancelTts();
            toggleListening();
          }}
          aria-label={listening ? '音声入力を停止' : 'マイクで話しかける'}
          className={`btn-pop shrink-0 h-12 w-12 rounded-2xl flex items-center justify-center ${
            listening
              ? 'bg-accent-danger text-white animate-pulse'
              : speechSupported
                ? 'bg-sticky-yellow text-ink'
                : 'bg-board-subtle text-ink-muted'
          }`}
        >
          {listening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          disabled={busy || (mode === 'talk' && atTurnLimit)}
          onChange={(e) => {
            setDraft(e.target.value);
            setUsedVoice(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void handleSend();
            }
          }}
          placeholder={mode === 'recap' ? '今日のまとめを相手に話すように入力' : 'マイクか入力で質問…'}
          style={{ fontSize: 16 }}
          className="min-h-[48px] max-h-24 min-w-0 flex-1 resize-none rounded-xl border-2 border-ink bg-board-surface px-3 py-2.5 font-bold text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent-primary"
        />
        <button
          type="button"
          disabled={!canSend}
          onClick={() => void handleSend()}
          aria-label={mode === 'recap' ? '合意を提案' : '送信'}
          className="btn-pop shrink-0 h-12 min-w-12 rounded-2xl bg-ink px-3 text-sticky-yellow disabled:cursor-not-allowed disabled:opacity-40 inline-flex items-center justify-center gap-1 text-xs font-black"
        >
          <Send className="h-5 w-5" />
          {mode === 'recap' && <span>提案</span>}
        </button>
      </div>
    </div>
  );

  const sheets: MobileSheetSpec[] = review
    ? []
    : [
        {
          id: 'board',
          label: 'ボード',
          icon: <span aria-hidden="true">📋</span>,
          badge: `${shownConfirmed}/${LIVE_BOARD_SLOT_COUNT}`,
          pulseKey: boardGainCount,
          pulseTone: 'yellow',
          content: (
            <div className="space-y-2.5">
              {showHints && (scenario.talkScript?.length ?? 0) > 0 && (
                <button
                  type="button"
                  data-talk-script-open="true"
                  onClick={() => {
                    sfx.playClick();
                    setScriptOpen(true);
                  }}
                  className="btn-pop w-full min-h-[44px] rounded-xl bg-sticky-sky px-3 text-xs font-black text-ink inline-flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="h-4 w-4" />
                  📖 お手本トーク台本（進め方ガイド）
                </button>
              )}
              <div data-whiteboard-target="true">
                <WhiteboardPane
                  scenario={scenario}
                  state={meeting}
                  highlightIds={highlightIds}
                  popSlotIds={popSlotIds}
                  showHints={showHints}
                  onPickSample={handlePickSample}
                />
              </div>
            </div>
          ),
        },
        {
          id: 'materials',
          label: '資料',
          icon: <span aria-hidden="true">📄</span>,
          content: <MaterialsPane scenario={scenario} cited={cited} onCite={handleCite} />,
        },
        {
          id: 'mentor',
          label: 'メンター',
          icon: <span aria-hidden="true">💡</span>,
          pulseKey: whisperCount,
          pulseTone: 'sky',
          content: (
            <WhisperPane
              whisper={whisper}
              playerUtterances={playerUtterances}
              showHints={showHints}
              onToggleHints={toggleHints}
              onPickSample={handlePickSample}
              enhancing={whisperEnhancing}
            />
          ),
        },
        {
          id: 'otel',
          label: 'OTel',
          icon: <span aria-hidden="true">📡</span>,
          pulseKey: traceCount,
          pulseTone: 'mint',
          content: (
            <div className="space-y-2.5">
              <div className="rounded-xl border-2 border-ink bg-board-manila p-2 space-y-1.5">
                <div className="text-[11px] font-black text-ink-muted">AI接続</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {CONNECTION_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={connectionMode === m.id}
                      onClick={() => chooseConnection(m.id)}
                      className={`btn-pop min-h-[44px] rounded-xl px-1 text-[11px] font-black leading-tight text-ink ${
                        connectionMode === m.id ? m.on : 'bg-board-surface'
                      }`}
                    >
                      {m.icon}
                      <br />
                      {m.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setGuideOpen(true);
                  }}
                  className="btn-pop w-full min-h-[44px] rounded-xl bg-board-surface text-xs font-black text-ink"
                >
                  ❓ ガイド（{serverHealth.online ? 'AIサーバー稼働中' : 'AIサーバー未起動'}）
                </button>
              </div>
              <div className="[&>section]:!h-[52dvh] [&_header]:flex-wrap">
                <OtelBottomDock
                  onClose={() => setSheetId(null)}
                  scenario={scenario}
                  exchanges={exchanges}
                  connectionMode={connectionMode}
                />
              </div>
            </div>
          ),
        },
      ];

  return (
    <>
      {overlays}
      <GameStageShell
        desktopLayout={desktopLayout}
        mobileHeader={mobileHeader}
        mobileMain={mobileMain}
        mobileBottom={mobileBottom}
        sheets={sheets}
        openSheetId={sheetId}
        onOpenSheetChange={setSheetId}
      />
    </>
  );
}
