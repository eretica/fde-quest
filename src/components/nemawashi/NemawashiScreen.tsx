import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gavel, Lock, Search, Sparkles } from 'lucide-react';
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
import { CharacterAvatar } from '@/components/common';
import { useTypewriter } from '@/hooks/useTypewriter';
import { AgreementSheet } from './AgreementSheet';
import type {
  CharacterProfile,
  ExecutiveGrade,
  ExecutiveTheme,
  Expression,
  MeetingCandidateCard,
  MeetingHook,
  MeetingStance,
  PanelCategory,
  StakeholderStatus,
} from '@/types';

// ===== 表示定義 =====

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
  ally: { label: '🤝 味方（助け舟待機中）', cls: 'bg-emerald-200 text-emerald-900 border-emerald-600' },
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

const ROLE_BADGE: Record<PanelCategory, { label: string; cls: string }> = {
  root_cause: { label: '🔎 現場の真因', cls: 'bg-sky-100 border-sky-500 text-sky-900' },
  metric: { label: '📊 数値・KPI', cls: 'bg-emerald-100 border-emerald-500 text-emerald-900' },
  landmine: { label: '💣 発覚した地雷', cls: 'bg-rose-100 border-rose-500 text-rose-900' },
  constraint: { label: '⏱️ 期限・予算', cls: 'bg-amber-100 border-amber-500 text-amber-900' },
  stakeholder: { label: '👥 関係者の事情', cls: 'bg-violet-100 border-violet-500 text-violet-900' },
  past_failure: { label: '📉 過去の失敗', cls: 'bg-slate-100 border-slate-500 text-slate-900' },
  breakthrough: { label: '💡 突破口', cls: 'bg-lime-100 border-lime-500 text-lime-900' },
};

const EXECUTIVE_KEY = 'president';

type Tone = 'player' | 'target' | 'strike' | 'assist' | 'coach';

interface Exchange {
  id: number;
  tone: Tone;
  text: string;
}

interface Cutin {
  id: number;
  kind: 'ally' | 'assist' | 'interject';
  character: CharacterProfile;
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
          className={`mx-0.5 px-1.5 py-0.5 rounded-md border-b-4 font-black ${
            seal
              ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
              : on
                ? 'bg-amber-300 border-rose-500 ring-2 ring-ink'
                : 'bg-yellow-200 border-amber-500 hover:bg-amber-200'
          } disabled:cursor-default`}
        >
          {hook.text}
          {seal && (
            <span className="ml-1 align-middle text-[10px] font-black rounded-full bg-white border border-emerald-600 px-1.5 py-0.5">
              {seal === 'full' ? '✅ 合意済み' : '△ 条件付き合意'}
            </span>
          )}
        </motion.button>
      );
      cursor = start + hook.text.length;
    }
    if (cursor < text.length) nodes.push(text.slice(cursor));
  }
  return (
    <div
      onClick={() => {
        if (!done) skip();
      }}
      className={`relative rounded-2xl border-[3px] border-ink bg-sticky-yellow/40 px-3.5 py-2.5 text-base sm:text-lg font-bold leading-[1.9] shadow-[3px_3px_0_#1F2430] ${
        done ? '' : 'cursor-pointer'
      }`}
      title={done ? undefined : 'クリックで全文を表示'}
    >
      「{nodes}」
      {!done && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            skip();
          }}
          className="absolute right-2 bottom-1.5 text-[11px] font-black rounded-full border-2 border-ink bg-white px-2 py-0.5"
        >
          ⏭ 全文表示
        </button>
      )}
    </div>
  );
}

const FEED_CLASS: Record<Tone, string> = {
  player:
    'self-end max-w-[88%] rounded-2xl border-2 border-sky-500 bg-sky-50 px-3.5 py-2 text-sm sm:text-base font-bold whitespace-pre-line',
  target:
    'self-start max-w-[88%] rounded-2xl border-2 border-ink bg-white px-3.5 py-2 text-sm sm:text-base font-bold whitespace-pre-line',
  strike:
    'self-start max-w-[88%] rounded-2xl border-[3px] border-rose-500 bg-rose-50 px-3.5 py-2 text-sm sm:text-base font-black whitespace-pre-line',
  assist:
    'self-end max-w-[88%] rounded-2xl border-[3px] border-emerald-600 bg-emerald-50 px-3.5 py-2 text-sm sm:text-base font-black whitespace-pre-line',
  coach:
    'text-xs sm:text-sm font-bold text-ink/80 bg-board-subtle rounded-lg px-2.5 py-1.5 whitespace-pre-line',
};

/** 会話ログの1吹き出し。相手の発言（target / strike / assist）はタイプライターで送る */
function FeedBubble({
  entry,
  instant,
  pitch,
  onTyped,
}: {
  entry: Exchange;
  instant: boolean;
  pitch: number;
  onTyped: () => void;
}) {
  const typed = entry.tone === 'target' || entry.tone === 'strike' || entry.tone === 'assist';
  const { shown, skip, done } = useTypewriter(entry.text, {
    instant: instant || !typed,
    pitch,
    onDone: onTyped,
  });
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={() => {
        if (!done) skip();
      }}
      className={`${FEED_CLASS[entry.tone]} ${done ? '' : 'cursor-pointer'}`}
    >
      {shown}
    </motion.div>
  );
}

/** タイプライターの所要時間の目安（シーケンスの待ち合わせ用。長文でも上限を設ける） */
function typeMs(text: string, cap = 1600): number {
  return Math.min(Array.from(text).length * 20, cap);
}

export function NemawashiScreen() {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const nemawashi = useGameStore((s) => s.nemawashi);
  const playMeetingCard = useGameStore((s) => s.playMeetingCard);
  const chooseStakeholderPolicy = useGameStore((s) => s.chooseStakeholderPolicy);
  const chooseExecutivePolicy = useGameStore((s) => s.chooseExecutivePolicy);
  const openExecutiveFloor = useGameStore((s) => s.openExecutiveFloor);
  const recover = useGameStore((s) => s.recoverNemawashiPanel);
  const finishMeeting = useGameStore((s) => s.finishMeeting);

  const scenario = selectedScenarioId ? SCENARIOS_BY_ID[selectedScenarioId] : undefined;
  const config = scenario?.nemawashi;

  const [activeId, setActiveId] = useState<string>(
    config?.stakeholders[0]?.id ?? EXECUTIVE_KEY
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

  const seq = useRef(0);
  const timers = useRef<number[]>([]);
  /** 一度送り終えたセリフ／吹き出し（再表示時はタイプライターを省略する） */
  const seen = useRef<Set<string>>(new Set());
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    []
  );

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

  if (!scenario || !config || !nemawashi) return null;

  const isExecutive = activeId === EXECUTIVE_KEY;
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
      : 'neutral'
    : STATUS_EXPRESSION[stakeholderStatus];
  const activeExpression = exprOverride[targetKey] ?? baseExpression;

  const push = (key: string, tone: Tone, text: string) => {
    seq.current += 1;
    const entry: Exchange = { id: seq.current, tone, text };
    setFeed((prev) => ({ ...prev, [key]: [...(prev[key] ?? []), entry].slice(-8) }));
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
      later(() => push(key, 'coach', `🧭 ${play.rejectedReason ?? ''}`), 250);
      return;
    }

    setBusy(true);
    later(() => {
      if (play.outcome === 'miss') {
        sfx.playBadHit();
        react(key, 'guarded');
        push(key, 'target', quoteLine(play.reaction));
        push(key, 'coach', `🧭 ${play.coaching}`);
        setBusy(false);
        return;
      }
      sfx.playCardImpact();
      react(key, 'impressed');
      push(key, 'target', quoteLine(play.reaction));
      if (!isExecutive || !play.secondStrike || !question) {
        setBusy(false);
        return;
      }
      if (softened) {
        // 二の矢のあとに根拠を重ねた2枚目。二の矢と助け舟は繰り返さず、決め手の選択へ戻す
        push(key, 'coach', '🧭 根拠を1枚追加した。これで決め手を選ぼう。');
        setBusy(false);
        return;
      }

      // 事実カードが刺さっても決裁者はすぐ折れない: 二の矢 → 味方の助け舟 or 横槍 → 自力で決め手を選ぶ
      const strikeAt = typeMs(play.reaction) + 450;
      later(() => {
        sfx.playNewStatement();
        react(key, 'sweating', false);
        push(key, 'strike', `⚡ 二の矢！ ${quoteLine(play.secondStrike ?? '')}`);
      }, strikeAt);
      const followAt = strikeAt + typeMs(play.secondStrike) + 600;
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
            title: '🤝 助け舟アシスト！',
            text: play.assist.line,
          });
          push(key, 'assist', `🤝 助け舟アシスト！ ${quoteLine(play.assist.line)}`);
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
    const key = isExecutive ? concernId : activeId;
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
  const stepNow: 1 | 2 | 3 = softened ? 3 : hookId ? 2 : 1;
  const agreementOfTarget = nemawashi.agreements.find((a) => a.sourceId === targetKey);
  const sealByHookId: Record<string, HookSeal> = {};
  if (agreementOfTarget) {
    for (const id of nemawashi.hitHookIds[targetKey] ?? []) sealByHookId[id] = agreementOfTarget.seal;
  }
  const agreementTotal = config.stakeholders.length + config.executiveQuestions.length;

  const renderCandidate = (cand: MeetingCandidateCard) => {
    const id = cand.cardId;
    if (cand.locked) {
      const recoverer = cand.recoveryStakeholderId
        ? config.stakeholders.find((s) => s.id === cand.recoveryStakeholderId)
        : undefined;
      return (
        <motion.div
          key={id}
          layout
          className="relative rounded-2xl border-[3px] border-dashed border-slate-400 bg-slate-100 p-2.5 flex flex-col gap-1.5 text-slate-600 min-h-[132px] w-full h-full"
          aria-label="未獲得カード"
        >
          <div className="inline-flex items-center gap-1 self-start text-[11px] font-black px-2 py-0.5 rounded-full bg-slate-300 text-slate-800">
            <Lock className="w-3 h-3" aria-hidden /> 🔒 未獲得
          </div>
          <div className="text-sm font-black leading-snug text-slate-700 blur-[0.4px]">
            {cand.fogTitle ?? '前半で確認できなかった事実'}に関する裏付け
          </div>
          <div className="text-[11px] font-bold leading-snug">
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
        </motion.div>
      );
    }
    const face = faceOf(id);
    if (!face) return null;
    const panel = scenario.panels.find((p) => p.id === id);
    const info = panel ? null : endorsementInfo(id);
    const on = cardId === id;
    const used = playedIds.includes(id);
    const fresh = freshCardIds.includes(id);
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
        layout
        initial={fresh ? { y: -120, scale: 1.4, opacity: 0 } : false}
        animate={{ y: on ? -8 : 0, scale: on ? 1.03 : 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        disabled={used || busy || cardsLocked}
        aria-pressed={on}
        onClick={() => {
          sfx.playClick();
          setCardId((cur) => (cur === id ? null : id));
        }}
        className={`relative text-left rounded-2xl border-[3px] p-2.5 min-h-[132px] w-full h-full flex flex-col gap-1.5 ${base} ${
          on
            ? 'ring-4 ring-ink shadow-[6px_8px_0_#1F2430]'
            : 'shadow-[4px_4px_0_#1F2430] hover:-translate-y-1 hover:shadow-[5px_6px_0_#1F2430]'
        } ${used ? 'opacity-50' : ''} ${fresh ? 'ring-4 ring-amber-400' : ''} disabled:cursor-not-allowed`}
      >
        {!panel && <Sparkles className="absolute top-2 right-2 w-5 h-5 text-amber-600" aria-hidden />}
        <div className="shrink-0 text-[11px] font-black leading-tight pr-6 min-h-[1.4em]">{roleLabel}</div>
        <div className="text-base font-black leading-snug break-words min-h-[2.6em]">{face.headline}</div>
        <div className="mt-auto text-[11px] font-bold leading-snug opacity-80 line-clamp-2">
          {panel?.summary ?? `${info?.owner.meeting.allyBenefit ?? ''}と言ってくれたお墨付き`}
        </div>
        <div className="shrink-0 min-h-[1.25rem] text-xs font-black">
          {used ? '✔ ぶつけ済み' : on ? '✔ このカードで切り返す' : ''}
        </div>
      </motion.button>
    );
  };

  const STEPS: Array<{ n: 1 | 2 | 3; title: string; body: string }> = [
    { n: 1, title: 'STEP 1', body: '相手の言葉の光るワードをクリック' },
    { n: 2, title: 'STEP 2', body: '開いた証拠カードをぶつける' },
    { n: 3, title: 'STEP 3', body: '二の矢には自力で決め手を選ぶ' },
  ];

  return (
    <div className="relative mx-auto w-full max-w-[1400px] p-2 sm:p-3 flex flex-col gap-2 lg:h-full lg:overflow-y-auto">
      {/* ===== 会議メンバーバー ===== */}
      <section
        aria-label="会議テーブル"
        className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.35fr] shrink-0"
      >
        {config.stakeholders.map((s) => {
          const ch = characterOf(s.characterId);
          if (!ch) return null;
          const stance = getMeetingStance(nemawashi, s.id);
          const badge = STANCE_BADGE[stance];
          const on = !isExecutive && activeId === s.id;
          const theme = benefitFor(s.id);
          const expression =
            exprOverride[s.id] ?? STATUS_EXPRESSION[nemawashi.stakeholderStates[s.id] ?? 'unvisited'];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => selectTarget(s.id)}
              className={`text-left rounded-2xl border-[3px] border-ink px-3 py-2 flex flex-col gap-1.5 transition-all ${
                on
                  ? 'bg-sticky-yellow ring-4 ring-ink/80 -translate-y-0.5 shadow-[4px_4px_0_#1F2430]'
                  : 'bg-white hover:bg-board-subtle shadow-[3px_3px_0_#1F2430]'
              }`}
            >
              <div className="flex items-center gap-3">
                <CharacterAvatar character={ch} expression={expression} size="sm" speaking={on} />
                <div className="min-w-0">
                  <div className="text-base font-black truncate">{ch.name}</div>
                  <div className="text-xs font-bold text-ink/70 truncate">{ch.title}</div>
                </div>
              </div>
              <span className={`self-start text-xs font-black px-2 py-0.5 rounded-full border-2 ${badge.cls}`}>
                {badge.label}
              </span>
              {stance !== 'ally' ? (
                <span className="text-[11px] font-bold leading-snug rounded-lg bg-amber-50 border border-amber-400 px-2 py-1">
                  味方にすると：🤝 お墨付き獲得（{s.meeting.allyBenefit}）＆『{theme}』の二の矢で助け舟アシスト！
                </span>
              ) : (
                <span className="text-[11px] font-bold leading-snug rounded-lg bg-emerald-50 border border-emerald-500 px-2 py-1">
                  『{theme}』の二の矢で助け舟を出してくれる
                </span>
              )}
            </button>
          );
        })}

        {executive && (
          <div
            className={`rounded-2xl border-[3px] border-ink px-3 py-2 flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1 ${
              isExecutive
                ? 'bg-sticky-yellow ring-4 ring-ink/80 -translate-y-0.5 shadow-[4px_4px_0_#1F2430]'
                : 'bg-white shadow-[3px_3px_0_#1F2430]'
            }`}
          >
            <button
              type="button"
              onClick={() => selectTarget(EXECUTIVE_KEY)}
              className="flex items-center gap-3 text-left"
            >
              <CharacterAvatar
                character={executive}
                expression={exprOverride[concernId] ?? 'neutral'}
                size="sm"
                speaking={isExecutive}
              />
              <div className="min-w-0">
                <div className="text-base font-black truncate">{executive.name}</div>
                <div className="text-xs font-bold text-ink/70 truncate">{executive.title}（決裁者）</div>
              </div>
            </button>
            <div>
              <div className="flex justify-between text-xs font-black">
                <span>🏛️ 決裁承認メーター</span>
                <span>{approval}%</span>
              </div>
              <div className="h-3.5 rounded-full border-2 border-ink bg-white overflow-hidden">
                <motion.div
                  className="h-full bg-accent-success"
                  initial={false}
                  animate={{ width: `${approval}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
              </div>
            </div>
            <div className="flex gap-1.5">
              {config.executiveQuestions.map((q) => {
                const r = results.find((x) => x.questionId === q.id);
                const open = nemawashi.softenedIds.includes(q.id);
                const chosen = isExecutive && concernId === q.id;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      if (busy) return;
                      sfx.playClick();
                      setActiveId(EXECUTIVE_KEY);
                      setConcernId(q.id);
                      setHookId(null);
                      setCardId(null);
                    }}
                    className={`flex-1 text-xs font-black rounded-lg border-2 px-1.5 py-1 ${
                      chosen ? 'border-ink bg-white' : 'border-ink/40 bg-board-subtle'
                    }`}
                    title={`${THEME_LABEL[q.theme]}の懸念`}
                  >
                    {THEME_LABEL[q.theme]} {r ? GRADE_MARK[r.grade] : open ? '✨' : '◯'}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ===== STEPガイド ===== */}
      <section
        aria-label="遊び方ガイド"
        className="shrink-0 rounded-2xl border-[3px] border-ink bg-ink text-white px-2.5 py-1.5 grid gap-2 sm:grid-cols-3"
      >
        {STEPS.map((st) => {
          const now = !stageClosed && stepNow === st.n;
          return (
            <div
              key={st.n}
              className={`flex items-center gap-2.5 rounded-xl px-2.5 py-1 border-2 ${
                now
                  ? 'bg-sticky-yellow text-ink border-amber-400 shadow-[0_0_0_3px_rgba(251,191,36,0.5)]'
                  : 'bg-white/10 border-white/20 text-white/80'
              }`}
            >
              <span className={`text-xs font-black px-2 py-0.5 rounded-full ${now ? 'bg-ink text-white' : 'bg-white/20'}`}>
                {st.title}
              </span>
              <span className="text-xs sm:text-sm font-black leading-snug">{st.body}</span>
            </div>
          );
        })}
      </section>

      <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="flex flex-col gap-2 min-w-0">
          {/* ===== 対話ステージ ===== */}
          <section
            aria-label="対話ステージ"
            className="rounded-3xl border-[3px] border-ink bg-white p-3 grid gap-3 lg:grid-cols-[180px_1fr] lg:flex-1 lg:min-h-[220px] lg:overflow-y-auto shadow-[4px_4px_0_#1F2430]"
          >
            <div className="flex lg:flex-col items-center gap-3 lg:justify-start">
              <motion.div
                key={shakeKey}
                animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -3, 0] } : { x: 0 }}
                transition={{ duration: 0.45 }}
                className="shrink-0 scale-100 lg:scale-110 lg:my-3"
              >
                <CharacterAvatar
                  character={activeCharacter}
                  expression={activeExpression}
                  size="lg"
                  speaking
                />
              </motion.div>
              <div className="lg:text-center">
                <div className="text-lg font-black">{activeCharacter.name}</div>
                <div className="text-xs font-bold text-ink/70">
                  {isExecutive && question
                    ? `${activeCharacter.title}（${THEME_LABEL[question.theme]}の懸念）`
                    : activeCharacter.title}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 min-w-0">
              <Statement
                key={`${targetKey}:${meeting.statement}`}
                text={meeting.statement}
                hooks={meeting.hooks}
                selectedHookId={hookId}
                sealByHookId={sealByHookId}
                disabled={cardsLocked || busy}
                instant={seen.current.has(`s:${targetKey}`)}
                pitch={isExecutive ? 0.8 : 1.1}
                onTyped={() => seen.current.add(`s:${targetKey}`)}
                onPick={(id) => {
                  sfx.playClick();
                  setCardId(null);
                  setHookId((cur) => (cur === id ? null : id));
                }}
              />

              {log.length > 0 && (
                <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1" aria-live="polite">
                  {log.map((e) => (
                    <FeedBubble
                      key={e.id}
                      entry={e}
                      instant={seen.current.has(`e:${e.id}`)}
                      pitch={isExecutive ? 0.8 : 1.1}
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
                  className="rounded-2xl border-[3px] border-rose-500 bg-rose-50 p-3"
                >
                  <div className="text-base font-black mb-2">
                    {isExecutive
                      ? '⚔️ 二の矢への決め手！最後は自分で選ぶ'
                      : '⚔️ 勝負どころ！どう進める？'}
                  </div>
                  {canAddEvidence && (
                    <div className="mb-2 text-xs font-bold leading-snug text-rose-700">
                      💡 まだ別の光るワードにも事実カードを重ねられます（{playedIds.length}/
                      {MAX_EXECUTIVE_EVIDENCE}）。裏付けが足りないと感じたら、決め手を選ぶ前にもう1枚ぶつけよう。
                    </div>
                  )}
                  <div className="grid gap-2.5 md:grid-cols-3">
                    {choiceList.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          isExecutive ? handleExecutiveChoice(c.id) : handleStakeholderChoice(c.id)
                        }
                        className="sticky-note text-left p-3 bg-white hover:bg-sticky-yellow disabled:opacity-60"
                      >
                        <div className="font-black text-sm sm:text-base">{c.label}</div>
                        {c.summary && <div className="text-xs mt-1">{c.summary}</div>}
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
                  className="self-start text-xs font-black underline underline-offset-4 text-ink/70 hover:text-ink"
                >
                  🙇 刺さるカードがない…未確認を明示して答える
                </button>
              )}

              {stageClosed && !isExecutive && stakeholderAllied && (
                <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-sm font-black">
                  🤝 {activeCharacter.name}は味方になりました。『{benefitFor(activeId)}』の二の矢で助け舟アシストが入ります。
                </div>
              )}
              {stageClosed && !isExecutive && !stakeholderAllied && (
                <div className="rounded-xl border-2 border-ink bg-board-subtle px-3 py-2 text-sm font-bold">
                  予備の1手を使い切っているため、{activeCharacter.name}への再挑戦はできません。
                </div>
              )}
              {stageClosed && isExecutive && resolvedResult && (
                <div className="rounded-xl border-2 border-ink bg-board-subtle px-3 py-2 text-sm font-black">
                  {GRADE_MARK[resolvedResult.grade]} この懸念は決着しました。
                </div>
              )}
            </div>
          </section>

          {/* ===== 証拠カード（光るワードをクリックすると展開） ===== */}
          <section aria-label="証拠カード" className="shrink-0">
            <AnimatePresence mode="wait" initial={false}>
              {!hookId || !selectedHook ? (
                <motion.div
                  key="waiting"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="rounded-2xl border-[3px] border-dashed border-ink/50 bg-white/70 px-4 py-5 text-center"
                >
                  <div className="text-base sm:text-lg font-black">
                    {cardsLocked
                      ? '🃏 証拠カードの出番は終わりました。決め手の選択に集中しよう。'
                      : '👆 相手の言葉の中で引っかかるワードをクリックすると、ぶつける証拠カードが開きます'}
                  </div>
                  <div className="mt-1 text-xs font-bold text-ink/60">
                    手札{cardIds.length}枚・予備の1手 残り{nemawashi.spareActionsLeft}回
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`cards:${hookId}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28 }}
                  className="overflow-hidden"
                >
                  <div className="flex flex-wrap items-end justify-between gap-2 mb-1">
                    <div>
                      <div className="text-base font-black">
                        🃏 『{selectedHook.text}』にぶつけられそうな証拠カード
                      </div>
                      <div className="text-xs font-bold text-ink/70">
                        {isExecutive ? `根拠は最大2枚（${playedIds.length}/2）。` : ''}
                        🔒 のカードは、前半で深掘りできなかった事実です。別のワードを押すとカードが切り替わります。
                      </div>
                    </div>
                    <div className="text-xs font-black rounded-full border-2 border-ink bg-white px-3 py-1">
                      予備の1手：残り{nemawashi.spareActionsLeft}回
                    </div>
                  </div>
                  <div className="grid items-stretch auto-rows-fr gap-2 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 p-1">
                    <AnimatePresence>{candidates.map((cand) => renderCandidate(cand))}</AnimatePresence>
                  </div>

                  {otherRecoverables.length > 0 && nemawashi.spareActionsLeft > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {otherRecoverables.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          disabled={busy}
                          onClick={() => handleRecover(s.id)}
                          className="btn-pop px-3 py-1.5 rounded-lg bg-white text-xs font-black inline-flex items-center gap-1.5"
                        >
                          <Search className="w-3.5 h-3.5" />
                          🔍 予備1手で追加確認（残り{nemawashi.spareActionsLeft}回）：{s.recovery.promptLabel}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* ===== 使用前プレビュー帯 ===== */}
          <section
            aria-label="使用前プレビュー"
            className="rounded-2xl border-[3px] border-ink bg-sky-50 px-3 py-1.5 flex flex-wrap items-center gap-3 shrink-0 shadow-[3px_3px_0_#1F2430]"
          >
            <div className="flex-1 min-w-[240px] text-sm font-bold leading-snug whitespace-normal break-words">
              {selectedHook && selectedFace ? (
                <>
                  <div className="text-xs font-black text-ink/70">狙う語句：{selectedHook.text}</div>
                  💬 このカードで切り返す：『{selectedFace.pitch}』
                </>
              ) : (
                <span className="text-ink/70">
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
              className="btn-pop px-5 py-2 rounded-xl bg-sticky-yellow font-black text-base disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              🗣️ ぶつける！
            </button>
          </section>

          {/* ===== 最終決裁 ===== */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 shrink-0">
            <div className="text-xs sm:text-sm font-bold">
              決裁者の懸念 {resolvedCount}/{config.executiveQuestions.length} 決着
              {!allResolved && '（未決着のまま仰ぐと不利になります）'}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleFinish}
              className={`btn-pop px-5 py-1.5 rounded-xl font-black text-sm inline-flex items-center gap-1.5 ${
                allResolved ? 'bg-accent-success text-white animate-pulse' : 'bg-white'
              }`}
            >
              <Gavel className="w-4 h-4" /> 🏛️ 最終決裁を仰ぐ
            </button>
          </div>
        </div>

        {/* ===== 📜 プロジェクト合意書（右ペイン） ===== */}
        <aside className="lg:sticky lg:top-0">
          <AgreementSheet agreements={nemawashi.agreements} totalCount={agreementTotal} />
        </aside>
      </div>

      {/* ===== カットイン ===== */}
      <AnimatePresence>
        {cutin && (
          <motion.div
            key={cutin.id}
            className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center ${
              cutin.kind === 'interject'
                ? 'bg-rose-400/40'
                : cutin.kind === 'assist'
                  ? 'bg-amber-300/50'
                  : 'bg-emerald-300/40'
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ x: cutin.kind === 'interject' ? '70vw' : '-70vw', rotate: -8 }}
              animate={{ x: 0, rotate: -2 }}
              transition={{ type: 'spring', stiffness: 220, damping: 15 }}
              className="flex items-center gap-4 p-4 rounded-2xl border-4 border-ink bg-white shadow-[6px_6px_0_#1F2430] max-w-[90vw]"
            >
              <CharacterAvatar
                character={cutin.character}
                expression={cutin.kind === 'interject' ? 'angry' : 'impressed'}
                size="lg"
                speaking
              />
              <div>
                <div className="text-xs font-black text-rose-600">{cutin.title}</div>
                <div className="font-black text-base sm:text-lg">{quoteLine(cutin.text)}</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NemawashiScreen;
