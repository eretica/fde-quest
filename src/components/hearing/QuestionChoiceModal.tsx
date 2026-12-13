import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, X } from 'lucide-react';
import { shuffleQuestionChoicesForDisplay, wrapDialogueQuote } from '@/engine';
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
  onChoose: (choice: QuestionChoice) => void;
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

  useEffect(() => {
    if (!open) return;
    sfx.playModalPop();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        sfx.playClick();
        onCancel();
        return;
      }
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx >= 0 && ordered[idx]) {
        e.preventDefault();
        onChoose(ordered[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, ordered, onChoose, onCancel]);

  return (
    <AnimatePresence>
      {pending && (
        <motion.div
          key="question-choice-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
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

            <div className="space-y-2">
              {ordered.map((choice, idx) => (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onChoose(choice)}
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
