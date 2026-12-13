import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store';
import { SCENARIOS_BY_ID } from '@/data';
import { sfx } from '@/audio/sfx';
import { RankSlotReveal } from '@/components/common';
import { useTypewriter } from '@/hooks/useTypewriter';
import type { NemawashiDecision } from '@/types';
import { AgreementSheet } from './AgreementSheet';

const DECISION_STAMP: Record<
  NemawashiDecision,
  { label: string; color: string; comment: string }
> = {
  approved: {
    label: '🎉 承認',
    color: 'text-accent-success border-accent-success',
    comment: '筋が通っている。この内容で進めてくれ。',
  },
  limited_pilot: {
    label: '🟢 限定検証',
    color: 'text-emerald-600 border-emerald-600',
    comment: 'まずは範囲を絞って検証しよう。結果を見て判断する。',
  },
  investigation: {
    label: '🟡 追加調査',
    color: 'text-amber-600 border-amber-600',
    comment: '未確認の点を先に調べてくれ。結果次第で決める。',
  },
  hold: {
    label: '🔴 保留',
    color: 'text-red-600 border-red-600',
    comment: '今回は保留だ。根拠を固めて出直してくれ。',
  },
};

const RANK_BG: Record<string, string> = {
  S: 'bg-sticky-yellow',
  A: 'bg-sticky-mint',
  B: 'bg-sticky-sky',
  C: 'bg-sticky-rose/70',
  F: 'bg-slate-200',
};

const STAMP_DELAY_MS = 150;
const STAGE1_MS = 800;
const STAGE2_MS = 1400;
const STAGE2_TO_3_MS = 450;

type Stage = 1 | 2 | 3;

/** 最終決裁会議のあとのリザルト: ①決裁者コメント＋決裁スタンプ → ②スコアカウントアップ＋ランクスロット → ③合意書・因果・ミニ問題 */
export function ExecutiveBossScreen() {
  const summary = useGameStore((s) => s.nemawashiSummary);
  const evalResult = useGameStore((s) => s.result);
  const scenarioId = useGameStore((s) => s.selectedScenarioId);
  const retry = useGameStore((s) => s.retryCurrentScenario);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const [quizPick, setQuizPick] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>(1);
  const [stampShown, setStampShown] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [score, setScore] = useState(0);

  const scenario = scenarioId ? SCENARIOS_BY_ID[scenarioId] : undefined;
  const executive = scenario?.characters.find(
    (c) => c.id === scenario.nemawashi?.executiveCharacterId
  );
  const stamp = summary ? DECISION_STAMP[summary.decision] : undefined;
  const comment = stamp ? `${executive ? `${executive.name}「` : '「'}${stamp.comment}」` : '';
  const typed = useTypewriter(comment, { instant: skipped, pitch: 0.8 });

  const hasSummary = Boolean(summary);
  const finalScore = summary?.score ?? 0;

  // Stage 1: コメントを送り終えたら決裁スタンプ → 一定時間後に Stage 2
  useEffect(() => {
    if (!hasSummary || skipped || stage !== 1 || !typed.done) return;
    const t1 = window.setTimeout(() => {
      setStampShown(true);
      sfx.playStamp();
    }, STAMP_DELAY_MS);
    const t2 = window.setTimeout(() => setStage(2), STAMP_DELAY_MS + STAGE1_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [hasSummary, skipped, stage, typed.done]);

  // Stage 2: スコアのカウントアップ（ランクスロットと同じ時間で止まる）
  useEffect(() => {
    if (stage !== 2 || skipped) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / STAGE2_MS, 1);
      setScore(Math.round(finalScore * (1 - (1 - p) ** 2)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stage, skipped, finalScore]);

  const stage3Timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(stage3Timer.current), []);

  const skipAll = () => {
    window.clearTimeout(stage3Timer.current);
    setSkipped(true);
    setStampShown(true);
    setScore(finalScore);
    setStage(3);
  };

  if (!summary || !stamp) return null;
  const stageAtLeast = (n: Stage) => skipped || stage >= n;
  const quiz = summary.transferQuiz;
  const picked = quiz.choices.find((c) => c.id === quizPick);
  return (
    <div className="p-3 sm:p-4 flex flex-col gap-3 lg:h-full lg:overflow-y-auto">
      {!(skipped || stage === 3) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              skipAll();
            }}
            className="btn-pop px-3 py-1 rounded-lg bg-white text-xs font-black"
          >
            ⏭ 演出スキップ
          </button>
        </div>
      )}

      {/* Stage 1: 決裁者の最終コメント → 決裁スタンプ */}
      <div className="card-pop-sm p-4 flex flex-col items-center gap-3">
        <div
          className="w-full text-center text-base sm:text-lg font-black min-h-[1.8em]"
          onClick={() => !typed.done && typed.skip()}
        >
          {typed.shown}
        </div>
        <div className="min-h-[84px] flex items-center justify-center">
          {stampShown && (
            <motion.div
              initial={skipped ? false : { scale: 3, rotate: -40, opacity: 0 }}
              animate={{ scale: 1, rotate: -8, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 12 }}
              className={`px-6 py-3 rounded-xl border-[6px] font-black text-4xl bg-white ${stamp.color}`}
            >
              {stamp.label}
            </motion.div>
          )}
        </div>
      </div>

      {/* Stage 2: スコアカウントアップ＋ランクスロット */}
      {stageAtLeast(2) && (
        <motion.div
          initial={skipped ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-pop-sm p-4 flex flex-wrap items-center gap-5 justify-center"
        >
          <RankSlotReveal
            rank={summary.rank}
            durationMs={STAGE2_MS}
            skip={skipped}
            className={RANK_BG[summary.rank] ?? 'bg-white'}
            onSettled={() => {
              if (skipped) return;
              stage3Timer.current = window.setTimeout(() => setStage(3), STAGE2_TO_3_MS);
            }}
          />
          <div className="text-center">
            <div className="text-xs font-black text-ink/70">総合スコア</div>
            <div className="text-5xl font-black leading-none tabular-nums">
              {score}
              <span className="text-lg"> 点</span>
            </div>
            <div className="mt-1 text-xs font-bold text-ink/70">
              🤝 味方 {summary.alliedCount}人 ／ 🛟 助け舟で完全突破 {summary.comboCount}回
              {evalResult ? ` ／ +${evalResult.expGained} EXP` : ''}
            </div>
          </div>
        </motion.div>
      )}

      {/* Stage 3: 合意書 → 因果 → ミニ問題 が順にフェードイン */}
      {stageAtLeast(3) && (
        <>
          <motion.div
            initial={skipped ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <AgreementSheet agreements={summary.agreements} compact />
          </motion.div>

          <motion.div
            initial={skipped ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 0.5 }}
          >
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
          </motion.div>

          <motion.div
            initial={skipped ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 1.0 }}
          >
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
          </motion.div>

          <motion.div
            initial={skipped ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 1.4 }}
          >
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
          </motion.div>
        </>
      )}
    </div>
  );
}

export default ExecutiveBossScreen;
