import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Lightbulb, Zap } from 'lucide-react';
import { getInterruptChoicesForDisplay, normalizeDialogueBody } from '@/engine';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar, FdePlayerAvatar, GlossaryText } from '@/components/common';
import type {
  CharacterProfile,
  Expression,
  InterruptChoice,
  InterruptEvent,
  InterruptResult,
} from '@/types';

interface InterruptModalProps {
  event: InterruptEvent | null;
  speaker?: CharacterProfile;
  onChoose: (choiceId: string) => InterruptResult | null;
  /** 結果表示（確認待ち）の開閉を親へ知らせる。後続のモーダルを結果表示に重ねないために使う */
  onResultOpenChange?: (open: boolean) => void;
}

interface ResolvedState {
  event: InterruptEvent;
  choice: InterruptChoice;
  result: InterruptResult;
}

const GRADE_THEME: Record<
  InterruptResult['grade'],
  { label: string; banner: string; coachingBg: string; coachingLabel: string; good: boolean }
> = {
  best: {
    label: 'ナイス対応！',
    banner: 'bg-accent-success text-white',
    coachingBg: 'bg-sticky-mint/70',
    coachingLabel: '💡 FDEナイス対応',
    good: true,
  },
  ok: {
    label: '無難な対応',
    banner: 'bg-sticky-yellow text-ink',
    coachingBg: 'bg-sticky-yellow/60',
    coachingLabel: '💡 FDEワンポイント',
    good: true,
  },
  bad: {
    label: 'ヒヤリ…',
    banner: 'bg-accent-danger text-white',
    coachingBg: 'bg-sticky-coral/40',
    coachingLabel: '⚠️ FDE振り返り',
    good: false,
  },
};

function signed(n: number): string {
  return `${n >= 0 ? '+' : ''}${n}`;
}

/**
 * ⚡ 突発ムチャぶり割り込みモーダル。
 * 結果フェーズは確認ボタン（Enter）で閉じるまで自動消滅せず、固定高さでCLSを防ぐ。
 */
export function InterruptModal({ event, speaker, onChoose, onResultOpenChange }: InterruptModalProps) {
  const [resolved, setResolved] = useState<ResolvedState | null>(null);
  const resultOpen = resolved !== null;
  useEffect(() => {
    onResultOpenChange?.(resultOpen);
  }, [resultOpen, onResultOpenChange]);
  const choices = useMemo(
    () => (event ? getInterruptChoicesForDisplay(event) : []),
    [event]
  );

  const open = Boolean(event) || Boolean(resolved);
  const shownEvent = resolved?.event ?? event;

  // 登場時の警告SE
  const eventId = event?.id ?? null;
  useEffect(() => {
    if (!eventId) return;
    sfx.playBadHit();
    const t = window.setTimeout(() => sfx.playModalPop(), 160);
    return () => window.clearTimeout(t);
  }, [eventId]);

  const close = () => {
    sfx.playClick();
    setResolved(null);
  };

  // 結果フェーズ：Enterで閉じる
  useEffect(() => {
    if (!resolved) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sfx.playClick();
        setResolved(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [resolved]);

  const handleChoose = (choice: InterruptChoice) => {
    if (!event) return;
    const result = onChoose(choice.id);
    if (!result) return;
    if (result.grade === 'bad') sfx.playBadHit();
    else sfx.playPanelFanfare();
    setResolved({ event, choice, result });
  };

  const theme = resolved ? GRADE_THEME[resolved.result.grade] : null;
  const clientExpression: Expression = resolved
    ? resolved.choice.replyExpression
    : 'neutral';

  return (
    <AnimatePresence>
      {open && shownEvent && (
        <motion.div
          key="interrupt-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={
              resolved
                ? resolved.result.grade === 'bad'
                  ? { opacity: 1, scale: 1, y: 0, x: [0, -10, 10, -8, 8, -4, 4, 0] }
                  : {
                      opacity: 1,
                      scale: 1,
                      x: [0, -7, 7, -5, 5, -2, 2, 0],
                      y: [0, -4, 3, -2, 2, 0],
                    }
                : { opacity: 1, scale: 1, y: 0, x: [0, -12, 12, -8, 8, -3, 0] }
            }
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={
              resolved
                ? { duration: resolved.result.grade === 'bad' ? 0.44 : 0.36, ease: 'easeOut' }
                : { type: 'spring', stiffness: 340, damping: 22 }
            }
            className="relative w-full max-w-2xl h-[min(88vh,680px)] flex flex-col rounded-2xl border-[3px] border-ink bg-board-bg shadow-pop-lg overflow-hidden"
          >
            {/* 赤い警告帯 */}
            <div className="relative shrink-0 border-b-[3px] border-ink bg-accent-danger text-white px-4 py-2 overflow-hidden">
              <motion.div
                aria-hidden
                className="absolute inset-0 bg-white/20"
                animate={{ opacity: [0, 0.5, 0] }}
                transition={{ duration: 0.9, repeat: resolved ? 0 : Infinity }}
              />
              <div className="relative flex items-center gap-2 font-display text-sm sm:text-base font-black tracking-wide">
                <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={2.8} />
                <Zap className="w-5 h-5 shrink-0 fill-sticky-yellow text-sticky-yellow" />
                <span>⚡ 突発！クライアントからの割り込み</span>
              </div>
            </div>

            {/* クライアント顔アップ＋セリフ（結果フェーズでも同じ位置） */}
            <div className="shrink-0 flex items-start gap-3 px-4 pt-3 pb-2">
              {speaker && (
                <div className="shrink-0">
                  <CharacterAvatar
                    character={speaker}
                    expression={clientExpression}
                    size="lg"
                    speaking={!resolved}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-black text-ink">
                    {speaker?.name ?? 'クライアント'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-yellow text-xs font-black text-ink">
                    {shownEvent.title}
                  </span>
                </div>
                <div className="rounded-xl border-2 border-ink bg-board-surface px-3 py-2 text-sm sm:text-[15px] font-bold leading-relaxed text-ink shadow-pop-sm">
                  「<GlossaryText text={shownEvent.promptDialogue} />」
                </div>
              </div>
            </div>

            {/* 本体：選択フェーズ or 結果フェーズ（同一の固定領域） */}
            <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-3">
              {resolved && theme ? (
                <div className="space-y-2.5 pt-1">
                  {/* 自分の切り返し */}
                  <div className="flex items-start gap-2.5">
                    <FdePlayerAvatar
                      expression={resolved.result.grade === 'bad' ? 'sweating' : 'confident'}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-sticky-sky/40 px-3 py-2 text-sm font-bold text-ink">
                      <div className="text-xs font-black text-ink-muted mb-0.5">あなたの切り返し</div>
                      「<GlossaryText text={normalizeDialogueBody(resolved.choice.utterance)} />」
                    </div>
                  </div>

                  {/* クライアントの返答 */}
                  <div className="rounded-xl border-2 border-ink bg-board-surface px-3 py-2 text-sm font-bold text-ink">
                    <div className="text-xs font-black text-ink-muted mb-0.5">
                      {speaker?.name ?? 'クライアント'}の返答
                    </div>
                    「<GlossaryText text={resolved.result.replyDialogue} />」
                  </div>

                  {/* 信頼・AP変動 */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-3 py-1 text-xs sm:text-sm font-black shadow-pop-sm ${theme.banner}`}
                    >
                      {theme.good ? (
                        <CheckCircle2 className="w-4 h-4" strokeWidth={2.6} />
                      ) : (
                        <AlertTriangle className="w-4 h-4" strokeWidth={2.6} />
                      )}
                      {theme.label}
                    </span>
                    <span className="rounded-full border-2 border-ink bg-board-surface px-3 py-1 text-xs sm:text-sm font-black text-ink">
                      信頼 {signed(resolved.result.trustDelta)}
                    </span>
                    {resolved.result.apDelta > 0 && (
                      <span className="rounded-full border-2 border-ink bg-sticky-yellow px-3 py-1 text-xs sm:text-sm font-black text-ink">
                        ⚡ ボーナスAP +{resolved.result.apDelta}！
                      </span>
                    )}
                    {resolved.result.apDelta < 0 && (
                      <span className="rounded-full border-2 border-ink bg-sticky-coral/60 px-3 py-1 text-xs sm:text-sm font-black text-ink">
                        AP {resolved.result.apDelta}
                      </span>
                    )}
                  </div>

                  {/* コーチング */}
                  <div
                    className={`rounded-xl border-2 border-ink px-3 py-2 text-sm leading-relaxed text-ink ${theme.coachingBg}`}
                  >
                    <div className="flex items-center gap-1 text-xs font-black mb-0.5">
                      <Lightbulb className="w-3.5 h-3.5" />
                      {theme.coachingLabel}
                    </div>
                    <GlossaryText text={resolved.result.coachingFeedback} />
                  </div>
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-black text-ink-muted">
                    どう切り返す？（クリックで即決定）
                  </div>
                  {choices.map((choice, idx) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleChoose(choice)}
                      className="btn-pop w-full text-left rounded-xl border-2 border-ink bg-board-surface hover:bg-sticky-yellow/40 px-3 py-2.5 flex gap-2.5 items-start"
                    >
                      <span className="shrink-0 w-6 h-6 rounded-full border-2 border-ink bg-sticky-yellow font-mono text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-black text-ink">{choice.label}</span>
                        <span className="block mt-0.5 text-xs sm:text-sm font-medium text-ink/80">
                          「<GlossaryText text={normalizeDialogueBody(choice.utterance)} />」
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 下部固定フッター（選択フェーズでは同寸の空き領域でCLS防止） */}
            <div className="shrink-0 h-[64px] border-t-[3px] border-ink bg-board-manila px-4 flex items-center justify-end">
              {resolved ? (
                <button
                  type="button"
                  autoFocus
                  onClick={close}
                  className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm sm:text-base text-ink"
                >
                  [ 確認して商談に戻る（Enter） ]
                </button>
              ) : (
                <span className="text-xs font-bold text-ink-muted">
                  ※ 選択肢の内容は結果が出るまでわかりません
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
