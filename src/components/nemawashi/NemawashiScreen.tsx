import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MutableRefObject, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Gavel,
  Handshake,
  Lightbulb,
  Lock,
  MessagesSquare,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import {
  getMeetingProposalIds,
  getMeetingStance,
  getRecommendedMeetingCards,
  listMeetingCardIds,
  meetingUsesProposalHand,
  MAX_EXECUTIVE_EVIDENCE,
  previewApprovalPercent,
  shuffleOptionsDeterministic,
} from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  FdePlayerAvatar,
  PANEL_CATEGORY_VISUALS,
  type FdePlayerExpression,
} from '@/components/common';
import { useTypewriter } from '@/hooks/useTypewriter';
import { AgreementSheet } from './AgreementSheet';
import { WorkloadAftermath } from './WorkloadAftermath';
import { BossPortrait, BossRoom, type BossAura } from './BossStage';
import { HandCardFace, HandHintSlot, type HandCardFaceProps } from './AllyHand';
import {
  CardFlightOverlay,
  flightLandMs,
  flightsDoneMs,
  FLIGHT_STAGGER_S,
  type CardFlightPlan,
  type FlightRect,
} from './CardFlight';
import { EvidenceWhiteboard } from './EvidenceWhiteboard';
import type {
  CharacterProfile,
  ExecutiveGrade,
  ExecutiveTheme,
  Expression,
  MeetingCandidateCard,
  MeetingHook,
  MeetingStance,
  NemawashiConfig,
  NemawashiSessionState,
  StakeholderStatus,
} from '@/types';

// ===== 表示定義 =====

export type MeetingMode = 'allies' | 'boss';

const THEME_LABEL: Record<ExecutiveTheme, string> = {
  investment: '💰 投資',
  execution: '⚙️ 実行',
  governance: '🛡️ 統制',
};

const THEME_SHORT: Record<ExecutiveTheme, string> = {
  investment: '投資',
  execution: '実行',
  governance: '統制',
};

const STANCE_BADGE: Record<MeetingStance, { label: string; cls: string }> = {
  oppose: { label: '😠 反対', cls: 'bg-rose-200 text-rose-900 border-rose-500' },
  wait: { label: '🟡 様子見', cls: 'bg-amber-200 text-amber-900 border-amber-500' },
  ally: { label: '🤝 味方', cls: 'bg-emerald-200 text-emerald-900 border-emerald-600' },
};

const STATUS_EXPRESSION: Record<StakeholderStatus, Expression> = {
  unvisited: 'guarded',
  hold: 'angry',
  conditional: 'neutral',
  allied: 'impressed',
};

const GRADE_EXPRESSION: Record<ExecutiveGrade, Expression> = {
  perfect: 'impressed',
  good: 'neutral',
  conditional_pass: 'guarded',
  fail: 'angry',
};

const GRADE_MARK: Record<ExecutiveGrade, string> = {
  perfect: '🔥',
  good: '✅',
  conditional_pass: '🟡',
  fail: '❌',
};

const GRADE_LABEL: Record<ExecutiveGrade, string> = {
  perfect: '完全突破',
  good: '突破',
  conditional_pass: '条件付きで通過',
  fail: '押し切られた',
};

const STATUS_RESULT: Record<StakeholderStatus, string> = {
  unvisited: '・',
  hold: '😠 保留のまま',
  conditional: '🟡 条件付きで協力',
  allied: '🤝 味方になった',
};

const EXECUTIVE_KEY = 'president';

type Tone = 'player' | 'target' | 'strike' | 'assist' | 'coach';
type Variant = 'light' | 'boss';

interface Exchange {
  id: number;
  tone: Tone;
  text: string;
}

interface Cutin {
  id: number;
  kind: 'ally' | 'assist' | 'interject' | 'strike' | 'breakthrough';
  character?: CharacterProfile;
  title: string;
  text: string;
}

/** 台詞が話者つき（「」入り）ならそのまま、平文なら鉤括弧で包む（二重カギを避ける） */
function quoteLine(text: string): string {
  return text.includes('「') ? text : `「${text}」`;
}

type HookSeal = 'full' | 'conditional';

/** 「本当に？／どうするの？」方式（ADR-0010）でのワードの見え方 */
interface WordState {
  /** 🧭どうするの？が、まだ事実で状況がそろっておらず押しても手札が出ない */
  planLocked: boolean;
  /** 🔍本当に？の出番が終わっている（刺さり済みで、もう重ねられない） */
  factDone: boolean;
  /** 状況をそろえ済み（刺さった）🔍ワード */
  checkedHookIds: string[];
}

/** ワードの種類ごとの見た目。色だけに頼らず、アイコン＋ラベルを必ず添える */
const WORD_STYLE = {
  fact: {
    tag: '🔍 本当に？',
    short: '本当に？',
    idle: 'bg-sky-100 border-sky-600 hover:bg-sky-200',
    on: 'bg-sky-200 border-sky-700 ring-2 ring-sky-500/50',
    chip: 'bg-sky-600 text-white',
    glow: '14,165,233',
  },
  plan: {
    tag: '🧭 どうするの？',
    short: 'どうするの？',
    idle: 'bg-amber-100 border-amber-500 hover:bg-amber-200',
    on: 'bg-amber-200 border-amber-600 ring-2 ring-amber-500/50',
    chip: 'bg-amber-500 text-ink',
    glow: '245,158,11',
  },
} as const;

/** 光るワードの凡例（押す前に、何が手札に並ぶかが分かるように） */
function WordLegend({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1 text-[11px] font-black text-ink">
      <span className="inline-flex items-center gap-1 rounded-full border-2 border-sky-600 bg-sky-100 px-2 py-0.5">
        🔍 本当に？<span className="font-bold">→ 事実カード</span>
      </span>
      <span className="inline-flex items-center gap-1 rounded-full border-2 border-amber-500 bg-amber-100 px-2 py-0.5">
        🧭 どうするの？<span className="font-bold">→ 提案カード</span>
      </span>
      {!compact && <span className="font-bold text-ink-muted">事実で状況をそろえてから、進め方を決める</span>}
    </span>
  );
}

/** 1文字ずつ送る相手のセリフ。送り終わると光るワードがふわっと現れてクリックできる（クリックで即全文） */
function Statement({
  text,
  hooks,
  selectedHookId,
  sealByHookId,
  disabled,
  instant,
  pitch,
  variant,
  word,
  onTyped,
  onPick,
}: {
  text: string;
  hooks: MeetingHook[];
  selectedHookId: string | null;
  sealByHookId: Record<string, HookSeal>;
  disabled: boolean;
  instant: boolean;
  pitch: number;
  variant: Variant;
  /** 「本当に？／どうするの？」方式の会議のときだけ渡す */
  word?: WordState;
  onTyped: () => void;
  onPick: (hookId: string) => void;
}) {
  const { shown, done, skip } = useTypewriter(text, { instant, pitch, onDone: onTyped });
  const nodes: ReactNode[] = [];
  if (!done) {
    nodes.push(shown);
  } else {
    const spots = hooks
      .map((h) => ({ hook: h, start: text.indexOf(h.text) }))
      .filter((x) => x.start >= 0)
      .sort((a, b) => a.start - b.start);
    let cursor = 0;
    for (const { hook, start } of spots) {
      if (start < cursor) continue;
      if (start > cursor) nodes.push(text.slice(cursor, start));
      const on = selectedHookId === hook.id;
      const seal = sealByHookId[hook.id];
      if (word && hook.kind) {
        const st = WORD_STYLE[hook.kind];
        const isPlan = hook.kind === 'plan';
        const locked = isPlan && word.planLocked;
        const checked = !isPlan && word.checkedHookIds.includes(hook.id);
        const quiet = Boolean(seal) || checked || locked || (!isPlan && word.factDone);
        nodes.push(
          <motion.button
            key={hook.id}
            type="button"
            disabled={disabled || (!isPlan && word.factDone)}
            aria-pressed={on}
            aria-label={`${st.tag} ${hook.text}${locked ? '（まだ押せません。先に本当に？で事実をそろえる）' : ''}`}
            title={
              locked
                ? '先に「🔍 本当に？」のワードへ事実カードをぶつけると押せるようになります'
                : isPlan
                  ? '押すと、進め方の提案カードが手札に並びます'
                  : '押すと、聞き込みで掘った事実カードが手札に並びます'
            }
            onClick={() => onPick(hook.id)}
            initial={instant ? false : { opacity: 0, scale: 0.85 }}
            animate={
              quiet
                ? { opacity: 1, scale: 1 }
                : {
                    opacity: 1,
                    scale: on ? 1.05 : 1,
                    boxShadow: on
                      ? `0 0 0 0 rgba(${st.glow},0)`
                      : [`0 0 0 0 rgba(${st.glow},0)`, `0 0 14px 4px rgba(${st.glow},0.75)`, `0 0 0 0 rgba(${st.glow},0)`],
                  }
            }
            transition={{ duration: 0.5, boxShadow: { duration: 1.6, repeat: on || quiet ? 0 : Infinity } }}
            className={`mx-0.5 px-1 py-px rounded-md border-2 font-black text-ink align-baseline transition-colors ${
              seal
                ? 'bg-sticky-mint/50 border-accent-success'
                : locked
                  ? `border-dashed opacity-75 ${st.idle}`
                  : on
                    ? st.on
                    : st.idle
            } disabled:cursor-default`}
          >
            <span
              className={`mr-1 inline-flex items-center gap-0.5 rounded px-1 py-0.5 align-middle text-[10px] leading-none font-black whitespace-nowrap ${st.chip}`}
            >
              {locked ? (
                <Lock className="w-2.5 h-2.5" strokeWidth={3} aria-hidden />
              ) : isPlan ? (
                <Compass className="w-2.5 h-2.5" strokeWidth={3} aria-hidden />
              ) : (
                <Search className="w-2.5 h-2.5" strokeWidth={3} aria-hidden />
              )}
              {st.short}
            </span>
            {hook.text}
            {(seal || checked) && (
              <span className="ml-1 align-middle text-[10px] font-black rounded-full bg-white border border-emerald-600 px-1.5 py-0.5 whitespace-nowrap">
                {seal === 'full' ? '✅ 合意済み' : seal === 'conditional' ? '△ 条件付き合意' : '✔ 確認済み'}
              </span>
            )}
          </motion.button>
        );
        cursor = start + hook.text.length;
        continue;
      }
      nodes.push(
        <motion.button
          key={hook.id}
          type="button"
          disabled={disabled}
          aria-pressed={on}
          onClick={() => onPick(hook.id)}
          initial={instant ? false : { opacity: 0, scale: 0.85 }}
          animate={
            seal
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: 1,
                  scale: on ? 1.05 : 1,
                  boxShadow: on
                    ? '0 0 0 0 rgba(251,191,36,0)'
                    : [
                        '0 0 0 0 rgba(251,191,36,0)',
                        '0 0 14px 4px rgba(251,191,36,0.75)',
                        '0 0 0 0 rgba(251,191,36,0)',
                      ],
                }
          }
          transition={{
            duration: 0.5,
            boxShadow: { duration: 1.6, repeat: on || seal ? 0 : Infinity },
          }}
          className={`mx-0.5 px-1.5 py-px rounded-md border-2 font-black text-ink align-baseline transition-colors ${
            seal
              ? 'bg-sticky-mint/50 border-accent-success'
              : on
                ? 'bg-sticky-sky/60 border-accent-primary ring-2 ring-accent-primary/40'
                : 'bg-sticky-yellow border-ink hover:bg-amber-300'
          } disabled:cursor-default`}
        >
          {hook.text}
          {seal && (
            <span className="ml-1 align-middle text-[10px] font-black rounded-full bg-white border border-emerald-600 px-1.5 py-0.5 whitespace-nowrap">
              {seal === 'full' ? '✅ 合意済み' : '△ 条件付き合意'}
            </span>
          )}
        </motion.button>
      );
      cursor = start + hook.text.length;
    }
    if (cursor < text.length) nodes.push(text.slice(cursor));
  }
  const frame =
    variant === 'boss'
      ? 'rounded-2xl border-[3px] border-ink bg-board-surface text-ink px-4 py-3 text-base sm:text-lg font-black leading-[1.9] shadow-pop'
      : 'rounded-2xl rounded-tl-sm border-2 border-ink bg-board-bg px-3.5 py-2.5 text-sm sm:text-base font-bold leading-[1.95] text-ink';
  return (
    <div
      onClick={() => {
        if (!done) skip();
      }}
      className={`jp-wrap relative w-full ${frame} ${done ? '' : 'cursor-pointer'}`}
      title={done ? undefined : 'クリックで全文を表示'}
    >
      {variant === 'boss' && (
        <span
          aria-hidden
          className="hidden lg:block absolute -left-[15px] top-6 w-0 h-0 border-y-[11px] border-y-transparent border-r-[14px] border-r-ink"
        />
      )}
      「{nodes}」
      {!done && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            skip();
          }}
          className="absolute right-2 bottom-1.5 text-[11px] font-black rounded-full border-2 border-ink bg-white px-2 py-0.5 text-ink"
        >
          ⏭ 全文表示
        </button>
      )}
    </div>
  );
}

/** 会話ログの1吹き出し。相手の発言（target / strike / assist）はタイプライターで送る */
function FeedBubble({
  entry,
  instant,
  pitch,
  variant,
  speaker,
  fdeExpression = 'confident',
  onTyped,
}: {
  entry: Exchange;
  instant: boolean;
  pitch: number;
  variant: Variant;
  /** 仲間集め（light）で相手の発言の横に出すアバター */
  speaker?: CharacterProfile;
  fdeExpression?: FdePlayerExpression;
  onTyped: () => void;
}) {
  const typed = entry.tone === 'target' || entry.tone === 'strike' || entry.tone === 'assist';
  const { shown, skip, done } = useTypewriter(entry.text, {
    instant: instant || !typed,
    pitch,
    onDone: onTyped,
  });
  const onClick = () => {
    if (!done) skip();
  };

  // 相談画面の商談タイムラインと同じ「アバター付き吹き出し」で並べる（決裁バトルも同じ明るい語彙）
  const big = variant === 'boss';
  const textSize = big ? 'text-sm sm:text-base' : 'text-xs sm:text-sm';
  if (entry.tone === 'coach') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border-2 border-accent-success/70 bg-sticky-mint/20 px-3 py-1.5 flex items-start gap-2 text-xs sm:text-sm font-bold leading-snug text-ink"
      >
        <Lightbulb className="w-4 h-4 text-accent-success shrink-0 mt-0.5" aria-hidden />
        <span className="jp-wrap whitespace-pre-line min-w-0">{entry.text.replace(/^🧭\s*/, '')}</span>
      </motion.div>
    );
  }
  if (entry.tone === 'player') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-end gap-2.5"
      >
        <div
          className={`min-w-0 max-w-[88%] bg-sticky-sky/25 border-2 border-accent-primary rounded-2xl rounded-tr-sm px-3 py-2 font-bold text-ink leading-relaxed ${textSize}`}
        >
          <div className="text-xs font-black text-accent-primary mb-0.5">あなた（FDE）</div>
          <span className="jp-wrap whitespace-pre-line">{shown}</span>
        </div>
        <div className="shrink-0 flex flex-col items-center gap-0.5">
          <FdePlayerAvatar expression={fdeExpression} size="sm" />
          <span className="text-xs font-black text-accent-primary">あなた</span>
        </div>
      </motion.div>
    );
  }
  if (entry.tone === 'assist') {
    // 味方の助け舟（話者は決裁者ではないので、アバターは出さず黄色い吹き出しで右寄せ）
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onClick}
        className={`self-end ml-auto max-w-[88%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-yellow/70 shadow-pop-sm px-3 py-2 font-black text-ink leading-relaxed ${textSize} ${
          done ? '' : 'cursor-pointer'
        }`}
      >
        <span className="jp-wrap whitespace-pre-line">{shown}</span>
      </motion.div>
    );
  }
  const strike = entry.tone === 'strike';
  return (
    <motion.div
      initial={strike ? { opacity: 0, scale: 0.94 } : { opacity: 0, y: 6 }}
      animate={strike ? { opacity: 1, scale: 1 } : { opacity: 1, y: 0 }}
      onClick={onClick}
      className={`flex items-start gap-2.5 ${done ? '' : 'cursor-pointer'}`}
    >
      {speaker && (
        <div className="shrink-0 flex flex-col items-center gap-0.5">
          <CharacterAvatar character={speaker} expression={strike ? 'angry' : 'neutral'} size="sm" />
          <span className="text-xs font-black text-ink max-w-[64px] truncate">{speaker.name}</span>
        </div>
      )}
      <div
        className={`min-w-0 max-w-[88%] border-2 rounded-2xl rounded-tl-sm px-3 py-2 text-ink leading-relaxed ${textSize} ${
          strike
            ? 'bg-sticky-rose/40 border-accent-danger font-black shadow-[3px_3px_0_#e11d48]'
            : 'bg-board-bg border-ink font-bold'
        }`}
      >
        <span className="jp-wrap whitespace-pre-line">{shown}</span>
      </div>
    </motion.div>
  );
}

/** タイプライターの所要時間の目安（シーケンスの待ち合わせ用。長文でも上限を設ける） */
function typeMs(text: string, cap = 1600): number {
  return Math.min(Array.from(text).length * 20, cap);
}

const CUTIN_STYLE: Record<
  Exclude<Cutin['kind'], 'breakthrough'>,
  { overlay: string; band: string; title: string; face: Expression }
> = {
  ally: {
    overlay: 'bg-emerald-950/40',
    band: 'from-emerald-500 via-emerald-400 to-sky-400',
    title: 'text-white',
    face: 'impressed',
  },
  assist: {
    overlay: 'bg-amber-950/50',
    band: 'from-amber-400 via-yellow-300 to-orange-400',
    title: 'text-slate-900',
    face: 'impressed',
  },
  interject: {
    overlay: 'bg-orange-950/50',
    band: 'from-orange-600 via-orange-500 to-amber-400',
    title: 'text-white',
    face: 'angry',
  },
  strike: {
    overlay: 'bg-slate-950/70',
    band: 'from-rose-700 via-red-600 to-orange-500',
    title: 'text-white',
    face: 'angry',
  },
};

const SPARKS = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2,
  dist: 90 + (i % 3) * 40,
  glyph: ['✨', '⭐', '💫'][i % 3] as string,
}));

// ===== 自動で次の相手／懸念へ進むための判定 =====

/** その部長に、もう操作（3択・再挑戦）が残っていないか。engine の拒否条件と同じ基準で判定する */
function isStakeholderFinished(state: NemawashiSessionState, id: string): boolean {
  if ((state.stakeholderStates[id] ?? 'unvisited') === 'allied') return true;
  if (state.softenedIds.includes(id)) return false;
  return state.visitedStakeholderIds.includes(id) && state.spareActionsLeft < 1;
}

/** 並び順で fromId の次から一周して、条件を満たす最初の id */
function nextInRing(ids: string[], fromId: string, ok: (id: string) => boolean): string | undefined {
  const start = ids.indexOf(fromId);
  for (let i = 1; i <= ids.length; i += 1) {
    const id = ids[(start + i + ids.length) % ids.length];
    if (id !== undefined && id !== fromId && ok(id)) return id;
  }
  return undefined;
}

function nextUnvisitedStakeholder(
  config: NemawashiConfig,
  state: NemawashiSessionState,
  fromId: string
): string | undefined {
  return nextInRing(
    config.stakeholders.map((s) => s.id),
    fromId,
    (id) => !state.visitedStakeholderIds.includes(id)
  );
}

function nextOpenConcern(
  config: NemawashiConfig,
  state: NemawashiSessionState,
  fromId: string
): string | undefined {
  return nextInRing(
    config.executiveQuestions.map((q) => q.id),
    fromId,
    (id) => !state.executiveResults.some((r) => r.questionId === id)
  );
}

/** 仲間集めで「次のステップ（決裁バトル）」が唯一の次の行動になったか */
function alliesFinalReady(config: NemawashiConfig, state: NemawashiSessionState): boolean {
  return config.stakeholders.every(
    (s) => state.visitedStakeholderIds.includes(s.id) && !state.softenedIds.includes(s.id)
  );
}

type NextPlan = { kind: 'auto'; nextKey: string } | { kind: 'final' } | { kind: 'stay' };

/** 3択で決着した直後に、自動で次へ進むか／最後の誘導を出すか／その場に留まるか */
function planAfterResolve(
  boss: boolean,
  config: NemawashiConfig,
  state: NemawashiSessionState,
  key: string
): NextPlan {
  if (boss) {
    if (!state.executiveResults.some((r) => r.questionId === key)) return { kind: 'stay' };
    const next = nextOpenConcern(config, state, key);
    return next ? { kind: 'auto', nextKey: next } : { kind: 'final' };
  }
  if (!isStakeholderFinished(state, key)) {
    // 予備の1手で再挑戦できる間は勝手に進めない（全員と話し終えていれば最後の誘導だけ出す）
    return alliesFinalReady(config, state) ? { kind: 'final' } : { kind: 'stay' };
  }
  const next = nextUnvisitedStakeholder(config, state, key);
  if (next) return { kind: 'auto', nextKey: next };
  return alliesFinalReady(config, state) ? { kind: 'final' } : { kind: 'stay' };
}

/** 読む時間: 相手の返答（タイプ送り済みなので軽め）＋コーチング（一括表示なので文字数ぶん）を見積もる */
function readingMs(reply: string, coaching: string): number {
  const r = Array.from(reply).length;
  const c = Array.from(coaching).length;
  return Math.min(14000, Math.max(5000, 2500 + r * 35 + c * 80));
}

/** 直前の操作（カーソル移動・スクロール・キー入力）からこの時間は「読んでいる」とみなして止める */
const READING_ACTIVITY_HOLD_MS = 1500;

interface PendingGate {
  key: string;
  entryId: number;
  typed: boolean;
  readMs: number;
}

interface AutoAdvance {
  id: number;
  fromKey: string;
  nextKey: string;
  totalMs: number;
}

interface StepCut {
  id: number;
  eyebrow: string;
  title: string;
  sub: string;
  character?: CharacterProfile;
}

/** 結果と「次は〇〇」を示し、読む時間のバーが満ちたら自動で進む（ホバー中・操作中・合意書を開いている間は止まる） */
function AutoAdvancePanel({
  plan,
  resultLine,
  nextLine,
  nextCharacter,
  externalPause,
  activityAt,
  onGo,
  onStay,
}: {
  plan: AutoAdvance;
  resultLine: ReactNode;
  nextLine: string;
  nextCharacter?: CharacterProfile;
  externalPause: boolean;
  activityAt: MutableRefObject<number>;
  onGo: () => void;
  onStay: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const hoverRef = useRef(false);
  const pauseRef = useRef(externalPause);
  pauseRef.current = externalPause;
  const onGoRef = useRef(onGo);
  onGoRef.current = onGo;

  useEffect(() => {
    let elapsed = 0;
    let last = performance.now();
    let fired = false;
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      const hasSelection = (window.getSelection()?.toString() ?? '').length > 0;
      const hold =
        hoverRef.current ||
        pauseRef.current ||
        document.hidden ||
        hasSelection ||
        Date.now() - activityAt.current < READING_ACTIVITY_HOLD_MS;
      setPaused((p) => (p === hold ? p : hold));
      if (!hold) elapsed += dt;
      const ratio = Math.min(1, elapsed / plan.totalMs);
      setProgress(ratio);
      if (ratio >= 1 && !fired) {
        fired = true;
        onGoRef.current();
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [plan.id, plan.totalMs, activityAt]);

  const remainSec = Math.max(1, Math.ceil(((1 - progress) * plan.totalMs) / 1000));
  return (
    <motion.section
      key={plan.id}
      aria-label="次へ進む案内"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
      }}
      className="relative shrink-0 card-pop-sm bg-board-surface px-3 py-2 flex flex-col gap-1.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {nextCharacter && <CharacterAvatar character={nextCharacter} expression="neutral" size="sm" />}
          <div className="min-w-0">
            <div className="jp-wrap text-xs sm:text-sm font-black text-ink leading-snug">{resultLine}</div>
            <div className="jp-wrap text-base sm:text-lg font-black text-ink leading-tight flex items-center gap-1.5">
              <span className="inline-flex items-center rounded-md border-2 border-ink bg-sticky-yellow px-1.5 py-px text-xs">
                NEXT
              </span>
              {nextLine}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStay}
            className="btn-pop px-3 py-1 rounded-lg bg-board-surface text-ink text-xs font-black"
          >
            ここに残る
          </button>
          <button
            type="button"
            onClick={onGo}
            className="btn-pop px-4 py-1.5 rounded-lg bg-sticky-yellow text-ink text-sm font-black inline-flex items-center gap-1"
          >
            すぐ進む <ArrowRight className="w-4 h-4" aria-hidden />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div
          className="h-2.5 flex-1 rounded-full border-2 border-ink bg-board-subtle overflow-hidden"
          role="progressbar"
          aria-label="自動で進むまでの時間"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div
            className={`h-full ${paused ? 'bg-ink/25' : 'bg-gradient-to-r from-sticky-mint via-sticky-sky to-sticky-yellow'}`}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <span className="w-[150px] shrink-0 text-right text-[11px] font-black text-ink-muted">
          {paused ? '⏸ 読んでいる間は待ちます' : `あと約${remainSec}秒で自動で進む`}
        </span>
      </div>
    </motion.section>
  );
}

export function NemawashiScreen({ mode = 'allies' }: { mode?: MeetingMode }) {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const nemawashi = useGameStore((s) => s.nemawashi);
  const playMeetingCard = useGameStore((s) => s.playMeetingCard);
  const chooseStakeholderPolicy = useGameStore((s) => s.chooseStakeholderPolicy);
  const chooseExecutivePolicy = useGameStore((s) => s.chooseExecutivePolicy);
  const openExecutiveFloor = useGameStore((s) => s.openExecutiveFloor);
  const recover = useGameStore((s) => s.recoverNemawashiPanel);
  const finishMeeting = useGameStore((s) => s.finishMeeting);
  const startExecutiveBattle = useGameStore((s) => s.startExecutiveBattle);

  const boss = mode === 'boss';
  const variant: Variant = boss ? 'boss' : 'light';

  const scenario = selectedScenarioId ? SCENARIOS_BY_ID[selectedScenarioId] : undefined;
  const config = scenario?.nemawashi;

  const [activeId, setActiveId] = useState<string>(
    boss ? EXECUTIVE_KEY : (config?.stakeholders[0]?.id ?? EXECUTIVE_KEY)
  );
  const [concernId, setConcernId] = useState<string>(config?.executiveQuestions[0]?.id ?? '');
  const [hookId, setHookId] = useState<string | null>(null);
  const [cardId, setCardId] = useState<string | null>(null);
  const [feed, setFeed] = useState<Record<string, Exchange[]>>({});
  const [exprOverride, setExprOverride] = useState<Record<string, Expression>>({});
  const [cutin, setCutin] = useState<Cutin | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [freshCardIds, setFreshCardIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [flights, setFlights] = useState<CardFlightPlan[]>([]);
  const [flyingIds, setFlyingIds] = useState<string[]>([]);
  /** 着地した瞬間に「ポンッ」と弾ませる手札（id → 着地回数。key にして弾みを再生する） */
  const [landTick, setLandTick] = useState<Record<string, number>>({});
  const [fdeExpr, setFdeExpr] = useState<FdePlayerExpression>('confident');
  /** 光るワードを押してから手札の描画・計測が終わるまで、新しく来る手札を伏せておく（1フレームのチラつき防止） */
  const flightKeyRef = useRef<string>('');
  /** 直前の候補セットで手札に出ていたカード（ワード切替で「残る」カードは飛び直さない） */
  const shownIdsRef = useRef<Set<string>>(new Set());
  const flyingRef = useRef<string[]>([]);
  flyingRef.current = flyingIds;
  /** 仲間集めの冒頭: 「どちらに先に相談しますか？」で相手を選ばせる */
  const [pickerOpen, setPickerOpen] = useState<boolean>(
    !boss && (config?.stakeholders.length ?? 0) > 0 && (nemawashi?.visitedStakeholderIds.length ?? 0) === 0
  );
  /** 選んだ相手カードが左の一覧へ格納されていく最中（一覧のはみ出しを許可して上に重ねる） */
  const [docking, setDocking] = useState(false);
  const [dockHint, setDockHint] = useState(false);
  const [intro, setIntro] = useState(boss);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** 3択で決着した直後: 相手の返答が送り終わるのを待っている（読めないまま切り替えない） */
  const [gate, setGate] = useState<PendingGate | null>(null);
  /** 返答を読み終えたら自動で次の相手／懸念へ（バー付き） */
  const [advance, setAdvance] = useState<AutoAdvance | null>(null);
  /** 次の話題へ切り替わる瞬間の短いカットイン */
  const [stepCut, setStepCut] = useState<StepCut | null>(null);
  /** 対話ステージでの最後の操作時刻（読んでいる間は自動遷移のバーを止める） */
  const activityAt = useRef(0);

  const seq = useRef(0);
  const timers = useRef<number[]>([]);
  /** 一度送り終えたセリフ／吹き出し（再表示時はタイプライターを省略する） */
  const seen = useRef<Set<string>>(new Set());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageInnerRef = useRef<HTMLDivElement | null>(null);
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    []
  );

  // 会話が伸びても（タイプライター送り中も）常に最新の発言が見える位置へ自動スクロール
  useEffect(() => {
    const scroller = stageRef.current;
    const inner = stageInnerRef.current;
    if (!scroller || !inner) return;
    const toBottom = () => {
      scroller.scrollTop = scroller.scrollHeight;
    };
    toBottom();
    const ro = new ResizeObserver(toBottom);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [mode, pickerOpen]);

  // 決裁バトルのオープニング（短いタイトルコール）
  useEffect(() => {
    if (!boss) return;
    sfx.playNewStatement();
    const t = window.setTimeout(() => setIntro(false), 1900);
    return () => window.clearTimeout(t);
  }, [boss]);

  // 合意書に条項が増えたら、少し遅れて「ドンッ！」とハンコ音
  const agreementCount = nemawashi?.agreements.length ?? 0;
  const prevAgreementCount = useRef(agreementCount);
  useEffect(() => {
    if (agreementCount <= prevAgreementCount.current) {
      prevAgreementCount.current = agreementCount;
      return;
    }
    prevAgreementCount.current = agreementCount;
    const t = window.setTimeout(() => sfx.playStamp(), 700);
    return () => window.clearTimeout(t);
  }, [agreementCount]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const shuffledChoices = useMemo(() => {
    if (!scenario || !config) return {} as Record<string, unknown[]>;
    const out: Record<string, unknown[]> = {};
    for (const s of config.stakeholders) {
      out[s.id] = shuffleOptionsDeterministic(s.meeting.choices, scenario.id, s.id);
    }
    for (const q of config.executiveQuestions) {
      out[q.id] = shuffleOptionsDeterministic(q.policies, scenario.id, q.id);
    }
    return out;
  }, [scenario, config]);

  // 光るワードを押した瞬間、右ホワイトボードの付箋から下段の手札へ事実カードが「配られる」。
  // ワードを切り替えたときは、残るカードはその場から滑らかに移動し（layout）、消えるカードは退場、新顔だけが飛んでくる。
  const candidateKey = hookId ? `${boss ? concernId : activeId}:${hookId}` : '';
  useLayoutEffect(() => {
    flightKeyRef.current = candidateKey;
    const nodes = hookId
      ? Array.from(document.querySelectorAll<HTMLElement>('[data-cand-card]'))
      : [];
    const ids = nodes.map((n) => n.dataset.candCard ?? '');
    const prevShown = shownIdsRef.current;
    const prevFlying = new Set(flyingRef.current);
    shownIdsRef.current = new Set(ids);
    const fresh = nodes.filter((n) => !prevShown.has(n.dataset.candCard ?? ''));
    // 飛んでいる途中でワードを切り替えられ、次の候補にも残ったカードはその場で着地させる
    const interrupted = ids.filter((id) => prevFlying.has(id) && prevShown.has(id));
    const bump = (list: string[]) => {
      if (list.length === 0) return;
      setLandTick((prev) => {
        const next = { ...prev };
        for (const id of list) next[id] = (next[id] ?? 0) + 1;
        return next;
      });
    };
    bump(interrupted);
    if (boss || fresh.length === 0) {
      // 決裁バトルにはホワイトボードがないので、新しいカードは右から配る（初期アニメーション側で担当）
      setFlights([]);
      setFlyingIds([]);
      if (fresh.length > 0) sfx.playCardPlay();
      return;
    }
    const scroller = document.querySelector<HTMLElement>('[data-wb-scroll]');
    const view = scroller?.getBoundingClientRect();
    const rectOf = (el: HTMLElement): FlightRect | null => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    /** ホワイトボードのスクロール外にある付箋は、見えている縁から飛び出させる */
    const clampToBoard = (r: FlightRect, el: HTMLElement): FlightRect => {
      if (!view || !scroller?.contains(el)) return r;
      const h = Math.min(r.height, 64);
      if (r.top + r.height < view.top + 8) return { ...r, top: view.top + 4, height: h };
      if (r.top > view.bottom - 8) return { ...r, top: view.bottom - h - 4, height: h };
      return r;
    };
    const plans: CardFlightPlan[] = [];
    const noFlight: string[] = [];
    fresh.forEach((dst) => {
      const id = dst.dataset.candCard ?? '';
      let face: CardFlightPlan['face'] | null = null;
      try {
        face = JSON.parse(dst.dataset.cardFace ?? '') as CardFlightPlan['face'];
      } catch {
        face = null;
      }
      const src =
        document.querySelector<HTMLElement>(`[data-wb-card="${CSS.escape(id)}"]`) ??
        document.querySelector<HTMLElement>(`[data-endorse-src~="${CSS.escape(id)}"]`);
      const to = rectOf(dst);
      const fromRaw = src ? rectOf(src) : null;
      if (!face || face.kind === 'locked' || !src || !to || !fromRaw) {
        noFlight.push(id);
        return;
      }
      const index = plans.length;
      plans.push({ id, from: clampToBoard(fromRaw, src), to, delay: index * FLIGHT_STAGGER_S, index, face });
    });
    setFlights(plans);
    setFlyingIds(plans.map((p) => p.id));
    bump(noFlight);
    if (plans.length === 0) return;
    sfx.playPanelHint();
    const handles: number[] = [];
    plans.forEach((plan, i) => {
      handles.push(
        window.setTimeout(() => {
          setFlyingIds((prev) => prev.filter((x) => x !== plan.id));
          setLandTick((prev) => ({ ...prev, [plan.id]: (prev[plan.id] ?? 0) + 1 }));
          if (i === plans.length - 1) sfx.playInspire();
          else sfx.playCardPlay();
        }, flightLandMs(plan))
      );
    });
    handles.push(window.setTimeout(() => setFlights([]), flightsDoneMs(plans)));
    return () => handles.forEach((t) => window.clearTimeout(t));
    // 候補カードは hookId が決まった直後に描画される
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidateKey, boss]);

  // 返答が送り終わり、カットイン（味方に寝返った！等）も明けたら、次の一手を決める
  useEffect(() => {
    if (!gate?.typed || cutin || intro || !config) return;
    const state = useGameStore.getState().nemawashi;
    setGate(null);
    if (!state) return;
    const plan = planAfterResolve(boss, config, state, gate.key);
    if (plan.kind !== 'auto') return;
    seq.current += 1;
    setAdvance({ id: seq.current, fromKey: gate.key, nextKey: plan.nextKey, totalMs: gate.readMs });
  }, [gate, cutin, intro, boss, config]);

  if (!scenario || !config || !nemawashi) return null;

  const isExecutive = boss;
  const stakeholder = config.stakeholders.find((s) => s.id === activeId);
  const question = config.executiveQuestions.find((q) => q.id === concernId);
  const targetKey = isExecutive ? concernId : activeId;
  const meeting = isExecutive ? question?.meeting : stakeholder?.meeting;
  if (!meeting) return null;

  const executive = scenario.characters.find((c) => c.id === config.executiveCharacterId);
  const characterOf = (id: string) => scenario.characters.find((c) => c.id === id);
  const activeCharacter = isExecutive
    ? executive
    : stakeholder
      ? characterOf(stakeholder.characterId)
      : undefined;
  if (!activeCharacter) return null;

  const softened = nemawashi.softenedIds.includes(targetKey);
  const results = nemawashi.executiveResults;
  const resolvedResult = isExecutive
    ? results.find((r) => r.questionId === concernId)
    : undefined;
  const stakeholderStatus = stakeholder
    ? nemawashi.stakeholderStates[stakeholder.id] ?? 'unvisited'
    : 'unvisited';
  const stakeholderAllied = stakeholder ? stakeholderStatus === 'allied' : false;
  const alreadyVisited = stakeholder
    ? nemawashi.visitedStakeholderIds.includes(stakeholder.id)
    : false;
  const outOfRetries = alreadyVisited && nemawashi.spareActionsLeft < 1;
  const stageClosed = isExecutive
    ? Boolean(resolvedResult)
    : stakeholderAllied || (outOfRetries && !softened);
  const playedIds = isExecutive ? nemawashi.executivePlays[concernId] ?? [] : [];
  // 決裁者には、最初に刺さった根拠のあとも、別の光るワードへ事実カードを重ねられる（最大枚数まで）
  const canAddEvidence =
    isExecutive && softened && !stageClosed && playedIds.length < MAX_EXECUTIVE_EVIDENCE;
  /** 事実カード（🔍）の出番が終わっているか */
  const factLocked = stageClosed || (softened && !canAddEvidence);
  // 「🔍本当に？／🧭どうするの？」方式（ADR-0010・任意フィールドの kind を持つ会議だけ）
  const wordMode = meetingUsesProposalHand(meeting);
  const planHook = wordMode ? meeting.hooks.find((h) => h.kind === 'plan') : undefined;
  /** 事実で状況がそろい、🧭どうするの？に提案カードを出せる */
  const planReady = wordMode && softened && !stageClosed;
  const selectedIsPlan = wordMode && meeting.hooks.find((h) => h.id === hookId)?.kind === 'plan';
  /** いま選んでいるワードに対して、手札を出せない状態か */
  const cardsLocked = selectedIsPlan ? !planReady : factLocked;

  const approval = previewApprovalPercent(nemawashi, scenario);
  const resolvedCount = results.length;
  const allResolved = resolvedCount >= config.executiveQuestions.length;
  const alliedCount = config.stakeholders.filter(
    (s) => nemawashi.stakeholderStates[s.id] === 'allied'
  ).length;
  const allTalked = config.stakeholders.every((s) =>
    nemawashi.visitedStakeholderIds.includes(s.id)
  );

  const cardIds = listMeetingCardIds(nemawashi, scenario);
  const faceOf = (id: string) => config.cardFaces[id];
  const endorsementInfo = (id: string) => {
    const owner = config.stakeholders.find((s) =>
      s.approaches.some((a) => a.endorsement?.id === id)
    );
    const acquired = nemawashi.endorsements.find((e) => e.endorsementId === id);
    return owner ? { owner, conditional: Boolean(acquired?.conditional) } : null;
  };

  const baseExpression: Expression = isExecutive
    ? resolvedResult
      ? GRADE_EXPRESSION[resolvedResult.grade]
      : softened
        ? 'guarded'
        : 'neutral'
    : STATUS_EXPRESSION[stakeholderStatus];
  const activeExpression = exprOverride[targetKey] ?? baseExpression;

  const push = (key: string, tone: Tone, text: string) => {
    seq.current += 1;
    const entry: Exchange = { id: seq.current, tone, text };
    setFeed((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), entry].slice(-12) }));
    return entry.id;
  };
  const react = (key: string, expression: Expression, shake = true) => {
    setExprOverride((prev) => ({ ...prev, [key]: expression }));
    if (shake) setShakeKey((n) => n + 1);
  };
  const showCutin = (next: Omit<Cutin, 'id'>, ms = 2200) => {
    seq.current += 1;
    const id = seq.current;
    setCutin({ ...next, id });
    later(() => setCutin((cur) => (cur?.id === id ? null : cur)), ms);
  };

  /** 手動で相手・懸念を切り替えたら、予約していた自動遷移は取り消す */
  const cancelAuto = () => {
    setGate(null);
    setAdvance(null);
  };

  const switchTo = (id: string) => {
    setHookId(null);
    setCardId(null);
    if (boss) setConcernId(id);
    else setActiveId(id);
  };

  const selectTarget = (id: string) => {
    if (busy || stepCut) return;
    sfx.playClick();
    if (id !== targetKey) cancelAuto();
    switchTo(id);
  };

  const labelOfKey = (key: string) => {
    if (boss) {
      const q = config.executiveQuestions.find((x) => x.id === key);
      return q ? `${THEME_LABEL[q.theme]}の懸念` : '';
    }
    const s = config.stakeholders.find((x) => x.id === key);
    const ch = s ? characterOf(s.characterId) : undefined;
    return ch ? `${ch.name}（${s?.departmentLabel}）` : '';
  };

  /** 次の話題へ: 短い切り替えカットインの裏で相手／懸念を差し替える */
  const runAdvance = (plan: AutoAdvance) => {
    if (stepCut) return;
    setAdvance((cur) => (cur?.id === plan.id ? null : cur));
    setGate(null);
    const nextStakeholder = boss ? undefined : config.stakeholders.find((s) => s.id === plan.nextKey);
    seq.current += 1;
    const id = seq.current;
    sfx.playNewStatement();
    setStepCut({
      id,
      eyebrow: boss ? 'NEXT TOPIC' : 'NEXT MEETING',
      title: boss ? `次の話題：${labelOfKey(plan.nextKey)}` : `次は ${labelOfKey(plan.nextKey)} に相談`,
      sub: boss
        ? `${executive?.name ?? '決裁者'}が、次の懸念を切り出す…！`
        : '光るワードを押して、現場の懸念に切り返そう。',
      character: boss ? executive : nextStakeholder ? characterOf(nextStakeholder.characterId) : undefined,
    });
    later(() => switchTo(plan.nextKey), 520);
    later(() => setStepCut((cur) => (cur?.id === id ? null : cur)), 1500);
  };

  const stayHere = () => {
    sfx.playClick();
    setAdvance(null);
  };

  const handlePlay = () => {
    if (!hookId || !cardId || busy || cardsLocked) return;
    if (selectedIsPlan) {
      const choiceId = cardId;
      const viaHook = hookId;
      setHookId(null);
      setCardId(null);
      if (isExecutive) handleExecutiveChoice(choiceId, viaHook);
      else handleStakeholderChoice(choiceId, viaHook);
      return;
    }
    const key = targetKey;
    sfx.playCardPlay();
    const play = playMeetingCard(isExecutive ? 'executive' : 'stakeholder', key, hookId, cardId);
    setHookId(null);
    setCardId(null);
    if (!play) return;
    push(key, 'player', quoteLine(play.playerLine));

    if (play.outcome === 'rejected') {
      setFdeExpr('thinking');
      later(() => push(key, 'coach', `🧭 ${play.rejectedReason ?? ''}`), 250);
      return;
    }

    setBusy(true);
    later(() => {
      if (play.outcome === 'miss') {
        sfx.playBadHit();
        setFdeExpr('sweating');
        react(key, 'guarded');
        push(key, 'target', quoteLine(play.reaction));
        push(key, 'coach', `🧭 ${play.coaching}`);
        setBusy(false);
        return;
      }
      sfx.playCardImpact();
      setFdeExpr('excited');
      react(key, isExecutive ? 'guarded' : 'impressed');
      push(key, 'target', quoteLine(play.reaction));
      if (!isExecutive) {
        // 的確な証拠が刺さった = 突破口が開いた！ ポジティブな演出で「勝負どころ」へ
        later(() => {
          sfx.playPanelFanfare();
          showCutin(
            wordMode
              ? {
                  kind: 'breakthrough',
                  title: '✨ 状況がそろった！',
                  text: planHook ? `次は 🧭どうするの？「${planHook.text}」で進め方を決めよう` : '次は進め方を決めよう',
                }
              : {
                  kind: 'breakthrough',
                  title: '✨ 突破口を開いた！ — 勝負どころ',
                  text: 'ここが決め手。どう進めるか、選ぼう！',
                },
            2300
          );
        }, 260);
        setBusy(false);
        return;
      }
      if (!play.secondStrike || !question) {
        setBusy(false);
        return;
      }
      if (softened) {
        // 追及のあとに根拠を重ねた2枚目。追及と助け舟は繰り返さず、決め手の選択へ戻す
        push(
          key,
          'coach',
          wordMode ? '🧭 根拠を1枚追加した。あとは進め方を決めよう。' : '🧭 根拠を1枚追加した。これで決め手を選ぼう。'
        );
        setBusy(false);
        return;
      }

      // 事実カードが刺さっても決裁者はすぐ折れない: 追及カットイン → 味方の助け舟 or 横槍 → 自力で決め手を選ぶ
      const strikeAt = typeMs(play.reaction) + 450;
      later(() => {
        sfx.playNewStatement();
        react(key, 'angry');
        showCutin(
          {
            kind: 'strike',
            character: executive,
            title: '⚡ 決裁者の追及！',
            text: play.secondStrike ?? '',
          },
          2300
        );
        push(key, 'strike', `⚡ 決裁者の追及！ ${quoteLine(play.secondStrike ?? '')}`);
      }, strikeAt);
      const followAt = strikeAt + Math.max(typeMs(play.secondStrike), 1500) + 800;
      later(() => {
        const assistCharacter = play.assist
          ? characterOf(
              config.stakeholders.find((s) => s.id === play.assist?.stakeholderId)?.characterId ?? ''
            )
          : undefined;
        if (play.assist && assistCharacter) {
          sfx.playCombo();
          showCutin({
            kind: 'assist',
            character: assistCharacter,
            title: '🛟 助け舟アシスト！',
            text: play.assist.line,
          });
          push(key, 'assist', `🛟 助け舟アシスト！ ${quoteLine(play.assist.line)}`);
          push(
            key,
            'coach',
            wordMode
              ? '🧭 助け舟は出た。でも進め方は自分で決める。最善の進め方を選べば完全突破。'
              : '🧭 助け舟は出た。でも決め手は自分で選ぶ。ここで最善の一手を選べば完全突破。'
          );
        } else if (play.interrupted && play.interjectorId) {
          const blocker = characterOf(
            config.stakeholders.find((s) => s.id === play.interjectorId)?.characterId ?? ''
          );
          sfx.playNewStatement();
          react(key, 'sweating');
          if (blocker) {
            showCutin({
              kind: 'interject',
              character: blocker,
              title: '⚡ 横槍カットイン！',
              text: question.meeting.interjection,
            });
          }
          push(key, 'coach', `🧭 ${play.coaching}`);
        } else {
          push(key, 'coach', `🧭 ${play.noAssistCoaching ?? ''}`);
        }
        later(() => setBusy(false), 700);
      }, followAt);
    }, 520);
  };

  const handleStakeholderChoice = (choiceId: string, viaHookId?: string) => {
    if (!stakeholder || busy) return;
    const choice = stakeholder.meeting.choices.find((c) => c.id === choiceId);
    const key = stakeholder.id;
    const character = characterOf(stakeholder.characterId);
    sfx.playPlayerSpeak();
    const action = chooseStakeholderPolicy(key, choiceId, viaHookId);
    if (action && !action.ok) {
      setFdeExpr('thinking');
      push(key, 'coach', `🧭 ${action.rejectedReason ?? ''}`);
      return;
    }
    if (!action || !choice) return;
    push(key, 'player', quoteLine(choice.label));
    setBusy(true);
    later(() => {
      const entryId = push(key, 'target', quoteLine(action.dialogue));
      if (action.coaching) push(key, 'coach', `🧭 ${action.coaching}`);
      setGate({ key, entryId, typed: false, readMs: readingMs(action.dialogue, action.coaching ?? '') });
      setFdeExpr(
        action.status === 'allied' ? 'excited' : action.status === 'conditional' ? 'confident' : 'sweating'
      );
      if (action.status === 'allied') {
        sfx.playPanelFanfare();
        react(key, 'impressed');
        if (character) {
          showCutin({
            kind: 'ally',
            character,
            title: '🤝 味方に寝返った！',
            text: `${stakeholder.departmentLabel}のお墨付きカードを手札に獲得！`,
          });
        }
      } else if (action.status === 'conditional') {
        sfx.playPanelHint();
        react(key, 'neutral');
      } else {
        sfx.playBadHit();
        react(key, 'angry');
      }
      if (action.newEndorsementId) {
        const endorsementId = action.newEndorsementId;
        setFreshCardIds((prev) => [...prev, endorsementId]);
        later(() => setFreshCardIds((prev) => prev.filter((id) => id !== endorsementId)), 2600);
      }
      setBusy(false);
    }, 520);
  };

  const handleExecutiveChoice = (policyId: string, viaHookId?: string) => {
    if (!question || busy) return;
    const policy = question.policies.find((p) => p.id === policyId);
    const key = question.id;
    sfx.playPlayerSpeak();
    const result = chooseExecutivePolicy(key, policyId, viaHookId);
    if (!result || !policy) return;
    push(key, 'player', quoteLine(policy.label));
    setBusy(true);
    later(() => {
      const entryId = push(key, 'target', quoteLine(result.dialogue));
      push(key, 'coach', `🧭 ${result.coaching}`);
      setGate({ key, entryId, typed: false, readMs: readingMs(result.dialogue, result.coaching) });
      react(key, GRADE_EXPRESSION[result.grade]);
      if (result.grade === 'fail') sfx.playBadHit();
      else if (result.grade === 'perfect') sfx.playPanelFanfare();
      else sfx.playPanelHint();
      setBusy(false);
    }, 520);
  };

  const handleRecover = (stakeholderId: string) => {
    if (busy) return;
    const target = config.stakeholders.find((s) => s.id === stakeholderId);
    if (!target) return;
    sfx.playClick();
    const action = recover(stakeholderId);
    const key = targetKey;
    if (!action) return;
    if (!action.ok) {
      push(key, 'coach', `🧭 ${action.rejectedReason ?? ''}`);
      return;
    }
    sfx.playPanelUnlock();
    push(key, 'coach', `🔍 ${target.departmentLabel}に追加確認: ${quoteLine(action.dialogue)}`);
    push(key, 'coach', `🧭 ${action.coaching}`);
    const panelId = target.recovery.panelId;
    setFreshCardIds((prev) => [...prev, panelId]);
    later(() => setFreshCardIds((prev) => prev.filter((id) => id !== panelId)), 2600);
  };

  const handleFinish = () => {
    if (busy) return;
    sfx.playCardImpact();
    finishMeeting();
  };

  const handleProceed = () => {
    if (busy) return;
    sfx.playCardImpact();
    startExecutiveBattle();
  };

  const selectedHook = meeting.hooks.find((h) => h.id === hookId);
  const selectedFace = cardId ? faceOf(cardId) : undefined;
  const log = feed[targetKey] ?? [];
  const recoverables = config.stakeholders.filter(
    (s) => nemawashi.panelStates[s.recovery.panelId] !== 'unlocked'
  );
  const choiceList = (shuffledChoices[targetKey] ?? []) as Array<{
    id: string;
    label: string;
    summary?: string;
    isDangerous?: boolean;
  }>;

  const benefitFor = (stakeholderId: string) => {
    const q = config.executiveQuestions.find(
      (x) => x.meeting.blockerStakeholderId === stakeholderId
    );
    return q ? THEME_SHORT[q.theme] : '';
  };

  const candidates = hookId
    ? getRecommendedMeetingCards(
        scenario,
        nemawashi,
        { kind: isExecutive ? 'executive' : 'stakeholder', id: targetKey },
        hookId
      )
    : [];
  const visibleLockedIds = new Set(candidates.filter((c) => c.locked).map((c) => c.cardId));
  const otherRecoverables = recoverables.filter((s) => !visibleLockedIds.has(s.recovery.panelId));
  const agreementOfTarget = nemawashi.agreements.find((a) => a.sourceId === targetKey);
  const sealByHookId: Record<string, HookSeal> = {};
  if (agreementOfTarget) {
    for (const id of nemawashi.hitHookIds[targetKey] ?? []) sealByHookId[id] = agreementOfTarget.seal;
  }
  const wordState: WordState | undefined = wordMode
    ? {
        planLocked: !planReady && !stageClosed,
        factDone: factLocked,
        checkedHookIds: softened || stageClosed ? (nemawashi.hitHookIds[targetKey] ?? []) : [],
      }
    : undefined;
  /** 🧭どうするの？を押したときに手札へ並べる提案カード（部長は3択、決裁者は方針） */
  const proposalOptions: Array<{ id: string; label: string; headline: string }> = (() => {
    if (!selectedIsPlan || !planReady) return [];
    const ids = getMeetingProposalIds(scenario, {
      kind: isExecutive ? 'executive' : 'stakeholder',
      id: targetKey,
    });
    return ids.flatMap((id) => {
      if (isExecutive) {
        const p = question?.policies.find((x) => x.id === id);
        return p ? [{ id, label: p.label, headline: p.cardHeadline ?? p.summary }] : [];
      }
      const c = stakeholder?.meeting.choices.find((x) => x.id === id);
      return c ? [{ id, label: c.label, headline: c.cardHeadline ?? c.label }] : [];
    });
  })();
  const selectedProposal = proposalOptions.find((o) => o.id === cardId);
  const agreementTotal = config.stakeholders.length + config.executiveQuestions.length;
  const glowIds = candidates.map((c) => c.cardId);

  // ===== 次の相手／懸念への導線 =====
  const finalReady = boss ? allResolved : alliesFinalReady(config, nemawashi);
  const manualNextKey = boss
    ? nextOpenConcern(config, nemawashi, concernId)
    : nextUnvisitedStakeholder(config, nemawashi, activeId);
  const retryable =
    !boss && Boolean(stakeholder) && alreadyVisited && !stakeholderAllied && !softened && !stageClosed;
  /** 決着済みを見返しているとき／再挑戦できるときに出す、手動の「次へ」 */
  const manualNextButton =
    manualNextKey && !advance && !stepCut ? (
      <button
        type="button"
        disabled={busy}
        onClick={() => selectTarget(manualNextKey)}
        className="btn-pop mt-1.5 flex w-fit items-center gap-1 rounded-lg bg-board-surface px-2.5 py-0.5 text-xs font-black text-ink"
      >
        {boss ? '次の話題へ：' : '次は '}
        {labelOfKey(manualNextKey)}
        {boss ? '' : ' に相談'}
        <ArrowRight className="w-3.5 h-3.5" aria-hidden />
      </button>
    ) : null;
  const ctaVisible =
    finalReady && !gate && !advance && !stepCut && !busy && !(Boolean(hookId) && !cardsLocked) && !pickerOpen;
  const markActivity = () => {
    activityAt.current = Date.now();
  };

  // ===== 共通パーツ（見た目は mode で切り替える） =====

  const statementEl = (
      <Statement
        key={`${targetKey}:${meeting.statement}`}
        text={meeting.statement}
        hooks={meeting.hooks}
        selectedHookId={hookId}
        sealByHookId={sealByHookId}
        disabled={(wordMode ? stageClosed : cardsLocked) || busy}
        word={wordState}
        instant={seen.current.has(`s:${targetKey}`)}
        pitch={isExecutive ? 0.8 : 1.1}
        variant={variant}
        onTyped={() => seen.current.add(`s:${targetKey}`)}
        onPick={(id) => {
          sfx.playClick();
          setCardId(null);
          setHookId((cur) => (cur === id ? null : id));
        }}
      />
  );

  const dialoguePane = (
    <div ref={stageInnerRef} className={`flex flex-col ${boss ? 'gap-3' : 'gap-2.5'} min-w-0`}>
      {boss ? (
        statementEl
      ) : (
        <div className="flex items-start gap-2.5">
          <div className="shrink-0 flex flex-col items-center gap-0.5">
            <motion.div
              key={shakeKey}
              animate={shakeKey > 0 ? { x: [0, -8, 8, -6, 6, -2, 0] } : { x: 0 }}
              transition={{ duration: 0.45 }}
            >
              <CharacterAvatar
                character={activeCharacter}
                expression={activeExpression}
                size="md"
                speaking
              />
            </motion.div>
            <span className="text-xs font-black text-ink max-w-[80px] truncate">{activeCharacter.name}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs font-black text-ink-muted">
              <span>{activeCharacter.title}の懸念</span>
              {wordMode ? (
                <WordLegend compact />
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-ink">
                  <Sparkles className="w-3 h-3" aria-hidden /> 光るワードをクリック
                </span>
              )}
            </div>
            {statementEl}
          </div>
        </div>
      )}

      {log.length > 0 && (
        <div className="flex flex-col gap-2" aria-live="polite">
          {log.map((e) => (
            <FeedBubble
              key={e.id}
              entry={e}
              instant={seen.current.has(`e:${e.id}`)}
              pitch={isExecutive ? 0.8 : 1.1}
              variant={variant}
              speaker={activeCharacter}
              fdeExpression={fdeExpr}
              onTyped={() => {
                seen.current.add(`e:${e.id}`);
                setGate((g) => (g && g.entryId === e.id && !g.typed ? { ...g, typed: true } : g));
              }}
            />
          ))}
        </div>
      )}

      {/* 「本当に？／どうするの？」方式: 3択の代わりに、次に押すワードを示す */}
      {wordMode && softened && !stageClosed && !busy && planHook && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border-2 border-amber-500 bg-amber-50 px-3 py-2 text-xs sm:text-sm font-bold text-ink shadow-pop-sm"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-amber-300 px-2 py-0.5 text-xs font-black">
              <Compass className="w-3.5 h-3.5" aria-hidden /> 次の一手：進め方を決める
            </span>
            <span className="jp-wrap">
              {isExecutive ? '上の' : '相手の言葉の'}
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setCardId(null);
                  setHookId(planHook.id);
                }}
                className="mx-1 rounded-md border-2 border-amber-500 bg-amber-100 px-1 py-px font-black hover:bg-amber-200"
              >
                🧭 どうするの？ {planHook.text}
              </button>
              を押す → 手札の提案カードを選ぶ → ぶつける！
            </span>
          </div>
          {canAddEvidence && (
            <div className="jp-wrap mt-1 text-xs font-bold leading-snug text-ink-muted">
              💡 裏付けが足りないと感じたら、先に別の🔍本当に？にも事実カードを重ねられます（{playedIds.length}/
              {MAX_EXECUTIVE_EVIDENCE}）。
            </div>
          )}
        </motion.div>
      )}

      {/* 勝負どころ3択（従来方式） */}
      {!wordMode && softened && !stageClosed && !busy && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`relative overflow-hidden rounded-2xl border-[3px] p-3 ${
            boss
              ? '!rounded-xl !border-2 border-ink bg-[#FFFBE6] shadow-pop'
              : '!rounded-xl !border-2 border-ink bg-[#F0FDF4] shadow-pop-sm'
          }`}
        >
          {!boss &&
            SPARKS.map((sp, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute left-1/2 top-4 text-base pointer-events-none"
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                animate={{
                  x: Math.cos(sp.angle) * sp.dist * 2.2,
                  y: Math.sin(sp.angle) * sp.dist * 0.5,
                  opacity: [0, 1, 0],
                  scale: [0.4, 1.2, 0.6],
                }}
                transition={{ duration: 1.5, delay: i * 0.04, ease: 'easeOut' }}
              >
                {sp.glyph}
              </motion.span>
            ))}
          {boss ? (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-sticky-coral px-2 py-0.5 text-sm font-black text-ink">
                ⚔️ 決め手を選べ！
              </span>
              <span className="text-xs font-bold text-ink-muted">最後は自分の判断で。</span>
            </div>
          ) : (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-sticky-mint px-2 py-0.5 text-sm font-black text-ink">
                <Sparkles className="w-4 h-4" aria-hidden /> 突破口を開いた！ — 勝負どころ
              </span>
              <span className="text-xs font-bold text-ink-muted">
                どう進める？ 現場の事情に寄り添った一手を選ぼう。
              </span>
            </div>
          )}
          {canAddEvidence && (
            <div className="jp-wrap mb-2 text-xs font-bold leading-snug text-ink-muted">
              💡 まだ別の光るワードにも事実カードを重ねられます（{playedIds.length}/
              {MAX_EXECUTIVE_EVIDENCE}）。裏付けが足りないと感じたら、決め手を選ぶ前にもう1枚ぶつけよう。
            </div>
          )}
          <div className="grid gap-2 grid-cols-1">
            {choiceList.map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={busy}
                onClick={() =>
                  isExecutive ? handleExecutiveChoice(c.id) : handleStakeholderChoice(c.id)
                }
                className={`sticky-note text-left bg-white text-ink hover:bg-sticky-yellow disabled:opacity-60 ${
                  boss ? 'p-3' : 'px-3 py-2'
                }`}
              >
                <div className="jp-wrap font-black text-sm sm:text-base">{c.label}</div>
                {c.summary && <div className="jp-wrap text-xs mt-1">{c.summary}</div>}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {isExecutive && !softened && !stageClosed && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            sfx.playClick();
            openExecutiveFloor(concernId);
            push(
              concernId,
              'coach',
              '🧭 手持ちの根拠なしで、未確認の点を明示して答える場面に入った。'
            );
          }}
          className={`self-start text-xs font-black underline underline-offset-4 ${
            'text-ink-muted hover:text-ink'
          }`}
        >
          🙇 刺さるカードがない…未確認を明示して答える
        </button>
      )}

      {stageClosed && !isExecutive && stakeholderAllied && (
        <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-sm font-black">
          🤝 {activeCharacter.name}は味方になりました。決裁バトルでは『{benefitFor(activeId)}』の追及に助け舟を出してくれます。
          {manualNextButton}
        </div>
      )}
      {stageClosed && !isExecutive && !stakeholderAllied && (
        <div className="rounded-xl border-2 border-ink bg-board-subtle px-3 py-2 text-sm font-bold">
          予備の1手を使い切っているため、{activeCharacter.name}への再挑戦はできません。
          {manualNextButton}
        </div>
      )}
      {retryable && !busy && (
        <div className="rounded-xl border-2 border-ink bg-sticky-yellow/40 px-3 py-2 text-sm font-bold text-ink">
          <span className="jp-wrap">
            🔁 予備の1手（残り{nemawashi.spareActionsLeft}）で{activeCharacter.name}に再挑戦できます。光るワードからもう一度切り返そう。
          </span>
          {manualNextButton}
        </div>
      )}
      {stageClosed && isExecutive && resolvedResult && (
        <div className="rounded-xl border-2 border-ink bg-sticky-yellow/50 px-3 py-2 text-sm font-black text-ink">
          {GRADE_MARK[resolvedResult.grade]} この懸念は決着しました。
          {manualNextButton}
        </div>
      )}
    </div>
  );

  // ===== 手札トレイ（仲間集め・決裁バトル共通。相談画面の「行動プレビュー帯＋手札」と同じ並び） =====
  const handFaceOf = (cand: MeetingCandidateCard): HandCardFaceProps | null => {
    const id = cand.cardId;
    const panel = scenario.panels.find((p) => p.id === id);
    if (cand.locked) {
      return {
        kind: 'locked',
        code: panel?.code,
        headline: cand.fogTitle ?? panel?.fogTitle ?? '前半で確認できなかった事実',
      };
    }
    const face = faceOf(id);
    if (!face) return null;
    if (panel) {
      return {
        kind: 'fact',
        category: panel.category,
        code: panel.code,
        label: wordMode ? `🔍 事実・${PANEL_CATEGORY_VISUALS[panel.category].label}` : undefined,
        headline: face.headline,
        sub: panel.summary,
      };
    }
    const info = endorsementInfo(id);
    return {
      kind: 'endorse',
      label: `${info?.owner.departmentLabel ?? ''}のお墨付き${info?.conditional ? '（条件付き）' : ''}`,
      headline: face.headline,
      sub: info ? `${info.owner.meeting.allyBenefit}と言ってくれた` : undefined,
    };
  };

  const renderHandCard = (cand: MeetingCandidateCard, order: number) => {
    const id = cand.cardId;
    const face = handFaceOf(cand);
    if (!face) return null;
    const panel = scenario.panels.find((p) => p.id === id);
    const isNew = flightKeyRef.current !== candidateKey && !shownIdsRef.current.has(id);
    // ホワイトボードから飛んでくる新顔は、ゴーストが着地するまで伏せる（決裁バトルと未取得ヒントは右から配る）
    const willFly = isNew && !boss && !cand.locked;
    const hidden = flyingIds.includes(id) || willFly;
    const tick = landTick[id] ?? 0;
    const fresh = freshCardIds.includes(id);
    const on = cardId === id;
    const used = playedIds.includes(id);
    let body: ReactNode;
    if (cand.locked) {
      const recoverer = cand.recoveryStakeholderId
        ? config.stakeholders.find((s) => s.id === cand.recoveryStakeholderId)
        : undefined;
      body = (
        <HandHintSlot
          code={face.code}
          fogTitle={face.headline}
          hint={panel?.hintText}
          footer={
            recoverer ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRecover(recoverer.id)}
                title={`予備の1手で今すぐ取りに行く（残り${nemawashi.spareActionsLeft}回）`}
                className="btn-pop w-full px-2 py-0.5 rounded-lg bg-sticky-mint text-ink text-[11px] font-black inline-flex items-center justify-center gap-1"
              >
                <Search className="w-3 h-3" aria-hidden /> 予備の1手で取りに行く
              </button>
            ) : (
              <span className="text-[10px] font-black text-ink-soft">予備の1手がなく、今回は取り戻せない</span>
            )
          }
        />
      );
    } else {
      body = (
        <motion.button
          type="button"
          disabled={used || busy || cardsLocked || hidden}
          aria-pressed={on}
          onClick={() => {
            sfx.playClick();
            setCardId((cur) => (cur === id ? null : id));
          }}
          animate={on ? { y: -6, scale: 1.02 } : { y: 0, scale: 1 }}
          whileHover={!on && !used && !cardsLocked ? { y: -4, scale: 1.02 } : undefined}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 430, damping: 25 }}
          className={`block h-full w-full text-left disabled:cursor-not-allowed ${used ? 'opacity-50' : ''} ${
            on ? 'relative z-20' : ''
          }`}
        >
          <HandCardFace
            {...face}
            selected={on}
            className={fresh ? 'ring-4 ring-amber-300' : ''}
            status={
              used || on ? (
                <span
                  className={`shrink-0 inline-flex items-center rounded-full border-[1.5px] border-ink px-1.5 py-0.5 text-[11px] font-extrabold leading-none ${
                    used ? 'bg-board-subtle text-ink-muted' : 'bg-accent-primary text-white'
                  }`}
                >
                  {used ? '✔ ぶつけ済み' : '選択中'}
                </span>
              ) : undefined
            }
          />
        </motion.button>
      );
    }
    return (
      <motion.div
        key={id}
        layout
        data-cand-card={id}
        data-card-face={JSON.stringify(face)}
        // 飛来するカードは着地位置を正確に測るため変形なしで置き、それ以外は右から「ぽん」と配る
        initial={willFly ? false : { opacity: 0, x: 70, rotate: 7, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, y: 26, rotate: -5, scale: 0.86, transition: { duration: 0.22, ease: 'easeIn' } }}
        transition={{
          layout: { type: 'spring', stiffness: 380, damping: 32 },
          default: { type: 'spring', stiffness: 420, damping: 22, delay: isNew ? order * 0.07 : 0 },
        }}
        className={`relative h-[104px] w-[calc(25%-6px)] min-w-[150px] max-w-[250px] shrink-0 rounded-xl ${
          hidden ? 'bg-ink/10' : ''
        }`}
      >
        <motion.div
          key={tick}
          className={`h-full ${hidden ? 'opacity-0' : ''}`}
          initial={tick > 0 ? { y: -12, scale: 1.08, rotate: -2 } : false}
          animate={{ y: 0, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 13 }}
        >
          {body}
        </motion.div>
      </motion.div>
    );
  };

  /** 🧭どうするの？の提案カード（ホワイトボード由来ではないので、右から「ぽん」と配る） */
  const renderProposalCard = (opt: { id: string; label: string; headline: string }, order: number) => {
    const id = opt.id;
    const isNew = flightKeyRef.current !== candidateKey && !shownIdsRef.current.has(id);
    const tick = landTick[id] ?? 0;
    const on = cardId === id;
    const face: HandCardFaceProps = { kind: 'plan', label: '🧭 提案カード', headline: opt.headline };
    return (
      <motion.div
        key={id}
        layout
        data-cand-card={id}
        data-card-face={JSON.stringify(face)}
        initial={{ opacity: 0, x: 70, rotate: 7, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
        exit={{ opacity: 0, y: 26, rotate: -5, scale: 0.86, transition: { duration: 0.22, ease: 'easeIn' } }}
        transition={{
          layout: { type: 'spring', stiffness: 380, damping: 32 },
          default: { type: 'spring', stiffness: 420, damping: 22, delay: isNew ? order * 0.07 : 0 },
        }}
        className="relative h-[104px] w-[calc(25%-6px)] min-w-[150px] max-w-[250px] shrink-0 rounded-xl"
      >
        <motion.div
          key={tick}
          className="h-full"
          initial={tick > 0 ? { y: -12, scale: 1.08, rotate: -2 } : false}
          animate={{ y: 0, scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 520, damping: 13 }}
        >
          <motion.button
            type="button"
            disabled={busy || cardsLocked}
            aria-pressed={on}
            title={opt.label}
            onClick={() => {
              sfx.playClick();
              setCardId((cur) => (cur === id ? null : id));
            }}
            animate={on ? { y: -6, scale: 1.02 } : { y: 0, scale: 1 }}
            whileHover={!on ? { y: -4, scale: 1.02 } : undefined}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 430, damping: 25 }}
            className={`block h-full w-full text-left disabled:cursor-not-allowed ${on ? 'relative z-20' : ''}`}
          >
            <HandCardFace
              {...face}
              sub="選ぶと、上に台詞の全文が出ます"
              selected={on}
              status={
                on ? (
                  <span className="shrink-0 inline-flex items-center rounded-full border-[1.5px] border-ink px-1.5 py-0.5 text-[11px] font-extrabold leading-none bg-accent-primary text-white">
                    選択中
                  </span>
                ) : undefined
              }
            />
          </motion.button>
        </motion.div>
      </motion.div>
    );
  };

  const showHand = selectedIsPlan ? proposalOptions.length > 0 : Boolean(selectedHook) && !cardsLocked;
  const handEmptyText = (() => {
    if (!wordMode) return cardsLocked ? '' : '手札は空です';
    if (stageClosed) return '';
    if (selectedIsPlan && !planReady) return '🔒 まだ提案は出せません — 先に🔍本当に？のワードへ事実カードをぶつけて、状況をそろえよう';
    if (softened) return planHook ? `🧭「${planHook.text}」を押すと、ここに提案カードが並びます` : '';
    return '🔍 本当に？のワードを押すと、ここに聞き込みで掘った事実カードが並びます';
  })();
  const handTray = (
    <section
      aria-label="手札"
      className="relative shrink-0 card-pop-sm bg-board-manila px-2 py-1.5 flex flex-col gap-1.5"
    >
      {/* 行動プレビュー帯（相談画面の手札上部の白い帯と同じ）: 切り返す台詞を全文で出す */}
      <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 bg-board-surface border-2 border-ink rounded-xl px-3 py-1 min-h-[40px]">
        <div className="flex items-start gap-2 min-w-0 flex-1 text-xs sm:text-sm font-bold text-ink">
          <Sparkles className="w-4 h-4 mt-0.5 text-accent-primary shrink-0" aria-hidden />
          <div className="jp-wrap min-w-0 flex-1 whitespace-normal leading-relaxed">
            {wordMode ? (
              stageClosed ? (
                <span className="text-ink-muted">手札の出番は終わりました。</span>
              ) : selectedHook && selectedIsPlan && !planReady ? (
                <>
                  <span className="mr-1.5 px-2 py-0.5 rounded bg-amber-100 border border-amber-500 font-black text-xs">
                    🔒 🧭 {selectedHook.text}
                  </span>
                  <span>{selectedHook.missCoaching}</span>
                </>
              ) : selectedHook && selectedIsPlan ? (
                <>
                  <span className="mr-1.5 px-2 py-0.5 rounded bg-amber-100 border border-amber-500 font-black text-xs">
                    🧭 {selectedHook.text}
                  </span>
                  {selectedProposal ? (
                    <>
                      <span className="font-black text-amber-700">💬 この案で答える：</span>
                      <span className="font-extrabold">『{selectedProposal.label}』</span>
                    </>
                  ) : (
                    'にぶつける提案カード（進め方の案）を1枚選ぶと、ここに台詞の全文が出ます'
                  )}
                </>
              ) : selectedHook && !cardsLocked ? (
                <>
                  <span className="mr-1.5 px-2 py-0.5 rounded bg-sky-100 border border-sky-600 font-black text-xs">
                    🔍 {selectedHook.text}
                  </span>
                  {selectedFace ? (
                    <>
                      <span className="font-black text-accent-primary">💬 この事実で答える：</span>
                      <span className="font-extrabold">『{selectedFace.pitch}』</span>
                    </>
                  ) : (
                    'にぶつける事実カードを1枚選ぶと、ここに台詞の全文が出ます'
                  )}
                </>
              ) : softened && planHook ? (
                <span className="font-black">
                  ✨ 状況はそろった！ 次は 🧭どうするの？「{planHook.text}」を押して進め方を決めよう
                </span>
              ) : (
                <span className="text-ink-muted">
                  まず 🔍本当に？ のワードを押して、事実カードで状況をそろえよう（そのあと 🧭どうするの？ で進め方を提案）
                </span>
              )
            ) : cardsLocked ? (
              <span className="text-ink-muted">
                {stageClosed ? '手札の出番は終わりました。' : '手札の出番は終わり！ 勝負どころの一手を選ぼう。'}
              </span>
            ) : selectedHook && selectedFace ? (
              <>
                <span className="mr-1.5 px-2 py-0.5 rounded bg-sticky-yellow border border-ink font-black text-xs">
                  {selectedHook.text}
                </span>
                <span className="font-black text-accent-primary">💬 このカードで切り返す：</span>
                <span className="font-extrabold">『{selectedFace.pitch}』</span>
              </>
            ) : selectedHook ? (
              <>
                <span className="mr-1.5 px-2 py-0.5 rounded bg-sticky-yellow border border-ink font-black text-xs">
                  {selectedHook.text}
                </span>
                にぶつける手札を1枚選ぶと、ここに切り返しの台詞が出ます
              </>
            ) : (
              <span className="text-ink-muted">① 相手の言葉の光るワードを押す → ② 手札を1枚選ぶ → ③ ぶつける！</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs font-black shrink-0">
          {isExecutive && (
            <span className="px-2 py-0.5 rounded-full border border-ink bg-board-surface">
              根拠 {playedIds.length}/{MAX_EXECUTIVE_EVIDENCE}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-full border border-ink bg-board-surface">🃏 手持ち {cardIds.length}枚</span>
          <span className="px-2 py-0.5 rounded-full border border-ink bg-sticky-yellow">
            予備の1手 {nemawashi.spareActionsLeft}
          </span>
          {showHand &&
            nemawashi.spareActionsLeft > 0 &&
            otherRecoverables.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={busy}
                onClick={() => handleRecover(s.id)}
                title={s.recovery.promptLabel}
                className="btn-pop max-w-[220px] px-2.5 py-0.5 rounded-full bg-sticky-mint text-ink text-xs font-black inline-flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden />
                <span className="truncate">追加確認：{s.recovery.promptLabel}</span>
              </button>
            ))}
          <button
            type="button"
            disabled={
              !selectedHook || busy || cardsLocked || (selectedIsPlan ? !selectedProposal : !selectedFace)
            }
            onClick={handlePlay}
            className="btn-pop px-4 py-1 rounded-lg bg-sticky-yellow text-ink font-black text-sm disabled:opacity-50 inline-flex items-center gap-1"
          >
            🗣️ ぶつける！
          </button>
        </div>
      </div>

      {/* 手札: 実際の候補枚数だけ並べる。空のときは何も置かない */}
      <div className="relative h-[108px] flex items-center gap-2 px-0.5 overflow-visible">
        <AnimatePresence mode="popLayout">
          {showHand &&
            (selectedIsPlan
              ? proposalOptions.map((opt, i) => renderProposalCard(opt, i))
              : candidates.map((cand, i) => renderHandCard(cand, i)))}
        </AnimatePresence>
        <AnimatePresence>
          {!showHand && (
            <motion.span
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="absolute inset-0 flex items-center justify-center text-xs font-bold text-ink-soft pointer-events-none"
            >
              {handEmptyText}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </section>
  );

  const advanceResultLine = (() => {
    if (!advance) return null;
    const label = labelOfKey(advance.fromKey);
    if (boss) {
      const r = results.find((x) => x.questionId === advance.fromKey);
      return r ? `${GRADE_MARK[r.grade]} ${label}は「${GRADE_LABEL[r.grade]}」で決着` : `${label}は決着`;
    }
    const st = nemawashi.stakeholderStates[advance.fromKey] ?? 'unvisited';
    return `${STATUS_RESULT[st]} — ${label}との相談はここまで`;
  })();
  const advanceNextStakeholder = advance && !boss
    ? config.stakeholders.find((s) => s.id === advance.nextKey)
    : undefined;

  const finalCta = (
    <motion.section
      key="final-cta"
      aria-label="次のステップへ"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="relative shrink-0 card-pop bg-gradient-to-r from-sticky-mint/60 via-board-surface to-sticky-yellow/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 overflow-hidden"
    >
      <div className="min-w-0 flex-1">
        <div className="text-xs font-black text-ink-muted">
          {boss ? `懸念 ${resolvedCount}/${config.executiveQuestions.length} すべて決着` : `味方 ${alliedCount}/${config.stakeholders.length} — 全員と相談しました`}
        </div>
        <div className="jp-wrap text-lg sm:text-2xl font-black text-ink leading-tight">
          {boss ? '⚖️ すべての懸念に答えた！ 最後は決裁を仰ごう' : '🤝 根回し完了！ 次はいよいよ決裁バトル'}
        </div>
        {!boss && config.stakeholders.some((s) => !isStakeholderFinished(nemawashi, s.id)) && (
          <div className="jp-wrap mt-0.5 text-xs font-bold text-ink-muted">
            予備の1手で再挑戦したい相手がいれば、左の一覧から選んで光るワードを押せます。
          </div>
        )}
      </div>
      <motion.button
        type="button"
        disabled={busy}
        onClick={boss ? handleFinish : handleProceed}
        animate={{
          scale: [1, 1.06, 1],
          boxShadow: [
            '4px 4px 0 #1F2430, 0 0 0 0 rgba(251,191,36,0)',
            '4px 4px 0 #1F2430, 0 0 26px 10px rgba(251,191,36,0.85)',
            '4px 4px 0 #1F2430, 0 0 0 0 rgba(251,191,36,0)',
          ],
        }}
        transition={{ duration: 1.4, repeat: Infinity }}
        className="btn-pop shrink-0 px-6 py-3 rounded-xl bg-sticky-yellow text-ink text-lg sm:text-xl font-black inline-flex items-center gap-2"
      >
        {boss ? (
          <>
            <Gavel className="w-6 h-6" aria-hidden /> 最終決裁を仰ぐ
          </>
        ) : (
          <>
            <Gavel className="w-6 h-6" aria-hidden /> 決裁バトルへ進む
          </>
        )}
        <ArrowRight className="w-6 h-6" aria-hidden />
      </motion.button>
    </motion.section>
  );

  const trayArea = advance ? (
    <AutoAdvancePanel
      key={`adv-${advance.id}`}
      plan={advance}
      resultLine={advanceResultLine}
      nextLine={boss ? `次の話題：${labelOfKey(advance.nextKey)}` : `次は ${labelOfKey(advance.nextKey)} に相談`}
      nextCharacter={
        boss ? undefined : advanceNextStakeholder ? characterOf(advanceNextStakeholder.characterId) : undefined
      }
      externalPause={Boolean(cutin) || sheetOpen || intro}
      activityAt={activityAt}
      onGo={() => runAdvance(advance)}
      onStay={stayHere}
    />
  ) : ctaVisible ? (
    finalCta
  ) : (
    handTray
  );

  const stepCutOverlay = (
    <AnimatePresence>
      {stepCut && (
        <motion.div
          key={stepCut.id}
          className="fixed inset-0 z-[55] flex items-center justify-center bg-board-bg/70 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            aria-hidden
            className="absolute -inset-x-8 h-[190px] -skew-y-2 bg-gradient-to-r from-sticky-sky via-sticky-mint to-sticky-yellow border-y-4 border-ink shadow-[0_6px_0_#1F2430]"
            initial={{ scaleX: 0, originX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
          <motion.div
            initial={{ x: '60vw', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.08 }}
            className="relative flex items-center gap-5 px-6"
          >
            {stepCut.character && (
              <CharacterAvatar
                character={stepCut.character}
                expression="neutral"
                size="lg"
                className="!w-28 !h-28 !rounded-[24px] !border-4 !border-white"
              />
            )}
            <div className="text-left">
              <div className="text-sm font-black tracking-[0.4em] text-ink">{stepCut.eyebrow}</div>
              <div className="text-3xl sm:text-5xl font-black text-ink drop-shadow-[3px_3px_0_#ffffff]">
                {stepCut.title}
              </div>
              <div className="mt-1 text-sm sm:text-base font-black text-ink">{stepCut.sub}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const cutinOverlay = (
    <AnimatePresence>
      {cutin && cutin.kind === 'breakthrough' && (
        <motion.div
          key={cutin.id}
          className="fixed inset-x-0 top-24 z-50 pointer-events-none flex justify-center"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <motion.div
            initial={{ scale: 0.6, rotate: -4 }}
            animate={{ scale: [0.6, 1.12, 1], rotate: [-4, 1, 0] }}
            transition={{ duration: 0.5 }}
            className="relative rounded-full border-4 border-amber-400 bg-gradient-to-r from-amber-200 via-emerald-200 to-sky-200 px-8 py-3 text-center shadow-[0_0_40px_10px_rgba(251,191,36,0.6)]"
          >
            <div className="text-2xl sm:text-3xl font-black text-emerald-900">{cutin.title}</div>
            <div className="text-xs sm:text-sm font-bold text-ink/80">{cutin.text}</div>
            {SPARKS.map((sp, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute left-1/2 top-1/2 text-lg"
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{
                  x: Math.cos(sp.angle) * (sp.dist + 120),
                  y: Math.sin(sp.angle) * (sp.dist * 0.55),
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.3, 0.7],
                }}
                transition={{ duration: 1.3, delay: i * 0.03, ease: 'easeOut' }}
              >
                {sp.glyph}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      )}
      {cutin && cutin.kind !== 'breakthrough' && (
        <motion.div
          key={cutin.id}
          className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center ${CUTIN_STYLE[cutin.kind].overlay}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`absolute inset-x-0 h-[250px] -skew-y-3 bg-gradient-to-r shadow-[0_0_60px_rgba(0,0,0,0.6)] ${CUTIN_STYLE[cutin.kind].band}`}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.18 }}
          />
          <motion.div
            initial={{ x: cutin.kind === 'assist' || cutin.kind === 'ally' ? '-80vw' : '80vw' }}
            animate={{ x: 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            className="relative flex items-center gap-6 px-6 max-w-[1100px] w-full"
          >
            {cutin.character && (
              <CharacterAvatar
                character={cutin.character}
                expression={CUTIN_STYLE[cutin.kind].face}
                size="lg"
                speaking
                className="!w-40 !h-40 !rounded-[28px] !border-4 !border-white !shadow-[0_0_30px_rgba(0,0,0,0.5)]"
              />
            )}
            <div className="min-w-0 flex-1">
              <motion.div
                initial={{ scale: 1.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className={`text-3xl sm:text-5xl font-black italic tracking-wide drop-shadow-[0_3px_0_rgba(0,0,0,0.35)] ${CUTIN_STYLE[cutin.kind].title}`}
              >
                {cutin.title}
              </motion.div>
              <div
                className={`jp-wrap mt-2 text-lg sm:text-2xl font-black leading-snug ${CUTIN_STYLE[cutin.kind].title}`}
              >
                {quoteLine(cutin.text)}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ===== Phase 3: 決裁バトル（明るいテーマのまま、大立ち絵・金のアクセント・カットインで特別感を出す） =====
  if (boss) {
    const aura: BossAura = resolvedResult ? 'resolved' : softened ? 'softened' : 'threat';
    return (
      <BossRoom className="lg:h-full">
        <div className="relative mx-auto w-full max-w-[1680px] px-3 sm:px-4 py-1.5 flex flex-col gap-1.5 lg:h-full lg:overflow-y-auto">
          {/* ヘッダー: 懸念タブ・承認メーター・助っ人・合意書・最終決裁 */}
          <header className="shrink-0 card-pop-sm bg-board-surface px-3 py-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-sticky-yellow border-2 border-ink text-xs font-black shrink-0">
                STEP 3
              </span>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-black text-ink leading-tight">🏛️ 決裁バトル — 最後の砦</h1>
                <div className="text-[11px] font-bold text-ink-muted leading-tight">
                  懸念 {resolvedCount}/{config.executiveQuestions.length} 決着
                  {!allResolved && '（未決着のまま仰ぐと不利）'}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <div className="flex gap-1.5">
                {config.executiveQuestions.map((q) => {
                  const r = results.find((x) => x.questionId === q.id);
                  const open = nemawashi.softenedIds.includes(q.id);
                  const chosen = concernId === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => selectTarget(q.id)}
                      aria-pressed={chosen}
                      className={`btn-pop text-xs font-black rounded-lg px-2.5 py-1 ${
                        chosen ? 'bg-sticky-yellow text-ink' : 'bg-board-surface text-ink hover:bg-board-subtle'
                      }`}
                      title={`${THEME_LABEL[q.theme]}の懸念`}
                    >
                      {THEME_LABEL[q.theme]} {r ? GRADE_MARK[r.grade] : open ? '✨' : '◯'}
                    </button>
                  );
                })}
              </div>
              <div className="min-w-[170px] w-[220px]">
                <div className="flex justify-between text-[11px] font-black text-ink">
                  <span>🏛️ 決裁承認メーター</span>
                  <span>{approval}%</span>
                </div>
                <div className="h-3 rounded-full border-2 border-ink bg-board-subtle overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-amber-300 via-sticky-yellow to-sticky-mint"
                    initial={false}
                    animate={{ width: `${approval}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 relative">
              <WorkloadAftermath />
              <button
                type="button"
                onClick={() => setSheetOpen((v) => !v)}
                className="btn-pop text-xs font-black rounded-lg bg-board-manila text-ink px-2.5 py-1"
              >
                📜 合意書 {agreementCount}/{agreementTotal}
              </button>
              <motion.button
                type="button"
                disabled={busy}
                onClick={handleFinish}
                animate={
                  allResolved
                    ? {
                        scale: [1, 1.05, 1],
                        boxShadow: [
                          '3px 3px 0 #1F2430, 0 0 0 0 rgba(251,191,36,0)',
                          '3px 3px 0 #1F2430, 0 0 18px 6px rgba(251,191,36,0.85)',
                          '3px 3px 0 #1F2430, 0 0 0 0 rgba(251,191,36,0)',
                        ],
                      }
                    : { scale: 1 }
                }
                transition={{ duration: 1.4, repeat: allResolved ? Infinity : 0 }}
                className={`btn-pop px-3.5 py-1 rounded-lg font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1 disabled:opacity-50 ${
                  allResolved ? 'bg-sticky-yellow' : 'bg-board-surface'
                }`}
              >
                <Gavel className="w-4 h-4" aria-hidden /> 最終決裁を仰ぐ
              </motion.button>
              <AnimatePresence>
                {sheetOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute right-0 top-full mt-2 z-30 w-[320px] text-ink"
                  >
                    <AgreementSheet agreements={nemawashi.agreements} totalCount={agreementTotal} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] gap-2 lg:flex-1 lg:min-h-[300px]">
            <div className="lg:col-span-4 lg:min-h-0 flex flex-col">
              <BossPortrait
                character={activeCharacter}
                expression={activeExpression}
                aura={aura}
                shakeKey={shakeKey}
                title={
                  question
                    ? `${activeCharacter.title}（${THEME_LABEL[question.theme]}の懸念）`
                    : activeCharacter.title
                }
              />
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1" aria-label="助っ人">
                <span className="text-[11px] font-black text-ink-muted mr-0.5">助っ人：</span>
                {config.stakeholders.map((s) => {
                  const ch = characterOf(s.characterId);
                  const stance = getMeetingStance(nemawashi, s.id);
                  if (!ch) return null;
                  return (
                    <span
                      key={s.id}
                      title={`${ch.name}（${STANCE_BADGE[stance].label}）`}
                      className={`text-[11px] font-black rounded-full border px-2 py-0.5 ${
                        stance === 'ally'
                          ? 'border-ink bg-sticky-mint/70 text-ink'
                          : 'border-ink/30 bg-board-subtle text-ink-muted'
                      }`}
                    >
                      {stance === 'ally' ? '🤝' : '・'} {s.departmentLabel}
                    </span>
                  );
                })}
              </div>
            </div>
            <section className="lg:col-span-8 card-pop-sm bg-board-surface px-2.5 py-1.5 flex flex-col gap-1 lg:min-h-0">
              <div className="shrink-0 flex items-center justify-between gap-2 pb-1 border-b-2 border-ink/15">
                <h2 className="text-xs font-black text-ink flex items-center gap-1.5">
                  <MessagesSquare className="w-4 h-4 text-accent-primary" aria-hidden />
                  <span>決裁者との対話（{activeCharacter.name}）</span>
                </h2>
                {wordMode && <WordLegend compact />}
                {question && (
                  <span className="shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full border border-ink bg-sticky-yellow">
                    {THEME_LABEL[question.theme]}の懸念
                  </span>
                )}
              </div>
              <div
                ref={stageRef}
                aria-label="対話ステージ"
                onPointerMove={markActivity}
                onWheel={markActivity}
                onKeyDown={markActivity}
                className="flex-1 min-w-0 lg:min-h-0 lg:overflow-y-auto pr-1 pb-1 pt-1 pl-4 scroll-smooth"
              >
                {dialoguePane}
              </div>
            </section>
          </div>

          {trayArea}
        </div>

        {/* オープニング（明るい紙面のまま、金の帯で「最後の関門」を告げる） */}
        <AnimatePresence>
          {intro && (
            <motion.div
              key="boss-intro"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-board-bg/90 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIntro(false)}
            >
              <motion.div
                aria-hidden
                className="absolute inset-x-0 h-[230px] -skew-y-3 bg-gradient-to-r from-amber-300 via-sticky-yellow to-amber-300 border-y-4 border-ink shadow-[0_8px_0_#1F2430]"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.22 }}
              />
              <motion.div
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                className="relative text-center"
              >
                <div className="text-sm font-black tracking-[0.5em] text-ink">FINAL BATTLE</div>
                <div className="mt-2 text-5xl sm:text-7xl font-black text-ink drop-shadow-[4px_4px_0_#ffffff]">
                  🏛️ 決裁バトル
                </div>
                <div className="mt-3 text-base font-black text-ink">
                  {activeCharacter.name}が、最後の関門として立ちはだかる…！
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {stepCutOverlay}
        {cutinOverlay}
      </BossRoom>
    );
  }

  // ===== Phase 2: 仲間集め（相談画面と同じ語彙: 3カラムのボード＋下段の手札トレイ） =====
  const stakeholderCount = config.stakeholders.length;
  const pickerTitle =
    stakeholderCount === 1
      ? 'まずはこの人に相談しよう'
      : stakeholderCount === 2
        ? 'どちらに先に相談しますか？'
        : '誰に先に相談しますか？';

  const pickStakeholder = (id: string) => {
    if (!pickerOpen) return;
    sfx.playCardPlay();
    setActiveId(id);
    setHookId(null);
    setCardId(null);
    setPickerOpen(false);
    setDocking(true);
    later(() => setDocking(false), 700 + stakeholderCount * 90);
    later(() => setDockHint(true), 650 + stakeholderCount * 90);
    later(() => setDockHint(false), 5200);
  };
  /** 格納の順番: 選んだ相手が最初に一覧へ飛び込み、残りが続く */
  const dockOrder = (id: string) => {
    const ids = config.stakeholders.map((s) => s.id);
    const rest = ids.filter((x) => x !== activeId);
    return id === activeId ? 0 : rest.indexOf(id) + 1;
  };

  return (
    <div className="relative mx-auto w-full max-w-[1680px] px-3 sm:px-4 py-1.5 flex flex-col gap-1.5 lg:h-full lg:overflow-y-auto">
      {/* ヘッダー（相談画面の案件ヘッダーと同じ白い枠） */}
      <header className="shrink-0 card-pop-sm bg-board-surface px-3 py-1 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-md bg-board-manila border-2 border-ink text-xs font-black shrink-0">
            STEP 2
          </span>
          <h1 className="text-sm sm:text-base font-black text-ink shrink-0 flex items-center gap-1.5">
            <Handshake className="w-4 h-4 text-accent-primary" aria-hidden /> 仲間集め（根回し）
          </h1>
          <span className="hidden md:inline text-xs font-bold text-ink-muted truncate">
            現場の懸念に答えて味方を増やそう。味方は決裁バトルで助け舟を出してくれる。
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <WorkloadAftermath />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sticky-mint/60 border border-ink text-xs font-black">
            <Users className="w-3.5 h-3.5" aria-hidden /> 味方 {alliedCount}/{stakeholderCount}
          </span>
          <motion.button
            type="button"
            disabled={busy || pickerOpen}
            onClick={handleProceed}
            animate={
              allTalked
                ? {
                    scale: [1, 1.05, 1],
                    boxShadow: [
                      '3px 3px 0 #1F2430, 0 0 0 0 rgba(251,191,36,0)',
                      '3px 3px 0 #1F2430, 0 0 18px 6px rgba(251,191,36,0.8)',
                      '3px 3px 0 #1F2430, 0 0 0 0 rgba(251,191,36,0)',
                    ],
                  }
                : { scale: 1 }
            }
            transition={{ duration: 1.4, repeat: allTalked ? Infinity : 0 }}
            className={`btn-pop px-3.5 py-1 rounded-lg font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1 disabled:opacity-50 ${
              allTalked ? 'bg-sticky-yellow' : 'bg-board-surface'
            }`}
          >
            <Gavel className="w-4 h-4" aria-hidden /> 決裁バトルへ
            <ArrowRight className="w-4 h-4" aria-hidden />
          </motion.button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] gap-2 lg:flex-1 lg:min-h-[300px]">
        {/* ===== 左: 会議メンバー＋合意書 ===== */}
        <aside
          className={`lg:col-span-3 flex flex-col gap-2 lg:min-h-0 pb-1 ${
            docking ? 'relative z-50 overflow-visible' : 'lg:overflow-y-auto lg:pr-1'
          }`}
        >
          <section aria-label="会議メンバー" className="shrink-0 card-pop-sm bg-board-surface p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 pb-1 border-b-2 border-ink/15">
              <h2 className="text-sm font-black text-ink flex items-center gap-1.5">
                <Users className="w-4 h-4 text-accent-primary" aria-hidden /> 相談する相手
              </h2>
              <span className="text-xs font-bold text-ink-muted">クリックで切替</span>
            </div>
            <AnimatePresence>
              {dockHint && (
                <motion.div
                  key="dock-hint"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-lg border border-ink bg-sticky-yellow px-2 py-1 text-[11px] font-black text-ink">
                    👇 相手はここからいつでも切り替えられます
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {config.stakeholders.map((s) => {
              const ch = characterOf(s.characterId);
              if (!ch) return null;
              const stance = getMeetingStance(nemawashi, s.id);
              const badge = STANCE_BADGE[stance];
              const on = activeId === s.id;
              const expression =
                exprOverride[s.id] ?? STATUS_EXPRESSION[nemawashi.stakeholderStates[s.id] ?? 'unvisited'];
              const endorseIds = s.approaches
                .map((a) => a.endorsement?.id)
                .filter((x): x is string => Boolean(x))
                .join(' ');
              const order = dockOrder(s.id);
              return (
                <motion.button
                  // 相手選択の大きなカードと同じ layoutId で、選んだ瞬間に一覧へ「格納」される
                  key={pickerOpen ? `${s.id}:wait` : s.id}
                  layoutId={pickerOpen ? undefined : `member-${s.id}`}
                  transition={{ layout: { type: 'spring', stiffness: 230, damping: 26, delay: order * 0.09 } }}
                  type="button"
                  data-endorse-src={endorseIds || undefined}
                  onClick={() => selectTarget(s.id)}
                  aria-pressed={on}
                  className={`text-left rounded-xl border-2 px-2 py-1.5 flex items-center gap-2 transition-colors ${
                    pickerOpen ? 'invisible' : ''
                  } ${
                    on
                      ? 'border-accent-primary bg-sticky-sky/25 ring-4 ring-accent-primary/20 shadow-pop-sm'
                      : 'border-ink bg-board-bg hover:bg-board-subtle'
                  }`}
                >
                  <motion.div
                    className="flex items-center gap-2 min-w-0 flex-1"
                    initial={docking ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ delay: docking ? 0.28 + order * 0.09 : 0, duration: 0.2 }}
                  >
                    <CharacterAvatar character={ch} expression={expression} size="sm" speaking={on} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-sm font-black truncate">{ch.name}</span>
                        <span className={`shrink-0 text-[11px] font-black px-1.5 py-0.5 rounded-full border ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-ink-muted truncate">{ch.title}</div>
                      <div className="jp-wrap text-[11px] font-bold text-ink leading-snug line-clamp-2">
                        {stance !== 'ally' ? `味方にすると：${s.meeting.allyBenefit}` : '🤝 決裁バトルで助け舟を出してくれる'}
                      </div>
                    </div>
                  </motion.div>
                </motion.button>
              );
            })}
          </section>
          <AgreementSheet agreements={nemawashi.agreements} totalCount={agreementTotal} />
        </aside>

        {/* ===== 中央: 作戦会議タイムライン ===== */}
        <section
          aria-label="対話ステージ"
          className="lg:col-span-5 card-pop-sm bg-board-surface px-2.5 py-1.5 flex flex-col gap-1 lg:min-h-0"
        >
          <div className="shrink-0 flex items-center justify-between gap-2 pb-1 border-b-2 border-ink/15">
            <h2 className="text-xs font-black text-ink flex items-center gap-1.5">
              <MessagesSquare className="w-4 h-4 text-accent-primary" aria-hidden />
              <span>作戦会議タイムライン{pickerOpen ? '' : `（${activeCharacter.name}）`}</span>
            </h2>
            {!pickerOpen && (
              <span
                className={`shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full border ${
                  STANCE_BADGE[getMeetingStance(nemawashi, activeId)].cls
                }`}
              >
                {STANCE_BADGE[getMeetingStance(nemawashi, activeId)].label}
              </span>
            )}
          </div>
          <div
            ref={stageRef}
            onPointerMove={markActivity}
            onWheel={markActivity}
            onKeyDown={markActivity}
            className="flex-1 min-w-0 lg:min-h-0 lg:overflow-y-auto pr-1 pb-1 scroll-smooth">
            {pickerOpen ? null : dialoguePane}
          </div>
        </section>

        {/* ===== 右: ホワイトボード（相談画面と同じ付箋） ===== */}
        <EvidenceWhiteboard
          className="lg:col-span-4 lg:min-h-0"
          scenario={scenario}
          panelStates={nemawashi.panelStates}
          glowIds={glowIds}
        />
      </div>

      {trayArea}

      {/* ===== 冒頭: 「どちらに先に相談しますか？」 ===== */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            key="picker-backdrop"
            aria-hidden
            className="absolute inset-0 z-40 bg-board-bg/85 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
          />
        )}
      </AnimatePresence>
      {pickerOpen && (
        <div
          role="dialog"
          aria-label="相談する相手を選ぶ"
          className="absolute inset-0 z-40 overflow-y-auto flex flex-col items-center justify-center gap-4 p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-board-manila border-2 border-ink text-xs font-black">
              <Handshake className="w-3.5 h-3.5" aria-hidden /> STEP 2 仲間集め（根回し）
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-black text-ink">{pickerTitle}</h2>
            <p className="mt-1 text-xs sm:text-sm font-bold text-ink-muted">
              {stakeholderCount === 1
                ? '味方にすると、決裁バトルで助け舟を出してくれます。'
                : '相談する順番は自由。選んだ相手は左の一覧に入り、あとからいつでも切り替えられます。'}
            </p>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 max-w-[1180px]">
            {config.stakeholders.map((s, i) => {
              const ch = characterOf(s.characterId);
              if (!ch) return null;
              const badge = STANCE_BADGE[getMeetingStance(nemawashi, s.id)];
              const preview = s.meeting.statement.replace(/^「|」$/g, '');
              return (
                <motion.button
                  key={s.id}
                  layoutId={`member-${s.id}`}
                  type="button"
                  onClick={() => pickStakeholder(s.id)}
                  initial={{ opacity: 0, y: 28, rotate: i % 2 === 0 ? -2 : 2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  whileHover={{ y: -6, rotate: i % 2 === 0 ? -1 : 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.08 + i * 0.08 }}
                  className={`group card-pop bg-board-surface text-left p-3.5 flex flex-col gap-2 ${
                    stakeholderCount >= 4 ? 'w-[230px]' : 'w-[270px]'
                  } hover:bg-sticky-yellow/30`}
                >
                  <div className="flex items-center gap-3">
                    <CharacterAvatar
                      character={ch}
                      expression={STATUS_EXPRESSION[nemawashi.stakeholderStates[s.id] ?? 'unvisited']}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-lg font-black text-ink leading-tight">{ch.name}</div>
                      <div className="text-xs font-bold text-ink-muted leading-snug">{ch.title}</div>
                      <span className={`mt-1 inline-flex text-[11px] font-black px-1.5 py-0.5 rounded-full border ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl rounded-tl-sm border-2 border-ink bg-board-bg px-2.5 py-1.5 text-xs font-bold text-ink leading-relaxed">
                    <p className="line-clamp-3">「{preview}」</p>
                  </div>
                  <div className="jp-wrap text-xs font-black text-ink leading-snug">
                    🤝 味方にすると：<span className="font-bold">{s.meeting.allyBenefit}</span>
                  </div>
                  <span className="mt-auto self-end inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-sticky-yellow px-2.5 py-1 text-xs font-black text-ink shadow-pop-sm group-hover:translate-x-0.5 transition-transform">
                    この人に相談する <ArrowRight className="w-3.5 h-3.5" aria-hidden />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      <CardFlightOverlay flights={flights} />
      {stepCutOverlay}
      {cutinOverlay}
    </div>
  );
}

export default NemawashiScreen;
