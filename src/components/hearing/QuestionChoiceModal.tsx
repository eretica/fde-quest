import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Target, X } from 'lucide-react';
import {
  shuffleOptionsDeterministic,
  shuffleQuestionChoicesForDisplay,
  wrapDialogueQuote,
} from '@/engine';
import { sfx } from '@/audio/sfx';
import { useTypewriter } from '@/hooks/useTypewriter';
import { SUMMARIZE_CARD_IDS } from '@/data/commonCards';
import { GlossaryText } from '@/components/common';
import type { QuestionChoice, SkillCard } from '@/types';

const LABELS = ['A', 'B', 'C', 'D'] as const;

/** △後の危機回避演出: 投げた！(0.35s) → マズった！(0.45s) → 危機回避モード（言い直し2択） */
type RecoveryPhase = 'thrown' | 'oops' | 'crisis';
const THROWN_MS = 350;
const OOPS_MS = 450;
/** 結果フラッシュを見せてから確定する時間（クリックで短縮） */
const RESULT_FLASH_MS = 800;

const OOPS_FACES: Record<string, { emoji: string; label: string }> = {
  sweating: { emoji: '😰', label: '冷や汗…' },
  guarded: { emoji: '🤨', label: '警戒…' },
  angry: { emoji: '😠', label: '硬化…' },
};

export interface QuestionChoiceModalProps {
  /** 選択待ちの勝負どころ。null で非表示 */
  pending: {
    card: SkillCard;
    statementId: string;
    targetId: string;
    phrase: string;
    choices: QuestionChoice[];
  } | null;
  /** シャッフル用の決定論シード要素（hearing.turn） */
  turn: number;
  /** △で言い直しリカバリーを経た場合は recoveryChoiceId も渡す */
  onChoose: (choice: QuestionChoice, recoveryChoiceId?: string) => void;
  /** Esc／「選び直す」。選択状態は維持したままモーダルだけ閉じる */
  onCancel: () => void;
}

/**
 * 🎯 勝負どころ：カード投擲の直前に出す「具体的にどう切り出す？」3択。
 * 答えバレ防止のため grade／星／色分けは一切出さず、完全にフラットなボタンで並べる。
 */
export function QuestionChoiceModal({ pending, turn, onChoose, onCancel }: QuestionChoiceModalProps) {
  const ordered = useMemo(() => {
    if (!pending) return [];
    const seed =
      turn * 131 +
      pending.statementId.length * 17 +
      pending.targetId.length * 7 +
      pending.card.id.length;
    return shuffleQuestionChoicesForDisplay(
      pending.choices,
      `${pending.statementId}:${pending.targetId}:${pending.card.id}:${seed}`
    );
  }, [pending, turn]);

  const open = Boolean(pending);

  // △（ok）を選んだ後の「言い直し」ステップ。相手の反応を見た後なので、キャンセルで巻き戻せないようにする
  const [recovering, setRecovering] = useState<QuestionChoice | null>(null);
  useEffect(() => {
    if (!pending) setRecovering(null);
  }, [pending]);

  const recoveryOrdered = useMemo(() => {
    if (!pending || !recovering?.recoveryChoices) return [];
    return shuffleOptionsDeterministic(
      recovering.recoveryChoices,
      pending.statementId,
      `recovery:${pending.targetId}:${recovering.id}:${turn}`
    );
  }, [pending, recovering, turn]);

  const [phase, setPhase] = useState<RecoveryPhase>('crisis');
  const [recoverResult, setRecoverResult] = useState<'success' | 'fail' | null>(null);
  const timersRef = useRef<number[]>([]);
  const finishRef = useRef<(() => void) | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);
  useEffect(() => {
    if (!pending) {
      clearTimers();
      finishRef.current = null;
      setRecoverResult(null);
    }
  }, [pending, clearTimers]);

  const oopsFace = OOPS_FACES[recovering?.expressionOverride ?? ''] ?? OOPS_FACES.sweating!;
  const reactionText = recovering && phase !== 'thrown' ? wrapDialogueQuote(recovering.dialogueOverride ?? '') : '';
  const reaction = useTypewriter(reactionText, { muted: phase !== 'crisis' });

  /** 演出をスキップして言い直し2択をすぐ出す */
  const skipToCrisis = () => {
    if (phase === 'crisis') return;
    clearTimers();
    setPhase('crisis');
  };

  const handleChoose = (choice: QuestionChoice) => {
    if (choice.grade === 'ok' && choice.recoveryChoices && choice.recoveryChoices.length > 0) {
      clearTimers();
      setRecovering(choice);
      setPhase('thrown');
      sfx.playCardPlay();
      timersRef.current = [
        window.setTimeout(() => {
          setPhase('oops');
          sfx.playRecoveryAlert();
        }, THROWN_MS),
        window.setTimeout(() => setPhase('crisis'), THROWN_MS + OOPS_MS),
      ];
      return;
    }
    onChoose(choice);
  };

  const handleRecover = (recoveryId: string) => {
    if (!recovering || recoverResult) return;
    const picked = recovering.recoveryChoices?.find((r) => r.id === recoveryId);
    const base = recovering;
    const finish = () => {
      clearTimers();
      finishRef.current = null;
      onChoose(base, recoveryId);
    };
    if (picked?.isCorrect) sfx.playPanelUnlock();
    else sfx.playBadHit();
    setRecoverResult(picked?.isCorrect ? 'success' : 'fail');
    finishRef.current = finish;
    timersRef.current = [window.setTimeout(finish, RESULT_FLASH_MS)];
  };

  useEffect(() => {
    if (!open) return;
    sfx.playModalPop();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (recovering) {
        if (phase !== 'crisis') {
          if (['1', '2', 'Enter', ' '].includes(e.key)) {
            e.preventDefault();
            skipToCrisis();
          }
          return;
        }
        const ridx = ['1', '2'].indexOf(e.key);
        if (ridx >= 0 && recoveryOrdered[ridx] && !recoverResult) {
          e.preventDefault();
          handleRecover(recoveryOrdered[ridx].id);
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        sfx.playClick();
        onCancel();
        return;
      }
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx >= 0 && ordered[idx]) {
        e.preventDefault();
        handleChoose(ordered[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ordered, recovering, recoveryOrdered, onChoose, onCancel, phase, recoverResult]);

  return (
    <AnimatePresence>
      {pending && (
        <motion.div
          key="question-choice-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={recovering ? undefined : onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="聞き方の選択"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              x: recovering && phase === 'oops' ? [0, -12, 11, -8, 6, -3, 0] : 0,
            }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={
              recovering && phase === 'oops'
                ? { x: { duration: 0.42, ease: 'easeOut' } }
                : { type: 'spring', stiffness: 360, damping: 26 }
            }
            onClick={(e) => {
              e.stopPropagation();
              if (recoverResult) finishRef.current?.();
              else if (recovering) skipToCrisis();
            }}
            style={
              recovering && phase !== 'thrown'
                ? { borderColor: '#EA580C', backgroundColor: '#FFF7ED', boxShadow: '5px 6px 0px #C2410C' }
                : undefined
            }
            className="card-pop relative w-full max-w-2xl bg-board-surface p-4 sm:p-5 space-y-3"
          >
            {recoverResult && (
              <motion.div
                key={recoverResult}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                className={`absolute inset-0 z-20 flex items-center justify-center rounded-[inherit] backdrop-blur-[1px] ${
                  recoverResult === 'success' ? 'bg-emerald-100/85' : 'bg-rose-100/85'
                }`}
              >
                <motion.div
                  animate={
                    recoverResult === 'success'
                      ? { rotate: [-3, 2, -1, 0] }
                      : { x: [0, -9, 8, -6, 4, 0] }
                  }
                  transition={{ duration: 0.4 }}
                  className={`rounded-2xl border-4 border-ink px-5 py-3 font-display text-xl sm:text-2xl font-black text-ink shadow-pop ${
                    recoverResult === 'success' ? 'bg-sticky-mint' : 'bg-sticky-rose'
                  }`}
                >
                  {recoverResult === 'success' ? '🔄 危機回避・軌道修正成功！' : '💦 立て直しならず…'}
                </motion.div>
              </motion.div>
            )}
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-base sm:text-lg font-black text-ink flex items-center gap-2">
                <Target className="w-5 h-5 text-accent-primary shrink-0" strokeWidth={2.6} />
                <span>
                  {SUMMARIZE_CARD_IDS.includes(pending.card.id)
                    ? '🤝 勝負どころ！ どの前提で合意を握る？'
                    : '🎯 勝負どころ！ 具体的にどう切り出す？'}
                </span>
              </h2>
              {!recovering && (
              <button
                type="button"
                aria-label="閉じる"
                onClick={() => {
                  sfx.playClick();
                  onCancel();
                }}
                className="shrink-0 rounded-md border-2 border-ink bg-board-subtle p-1 text-ink"
              >
                <X className="w-4 h-4" />
              </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold text-ink">
              <span className="px-2 py-0.5 rounded-lg border-2 border-ink bg-sticky-yellow font-black">
                {pending.card.name}
              </span>
              <span className="text-ink-muted">→</span>
              <span className="px-2 py-0.5 rounded-lg border-2 border-ink bg-board-subtle break-words">
                {wrapDialogueQuote(pending.phrase)}
              </span>
            </div>

            {recovering ? (
              <div className="space-y-3">
                {phase === 'crisis' && (
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0.3, y: -14 }}
                    animate={{ opacity: 1, scaleX: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 16 }}
                    className="rounded-xl border-[3px] border-ink bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400 px-3 py-2 text-center shadow-pop-sm"
                  >
                    <div className="text-xs font-black tracking-wider text-ink">⚠️ 危機回避モード突入！</div>
                    <div className="text-sm sm:text-base font-black text-ink">
                      ⚡ 空気がピリついた！ 言い直して立て直せ！（危機回避チャンス）
                    </div>
                  </motion.div>
                )}

                {/* ① 投げた！：選んだ発言がポンッと出る */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.5, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 17 }}
                  className="rounded-xl border-2 border-accent-primary bg-sticky-sky/40 px-3 py-2 shadow-[0_0_14px_3px_rgba(37,99,235,0.35)]"
                >
                  <div className="text-xs font-black text-accent-primary mb-0.5">💬 あなたの発言</div>
                  <p className="text-sm font-bold leading-relaxed text-ink break-words">
                    {wrapDialogueQuote(recovering.utterance)}
                  </p>
                </motion.div>

                {/* ② マズった！：相手の表情が曇り、反応がタイプライターで出る */}
                {phase !== 'thrown' && (
                  <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="flex items-start gap-2.5"
                  >
                    <motion.div
                      initial={{ scale: 1.5, rotate: -12 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 14 }}
                      className="shrink-0 flex flex-col items-center justify-center w-14 h-14 rounded-xl border-2 border-ink bg-sticky-yellow text-2xl shadow-pop-sm"
                      aria-hidden="true"
                    >
                      {oopsFace.emoji}
                      <span className="text-[9px] font-black leading-none text-ink">{oopsFace.label}</span>
                    </motion.div>
                    <div className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-board-subtle px-3 py-2">
                      <p className="text-sm font-bold leading-relaxed text-ink break-words">
                        {reaction.shown}
                        {!reaction.done && <span className="animate-pulse">▌</span>}
                      </p>
                    </div>
                  </motion.div>
                )}

                {phase === 'crisis' && (
                  <>
                    <div className="flex items-center gap-2 text-sm font-black text-ink">
                      <RefreshCw className="w-4 h-4 text-accent-primary shrink-0" strokeWidth={2.6} />
                      <span>🔄 言い直し2択</span>
                    </div>
                    <div className="space-y-2">
                      {recoveryOrdered.map((r, idx) => (
                        <motion.button
                          key={r.id}
                          type="button"
                          initial={{ opacity: 0, x: 48 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ type: 'spring', stiffness: 460, damping: 20, delay: 0.15 + idx * 0.22 }}
                          onAnimationStart={() => sfx.playClick()}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRecover(r.id);
                          }}
                          className="btn-pop w-full flex items-start gap-3 rounded-xl border-2 border-ink bg-board-surface px-3 py-2.5 text-left"
                        >
                          <span className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-ink bg-board-subtle font-mono text-sm font-black text-ink">
                            {LABELS[idx]}
                          </span>
                          <span className="min-w-0 flex-1 text-sm font-bold leading-relaxed text-ink break-words">
                            <GlossaryText text={wrapDialogueQuote(r.utterance)} />
                          </span>
                          <span className="hidden sm:inline shrink-0 font-mono text-[10px] font-bold text-ink-muted">
                            [{idx + 1}]
                          </span>
                        </motion.button>
                      ))}
                    </div>
                    <p className="text-xs font-bold text-ink-muted">1〜2キーでも選べます ／ 言い直しは1回だけ（AP消費なし）</p>
                  </>
                )}
                {phase !== 'crisis' && (
                  <p className="text-xs font-bold text-ink-muted text-right">クリックでスキップ</p>
                )}
              </div>
            ) : (
              <>
            <div className="space-y-2">
              {ordered.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => handleChoose(choice)}
                  className="btn-pop w-full flex items-start gap-3 rounded-xl border-2 border-ink bg-board-surface px-3 py-2.5 text-left"
                >
                  <span className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-ink bg-board-subtle font-mono text-sm font-black text-ink">
                    {LABELS[idx]}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-bold leading-relaxed text-ink break-words">
                    <GlossaryText text={wrapDialogueQuote(choice.utterance)} />
                  </span>
                  <span className="hidden sm:inline shrink-0 font-mono text-[10px] font-bold text-ink-muted">
                    [{idx + 1}]
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs font-bold text-ink-muted">
              <span>1〜3キーでも選べます ／ Escでキャンセル</span>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onCancel();
                }}
                className="px-3 py-1 rounded-lg border-2 border-ink bg-board-subtle text-xs font-black text-ink"
              >
                選び直す
              </button>
            </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
