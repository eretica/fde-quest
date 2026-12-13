import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flame } from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import { MAX_EXECUTIVE_EVIDENCE, shuffleOptionsDeterministic } from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar } from '@/components/common';
import type {
  ExecutiveAnswerResult,
  ExecutiveGrade,
  Expression,
  NemawashiDecision,
} from '@/types';

const GRADE_EXPRESSION: Record<ExecutiveGrade, Expression> = {
  perfect: 'impressed',
  good: 'neutral',
  conditional_pass: 'guarded',
  fail: 'angry',
};

const DECISION_STAMP: Record<
  NemawashiDecision,
  { label: string; color: string }
> = {
  approved: { label: '🎉 承認', color: 'text-accent-success border-accent-success' },
  limited_pilot: { label: '🟢 限定検証', color: 'text-emerald-600 border-emerald-600' },
  investigation: { label: '🟡 追加調査', color: 'text-amber-600 border-amber-600' },
  hold: { label: '🔴 保留', color: 'text-red-600 border-red-600' },
};

const THEME_LABEL = {
  investment: 'Q1 投資',
  execution: 'Q2 実行',
  governance: 'Q3 ガバナンス',
} as const;

export function ExecutiveBossScreen() {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const nemawashi = useGameStore((s) => s.nemawashi);
  const summary = useGameStore((s) => s.nemawashiSummary);
  const evalResult = useGameStore((s) => s.result);
  const submit = useGameStore((s) => s.submitExecutiveAnswer);
  const retry = useGameStore((s) => s.retryCurrentScenario);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const scenario = selectedScenarioId
    ? SCENARIOS_BY_ID[selectedScenarioId]
    : undefined;
  const config = scenario?.nemawashi;

  const [policyId, setPolicyId] = useState<string | null>(null);
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<ExecutiveAnswerResult | null>(null);
  const [quizPick, setQuizPick] = useState<string | null>(null);
  const [comboFlash, setComboFlash] = useState(false);

  const answeredCount = nemawashi?.executiveResults.length ?? 0;
  const showFinal = Boolean(summary) && !lastResult;

  const stampKey = showFinal ? 'stamp' : 'none';
  useEffect(() => {
    if (stampKey !== 'stamp') return;
    const t = window.setTimeout(() => sfx.playStamp(), 350);
    return () => window.clearTimeout(t);
  }, [stampKey]);

  const question = config?.executiveQuestions[
    Math.min(answeredCount, (config?.executiveQuestions.length ?? 1) - 1)
  ];
  const policies = useMemo(
    () =>
      scenario && question
        ? shuffleOptionsDeterministic(question.policies, scenario.id, question.id)
        : [],
    [scenario, question]
  );

  if (!scenario || !config || !nemawashi || !question) return null;

  const executive = scenario.characters.find(
    (c) => c.id === config.executiveCharacterId
  );
  const allies = config.stakeholders
    .filter((s) => nemawashi.stakeholderStates[s.id] === 'allied')
    .map((s) => scenario.characters.find((c) => c.id === s.characterId))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const comboAlly = lastResult?.comboAllyCharacterId
    ? scenario.characters.find((c) => c.id === lastResult.comboAllyCharacterId)
    : undefined;
  const comboPolicy = lastResult?.comboTriggered
    ? question.policies.find((p) => p.id === lastResult.policyId)
    : undefined;

  const unlockedPanels = scenario.panels.filter(
    (p) => nemawashi.panelStates[p.id] === 'unlocked'
  );
  const endorsementTitle = (id: string) =>
    config.stakeholders
      .flatMap((s) => s.approaches)
      .find((a) => a.endorsement?.id === id)?.endorsement?.title ?? id;

  const toggleEvidence = (id: string) => {
    sfx.playClick();
    setEvidenceIds((prev) => {
      if (prev.includes(id)) return prev.filter((e) => e !== id);
      if (prev.length >= MAX_EXECUTIVE_EVIDENCE) return prev;
      return [...prev, id];
    });
  };

  const handleSubmit = () => {
    if (!policyId || lastResult) return;
    sfx.playCardImpact();
    const result = submit(question.id, policyId, evidenceIds);
    if (!result) return;
    setLastResult(result);
    if (result.comboTriggered) {
      sfx.playPanelFanfare();
      setComboFlash(true);
      window.setTimeout(() => setComboFlash(false), 1800);
    } else if (result.grade === 'fail') {
      sfx.playBadHit();
    }
  };

  const handleNext = () => {
    sfx.playClick();
    setLastResult(null);
    setPolicyId(null);
    setEvidenceIds([]);
  };

  // ===== 最終リザルト＆学習デブリーフ =====
  if (showFinal && summary) {
    const stamp = DECISION_STAMP[summary.decision];
    const quiz = summary.transferQuiz;
    const picked = quiz.choices.find((c) => c.id === quizPick);
    return (
      <div className="p-3 sm:p-4 flex flex-col gap-3 lg:h-full lg:overflow-y-auto">
        <div className="card-pop-sm p-4 flex flex-wrap items-center gap-5 justify-center">
          <motion.div
            initial={{ scale: 3, rotate: -40, opacity: 0 }}
            animate={{ scale: 1, rotate: -8, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.3 }}
            className={`px-6 py-3 rounded-xl border-[6px] font-black text-4xl bg-white ${stamp.color}`}
          >
            {stamp.label}
          </motion.div>
          <div className="text-center">
            <div className="text-6xl font-black leading-none">{summary.rank}</div>
            <div className="text-sm font-black">総合スコア {summary.score} 点</div>
            <div className="text-xs font-bold text-ink/70">
              🤝 味方 {summary.alliedCount}人 ／ 🔥 合体技 {summary.comboCount}回
              {evalResult ? ` ／ +${evalResult.expGained} EXP` : ''}
            </div>
          </div>
        </div>

        <div className="card-pop-sm p-4 bg-sticky-yellow/40">
          <div className="text-xs font-black mb-1">🔎 今回もっとも重要だった因果</div>
          <div className="text-lg font-black mb-2">{summary.reflection.headline}</div>
          <dl className="grid gap-2 sm:grid-cols-3 text-sm">
            <div className="rounded-lg border-2 border-ink bg-white p-2">
              <dt className="text-xs font-black">📍 何が起きた</dt>
              <dd className="whitespace-pre-line">{summary.reflection.whatHappened}</dd>
            </div>
            <div className="rounded-lg border-2 border-ink bg-white p-2">
              <dt className="text-xs font-black">💡 より良い一手</dt>
              <dd>{summary.reflection.betterMove}</dd>
            </div>
            <div className="rounded-lg border-2 border-ink bg-white p-2">
              <dt className="text-xs font-black">✅ 効いたこと</dt>
              <dd>{summary.reflection.whatWorked}</dd>
            </div>
          </dl>
        </div>

        <div className="card-pop-sm p-4">
          <div className="text-xs font-black mb-1">🧠 10秒応用ミニ問題</div>
          <div className="font-bold mb-2">{quiz.prompt}</div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {quiz.choices.map((c) => {
              const on = quizPick === c.id;
              const tone = !quizPick
                ? 'bg-white'
                : c.isCorrect
                  ? 'bg-sticky-mint'
                  : on
                    ? 'bg-sticky-rose/70'
                    : 'bg-white opacity-70';
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={Boolean(quizPick)}
                  onClick={() => {
                    setQuizPick(c.id);
                    if (c.isCorrect) sfx.playObjectionSuccess();
                    else sfx.playBadHit();
                  }}
                  className={`text-left text-sm font-bold p-2 rounded-lg border-2 border-ink ${tone}`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          {picked && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 rounded-lg border-2 border-ink bg-sticky-yellow/50 p-2 text-sm font-bold"
            >
              {picked.isCorrect ? '⭕ 正解！ ' : '❌ おしい！ '}
              {picked.explanation}
            </motion.div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 justify-center pb-2">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              retry();
            }}
            className="btn-pop px-5 py-2 rounded-lg bg-sticky-yellow font-black text-sm"
          >
            🔄 もう一度挑戦
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              returnToTitle();
            }}
            className="btn-pop px-5 py-2 rounded-lg bg-board-surface font-black text-sm"
          >
            📋 案件ボードへ戻る
          </button>
        </div>
      </div>
    );
  }

  // ===== 決裁バトル =====
  const activePolicy = policies.find((p) => p.id === policyId);
  const isLast = answeredCount >= config.executiveQuestions.length - 1 || Boolean(summary);
  const execExpression: Expression = lastResult
    ? GRADE_EXPRESSION[lastResult.grade]
    : 'neutral';

  return (
    <div className="relative p-3 sm:p-4 flex flex-col gap-3 lg:h-full lg:overflow-y-auto">
      <header className="flex items-center gap-3 shrink-0">
        {executive && (
          <CharacterAvatar
            character={executive}
            expression={execExpression}
            size="lg"
            speaking
          />
        )}
        <div className="flex-1 min-w-0">
          <div className="text-xs font-black">🏛️ 社長決裁バトル</div>
          <div className="flex items-center gap-1.5 mt-1">
            {config.executiveQuestions.map((q, i) => (
              <span
                key={q.id}
                className={`w-3.5 h-3.5 rounded-full border-2 border-ink ${
                  i < answeredCount
                    ? 'bg-accent-success'
                    : i === answeredCount
                      ? 'bg-sticky-yellow animate-pulse'
                      : 'bg-white'
                }`}
              />
            ))}
            <span className="text-xs font-black ml-1">
              {THEME_LABEL[question.theme]}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-black hidden sm:inline">待機中の味方</span>
          {allies.length === 0 && (
            <span className="text-[11px] text-ink/60">（なし）</span>
          )}
          {allies.map((c) => (
            <CharacterAvatar key={c.id} character={c} expression="neutral" size="sm" />
          ))}
        </div>
      </header>

      <div className="rounded-xl border-2 border-ink bg-white px-4 py-3 font-bold">
        {lastResult ? (
          <>
            <div className="whitespace-pre-line">「{lastResult.dialogue}」</div>
            <div className="mt-1.5 text-xs font-bold text-ink/80">
              🧭 {lastResult.coaching}
            </div>
          </>
        ) : (
          <>「{question.questionText}」</>
        )}
      </div>

      <div className="grid gap-2 md:grid-cols-3">
        {policies.map((p) => {
          const on = policyId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              disabled={Boolean(lastResult)}
              onClick={() => {
                sfx.playClick();
                setPolicyId(p.id);
              }}
              className={`sticky-note text-left p-2.5 ${
                on ? 'bg-sticky-yellow -rotate-1 ring-2 ring-ink' : 'bg-white'
              } disabled:opacity-70`}
            >
              <div className="font-black text-sm">{p.label}</div>
              <div className="text-xs mt-0.5">{p.summary}</div>
            </button>
          );
        })}
      </div>

      {!lastResult ? (
        <>
          <div>
            <div className="text-xs font-black mb-1">
              🧾 根拠スロット {evidenceIds.length}/{MAX_EXECUTIVE_EVIDENCE}（事実とお墨付きから選ぶ）
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nemawashi.endorsements.map((e) => {
                const on = evidenceIds.includes(e.endorsementId);
                return (
                  <button
                    key={e.endorsementId}
                    type="button"
                    onClick={() => toggleEvidence(e.endorsementId)}
                    className={`sticky-note text-left text-xs font-bold px-2 py-1.5 max-w-[260px] border-amber-500 ${
                      on ? 'bg-sticky-yellow ring-2 ring-ink -rotate-1' : 'bg-amber-100'
                    }`}
                  >
                    🤝 {endorsementTitle(e.endorsementId)}
                    {e.conditional && ' (条件付き)'}
                  </button>
                );
              })}
              {unlockedPanels.map((p) => {
                const on = evidenceIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleEvidence(p.id)}
                    title={p.summary}
                    className={`sticky-note text-left text-xs font-bold px-2 py-1.5 max-w-[240px] ${
                      on ? 'bg-sticky-yellow ring-2 ring-ink -rotate-1' : 'bg-sticky-mint/60'
                    }`}
                  >
                    <span className="text-[10px] opacity-60 mr-1">{p.code}</span>
                    {p.title}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <button
              type="button"
              disabled={!activePolicy}
              onClick={handleSubmit}
              className="btn-pop px-5 py-2 rounded-lg bg-sticky-yellow disabled:opacity-50 font-black text-sm inline-flex items-center gap-1.5"
            >
              <Flame className="w-4 h-4" /> 🔥 社長へぶつける！
            </button>
          </div>
        </>
      ) : (
        <div>
          <button
            type="button"
            onClick={handleNext}
            className="btn-pop px-5 py-2 rounded-lg bg-sticky-yellow font-black text-sm inline-flex items-center gap-1.5"
          >
            {isLast ? '決裁結果を見る' : '次の問いへ'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <AnimatePresence>
        {comboFlash && (
          <motion.div
            key="combo"
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-amber-300/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {comboAlly && (
              <motion.div
                initial={{ x: '-70vw', rotate: -10 }}
                animate={{ x: 0, rotate: -3 }}
                transition={{ type: 'spring', stiffness: 220, damping: 15 }}
                className="flex items-center gap-4 p-4 rounded-2xl border-4 border-ink bg-white shadow-[6px_6px_0_#1F2430] max-w-[90vw]"
              >
                <CharacterAvatar character={comboAlly} expression="impressed" size="lg" speaking />
                <div>
                  <div className="text-xs font-black text-amber-600">🔥 合体技！</div>
                  <div className="font-black text-base sm:text-lg">
                    「{comboPolicy?.comboDialogue ?? '社長、私もこの案を支持します！'}」
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ExecutiveBossScreen;
