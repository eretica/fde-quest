import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Handshake, Search, Zap } from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import { shuffleOptionsDeterministic } from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar } from '@/components/common';
import type {
  Expression,
  NemawashiActionResult,
  StakeholderApproach,
  StakeholderStatus,
} from '@/types';

const STATUS_LABEL: Record<StakeholderStatus, string> = {
  unvisited: '未訪問',
  allied: '🤝 協力',
  conditional: '🟡 条件付き',
  hold: '⏳ 保留',
};

const STATUS_BG: Record<StakeholderStatus, string> = {
  unvisited: 'bg-board-subtle',
  allied: 'bg-sticky-mint',
  conditional: 'bg-sticky-yellow',
  hold: 'bg-sticky-rose/70',
};

const STATUS_EXPRESSION: Record<StakeholderStatus, Expression> = {
  unvisited: 'neutral',
  allied: 'impressed',
  conditional: 'guarded',
  hold: 'angry',
};

interface VisitFeedback {
  dialogue: string;
  coaching: string;
  tone: 'allied' | 'conditional' | 'hold' | 'recover' | 'rejected';
}

export function NemawashiScreen() {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const nemawashi = useGameStore((s) => s.nemawashi);
  const visit = useGameStore((s) => s.visitNemawashiStakeholder);
  const recover = useGameStore((s) => s.recoverNemawashiPanel);
  const proceed = useGameStore((s) => s.proceedToExecutiveBoss);

  const scenario = selectedScenarioId
    ? SCENARIOS_BY_ID[selectedScenarioId]
    : undefined;
  const config = scenario?.nemawashi;

  const [activeId, setActiveId] = useState<string | null>(null);
  const [approachByStakeholder, setApproachByStakeholder] = useState<
    Record<string, string>
  >({});
  const [selectedPanelIds, setSelectedPanelIds] = useState<string[]>([]);
  const [feedbackById, setFeedbackById] = useState<
    Record<string, VisitFeedback>
  >({});
  const [cutIn, setCutIn] = useState<string | null>(null);

  const shuffledApproaches = useMemo(() => {
    const map: Record<string, StakeholderApproach[]> = {};
    if (!scenario || !config) return map;
    for (const s of config.stakeholders) {
      map[s.id] = shuffleOptionsDeterministic(
        s.approaches,
        scenario.id,
        `nm:${s.id}`
      );
    }
    return map;
  }, [scenario, config]);

  if (!scenario || !config || !nemawashi) return null;

  const activeStakeholder =
    config.stakeholders.find((s) => s.id === activeId) ??
    config.stakeholders[0]!;
  const sid = activeStakeholder.id;
  const status = nemawashi.stakeholderStates[sid] ?? 'unvisited';
  const isRevisit = nemawashi.visitedStakeholderIds.includes(sid);
  const approaches = shuffledApproaches[sid] ?? [];
  const approachId = approachByStakeholder[sid] ?? null;
  const feedback = feedbackById[sid];
  const character = scenario.characters.find(
    (c) => c.id === activeStakeholder.characterId
  );
  const unlockedPanels = scenario.panels.filter(
    (p) => nemawashi.panelStates[p.id] === 'unlocked'
  );
  const alliedEndorsementCount = nemawashi.endorsements.filter(
    (e) => !e.conditional
  ).length;
  const canRecover =
    nemawashi.spareActionsLeft > 0 &&
    nemawashi.panelStates[activeStakeholder.recovery.panelId] !== 'unlocked';
  const visitDisabled =
    !approachId ||
    status === 'allied' ||
    (isRevisit && nemawashi.spareActionsLeft < 1);

  const handleSelectStakeholder = (id: string) => {
    sfx.playClick();
    setActiveId(id);
    setSelectedPanelIds([]);
  };

  const togglePanel = (id: string) => {
    sfx.playClick();
    setSelectedPanelIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const applyAction = (action: NemawashiActionResult | null, recovered = false) => {
    if (!action) return;
    if (!action.ok) {
      sfx.playBadHit();
      setFeedbackById((prev) => ({
        ...prev,
        [sid]: {
          dialogue: action.dialogue,
          coaching: action.coaching,
          tone: 'rejected',
        },
      }));
      return;
    }
    const tone: VisitFeedback['tone'] = recovered
      ? 'recover'
      : (action.status as 'allied' | 'conditional' | 'hold');
    setFeedbackById((prev) => ({
      ...prev,
      [sid]: { dialogue: action.dialogue, coaching: action.coaching, tone },
    }));
    if (recovered) {
      sfx.playPanelUnlock();
    } else if (tone === 'allied') {
      sfx.playPanelFanfare();
      setCutIn(sid);
      window.setTimeout(() => setCutIn(null), 1500);
    } else if (tone === 'conditional') {
      sfx.playCardImpact();
    } else {
      sfx.playBadHit();
    }
  };

  const handleVisit = () => {
    if (!approachId || visitDisabled) return;
    sfx.playCardPlay();
    applyAction(visit(sid, approachId, selectedPanelIds));
    setSelectedPanelIds([]);
  };

  const handleRecover = () => {
    sfx.playClick();
    applyAction(recover(sid), true);
  };

  const toneBg: Record<VisitFeedback['tone'], string> = {
    allied: 'bg-sticky-mint',
    conditional: 'bg-sticky-yellow',
    hold: 'bg-sticky-rose/70',
    recover: 'bg-sticky-sky/70',
    rejected: 'bg-board-subtle',
  };

  return (
    <div className="relative flex flex-col gap-3 p-3 sm:p-4 lg:h-full lg:overflow-hidden lg:min-h-0">
      <header className="flex flex-wrap items-center gap-2 shrink-0">
        <span className="px-3 py-1 rounded-lg border-2 border-ink bg-sticky-yellow font-black text-sm inline-flex items-center gap-1.5">
          <Handshake className="w-4 h-4" /> 🤝 根回しフェーズ
        </span>
        <span className="px-3 py-1 rounded-lg border-2 border-ink bg-sticky-sky/70 font-black text-sm inline-flex items-center gap-1.5">
          <Zap className="w-4 h-4" /> ⚡ 予備1手: 残り{nemawashi.spareActionsLeft}
        </span>
        <span className="px-3 py-1 rounded-lg border-2 border-ink bg-board-surface font-black text-sm">
          🏅 お墨付き {alliedEndorsementCount}/{config.stakeholders.length}
        </span>
        <button
          type="button"
          onClick={() => {
            sfx.playStamp();
            proceed();
          }}
          className="btn-pop ml-auto px-4 py-1.5 rounded-lg bg-sticky-yellow font-black text-sm inline-flex items-center gap-1.5"
        >
          <span>🏛️ 社長決裁へ進む</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </header>

      <div className="grid gap-3 lg:grid-cols-[280px_1fr] flex-1 lg:min-h-0">
        <aside className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:min-h-0">
          {config.stakeholders.map((s) => {
            const st = nemawashi.stakeholderStates[s.id] ?? 'unvisited';
            const ch = scenario.characters.find((c) => c.id === s.characterId);
            const active = s.id === sid;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStakeholder(s.id)}
                className={`sticky-note text-left p-2.5 flex gap-2.5 items-start min-w-[240px] lg:min-w-0 ${STATUS_BG[st]} ${
                  active ? 'ring-4 ring-ink/40 -rotate-1' : 'rotate-0'
                }`}
              >
                {ch && (
                  <CharacterAvatar
                    character={ch}
                    expression={STATUS_EXPRESSION[st]}
                    size="md"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-black text-sm">{s.departmentLabel}</span>
                    <span className="text-[11px] font-black px-1.5 rounded border border-ink bg-white">
                      {STATUS_LABEL[st]}
                    </span>
                  </div>
                  {ch && (
                    <div className="text-[11px] font-bold text-ink/70">{ch.title}</div>
                  )}
                  <div className="text-[11px] mt-0.5 leading-snug">
                    🛡️ {s.responsibility}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        <section className="card-pop-sm p-3 flex flex-col gap-2.5 lg:min-h-0 lg:overflow-y-auto relative">
          <div className="flex gap-3 items-start">
            {character && (
              <CharacterAvatar
                character={character}
                expression={STATUS_EXPRESSION[status]}
                size="lg"
                speaking={Boolean(feedback)}
              />
            )}
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <div className="rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
                💭 {activeStakeholder.openingConcern}
              </div>
              <AnimatePresence mode="wait">
                {feedback && (
                  <motion.div
                    key={`${sid}-${feedback.tone}-${feedback.dialogue}`}
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className={`rounded-xl border-2 border-ink px-3 py-2 text-sm ${toneBg[feedback.tone]}`}
                  >
                    <div className="font-bold">「{feedback.dialogue}」</div>
                    <div className="mt-1 text-xs font-bold text-ink/80">
                      🧭 {feedback.coaching}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div>
            <div className="text-xs font-black mb-1">🎯 働きかけ方針を選ぶ</div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {approaches.map((a) => {
                const on = approachId === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setApproachByStakeholder((prev) => ({ ...prev, [sid]: a.id }));
                    }}
                    className={`text-left text-sm font-bold p-2 rounded-lg border-2 border-ink ${
                      on ? 'bg-sticky-yellow shadow-[3px_3px_0_#1F2430]' : 'bg-white'
                    }`}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-black mb-1">
              📌 手持ちの事実（提示する根拠を選ぶ） {selectedPanelIds.length}枚選択中
            </div>
            <div className="flex flex-wrap gap-1.5">
              {unlockedPanels.length === 0 && (
                <span className="text-xs text-ink/60">解放済みの事実がありません</span>
              )}
              {unlockedPanels.map((p) => {
                const on = selectedPanelIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePanel(p.id)}
                    title={p.summary}
                    className={`sticky-note text-left text-xs font-bold px-2 py-1.5 max-w-[240px] ${
                      on ? 'bg-sticky-yellow -rotate-1 ring-2 ring-ink' : 'bg-sticky-mint/60'
                    }`}
                  >
                    <span className="text-[10px] opacity-60 mr-1">{p.code}</span>
                    {p.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-auto pt-1">
            <button
              type="button"
              disabled={visitDisabled}
              onClick={handleVisit}
              className="btn-pop px-4 py-2 rounded-lg bg-sticky-yellow disabled:opacity-50 font-black text-sm"
            >
              {status === 'allied'
                ? '🤝 すでに味方です'
                : isRevisit
                  ? '⚡ 予備1手を使って再訪する'
                  : '🗣️ 根回しする！'}
            </button>
            {canRecover && (
              <button
                type="button"
                onClick={handleRecover}
                className="btn-pop px-4 py-2 rounded-lg bg-sticky-sky/70 font-black text-sm inline-flex items-center gap-1.5"
                title={activeStakeholder.recovery.promptLabel}
              >
                <Search className="w-4 h-4" />
                🔍 予備1手で追加確認（取りこぼし回収）
              </button>
            )}
          </div>
          {canRecover && (
            <div className="text-[11px] text-ink/70">
              追加確認: {activeStakeholder.recovery.promptLabel}
            </div>
          )}
        </section>
      </div>

      <AnimatePresence>
        {cutIn && (
          <motion.div
            key="cutin"
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-sticky-yellow/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.3, rotate: -12 }}
              animate={{ scale: 1, rotate: -4 }}
              transition={{ type: 'spring', stiffness: 380, damping: 14 }}
              className="px-8 py-5 rounded-2xl border-4 border-ink bg-sticky-mint shadow-[6px_6px_0_#1F2430] font-black text-3xl sm:text-4xl"
            >
              🤝 お墨付き獲得！
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NemawashiScreen;
