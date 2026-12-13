import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw, Target, X } from 'lucide-react';
import {
  shuffleOptionsDeterministic,
  shuffleQuestionChoicesForDisplay,
  wrapDialogueQuote,
} from '@/engine';
import { sfx } from '@/audio/sfx';
import { SUMMARIZE_CARD_IDS } from '@/data/commonCards';
import { GlossaryText } from '@/components/common';
import type { QuestionChoice, SkillCard } from '@/types';

const LABELS = ['A', 'B', 'C', 'D'] as const;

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

  const handleChoose = (choice: QuestionChoice) => {
    if (choice.grade === 'ok' && choice.recoveryChoices && choice.recoveryChoices.length > 0) {
      sfx.playClick();
      setRecovering(choice);
      return;
    }
    onChoose(choice);
  };

  const handleRecover = (recoveryId: string) => {
    if (!recovering) return;
    const picked = recovering.recoveryChoices?.find((r) => r.id === recoveryId);
    if (picked?.isCorrect) sfx.playPanelUnlock();
    else sfx.playBadHit();
    onChoose(recovering, recoveryId);
  };

  useEffect(() => {
    if (!open) return;
    sfx.playModalPop();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (recovering) {
        const ridx = ['1', '2'].indexOf(e.key);
        if (ridx >= 0 && recoveryOrdered[ridx]) {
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
  }, [open, ordered, recovering, recoveryOrdered, onChoose, onCancel]);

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
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="card-pop w-full max-w-2xl bg-board-surface p-4 sm:p-5 space-y-3"
          >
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
                <div className="rounded-xl border-2 border-ink bg-board-subtle px-3 py-2.5 space-y-1.5">
                  <p className="text-sm font-bold leading-relaxed text-ink break-words">
                    {wrapDialogueQuote(recovering.dialogueOverride ?? '')}
                  </p>
                  <span className="inline-flex items-center rounded-lg border-2 border-ink bg-sticky-yellow px-2 py-0.5 text-xs font-black text-ink">
                    💡 相手の反応から軌道修正できる！
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm font-black text-ink">
                  <RefreshCw className="w-4 h-4 text-accent-primary shrink-0" strokeWidth={2.6} />
                  <span>🔄 言い直して軌道修正する（2択）</span>
                </div>
                <div className="space-y-2">
                  {recoveryOrdered.map((r, idx) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRecover(r.id)}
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
                    </button>
                  ))}
                </div>
                <p className="text-xs font-bold text-ink-muted">1〜2キーでも選べます ／ 言い直しは1回だけ（AP消費なし）</p>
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
