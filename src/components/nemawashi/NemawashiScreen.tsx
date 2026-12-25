import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Gavel,
  Handshake,
  Lightbulb,
  MessagesSquare,
  Search,
  Sparkles,
  TrendingDown,
  Users,
} from 'lucide-react';
import { useCaseScenario } from '@/data/caseCatalog';
import {
  getActiveStakeholderMeeting,
  getMeetingStance,
  getMeetingHand,
  getStakeholderEntry,
  startsAtChoice,
  getPendingHookHits,
  hasAnswerInHand,
  meetingAnswerAvailable,
  meetingRetryOutlook,
  noEvidencePlayerLine,
  NO_EVIDENCE_CARD_SUB,
  NO_EVIDENCE_CARD_TITLE,
  listMeetingCardIds,
  MAX_EXECUTIVE_EVIDENCE,
  previewApprovalPercent,
  RISK_RECHECK_OPTIONS,
  RISK_UNVERIFIED_OPTIONS,
  RISK_RECHECK_PROMPT,
  shuffleOptionsDeterministic,
  buildTalkReflection,
  getTensionSpent,
  isTensionEnabled,
  isTopicClosed,
  TENSION_LIMIT,
} from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar, FdePlayerAvatar, GameStageShell, GlossaryText, StatusBadge, type MobileSheetSpec, type StatusBadgeTone, type FdePlayerExpression } from '@/components/common';
import {
  decideSnapshot,
  freezeSnapshot,
  resolveDisplayState,
  type DisplaySnapshot,
} from '@/components/common/displaySnapshot';
import { useTypewriter } from '@/hooks/useTypewriter';
import { AgreementSheet } from './AgreementSheet';
import { WorkloadAftermath } from './WorkloadAftermath';
import { BossPortrait, BossRoom, type BossAura } from './BossStage';
import { HandCardFace, HandHintSlot, type HandCardFaceProps } from './AllyHand';
import {
  HandDetailSheet,
  HandDetailToggle,
  detailFromFace,
  detailPreviewId,
  keepPinInHand,
  toggleDetailPin,
  type HandCardDetail,
} from './HandCardDetail';
import {
  CardFlightOverlay,
  flightLandMs,
  flightsDoneMs,
  FLIGHT_STAGGER_S,
  type CardFlightPlan,
  type FlightRect,
} from './CardFlight';
import { EvidenceWhiteboard } from './EvidenceWhiteboard';
import { RecoverMenu } from './RecoverMenu';
import { bossPreviewLine, computeBossProgress } from './bossProgress';
import { buildBossReview, verdictBandLine, type BossReview, type VerdictTone } from './bossVerdict';
import { buildAllyReview, type AllyChoiceQuality } from './allyVerdict';
import type {
  CharacterProfile,
  ExecutiveAnswerResult,
  ExecutiveGrade,
  ExecutiveQuestion as ExecutiveQuestionConfig,
  ExecutiveTheme,
  Expression,
  InitialMeetingAttitude,
  MeetingCandidateCard,
  MeetingHook,
  MeetingStance,
  NemawashiConfig,
  NemawashiSessionState,
  NemawashiStakeholder,
  RiskRecheckChoiceId,
  RiskRecheckOutcome,
  StakeholderStatus,
  TalkReflection,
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

const QUICK_PLAY_KEY = 'fde.quickPlay';

function readQuickPlay(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(QUICK_PLAY_KEY) === '1';
  } catch {
    return false;
  }
}

function writeQuickPlay(on: boolean): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(QUICK_PLAY_KEY, on ? '1' : '0');
  } catch {
    /* 保存できなくても動作は続ける */
  }
}

type StanceBadge = { label: string; tone: StatusBadgeTone };

const STANCE_BADGE: Record<MeetingStance, StanceBadge> = {
  oppose: { label: '😠 反対', tone: 'danger' },
  // 正式な条件付き協力。冒頭の「😊 前向き」から下がったように見えない表記にする（ADR-0018 追補）
  wait: { label: '🙂 条件付き協力', tone: 'warning' },
  ally: { label: '🤝 味方', tone: 'success' },
};

/** 話し合いを打ち切った相手のバッジ（ADR-0019。色だけに頼らず文言で示す） */
const CLOSED_BADGE: StanceBadge = { label: '🛑 打ち切り', tone: 'neutral' };

/**
 * 仲間集めの冒頭（未訪問のあいだ）の態度バッジ（ADR-0018）。聞き込みからの引き継ぎで決まる表示だけで、
 * 正式な協力（味方数・助け舟・横槍）には数えない。訪問後は STANCE_BADGE（正式な協力）に切り替わる。
 */
const ENTRY_BADGE: Record<InitialMeetingAttitude, StanceBadge> = {
  conditional: { label: '😊 前向き', tone: 'info' },
  undecided: { label: '🤔 未判断', tone: 'neutral' },
  oppose: STANCE_BADGE.oppose,
};

const ENTRY_EXPRESSION: Record<InitialMeetingAttitude, Expression> = {
  conditional: 'neutral',
  undecided: 'guarded',
  oppose: 'guarded',
};

/** 相手の立場バッジ（未訪問で引き継ぎがあれば冒頭の態度、それ以外は正式な協力） */
function stanceBadgeOf(state: NemawashiSessionState, id: string): StanceBadge {
  // ADR-0019: 話し合いを打ち切った相手（条件付き合意を維持した相手は、協力の表示のまま）
  if (isTopicClosed(state, id) && state.stakeholderStates[id] === 'hold') return CLOSED_BADGE;
  const entry = getStakeholderEntry(state, id);
  if (entry && !state.visitedStakeholderIds.includes(id)) return ENTRY_BADGE[entry.initialAttitude];
  return STANCE_BADGE[getMeetingStance(state, id)];
}

const STATUS_EXPRESSION: Record<StakeholderStatus, Expression> = {
  unvisited: 'guarded',
  hold: 'angry',
  conditional: 'neutral',
  allied: 'impressed',
};

/** 相手の表情（未訪問で引き継ぎがあれば冒頭の態度に合わせる） */
function stakeholderExpressionOf(state: NemawashiSessionState, id: string): Expression {
  const status = state.stakeholderStates[id] ?? 'unvisited';
  const entry = getStakeholderEntry(state, id);
  if (entry && status === 'unvisited') return ENTRY_EXPRESSION[entry.initialAttitude];
  return STATUS_EXPRESSION[status];
}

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

/** 危険な方針の再確認（ADR-0009 追補）の決着表示 */
const RISK_MARK: Record<RiskRecheckOutcome, string> = {
  avoided: '🛑',
  mitigated: '🟡',
  burned: '⚠️',
};

const STATUS_RESULT: Record<StakeholderStatus, string> = {
  unvisited: '・',
  hold: '😠 保留のまま',
  conditional: '🟡 条件付きで協力',
  allied: '🤝 味方になった',
};

const EXECUTIVE_KEY = 'president';

/** 語句が2つ以上ある相手に1つ目が刺さったときの案内（どのカードが刺さるかは言わない） */
const PARTIAL_GUIDE = '相手はまだ気にしていることがあるようだ。手札からもう1枚選ぼう。';

/** 迷い対策の見出し: 事実カードを選ぶ場面と、進め方（3択）を選ぶ場面 */
const STEP_HEADING = {
  fact: '① 事実を示す',
  plan: '② 進め方を提案する',
} as const;

type Tone = 'player' | 'target' | 'strike' | 'assist' | 'coach' | 'penalty' | 'review' | 'verdict' | 'reflect';

/** 仲間集めの miss 直後の通知（ADR-0017）。上限到達後は点数を出さない */
function accuracyNotice(delta: number | undefined, tensionLeft?: number, closed = false): string {
  const tension = tensionLeft === undefined ? '' : `／話し合いの余裕 −1（残り${tensionLeft}回）`;
  // 打ち切り後は選び直せないので「選び直そう」は付けない（ADR-0019）
  const tail = closed ? '' : '。返答を踏まえて選び直そう';
  return delta && delta > 0
    ? `懸念への応答精度 −${delta}${tension}${tail}`
    : `懸念への応答精度（減点は上限に達しています）${tension}${tail}`;
}

/**
 * 話し合いの余裕だけが減ったときの通知（決裁の外し・3択の bad。ADR-0019）。
 * 外しのコーチングにはすでに予告が入るので、予告を添えるのは3択の bad（withWarning）のときだけ
 */
function tensionNotice(left: number, withWarning = false): string {
  return withWarning && left <= 1
    ? '話し合いの余裕 −1（残り1回）。次もずれたら、この話し合いは終了します'
    : `話し合いの余裕 −1（残り${left}回）`;
}
type Variant = 'light' | 'boss';

interface Exchange {
  id: number;
  tone: Tone;
  text: string;
  /** 発言者（助け舟は助っ人本人のアバターで出す） */
  speaker?: CharacterProfile;
  /** 決裁バトルで懸念が決着したときの手応え＋総評（tone: 'review'）。会話欄に残り、見返せる */
  review?: BossReview;
  /** 手札を出した直後の当たり外れ（tone: 'verdict'）。true=刺さった／false=的外れ */
  ok?: boolean;
  /** 打ち切り・決着後の振り返り（tone: 'reflect'。ADR-0019） */
  reflection?: TalkReflection;
  /** 打ち切りを直前の手応え（総評の見出し）で告げ済み。振り返りの見出しで同じ文を繰り返さない */
  closureAnnounced?: boolean;
  /** 総評の出どころ（決裁バトル／仲間集めの3択）。チュートリアルの回避対象を分けるためだけに使う */
  reviewScope?: 'boss' | 'ally';
}

/** lg（1024px）以上か。GameStageShell と同じ判定で、PC/スマホどちらのツリーが出ているかを知る（自動スクロールの付け直し用） */
function useIsDesktopView(): boolean {
  const query = '(min-width: 1024px)';
  const read = () =>
    typeof window === 'undefined' || typeof window.matchMedia !== 'function' ? true : window.matchMedia(query).matches;
  const [isDesktop, setIsDesktop] = useState<boolean>(read);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(query);
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

/** スマホ用の話し合いの余裕（■■□ だけの省スペース版。残り回数は aria-label と title で伝える） */
function TensionDots({ spent, limit, closed }: { spent: number; limit: number; closed: boolean }) {
  const left = Math.max(0, limit - spent);
  const label = closed ? '打ち切り' : `残り${left}回`;
  return (
    <span
      data-testid="tension-dots"
      data-tension-left={closed ? 0 : left}
      role="status"
      aria-label={`話し合いの余裕：${label}`}
      title="答えられるカードがあるのに論点を外すと1つ減ります。0になるとこの話し合いは打ち切りです"
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-ink px-1.5 py-0.5 text-[11px] font-black text-ink ${
        !closed && left === 1 ? 'bg-sticky-coral/30' : 'bg-board-surface'
      }`}
    >
      <span>余裕</span>
      <span aria-hidden className="inline-flex items-center gap-[3px]">
        {Array.from({ length: limit }, (_, i) => (
          <span
            key={i}
            className={`inline-block h-2.5 w-2.5 rounded-[2px] border border-ink ${i < left && !closed ? 'bg-ink' : 'bg-white'}`}
          />
        ))}
      </span>
      <span>{closed ? '終了' : left}</span>
    </span>
  );
}

/**
 * 話し合いの余裕（ADR-0019）。単色の3区画＋「残りN回」の文言で示す（色だけに頼らない）。
 * 塗りつぶし＝残っている余裕。打ち切り後は「打ち切り」と書く
 */
function TensionGauge({ spent, limit, closed }: { spent: number; limit: number; closed: boolean }) {
  const left = Math.max(0, limit - spent);
  const label = closed ? '打ち切り' : `残り${left}回`;
  return (
    <span
      data-testid="tension-gauge"
      data-tension-left={closed ? 0 : left}
      role="status"
      aria-label={`話し合いの余裕：${label}`}
      title="答えられるカードがあるのに論点を外すと1つ減ります。0になるとこの話し合いは打ち切りです"
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-ink px-2 py-0.5 text-ink ${
        !closed && left === 1 ? 'bg-sticky-coral/30' : 'bg-board-surface'
      }`}
    >
      <span>話し合いの余裕</span>
      <span aria-hidden className="inline-flex items-center gap-[3px]">
        {Array.from({ length: limit }, (_, i) => (
          <span
            key={i}
            className={`inline-block h-2.5 w-2.5 rounded-[2px] border border-ink ${i < left && !closed ? 'bg-ink' : 'bg-white'}`}
          />
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}

/** 打ち切り・決着後の振り返り（相手の関心／出した根拠／噛み合わなかった点）を一度だけ会話欄に置く */
function ReflectionCard({ reflection, closureAnnounced = false }: { reflection: TalkReflection; closureAnnounced?: boolean }) {
  const rows: Array<{ label: string; text: string }> = [
    { label: '相手の関心', text: reflection.interest },
    {
      label: '出した根拠',
      text: reflection.evidence.length > 0 ? reflection.evidence.map((e) => `「${e}」`).join('') : '（外したのは進め方の選択）',
    },
    { label: '噛み合わなかった点', text: reflection.mismatch },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid="talk-reflection"
      role="status"
      className="rounded-xl border-2 border-ink bg-board-surface shadow-pop-sm overflow-hidden text-ink"
    >
      <div className={`flex items-center gap-2 border-b-2 border-ink px-3 py-1 ${reflection.closed ? 'bg-sticky-coral/40' : 'bg-sticky-yellow/60'}`}>
        <span className="shrink-0 rounded-md border-2 border-ink bg-white px-1.5 text-[11px] font-black leading-5">振り返り</span>
        <span className="jp-wrap min-w-0 text-xs sm:text-sm font-black leading-snug">
          {reflection.closed
            ? closureAnnounced
              ? 'どこで噛み合わなかったかを、ここで一度だけ振り返る'
              : '論点のずれが3回続き、話し合いは打ち切りになった'
            : 'ずれた切り返しを、ここで一度だけ振り返る'}
        </span>
      </div>
      <div className="px-3 py-1.5 flex flex-col gap-0.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-1.5 text-xs sm:text-sm font-bold leading-snug">
            <span className="shrink-0 font-black">{r.label}：</span>
            <span className="jp-wrap min-w-0">
              <GlossaryText text={r.text} />
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/** 手応えの色（フラットな付箋色＋ink縁。発光・グラデーションは使わない） */
const VERDICT_STYLE: Record<VerdictTone, string> = {
  great: 'bg-sticky-mint',
  good: 'bg-sticky-mint/70',
  fair: 'bg-sticky-yellow',
  risky: 'bg-sticky-coral/60',
  bad: 'bg-sticky-coral',
};
const REVIEW_LINE_MARK: Record<'good' | 'bad' | 'next', string> = { good: '◎', bad: '△', next: '→' };

interface Cutin {
  id: number;
  kind: 'ally' | 'assist' | 'interject' | 'strike' | 'breakthrough' | 'exec_pass' | 'exec_partial';
  character?: CharacterProfile;
  title: string;
  text: string;
  durationMs?: number;
}

/** 3択の見出し（「〜する」）をそのまま読み上げず、提案の発言にする */
function proposalLine(label: string): string {
  return `${label.replace(/[。．]$/, '')}、という進め方をご提案します。`;
}

/** 台詞が話者つき（「」入り）ならそのまま、平文なら鉤括弧で包む（二重カギを避ける） */
/** 手札トレイの「🫥 根拠はまだない」カードをホバーしているときの cardId（実在のカードIDと衝突しない値） */
const NO_EVIDENCE_KEY = '__no_evidence__';

function quoteLine(text: string): string {
  return text.includes('「') ? text : `「${text}」`;
}

type HookSeal = 'full' | 'conditional';

/**
 * 1文字ずつ送る相手のセリフ（クリックで即全文）。反論語句は読みやすさのために全て同じ控えめなマーカーで示すだけで、
 * クリックはできない（ADR-0014: 語句選択は廃止。どの語句に刺さるかのヒントにもしない）。合意後だけ合意バッジを添える。
 */
function Statement({
  text,
  hooks,
  sealByHookId,
  doneHookIds = [],
  instant,
  pitch,
  variant,
  onTyped,
}: {
  text: string;
  hooks: MeetingHook[];
  sealByHookId: Record<string, HookSeal>;
  /** 語句が2つ以上ある相手で、今回すでに刺さった語句（小さなチェックと薄い表示。残りは通常のマーカー） */
  doneHookIds?: string[];
  instant: boolean;
  pitch: number;
  variant: Variant;
  onTyped: () => void;
}) {
  const { shown, done, skip } = useTypewriter(text, { instant, pitch, onDone: onTyped });
  const nodes: ReactNode[] = [];
  const badges: ReactNode[] = [];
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
      if (start > cursor) nodes.push(<GlossaryText key={`t${cursor}`} text={text.slice(cursor, start)} />);
      const seal = sealByHookId[hook.id];
      const answered = !seal && doneHookIds.includes(hook.id);
      nodes.push(
        <span
          key={hook.id}
          className={`px-0.5 rounded-sm box-decoration-clone ${
            seal
              ? 'bg-sticky-mint/60'
              : answered
                ? 'text-ink-muted bg-[linear-gradient(transparent_80%,rgba(16,185,129,0.35)_80%)]'
                : 'bg-[linear-gradient(transparent_55%,rgba(253,224,71,0.7)_55%)]'
          }`}
        >
          <GlossaryText text={hook.text} />
        </span>
      );
      // バッジは文の途中に割り込ませず、発言の下にまとめて出す
      if (seal || answered) {
        badges.push(
          <span
            key={`b-${hook.id}`}
            aria-label={seal ? undefined : '答えた懸念'}
            className={`text-[10px] sm:text-[11px] font-black rounded-full bg-white border border-accent-success px-1.5 py-0.5 whitespace-nowrap ${
              seal ? 'text-ink' : 'text-ink-muted'
            }`}
          >
            {seal === 'full' ? '✅ 合意済み' : seal === 'conditional' ? '△ 条件付き合意' : '✓ 答えた'}：
            {hook.topic ?? hook.text}
          </span>
        );
      }
      cursor = start + hook.text.length;
    }
    if (cursor < text.length) nodes.push(<GlossaryText key={`t${cursor}`} text={text.slice(cursor)} />);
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
      data-tutorial="meeting-statement"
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
      {badges.length > 0 && <span className="mt-1 flex flex-wrap gap-1 leading-normal">{badges}</span>}
      {!done && (
        <div className="mt-1.5 flex justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              skip();
            }}
            className="text-xs font-black rounded-full border-2 border-ink bg-white px-2 py-0.5 leading-snug text-ink"
          >
            ⏭ 全文表示
          </button>
        </div>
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
  if (entry.tone === 'verdict') {
    // 自分の手の当たり外れを、相手の返答や追及より先に出す（追及＝失敗、と誤解させない）
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        role="status"
        data-play-verdict={entry.ok ? 'hit' : 'miss'}
        className={`self-end rounded-lg border-2 border-ink px-2.5 py-0.5 text-xs sm:text-sm font-black leading-snug text-ink shadow-pop-sm ${
          entry.ok ? 'bg-sticky-mint' : 'bg-sticky-coral'
        }`}
      >
        <span className="jp-wrap">{entry.text}</span>
      </motion.div>
    );
  }
  if (entry.tone === 'reflect' && entry.reflection) {
    return <ReflectionCard reflection={entry.reflection} closureAnnounced={entry.closureAnnounced} />;
  }
  if (entry.tone === 'review' && entry.review) {
    const { verdict, lines } = entry.review;
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        data-tutorial={entry.reviewScope === 'ally' ? 'ally-review' : 'boss-review'}
        data-verdict={verdict.tone}
        role="status"
        className="rounded-xl border-2 border-ink bg-board-surface shadow-pop-sm overflow-hidden text-ink"
      >
        <div
          className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b-2 border-ink px-3 py-1.5 ${VERDICT_STYLE[verdict.tone]}`}
        >
          <span className="shrink-0 rounded-md border-2 border-ink bg-white px-1.5 text-[11px] font-black leading-5">
            手応え
          </span>
          <span className="jp-wrap min-w-0 text-sm sm:text-base font-black leading-snug">
            {verdict.mark} {verdict.headline}
          </span>
        </div>
        <div className="px-3 py-1.5 flex flex-col gap-0.5">
          <div className="text-[11px] font-black text-ink-muted">📝 総評</div>
          {lines.map((l) => (
            <div key={l.kind + l.label} className="flex items-start gap-1.5 text-xs sm:text-sm font-bold leading-snug">
              <span className="shrink-0 font-black">
                {REVIEW_LINE_MARK[l.kind]} {l.label}：
              </span>
              <span className="jp-wrap min-w-0">
                <GlossaryText text={l.text} />
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }
  if (entry.tone === 'coach') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border-2 border-accent-success/70 bg-sticky-mint/20 px-3 py-1.5 flex items-start gap-2 text-xs sm:text-sm font-bold leading-snug text-ink"
      >
        <Lightbulb className="w-4 h-4 text-accent-success shrink-0 mt-0.5" aria-hidden />
        <span className="jp-wrap whitespace-pre-line min-w-0">
          <GlossaryText text={entry.text.replace(/^🧭\s*/, '')} />
        </span>
      </motion.div>
    );
  }
  if (entry.tone === 'penalty') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        role="status"
        className="self-start rounded-lg border-2 border-sticky-coral-deep bg-sticky-coral/20 px-2.5 py-1 flex items-center gap-1.5 text-xs font-black leading-snug text-ink"
      >
        <TrendingDown className="w-4 h-4 text-sticky-coral-deep shrink-0" aria-hidden />
        <span className="jp-wrap min-w-0">{entry.text}</span>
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
          <span className="jp-wrap whitespace-pre-line">{done ? <GlossaryText text={entry.text} /> : shown}</span>
        </div>
        <div className="shrink-0 flex flex-col items-center gap-0.5">
          <FdePlayerAvatar expression={fdeExpression} size="sm" />
          <span className="text-xs font-black text-accent-primary">あなた</span>
        </div>
      </motion.div>
    );
  }
  if (entry.tone === 'assist') {
    // 味方の助け舟（話者は決裁者ではない。助っ人本人のアバターを添えて、黄色い吹き出しで右寄せ）
    return (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onClick}
        className={`flex items-start justify-end gap-2.5 ${done ? '' : 'cursor-pointer'}`}
      >
        <div
          className={`min-w-0 max-w-[88%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-yellow/70 shadow-pop-sm px-3 py-2 font-black text-ink leading-relaxed ${textSize}`}
        >
          <span className="jp-wrap whitespace-pre-line">{done ? <GlossaryText text={entry.text} /> : shown}</span>
        </div>
        {entry.speaker && (
          <div className="shrink-0 flex flex-col items-center gap-0.5">
            <CharacterAvatar character={entry.speaker} expression="impressed" size="sm" />
            <span className="text-xs font-black text-ink max-w-[64px] truncate">{entry.speaker.name}</span>
          </div>
        )}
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
          <CharacterAvatar character={speaker} expression={strike ? 'guarded' : 'neutral'} size="sm" />
          <span className="text-xs font-black text-ink max-w-[64px] truncate">{speaker.name}</span>
        </div>
      )}
      <div
        className={`min-w-0 max-w-[88%] border-2 rounded-2xl rounded-tl-sm px-3 py-2 text-ink leading-relaxed ${textSize} ${
          strike
            ? 'bg-sticky-lavender/30 border-ink font-black shadow-pop-sm'
            : 'bg-board-bg border-ink font-bold'
        }`}
      >
        {strike && (
          // 追及は「次の局面」。失敗の通知ではないことをラベルで示す
          <div className="mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-black leading-snug">
            <span className="rounded-md border-2 border-ink bg-sticky-lavender px-1.5">🏛️ 次の論点へ踏み込み</span>
            <span className="text-ink-muted">手は効いている。さらに突っ込んでくる</span>
          </div>
        )}
        <span className="jp-wrap whitespace-pre-line">{done ? <GlossaryText text={entry.text} /> : shown}</span>
      </div>
    </motion.div>
  );
}

/** カットインは他の演出（stepCut）と同じ明るい統一テーマ。種類の差は付箋色の帯だけで出す */
const CUTIN_STYLE: Record<
  Cutin['kind'],
  { overlay: string; band: string; title: string; face: Expression }
> = {
  breakthrough: {
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-yellow',
    title: 'text-ink',
    face: 'impressed',
  },
  ally: {
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-mint',
    title: 'text-ink',
    face: 'impressed',
  },
  assist: {
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-sky',
    title: 'text-ink',
    face: 'impressed',
  },
  interject: {
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-coral',
    title: 'text-ink',
    face: 'angry',
  },
  strike: {
    // 追及は失敗の通知ではなく「根拠を受けた次の問い」。怒りマークは出さず真剣に見極める表情にする
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-lavender',
    title: 'text-ink',
    face: 'guarded',
  },
  exec_pass: {
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-mint',
    title: 'text-ink',
    face: 'impressed',
  },
  exec_partial: {
    overlay: 'bg-board-bg/80',
    band: 'bg-sticky-sky',
    title: 'text-ink',
    face: 'neutral',
  },
};

/** 勝負どころが開いた合図の紙吹雪。発光や星粒ではなく、ink 縁の小さな付箋片を少数だけ散らす */
const SPARKS = Array.from({ length: 6 }, (_, i) => ({
  angle: (i / 6) * Math.PI * 2 + Math.PI / 6,
  dist: 70 + (i % 2) * 30,
  cls: ['bg-sticky-yellow', 'bg-sticky-sky', 'bg-sticky-coral'][i % 3] as string,
}));

// ===== 自動で次の相手／懸念へ進むための判定 =====

/** その部長に、もう操作（3択・再挑戦）が残っていないか。engine の拒否条件と同じ基準で判定する */
function isStakeholderFinished(state: NemawashiSessionState, id: string): boolean {
  if ((state.stakeholderStates[id] ?? 'unvisited') === 'allied') return true;
  // ADR-0019: 話し合いを打ち切った相手は決着扱い（再訪不可）
  if (isTopicClosed(state, id)) return true;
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
  // 協力条件の3択から始めた相手（ADR-0018）は、相談後も3択のまま再挑戦を待つので、相談済みなら次へ進める
  return config.stakeholders.every(
    (s) =>
      state.visitedStakeholderIds.includes(s.id) &&
      (!state.softenedIds.includes(s.id) || startsAtChoice(state, s.id))
  );
}

/** 決着した fromKey の次に選べる相手／懸念（「次の一手」の候補） */
function nextPromptKeys(
  config: NemawashiConfig,
  state: NemawashiSessionState,
  fromKey: string,
  boss: boolean
): string[] {
  if (boss) {
    return config.executiveQuestions
      .map((q) => q.id)
      .filter((id) => id !== fromKey && !state.executiveResults.some((r) => r.questionId === id));
  }
  return config.stakeholders
    .map((s) => s.id)
    .filter(
      (id) =>
        id !== fromKey && (!state.visitedStakeholderIds.includes(id) || state.softenedIds.includes(id))
    );
}

/** 決着後に中央へ出す「次の一手」の案内（ADR: 自動遷移は廃止し、選ばせる） */
interface NextPrompt {
  id: number;
  /** 直前に決着した相手／懸念 */
  fromKey: string;
  /** 直前の相手の返答とコーチング（読み落とさないよう、案内の中にも載せる） */
  reply: string;
  coaching: string;
  /** 「会話を見返す」で閉じている（再表示ボタンだけ残す） */
  hidden: boolean;
}

/** 返答のタイプ送りが終わってから、案内を出すまでの間 */
const NEXT_PROMPT_DELAY_MS = 900;
/** 決裁バトル: 返答のタイプ送りが終わってから、振り返り＋次の導入ダイアログを出すまでの間 */
const BOSS_PREVIEW_DELAY_MS = 240;
/** 決裁バトル: 次の懸念へ切り替えるときの画面内フェード（全面カットインは使わない） */
const BOSS_SWITCH_S = 0.2;
/** 場面の演出（busy・カットイン）が明けてから盤面へ反映するまでの猶予（台詞→カットインの切れ目で早まらない） */
const SCENE_SETTLE_MS = 350;
/** 凍結の上限（決裁者の追及→助け舟の最長連鎖より長く。演出タイマーが失われても最新へ追従する） */
const MEETING_SNAPSHOT_MAX_HOLD_MS = 15000;

interface PendingGate {
  key: string;
  entryId: number;
  typed: boolean;
  reply: string;
  coaching: string;
}

interface StepCut {
  id: number;
  eyebrow: string;
  title: string;
  sub: string;
  character?: CharacterProfile;
}

/** 相談相手を選ぶ大きなカード（冒頭の相手選び・決着後の「次はどなたに？」で共通） */
function StakeholderPickCard({
  stakeholder,
  statement,
  character,
  expression,
  badge,
  opposeReason,
  index,
  wide,
  layoutId,
  onPick,
}: {
  stakeholder: NemawashiStakeholder;
  /** いま話す懸念（聞き込みからの引き継ぎ後の懸念を含む。ADR-0018） */
  statement: string;
  character: CharacterProfile;
  expression: Expression;
  badge: StanceBadge;
  /** 反対で始まる理由（1行） */
  opposeReason?: string;
  index: number;
  wide: boolean;
  layoutId?: string;
  onPick: () => void;
}) {
  const preview = statement.replace(/^「|」$/g, '');
  return (
    <motion.button
      layoutId={layoutId}
      type="button"
      onClick={onPick}
      initial={{ opacity: 0, y: 28, rotate: index % 2 === 0 ? -2 : 2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      whileHover={{ y: -6, rotate: index % 2 === 0 ? -1 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.08 + index * 0.08 }}
      className={`group card-pop bg-board-surface text-left p-3.5 flex flex-col gap-2 ${
        wide ? 'w-[270px]' : 'w-[230px]'
      } hover:bg-sticky-yellow/30`}
    >
      <div className="flex items-center gap-3">
        <CharacterAvatar character={character} expression={expression} size="md" />
        <div className="min-w-0">
          <div
            className={`font-black text-ink leading-tight whitespace-nowrap ${
              Array.from(character.name).length >= 7 ? 'text-base' : 'text-lg'
            }`}
          >
            {character.name}
          </div>
          <div className="text-xs font-bold text-ink-muted leading-snug">{character.title}</div>
          <StatusBadge tone={badge.tone} size="xs" className="mt-1 whitespace-nowrap">
            {badge.label}
          </StatusBadge>
        </div>
      </div>
      <div className="rounded-xl rounded-tl-sm border-2 border-ink bg-board-bg px-2.5 py-1.5 text-xs font-bold text-ink leading-relaxed">
        <p className="line-clamp-3">「{preview}」</p>
      </div>
      {opposeReason && (
        <div className="jp-wrap text-[11px] font-bold text-accent-danger leading-snug line-clamp-2" title={opposeReason}>
          😠 {opposeReason}
        </div>
      )}
      <div className="jp-wrap text-xs font-black text-ink leading-snug">
        🤝 味方にすると：<span className="font-bold">{stakeholder.meeting.allyBenefit}</span>
      </div>
      <span className="mt-auto self-end inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-sticky-yellow px-2.5 py-1 text-xs font-black text-ink shadow-pop-sm group-hover:translate-x-0.5 transition-transform">
        この人に相談する <ArrowRight className="w-3.5 h-3.5" aria-hidden />
      </span>
    </motion.button>
  );
}

/** 決裁バトルで次の懸念を選ぶ大きなカード（相手選びのカードと同じ見た目） */
function ConcernPickCard({
  question,
  character,
  index,
  onPick,
}: {
  question: ExecutiveQuestionConfig;
  character?: CharacterProfile;
  index: number;
  onPick: () => void;
}) {
  const preview = question.meeting.statement.replace(/^「|」$/g, '');
  return (
    <motion.button
      type="button"
      onClick={onPick}
      initial={{ opacity: 0, y: 28, rotate: index % 2 === 0 ? -2 : 2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      whileHover={{ y: -6, rotate: index % 2 === 0 ? -1 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.08 + index * 0.08 }}
      className="group card-pop bg-board-surface text-left p-3.5 flex flex-col gap-2 w-[300px] hover:bg-sticky-yellow/30"
    >
      <div className="flex items-center gap-3">
        {character && <CharacterAvatar character={character} expression="guarded" size="md" />}
        <div className="min-w-0">
          <div className="text-xs font-bold text-ink-muted leading-snug">第{question.order}問</div>
          <div className="text-lg font-black text-ink leading-tight">{THEME_LABEL[question.theme]}の懸念</div>
        </div>
      </div>
      <div className="rounded-xl rounded-tl-sm border-2 border-ink bg-board-bg px-2.5 py-1.5 text-xs font-bold text-ink leading-relaxed">
        <p className="line-clamp-3">「{preview}」</p>
      </div>
      <span className="mt-auto self-end inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-sticky-yellow px-2.5 py-1 text-xs font-black text-ink shadow-pop-sm group-hover:translate-x-0.5 transition-transform">
        この懸念に答える <ArrowRight className="w-3.5 h-3.5" aria-hidden />
      </span>
    </motion.button>
  );
}

/**
 * 手札の配布アニメの起点。dealKey が変わったら（DOM 反映後に）onDeal を呼ぶ。
 * 手札は相手ごとに最初から並ぶので、キーは本体の早期 return より後で決まる。そのため子コンポーネントで受ける。
 */
function DealTrigger({ dealKey, onDeal }: { dealKey: string; onDeal: () => void | (() => void) }) {
  const ref = useRef(onDeal);
  ref.current = onDeal;
  useLayoutEffect(() => ref.current(), [dealKey]);
  return null;
}

export function NemawashiScreen({ mode = 'allies' }: { mode?: MeetingMode }) {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const liveNemawashi = useGameStore((s) => s.nemawashi);
  const phase = useGameStore((s) => s.phase);
  // 場面の演出（反応台詞・カットイン）が明けるまでは操作前の盤面を描く（結果のネタバレ防止）
  const [meetingSnapshot, setMeetingSnapshot] = useState<DisplaySnapshot<
    NonNullable<typeof liveNemawashi>
  > | null>(null);
  const nemawashi = resolveDisplayState(liveNemawashi, meetingSnapshot);
  const reduceMotion = useReducedMotion() ?? false;
  const playMeetingCardDirect = useGameStore((s) => s.playMeetingCardDirect);
  const chooseStakeholderPolicy = useGameStore((s) => s.chooseStakeholderPolicy);
  const chooseExecutivePolicy = useGameStore((s) => s.chooseExecutivePolicy);
  const speakMeetingWithoutEvidence = useGameStore((s) => s.speakMeetingWithoutEvidence);
  const answerRiskRecheck = useGameStore((s) => s.answerRiskRecheck);
  const recover = useGameStore((s) => s.recoverNemawashiPanel);
  const finishMeeting = useGameStore((s) => s.finishMeeting);
  const startExecutiveBattle = useGameStore((s) => s.startExecutiveBattle);

  const boss = mode === 'boss';
  const variant: Variant = boss ? 'boss' : 'light';

  const { scenario } = useCaseScenario(selectedScenarioId);
  const config = scenario?.nemawashi;

  const firstUnalliedStakeholderId =
    config?.stakeholders.find((s) => nemawashi?.stakeholderStates[s.id] !== 'allied')?.id ??
    config?.stakeholders[0]?.id ??
    EXECUTIVE_KEY;
  const unalliedCount =
    config?.stakeholders.filter((s) => nemawashi?.stakeholderStates[s.id] !== 'allied').length ?? 0;

  const [activeId, setActiveId] = useState<string>(
    boss ? EXECUTIVE_KEY : firstUnalliedStakeholderId
  );
  const [concernId, setConcernId] = useState<string>(config?.executiveQuestions[0]?.id ?? '');
  /** 全員と話し終えたあと、予備の1手で再挑戦するために手札を開いた相手（それ以外は「次へ」の案内を優先して出す） */
  const [armedKey, setArmedKey] = useState<string | null>(null);
  /** ホバー／フォーカス中の手札（行動プレビュー帯に切り返しの台詞を出すだけ。クリックで即座に出す。ADR-0014 追記） */
  const [cardId, setCardId] = useState<string | null>(null);
  /** 「詳細」ボタンで帯に固定表示している手札（もう一度押すと解除。手札から消えたら閉じる） */
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  /** 1クリック目で選択した手札（2クリック目／詳細帯の「出す」で提出。即出しONのときは使わない） */
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** 即出しモード（ON=従来どおり1クリックで提出）。localStorage に保存。SSR・例外時は OFF */
  const [quickPlay, setQuickPlay] = useState<boolean>(readQuickPlay);
  const toggleQuickPlay = () => {
    setQuickPlay((cur) => {
      const next = !cur;
      writeQuickPlay(next);
      return next;
    });
    setSelectedId(null);
  };
  const [feed, setFeed] = useState<Record<string, Exchange[]>>({});
  const [exprOverride, setExprOverride] = useState<Record<string, Expression>>({});
  const [cutinQueue, setCutinQueue] = useState<Cutin[]>([]);
  const cutin = cutinQueue[0] ?? null;
  const dismissCutin = () => {
    setCutinQueue((prev) => prev.slice(1));
  };
  useEffect(() => {
    if (!cutin) return;
    const ms = cutin.durationMs ?? 2200;
    const id = window.setTimeout(() => {
      setCutinQueue((prev) => (prev[0]?.id === cutin.id ? prev.slice(1) : prev));
    }, ms);
    return () => window.clearTimeout(id);
  }, [cutin]);
  const [shakeKey, setShakeKey] = useState(0);
  const [freshCardIds, setFreshCardIds] = useState<string[]>([]);
  const [sceneBusy, setBusy] = useState(false);
  /** 演出中、または盤面が凍結中（どちらも操作を受け付けない） */
  const busy = sceneBusy || meetingSnapshot !== null;
  const [snapshotTick, setSnapshotTick] = useState(0);
  const [flights, setFlights] = useState<CardFlightPlan[]>([]);
  const [flyingIds, setFlyingIds] = useState<string[]>([]);
  /** 着地した瞬間に「ポンッ」と弾ませる手札（id → 着地回数。key にして弾みを再生する） */
  const [landTick, setLandTick] = useState<Record<string, number>>({});
  const [fdeExpr, setFdeExpr] = useState<FdePlayerExpression>('confident');
  /** 手札が配られてから描画・計測が終わるまで、新しく来る手札を伏せておく（1フレームのチラつき防止） */
  const flightKeyRef = useRef<string>('');
  /** 直前の手札に出ていたカード（相手の切替や回収で「残る」カードは飛び直さない） */
  const shownIdsRef = useRef<Set<string>>(new Set());
  const flyingRef = useRef<string[]>([]);
  flyingRef.current = flyingIds;
  /** 仲間集めの冒頭: 残りの相談相手が2人以上のときだけ「どちらに先に相談しますか？」で選ばせる */
  const [pickerOpen, setPickerOpen] = useState<boolean>(
    !boss && unalliedCount >= 2 && (nemawashi?.visitedStakeholderIds.length ?? 0) === 0
  );
  /** 聞き込みの信頼で自動味方合流した相手がいれば、冒頭に1回だけ達成カットインを出す */
  const autoAllyAnnouncedRef = useRef(false);
  useEffect(() => {
    if (boss || autoAllyAnnouncedRef.current || !config || !nemawashi) return;
    const autoAllies = config.stakeholders.filter(
      (s) =>
        nemawashi.stakeholderEntries?.[s.id]?.directToChoice &&
        nemawashi.stakeholderStates[s.id] === 'allied'
    );
    if (autoAllies.length === 0) return;
    autoAllyAnnouncedRef.current = true;
    const names = autoAllies.map((s) => s.departmentLabel).join('・');
    const rest = config.stakeholders.length - autoAllies.length;
    sfx.playPanelFanfare();
    seq.current += 1;
    const id = seq.current;
    setCutinQueue((prev) => [
      ...prev,
      {
        id,
        kind: 'ally',
        title: '🤝 聞き込みの信頼で味方合流！',
        text:
          rest > 0
            ? `${names}は最初から味方として合流済み！ 残り${rest}人だけ相談しよう`
            : `${names}が全員味方として合流済み！ そのまま決裁バトルへ進もう`,
        durationMs: 2400,
      },
    ]);
  }, [boss, config, nemawashi]);
  /** 選んだ相手カードが左の一覧へ格納されていく最中（一覧のはみ出しを許可して上に重ねる） */
  const [docking, setDocking] = useState(false);
  const [dockHint, setDockHint] = useState(false);
  /** 最終決裁ガベル振り下ろし演出中 */
  const [gavelStriking, setGavelStriking] = useState(false);
  const [intro, setIntro] = useState(boss);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** 3択で決着した直後: 相手の返答が送り終わるのを待っている（読めないまま切り替えない） */
  const [gate, setGate] = useState<PendingGate | null>(null);
  /** 決着後に画面中央へ出す「次の一手」の案内（自動では進まない） */
  const [nextPrompt, setNextPrompt] = useState<NextPrompt | null>(null);
  /** 次の話題へ切り替わる瞬間の短いカットイン */
  const [stepCut, setStepCut] = useState<StepCut | null>(null);
  /** 決裁バトルの進行帯で「別の懸念から答える」を開いている */
  /** 話し合いの余裕が残り1回のとき、送信前に取り消せる確認（ADR-0019。どのカード・進め方にも同じ確認を出す） */
  const [confirmPending, setConfirmPending] = useState<{ kind: 'card' | 'choice'; id: string; key: string } | null>(null);
  const lastSwitchAt = useRef(0);
  /** 決裁バトルの自動送り：手動で切り替えたら無効化するトークンと、待機中フラグ */
  const bossAutoTok = useRef(0);
  const bossAutoRun = useRef<(key: string) => void>(() => undefined);
  const [bossAuto, setBossAuto] = useState(false);
  /** PC/スマホのどちらのツリーが出ているか（対話欄の自動スクロールを付け直す） */
  const isDesktopView = useIsDesktopView();

  const seq = useRef(0);
  const timers = useRef<number[]>([]);
  /** 一度送り終えたセリフ／吹き出し（再表示時はタイプライターを省略する） */
  const seen = useRef<Set<string>>(new Set());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageInnerRef = useRef<HTMLDivElement | null>(null);
  const choicesRef = useRef<HTMLDivElement | null>(null);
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
      // 「② 進め方を提案する」が出ているときは、その見出しが上端に来る位置を上限にする。
      // 選択肢が長くて欄に収まらなくても見出しが画面外へ押し出されない（sticky で選択肢に重ねない）。
      const choices = choicesRef.current;
      if (choices && inner.contains(choices)) {
        const top =
          choices.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        scroller.scrollTop = Math.max(0, top - 4);
        return;
      }
      scroller.scrollTop = scroller.scrollHeight;
    };
    toBottom();
    const ro = new ResizeObserver(toBottom);
    ro.observe(inner);
    // 下段（進行帯・手札）の高さが変わって欄が縮んだときも、最新の発言を見える位置に戻す
    ro.observe(scroller);
    return () => ro.disconnect();
    // 決裁バトルは懸念を切り替えるたびに対話欄を差し替える（短いフェード）ので、監視もつなぎ直す
  }, [mode, pickerOpen, isDesktopView, mode === 'boss' ? concernId : '']);

  // 決裁バトルのオープニング（短いタイトルコール）
  useEffect(() => {
    if (!boss) return;
    sfx.playBossIntro();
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

  // 表示用スナップショットの監視：場面の演出（busy・カットイン）が明けて少し経ったら最新へ切り替える。
  // ウォッチドッグ：フェーズ/案件が変わった、または凍結から一定時間を超えたら即座に最新へ追従する
  const sceneActive = sceneBusy || cutin !== null;
  useEffect(() => {
    if (!meetingSnapshot) return;
    const now = Date.now();
    const obs = {
      liveScenarioId: liveNemawashi ? selectedScenarioId : null,
      phase,
      expectedPhase: boss ? 'executive_boss' : 'nemawashi',
      maxHoldMs: MEETING_SNAPSHOT_MAX_HOLD_MS,
      now,
    };
    const forced = decideSnapshot(meetingSnapshot, { ...obs, dialogOpen: true }) === 'release';
    if (forced) {
      setMeetingSnapshot(null);
      return;
    }
    const decision = decideSnapshot(meetingSnapshot, { ...obs, dialogOpen: sceneActive });
    if (decision === 'arm') {
      setMeetingSnapshot((p) => (p ? { ...p, armed: true } : p));
      return;
    }
    if (decision === 'release') {
      // 演出の切れ目（台詞→カットインの間など）で早まって反映しないよう、短い猶予を置く
      const t = window.setTimeout(
        () => setMeetingSnapshot(null),
        reduceMotion ? 0 : SCENE_SETTLE_MS
      );
      return () => window.clearTimeout(t);
    }
    const wait = Math.max(0, meetingSnapshot.frozenAt + MEETING_SNAPSHOT_MAX_HOLD_MS - now);
    const t = window.setTimeout(() => setSnapshotTick((n) => n + 1), wait + 16);
    return () => window.clearTimeout(t);
  }, [meetingSnapshot, sceneActive, liveNemawashi, selectedScenarioId, phase, boss, reduceMotion, snapshotTick]);

  /** 結果を返す操作の直前に、操作前の盤面を凍結する（場面はこの時点で始まっているので arm 済みにする） */
  const freezeScene = () => {
    const current = useGameStore.getState().nemawashi;
    if (!current || !selectedScenarioId) return;
    const frozenAt = Date.now();
    setMeetingSnapshot((prev) => ({
      ...freezeSnapshot(prev, current, 'meetingScene', selectedScenarioId, frozenAt),
      armed: true,
    }));
  };
  /** 操作が成立しなかった（拒否・無効）ときは凍結を即解除する */
  const dropScene = () => setMeetingSnapshot(null);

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


  // 返答が送り終わり、カットイン（味方に寝返った！等）も明けたら、少し間を置いて中央に「次の一手」を出す。
  // 3択で決着した直後だけ（gate）に出し、手動の切り替えや見返しでは出さない
  useEffect(() => {
    // 盤面の凍結（結果のネタバレ防止）が解けて最新の状態になってから数える
    if (!gate?.typed || cutin || intro || stepCut || meetingSnapshot || !config) return;
    const t = window.setTimeout(() => {
      const state = useGameStore.getState().nemawashi;
      setGate(null);
      if (!state) return;
      if (boss && !state.executiveResults.some((r) => r.questionId === gate.key)) return;
      if (boss) {
        // 決裁バトル: ダイアログや自動遷移は挟まず、同一スクロール内に振り返りと次の予告を残し、下の進行ボタンから次へ進む
        if (state.pendingRiskRecheckId === gate.key) return;
        const progress = computeBossProgress(
          config.executiveQuestions.map((q) => q.id),
          state.executiveResults.map((r) => r.questionId),
          state.pendingRiskRecheckId,
          gate.key
        );
        const themeOf = (key: string) => {
          const q = config.executiveQuestions.find((x) => x.id === key);
          return q ? `${THEME_LABEL[q.theme]}の件` : '残りの件';
        };
        seq.current += 1;
        const entry: Exchange = { id: seq.current, tone: 'target', text: quoteLine(bossPreviewLine(progress, themeOf)) };
        setFeed((prev) => ({ ...prev, [gate.key]: [...(prev[gate.key] ?? []), entry].slice(-12) }));
        sfx.playNewStatement();
        return;
      }
      seq.current += 1;
      setNextPrompt({ id: seq.current, fromKey: gate.key, reply: gate.reply, coaching: gate.coaching, hidden: false });
      sfx.playNewStatement();
    }, boss ? BOSS_PREVIEW_DELAY_MS : NEXT_PROMPT_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [gate, cutin, intro, stepCut, meetingSnapshot, boss, config]);

  if (!scenario || !config || !nemawashi) return null;

  const isExecutive = boss;
  const stakeholder = config.stakeholders.find((s) => s.id === activeId);
  const question = config.executiveQuestions.find((q) => q.id === concernId);
  const targetKey = isExecutive ? concernId : activeId;
  // 仲間集めは、聞き込みで納得済みの相手なら引き継ぎ後の懸念（ADR-0018）。判定・手札・返答も同じ懸念を見る
  const meeting = isExecutive
    ? question?.meeting
    : stakeholder
      ? getActiveStakeholderMeeting(stakeholder, nemawashi)
      : undefined;
  if (!meeting) return null;
  const entry = !isExecutive && stakeholder ? getStakeholderEntry(nemawashi, stakeholder.id) : undefined;
  const startAtChoice = !isExecutive && stakeholder ? startsAtChoice(nemawashi, stakeholder.id) : false;
  /**
   * 「聞き込みの話を覚えています」に出す事実（本人の返答で出て確定した事実の見出し）。
   * 本人が話していない論点や、反論語句の断片（命令形など）は出さない。空なら表示しない
   */
  const recalledFacts = (entry?.recalledPanelIds ?? [])
    .map((id) => config.cardFaces[id]?.headline ?? scenario.panels.find((p) => p.id === id)?.title)
    .filter((t): t is string => Boolean(t));

  const executive = scenario.characters.find((c) => c.id === config.executiveCharacterId);
  const characterOf = (id: string) => scenario.characters.find((c) => c.id === id);
  const activeCharacter = isExecutive
    ? executive
    : stakeholder
      ? characterOf(stakeholder.characterId)
      : undefined;
  if (!activeCharacter) return null;

  const softened = nemawashi.softenedIds.includes(targetKey);
  /** 語句が2つ以上ある相手で、今回すでに刺さった語句（まだ軟化していない途中経過） */
  const answeredHookIds = isExecutive ? [] : getPendingHookHits(nemawashi, targetKey);
  const partialProgress = !softened && answeredHookIds.length > 0;
  const results = nemawashi.executiveResults;
  const resolvedResult = isExecutive
    ? results.find((r) => r.questionId === concernId)
    : undefined;
  /** 危険な方針を選び、決裁者の念押し（再確認3択）に答える前 */
  const riskPending = isExecutive && nemawashi.pendingRiskRecheckId === concernId;
  const stakeholderStatus = stakeholder
    ? nemawashi.stakeholderStates[stakeholder.id] ?? 'unvisited'
    : 'unvisited';
  const stakeholderAllied = stakeholder ? stakeholderStatus === 'allied' : false;
  const alreadyVisited = stakeholder
    ? nemawashi.visitedStakeholderIds.includes(stakeholder.id)
    : false;
  const outOfRetries = alreadyVisited && nemawashi.spareActionsLeft < 1;
  // ADR-0019: 話し合いの余裕（チュートリアルは使わない）。打ち切った相手／懸念は決着扱い
  const tensionOn = isTensionEnabled(scenario.id);
  const tensionSpent = getTensionSpent(nemawashi, targetKey);
  const tensionLeft = Math.max(0, TENSION_LIMIT - tensionSpent);
  const topicClosed = isTopicClosed(nemawashi, targetKey);
  const stageClosed = isExecutive
    ? Boolean(resolvedResult)
    : stakeholderAllied || topicClosed || (outOfRetries && !softened);
  const playedIds = isExecutive ? nemawashi.executivePlays[concernId] ?? [] : [];
  // 決裁者には、最初に刺さった根拠のあとも、手札から事実カードを重ねられる（最大枚数まで）
  const canAddEvidence =
    isExecutive && softened && !stageClosed && playedIds.length < MAX_EXECUTIVE_EVIDENCE;
  const baseCardsLocked = stageClosed || (softened && !canAddEvidence);
  /** 全員と話し終えたあとでも、この相手に再挑戦するために手札を開いている */
  const handArmed = armedKey === targetKey && !baseCardsLocked;
  /** 対応が決着した直後（返答演出中・次の相手案内中・自動進行待ち中）は手札を入れ替えたり再配布しない */
  const postTurnPaused =
    Boolean(gate) ||
    Boolean(nextPrompt && !handArmed) ||
    Boolean(bossAuto);
  const cardsLocked = baseCardsLocked || postTurnPaused;

  const approval = previewApprovalPercent(nemawashi, scenario);
  // 再確認（本当に大丈夫か？）の回答待ちは、まだ決着に数えない
  const resolvedCount = results.filter((r) => r.questionId !== nemawashi.pendingRiskRecheckId).length;
  const allResolved = resolvedCount >= config.executiveQuestions.length;
  const alliedCount = config.stakeholders.filter(
    (s) => nemawashi.stakeholderStates[s.id] === 'allied'
  ).length;
  const allTalked = config.stakeholders.every((s) =>
    nemawashi.visitedStakeholderIds.includes(s.id)
  );

  const cardIds = listMeetingCardIds(nemawashi, scenario);
  /**
   * 仲間集めで、まだ答えていない懸念のうち、答えられる事実が手元になく追加確認でも回収できないもの。
   * 予備の1手が残っていても取り戻せないので、理由（聞けていない事実）をそのまま示す。
   */
  const unanswerableHook =
    !isExecutive && !softened && !stageClosed
      ? meeting.hooks
          .filter((h) => !answeredHookIds.includes(h.id))
          .find((h) =>
            h.fitCardIds.every((fid) => {
              const panel = scenario.panels.find((p) => p.id === fid);
              if (!panel) return false; // お墨付きは後から得られる
              if (nemawashi.panelStates[fid] === 'unlocked') return false;
              const recoverable =
                nemawashi.spareActionsLeft > 0 &&
                config.stakeholders.some((s) => s.recovery.panelId === fid);
              return !recoverable;
            })
          )
      : undefined;
  const unanswerableNote = unanswerableHook
    ? `相手の懸念『${unanswerableHook.text}』に答えるには「${
        scenario.panels.find((p) => p.id === unanswerableHook.fitCardIds[0])?.fogTitle ?? '前半の事実'
      }」が必要だが、前半で聞けておらず、${
        nemawashi.spareActionsLeft < 1 &&
        unanswerableHook.fitCardIds.some((fid) =>
          config.stakeholders.some((s) => s.recovery.panelId === fid)
        )
          ? '予備の1手もないため追加確認できない'
          : '追加確認でも回収できない'
      }。今回は${activeCharacter.name}を説得しきれない（カードを出しても減点はなし）。`
    : null;
  /** 残っている懸念のどれにも、手札の事実では答えられない（出しても減点しない。ADR-0018 追補） */
  const noAnswerInHand =
    !isExecutive &&
    !softened &&
    !stageClosed &&
    !hasAnswerInHand(
      nemawashi,
      scenario,
      meeting.hooks.filter((h) => !answeredHookIds.includes(h.id))
    );
  /** 手札トレイに1行で出す注記（ホバー中のプレビューで隠さない。全文は title で読める） */
  /**
   * 再挑戦中に答えが手札になく、追加確認に最後の予備の1手を使うと、再挑戦そのものができなくなる（両立しない）
   */
  const revisitOutlook =
    noAnswerInHand && alreadyVisited && stakeholder ? meetingRetryOutlook(nemawashi, scenario, targetKey) : undefined;
  const recoverEndsRetry = Boolean(
    revisitOutlook &&
      !revisitOutlook.blockedHookText &&
      revisitOutlook.recoverBy.length > 0 &&
      nemawashi.spareActionsLeft < revisitOutlook.recoverBy.length + 1
  );
  const lockNoteShort = unanswerableHook
    ? `🔒 『${unanswerableHook.text}』に答える事実を前半で聞けていない。今回は説得しきれない（出しても減点なし）`
    : recoverEndsRetry
      ? `🔒 手元に答える事実がない。予備の1手は残り${nemawashi.spareActionsLeft}：取りに行くと、この再挑戦はできなくなる（取った事実は決裁で使える）。今回は右端の「🫥 ${NO_EVIDENCE_CARD_TITLE}」で引き下がれる（予備の1手は使わない）`
    : noAnswerInHand
      ? nemawashi.spareActionsLeft > 0 &&
        meeting.hooks.some(
          (h) =>
            !answeredHookIds.includes(h.id) &&
            h.fitCardIds.some((fid) => config.stakeholders.some((s) => s.recovery.panelId === fid))
        )
        ? '🔒 手元にこの懸念に答える事実がない。「予備の1手で取りに行く」で根拠を取ろう（出しても減点なし）'
        : '🔒 手元にこの懸念に答える事実がない。先に他の相手の協力を取り付けてから戻ろう（出しても減点なし）'
      : null;
  /**
   * 手札トレイの「🫥 根拠はまだない（正直に伝える）」を出すか／強調するか。
   * 事実カードを出す前（決裁は最初の根拠が刺さる前、仲間集めは軟化前）だけ出す。
   * 実際に選べる手札に答えがないときは、これを一番目立つ動線にする（外し続けて終わりが見えない状態を作らない）
   */
  const answerAvailable = !cardsLocked && !stageClosed
    ? meetingAnswerAvailable(nemawashi, scenario, { kind: isExecutive ? 'executive' : 'stakeholder', id: targetKey })
    : true;
  // 仲間集めの再挑戦（相談済みの相手）では、手札に答えがあるときは出さない（二重表示を避ける）。
  // 答えがないときは出口として出す（前回の結論のまま引き下がる。予備の1手は使わない）
  const noEvidenceAvailable =
    !cardsLocked && !softened && !stageClosed && (isExecutive || !alreadyVisited || !answerAvailable);
  const noEvidenceEmphasis = noEvidenceAvailable && !answerAvailable;
  const faceOf = (id: string) => config.cardFaces[id];
  const endorsementInfo = (id: string) => {
    const owner = config.stakeholders.find((s) =>
      s.approaches.some((a) => a.endorsement?.id === id)
    );
    const acquired = nemawashi.endorsements.find((e) => e.endorsementId === id);
    return owner ? { owner, conditional: Boolean(acquired?.conditional) } : null;
  };

  const baseExpression: Expression = isExecutive
    ? riskPending
      ? 'guarded'
      : resolvedResult
      ? GRADE_EXPRESSION[resolvedResult.grade]
      : softened
        ? 'guarded'
        : 'neutral'
    : stakeholder
      ? stakeholderExpressionOf(nemawashi, stakeholder.id)
      : STATUS_EXPRESSION[stakeholderStatus];
  const activeExpression = exprOverride[targetKey] ?? baseExpression;

  const push = (key: string, tone: Tone, text: string, speaker?: CharacterProfile) => {
    seq.current += 1;
    const entry: Exchange = { id: seq.current, tone, text, ...(speaker ? { speaker } : {}) };
    setFeed((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), entry].slice(-12) }));
    return entry.id;
  };
  const pushVerdict = (key: string, ok: boolean, text: string) => {
    seq.current += 1;
    const entry: Exchange = { id: seq.current, tone: 'verdict', text, ok };
    setFeed((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), entry].slice(-12) }));
  };
  /** 見出し: 取得済みは表向きの見出し、未取得は霧の見出し（未取得の中身は明かさない） */
  const panelLabelOf = (id: string) => {
    const panel = scenario.panels.find((p) => p.id === id);
    if (panel && nemawashi.panelStates[id] !== 'unlocked') return panel.fogTitle || panel.title;
    return config.cardFaces[id]?.headline ?? panel?.title ?? '';
  };
  /** 決着した懸念の手応え＋総評を会話欄に積む（判定は変えない。結果を言い換えるだけ） */
  const pushReview = (key: string, r: ExecutiveAnswerResult) => {
    const panelIds = new Set(scenario.panels.map((p) => p.id));
    const held = r.riskRecheck?.heldEvidencePanelIds ?? [];
    const ctx = {
      evidenceLabels: r.evidenceIds.filter((id) => panelIds.has(id)).map(panelLabelOf),
      assistName: r.comboTriggered
        ? (r.comboAllyCharacterId ? characterOf(r.comboAllyCharacterId)?.name : undefined) ?? '味方'
        : undefined,
      missingLabels: r.missingPanelIds.map(panelLabelOf),
      heldLabels: held.map(panelLabelOf),
      safeguardMissingLabels: (r.riskRecheck?.safeguardPanelIds ?? [])
        .filter((id) => !held.includes(id))
        .map(panelLabelOf),
      coaching: r.coaching,
    };
    seq.current += 1;
    const id = seq.current;
    setFeed((prev) => {
      const list = prev[key] ?? [];
      // すでに会話に出たコーチング（横槍の説明など）と同じ文は「次に活かす」で繰り返さない
      const shownTexts = list.filter((e) => e.tone === 'coach').map((e) => e.text.replace(/^🧭\s*/, ''));
      const review = buildBossReview(r, { ...ctx, shownTexts });
      const entry: Exchange = { id, tone: 'review', text: review.verdict.headline, review };
      return { ...prev, [key]: [...list, entry].slice(-12) };
    });
  };
  /**
   * 仲間集めの3択の手応え＋総評を会話欄に積む（判定は変えない）。コーチングは総評の「次に活かす」に入れ、
   * 別の吹き出しには出さない。打ち切りは見出しで一度だけ告げる
   */
  const pushAllyReview = (
    key: string,
    quality: AllyChoiceQuality,
    action: { status?: StakeholderStatus; coaching?: string; missingPanelIds: string[]; tension?: { closed: boolean } }
  ) => {
    seq.current += 1;
    const id = seq.current;
    setFeed((prev) => {
      const list = prev[key] ?? [];
      const shownTexts = list.filter((e) => e.tone === 'coach').map((e) => e.text.replace(/^🧭\s*/, ''));
      const review = buildAllyReview(
        { quality, status: action.status, closed: Boolean(action.tension?.closed) },
        { coaching: action.coaching ?? '', missingLabels: action.missingPanelIds.map(panelLabelOf), shownTexts }
      );
      const entry: Exchange = { id, tone: 'review', text: review.verdict.headline, review, reviewScope: 'ally' };
      return { ...prev, [key]: [...list, entry].slice(-12) };
    });
  };
  const react = (key: string, expression: Expression, shake = true) => {
    setExprOverride((prev) => ({ ...prev, [key]: expression }));
    if (shake) setShakeKey((n) => n + 1);
  };
  const showCutin = (next: Omit<Cutin, 'id' | 'durationMs'>, ms = 2200) => {
    seq.current += 1;
    const id = seq.current;
    setCutinQueue((prev) => [...prev, { ...next, id, durationMs: ms }]);
  };

  /** 手動で相手・懸念を切り替えたら、決着後の案内は取り消す */
  const cancelAuto = () => {
    bossAutoTok.current += 1;
    setBossAuto(false);
    setGate(null);
    setNextPrompt(null);
  };

  const switchTo = (id: string) => {
    setArmedKey(null);
    setCardId(null);
    setConfirmPending(null);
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
  const runAdvance = (nextKey: string) => {
    if (stepCut) return;
    if (boss) {
      // 決裁バトル: 全面暗転のカットインは挟まず、同じ会議の延長としてスッと次の話題へ移る
      bossAutoTok.current += 1;
      setBossAuto(false);
      setGate(null);
      sfx.playNewStatement();
      switchTo(nextKey);
      return;
    }
    setNextPrompt(null);
    setGate(null);
    const nextStakeholder = boss ? undefined : config.stakeholders.find((s) => s.id === nextKey);
    seq.current += 1;
    const id = seq.current;
    sfx.playNewStatement();
    setStepCut({
      id,
      eyebrow: boss ? 'NEXT TOPIC' : 'NEXT MEETING',
      title: boss ? `次の話題：${labelOfKey(nextKey)}` : `次は ${labelOfKey(nextKey)} に相談`,
      sub: boss
        ? `${executive?.name ?? '決裁者'}が、次の懸念を切り出す…！`
        : startsAtChoice(nemawashi, nextKey)
          ? '前に聞いた話を覚えている相手。協力の条件を3つから選ぼう。'
          : '相手の言葉を聞いて、手札から事実カードを1枚選ぼう。',
      character: boss ? executive : nextStakeholder ? characterOf(nextStakeholder.characterId) : undefined,
    });
    later(() => switchTo(nextKey), 520);
    later(() => setStepCut((cur) => (cur?.id === id ? null : cur)), 1500);
  };

  bossAutoRun.current = runAdvance;

  /** 決裁バトル: 進行帯から次の懸念へ（全面カットインは使わず、対話欄の短いフェードで切り替える） */
  const goToConcern = (nextKey: string) => {
    if (busy || stepCut) return;
    const now = Date.now();
    if (now - lastSwitchAt.current < BOSS_SWITCH_S * 1000 + 50) return; // 連打防止
    lastSwitchAt.current = now;
    sfx.playNewStatement();
    cancelAuto();
    switchTo(nextKey);
  };

  /** 案内を閉じて会話を見返す（再表示ボタンは残す） */
  const hideNextPrompt = () => {
    sfx.playClick();
    setNextPrompt((cur) => (cur ? { ...cur, hidden: true } : cur));
  };
  const showNextPrompt = () => {
    sfx.playClick();
    setArmedKey(null);
    setCardId(null);
    setNextPrompt((cur) => (cur ? { ...cur, hidden: false } : cur));
  };
  /** 予備の1手で同じ相手に再挑戦する（案内を閉じて、手札から切り返す） */
  const retryHere = () => {
    sfx.playClick();
    setNextPrompt(null);
    setArmedKey(targetKey);
  };

  /** 打ち切り・決着後の振り返りを会話欄に一度だけ置く（ADR-0019） */
  const pushReflection = (key: string, reflection: TalkReflection, closureAnnounced = false) => {
    seq.current += 1;
    const entry: Exchange = {
      id: seq.current,
      tone: 'reflect',
      text: '',
      reflection,
      ...(closureAnnounced ? { closureAnnounced } : {}),
    };
    setFeed((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), entry].slice(-12) }));
  };
  /** 残り1回のときだけ、送信前に確認する（採点は確認後。正誤を漏らさないよう全カード・全進め方で同じ） */
  const tensionAtEdge = tensionOn && !topicClosed && !stageClosed && tensionLeft === 1;
  const openConfirm = (kind: 'card' | 'choice', id: string) => {
    sfx.playClick();
    setCardId(null);
    setConfirmPending({ kind, id, key: targetKey });
  };

  /**
   * 手札トレイの「🫥 根拠はまだない（正直に伝える）」。答えようがない外しと同じ扱い（減点なし・余裕も減らない）。
   * 仲間集め=保留にして「次の一手」へ／決裁=未確認を明示して決め手の3択へ
   */
  const handleNoEvidence = () => {
    if (busy || cardsLocked) return;
    const key = targetKey;
    sfx.playPlayerSpeak();
    setSelectedId(null);
    setCardId(null);
    setNextPrompt(null);
    setArmedKey(null);
    if (!isExecutive) freezeScene();
    const res = speakMeetingWithoutEvidence(isExecutive ? 'executive' : 'stakeholder', key);
    if (!res || !res.ok) {
      dropScene();
      if (res?.rejectedReason) push(key, 'coach', `🧭 ${res.rejectedReason}`);
      return;
    }
    push(key, 'player', quoteLine(res.playerLine));
    setBusy(true);
    later(() => {
      setFdeExpr('thinking');
      react(key, res.expression, false);
      const entryId = push(key, 'target', quoteLine(res.reaction));
      push(key, 'coach', `🧭 ${res.coaching}`);
      if (!isExecutive) {
        // 返答を送り終えたら、決着と同じ導線で「次の一手」を出す
        setGate({ key, entryId, typed: false, reply: res.reaction, coaching: res.coaching });
      }
      setBusy(false);
    }, 520);
  };

  /** 手札をクリックした瞬間に出す（確認用の「ぶつける！」ボタンは廃止）。連打・出し済み・手札終了は無効 */
  const handlePlay = (playId: string, confirmed = false) => {
    if (busy || cardsLocked || playedIds.includes(playId)) return;
    // 答えられる事実が手札にない相手は外しても余裕が減らない（画面にも明示済み）ので確認しない
    if (!confirmed && tensionAtEdge && answerAvailable) {
      openConfirm('card', playId);
      return;
    }
    const key = targetKey;
    sfx.playCardPlay();
    setSelectedId(null);
    freezeScene();
    const play = playMeetingCardDirect(isExecutive ? 'executive' : 'stakeholder', key, playId);
    setCardId(null);
    setNextPrompt(null);
    if (!play) {
      dropScene();
      return;
    }
    push(key, 'player', quoteLine(play.playerLine));

    if (play.outcome === 'rejected') {
      dropScene();
      setFdeExpr('thinking');
      later(() => push(key, 'coach', `🧭 ${play.rejectedReason ?? ''}`), 250);
      return;
    }

    setBusy(true);
    later(() => {
      if (play.outcome === 'miss') {
        sfx.playBadHit();
        setFdeExpr('sweating');
        const t = play.tension;
        const closedNow = Boolean(t?.closed);
        pushVerdict(
          key,
          false,
          closedNow ? '❌ 的外れが3回続いた — 話し合いは打ち切り' : '❌ 的外れだった — この懸念には刺さらなかった'
        );
        // 返答と表情は engine/meetingFeedback の生成結果（ログと同じ文）
        react(key, play.expression);
        const entryId = push(key, 'target', quoteLine(play.reaction));
        // 打ち切りの説明は振り返り（会話欄）に一度だけ出すので、ここでは重ねない
        if (!closedNow) push(key, 'coach', `🧭 ${play.coaching}`);
        const left = t ? t.limit - t.spent : undefined;
        if (!isExecutive && play.unanswerable) {
          push(
            key,
            'coach',
            `🧭 この懸念に答えられる事実は、いま手札にない（応答精度の減点はなし${tensionOn ? '・話し合いの余裕も減らない' : ''}）。カードを出し続けても前には進まない。予備の1手で取りに行けるなら取りに行き、無理なら手札の右端「🫥 ${NO_EVIDENCE_CARD_TITLE}」で正直に伝えて、次の相手へ進もう。`
          );
        } else if (!isExecutive) {
          push(key, 'penalty', accuracyNotice(play.accuracyPenaltyDelta, t?.consumed && !closedNow ? left : undefined, closedNow));
        } else if (play.unanswerable) {
          push(
            key,
            'coach',
            `🧭 いま選べる手札には、この懸念に答える事実がない${tensionOn ? '（話し合いの余裕は減らない）' : ''}。カードを出し続けても前には進まない。手札の右端「🫥 ${NO_EVIDENCE_CARD_TITLE}」で、未確認の点を正直に伝えて答えよう。`
          );
        } else if (t?.consumed && !closedNow && left !== undefined) {
          push(key, 'penalty', tensionNotice(left));
        }
        if (closedNow) {
          // 打ち切り: 振り返りを一度だけ置き、返答を送り終えたら次の相手／懸念へ進める（決着と同じ導線）
          if (play.talkReflection) pushReflection(key, play.talkReflection);
          setGate({ key, entryId, typed: false, reply: play.reaction, coaching: '' });
        }
        setBusy(false);
        return;
      }
      sfx.playCardImpact();
      const halfway = play.feedbackKind === 'acknowledge_with_concern' || play.feedbackKind === 'reinforce';
      setFdeExpr(halfway ? 'thinking' : 'excited');
      react(key, play.expression);
      pushVerdict(
        key,
        true,
        isExecutive
          ? softened
            ? '✅ 根拠を重ねられた'
            : '✅ 刺さった！ 懸念に根拠をぶつけられた'
          : play.partial
            ? '✅ 刺さった！ ただ、相手にはまだ別の懸念がある'
            : '✅ 刺さった！ 懸念に答えられた'
      );
      push(key, 'target', quoteLine(play.reaction));
      if (!isExecutive && play.partial) {
        // 語句が2つ以上ある相手: 1つ目が刺さっただけではまだ軟化しない。相手が残りの懸念を切り出し、手札が入れ替わる
        later(() => {
          sfx.playPanelHint();
          // 手札帯にも同じ案内を出すので、会話にはコーチング（なければ案内）を1つだけ載せる
          push(key, 'coach', `🧭 ${play.coaching || PARTIAL_GUIDE}`);
        }, 260);
        later(() => setBusy(false), 320);
        return;
      }
      if (!isExecutive) {
        // 的確な証拠が刺さった = 突破口が開いた！ ポジティブな演出で「勝負どころ」へ
        later(() => {
          sfx.playPanelFanfare();
          showCutin(
            {
              kind: 'breakthrough',
              title: '突破口を開いた！',
              text: `次は「${STEP_HEADING.plan}」。どう進めるか、選ぼう！`,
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
        // 追及のあとに根拠を重ねた2枚目。補強の手応えを短く演出してから、決め手の選択へ戻す
        sfx.playCombo();
        showCutin(
          {
            kind: 'breakthrough',
            character: executive,
            title: '✨ 根拠を補強した！',
            text: '説得力がさらに上がった！ この勢いで決め手を選ぼう',
          },
          1050
        );
        // 別論点への追加か、同じ論点の補強か（補強では別の懸念まで答えたことにしない）
        push(
          key,
          'coach',
          play.feedbackKind === 'reinforce' || play.feedbackKind === 'add_point'
            ? `🧭 ${play.coaching}これで決め手を選ぼう。`
            : '🧭 根拠を1枚追加した。これで決め手を選ぼう。'
        );
        setBusy(false);
        return;
      }

      // ボン・ボン・ボン！とテンポ良く決まる3拍子リズム:
      // ① 根拠が刺さった！ → ② 真剣な次の問い（怒りマークなし） → ③ 助け舟 or 決め手へ
      later(() => {
        sfx.playPanelFanfare();
        showCutin(
          {
            kind: 'breakthrough',
            character: executive,
            title: '🎯 根拠が刺さった！',
            text: '決裁者が耳を傾けた！',
          },
          950
        );
      }, 60);

      const strikeAt = 1060;
      later(() => {
        sfx.playNewStatement();
        react(key, 'guarded');
        showCutin(
          {
            kind: 'strike',
            character: executive,
            title: '🏛️ なるほど…では次はここだ！',
            text: play.secondStrike ?? '',
          },
          1300
        );
        push(key, 'strike', quoteLine(play.secondStrike ?? ''));
      }, strikeAt);
      const followAt = strikeAt + 1380;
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
          push(key, 'assist', `🛟 助け舟アシスト！ ${quoteLine(play.assist.line)}`, assistCharacter);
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

  const handleStakeholderChoice = (choiceId: string, confirmed = false) => {
    if (!stakeholder || busy) return;
    if (!confirmed && tensionAtEdge) {
      openConfirm('choice', choiceId);
      return;
    }
    const choice = stakeholder.meeting.choices.find((c) => c.id === choiceId);
    const key = stakeholder.id;
    const character = characterOf(stakeholder.characterId);
    sfx.playPlayerSpeak();
    freezeScene();
    const action = chooseStakeholderPolicy(key, choiceId);
    if (!action || !choice || !action.ok) dropScene();
    if (!action || !choice) return;
    if (!action.ok) {
      // 選べない理由を黙って捨てない（無反応に見えるため）
      setFdeExpr('thinking');
      push(key, 'coach', `🧭 ${action.rejectedReason ?? ''}`);
      return;
    }
    push(key, 'player', quoteLine(proposalLine(choice.label)));
    setBusy(true);
    later(() => {
      const entryId = push(key, 'target', quoteLine(action.dialogue));
      // 手応え＋総評（コーチングは「次に活かす」に含める。打ち切りはここで一度だけ告げる）
      pushAllyReview(key, choice.quality, action);
      const t = action.tension;
      if (t?.consumed && !t.closed) push(key, 'penalty', tensionNotice(t.limit - t.spent, true));
      if (action.talkReflection) pushReflection(key, action.talkReflection, Boolean(t?.closed));
      setGate({ key, entryId, typed: false, reply: action.dialogue, coaching: action.coaching ?? '' });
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
    freezeScene();
    const result = chooseExecutivePolicy(key, policyId);
    if (!result || !policy) {
      dropScene();
      return;
    }
    push(key, 'player', quoteLine(proposalLine(policy.label)));
    setBusy(true);
    if (result.isDangerous && !result.riskRecheck) {
      // 危険な方針: すぐに決着させず、決裁者が念を押す（再確認3択。ADR-0009 追補）
      later(() => {
        push(key, 'target', quoteLine(RISK_RECHECK_PROMPT));
        push(key, 'coach', '🧭 決裁者が念を押している。この方針の前提を崩す事実はないか？ 答え方を選ぼう。');
        react(key, 'guarded');
        sfx.playPanelHint();
        setBusy(false);
      }, 520);
      return;
    }
    later(() => {
      const entryId = push(key, 'target', quoteLine(result.dialogue));
      // コーチングは総評の「次に活かす」に入れる（同じ文を2回出さない）
      pushReview(key, result);
      const after = useGameStore.getState().nemawashi;
      const reflection = after ? buildTalkReflection(after, scenario, { kind: 'executive', id: key }) : undefined;
      if (reflection) pushReflection(key, reflection);
      setGate({ key, entryId, typed: false, reply: result.dialogue, coaching: result.coaching });
      react(key, GRADE_EXPRESSION[result.grade]);
      if (result.grade === 'fail') {
        sfx.playBadHit();
      } else if (result.grade === 'perfect') {
        sfx.playPanelFanfare();
        showCutin(
          {
            kind: 'exec_pass',
            character: executive,
            title: '🏆 懸念を突破！',
            text: `${THEME_LABEL[question.theme]}の懸念で完全承認を勝ち取った！`,
          },
          2000
        );
      } else {
        sfx.playPanelHint();
        showCutin(
          {
            kind: 'exec_partial',
            character: executive,
            title: '✅ 条件付きで前進！',
            text: `${THEME_LABEL[question.theme]}の懸念は条件付きで通過！`,
          },
          1700
        );
      }
      setBusy(false);
    }, 520);
  };

  const handleRiskRecheck = (choiceId: RiskRecheckChoiceId) => {
    if (!question || busy) return;
    const key = question.id;
    sfx.playPlayerSpeak();
    freezeScene();
    const out = answerRiskRecheck(key, choiceId);
    if (out?.needsDecision) {
      // 照合したが必要証言が未取得: 勝手に強行させず、延期／強行を選び直させる（決着はまだ）
      push(key, 'player', quoteLine(out.playerLine));
      setBusy(true);
      later(() => {
        push(key, 'target', quoteLine(out.reaction));
        push(key, 'coach', `🧭 ${out.coaching}`);
        react(key, 'guarded');
        sfx.playPanelHint();
        setBusy(false);
      }, 520);
      return;
    }
    if (!out?.result.riskRecheck) {
      dropScene();
      return;
    }
    const outcome = out.result.riskRecheck.outcome;
    push(key, 'player', quoteLine(out.playerLine));
    setBusy(true);
    later(() => {
      const entryId = push(key, 'target', quoteLine(out.reaction));
      pushReview(key, out.result);
      const after = useGameStore.getState().nemawashi;
      const reflection = after ? buildTalkReflection(after, scenario, { kind: 'executive', id: key }) : undefined;
      if (reflection) pushReflection(key, reflection);
      setGate({ key, entryId, typed: false, reply: out.reaction, coaching: out.coaching });
      react(key, outcome === 'avoided' ? 'impressed' : outcome === 'mitigated' ? 'guarded' : 'neutral');
      setFdeExpr(outcome === 'avoided' ? 'confident' : outcome === 'mitigated' ? 'thinking' : 'confident');
      if (outcome === 'avoided') sfx.playPanelUnlock();
      else if (outcome === 'mitigated') sfx.playPanelHint();
      else sfx.playBadHit();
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
    if (busy || gavelStriking) return;
    setNextPrompt(null);
    setGavelStriking(true);
    sfx.playGavelStrike();
    later(() => {
      setGavelStriking(false);
      finishMeeting();
    }, 480);
  };

  const handleProceed = () => {
    if (busy) return;
    setNextPrompt(null);
    sfx.playCardImpact();
    startExecutiveBattle();
  };

  const log = feed[targetKey] ?? [];
  const recoverables = config.stakeholders.filter(
    (s) => nemawashi.panelStates[s.recovery.panelId] !== 'unlocked' && !isTopicClosed(nemawashi, s.id)
  );
  const choiceList = (shuffledChoices[targetKey] ?? []) as Array<{
    id: string;
    label: string;
    summary?: string;
    isDangerous?: boolean;
  }>;

  const benefitFor = (stakeholderId: string) => {
    // 横槍役（blocker）か、代わりに助け舟を出せる相手（backupAssists）として入る懸念の軸
    const q =
      config.executiveQuestions.find((x) => x.meeting.blockerStakeholderId === stakeholderId) ??
      config.executiveQuestions.find((x) =>
        (x.meeting.secondStrike.backupAssists ?? []).some((b) => b.stakeholderId === stakeholderId)
      );
    return q ? THEME_SHORT[q.theme] : '';
  };

  // 手札（ADR-0014）: 語句を選ばず、この相手／懸念に関係する候補（全語句の候補の和集合）を最初から並べる
  const showHand = !cardsLocked && !pickerOpen && !stepCut && !intro;
  const candidates = showHand
    ? getMeetingHand(scenario, nemawashi, { kind: isExecutive ? 'executive' : 'stakeholder', id: targetKey })
    : [];
  const candidateKey = showHand
    ? `${targetKey}:${candidates.map((c) => `${c.cardId}${c.locked ? '#' : ''}`).join(',')}`
    : '';
  const visibleLockedIds = new Set(candidates.filter((c) => c.locked).map((c) => c.cardId));
  // 手札が開いた瞬間、右ホワイトボードの付箋から下段の手札へ事実カードが「配られる」。
  // 手札が入れ替わったときは、残るカードはその場から滑らかに移動し（layout）、消えるカードは退場、新顔だけが飛んでくる。
  const runDeal = () => {
    flightKeyRef.current = dealKey;
    const nodes = dealKey
      ? Array.from(document.querySelectorAll<HTMLElement>('[data-cand-card]'))
      : [];
    const ids = nodes.map((n) => n.dataset.candCard ?? '');
    // 手札が入れ替わったら（ADR-0015）、消えた札の詳細は閉じる（退場アニメ中の札は数えない）
    const keep = dealKey ? candidates.filter((c) => !c.locked).map((c) => c.cardId) : [];
    setPinnedId((prev) =>
      prev === NO_EVIDENCE_KEY && dealKey ? prev : keepPinInHand(prev, keep)
    );
    const prevShown = shownIdsRef.current;
    const prevFlying = new Set(flyingRef.current);
    shownIdsRef.current = new Set(ids);
    const fresh = nodes.filter((n) => !prevShown.has(n.dataset.candCard ?? ''));
    // 飛んでいる途中で手札が切り替わり、次の候補にも残ったカードはその場で着地させる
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
  };

  const otherRecoverables = recoverables.filter((s) => !visibleLockedIds.has(s.recovery.panelId));
  const agreementOfTarget = nemawashi.agreements.find((a) => a.sourceId === targetKey);
  const sealByHookId: Record<string, HookSeal> = {};
  if (agreementOfTarget) {
    for (const id of nemawashi.hitHookIds[targetKey] ?? []) sealByHookId[id] = agreementOfTarget.seal;
  }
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
    // 「次の一手」の案内（中央、または閉じたあとの下段バー）が出ている間は、同じ行き先のボタンを重ねない。
    // 決裁バトルは手札の位置の進行帯に集約しているので出さない
    !boss && manualNextKey && !stepCut && !nextPrompt ? (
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
    finalReady &&
    !nemawashi.pendingRiskRecheckId &&
    !gate &&
    !nextPrompt &&
    !stepCut &&
    !busy &&
    !handArmed &&
    !pickerOpen;

  // ===== 共通パーツ（見た目は mode で切り替える） =====

  const statementEl = (
      <Statement
        key={`${targetKey}:${meeting.statement}`}
        text={meeting.statement}
        hooks={meeting.hooks}
        sealByHookId={sealByHookId}
        doneHookIds={answeredHookIds}
        instant={seen.current.has(`s:${targetKey}`)}
        pitch={isExecutive ? 0.8 : 1.1}
        variant={variant}
        onTyped={() => seen.current.add(`s:${targetKey}`)}
      />
  );

  /** 決裁者の状態ラベル（スマホの立ち絵まわり。発光なし・単色の付箋色のみ） */
  const mobileAura = riskPending ? 'softened' : resolvedResult ? 'resolved' : softened ? 'softened' : 'threat';
  const MOBILE_AURA: Record<'threat' | 'softened' | 'resolved', { label: string; cls: string; ring: string }> = {
    threat: { label: '威圧', cls: 'bg-sticky-rose', ring: '!shadow-[0_0_0_4px_var(--color-sticky-rose),5px_5px_0_4px_var(--color-ink)]' },
    softened: { label: '揺らぎ', cls: 'bg-sticky-sky', ring: '!shadow-[0_0_0_4px_var(--color-sticky-sky),5px_5px_0_4px_var(--color-ink)]' },
    resolved: { label: '決着', cls: 'bg-sticky-yellow', ring: '!shadow-[0_0_0_4px_var(--color-sticky-yellow),5px_5px_0_4px_var(--color-ink)]' },
  };

  /** 対話欄。mobile=true はスマホ用（相手を 96〜112px の立ち絵で上に出し、吹き出しを全幅で大きく読ませる） */
  const renderDialogue = (mobile: boolean) => (
    <div ref={stageInnerRef} className={`flex flex-col ${boss ? 'gap-3' : 'gap-2.5'} min-w-0`}>
      {mobile ? (
        <>
          <div className="flex items-center gap-3">
            <motion.div
              key={shakeKey}
              animate={shakeKey > 0 ? { x: [0, -10, 10, -7, 7, -3, 0] } : { x: 0 }}
              transition={{ duration: 0.45 }}
              className="shrink-0"
              data-testid="mobile-opponent-avatar"
            >
              <CharacterAvatar
                character={activeCharacter}
                expression={activeExpression}
                size="lg"
                speaking
                className={
                  boss
                    ? `!w-[112px] !h-[112px] !rounded-[24px] !border-4 !border-ink ${MOBILE_AURA[mobileAura].ring}`
                    : '!w-24 !h-24 !rounded-[20px]'
                }
              />
            </motion.div>
            <div className="min-w-0 flex-1 flex flex-col gap-1">
              <div className="text-lg font-black leading-tight text-ink">{activeCharacter.name}</div>
              <div className="jp-wrap text-xs font-bold leading-snug text-ink-muted">
                {boss && question
                  ? `${activeCharacter.title}（${THEME_LABEL[question.theme]}の懸念）`
                  : `${activeCharacter.title}${entry?.concernVariant === 'next' ? 'の次の論点' : 'の懸念'}`}
              </div>
              {boss ? (
                <span
                  className={`inline-flex w-fit items-center rounded-full border border-ink px-2 py-0.5 text-[11px] font-black text-ink ${MOBILE_AURA[mobileAura].cls}`}
                >
                  {MOBILE_AURA[mobileAura].label}
                </span>
              ) : (
                <span className="jp-wrap inline-flex w-fit items-center gap-1 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-[11px] font-black text-ink">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden />
                  {startAtChoice ? '協力の条件を3つから選ぼう' : '手札から事実カードで切り返そう'}
                </span>
              )}
            </div>
          </div>
          {/* 決裁バトル（SP）: 完了済みの前の論点（発言＋やり取り＋振り返り）も同一スクロール内に残す */}
          {boss &&
            config.executiveQuestions
              .filter(
                (q) =>
                  q.id !== targetKey &&
                  (results.some((r) => r.questionId === q.id) || (feed[q.id]?.length ?? 0) > 0)
              )
              .map((q) => {
                const r = results.find((x) => x.questionId === q.id);
                const pastFeed = feed[q.id] ?? [];
                return (
                  <div key={q.id} className="space-y-2 opacity-90">
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-ink-muted">
                      <span>🏛️ {THEME_LABEL[q.theme]}の懸念</span>
                      {r && (
                        <span className="rounded-full border border-ink/40 bg-sticky-mint/70 px-1.5 py-0 text-[10px] text-ink">
                          {GRADE_MARK[r.grade]} 決着
                        </span>
                      )}
                    </div>
                    <div className="rounded-xl border-2 border-ink/40 bg-board-subtle/70 px-3 py-2 text-xs font-bold text-ink/85 leading-relaxed">
                      <GlossaryText text={quoteLine(q.meeting.statement)} />
                    </div>
                    {pastFeed.map((e) => (
                      <FeedBubble
                        key={e.id}
                        entry={e}
                        instant
                        pitch={0.8}
                        variant={variant}
                        speaker={activeCharacter}
                        fdeExpression={fdeExpr}
                        onTyped={() => undefined}
                      />
                    ))}
                  </div>
                );
              })}
          {boss && question && results.length > 0 && (
            <div className="flex items-center gap-2 text-[11px] font-black text-ink">
              <span className="h-0.5 flex-1 bg-ink/25" />
              <span className="rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5">
                🏛️ 続いて：{THEME_LABEL[question.theme]}の懸念
              </span>
              <span className="h-0.5 flex-1 bg-ink/25" />
            </div>
          )}
          {statementEl}
          {!boss && recalledFacts.length > 0 && (
            <div
              data-testid="carryover-note"
              className="jp-wrap rounded-lg border border-ink/40 bg-sticky-sky/30 px-2 py-1 text-xs font-bold leading-snug text-ink"
            >
              📝 聞き込みで{activeCharacter.name}さんから聞いた話を覚えています：
              {recalledFacts.map((t) => (
                <span key={t} className="mr-1">
                  「{t}」
                </span>
              ))}
            </div>
          )}
          {!boss && entry?.initialAttitude === 'oppose' && entry.opposeReason && !alreadyVisited && (
            <div
              data-testid="oppose-reason"
              className="jp-wrap rounded-lg border border-accent-danger bg-sticky-rose/30 px-2 py-1 text-xs font-bold leading-snug text-ink"
            >
              😠 反対で始まる理由：{entry.opposeReason}
            </div>
          )}
        </>
      ) : boss ? (
        <div className="space-y-3">
          {/* 1本の連続した会議として、すでに決着した論点（発言・やり取り・振り返り総評）を同一スクロール内にそのまま残す */}
          {config.executiveQuestions
            .filter(
              (q) =>
                q.id !== targetKey &&
                (results.some((r) => r.questionId === q.id) || (feed[q.id]?.length ?? 0) > 0)
            )
            .map((q) => {
              const r = results.find((x) => x.questionId === q.id);
              const pastFeed = feed[q.id] ?? [];
              return (
                <div key={q.id} className="space-y-2 opacity-90">
                  <div className="flex items-center gap-2 text-[11px] font-black text-ink-muted">
                    <span>🏛️ {THEME_LABEL[q.theme]}の懸念</span>
                    {r && (
                      <span className="rounded-full border border-ink/40 bg-sticky-mint/70 px-1.5 py-0 text-[10px] text-ink">
                        {GRADE_MARK[r.grade]} 決着
                      </span>
                    )}
                    <span className="h-px flex-1 bg-ink/15" />
                  </div>
                  <div className="rounded-xl border-2 border-ink/40 bg-board-subtle/70 px-3 py-2 text-xs sm:text-sm font-bold text-ink/85 leading-relaxed">
                    <GlossaryText text={quoteLine(q.meeting.statement)} />
                  </div>
                  {pastFeed.map((e) => (
                    <FeedBubble
                      key={e.id}
                      entry={e}
                      instant
                      pitch={0.8}
                      variant={variant}
                      speaker={activeCharacter}
                      fdeExpression={fdeExpr}
                      onTyped={() => undefined}
                    />
                  ))}
                </div>
              );
            })}
          {question && results.length > 0 && (
            <div className="flex items-center gap-2 text-xs font-black text-ink">
              <span className="h-0.5 flex-1 bg-ink/25" />
              <span className="rounded-full border-2 border-ink bg-sticky-yellow px-2.5 py-0.5">
                🏛️ 続いて：{THEME_LABEL[question.theme]}の懸念
              </span>
              <span className="h-0.5 flex-1 bg-ink/25" />
            </div>
          )}
          {statementEl}
        </div>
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
              <span>{activeCharacter.title}{entry?.concernVariant === 'next' ? 'の次の論点' : 'の懸念'}</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-ink">
                <Sparkles className="w-3 h-3" aria-hidden />{' '}
                {startAtChoice ? '協力の条件を3つから選ぼう' : '手札から事実カードで切り返そう'}
              </span>
            </div>
            {statementEl}
            {recalledFacts.length > 0 && (
              <div
                data-testid="carryover-note"
                className="jp-wrap mt-1.5 rounded-lg border border-ink/40 bg-sticky-sky/30 px-2 py-1 text-[11px] font-bold leading-snug text-ink"
              >
                📝 聞き込みで{activeCharacter.name}さんから聞いた話を覚えています：
                {recalledFacts.map((t) => (
                  <span key={t} className="mr-1">
                    「{t}」
                  </span>
                ))}
              </div>
            )}
            {entry?.initialAttitude === 'oppose' && entry.opposeReason && !alreadyVisited && (
              <div
                data-testid="oppose-reason"
                className="jp-wrap mt-1.5 rounded-lg border border-accent-danger bg-sticky-rose/30 px-2 py-1 text-[11px] font-bold leading-snug text-ink"
              >
                😠 反対で始まる理由：{entry.opposeReason}
              </div>
            )}
          </div>
        </div>
      )}

      {log.length > 0 && (
        <div className="flex flex-col gap-2" aria-live="polite">
          {log
            // 総評は、決裁者の返答を送り終えてから出す（読み終える前に結果を見せない）
            .filter(
              (e) =>
                !(
                  (e.tone === 'review' || e.tone === 'reflect') &&
                  gate &&
                  !gate.typed &&
                  gate.key === targetKey &&
                  e.id > gate.entryId
                )
            )
            .map((e) => (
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

      {/* 勝負どころ3択 */}
      {softened && !stageClosed && !busy && (
        <div ref={choicesRef}>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`relative overflow-clip rounded-2xl border-[3px] p-3 ${
              boss
                ? '!rounded-xl !border-2 border-ink bg-sticky-yellow-soft shadow-pop'
                : '!rounded-xl !border-2 border-ink bg-board-surface shadow-pop-sm'
            }`}
          >
            {!boss &&
              !reduceMotion &&
              SPARKS.map((sp, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className={`absolute left-1/2 top-4 h-2 w-2 rounded-[2px] border border-ink pointer-events-none ${sp.cls}`}
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
                  animate={{
                    x: Math.cos(sp.angle) * sp.dist * 2.2,
                    y: Math.sin(sp.angle) * sp.dist * 0.5,
                    opacity: [0, 1, 0],
                    scale: [0.4, 1, 0.8],
                    rotate: i % 2 === 0 ? 90 : -90,
                  }}
                  transition={{ duration: 1.1, delay: i * 0.04, ease: 'easeOut' }}
                />
              ))}
            {/* 見出しは sticky にしない（選択肢に重なるため）。自動スクロールが見出しを上端に合わせる */}
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3
                className={`inline-flex items-center gap-1 rounded-md border-2 border-ink px-2 py-0.5 text-sm sm:text-base font-black text-ink ${
                  boss ? 'bg-sticky-coral' : 'bg-sticky-mint'
                }`}
              >
                {STEP_HEADING.plan}
              </h3>
              <span className="text-xs font-bold text-ink-muted">
                {boss ? '最後は自分の判断で。' : '現場の事情に寄り添った進め方を選ぼう。'}
              </span>
            </div>
            {canAddEvidence && (
              <div className="jp-wrap mb-2 text-xs font-bold leading-snug text-ink-muted">
                💡 まだ手札から事実カードを重ねられます（{playedIds.length}/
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
                  } ${mobile ? 'min-h-[52px] active:bg-sticky-yellow' : ''}`}
                >
                  <div className="jp-wrap font-black text-sm sm:text-base"><GlossaryText text={c.label} /></div>
                  {c.summary && (
                    <div className="jp-wrap text-xs mt-1">
                      <GlossaryText text={c.summary} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* 危険な方針の再確認（本当に大丈夫か？）: 聞き込みで掘り下げた事実があれば、ここで立ち止まれる */}
      {riskPending && !busy && (
        <div ref={choicesRef}>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative overflow-clip rounded-xl border-2 border-ink bg-sticky-yellow-soft p-3 shadow-pop"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3 className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-sticky-coral px-2 py-0.5 text-sm sm:text-base font-black text-ink">
                {nemawashi.unverifiedRiskRecheckId === concernId ? '⚠️ 照合できなかった。どうする？' : '⚠️ 本当に大丈夫か？'}
              </h3>
              <span className="jp-wrap text-xs font-bold text-ink-muted">
                {nemawashi.unverifiedRiskRecheckId === concernId
                  ? '聞き込みでは確かめられていない。「分からない」は「問題ない」ではない。延期して確認し直すか、リスクを承知で強行するか。'
                  : 'この方針の前提を崩す事実はないか。聞き込みで掘り下げた話が、ここで効いてくる。'}
              </span>
            </div>
            <div className="grid gap-2 grid-cols-1">
              {(nemawashi.unverifiedRiskRecheckId === concernId ? RISK_UNVERIFIED_OPTIONS : RISK_RECHECK_OPTIONS).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleRiskRecheck(o.id)}
                  className={`sticky-note text-left bg-white text-ink hover:bg-sticky-yellow disabled:opacity-60 p-3 ${
                    mobile ? 'min-h-[52px] active:bg-sticky-yellow' : ''
                  }`}
                >
                  <div className="jp-wrap font-black text-sm sm:text-base"><GlossaryText text={o.label} /></div>
                  <div className="jp-wrap text-xs mt-1">
                    <GlossaryText text={o.summary} />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {stageClosed && !isExecutive && stakeholderAllied && (
        <div className="rounded-xl border-2 border-ink bg-sticky-mint/30 px-3 py-2 text-sm font-black shadow-pop-sm">
          🤝 {activeCharacter.name}は味方になりました。
          {benefitFor(activeId)
            ? `決裁バトルでは『${benefitFor(activeId)}』の追及に助け舟を出してくれます。`
            : `決裁バトルで『${stakeholder?.meeting.allyBenefit ?? ''}』の面で後押ししてくれます。`}
          {manualNextButton}
        </div>
      )}
      {stageClosed && !isExecutive && !stakeholderAllied && topicClosed && (
        <div data-testid="talk-closed-note" className="jp-wrap rounded-xl border-2 border-ink bg-board-subtle px-3 py-2 text-sm font-bold">
          🛑 {activeCharacter.name}との相談は打ち切りです。
          {stakeholderStatus === 'conditional' ? '前回の条件付き合意はそのまま残ります。' : '今回は再訪できません。'}
          {manualNextButton}
        </div>
      )}
      {stageClosed && !isExecutive && !stakeholderAllied && !topicClosed && (
        <div className="rounded-xl border-2 border-ink bg-board-subtle px-3 py-2 text-sm font-bold">
          予備の1手を使い切っているため、{activeCharacter.name}への再挑戦はできません。
          {manualNextButton}
        </div>
      )}
      {retryable && !busy && (
        <div className="rounded-xl border-2 border-ink bg-sticky-yellow/40 px-3 py-2 text-sm font-bold text-ink">
          <span className="jp-wrap">
            🔁 予備の1手（残り{nemawashi.spareActionsLeft}）で{activeCharacter.name}に再挑戦できます。
            {answerAvailable
              ? '相手の言葉を聞いて、手札から事実カードを1枚選ぼう。'
              : `ただし、いまの手札にはこの懸念に答える事実がない。手札の右端「🫥 ${NO_EVIDENCE_CARD_TITLE}」で前回の結論のまま引き下がれる（予備の1手は使わない）。`}
          </span>
          {finalReady && !handArmed && (
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setArmedKey(targetKey);
              }}
              className="btn-pop mt-1.5 mr-2 inline-flex w-fit items-center gap-1 rounded-lg bg-sticky-mint px-2.5 py-0.5 text-xs font-black text-ink"
            >
              🔁 手札を開いて再挑戦する
            </button>
          )}
          {manualNextButton}
        </div>
      )}
      {/* 決裁: 決着の手応えと総評は会話欄（review）と進行帯の1行目に出す（ここでは重ねない） */}
    </div>
  );
  const dialoguePane = renderDialogue(false);
  const mobileDialoguePane = renderDialogue(true);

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
        headline: face.headline,
        purpose: face.purpose,
        detail: panel.summary,
        pitch: face.pitch,
        reserveCorner: true,
      };
    }
    const info = endorsementInfo(id);
    return {
      kind: 'endorse',
      label: `${info?.owner.departmentLabel ?? ''}のお墨付き${info?.conditional ? '（条件付き）' : ''}`,
      headline: face.headline,
      purpose: face.purpose,
      sub: info ? `${info.owner.meeting.allyBenefit}と言ってくれた` : undefined,
      pitch: face.pitch,
      reserveCorner: true,
    };
  };

  // 詳細帯（ホバー／フォーカスで一時表示、「詳細」で固定）。固定は手札に残っている札だけ有効
  const detailVisibleIds = [
    ...candidates.filter((c) => !c.locked).map((c) => c.cardId),
    ...(showHand && noEvidenceAvailable ? [NO_EVIDENCE_KEY] : []),
  ];
  const detailPinId = cardsLocked ? null : keepPinInHand(pinnedId, detailVisibleIds);
  const selectedActive = cardsLocked ? null : keepPinInHand(selectedId, detailVisibleIds);
  const previewKey = cardsLocked ? null : (selectedActive ?? detailPreviewId(cardId, detailPinId));
  /** 手札カードのクリック: 即出しON=すぐ提出／OFF=1回目は選択、同じカードの2回目で提出 */
  const clickCard = (id: string, play: () => void) => {
    if (quickPlay || selectedActive === id) {
      play();
      return;
    }
    sfx.playClick();
    setSelectedId(id);
  };
  const noEvidenceEffect = isExecutive
    ? '未確認を明示して決め手へ進む。'
    : alreadyVisited
      ? '前回の結論のまま引き下がる。'
      : '保留にして次の相手へ。';
  const previewDetail: HandCardDetail | null = (() => {
    if (!previewKey) return null;
    if (previewKey === NO_EVIDENCE_KEY) {
      return {
        kind: 'noEvidence',
        headline: NO_EVIDENCE_CARD_TITLE,
        purpose: NO_EVIDENCE_CARD_SUB,
        facts: `${noEvidenceEffect}減点なし${tensionOn ? '・余裕も減らない' : ''}。`,
        pitch: noEvidencePlayerLine(isExecutive ? 'executive' : 'stakeholder'),
      };
    }
    const cand = candidates.find((c) => c.cardId === previewKey && !c.locked);
    const f = cand ? handFaceOf(cand) : null;
    return f ? detailFromFace(f) : null;
  })();
  const previewUsed = previewKey ? playedIds.includes(previewKey) : false;

  const renderHandCard = (cand: MeetingCandidateCard, order: number, mobile = false) => {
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
    const used = playedIds.includes(id);
    let body: ReactNode;
    if (cand.locked) {
      // 話し合いを打ち切った相手には追加確認もできない（ADR-0019）
      const recoverer =
        cand.recoveryStakeholderId && !isTopicClosed(nemawashi, cand.recoveryStakeholderId)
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
                title={
                  recoverEndsRetry
                    ? '予備の1手で今すぐ取りに行く（使うと予備の1手が足りず、この相手への再挑戦はできなくなる）'
                    : `予備の1手で今すぐ取りに行く（残り${nemawashi.spareActionsLeft}回）`
                }
                className="btn-pop w-full px-2 py-0.5 rounded-lg bg-sticky-mint text-ink text-xs font-black inline-flex items-center justify-center gap-1"
              >
                <Search className="w-3 h-3" aria-hidden /> 予備の1手で取りに行く
              </button>
            ) : (
              <span className="text-xs font-black text-ink-soft">
                {nemawashi.spareActionsLeft < 1
                  ? '予備の1手がなく、今回は取り戻せない'
                  : '前半で聞けていない事実。追加確認では聞けず、今回は取り戻せない'}
              </span>
            )
          }
        />
      );
    } else {
      // カードを出すボタンと「詳細」ボタンは兄弟要素（入れ子にしない）。ホバーは外枠で拾い、出し済みの札も詳細を読める
      const preview = () => setCardId(id);
      const previewEnd = () => setCardId((cur) => (cur === id ? null : cur));
      body = (
        <motion.div
          className="relative h-full w-full"
          onMouseEnter={preview}
          onMouseLeave={previewEnd}
          whileHover={!used && !cardsLocked && !busy ? { y: -4, scale: 1.02 } : undefined}
          transition={{ type: 'spring', stiffness: 430, damping: 25 }}
        >
        <motion.button
          type="button"
          disabled={used || busy || cardsLocked || hidden}
          aria-label={`${face.headline}${face.purpose ? `（${face.purpose}）` : ''}：${
            quickPlay ? 'クリックでこのカードを出す' : selectedActive === id ? 'もう一度クリックでこのカードを出す' : 'クリックで選んで詳細を読む（もう一度で出す）'
          }`}
          aria-pressed={quickPlay ? undefined : selectedActive === id}
          onClick={() => clickCard(id, () => handlePlay(id))}
          onFocus={preview}
          onBlur={previewEnd}
          whileTap={{ scale: 0.98 }}
          className={`block h-full w-full rounded-xl text-left outline-none focus-visible:ring-4 focus-visible:ring-accent-primary/50 disabled:cursor-not-allowed ${used ? 'opacity-50' : ''}`}
        >
          <HandCardFace
            {...face}
            className={
              selectedActive === id ? 'ring-4 ring-accent-primary' : fresh ? 'ring-4 ring-sticky-yellow' : ''
            }
            status={
              used ? (
                <span className="shrink-0 inline-flex items-center rounded-full border-[1.5px] border-ink px-1.5 py-0.5 text-xs font-extrabold leading-none bg-board-subtle text-ink-muted">
                  ✔ ぶつけ済み
                </span>
              ) : undefined
            }
          />
        </motion.button>
        {!hidden && !mobile && (
          <HandDetailToggle
            headline={face.headline}
            pinned={detailPinId === id}
            onToggle={() => {
              sfx.playClick();
              setPinnedId((cur) => toggleDetailPin(cur, id));
            }}
            onPreview={preview}
            onPreviewEnd={previewEnd}
          />
        )}
        </motion.div>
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
        className={`relative rounded-xl ${
          mobile
            ? 'h-[132px] w-[172px] shrink-0 snap-start'
            : 'h-[136px] [@media(min-height:860px)]:h-[164px] flex-1 basis-0 min-w-[140px] max-w-[340px]'
        } ${hidden ? 'bg-ink/10' : ''}`}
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

  /**
   * 手札トレイの常設カード「🫥 根拠はまだない（正直に伝える）」。事実カードの後ろに置き、
   * 実際に選べる手札に答えがないときは付箋色＋「いまはこれ」で一番目立つ動線にする（フラット・発光なし）
   */
  const renderNoEvidenceCard = (mobile: boolean) => (
    <motion.div
      key="no-evidence"
      layout
      data-testid="no-evidence-card"
      data-emphasis={noEvidenceEmphasis ? 'true' : 'false'}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      className={`relative rounded-xl ${
        mobile
          ? 'h-[132px] w-[172px] shrink-0 snap-start'
          : 'h-[136px] [@media(min-height:860px)]:h-[164px] flex-none w-[156px] [@media(min-height:860px)]:w-[184px]'
      }`}
    >
      <motion.div
        className="relative h-full w-full"
        onMouseEnter={() => setCardId(NO_EVIDENCE_KEY)}
        onMouseLeave={() => setCardId((cur) => (cur === NO_EVIDENCE_KEY ? null : cur))}
        whileHover={!busy && !cardsLocked ? { y: -4, scale: 1.02 } : undefined}
      >
      <motion.button
        type="button"
        disabled={busy || cardsLocked}
        onClick={() => clickCard(NO_EVIDENCE_KEY, handleNoEvidence)}
        aria-pressed={quickPlay ? undefined : selectedActive === NO_EVIDENCE_KEY}
        onFocus={() => setCardId(NO_EVIDENCE_KEY)}
        onBlur={() => setCardId((cur) => (cur === NO_EVIDENCE_KEY ? null : cur))}
        whileTap={{ scale: 0.98 }}
        aria-label={`${NO_EVIDENCE_CARD_TITLE}（${NO_EVIDENCE_CARD_SUB}）：${noEvidencePlayerLine(isExecutive ? 'executive' : 'stakeholder')}`}
        className={`flex h-full w-full flex-col overflow-hidden rounded-xl text-left select-none disabled:cursor-not-allowed ${
          noEvidenceEmphasis
            ? 'border-[3px] border-ink bg-sticky-yellow shadow-pop-sm'
            : 'border-2 border-dashed border-ink/60 bg-board-surface'
        } ${selectedActive === NO_EVIDENCE_KEY ? 'ring-4 ring-accent-primary' : ''}`}
      >
        <span
          className={`flex items-center justify-between gap-1 pl-2 pr-11 py-0.5 min-h-[1.75rem] border-b-2 ${
            noEvidenceEmphasis ? 'border-ink bg-white' : 'border-dashed border-ink/40 bg-board-subtle'
          }`}
        >
          <span className="font-display text-xs font-black text-ink leading-tight whitespace-nowrap">🫥 根拠なし</span>
          {noEvidenceEmphasis && (
            <span className="shrink-0 rounded-full border-[1.5px] border-ink bg-sticky-coral px-1.5 py-0.5 text-xs font-black leading-none text-ink">
              いまはこれ
            </span>
          )}
        </span>
        <span className="flex flex-1 flex-col gap-0.5 px-2 py-1 min-h-0">
          <span className="font-display text-sm font-black leading-snug text-ink">{NO_EVIDENCE_CARD_TITLE}</span>
          <span className="text-xs font-black leading-snug text-ink-muted">（{NO_EVIDENCE_CARD_SUB}）</span>
          <span className="jp-wrap mt-auto text-xs font-bold leading-snug text-ink">
            {noEvidenceEffect.replace('進む。', '。')}
            <span className="text-ink-muted">減点なし{tensionOn ? '・余裕も減らない' : ''}</span>
          </span>
        </span>
      </motion.button>
      <HandDetailToggle
        headline={NO_EVIDENCE_CARD_TITLE}
        pinned={detailPinId === NO_EVIDENCE_KEY}
        onToggle={() => {
          sfx.playClick();
          setPinnedId((cur) => toggleDetailPin(cur, NO_EVIDENCE_KEY));
        }}
        onPreview={() => setCardId(NO_EVIDENCE_KEY)}
        onPreviewEnd={() => setCardId((cur) => (cur === NO_EVIDENCE_KEY ? null : cur))}
      />
      </motion.div>
    </motion.div>
  );

  const noEvidenceCard = renderNoEvidenceCard(false);

  const handTray = (
    <section
      aria-label="手札"
      className="relative shrink-0 card-pop-sm bg-board-manila px-2 py-1.5 flex flex-col gap-1.5"
    >
      {/* 詳細シート: 帯の上へ伸ばして重ねる（下の手札・盤面のレイアウトは動かさない） */}
      {previewDetail && (
        <div className="absolute left-1 right-1 bottom-full mb-1 z-30">
          <HandDetailSheet
            detail={previewDetail}
            pinned={detailPinId === previewKey}
            selected={selectedActive === previewKey}
            used={previewUsed}
            busy={busy}
            onPlay={
              previewKey === NO_EVIDENCE_KEY
                ? handleNoEvidence
                : previewKey
                  ? () => handlePlay(previewKey)
                  : undefined
            }
            playLabel={previewKey === NO_EVIDENCE_KEY ? '🫥 正直に伝える' : '🗣️ このカードを出す'}
            onClose={() => {
              sfx.playClick();
              setPinnedId(null);
              setSelectedId(null);
            }}
          />
        </div>
      )}
      {/* 行動プレビュー帯（相談画面の手札上部の白い帯と同じ）: 詳細の表示状態と操作の案内を出す */}
      {/* 右のバッジ群は縮んで折り返せる（追加確認は1ボタンにまとめる）。文章欄は下限幅を持ち、縦書き状態にしない */}
      <div
        data-testid="action-preview-band"
        className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-2 gap-y-1 bg-board-surface border-2 border-ink rounded-xl px-3 py-1 min-h-[40px]"
      >
        <div className="flex items-start gap-2 min-w-[min(18rem,100%)] flex-1 text-xs sm:text-sm font-bold text-ink">
          {!cardsLocked ? (
            <h3 className="shrink-0 rounded-md border-2 border-ink bg-sticky-sky px-2 py-0.5 text-xs sm:text-sm font-black text-ink whitespace-nowrap">
              {STEP_HEADING.fact}
            </h3>
          ) : (
            <Sparkles className="w-4 h-4 mt-0.5 text-accent-primary shrink-0" aria-hidden />
          )}
          <div className="jp-wrap min-w-0 flex-1 whitespace-normal leading-relaxed">
            {cardsLocked ? (
              <span className="text-ink-muted">
                {stageClosed || postTurnPaused
                  ? '手札の出番は終わりました。'
                  : `手札の出番は終わり！ 上の「${STEP_HEADING.plan}」で選ぼう。`}
              </span>
            ) : previewDetail && selectedActive === previewKey ? (
              <span data-testid="hand-preview-hint" className="font-black text-ink">
                ✋ 選択中。もう一度クリック、または上の「{previewKey === NO_EVIDENCE_KEY ? '正直に伝える' : 'このカードを出す'}」で提出。
              </span>
            ) : previewDetail && cardId === previewKey ? (
              <span data-testid="hand-preview-hint" className="font-black text-ink">
                {previewUsed
                  ? '✔ 出し済みのカード。上に詳細（わかったこと・言えること）を表示中。'
                  : previewKey === NO_EVIDENCE_KEY
                    ? '🫥 クリックで正直に伝える。言う内容は上の詳細のとおり。'
                    : quickPlay
                    ? '💬 クリックでこのカードを出す。全文は上の詳細で読める。'
                    : '💬 クリックで選択（もう一度で出す）。全文は上の詳細で読める。'}
              </span>
            ) : previewDetail ? (
              <span data-testid="hand-preview-hint" className="font-black text-ink">
                📌 詳細を固定中。カードの「詳細」をもう一度押すと閉じる。
              </span>
            ) : partialProgress ? (
              <span className="font-black text-ink">{PARTIAL_GUIDE}</span>
            ) : noEvidenceEmphasis && !lockNoteShort ? (
              <span className="font-black text-ink">
                手札にこの懸念へ答える事実がない。右端の「🫥 {NO_EVIDENCE_CARD_TITLE}」で正直に伝えよう。
              </span>
            ) : (
              <span className="text-ink-muted">相手の言葉を聞いて、手札から事実カードを1枚選ぼう（{quickPlay ? 'クリックですぐ出す' : 'クリックで選んで、もう一度で出す'}／「詳細」で全文）。</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs font-black min-w-0 shrink">
          {tensionOn && (
            <TensionGauge spent={tensionSpent} limit={TENSION_LIMIT} closed={topicClosed} />
          )}
          <span
            className="whitespace-nowrap text-xs font-bold text-ink-soft"
            title="候補＝いま手札に並んでいる事実カード／全＝持っている事実カードの総数"
          >
            {isExecutive ? `根拠 ${playedIds.length}/${MAX_EXECUTIVE_EVIDENCE}・` : ''}
            🃏 {candidates.filter((c) => !c.locked).length}／{cardIds.length}枚
          </span>
          <span className="whitespace-nowrap px-2 py-0.5 rounded-full border border-ink bg-sticky-yellow">
            予備の1手 {nemawashi.spareActionsLeft}
          </span>
          {showHand && nemawashi.spareActionsLeft > 0 && (
            <RecoverMenu
              options={otherRecoverables.map((s) => ({ id: s.id, label: s.recovery.promptLabel }))}
              disabled={busy}
              onRecover={handleRecover}
            />
          )}
          <button
            type="button"
            data-testid="quick-play-toggle"
            aria-pressed={quickPlay}
            onClick={() => {
              sfx.playClick();
              toggleQuickPlay();
            }}
            title="ON: 手札を1クリックですぐ出す／OFF: 1回目で選んで詳細を読み、2回目で出す"
            className={`whitespace-nowrap rounded-md border border-ink/40 px-1.5 py-0.5 text-xs font-bold ${
              quickPlay ? 'bg-sticky-yellow text-ink' : 'bg-board-surface text-ink-muted'
            }`}
          >
            ⚡ 即出し: {quickPlay ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {tensionAtEdge && (
        <div
          data-testid="tension-warning"
          role="status"
          className="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg border-2 border-ink bg-sticky-coral/25 px-2 py-0.5 text-xs font-black text-ink"
        >
          <span className="jp-wrap min-w-0">
            ⚠️ 話し合いの余裕は残り1回。次もずれたら、この{isExecutive ? '懸念の話し合い' : '相談'}は終了します。
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              stageRef.current
                ?.querySelector('[data-tutorial="meeting-statement"]')
                ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            }}
            className="shrink-0 underline underline-offset-2 hover:text-ink-muted"
          >
            相手の懸念を読み返す
          </button>
        </div>
      )}

      {lockNoteShort && !cardsLocked && (
        <div
          data-testid="hand-lock-note"
          title={unanswerableNote ?? lockNoteShort}
          className="truncate rounded-lg border border-ink/40 bg-board-surface px-2 py-0.5 text-xs font-black text-ink"
        >
          {lockNoteShort}
        </div>
      )}

      {/* 手札: 実際の候補枚数だけ並べる。空のときは何も置かない */}
      <div
        className={`relative flex items-center gap-2 px-0.5 overflow-visible ${
          cardsLocked ? 'hidden' : 'h-[140px] [@media(min-height:860px)]:h-[168px]'
        }`}
      >
        <AnimatePresence mode="popLayout">
          {showHand && candidates.map((cand, i) => renderHandCard(cand, i))}
        </AnimatePresence>
        {showHand && noEvidenceAvailable && noEvidenceCard}
        <AnimatePresence>
          {!showHand && (
            <motion.span
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="absolute inset-0 flex items-center justify-center text-xs font-bold text-ink-soft pointer-events-none"
            >
              {cardsLocked ? '' : '手札は空です'}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </section>
  );

  const finalCta = (
    <motion.section
      key="final-cta"
      aria-label="次のステップへ"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="relative shrink-0 card-pop bg-sticky-mint px-4 py-3 flex flex-wrap items-center justify-between gap-3 overflow-hidden"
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
            予備の1手で再挑戦したい相手がいれば、左の一覧から選んで「手札を開いて再挑戦する」を押せます。
          </div>
        )}
      </div>
      <motion.button
        type="button"
        disabled={busy}
        onClick={boss ? handleFinish : handleProceed}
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

  // ===== 決着後の「次の一手」（画面中央の大きな案内。自動では進まない） =====
  const promptFrom = nextPrompt?.fromKey ?? '';
  const promptNextKeys: string[] = !nextPrompt ? [] : nextPromptKeys(config, nemawashi, promptFrom, boss);
  const promptStakeholder = boss ? undefined : config.stakeholders.find((s) => s.id === promptFrom);
  const promptCharacter = boss ? executive : promptStakeholder ? characterOf(promptStakeholder.characterId) : undefined;
  /** 予備の1手で、同じ相手に再挑戦できる（再挑戦と次へを両方選べる） */
  const promptRetry =
    !boss &&
    Boolean(promptStakeholder) &&
    !isStakeholderFinished(nemawashi, promptFrom) &&
    !nemawashi.softenedIds.includes(promptFrom);
  /**
   * 再挑戦しても手札に答えがない相手への注記（再挑戦と追加確認が両立しない局面を先に伝える）。
   * 答えがあるときは null（従来どおりボタンだけ）
   */
  const promptRetryHint = (() => {
    if (!promptRetry || !promptCharacter) return null;
    const o = meetingRetryOutlook(nemawashi, scenario, promptFrom);
    if (o.answerable) return null;
    const head = `いまの手札には${promptCharacter.name}の懸念に答える事実がない。`;
    const fallback = `再挑戦しても今は「🫥 ${NO_EVIDENCE_CARD_TITLE}」で引き下がるだけ（予備の1手は使わない）。`;
    if (o.blockedHookText) {
      return `${head}『${o.blockedHookText}』に答える事実は前半で聞けておらず、今回は説得しきれない。${fallback}`;
    }
    const need = o.recoverBy.length;
    if (need > 0 && !o.laterByEndorsement && nemawashi.spareActionsLeft >= need + 1) {
      return `${head}再挑戦の中で「予備の1手で取りに行く」で根拠を取ってから出そう（追加確認${need}回＋再挑戦で、予備の1手を${need + 1}つ使う）。`;
    }
    if (need > 0 && nemawashi.spareActionsLeft < need + 1) {
      return `${head}予備の1手が残り${nemawashi.spareActionsLeft}なので、追加確認で取りに行くと再挑戦はできなくなる。${fallback}`;
    }
    return `${head}${fallback}先に他の相手の協力を取り付けてから戻ろう。`;
  })();
  const promptResultLine = (() => {
    if (!nextPrompt) return '';
    const label = labelOfKey(promptFrom);
    if (boss) {
      const r = results.find((x) => x.questionId === promptFrom);
      return r ? verdictBandLine(r, label) : `${label}は決着`;
    }
    const st = nemawashi.stakeholderStates[promptFrom] ?? 'unvisited';
    if (isTopicClosed(nemawashi, promptFrom)) {
      return st === 'conditional' ? `🟡 条件付き合意のまま（再交渉は打ち切り） — ${label}` : `🛑 打ち切り — ${label}`;
    }
    return `${STATUS_RESULT[st]} — ${label}`;
  })();
  const promptFinal = Boolean(nextPrompt) && promptNextKeys.length === 0;
  const promptTitle = promptFinal
    ? boss
      ? '⚖️ すべての懸念に答えた！ 最後は決裁を仰ごう'
      : '🤝 全員と相談した！ 次はいよいよ決裁バトル'
    : boss
      ? '次の論点へ進む'
      : '次はどなたに相談しますか？';
  const promptVisible =
    Boolean(nextPrompt && !nextPrompt.hidden) && !cutin && !stepCut && !intro;
  const promptReview = (() => {
    if (!nextPrompt) return undefined;
    const list = feed[promptFrom] ?? [];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i]!.tone === 'review' && list[i]!.review) return list[i]!.review;
    }
    return undefined;
  })();

  const nextPromptOverlay = (
    <AnimatePresence>
      {promptVisible && nextPrompt && (
        <motion.div
          key={`next-${nextPrompt.id}`}
          role="dialog"
          aria-modal="true"
          aria-label="次の一手を選ぶ"
          className="fixed inset-0 z-[45] flex items-center justify-center bg-board-bg/85 p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <motion.div
            initial={{ y: 30, scale: 0.94 }}
            animate={{ y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="relative w-full max-w-[1040px] max-h-full overflow-y-auto card-pop bg-board-surface px-4 py-3 sm:px-6 sm:py-4 flex flex-col items-center gap-3"
          >
            {/* 直前の相手の返答＋振り返り総評（モーダルを閉じずに確認しつつ次の相手を選べる） */}
            <div className="w-full flex flex-col gap-2">
              <div className="text-xs sm:text-sm font-black text-ink">{promptResultLine}</div>
              <div className="flex items-start gap-2.5">
                {promptCharacter && (
                  <CharacterAvatar
                    character={promptCharacter}
                    expression={exprOverride[promptFrom] ?? 'neutral'}
                    size="sm"
                  />
                )}
                <div className="min-w-0 flex-1 rounded-xl rounded-tl-sm border-2 border-ink bg-board-bg px-3 py-1.5">
                  <div className="text-[11px] font-black text-ink-muted">{promptCharacter?.name ?? ''}の返答</div>
                  <p className="jp-wrap text-sm font-bold text-ink leading-relaxed">
                    <GlossaryText text={quoteLine(nextPrompt.reply)} />
                  </p>
                </div>
              </div>
              {promptReview && (
                <div
                  data-testid="next-prompt-review"
                  data-verdict={promptReview.verdict.tone}
                  className="rounded-xl border-2 border-ink bg-board-surface shadow-pop-sm overflow-hidden text-ink"
                >
                  <div
                    className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b-2 border-ink px-3 py-1 ${VERDICT_STYLE[promptReview.verdict.tone]}`}
                  >
                    <span className="shrink-0 rounded-md border-2 border-ink bg-white px-1.5 text-[11px] font-black leading-5">
                      手応え
                    </span>
                    <span className="jp-wrap min-w-0 text-xs sm:text-sm font-black leading-snug">
                      {promptReview.verdict.mark} {promptReview.verdict.headline}
                    </span>
                  </div>
                  <div className="px-3 py-1.5 flex flex-col gap-0.5">
                    <div className="text-[11px] font-black text-ink-muted">📝 振り返り（良かった点・惜しかった点・次に活かす）</div>
                    {promptReview.lines.map((l) => (
                      <div key={l.kind + l.label} className="flex items-start gap-1.5 text-xs sm:text-sm font-bold leading-snug">
                        <span className="shrink-0 font-black">
                          {REVIEW_LINE_MARK[l.kind]} {l.label}：
                        </span>
                        <span className="jp-wrap min-w-0">
                          <GlossaryText text={l.text} />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="w-full border-t-2 border-dashed border-ink/20" />
            <h2 className="text-center text-2xl sm:text-3xl font-black text-ink leading-tight">{promptTitle}</h2>

            {!promptFinal && (
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                {promptNextKeys.map((key, i) => {
                  if (boss) {
                    const q = config.executiveQuestions.find((x) => x.id === key);
                    return q ? (
                      <ConcernPickCard
                        key={key}
                        question={q}
                        character={executive}
                        index={i}
                        onPick={() => runAdvance(key)}
                      />
                    ) : null;
                  }
                  const s = config.stakeholders.find((x) => x.id === key);
                  const ch = s ? characterOf(s.characterId) : undefined;
                  if (!s || !ch) return null;
                  return (
                    <StakeholderPickCard
                      key={key}
                      stakeholder={s}
                      statement={getActiveStakeholderMeeting(s, nemawashi).statement}
                      character={ch}
                      expression={stakeholderExpressionOf(nemawashi, s.id)}
                      badge={stanceBadgeOf(nemawashi, s.id)}
                      index={i}
                      wide
                      onPick={() => runAdvance(key)}
                    />
                  );
                })}
              </div>
            )}

            {promptFinal && (
              <motion.button
                type="button"
                disabled={busy}
                onClick={boss ? handleFinish : handleProceed}
                className="btn-pop px-8 py-4 rounded-xl bg-sticky-yellow text-ink text-xl sm:text-2xl font-black inline-flex items-center gap-2"
              >
                <Gavel className="w-7 h-7" aria-hidden /> {boss ? '最終決裁を仰ぐ' : '決裁バトルへ進む'}
                <ArrowRight className="w-7 h-7" aria-hidden />
              </motion.button>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {promptRetry && promptCharacter && (
                <button
                  type="button"
                  onClick={retryHere}
                  className="btn-pop px-4 py-2 rounded-lg bg-sticky-mint text-ink text-sm font-black"
                >
                  🔁 予備の1手（残り{nemawashi.spareActionsLeft}）で{promptCharacter.name}に再挑戦する
                </button>
              )}
              {promptRetryHint && (
                <p
                  data-testid="retry-hint"
                  className="jp-wrap order-last basis-full text-center text-xs font-bold text-ink-muted"
                >
                  ⚠️ {promptRetryHint}
                </p>
              )}
              <button
                type="button"
                onClick={hideNextPrompt}
                className="btn-pop px-4 py-2 rounded-lg bg-board-surface text-ink text-sm font-black inline-flex items-center gap-1"
              >
                <MessagesSquare className="w-4 h-4" aria-hidden /> {boss ? '戻る（会話を見返す）' : '会話を見返す'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ===== 話し合いの余裕が残り1回のときの送信前確認（ADR-0019） =====
  const confirmOpen = Boolean(confirmPending && confirmPending.key === targetKey && tensionAtEdge && !busy);
  const cancelConfirm = () => {
    sfx.playClick();
    setConfirmPending(null);
  };
  const acceptConfirm = () => {
    const c = confirmPending;
    setConfirmPending(null);
    if (!c) return;
    if (c.kind === 'card') handlePlay(c.id, true);
    else handleStakeholderChoice(c.id, true);
  };
  const confirmOverlay = (
    <AnimatePresence>
      {confirmOpen && confirmPending && (
        <motion.div
          key="tension-confirm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="tension-confirm-title"
          data-testid="tension-confirm"
          className="fixed inset-0 z-[46] flex items-center justify-center bg-board-bg/70 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') cancelConfirm();
          }}
        >
          <motion.div
            initial={{ y: 16, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            className="card-pop bg-board-surface w-full max-w-[480px] px-5 py-4 flex flex-col gap-2.5"
          >
            <div className="text-xs font-black">
              <TensionGauge spent={tensionSpent} limit={TENSION_LIMIT} closed={false} />
            </div>
            <h2 id="tension-confirm-title" className="jp-wrap text-lg font-black text-ink leading-snug">
              話し合いの余裕は残り1回です
            </h2>
            <p className="jp-wrap text-sm font-bold text-ink leading-relaxed">
              論点がずれると、この{isExecutive ? '懸念の話し合い' : '相談'}は終了します。
              {confirmPending.kind === 'card' ? 'このカードで切り返しますか？' : 'この進め方で提案しますか？'}
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <button
                type="button"
                autoFocus
                onClick={cancelConfirm}
                className="btn-pop px-4 py-2 rounded-lg bg-board-surface text-ink text-sm font-black"
              >
                やめて選び直す
              </button>
              <button
                type="button"
                onClick={acceptConfirm}
                className="btn-pop px-4 py-2 rounded-lg bg-sticky-yellow text-ink text-sm font-black"
              >
                {confirmPending.kind === 'card' ? 'このまま出す' : 'このまま提案する'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  /** 案内を閉じて見返している間のバー（手札トレイの位置）。ここから直接次へ進める（案内の開き直しは副操作） */
  const reopenTargets = promptNextKeys
    .map((key) => {
      const s = config.stakeholders.find((x) => x.id === key);
      const ch = s ? characterOf(s.characterId) : undefined;
      return s && ch ? { key, name: ch.name } : null;
    })
    .filter((x): x is { key: string; name: string } => x !== null);
  const reopenBar = (
    <motion.section
      key="reopen-next"
      aria-label="次の一手"
      data-tutorial="reopen-next"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative shrink-0 rounded-xl border-[3px] border-ink bg-board-surface shadow-pop-sm px-3 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"
    >
      <div className="jp-wrap min-w-0 flex-1 basis-[260px]">
        <div className="text-sm font-black text-ink leading-snug">{promptResultLine}</div>
        <div className="text-[11px] font-bold text-ink-muted leading-snug">
          {promptFinal
            ? '全員と相談しました。会話を見返したら、そのまま決裁バトルへ進めます。'
            : promptRetry
              ? promptRetryHint
                ? `会話を見返したら、ここから次の相手へ。⚠️ ${promptRetryHint}`
                : '会話を見返したら、ここから次の相手へ。予備の1手で同じ相手にもう一度切り返すこともできます。'
              : '会話を見返したら、ここから次の相手へ進めます。'}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {promptRetry && (
          <button
            type="button"
            onClick={retryHere}
            className="btn-pop shrink-0 px-3 py-1.5 rounded-lg bg-sticky-mint text-ink text-sm font-black"
          >
            🔁 予備の1手で再挑戦
          </button>
        )}
        {promptFinal ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleProceed}
            className="btn-pop shrink-0 px-5 py-2 rounded-xl bg-sticky-yellow text-ink text-base sm:text-lg font-black inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Gavel className="w-5 h-5" aria-hidden /> 決裁バトルへ進む
            <ArrowRight className="w-5 h-5" aria-hidden />
          </button>
        ) : (
          reopenTargets.map((t, i) => (
            <button
              key={t.key}
              type="button"
              disabled={busy || Boolean(stepCut)}
              onClick={() => runAdvance(t.key)}
              className={`btn-pop shrink-0 max-w-[260px] px-4 py-2 rounded-xl text-ink text-sm sm:text-base font-black inline-flex items-center gap-1.5 disabled:opacity-60 ${
                i === 0 ? 'bg-sticky-yellow' : 'bg-sticky-sky'
              }`}
            >
              <span className="truncate">次へ：{t.name}に相談</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden />
            </button>
          ))
        )}
        <button
          type="button"
          onClick={showNextPrompt}
          className="shrink-0 px-1 text-xs font-black text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          案内を開く
        </button>
      </div>
    </motion.section>
  );

  // ===== 決裁バトルの進行帯（手札トレイの位置に置き換えて出す。中央の案内は出さない） =====
  /** いま表示中の懸念が決着している（念押し待ちは未決着） */
  const settledHere = boss && Boolean(resolvedResult) && !riskPending;
  const bossProgress = computeBossProgress(
    config.executiveQuestions.map((q) => q.id),
    results.map((r) => r.questionId),
    nemawashi.pendingRiskRecheckId,
    concernId
  );
  // 次の話題は自動で進むので、進行帯は「全件決着→最終決裁」のときと、手動で見返したときだけ出す
  const bossBandVisible = settledHere && !gate && !stepCut && !intro && !bossAuto;
  /** ヘッダのタブに「次」を付ける懸念 */
  const nextTabKey = settledHere ? bossProgress.primaryKey : undefined;
  const totalConcerns = config.executiveQuestions.length;
  const currentResultLine = (() => {
    if (!resolvedResult) return '';
    // 手応え語（高感触／いまいち…）で1行にまとめる。詳しい理由は会話欄の総評へ
    return verdictBandLine(resolvedResult, labelOfKey(concernId));
  })();
  const bossPrimaryKey = bossProgress.primaryKey;
  const bossProgressBar = (
    <motion.section
      key="boss-progress"
      data-tutorial="boss-progress"
      aria-label="決裁の進行"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="relative shrink-0 rounded-xl border-[3px] border-ink bg-board-surface shadow-pop-sm px-3 py-2 flex flex-col gap-1.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0 flex-1">
          <div className="jp-wrap text-[11px] font-black text-ink-muted leading-snug">
            {currentResultLine}
            <span className="ml-2">懸念 {resolvedCount}/{totalConcerns} 決着</span>
          </div>
          <div className="jp-wrap text-base sm:text-lg font-black text-ink leading-tight">
            {bossProgress.kind === 'final'
              ? `⚖️ 全${totalConcerns}件の回答が揃いました`
              : bossProgress.kind === 'risk'
                ? `⚠️ ${labelOfKey(bossPrimaryKey ?? '')}の念押しにまだ答えていません`
                : `次は「${labelOfKey(bossPrimaryKey ?? '')}」`}
          </div>
          <div className="jp-wrap text-[11px] font-bold text-ink-muted leading-snug">
            {bossProgress.kind === 'final'
              ? '上の振り返りを確認したら、自分のタイミングで最終決裁を仰げます。'
              : bossProgress.kind === 'risk'
                ? '念押し（本当に大丈夫か？）に答えるまで、最終決裁は仰げません。'
                : '上の振り返りを確認したら、同じ会議の流れのまま次の論点へ進めます。'}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
          {bossProgress.kind === 'final' ? (
            <button
              type="button"
              disabled={busy}
              onClick={handleFinish}
              className="btn-pop px-5 py-2 rounded-xl bg-sticky-yellow text-ink text-base sm:text-lg font-black inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Gavel className="w-5 h-5" aria-hidden /> 最終決裁を仰ぐ
              <ArrowRight className="w-5 h-5" aria-hidden />
            </button>
          ) : (
            bossPrimaryKey && (
              <button
                type="button"
                disabled={busy}
                onClick={() => goToConcern(bossPrimaryKey)}
                className={`btn-pop px-5 py-2 rounded-xl text-ink text-base sm:text-lg font-black inline-flex items-center gap-1.5 disabled:opacity-60 ${
                  bossProgress.kind === 'risk' ? 'bg-sticky-coral' : 'bg-sticky-yellow'
                }`}
              >
                {bossProgress.kind === 'risk'
                  ? '念押しに答える'
                  : `次の論点（${labelOfKey(bossPrimaryKey)}）へ進む`}
                <ArrowRight className="w-5 h-5" aria-hidden />
              </button>
            )
          )}
        </div>
      </div>
    </motion.section>
  );

  const trayArea = boss
    ? bossBandVisible
      ? bossProgressBar
      : handTray
    : nextPrompt?.hidden && !handArmed
      ? reopenBar
      : ctaVisible
        ? finalCta
        : handTray;
  /** 手札トレイが実際に出ているときだけ配布アニメを走らせる（案内やCTAで隠れている間は空キー） */
  const dealKey = trayArea === handTray ? candidateKey : '';

  // ===== スマホ構成（GameStageShell。lg 未満だけで使う。PC の desktopLayout は従来のまま） =====
  const unlockedCount = scenario.panels.filter((p) => nemawashi.panelStates[p.id] === 'unlocked').length;
  const mobileHasSelection = Boolean(selectedActive) && Boolean(previewDetail);
  const selectedIsNoEvidence = selectedActive === NO_EVIDENCE_KEY;
  const playSelected = () => {
    if (!selectedActive) return;
    if (selectedIsNoEvidence) handleNoEvidence();
    else handlePlay(selectedActive);
  };
  const mobileHint = cardsLocked
    ? stageClosed || postTurnPaused
      ? '手札の出番は終わりました。'
      : `手札の出番は終わり！ 上の「${STEP_HEADING.plan}」で選ぼう。`
    : partialProgress
      ? PARTIAL_GUIDE
      : noEvidenceEmphasis && !lockNoteShort
        ? `手札に答える事実がない。右端の「🫥 ${NO_EVIDENCE_CARD_TITLE}」で正直に伝えよう。`
        : quickPlay
          ? '👆 カードをタップですぐ出す（即出しON）'
          : '👆 カードをタップ → 詳細を確認 → もう一度タップか「出す」で提出';

  const handTrayMobile = (
    <section aria-label="手札" data-testid="mobile-hand-tray" className="flex flex-col gap-1.5">
      <div className="flex flex-col gap-1.5 px-2">
        {mobileHasSelection && previewDetail ? (
          <div
            data-testid="mobile-confirm-bar"
            className="flex flex-col gap-1.5 rounded-xl border-2 border-ink bg-board-surface p-2 shadow-pop-sm"
          >
            <div className="flex max-h-[20dvh] flex-col gap-1 overflow-y-auto overscroll-contain">
              <div className="flex items-start gap-1.5">
                <span className="jp-wrap min-w-0 flex-1 font-display text-sm font-black leading-snug text-ink">
                  <GlossaryText text={previewDetail.headline} interactive={false} />
                </span>
                <button
                  type="button"
                  aria-label="選択を解除"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedId(null);
                    setPinnedId(null);
                    setCardId(null);
                  }}
                  className="btn-pop inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-lg bg-board-surface text-xs font-black text-ink"
                >
                  ✕
                </button>
              </div>
              {previewDetail.purpose && (
                <p className="jp-wrap text-xs font-black leading-snug text-ink">
                  <span className="mr-1 text-ink-muted">要点</span>
                  <GlossaryText text={previewDetail.purpose} interactive={false} />
                </p>
              )}
              {previewDetail.facts && (
                <p className="jp-wrap text-xs font-bold leading-relaxed text-ink">
                  <span className="mr-1 font-black">
                    {previewDetail.kind === 'endorse' ? '🤝 協力の内容' : previewDetail.kind === 'noEvidence' ? '🫥 選ぶと' : '🔎 わかったこと'}
                  </span>
                  <GlossaryText text={previewDetail.facts} interactive={false} />
                </p>
              )}
              {previewDetail.pitch && (
                <p className="jp-wrap rounded-md border border-ink/25 bg-white px-2 py-1 text-xs font-bold leading-relaxed text-ink">
                  <span className="mr-1 font-black text-accent-primary">💬 言えること</span>『{previewDetail.pitch}』
                </p>
              )}
            </div>
            {previewUsed ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedId(null);
                    setPinnedId(null);
                    setCardId(null);
                  }}
                  className="btn-pop min-h-[44px] px-3 rounded-xl bg-board-surface text-xs font-black text-ink shrink-0"
                >
                  ← 別のカード
                </button>
                <div className="flex-1 rounded-xl border-2 border-ink bg-board-subtle py-2.5 text-center text-xs font-black text-ink-muted">
                  ✔ 出し済みのカード
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedId(null);
                    setPinnedId(null);
                    setCardId(null);
                  }}
                  className="btn-pop min-h-[48px] px-3 rounded-xl bg-board-surface text-xs font-black text-ink shrink-0"
                >
                  ← 別のカード
                </button>
                <button
                  type="button"
                  data-testid="mobile-play-button"
                  disabled={busy || cardsLocked}
                  onClick={playSelected}
                  className="btn-pop min-h-[48px] flex-1 rounded-xl bg-sticky-yellow px-3 text-base font-black text-ink disabled:opacity-50"
                >
                  {selectedIsNoEvidence ? '🫥 正直に伝える' : '🗣️ このカードを出す'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div
            data-testid="mobile-hand-hint"
            className="jp-wrap rounded-lg border-2 border-ink bg-board-bg px-2.5 py-1 text-xs font-black leading-snug text-ink"
          >
            {mobileHint}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-black">
          <span className="whitespace-nowrap font-bold text-ink-soft">
            {isExecutive ? `根拠 ${playedIds.length}/${MAX_EXECUTIVE_EVIDENCE}・` : ''}
            🃏 {candidates.filter((c) => !c.locked).length}／{cardIds.length}枚
          </span>
          <span className="whitespace-nowrap rounded-full border border-ink bg-sticky-yellow px-2 py-0.5">
            予備の1手 {nemawashi.spareActionsLeft}
          </span>
          {showHand && nemawashi.spareActionsLeft > 0 && (
            <RecoverMenu
              options={otherRecoverables.map((s) => ({ id: s.id, label: s.recovery.promptLabel }))}
              disabled={busy}
              onRecover={handleRecover}
            />
          )}
          <button
            type="button"
            data-testid="quick-play-toggle"
            aria-pressed={quickPlay}
            onClick={() => {
              sfx.playClick();
              toggleQuickPlay();
            }}
            className={`min-h-[32px] whitespace-nowrap rounded-md border border-ink/40 px-2 py-0.5 text-xs font-bold ${
              quickPlay ? 'bg-sticky-yellow text-ink' : 'bg-board-surface text-ink-muted'
            }`}
          >
            ⚡ 即出し: {quickPlay ? 'ON' : 'OFF'}
          </button>
        </div>

        {tensionAtEdge && (
          <div
            data-testid="tension-warning"
            role="status"
            className="jp-wrap rounded-lg border-2 border-ink bg-sticky-coral/25 px-2 py-1 text-xs font-black text-ink"
          >
            ⚠️ 話し合いの余裕は残り1回。次もずれたら、この{isExecutive ? '懸念の話し合い' : '相談'}は終了します。
          </div>
        )}
        {lockNoteShort && !cardsLocked && (
          <div
            data-testid="hand-lock-note"
            className="jp-wrap rounded-lg border border-ink/40 bg-board-surface px-2 py-1 text-xs font-black text-ink"
          >
            {lockNoteShort}
          </div>
        )}
      </div>

      {/* 横スワイプ手札カルーセル: カード選択中は上の確認カードと入れ替えて会話エリアを確保 */}
      {!cardsLocked && !(mobileHasSelection && previewDetail) && (
        <div
          data-testid="mobile-hand-strip"
          aria-label="手札（横にスワイプ）"
          className="mobile-hand-strip relative h-[142px] items-center overscroll-x-contain px-2 py-1"
        >
          <AnimatePresence mode="popLayout">
            {showHand && candidates.map((cand, i) => renderHandCard(cand, i, true))}
          </AnimatePresence>
          {showHand && noEvidenceAvailable && renderNoEvidenceCard(true)}
          {!showHand && (
            <span className="flex w-full items-center justify-center text-xs font-bold text-ink-soft">手札は空です</span>
          )}
        </div>
      )}
    </section>
  );

  const mobileTray = trayArea === handTray ? handTrayMobile : <div className="px-2">{trayArea}</div>;

  const feedKeys = boss ? config.executiveQuestions.map((q) => q.id) : config.stakeholders.map((s) => s.id);
  const hasAnyLog = feedKeys.some((k) => (feed[k] ?? []).length > 0);
  const logSheet = (
    <div data-testid="mobile-log-sheet" className="flex flex-col gap-3">
      <WorkloadAftermath />
      {feedKeys
        .filter((k) => k === targetKey || (feed[k] ?? []).length > 0)
        .map((k) => {
          const owner = boss ? executive : characterOf(config.stakeholders.find((x) => x.id === k)?.characterId ?? '');
          const entries = feed[k] ?? [];
          return (
            <section key={k} aria-label={`${labelOfKey(k)}のやり取り`} className="flex flex-col gap-2">
              <h3 className="text-xs font-black text-ink-muted">
                {labelOfKey(k)}
                {k === targetKey ? '（いま）' : ''}
              </h3>
              {k === targetKey && (
                <p className="jp-wrap rounded-xl rounded-tl-sm border-2 border-ink bg-board-bg px-3 py-2 text-sm font-bold leading-relaxed text-ink">
                  <GlossaryText text={quoteLine(meeting.statement)} />
                </p>
              )}
              {entries.map((e) => (
                <FeedBubble
                  key={e.id}
                  entry={e}
                  instant
                  pitch={isExecutive ? 0.8 : 1.1}
                  variant={variant}
                  speaker={owner}
                  fdeExpression={fdeExpr}
                  onTyped={() => undefined}
                />
              ))}
            </section>
          );
        })}
      {!hasAnyLog && <p className="text-xs font-bold text-ink-muted">まだやり取りはありません。</p>}
    </div>
  );

  const mobileSheets: MobileSheetSpec[] = [
    {
      id: 'board',
      label: 'ボード',
      icon: <span aria-hidden>🗂</span>,
      pulseKey: unlockedCount,
      pulseTone: 'yellow',
      content: (
        <EvidenceWhiteboard scenario={scenario} panelStates={nemawashi.panelStates} glowIds={glowIds} />
      ),
    },
    {
      id: 'agreement',
      label: '合意書',
      icon: <span aria-hidden>📜</span>,
      badge: nemawashi.agreements.length,
      pulseKey: nemawashi.agreements.length,
      pulseTone: 'mint',
      content: <AgreementSheet agreements={nemawashi.agreements} totalCount={agreementTotal} />,
    },
    {
      id: 'log',
      label: '会話ログ',
      icon: <span aria-hidden>💬</span>,
      content: logSheet,
    },
  ];

  const mobileMainEl = (
    <div
      ref={stageRef}
      aria-label="対話ステージ"
      className="h-full overflow-y-auto overscroll-contain scroll-smooth px-3 py-2"
    >
      {pickerOpen ? null : boss ? (
        <motion.div
          key={concernId}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: BOSS_SWITCH_S, ease: 'easeOut' }}
        >
          {mobileDialoguePane}
        </motion.div>
      ) : (
        mobileDialoguePane
      )}
    </div>
  );

  const mobileBottomEl = <div className="flex flex-col gap-1.5 pt-1.5">{mobileTray}</div>;

  const mobileHeaderEl = boss ? (
    <header
      data-testid="mobile-boss-header"
      className="flex flex-col gap-1.5 border-b-2 border-ink bg-board-surface px-2 py-1.5"
    >
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-[11px] font-black text-ink">
            <span>🏛️ 決裁承認メーター</span>
            <span>{approval}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-board-subtle">
            <motion.div
              className="h-full bg-sticky-yellow"
              initial={false}
              animate={{ width: `${approval}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            />
          </div>
        </div>
        <motion.button
          type="button"
          data-tutorial="boss-finish"
          disabled={busy || Boolean(nemawashi.pendingRiskRecheckId)}
          onClick={handleFinish}
          title={allResolved ? undefined : '未回答の懸念が残っています'}
          className={`btn-pop inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-black text-ink disabled:opacity-50 ${
            allResolved ? '!border-[3px] bg-sticky-yellow' : 'bg-board-surface'
          }`}
        >
          <Gavel className="h-4 w-4" aria-hidden /> 最終決裁
        </motion.button>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {config.executiveQuestions.map((q, i) => {
          const r = results.find((x) => x.questionId === q.id);
          const chosen = concernId === q.id;
          const pending = nemawashi.pendingRiskRecheckId === q.id;
          const settled = Boolean(r) && !pending;
          const isNext = !chosen && nextTabKey === q.id;
          const mark = pending
            ? '⚠️'
            : r?.riskRecheck
              ? RISK_MARK[r.riskRecheck.outcome]
              : r
                ? GRADE_MARK[r.grade]
                : nemawashi.softenedIds.includes(q.id)
                  ? '◐'
                  : '◯';
          return (
            <span
              key={q.id}
              aria-current={chosen ? 'step' : undefined}
              title={`${THEME_LABEL[q.theme]}の懸念${isNext ? '（次）' : ''}`}
              className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg border-2 px-2 text-xs font-black ${
                chosen
                  ? 'border-ink bg-sticky-yellow text-ink'
                  : isNext
                    ? 'border-ink bg-sticky-sky text-ink'
                    : settled
                      ? 'border-ink/40 bg-board-subtle text-ink-muted'
                      : 'border-ink/30 bg-board-surface text-ink-muted'
              }`}
            >
              Q{i + 1} {THEME_SHORT[q.theme]} {mark}
            </span>
          );
        })}
        <span className="inline-flex items-center gap-1" aria-label="待機中の味方">
          {config.stakeholders.map((s) => {
            const ally = getMeetingStance(nemawashi, s.id) === 'ally';
            return (
              <span
                key={s.id}
                title={`${s.departmentLabel}（${ally ? '味方：助け舟あり' : '助け舟なし'}）`}
                className={`rounded-full border px-1.5 py-0.5 text-[11px] font-black ${
                  ally ? 'border-ink bg-sticky-mint/70 text-ink' : 'border-ink/30 bg-board-subtle text-ink-muted'
                }`}
              >
                {ally ? '🤝' : '・'}
                {s.departmentLabel.slice(0, 2)}
              </span>
            );
          })}
        </span>
        {tensionOn && <TensionDots spent={tensionSpent} limit={TENSION_LIMIT} closed={topicClosed} />}
      </div>
    </header>
  ) : (
    <header
      data-testid="mobile-allies-header"
      className="flex items-start gap-2 border-b-2 border-ink bg-board-surface px-2 py-1.5"
    >
      <div
        aria-label="会議メンバー"
        className="mobile-hand-strip min-w-0 flex-1 items-center gap-1.5 py-0.5"
      >
        {config.stakeholders.map((s) => {
          const ch = characterOf(s.characterId);
          if (!ch) return null;
          const badge = stanceBadgeOf(nemawashi, s.id);
          const on = activeId === s.id;
          const endorseIds = s.approaches
            .map((a) => a.endorsement?.id)
            .filter((x): x is string => Boolean(x))
            .join(' ');
          const icon = badge.label.split(' ')[0];
          return (
            <button
              key={s.id}
              type="button"
              data-endorse-src={endorseIds || undefined}
              disabled={pickerOpen}
              onClick={() => selectTarget(s.id)}
              aria-pressed={on}
              title={`${ch.name}（${badge.label}）`}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border-2 px-2 text-xs font-black text-ink ${
                on
                  ? 'border-accent-primary bg-sticky-sky/25 ring-2 ring-accent-primary/30 shadow-pop-sm'
                  : 'border-ink bg-board-bg'
              }`}
            >
              <span aria-hidden className="text-base leading-none">{icon}</span>
              <span className="flex flex-col items-start leading-tight">
                <span className="whitespace-nowrap">{ch.name}</span>
                <span className="whitespace-nowrap text-[10px] font-bold text-ink-muted">{s.departmentLabel}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <motion.button
          type="button"
          data-tutorial="nemawashi-to-boss"
          disabled={busy || pickerOpen}
          onClick={handleProceed}
          className={`btn-pop inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 text-xs font-black text-ink disabled:opacity-50 ${
            allTalked ? '!border-[3px] bg-sticky-yellow' : 'bg-board-surface'
          }`}
        >
          🏛️ 決裁へ
        </motion.button>
        {tensionOn && <TensionDots spent={tensionSpent} limit={TENSION_LIMIT} closed={topicClosed} />}
      </div>
    </header>
  );

  const stepCutOverlay = (
    <AnimatePresence>
      {stepCut && (
        <motion.div
          key={stepCut.id}
          // カットイン中はチュートリアルのコーチを一時停止する（自動で次の話題へ進むとき、吹き出しが帯に重ならない）
          data-tutorial-pause
          className="fixed inset-0 z-[55] flex items-center justify-center bg-board-bg/80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            aria-hidden
            className="absolute -inset-x-8 h-[230px] sm:h-[190px] -skew-y-2 bg-sticky-sky border-y-4 border-ink shadow-pop-lg"
            initial={{ scaleX: 0, originX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
          <motion.div
            initial={{ x: '60vw', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.08 }}
            className="relative flex flex-col items-center gap-2 px-4 text-center sm:flex-row sm:gap-5 sm:px-6 sm:text-left"
          >
            {stepCut.character && (
              <CharacterAvatar
                character={stepCut.character}
                expression="neutral"
                size="lg"
                className="!w-20 !h-20 sm:!w-28 sm:!h-28 !rounded-[24px] !border-4 !border-white"
              />
            )}
            <div className="min-w-0">
              <div className="text-sm font-black tracking-[0.4em] text-ink">{stepCut.eyebrow}</div>
              <div className="text-3xl sm:text-5xl font-black text-ink drop-shadow-[3px_3px_0_theme(colors.board.surface)]">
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
      {cutin && (() => {
        const isPositiveCutin =
          cutin.kind === 'assist' ||
          cutin.kind === 'ally' ||
          cutin.kind === 'breakthrough' ||
          cutin.kind === 'exec_pass' ||
          cutin.kind === 'exec_partial';
        return (
          <motion.div
            key={cutin.id}
            onClick={() => {
              sfx.playClick();
              dismissCutin();
            }}
            className="fixed inset-0 z-50 cursor-pointer flex items-center justify-center bg-ink/15 backdrop-blur-[1px] px-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
          >
            <motion.div
              initial={{
                scale: 0.86,
                y: -18,
                x: isPositiveCutin ? -40 : 40,
                opacity: 0,
              }}
              animate={{ scale: 1, y: 0, x: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: -12, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className={`relative max-w-[640px] w-full rounded-2xl border-4 border-ink shadow-pop-lg px-4 py-3 sm:px-5 sm:py-3.5 flex items-center gap-3 sm:gap-4 ${CUTIN_STYLE[cutin.kind].band}`}
            >
              {isPositiveCutin &&
                SPARKS.map((sp, i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className={`pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-sm border border-ink ${sp.cls}`}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                    animate={{
                      x: Math.cos(sp.angle) * (sp.dist + 50),
                      y: Math.sin(sp.angle) * (sp.dist + 20),
                      scale: [0.6, 1.2, 0.2],
                      opacity: [1, 1, 0],
                      rotate: i % 2 === 0 ? 110 : -110,
                    }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                  />
                ))}
              {cutin.character && (
                <motion.div
                  initial={{ scale: 0.75, rotate: -6 }}
                  animate={{ scale: [0.75, 1.08, 1], rotate: 0 }}
                  transition={{ duration: 0.26 }}
                  className="shrink-0"
                >
                  <CharacterAvatar
                    character={cutin.character}
                    expression={CUTIN_STYLE[cutin.kind].face}
                    size="md"
                    speaking
                    className="!w-14 !h-14 sm:!w-16 sm:!h-16 !rounded-2xl !border-3 !border-white shadow-pop-sm"
                  />
                </motion.div>
              )}
              <div className="min-w-0 flex-1">
                <div
                  className={`text-lg sm:text-2xl font-black tracking-tight leading-tight ${CUTIN_STYLE[cutin.kind].title}`}
                >
                  {cutin.title}
                </div>
                <div
                  className={`jp-wrap mt-0.5 text-xs sm:text-sm font-extrabold leading-snug ${CUTIN_STYLE[cutin.kind].title}/90`}
                >
                  {cutin.kind === 'breakthrough' ||
                  cutin.kind === 'exec_pass' ||
                  cutin.kind === 'exec_partial'
                    ? cutin.text
                    : quoteLine(cutin.text)}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[10px] font-black text-ink/70">
                  {cutinQueue.length > 1 ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-ink/50 bg-board-surface/90 px-2 py-0.5 text-ink">
                      ▶ タップで次の演出へ（残り {cutinQueue.length - 1} 件）
                    </span>
                  ) : (
                    <span>タップでスキップ</span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
  );

  // ===== Phase 3: 決裁バトル（明るいテーマのまま、大立ち絵・金のアクセント・カットインで特別感を出す） =====
  if (boss) {
    const aura: BossAura = riskPending
      ? 'softened'
      : resolvedResult
        ? 'resolved'
        : softened
          ? 'softened'
          : 'threat';
    return (
      <BossRoom className="lg:h-full">
        <GameStageShell
        desktopLayout={
        <div className="relative mx-auto w-full max-w-[1680px] px-3 sm:px-4 py-1.5 flex flex-col gap-1.5 lg:h-full lg:overflow-y-auto">
          {/* ヘッダー: 懸念タブ・承認メーター・助っ人・合意書・最終決裁 */}
          <header data-tutorial="boss-header" className="shrink-0 card-pop-sm bg-board-surface px-3 py-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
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
                  const pending = nemawashi.pendingRiskRecheckId === q.id;
                  const settled = Boolean(r) && !pending;
                  const isNext = !chosen && nextTabKey === q.id;
                  const tag = chosen ? 'いま' : isNext ? '次' : settled ? '決着' : '';
                  return (
                    <span
                      key={q.id}
                      aria-current={chosen ? 'step' : undefined}
                      className={`text-xs font-black rounded-lg border-2 px-2 py-0.5 inline-flex items-center gap-1 ${
                        chosen
                          ? 'border-ink bg-sticky-yellow text-ink'
                          : isNext
                            ? 'border-ink bg-sticky-sky text-ink'
                            : settled
                              ? 'border-ink/40 bg-board-subtle text-ink-muted'
                              : 'border-ink/30 bg-board-surface text-ink-muted'
                      }`}
                      title={`${THEME_LABEL[q.theme]}の懸念${tag ? `（${tag}）` : ''}`}
                    >
                      {tag && (
                        <span className="rounded border border-ink bg-white px-1 text-[10px] leading-4 text-ink">
                          {tag}
                        </span>
                      )}
                      {THEME_LABEL[q.theme]}{' '}
                      {pending
                        ? '⚠️'
                        : r?.riskRecheck
                          ? RISK_MARK[r.riskRecheck.outcome]
                          : r
                            ? GRADE_MARK[r.grade]
                            : open
                              ? '◐'
                              : '◯'}
                    </span>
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
                    className="h-full bg-sticky-yellow"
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
                data-tutorial="boss-finish"
                disabled={busy || Boolean(nemawashi.pendingRiskRecheckId)}
                onClick={handleFinish}
                title={allResolved ? undefined : '未回答の懸念が残っています'}
                className={`btn-pop px-3.5 py-1 rounded-lg font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1 disabled:opacity-50 ${
                  allResolved ? '!border-[3px] bg-sticky-yellow' : 'bg-board-surface'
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
                {question && (
                  <span className="shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full border border-ink bg-sticky-yellow">
                    {THEME_LABEL[question.theme]}の懸念
                  </span>
                )}
              </div>
              <div
                ref={stageRef}
                aria-label="対話ステージ"
                className="flex-1 min-w-0 lg:min-h-0 lg:overflow-y-auto pr-1 pb-1 pt-1 pl-4 scroll-smooth"
              >
                {/* 懸念の切り替えは全面カットインを挟まず、対話欄だけ短くフェードさせる */}
                <motion.div
                  key={concernId}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: BOSS_SWITCH_S, ease: 'easeOut' }}
                >
                  {dialoguePane}
                </motion.div>
              </div>
            </section>
          </div>

          {trayArea}
        </div>
        }
        mobileHeader={mobileHeaderEl}
        mobileMain={mobileMainEl}
        mobileBottom={mobileBottomEl}
        sheets={mobileSheets}
      />

        {/* オープニング（明るい紙面のまま、金の帯で「最後の関門」を告げる） */}
        <AnimatePresence>
          {intro && (
            <motion.div
              key="boss-intro"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-board-bg/90"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIntro(false)}
            >
              <motion.div
                aria-hidden
                className="absolute inset-x-0 h-[230px] -skew-y-3 bg-sticky-coral border-y-4 border-ink shadow-pop-lg"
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
                <div className="mt-2 text-4xl sm:text-7xl font-black text-ink drop-shadow-[4px_4px_0_theme(colors.board.surface)]">
                  🏛️ 決裁バトル
                </div>
                <div className="mt-3 text-base font-black text-ink">
                  {activeCharacter.name}が、最後の関門として立ちはだかる…！
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        <DealTrigger dealKey={dealKey} onDeal={runDeal} />
        {stepCutOverlay}
        {cutinOverlay}
        {nextPromptOverlay}
        {confirmOverlay}
        <AnimatePresence>
          {gavelStriking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center bg-ink/35 backdrop-blur-[1px]"
            >
              <motion.div
                initial={{ scale: 0.7, rotate: -38, y: -30 }}
                animate={{ scale: [0.7, 1.15, 1], rotate: [-38, 12, 0], y: [-30, 8, 0] }}
                transition={{ duration: 0.34, ease: 'easeOut' }}
                className="rounded-3xl border-4 border-ink bg-sticky-yellow px-7 py-4 shadow-pop-lg flex items-center gap-3 text-ink"
              >
                <Gavel className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" strokeWidth={2.6} />
                <div>
                  <div className="text-xl sm:text-3xl font-black leading-none">最終決裁！</div>
                  <div className="text-xs sm:text-sm font-extrabold text-ink/80 mt-1">
                    役員会の判断が下る…
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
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
    setArmedKey(null);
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
    <div className="relative mx-auto w-full max-w-[1680px] lg:h-full">
      <GameStageShell
        desktopLayout={
    <div className="px-3 sm:px-4 py-1.5 flex flex-col gap-1.5 lg:h-full lg:overflow-y-auto">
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
            data-tutorial="nemawashi-to-boss"
            disabled={busy || pickerOpen}
            onClick={handleProceed}
            className={`btn-pop px-3.5 py-1 rounded-lg font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1 disabled:opacity-50 ${
              allTalked ? '!border-[3px] bg-sticky-yellow' : 'bg-board-surface'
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
              const badge = stanceBadgeOf(nemawashi, s.id);
              const on = activeId === s.id;
              const expression = exprOverride[s.id] ?? stakeholderExpressionOf(nemawashi, s.id);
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
                      {/* 1280px 幅でも名前・役職を切らない（バッジは収まらなければ次の行へ） */}
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
                        <span className="text-sm font-black whitespace-nowrap">{ch.name}</span>
                        <StatusBadge tone={badge.tone} size="xs" className="shrink-0">
                          {badge.label}
                        </StatusBadge>
                      </div>
                      <div className="jp-wrap text-[11px] font-bold text-ink-muted leading-snug">{ch.title}</div>
                      {/* 4人案件は一覧を詰めて、スクロールなしで全員が見えるようにする（全文は title） */}
                      <div
                        className={`jp-wrap text-[11px] font-bold text-ink leading-snug ${
                          stakeholderCount >= 4 ? 'line-clamp-1' : 'line-clamp-2'
                        }`}
                        title={stance !== 'ally' ? `味方にすると：${s.meeting.allyBenefit}` : undefined}
                      >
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
              <StatusBadge tone={stanceBadgeOf(nemawashi, activeId).tone} size="sm" className="shrink-0">
                {stanceBadgeOf(nemawashi, activeId).label}
              </StatusBadge>
            )}
          </div>
          <div
            ref={stageRef}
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
    </div>
        }
        mobileHeader={mobileHeaderEl}
        mobileMain={mobileMainEl}
        mobileBottom={mobileBottomEl}
        sheets={mobileSheets}
      />

      {/* ===== 冒頭: 「どちらに先に相談しますか？」 ===== */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            key="picker-backdrop"
            aria-hidden
            className="absolute inset-0 z-40 bg-board-bg/90"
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
              return (
                <StakeholderPickCard
                  key={s.id}
                  layoutId={`member-${s.id}`}
                  stakeholder={s}
                  statement={getActiveStakeholderMeeting(s, nemawashi).statement}
                  character={ch}
                  expression={stakeholderExpressionOf(nemawashi, s.id)}
                  badge={stanceBadgeOf(nemawashi, s.id)}
                  opposeReason={
                    getStakeholderEntry(nemawashi, s.id)?.initialAttitude === 'oppose'
                      ? getStakeholderEntry(nemawashi, s.id)?.opposeReason
                      : undefined
                  }
                  index={i}
                  wide={stakeholderCount < 4}
                  onPick={() => pickStakeholder(s.id)}
                />
              );
            })}
          </div>
        </div>
      )}

      <DealTrigger dealKey={dealKey} onDeal={runDeal} />
      <CardFlightOverlay flights={flights} />
      {stepCutOverlay}
      {cutinOverlay}
      {nextPromptOverlay}
      {confirmOverlay}
    </div>
  );
}

export default NemawashiScreen;
