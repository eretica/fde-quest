import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  Gavel,
  HeartHandshake,
  History,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import { useGameStore, useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  FdePlayerAvatar,
  GlossaryText,
  PreSharedMaterialsDrawer,
  RequirementPanelCard,
  StampOverlay,
  TrustDotMeter,
  TypewriterText,
  type TrustCellPulse,
} from '@/components/common';
import type {
  CharacterProfile,
  CharacterRole,
  Expression,
  ObjectionTurnResult,
  ProposalSlotGrade,
} from '@/types';

const ROLE_PITCH: Record<CharacterRole, number> = {
  sponsor: 1.0,
  field: 0.92,
  it: 1.06,
  executive: 0.85,
  legal: 1.12,
  pm: 1.02,
};

const SLOT_GRADE_BG: Record<ProposalSlotGrade, string> = {
  best: 'bg-sticky-mint',
  accepted: 'bg-sticky-sky/70',
  risky: 'bg-sticky-rose/70',
  unselected: 'bg-board-subtle',
};

const OUTCOME_LABEL: Record<ObjectionTurnResult['outcome'], string> = {
  perfect: '論破成功',
  partial: 'あと一歩',
  failed: '論破失敗',
};

const OUTCOME_CHIP_BG: Record<ObjectionTurnResult['outcome'], string> = {
  perfect: 'bg-sticky-mint',
  partial: 'bg-sticky-yellow',
  failed: 'bg-sticky-rose',
};

/** 反論→提示根拠→返答→コーチングの流れを示すストーリーのステップ見出し */
function StepBadge({ no, label }: { no: string; label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs font-black text-ink">
      <span className="w-5 h-5 rounded-full bg-ink text-white inline-flex items-center justify-center text-[11px] leading-none">
        {no}
      </span>
      <span>{label}</span>
    </div>
  );
}

interface StampState {
  visible: boolean;
  text: string;
  subText?: string;
  variant: 'success' | 'landmine' | 'combo' | 'danger' | 'info';
}

export function ObjectionBattleScreen() {
  const hearing = useGameStore((s) => s.hearing);
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const proposalEvaluation = useGameStore((s) => s.proposalEvaluation);
  const objectionIndex = useGameStore((s) => s.objectionIndex);
  const objectionResults = useGameStore((s) => s.objectionResults);
  const submitObjection = useGameStore((s) => s.submitObjection);
  const advanceObjectionOrFinish = useGameStore((s) => s.advanceObjectionOrFinish);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const settings = useProgressStore((s) => s.settings);

  const scenario = useMemo(() => {
    const id = hearing?.scenarioId ?? selectedScenarioId;
    return id ? SCENARIOS_BY_ID[id] : undefined;
  }, [hearing?.scenarioId, selectedScenarioId]);

  const objections = useMemo(() => {
    return scenario?.objections ?? [];
  }, [scenario]);

  const currentObjection = objections[objectionIndex];

  const [selectedPanelIds, setSelectedPanelIds] = useState<string[]>([]);
  const [currentResult, setCurrentResult] = useState<ObjectionTurnResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [isTyping, setIsTyping] = useState(true);
  const [isShaking, setIsShaking] = useState(false);
  const [isThrowingEvidence, setIsThrowingEvidence] = useState(false);
  const [throwingLabels, setThrowingLabels] = useState<string[]>([]);
  const [trustCellPulse, setTrustCellPulse] = useState<TrustCellPulse | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [stamp, setStamp] = useState<StampState>({
    visible: false,
    text: '',
    variant: 'info',
  });

  useEffect(() => {
    setSelectedPanelIds([]);
    setCurrentResult(null);
    setShowHint(false);
    setIsTyping(true);
    setIsThrowingEvidence(false);
    setTrustCellPulse(null);
  }, [objectionIndex]);

  const charactersById = useMemo(() => {
    const map: Record<string, CharacterProfile> = {};
    if (!scenario) return map;
    for (const c of scenario.characters) {
      map[c.id] = c;
    }
    return map;
  }, [scenario]);

  const unlockedPanels = useMemo(() => {
    if (!scenario || !hearing) return [];
    return scenario.panels.filter(
      (p) => (hearing.panelStates[p.id] ?? 'locked') === 'unlocked'
    );
  }, [scenario, hearing]);

  const unrevealedPanels = useMemo(() => {
    if (!scenario || !hearing) return [];
    return scenario.panels.filter(
      (p) => (hearing.panelStates[p.id] ?? 'locked') !== 'unlocked'
    );
  }, [scenario, hearing]);

  // 過去ラウンドで既に提示したパネルID -> ラウンド表記（例: "Q1"）
  const usedRoundByPanelId = useMemo(() => {
    const map: Record<string, string> = {};
    objectionResults.forEach((res, idx) => {
      for (const pid of res.selectedPanelIds) {
        if (!map[pid]) map[pid] = `Q${idx + 1}`;
      }
    });
    return map;
  }, [objectionResults]);

  if (!scenario || !hearing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">
          決裁者プレゼンデータが見つかりません。
        </p>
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

  if (!currentObjection) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">
          すべての反論対応が完了しました！
        </p>
        <button
          type="button"
          onClick={() => {
            sfx.playStamp();
            advanceObjectionOrFinish();
          }}
          className="btn-pop px-6 py-3 rounded-xl bg-sticky-yellow font-black text-base"
        >
          最終評価を見る
        </button>
      </div>
    );
  }

  const speaker =
    charactersById[currentObjection.speakerId] ?? scenario.characters[0];

  const requiredCount = currentObjection.requiredEvidenceCount;
  const effectiveRequired = Math.min(requiredCount, unlockedPanels.length);
  const canSubmit =
    !currentResult &&
    !isThrowingEvidence &&
    selectedPanelIds.length >= effectiveRequired;

  // 提案書とこの反論の因果：この反論の論破根拠が属する章（＝今まさに突かれている提案）
  const counterPanelSet = new Set(currentObjection.counterPanelIds);
  const targetedSlotIds = new Set(
    scenario.proposalChapters
      .filter((ch) =>
        ch.options.some((opt) =>
          opt.requiredPanelIds.some((id) => counterPanelSet.has(id))
        )
      )
      .map((ch) => ch.slotId)
  );
  const targetedWeakSlots = (proposalEvaluation?.slotResults ?? []).filter(
    (r) =>
      targetedSlotIds.has(r.slotId) &&
      (r.grade === 'risky' || r.hasEvidenceBacking === false)
  );

  const speakerExpression: Expression = currentResult
    ? currentResult.outcome === 'perfect'
      ? 'sweating'
      : currentResult.outcome === 'partial'
        ? 'guarded'
        : 'angry'
    : 'angry';

  const handleTogglePanel = (panelId: string) => {
    if (currentResult) return;
    sfx.playClick();
    setSelectedPanelIds((prev) => {
      if (prev.includes(panelId)) {
        return prev.filter((id) => id !== panelId);
      }
      if (prev.length >= requiredCount) {
        return [...prev.slice(1), panelId];
      }
      return [...prev, panelId];
    });
  };

  const handlePresentEvidence = () => {
    if (currentResult || isThrowingEvidence) return;
    const prevTrust = hearing.trust;
    const chosenPanels = selectedPanelIds
      .map((pid) => scenario.panels.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    setThrowingLabels(
      chosenPanels.length > 0
        ? chosenPanels.map((p) => `[${p.code}] ${p.title}`)
        : ['現場の根拠で押し切る！']
    );
    setIsThrowingEvidence(true);
    sfx.playCardPlay();
    window.setTimeout(() => sfx.playCardImpact(), 240);

    window.setTimeout(() => {
      setIsThrowingEvidence(false);
      const outcome = submitObjection(selectedPanelIds);
      if (!outcome) return;

      setCurrentResult(outcome);
      setIsTyping(false);

      // 四角ドット信頼ゲージを1粒ずつププププッと着弾演出
      const nextTrust = Math.max(0, Math.min(hearing.maxTrust, prevTrust + outcome.trustDelta));
      const prevLit = Math.round((prevTrust / Math.max(1, hearing.maxTrust)) * 20);
      const nextLit = Math.round((nextTrust / Math.max(1, hearing.maxTrust)) * 20);
      const isGain = outcome.trustDelta >= 0;
      const cellCount = Math.abs(nextLit - prevLit);
      if (cellCount > 0) {
        const indices: number[] = [];
        const start = Math.min(prevLit, nextLit);
        for (let i = 0; i < cellCount; i += 1) {
          indices.push(isGain ? start + i : start + cellCount - 1 - i);
        }
        indices.forEach((cellIdx, stepIdx) => {
          window.setTimeout(() => {
            sfx.playDotHit(stepIdx, isGain);
            setTrustCellPulse({
              tick: Date.now() + stepIdx,
              slot: cellIdx,
              gain: isGain,
            });
          }, stepIdx * 95);
        });
        window.setTimeout(() => setTrustCellPulse(null), cellCount * 95 + 420);
      }

      if (outcome.outcome === 'perfect') {
        sfx.playObjectionSuccess();
        setIsShaking(true);
        window.setTimeout(() => setIsShaking(false), 320);
        setStamp({
          visible: true,
          text: outcome.cutInText ?? currentObjection.successCutIn,
          subText: `完璧な根拠で論破！（信頼 +${outcome.trustDelta}）`,
          variant: 'success',
        });
      } else if (outcome.outcome === 'partial') {
        sfx.playPanelHint();
        setStamp({
          visible: true,
          text: outcome.cutInText ?? '惜しい！あと一歩！',
          subText: '一部の根拠は刺さったが完全論破には届かず',
          variant: 'info',
        });
      } else {
        sfx.playObjectionFail();
        setIsShaking(true);
        window.setTimeout(() => setIsShaking(false), 420);
        setStamp({
          visible: true,
          text: outcome.cutInText ?? '論破失敗…！',
          subText: `説得しきれずダメージ（信頼 ${outcome.trustDelta}）`,
          variant: 'danger',
        });
      }
    }, 460);
  };

  const handleNext = () => {
    sfx.playClick();
    advanceObjectionOrFinish();
  };

  const isLastRound =
    objectionIndex >= objections.length - 1 || hearing.trust <= 0;

  // すでに突破（回答）済みの前ラウンド：誰の反論にどう答えたかを振り返れる
  const pastRounds = objections
    .slice(0, objectionIndex)
    .map((obj, idx) => ({
      obj,
      idx,
      result: objectionResults.find((r) => r.objectionId === obj.id),
    }))
    .filter(
      (
        item
      ): item is {
        obj: (typeof objections)[number];
        idx: number;
        result: ObjectionTurnResult;
      } => Boolean(item.result)
    );

  const chapterBySlotId = Object.fromEntries(
    scenario.proposalChapters.map((c) => [c.slotId, c])
  );

  return (
    <div
      className={`max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 ${
        isShaking ? 'animate-shake-hit' : ''
      }`}
    >
      <PreSharedMaterialsDrawer brief={scenario.brief} />
      {/* 証拠パネル投擲オーバーレイ（460ms・DON!! ヒット演出） */}
      <AnimatePresence>
        {isThrowingEvidence && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-ink/25 backdrop-blur-[1px]"
          >
            <motion.div
              initial={{ y: 240, scale: 0.72, rotate: -10, opacity: 0.2 }}
              animate={{
                y: [240, -18, 0],
                scale: [0.72, 1.14, 1.02],
                rotate: [-10, 4, -2],
                opacity: [0.2, 1, 1],
              }}
              exit={{ scale: 1.25, opacity: 0 }}
              transition={{ duration: 0.42, times: [0, 0.62, 1], ease: 'easeOut' }}
              className="relative max-w-md w-[90vw] card-pop bg-sticky-yellow p-5 border-4 border-ink shadow-pop-lg text-center space-y-2"
            >
              <motion.div
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 1.35, 1.15], opacity: [0, 1, 0] }}
                transition={{ delay: 0.2, duration: 0.26 }}
                className="absolute -inset-4 rounded-3xl border-4 border-accent-danger pointer-events-none"
              />
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ink text-sticky-yellow font-black text-xs tracking-widest">
                <Gavel className="w-3.5 h-3.5" />
                <span>根拠あり！！</span>
              </div>
              <div className="space-y-1">
                {throwingLabels.map((lbl, idx) => (
                  <div
                    key={idx}
                    className="text-sm sm:text-base font-black text-ink bg-board-surface/90 rounded-lg border-2 border-ink px-3 py-1.5 truncate"
                  >
                    {lbl}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <StampOverlay
        visible={stamp.visible}
        text={stamp.text}
        subText={stamp.subText}
        variant={stamp.variant}
        onComplete={() => setStamp((prev) => ({ ...prev, visible: false }))}
      />

      {/* ヘッダー＆3連戦ラウンドバー */}
      <div className="card-pop bg-board-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-xs font-black uppercase tracking-wider text-accent-danger flex items-center gap-1.5">
              <Gavel className="w-4 h-4" />
              <span>PHASE 3: DECISION OBJECTION BATTLE</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-ink">
              決裁者プレゼン：自分の提案デッキを守り抜け！
            </h1>
          </div>

          {/* ラウンド進捗 & 信頼度 */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              {objections.map((obj, idx) => {
                const past = objectionResults[idx];
                const isCurrent = idx === objectionIndex;
                return (
                  <div
                    key={obj.id}
                    className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs sm:text-sm font-black flex items-center gap-1 ${
                      past
                        ? past.outcome === 'perfect'
                          ? 'bg-sticky-mint text-ink'
                          : past.outcome === 'partial'
                            ? 'bg-sticky-yellow text-ink'
                            : 'bg-sticky-rose text-ink'
                        : isCurrent
                          ? 'bg-sticky-coral text-ink shadow-pop-sm'
                          : 'bg-board-subtle text-ink-muted'
                    }`}
                  >
                    <span>Q{idx + 1}</span>
                    {past?.outcome === 'perfect' && (
                      <CheckCircle2 className="w-4 h-4 text-accent-success" />
                    )}
                    {past?.outcome === 'failed' && (
                      <XCircle className="w-4 h-4 text-accent-danger" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="card-pop-sm px-3.5 py-2 bg-board-bg flex items-center gap-2.5">
              <HeartHandshake className="w-4 h-4 text-accent-success shrink-0" />
              <div className="space-y-0.5">
                <div className="flex items-center justify-between gap-2 text-xs font-black">
                  <span>決裁信頼</span>
                  <span className="font-mono">
                    {hearing.trust}/{hearing.maxTrust}
                  </span>
                </div>
                <TrustDotMeter
                  value={hearing.trust}
                  max={hearing.maxTrust}
                  compact
                  controlled
                  pulse={trustCellPulse ?? undefined}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 自分が組んだ提案デッキの採用カード一覧 */}
        {proposalEvaluation && proposalEvaluation.slotResults.length > 0 && (
          <div className="pt-2.5 border-t-2 border-dashed border-ink/15 flex flex-wrap items-center gap-2">
            <span className="text-xs font-black text-ink-muted inline-flex items-center gap-1 mr-1">
              <FileText className="w-4 h-4 text-accent-primary" />
              <span>今回の提案デッキ：</span>
            </span>
            {proposalEvaluation.slotResults.map((slotRes) => {
              const ch = chapterBySlotId[slotRes.slotId];
              return (
                <span
                  key={slotRes.slotId}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-ink text-xs font-black text-ink ${
                    SLOT_GRADE_BG[slotRes.grade]
                  }`}
                >
                  <span className="font-mono text-ink-muted">
                    {ch ? `第${ch.chapterNumber}章` : slotRes.slotId}:
                  </span>
                  <span>{slotRes.optionTitle ?? '未選択'}</span>
                  {slotRes.persuasionStars > 0 && (
                    <span className="inline-flex items-center gap-0.5 font-mono">
                      <Star className="w-3 h-3 fill-sticky-yellow-deep text-ink" />
                      {slotRes.persuasionStars}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* これまでの反論の流れ（コンパクトな折りたたみ履歴） */}
      {pastRounds.length > 0 && (
        <section className="card-pop-sm bg-board-surface px-3.5 py-2.5 space-y-2">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setIsHistoryOpen((prev) => !prev);
            }}
            aria-expanded={isHistoryOpen}
            className="w-full flex flex-wrap items-center gap-2 text-left"
          >
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-ink">
              <History className="w-4 h-4 text-accent-primary" />
              <span>ここまでの反論の流れ</span>
            </span>
            {pastRounds.map(({ obj, idx, result }) => {
              const who = charactersById[obj.speakerId];
              return (
                <span
                  key={obj.id}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border-2 border-ink text-xs font-black text-ink ${OUTCOME_CHIP_BG[result.outcome]}`}
                >
                  <span>Q{idx + 1}</span>
                  <span className="font-bold">{who?.name ?? obj.speakerId}</span>
                  {result.outcome === 'perfect' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-accent-success" />
                  )}
                  {result.outcome === 'partial' && (
                    <AlertTriangle className="w-3.5 h-3.5 text-accent-warning" />
                  )}
                  {result.outcome === 'failed' && (
                    <XCircle className="w-3.5 h-3.5 text-accent-danger" />
                  )}
                </span>
              );
            })}
            <ChevronDown
              className={`w-4 h-4 ml-auto text-ink-muted transition-transform ${
                isHistoryOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {isHistoryOpen && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden space-y-2"
              >
                {pastRounds.map(({ obj, idx, result }) => {
                  const who = charactersById[obj.speakerId];
                  return (
                    <li
                      key={obj.id}
                      className="rounded-xl border border-ink/25 bg-board-bg p-2.5 space-y-1 text-xs sm:text-sm font-bold text-ink leading-relaxed"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-black">
                          Q{idx + 1} {who?.name ?? obj.speakerId}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded border border-ink text-[11px] font-black ${OUTCOME_CHIP_BG[result.outcome]}`}
                        >
                          {OUTCOME_LABEL[result.outcome]}（信頼{' '}
                          {result.trustDelta >= 0 ? '+' : ''}
                          {result.trustDelta}）
                        </span>
                      </div>
                      <p>
                        <span className="text-ink-muted">反論：</span>
                        <GlossaryText text={obj.argument} />
                      </p>
                      <p>
                        <span className="text-ink-muted">提示した根拠：</span>
                        {result.selectedPanelIds.length > 0
                          ? result.selectedPanelIds
                              .map((pid) => {
                                const p = scenario.panels.find((item) => item.id === pid);
                                return p ? `[${p.code}] ${p.title}` : pid;
                              })
                              .join(' ／ ')
                          : '（根拠なしで押し切り）'}
                      </p>
                      <p>
                        <span className="text-ink-muted">相手の返答：</span>
                        「<GlossaryText text={result.responseDialogue} />」
                      </p>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </section>
      )}

      {/* 決裁者ツッコミステージ */}
      <section className="card-pop bg-board-surface p-5 sm:p-6 relative overflow-hidden">
        <div
          aria-hidden
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-sticky-coral/25 pointer-events-none"
        />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* 決裁者アバター */}
          {speaker && (
            <div className="shrink-0 flex flex-col items-center gap-1.5">
              <CharacterAvatar
                character={speaker}
                expression={speakerExpression}
                size="lg"
                speaking={isTyping}
              />
              <div className="text-center">
                <div className="text-base font-black text-ink">{speaker.name}</div>
                <div className="text-xs font-bold text-ink-muted">
                  {speaker.title}
                </div>
              </div>
            </div>
          )}

          {/* 反論＆結果吹き出し */}
          <div className="flex-1 w-full space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3.5 py-1 rounded-full bg-sticky-coral border-2 border-ink text-xs sm:text-sm font-black text-ink shadow-pop-sm">
                反論 ROUND {objectionIndex + 1} / {objections.length}
              </span>
              <span className="px-3 py-1 rounded-lg bg-sticky-yellow border-2 border-ink text-xs sm:text-sm font-black text-ink">
                必要根拠パネル：{requiredCount} 枚
              </span>
            </div>

            {/* 🎯 今まさにツッコまれている「あなたの提案方針」を主役表示 */}
            {proposalEvaluation && (() => {
              const targetedSlots = proposalEvaluation.slotResults.filter((r) =>
                targetedSlotIds.has(r.slotId)
              );
              const displaySlots =
                targetedSlots.length > 0
                  ? targetedSlots
                  : proposalEvaluation.slotResults.slice(0, 1);
              if (displaySlots.length === 0) return null;
              return (
                <div className="rounded-xl border-2 border-ink bg-sticky-yellow/35 p-3 space-y-1.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-accent-primary" />
                    <span>このラウンドで守る「あなたの提案方針」</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {displaySlots.map((slotRes) => {
                      const ch = chapterBySlotId[slotRes.slotId];
                      return (
                        <div
                          key={slotRes.slotId}
                          className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-ink bg-board-surface text-xs sm:text-sm font-black text-ink"
                        >
                          <span className="font-mono text-ink-muted">
                            {ch ? `第${ch.chapterNumber}章` : slotRes.slotId}
                          </span>
                          <span>「{slotRes.optionTitle ?? '未選択'}」</span>
                          {slotRes.hasEvidenceBacking === false ? (
                            <span className="px-1.5 py-0.5 rounded bg-sticky-rose border border-ink text-[10px] font-black">
                              ⚠ 裏付け未確認
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-sticky-mint border border-ink text-[10px] font-black">
                              🟢 現場裏付けあり
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* ① 決裁者の最初の反論（判定後も消さず最上部に残す） */}
            <StepBadge
              no="①"
              label={`${speaker?.name ?? '決裁者'}の反論（相手の前提）`}
            />
            <div className="bg-board-bg border-2 border-ink rounded-2xl p-4 sm:p-5 text-base sm:text-lg font-extrabold text-ink leading-relaxed shadow-pop-sm">
              <TypewriterText
                key={`arg-${currentObjection.id}`}
                text={currentObjection.argument}
                speed={settings.textSpeed}
                muted={settings.muted}
                speakerPitch={speaker ? ROLE_PITCH[speaker.role] : 0.9}
                onComplete={() => setIsTyping(false)}
              />
            </div>

            {/* 思考ヒントトグル */}
            {!currentResult && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setShowHint((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-board-subtle border border-ink/30 text-xs sm:text-sm font-extrabold text-ink hover:bg-sticky-yellow/40 transition-colors"
                >
                  <Lightbulb className="w-4 h-4 text-accent-secondary" />
                  <span>{showHint ? '思考ヒントを隠す' : '思考ヒントを見る'}</span>
                </button>

                <AnimatePresence>
                  {showHint && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="sticky-note bg-sticky-yellow/60 p-3.5 text-sm font-bold text-ink space-y-2">
                        <div className="flex items-start gap-2">
                          <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            <GlossaryText text={currentObjection.weaknessHint} />
                          </span>
                        </div>
                        {targetedWeakSlots.length > 0 && (
                          <div className="flex items-start gap-2 pt-2 border-t border-dashed border-ink/25 text-red-800">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                              関連する提案の弱点：
                              {targetedWeakSlots.map((r) => (
                                <span key={r.slotId} className="ml-1">
                                  「{r.optionTitle}」
                                  {r.grade === 'risky'
                                    ? '（リスクを含む提案）'
                                    : '（根拠未確認の提案）'}
                                </span>
                              ))}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* 判定結果パネル */}
            <AnimatePresence>
              {currentResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl border-2 border-ink p-4 space-y-3 shadow-pop-sm ${
                    currentResult.outcome === 'perfect'
                      ? 'bg-sticky-mint/60'
                      : currentResult.outcome === 'partial'
                        ? 'bg-sticky-yellow/60'
                        : 'bg-sticky-rose/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-black text-base text-ink">
                      {currentResult.outcome === 'perfect' ? (
                        <>
                          <ShieldCheck className="w-5 h-5 text-accent-success" />
                          <span>論破成功！完璧な根拠つきつけ！</span>
                        </>
                      ) : currentResult.outcome === 'partial' ? (
                        <>
                          <AlertTriangle className="w-5 h-5 text-accent-warning" />
                          <span>部分納得！あと1枚根拠が欲しかった…</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-5 h-5 text-accent-danger" />
                          <span>反論を突破できず…！</span>
                        </>
                      )}
                      {currentResult.cutInText && (
                        <span className="px-2.5 py-0.5 rounded-full bg-sticky-yellow border-2 border-ink text-xs font-black text-ink">
                          {currentResult.cutInText}
                        </span>
                      )}
                    </div>
                    <span className="px-3 py-0.5 rounded-full bg-board-surface border-2 border-ink font-mono text-xs sm:text-sm font-black">
                      信頼 {currentResult.trustDelta >= 0 ? '+' : ''}
                      {currentResult.trustDelta}
                    </span>
                  </div>

                  {/* ② あなたが提示した根拠（FDEアバターの切り返し＋根拠カード） */}
                  <div className="space-y-2">
                    <StepBadge no="②" label="あなた（FDE）の切り返し＆提示根拠" />
                    <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-sticky-sky/35 px-3 py-2">
                      <FdePlayerAvatar
                        expression={
                          currentResult.outcome === 'perfect'
                            ? 'excited'
                            : currentResult.outcome === 'partial'
                              ? 'thinking'
                              : 'sweating'
                        }
                        size="sm"
                      />
                      <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                        {currentResult.selectedPanelIds.length > 0
                          ? `「そのご懸念については、現場のヒアリングで発掘したこの事実（${currentResult.selectedPanelIds
                              .map((pid) => scenario.panels.find((p) => p.id === pid)?.code)
                              .filter(Boolean)
                              .join('・')}）が根拠になります！」`
                          : '「まずはこの提案方針で進めさせてください！」'}
                      </p>
                    </div>
                    {currentResult.selectedPanelIds.length > 0 ? (
                      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                        {currentResult.selectedPanelIds.map((pid) => {
                          const p = scenario.panels.find((item) => item.id === pid);
                          if (!p) return null;
                          const isCounter = counterPanelSet.has(pid);
                          return (
                            <li
                              key={pid}
                              className={`rounded-xl border-2 p-2.5 bg-board-surface space-y-0.5 ${
                                isCounter ? 'border-accent-success' : 'border-ink/40'
                              }`}
                            >
                              <div className="text-xs sm:text-sm font-black text-ink">
                                [{p.code}] <GlossaryText text={p.title} oncePerBlock />
                              </div>
                              <p className="text-xs font-bold text-ink-muted leading-relaxed">
                                <GlossaryText text={p.summary} oncePerBlock />
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-xs sm:text-sm font-bold text-ink-muted">
                        （根拠パネルを提示せずに押し切りました）
                      </p>
                    )}
                  </div>

                  {/* ③ 決裁者の返答リアクション */}
                  <div className="space-y-1.5">
                    <StepBadge no="③" label={`${speaker?.name ?? '決裁者'}の返答`} />
                    <p className="text-sm sm:text-base font-bold text-ink bg-board-surface/90 rounded-xl border border-ink/20 p-3.5 leading-relaxed">
                      「<GlossaryText text={currentResult.responseDialogue} />」
                    </p>
                  </div>

                  {/* FDE振り返りコーチングボックス（次へボタンを押すまで消さない） */}
                  <StepBadge no="④" label="FDE振り返りコーチング" />
                  <div
                    className={`rounded-xl border-2 overflow-hidden ${
                      currentResult.outcome === 'perfect'
                        ? 'border-accent-success'
                        : currentResult.outcome === 'partial'
                          ? 'border-accent-warning'
                          : 'border-accent-danger'
                    }`}
                  >
                    <div
                      className={`px-3 py-1.5 text-xs sm:text-sm font-black ${
                        currentResult.outcome === 'perfect'
                          ? 'bg-accent-success text-white'
                          : currentResult.outcome === 'partial'
                            ? 'bg-sticky-yellow text-ink'
                            : 'bg-gradient-to-r from-accent-danger to-orange-500 text-white'
                      }`}
                    >
                      {currentResult.outcome === 'perfect'
                        ? '💡 FDEナイス論破ポイント'
                        : currentResult.outcome === 'partial'
                          ? '💡 あと一歩！'
                          : '⚠️ なぜ刺さらなかったか＆本来押さえるべき論点'}
                    </div>
                    <p className="px-3.5 py-3 bg-board-surface text-sm font-bold text-ink leading-relaxed">
                      <GlossaryText text={currentResult.coachingFeedback} />
                    </p>
                  </div>

                  {currentResult.outcome !== 'perfect' && (
                    <div className="text-xs sm:text-sm font-bold text-ink/90 flex items-start gap-1.5 bg-board-surface/60 rounded-xl border border-ink/15 p-2.5">
                      <Lightbulb className="w-4 h-4 shrink-0 text-accent-warning mt-0.5" />
                      <span>
                        振り返りヒント：
                        <GlossaryText text={currentObjection.weaknessHint} />
                      </span>
                    </div>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-pop px-6 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm sm:text-base text-ink inline-flex items-center gap-2"
                    >
                      <span>
                        {isLastRound ? '結果を見る（最終評価レポートへ）' : '次の反論へ進む'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 根拠パネル選択エリア */}
      {!currentResult && (
        <section className="card-pop bg-board-manila p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-black text-ink flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-primary" />
                <span>
                  ヒアリングで発掘した証拠（{unlockedPanels.length}/{scenario.panels.length}枚）から {requiredCount} 枚選んで提案を守れ！
                </span>
              </h2>
              <p className="text-xs sm:text-sm font-bold text-ink/85 mt-0.5">
                選択中：{selectedPanelIds.length} / {requiredCount} 枚
                {unrevealedPanels.length > 0 && (
                  <span className="ml-2 text-ink-muted font-bold">
                    （未発掘の証拠が {unrevealedPanels.length} 枚あるため、下のロック枠は今回使えません）
                  </span>
                )}
                {unlockedPanels.length < requiredCount && (
                  <span className="ml-2 text-accent-danger font-black">
                    ※手持ちの確定パネル不足！ある分で押し切ろう
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={handlePresentEvidence}
              className="btn-pop px-6 py-3 rounded-xl bg-sticky-yellow disabled:opacity-45 disabled:cursor-not-allowed font-black text-base text-ink inline-flex items-center gap-2"
            >
              <Gavel className="w-5 h-5" />
              <span>
                {unlockedPanels.length < requiredCount
                  ? '根拠不足のまま押し切る！'
                  : '根拠をつきつける！'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {unlockedPanels.map((panel) => {
              const pickIndex = selectedPanelIds.indexOf(panel.id);
              const isSelected = pickIndex !== -1;
              const usedTag = usedRoundByPanelId[panel.id];
              return (
                <RequirementPanelCard
                  key={panel.id}
                  panel={panel}
                  state="unlocked"
                  compact
                  selectable
                  selected={isSelected}
                  badgeText={
                    isSelected
                      ? `根拠 #${pickIndex + 1}`
                      : usedTag
                        ? `${usedTag}で使用済`
                        : undefined
                  }
                  onClick={() => handleTogglePanel(panel.id)}
                />
              );
            })}
            {unrevealedPanels.map((panel) => {
              const st = hearing.panelStates[panel.id] ?? 'locked';
              return (
                <div
                  key={panel.id}
                  className="rounded-xl border-2 border-dashed border-ink/35 bg-board-subtle/75 p-3 flex flex-col justify-between gap-1.5 opacity-75 select-none"
                  title="ヒアリングで確定（unlocked）できなかったため、今回のプレゼンでは提示できません"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] font-black px-1.5 py-0.5 rounded bg-board-surface border border-ink/40 text-ink-muted">
                      {panel.code}
                    </span>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-ink/10 text-ink-muted">
                      {st === 'hinted' ? '🔒 輪郭のみ（未確定）' : '🔒 ヒアリング未発掘'}
                    </span>
                  </div>
                  <div className="text-xs font-extrabold text-ink-muted leading-snug">
                    {st === 'hinted' ? panel.hintText : panel.fogTitle}
                  </div>
                  <div className="text-[10px] font-bold text-ink-muted/80">
                    ※ヒアリングで確定すると武器として提示できます
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
