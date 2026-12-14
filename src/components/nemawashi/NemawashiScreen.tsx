import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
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
  getMeetingStance,
  getRecommendedMeetingCards,
  listMeetingCardIds,
  MAX_EXECUTIVE_EVIDENCE,
  previewApprovalPercent,
  shuffleOptionsDeterministic,
} from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar, FdePlayerAvatar, type FdePlayerExpression } from '@/components/common';
import { useTypewriter } from '@/hooks/useTypewriter';
import { AgreementSheet } from './AgreementSheet';
import { BossPortrait, BossRoom, type BossAura } from './BossStage';
import { HandCardBack, HandCardFace, type HandCardFaceProps } from './AllyHand';
import {
  CardFlightOverlay,
  flightLandMs,
  flightsDoneMs,
  FLIGHT_STAGGER_S,
  type CardFlightPlan,
  type FlightRect,
} from './CardFlight';
import { EvidenceWhiteboard } from './EvidenceWhiteboard';
import { ROLE_BADGE } from './meetingTheme';
import type {
  CharacterProfile,
  ExecutiveGrade,
  ExecutiveTheme,
  Expression,
  MeetingCandidateCard,
  MeetingHook,
  MeetingStance,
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
          className={
            variant === 'boss'
              ? `mx-0.5 px-1.5 py-0.5 rounded-md border-b-4 font-black text-ink ${
                  seal
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                    : on
                      ? 'bg-amber-300 border-sky-500 ring-2 ring-ink'
                      : 'bg-yellow-200 border-amber-500 hover:bg-amber-200'
                } disabled:cursor-default`
              : `mx-0.5 px-1.5 py-px rounded-md border-2 font-black text-ink align-baseline transition-colors ${
                  seal
                    ? 'bg-sticky-mint/50 border-accent-success'
                    : on
                      ? 'bg-sticky-sky/60 border-accent-primary ring-2 ring-accent-primary/40'
                      : 'bg-sticky-yellow border-ink hover:bg-amber-300'
                } disabled:cursor-default`
          }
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
      ? 'rounded-3xl border-4 border-amber-300 bg-white text-slate-900 px-5 py-4 text-xl sm:text-2xl font-black leading-[1.75] shadow-[0_12px_44px_rgba(0,0,0,0.65)]'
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
          className="hidden lg:block absolute -left-[18px] top-10 w-0 h-0 border-y-[14px] border-y-transparent border-r-[20px] border-r-amber-300"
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

const FEED_CLASS: Record<Variant, Record<Tone, string>> = {
  light: {
    player:
      'self-end max-w-[96%] rounded-2xl border-2 border-sky-500 bg-sky-50 px-4 py-2 text-sm sm:text-base font-bold',
    target:
      'self-start max-w-[96%] rounded-2xl border-2 border-ink bg-white px-4 py-2 text-sm sm:text-base font-bold',
    strike:
      'self-start max-w-[96%] rounded-2xl border-[3px] border-amber-500 bg-amber-50 px-4 py-2 text-sm sm:text-base font-black',
    assist:
      'self-end max-w-[96%] rounded-2xl border-[3px] border-emerald-600 bg-emerald-50 px-4 py-2 text-sm sm:text-base font-black',
    coach:
      'self-stretch text-xs sm:text-sm font-bold text-ink/80 bg-board-subtle rounded-lg px-3 py-1.5',
  },
  boss: {
    player:
      'self-end max-w-[96%] rounded-2xl border-2 border-sky-300 bg-sky-100 text-slate-900 px-4 py-2 text-base sm:text-lg font-bold',
    target:
      'self-start max-w-[96%] rounded-2xl border-2 border-slate-300 bg-white text-slate-900 px-4 py-2 text-base sm:text-lg font-bold',
    strike:
      'self-start max-w-[96%] rounded-2xl border-4 border-rose-300 bg-rose-700 text-white px-4 py-2.5 text-lg sm:text-xl font-black shadow-[0_0_24px_rgba(244,63,94,0.45)]',
    assist:
      'self-end max-w-[96%] rounded-2xl border-4 border-amber-200 bg-amber-300 text-slate-900 px-4 py-2.5 text-lg font-black shadow-[0_0_24px_rgba(251,191,36,0.55)]',
    coach:
      'self-stretch text-xs sm:text-sm font-bold text-slate-100 bg-slate-800/90 border border-slate-600 rounded-lg px-3 py-1.5',
  },
};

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

  // 仲間集め: 相談画面の商談タイムラインと同じ「アバター付き吹き出し」で並べる
  if (variant === 'light') {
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
          <div className="min-w-0 max-w-[88%] bg-sticky-sky/25 border-2 border-accent-primary rounded-2xl rounded-tr-sm px-3 py-2 text-xs sm:text-sm font-bold text-ink leading-relaxed">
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
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={onClick}
        className={`flex items-start gap-2.5 ${done ? '' : 'cursor-pointer'}`}
      >
        {speaker && (
          <div className="shrink-0 flex flex-col items-center gap-0.5">
            <CharacterAvatar character={speaker} expression="neutral" size="sm" />
            <span className="text-xs font-black text-ink max-w-[64px] truncate">{speaker.name}</span>
          </div>
        )}
        <div className="min-w-0 max-w-[88%] bg-board-bg border-2 border-ink rounded-2xl rounded-tl-sm px-3 py-2 text-xs sm:text-sm font-bold text-ink leading-relaxed">
          <span className="jp-wrap whitespace-pre-line">{shown}</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: variant === 'boss' && entry.tone === 'strike' ? 0.94 : 1 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      onClick={onClick}
      className={`jp-wrap whitespace-pre-line ${FEED_CLASS[variant][entry.tone]} ${done ? '' : 'cursor-pointer'}`}
    >
      {shown}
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
  /** 光るワードを押してから手札の描画・計測が終わるまで、手札を伏せておく（1フレームのチラつき防止） */
  const flightKeyRef = useRef<string>('');
  const [intro, setIntro] = useState(boss);
  const [sheetOpen, setSheetOpen] = useState(false);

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
  }, [mode]);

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

  // 光るワードを押した瞬間、右ホワイトボードの付箋から下段の手札スロットへ事実カードが「配られる」
  const candidateKey = hookId ? `${activeId}:${hookId}` : '';
  useLayoutEffect(() => {
    flightKeyRef.current = candidateKey;
    if (boss || !hookId) {
      setFlights([]);
      setFlyingIds([]);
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
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-cand-card]'));
    const plans: CardFlightPlan[] = [];
    nodes.forEach((dst) => {
      const id = dst.dataset.candCard ?? '';
      const src =
        document.querySelector<HTMLElement>(`[data-wb-card="${CSS.escape(id)}"]`) ??
        document.querySelector<HTMLElement>(`[data-endorse-src~="${CSS.escape(id)}"]`);
      const to = rectOf(dst);
      const fromRaw = src ? rectOf(src) : null;
      if (!src || !to || !fromRaw) return;
      let face: CardFlightPlan['face'];
      try {
        face = JSON.parse(dst.dataset.cardFace ?? '') as CardFlightPlan['face'];
      } catch {
        return;
      }
      const index = plans.length;
      plans.push({
        id,
        from: clampToBoard(fromRaw, src),
        to,
        delay: index * FLIGHT_STAGGER_S,
        index,
        face,
      });
    });
    setFlights(plans);
    setFlyingIds(plans.map((p) => p.id));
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
  const cardsLocked = stageClosed || (softened && !canAddEvidence);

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

  const selectTarget = (id: string) => {
    if (busy) return;
    sfx.playClick();
    setActiveId(id);
    setHookId(null);
    setCardId(null);
  };

  const handlePlay = () => {
    if (!hookId || !cardId || busy || cardsLocked) return;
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
            {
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
        push(key, 'coach', '🧭 根拠を1枚追加した。これで決め手を選ぼう。');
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
          push(key, 'coach', '🧭 助け舟は出た。でも決め手は自分で選ぶ。ここで最善の一手を選べば完全突破。');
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

  const handleStakeholderChoice = (choiceId: string) => {
    if (!stakeholder || busy) return;
    const choice = stakeholder.meeting.choices.find((c) => c.id === choiceId);
    const key = stakeholder.id;
    const character = characterOf(stakeholder.characterId);
    sfx.playPlayerSpeak();
    const action = chooseStakeholderPolicy(key, choiceId);
    if (!action || !action.ok || !choice) return;
    push(key, 'player', quoteLine(choice.label));
    setBusy(true);
    later(() => {
      push(key, 'target', quoteLine(action.dialogue));
      if (action.coaching) push(key, 'coach', `🧭 ${action.coaching}`);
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

  const handleExecutiveChoice = (policyId: string) => {
    if (!question || busy) return;
    const policy = question.policies.find((p) => p.id === policyId);
    const key = question.id;
    sfx.playPlayerSpeak();
    const result = chooseExecutivePolicy(key, policyId);
    if (!result || !policy) return;
    push(key, 'player', quoteLine(policy.label));
    setBusy(true);
    later(() => {
      push(key, 'target', quoteLine(result.dialogue));
      push(key, 'coach', `🧭 ${result.coaching}`);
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
  const agreementTotal = config.stakeholders.length + config.executiveQuestions.length;
  const glowIds = candidates.map((c) => c.cardId);

  const renderCandidate = (cand: MeetingCandidateCard) => {
    const id = cand.cardId;
    if (cand.locked) {
      const recoverer = cand.recoveryStakeholderId
        ? config.stakeholders.find((s) => s.id === cand.recoveryStakeholderId)
        : undefined;
      return (
        <div
          key={id}
          className="relative rounded-2xl border-[3px] border-dashed border-slate-400 bg-slate-100 p-2.5 flex flex-col gap-1.5 text-slate-600 min-h-[112px] w-full h-full"
          aria-label="未獲得カード"
        >
          <div className="inline-flex items-center gap-1 self-start text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-300 text-slate-800">
            <Lock className="w-3 h-3" aria-hidden /> 🔒 未獲得
          </div>
          <div className="jp-wrap text-sm font-black leading-snug text-slate-700 blur-[0.4px]">
            {cand.fogTitle ?? '前半で確認できなかった事実'}に関する裏付け
          </div>
          <div className="jp-wrap text-[11px] font-bold leading-snug">
            前半で深掘りできなかった事実です。ここに刺さる証拠だったかもしれません。
          </div>
          {recoverer ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRecover(recoverer.id)}
              className="btn-pop mt-auto px-2.5 py-1.5 rounded-lg bg-white text-ink text-xs font-black inline-flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" aria-hidden />
              🔍 予備1手で今すぐ取りに行く（残り{nemawashi.spareActionsLeft}回）
            </button>
          ) : (
            <div className="mt-auto text-[11px] font-black text-slate-500">
              予備の1手がないため、今回は取り戻せません
            </div>
          )}
        </div>
      );
    }
    const face = faceOf(id);
    if (!face) return null;
    const panel = scenario.panels.find((p) => p.id === id);
    const info = panel ? null : endorsementInfo(id);
    const on = cardId === id;
    const used = playedIds.includes(id);
    const fresh = freshCardIds.includes(id);
    const flying = flyingIds.includes(id);
    const base = panel
      ? ROLE_BADGE[panel.category].cls
      : 'bg-gradient-to-br from-amber-200 via-yellow-100 to-amber-300 border-amber-600 text-amber-950';
    const roleLabel = panel
      ? ROLE_BADGE[panel.category].label
      : `🤝 ${info?.owner.departmentLabel ?? ''}のお墨付き${info?.conditional ? '（条件付き）' : ''}`;
    return (
      <motion.button
        key={id}
        type="button"
        data-cand-card={id}
        initial={fresh ? { y: -120, scale: 1.4, opacity: 0 } : false}
        animate={{ y: on ? -8 : 0, scale: on ? 1.03 : 1, opacity: flying ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16, opacity: { duration: 0.12 } }}
        disabled={used || busy || cardsLocked || flying}
        aria-pressed={on}
        onClick={() => {
          sfx.playClick();
          setCardId((cur) => (cur === id ? null : id));
        }}
        className={`relative text-left rounded-2xl border-[3px] p-2.5 min-h-[112px] w-full h-full flex flex-col gap-1 ${base} ${
          on
            ? 'ring-4 ring-amber-400 shadow-[6px_8px_0_#1F2430]'
            : 'shadow-[4px_4px_0_#1F2430] hover:-translate-y-1 hover:shadow-[5px_6px_0_#1F2430]'
        } ${used ? 'opacity-50' : ''} ${fresh ? 'ring-4 ring-amber-400' : ''} disabled:cursor-not-allowed`}
      >
        {!panel && <Sparkles className="absolute top-2 right-2 w-5 h-5 text-amber-600" aria-hidden />}
        <div className="shrink-0 text-[11px] font-black leading-tight pr-6">{roleLabel}</div>
        <div className="jp-wrap text-base font-black leading-snug">{face.headline}</div>
        <div className="jp-wrap mt-auto text-[11px] font-bold leading-snug opacity-80 line-clamp-2">
          {panel?.summary ?? `${info?.owner.meeting.allyBenefit ?? ''}と言ってくれたお墨付き`}
        </div>
        <div className="shrink-0 min-h-[1rem] text-xs font-black">
          {used ? '✔ ぶつけ済み' : on ? '✔ このカードで切り返す' : ''}
        </div>
      </motion.button>
    );
  };

  // ===== 共通パーツ（見た目は mode で切り替える） =====

  const statementEl = (
      <Statement
        key={`${targetKey}:${meeting.statement}`}
        text={meeting.statement}
        hooks={meeting.hooks}
        selectedHookId={hookId}
        sealByHookId={sealByHookId}
        disabled={cardsLocked || busy}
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
    <div ref={stageInnerRef} className={`flex flex-col ${boss ? 'gap-3 my-auto' : 'gap-2.5'} min-w-0`}>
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
              <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-ink">
                <Sparkles className="w-3 h-3" aria-hidden /> 光るワードをクリック
              </span>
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
              onTyped={() => seen.current.add(`e:${e.id}`)}
            />
          ))}
        </div>
      )}

      {/* 勝負どころ3択 */}
      {softened && !stageClosed && !busy && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`relative overflow-hidden rounded-2xl border-[3px] p-3 ${
            boss
              ? 'border-amber-300 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-[0_0_30px_rgba(251,191,36,0.4)]'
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
            <div className="text-lg font-black mb-2 text-amber-200">⚔️ 決め手を選べ！最後は自分の判断で</div>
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
            <div className="jp-wrap mb-2 text-xs font-bold leading-snug text-amber-200">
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
            push(concernId, 'coach', '🧭 手持ちの根拠なしで、未確認の点を明示して答える場面に入った。');
          }}
          className={`self-start text-xs font-black underline underline-offset-4 ${
            boss ? 'text-slate-300 hover:text-white' : 'text-ink/70 hover:text-ink'
          }`}
        >
          🙇 刺さるカードがない…未確認を明示して答える
        </button>
      )}

      {stageClosed && !isExecutive && stakeholderAllied && (
        <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-sm font-black">
          🤝 {activeCharacter.name}は味方になりました。決裁バトルでは『{benefitFor(activeId)}』の追及に助け舟を出してくれます。
        </div>
      )}
      {stageClosed && !isExecutive && !stakeholderAllied && (
        <div className="rounded-xl border-2 border-ink bg-board-subtle px-3 py-2 text-sm font-bold">
          予備の1手を使い切っているため、{activeCharacter.name}への再挑戦はできません。
        </div>
      )}
      {stageClosed && isExecutive && resolvedResult && (
        <div className="rounded-xl border-2 border-amber-300 bg-slate-800 px-3 py-2 text-sm font-black text-white">
          {GRADE_MARK[resolvedResult.grade]} この懸念は決着しました。
        </div>
      )}
    </div>
  );

  const cardsPane = (
    <section aria-label="証拠カード" className="shrink-0">
      {!hookId || !selectedHook ? (
        <div
          className={`rounded-2xl border-[3px] border-dashed px-4 py-3 text-center ${
            boss ? 'border-amber-200/60 bg-slate-900/70 text-white' : 'border-ink/50 bg-white/70'
          }`}
        >
          <div className="text-sm sm:text-base font-black">
            {cardsLocked
              ? '🃏 証拠カードの出番は終わりました。決め手の選択に集中しよう。'
              : '👆 相手の言葉の光るワードをクリックすると、事実カードが手札に飛んできます'}
          </div>
          <div className={`mt-0.5 text-xs font-bold ${boss ? 'text-slate-300' : 'text-ink/60'}`}>
            手札{cardIds.length}枚・予備の1手 残り{nemawashi.spareActionsLeft}回
          </div>
        </div>
      ) : (
        <motion.div
          key={`cards:${hookId}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex flex-wrap items-end justify-between gap-2 mb-1">
            <div className="min-w-0">
              <div className={`jp-wrap text-sm sm:text-base font-black ${boss ? 'text-white' : ''}`}>
                🃏 『{selectedHook.text}』にぶつけられそうな証拠カード
              </div>
              <div className={`jp-wrap text-xs font-bold ${boss ? 'text-slate-300' : 'text-ink/70'}`}>
                {isExecutive ? `根拠は最大2枚（${playedIds.length}/2）。` : ''}
                🔒 のカードは、前半で深掘りできなかった事実です。別のワードを押すとカードが切り替わります。
              </div>
            </div>
            <div className="text-xs font-black rounded-full border-2 border-ink bg-white text-ink px-3 py-1">
              予備の1手：残り{nemawashi.spareActionsLeft}回
            </div>
          </div>
          <div className="grid items-stretch auto-rows-fr gap-2 grid-cols-2 xl:grid-cols-4 p-1">
            {candidates.map((cand) => renderCandidate(cand))}
          </div>

          {otherRecoverables.length > 0 && nemawashi.spareActionsLeft > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {otherRecoverables.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleRecover(s.id)}
                  className="btn-pop px-3 py-1.5 rounded-lg bg-white text-ink text-xs font-black inline-flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  🔍 予備1手で追加確認（残り{nemawashi.spareActionsLeft}回）：{s.recovery.promptLabel}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </section>
  );

  const previewPane = (
    <section
      aria-label="使用前プレビュー"
      className={`rounded-2xl border-[3px] px-3 py-1.5 flex flex-wrap items-center gap-3 shrink-0 ${
        boss
          ? 'border-amber-300 bg-slate-800 text-white shadow-[0_0_20px_rgba(251,191,36,0.25)]'
          : 'border-ink bg-sky-50 shadow-[3px_3px_0_#1F2430]'
      }`}
    >
      <div className="jp-wrap flex-1 min-w-[240px] text-sm font-bold leading-snug">
        {selectedHook && selectedFace ? (
          <>
            <div className={`text-xs font-black ${boss ? 'text-amber-200' : 'text-ink/70'}`}>
              狙う語句：{selectedHook.text}
            </div>
            💬 このカードで切り返す：『{selectedFace.pitch}』
          </>
        ) : (
          <span className={boss ? 'text-slate-300' : 'text-ink/70'}>
            {cardsLocked
              ? '勝負どころの3択に集中しよう。'
              : '光るワードとカードを選ぶと、ここに切り返しの台詞が全文で出ます。'}
          </span>
        )}
      </div>
      <button
        type="button"
        disabled={!selectedHook || !selectedFace || busy || cardsLocked}
        onClick={handlePlay}
        className="btn-pop px-5 py-2 rounded-xl bg-sticky-yellow text-ink font-black text-base disabled:opacity-50 inline-flex items-center gap-1.5"
      >
        🗣️ ぶつける！
      </button>
    </section>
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

  // ===== Phase 3: 決裁バトル（重厚・壮大なボス戦ステージ） =====
  if (boss) {
    const aura: BossAura = resolvedResult ? 'resolved' : softened ? 'softened' : 'threat';
    return (
      <BossRoom className="lg:h-full">
        <div className="relative mx-auto w-full max-w-[1500px] p-2 sm:p-3 flex flex-col gap-2 lg:h-full lg:overflow-y-auto">
          {/* ヘッダー: 懸念タブ・承認メーター・助っ人・合意書・最終決裁 */}
          <header className="shrink-0 grid gap-2 lg:grid-cols-[auto_1fr_auto] items-center rounded-2xl border-2 border-amber-300/70 bg-slate-950/80 px-3 py-2">
            <div>
              <h1 className="text-lg sm:text-xl font-black text-amber-200 tracking-wide">
                🏛️ 決裁バトル — 最後の砦
              </h1>
              <div className="text-xs font-bold text-slate-300">
                決裁者の懸念 {resolvedCount}/{config.executiveQuestions.length} 決着
                {!allResolved && '（未決着のまま仰ぐと不利になります）'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <div className="flex gap-1.5">
                {config.executiveQuestions.map((q) => {
                  const r = results.find((x) => x.questionId === q.id);
                  const open = nemawashi.softenedIds.includes(q.id);
                  const chosen = concernId === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        if (busy) return;
                        sfx.playClick();
                        setConcernId(q.id);
                        setHookId(null);
                        setCardId(null);
                      }}
                      className={`text-xs font-black rounded-lg border-2 px-2.5 py-1.5 ${
                        chosen
                          ? 'border-amber-300 bg-amber-200 text-slate-900'
                          : 'border-slate-500 bg-slate-800 text-slate-100 hover:bg-slate-700'
                      }`}
                      title={`${THEME_LABEL[q.theme]}の懸念`}
                    >
                      {THEME_LABEL[q.theme]} {r ? GRADE_MARK[r.grade] : open ? '✨' : '◯'}
                    </button>
                  );
                })}
              </div>
              <div className="min-w-[180px] flex-1 max-w-[260px]">
                <div className="flex justify-between text-[11px] font-black text-slate-200">
                  <span>🏛️ 決裁承認メーター</span>
                  <span>{approval}%</span>
                </div>
                <div className="h-3 rounded-full border-2 border-slate-400 bg-slate-800 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-amber-300 to-emerald-400"
                    initial={false}
                    animate={{ width: `${approval}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5" aria-label="助っ人">
                {config.stakeholders.map((s) => {
                  const ch = characterOf(s.characterId);
                  const stance = getMeetingStance(nemawashi, s.id);
                  if (!ch) return null;
                  return (
                    <span
                      key={s.id}
                      title={`${ch.name}（${STANCE_BADGE[stance].label}）`}
                      className={`text-[11px] font-black rounded-full border-2 px-2 py-0.5 ${
                        stance === 'ally'
                          ? 'border-emerald-300 bg-emerald-600 text-white'
                          : 'border-slate-500 bg-slate-800 text-slate-300'
                      }`}
                    >
                      {stance === 'ally' ? '🤝' : '・'} {s.departmentLabel}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center gap-2 relative">
              <button
                type="button"
                onClick={() => setSheetOpen((v) => !v)}
                className="text-xs font-black rounded-lg border-2 border-amber-200 bg-[#fffdf5] text-ink px-2.5 py-1.5"
              >
                📜 合意書 {agreementCount}/{agreementTotal}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleFinish}
                className={`btn-pop px-4 py-2 rounded-xl font-black text-sm inline-flex items-center gap-1.5 ${
                  allResolved
                    ? 'bg-amber-300 text-slate-900 animate-pulse shadow-[0_0_24px_rgba(251,191,36,0.8)]'
                    : 'bg-white text-ink'
                }`}
              >
                <Gavel className="w-4 h-4" /> 最終決裁を仰ぐ
              </button>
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

          <div className="grid gap-3 lg:grid-cols-[minmax(260px,32%)_minmax(0,1fr)] lg:flex-1 lg:min-h-[500px]">
            <div className="lg:min-h-0">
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
            </div>
            <div className="flex flex-col gap-2 min-w-0 lg:min-h-0">
              <div
                ref={stageRef}
                aria-label="対話ステージ"
                className="lg:flex-1 lg:min-h-[220px] overflow-y-auto pr-1 py-1 scroll-smooth flex flex-col"
              >
                {dialoguePane}
              </div>
              {cardsPane}
              {previewPane}
            </div>
          </div>
        </div>

        {/* オープニング */}
        <AnimatePresence>
          {intro && (
            <motion.div
              key="boss-intro"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/90"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIntro(false)}
            >
              <motion.div
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                className="text-center"
              >
                <div className="text-sm font-black tracking-[0.5em] text-amber-300">FINAL BATTLE</div>
                <div className="mt-2 text-5xl sm:text-7xl font-black text-white drop-shadow-[0_0_30px_rgba(251,191,36,0.8)]">
                  🏛️ 決裁バトル
                </div>
                <div className="mt-3 text-base font-bold text-slate-200">
                  {activeCharacter.name}が、最後の関門として立ちはだかる…！
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {cutinOverlay}
      </BossRoom>
    );
  }

  // ===== Phase 2: 仲間集め（相談画面と同じ語彙: 3カラムのボード＋下段の手札トレイ） =====
  const handFaceOf = (cand: MeetingCandidateCard): HandCardFaceProps | null => {
    const id = cand.cardId;
    const panel = scenario.panels.find((p) => p.id === id);
    if (cand.locked) {
      return {
        kind: 'locked',
        label: '🔒 未獲得',
        code: panel?.code,
        headline: `${cand.fogTitle ?? '前半で確認できなかった事実'}の裏付け`,
      };
    }
    const face = faceOf(id);
    if (!face) return null;
    if (panel) {
      return {
        kind: 'fact',
        category: panel.category,
        code: panel.code,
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

  const renderAllyCard = (cand: MeetingCandidateCard) => {
    const id = cand.cardId;
    const face = handFaceOf(cand);
    if (!face) return null;
    // 飛来中（＋候補が切り替わった直後の計測前）は伏せておき、ゴーストが着地した瞬間に本物を見せる
    const hidden = flyingIds.includes(id) || flightKeyRef.current !== candidateKey;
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
        <HandCardFace
          {...face}
          footer={
            recoverer ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRecover(recoverer.id)}
                title={`予備の1手で今すぐ取りに行く（残り${nemawashi.spareActionsLeft}回）`}
                className="btn-pop w-full px-2 py-0.5 rounded-lg bg-board-surface text-ink text-[11px] font-black inline-flex items-center justify-center gap-1"
              >
                <Search className="w-3 h-3" aria-hidden /> 予備1手で取りに行く
              </button>
            ) : (
              <span className="text-[11px] font-black text-ink-muted">予備の1手がなく取り戻せない</span>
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
      <div
        key={id}
        data-cand-card={id}
        data-card-face={JSON.stringify(face)}
        className={`relative h-full min-w-0 rounded-xl ${hidden ? 'bg-ink/10' : ''}`}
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
      </div>
    );
  };

  const slotCount = 4;
  const allyTray = (
    <section
      aria-label="手札"
      className="relative shrink-0 card-pop-sm bg-board-manila px-2 py-1.5 flex flex-col gap-1.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1">
        <div className="jp-wrap min-w-0 flex-1 text-xs sm:text-sm font-black text-ink flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-accent-primary shrink-0" aria-hidden />
          {cardsLocked ? (
            <span>手札の出番は終わり！ 勝負どころの一手に集中しよう</span>
          ) : selectedHook ? (
            <span>
              手札 →
              <span className="mx-1 px-2 py-0.5 rounded bg-sticky-yellow border border-ink">
                {selectedHook.text}
              </span>
              にぶつける事実カードを1枚選ぼう
              <span className="ml-1 text-xs font-bold text-ink-muted">（🔒は前半で掘れなかった事実）</span>
            </span>
          ) : (
            <span>光るワードをクリックすると、ホワイトボードから事実カードが配られる</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
          <span className="px-2 py-0.5 rounded-full border border-ink bg-board-surface">🃏 手持ち {cardIds.length}枚</span>
          <span className="px-2 py-0.5 rounded-full border border-ink bg-sticky-yellow">
            予備の1手 {nemawashi.spareActionsLeft}
          </span>
          {selectedHook &&
            nemawashi.spareActionsLeft > 0 &&
            otherRecoverables.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={busy}
                onClick={() => handleRecover(s.id)}
                title={s.recovery.promptLabel}
                className="btn-pop max-w-[260px] px-2.5 py-0.5 rounded-full bg-sticky-mint text-ink text-xs font-black inline-flex items-center gap-1"
              >
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden />
                <span className="truncate">追加確認：{s.recovery.promptLabel}</span>
              </button>
            ))}
        </div>
      </div>

      <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(300px,34%)]">
        <div className="grid grid-cols-2 sm:grid-cols-4 auto-rows-[104px] gap-2 p-0.5 lg:self-center">
          {selectedHook && !cardsLocked ? (
            <>
              {candidates.map((cand) => renderAllyCard(cand))}
              {Array.from({ length: Math.max(0, slotCount - candidates.length) }, (_, i) => (
                <HandCardBack key={`rest-${i}`} index={candidates.length + i} dim />
              ))}
            </>
          ) : (
            Array.from({ length: slotCount }, (_, i) => (
              <HandCardBack key={`back-${i}`} index={i} dim={cardsLocked} />
            ))
          )}
        </div>

        {/* 使用前プレビュー＋ぶつける（相談画面の行動プレビュー帯と同じ白い枠） */}
        {/* 台詞が長いときは上へ伸ばして全文を見せる（高さ固定だと末尾が切れる） */}
        <div className="relative min-w-0 lg:h-[104px]">
        <div className="lg:absolute lg:inset-x-0 lg:bottom-0 lg:min-h-full z-20 bg-board-surface border-2 border-ink rounded-xl px-3 py-1.5 flex items-end gap-2">
          <div className="jp-wrap flex-1 min-w-0 self-stretch text-xs font-bold leading-snug text-ink">
            {selectedHook && selectedFace ? (
              <>
                <div className="text-xs font-black text-accent-primary">💬 このカードで切り返す</div>
                <div>『{selectedFace.pitch}』</div>
              </>
            ) : (
              <span className="text-ink-muted">
                {cardsLocked
                  ? '勝負どころの選択肢から、現場に寄り添った一手を選ぼう。'
                  : selectedHook
                    ? '手札のカードを1枚選ぶと、ここに切り返しの台詞が出ます。'
                    : '① 相手の言葉の光るワードを押す → ② 手札を1枚選ぶ → ③ ぶつける！'}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!selectedHook || !selectedFace || busy || cardsLocked}
            onClick={handlePlay}
            className="btn-pop shrink-0 px-3.5 py-2 rounded-xl bg-sticky-yellow text-ink font-black text-sm disabled:opacity-50 inline-flex flex-col items-center leading-tight"
          >
            <span className="text-lg" aria-hidden>🗣️</span>
            ぶつける！
          </button>
        </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="relative mx-auto w-full max-w-[1680px] px-3 sm:px-4 py-1.5 flex flex-col gap-1.5 lg:h-full lg:overflow-y-auto">
      {/* ヘッダー（相談画面の案件ヘッダーと同じ白い枠） */}
      <header className="shrink-0 card-pop-sm bg-board-surface px-3 py-1 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-md bg-board-manila border-2 border-ink text-xs font-black shrink-0">
            STEP 2
          </span>
          <h1 className="text-sm sm:text-base font-black text-ink shrink-0 flex items-center gap-1.5">
            <Handshake className="w-4 h-4 text-accent-primary" aria-hidden /> 仲間集め — 作戦会議
          </h1>
          <span className="hidden md:inline text-xs font-bold text-ink-muted truncate">
            現場の仲間を口説いて味方にしよう。味方は決裁バトルで助け舟を出してくれる。
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sticky-mint/60 border border-ink text-xs font-black">
            <Users className="w-3.5 h-3.5" aria-hidden /> 味方 {alliedCount}/{config.stakeholders.length}
          </span>
          <motion.button
            type="button"
            disabled={busy}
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
        <aside className="lg:col-span-3 flex flex-col gap-2 lg:min-h-0 lg:overflow-y-auto lg:pr-1 pb-1">
          <section aria-label="会議メンバー" className="shrink-0 card-pop-sm bg-board-surface p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 pb-1 border-b-2 border-ink/15">
              <h2 className="text-sm font-black text-ink flex items-center gap-1.5">
                <Users className="w-4 h-4 text-accent-primary" aria-hidden /> 口説く相手
              </h2>
              <span className="text-xs font-bold text-ink-muted">クリックで切替</span>
            </div>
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
              return (
                <button
                  key={s.id}
                  type="button"
                  data-endorse-src={endorseIds || undefined}
                  onClick={() => selectTarget(s.id)}
                  aria-pressed={on}
                  className={`text-left rounded-xl border-2 px-2 py-1.5 flex items-center gap-2 transition-all ${
                    on
                      ? 'border-accent-primary bg-sticky-sky/25 ring-4 ring-accent-primary/20 shadow-pop-sm'
                      : 'border-ink bg-board-bg hover:bg-board-subtle'
                  }`}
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
                </button>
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
              <span>作戦会議タイムライン（{activeCharacter.name}）</span>
            </h2>
            <span
              className={`shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full border ${
                STANCE_BADGE[getMeetingStance(nemawashi, activeId)].cls
              }`}
            >
              {STANCE_BADGE[getMeetingStance(nemawashi, activeId)].label}
            </span>
          </div>
          <div ref={stageRef} className="flex-1 min-w-0 lg:min-h-0 lg:overflow-y-auto pr-1 pb-1 scroll-smooth">
            {dialoguePane}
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

      {allyTray}

      <CardFlightOverlay flights={flights} />
      {cutinOverlay}
    </div>
  );
}

export default NemawashiScreen;
