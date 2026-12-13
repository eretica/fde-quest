import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gavel, Search, Sparkles } from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import {
  getMeetingStance,
  listMeetingCardIds,
  previewApprovalPercent,
  shuffleOptionsDeterministic,
} from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar } from '@/components/common';
import type {
  CharacterProfile,
  ExecutiveGrade,
  ExecutiveTheme,
  Expression,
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
  ally: { label: '🤝 味方（援護待機中）', cls: 'bg-emerald-200 text-emerald-900 border-emerald-600' },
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

type Tone = 'player' | 'target' | 'coach';

interface Exchange {
  id: number;
  tone: Tone;
  text: string;
}

interface Cutin {
  id: number;
  kind: 'ally' | 'combo' | 'interject';
  character: CharacterProfile;
  title: string;
  text: string;
}

/** 台詞が話者つき（「」入り）ならそのまま、平文なら鉤括弧で包む（二重カギを避ける） */
function quoteLine(text: string): string {
  return text.includes('「') ? text : `「${text}」`;
}

function renderStatement(
  statement: string,
  hooks: MeetingHook[],
  selectedHookId: string | null,
  disabled: boolean,
  onPick: (hookId: string) => void
): ReactNode[] {
  const spots = hooks
    .map((h) => ({ hook: h, start: statement.indexOf(h.text) }))
    .filter((x) => x.start >= 0)
    .sort((a, b) => a.start - b.start);
  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const { hook, start } of spots) {
    if (start < cursor) continue;
    if (start > cursor) nodes.push(statement.slice(cursor, start));
    const on = selectedHookId === hook.id;
    nodes.push(
      <button
        key={hook.id}
        type="button"
        disabled={disabled}
        aria-pressed={on}
        onClick={() => onPick(hook.id)}
        className={`mx-0.5 px-1.5 py-0.5 rounded-md border-b-4 font-black transition-transform ${
          on
            ? 'bg-amber-300 border-rose-500 ring-2 ring-ink scale-105'
            : 'bg-yellow-200 border-amber-500 hover:bg-amber-200 hover:-translate-y-0.5'
        } disabled:opacity-60 disabled:hover:translate-y-0`}
      >
        {hook.text}
      </button>
    );
    cursor = start + hook.text.length;
  }
  if (cursor < statement.length) nodes.push(statement.slice(cursor));
  return nodes;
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
  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    []
  );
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
    if (!hookId || !cardId || busy || stageClosed || softened) return;
    const key = targetKey;
    const targetCharacter = activeCharacter;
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
      if (play.comboTriggered && play.comboAllyCharacterId) {
        const ally = characterOf(play.comboAllyCharacterId);
        if (ally) {
          later(() => {
            sfx.playCombo();
            showCutin({
              kind: 'combo',
              character: ally,
              title: '🔥 合体技 援護カットイン！',
              text: play.comboLine ?? '社長、私もこの案を支持します！',
            });
          }, 350);
        }
      }
      if (play.interrupted && play.interjectorId && isExecutive && question) {
        const blocker = characterOf(
          config.stakeholders.find((s) => s.id === play.interjectorId)?.characterId ?? ''
        );
        if (blocker) {
          later(() => {
            sfx.playNewStatement();
            react(key, 'sweating');
            showCutin({
              kind: 'interject',
              character: blocker,
              title: '⚡ 横槍カットイン！',
              text: question.meeting.interjection,
            });
            push(key, 'coach', `🧭 ${play.coaching}`);
          }, 350);
        }
      }
      void targetCharacter;
      setBusy(false);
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

  return (
    <div className="relative p-3 sm:p-4 flex flex-col gap-3 lg:h-full lg:overflow-y-auto">
      {/* ===== 会議テーブル ===== */}
      <section aria-label="会議テーブル" className="grid gap-2 grid-cols-2 lg:grid-cols-4 shrink-0">
        {config.stakeholders.map((s) => {
          const ch = characterOf(s.characterId);
          if (!ch) return null;
          const stance = getMeetingStance(nemawashi, s.id);
          const badge = STANCE_BADGE[stance];
          const on = !isExecutive && activeId === s.id;
          const theme = benefitFor(s.id);
          const expression = exprOverride[s.id] ?? STATUS_EXPRESSION[nemawashi.stakeholderStates[s.id] ?? 'unvisited'];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => selectTarget(s.id)}
              className={`text-left rounded-xl border-2 border-ink p-2 flex flex-col gap-1.5 transition-transform ${
                on ? 'bg-sticky-yellow ring-2 ring-ink -translate-y-0.5' : 'bg-white hover:bg-board-subtle'
              }`}
            >
              <div className="flex items-center gap-2">
                <CharacterAvatar character={ch} expression={expression} size="sm" speaking={on} />
                <div className="min-w-0">
                  <div className="text-sm font-black truncate">{ch.name}</div>
                  <div className="text-[11px] font-bold text-ink/70 truncate">{ch.title}</div>
                </div>
              </div>
              <span className={`self-start text-[11px] font-black px-1.5 py-0.5 rounded-full border-2 ${badge.cls}`}>
                {badge.label}
              </span>
              {stance !== 'ally' ? (
                <span className="text-[10px] font-bold leading-snug rounded-md bg-amber-50 border border-amber-400 px-1.5 py-1">
                  味方にすると：🤝 お墨付き獲得（{s.meeting.allyBenefit}）＆社長の『{theme}』追及で援護！
                </span>
              ) : (
                <span className="text-[10px] font-bold leading-snug rounded-md bg-emerald-50 border border-emerald-500 px-1.5 py-1">
                  社長の『{theme}』追及でお墨付きカードを切ろう
                </span>
              )}
            </button>
          );
        })}

        {executive && (
          <div
            className={`rounded-xl border-2 border-ink p-2 flex flex-col gap-1.5 ${
              isExecutive ? 'bg-sticky-yellow ring-2 ring-ink -translate-y-0.5' : 'bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => selectTarget(EXECUTIVE_KEY)}
              className="flex items-center gap-2 text-left"
            >
              <CharacterAvatar
                character={executive}
                expression={exprOverride[concernId] ?? 'neutral'}
                size="sm"
                speaking={isExecutive}
              />
              <div className="min-w-0">
                <div className="text-sm font-black truncate">{executive.name}</div>
                <div className="text-[11px] font-bold text-ink/70 truncate">
                  {executive.title}（決裁者）
                </div>
              </div>
            </button>
            <div>
              <div className="flex justify-between text-[10px] font-black">
                <span>決裁承認メーター</span>
                <span>{approval}%</span>
              </div>
              <div className="h-2.5 rounded-full border-2 border-ink bg-white overflow-hidden">
                <motion.div
                  className="h-full bg-accent-success"
                  initial={false}
                  animate={{ width: `${approval}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
              </div>
            </div>
            <div className="flex gap-1">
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
                    className={`flex-1 text-[10px] font-black rounded-md border-2 px-1 py-0.5 ${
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

      {/* ===== 中央ステージ ===== */}
      <section
        aria-label="対話ステージ"
        className="rounded-2xl border-2 border-ink bg-white p-3 flex flex-col gap-3 shrink-0"
      >
        <div className="flex items-start gap-3">
          <motion.div
            key={shakeKey}
            animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -3, 0] } : { x: 0 }}
            transition={{ duration: 0.45 }}
            className="shrink-0"
          >
            <CharacterAvatar
              character={activeCharacter}
              expression={activeExpression}
              size="lg"
              speaking
            />
          </motion.div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black mb-1">
              {isExecutive && question
                ? `🏛️ ${activeCharacter.name}（${THEME_LABEL[question.theme]}の懸念）`
                : `🗣️ ${activeCharacter.name}（${activeCharacter.title}）`}
            </div>
            <div className="rounded-xl border-2 border-ink bg-sticky-yellow/40 px-3 py-2.5 font-bold leading-loose">
              「
              {renderStatement(
                meeting.statement,
                meeting.hooks,
                hookId,
                stageClosed || softened || busy,
                (id) => {
                  sfx.playClick();
                  setHookId((cur) => (cur === id ? null : id));
                }
              )}
              」
            </div>
            {!stageClosed && !softened && (
              <div className="text-[11px] font-bold text-ink/70 mt-1">
                ① 光っている語句をタップ → ② 手札のカードを選んでぶつけよう
              </div>
            )}
          </div>
        </div>

        {log.length > 0 && (
          <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1" aria-live="polite">
            {log.map((e) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={
                  e.tone === 'player'
                    ? 'self-end max-w-[85%] rounded-xl border-2 border-sky-500 bg-sky-50 px-3 py-1.5 text-sm font-bold whitespace-pre-line'
                    : e.tone === 'target'
                      ? 'self-start max-w-[85%] rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-sm font-bold whitespace-pre-line'
                      : 'text-xs font-bold text-ink/80 bg-board-subtle rounded-lg px-2 py-1 whitespace-pre-line'
                }
              >
                {e.text}
              </motion.div>
            ))}
          </div>
        )}

        {/* 勝負どころ3択 */}
        {softened && !stageClosed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl border-[3px] border-rose-500 bg-rose-50 p-2.5"
          >
            <div className="text-sm font-black mb-1.5">⚔️ 勝負どころ！どう進める？</div>
            <div className="grid gap-2 md:grid-cols-3">
              {choiceList.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    isExecutive ? handleExecutiveChoice(c.id) : handleStakeholderChoice(c.id)
                  }
                  className="sticky-note text-left p-2.5 bg-white hover:bg-sticky-yellow disabled:opacity-60"
                >
                  <div className="font-black text-sm">{c.label}</div>
                  {c.summary && <div className="text-xs mt-0.5">{c.summary}</div>}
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
          <div className="rounded-lg border-2 border-emerald-600 bg-emerald-50 px-3 py-1.5 text-sm font-black">
            🤝 {activeCharacter.name}は味方になりました。社長の『{benefitFor(activeId)}』追及でお墨付きカードを切ろう。
          </div>
        )}
        {stageClosed && !isExecutive && !stakeholderAllied && (
          <div className="rounded-lg border-2 border-ink bg-board-subtle px-3 py-1.5 text-sm font-bold">
            予備の1手を使い切っているため、{activeCharacter.name}への再挑戦はできません。
          </div>
        )}
        {stageClosed && isExecutive && resolvedResult && (
          <div className="rounded-lg border-2 border-ink bg-board-subtle px-3 py-1.5 text-sm font-black">
            {GRADE_MARK[resolvedResult.grade]} この懸念は決着しました。
          </div>
        )}
      </section>

      {/* ===== 使用前プレビュー帯 ===== */}
      <section
        aria-label="使用前プレビュー"
        className="rounded-xl border-2 border-ink bg-sky-50 px-3 py-2 flex flex-wrap items-start gap-3 shrink-0"
      >
        <div className="flex-1 min-w-[220px] text-sm font-bold whitespace-normal break-words">
          {selectedHook && selectedFace ? (
            <>
              <div className="text-[11px] font-black text-ink/70">
                狙う語句：{selectedHook.text}
              </div>
              💬 このカードで切り返す：『{selectedFace.pitch}』
            </>
          ) : (
            <span className="text-ink/70">
              {stageClosed || softened
                ? '勝負どころの3択に集中しよう。'
                : '語句とカードを選ぶと、ここに切り返しの台詞が全文で出ます。'}
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!selectedHook || !selectedFace || busy || stageClosed || softened}
          onClick={handlePlay}
          className="btn-pop px-4 py-2 rounded-lg bg-sticky-yellow font-black text-sm disabled:opacity-50 inline-flex items-center gap-1.5"
        >
          🗣️ ぶつける！
        </button>
      </section>

      {/* ===== 手札 ===== */}
      <section aria-label="手札" className="shrink-0">
        <div className="flex items-center justify-between mb-1">
          <div className="text-xs font-black">
            🃏 手札（事実カード・お墨付きカード）
            {isExecutive && ` ／ 根拠は最大2枚（${playedIds.length}/2）`}
          </div>
          <div className="text-[11px] font-bold">予備の1手：残り{nemawashi.spareActionsLeft}回</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {cardIds.map((id) => {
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
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                  disabled={used || busy}
                  onClick={() => {
                    sfx.playClick();
                    setCardId((cur) => (cur === id ? null : id));
                  }}
                  title={panel?.summary ?? info?.owner.meeting.allyBenefit}
                  className={`relative w-[170px] text-left rounded-xl border-2 p-2 shadow-[3px_3px_0_#1F2430] ${base} ${
                    on ? 'ring-4 ring-ink -translate-y-1' : 'hover:-translate-y-0.5'
                  } ${used ? 'opacity-50' : ''} ${fresh ? 'ring-4 ring-amber-400' : ''}`}
                >
                  {!panel && (
                    <Sparkles className="absolute top-1 right-1 w-4 h-4 text-amber-600" aria-hidden />
                  )}
                  <div className="text-[10px] font-black leading-tight">{roleLabel}</div>
                  <div className="text-sm font-black leading-snug mt-1 break-words">{face.headline}</div>
                  {used && <div className="text-[10px] font-black mt-1">✔ ぶつけ済み</div>}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        {recoverables.length > 0 && nemawashi.spareActionsLeft > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {recoverables.map((s) => (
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
      </section>

      {/* ===== 最終決裁 ===== */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 shrink-0">
        <div className="text-xs font-bold">
          社長の懸念 {resolvedCount}/{config.executiveQuestions.length} 決着
          {!allResolved && '（未決着のまま仰ぐと不利になります）'}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleFinish}
          className={`btn-pop px-5 py-2 rounded-lg font-black text-sm inline-flex items-center gap-1.5 ${
            allResolved ? 'bg-accent-success text-white animate-pulse' : 'bg-white'
          }`}
        >
          <Gavel className="w-4 h-4" /> 🏛️ 最終決裁を仰ぐ
        </button>
      </div>

      {/* ===== カットイン ===== */}
      <AnimatePresence>
        {cutin && (
          <motion.div
            key={cutin.id}
            className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center ${
              cutin.kind === 'interject'
                ? 'bg-rose-400/40'
                : cutin.kind === 'combo'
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
