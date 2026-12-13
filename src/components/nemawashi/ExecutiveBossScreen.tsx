import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import type { NemawashiDecision } from '@/types';

const DECISION_STAMP: Record<
  NemawashiDecision,
  { label: string; color: string }
> = {
  approved: { label: '🎉 承認', color: 'text-accent-success border-accent-success' },
  limited_pilot: { label: '🟢 限定検証', color: 'text-emerald-600 border-emerald-600' },
  investigation: { label: '🟡 追加調査', color: 'text-amber-600 border-amber-600' },
  hold: { label: '🔴 保留', color: 'text-red-600 border-red-600' },
};

/** 最終決裁会議のあとのリザルト: 決裁スタンプ → 因果1点の振り返り → 10秒応用ミニ問題 */
export function ExecutiveBossScreen() {
  const summary = useGameStore((s) => s.nemawashiSummary);
  const evalResult = useGameStore((s) => s.result);
  const retry = useGameStore((s) => s.retryCurrentScenario);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const [quizPick, setQuizPick] = useState<string | null>(null);

  const hasSummary = Boolean(summary);
  useEffect(() => {
    if (!hasSummary) return;
    const t = window.setTimeout(() => sfx.playStamp(), 350);
  return () => window.clearTimeout(t);
  }, [hasSummary]);

  if (!summary) return null;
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

export default ExecutiveBossScreen;
