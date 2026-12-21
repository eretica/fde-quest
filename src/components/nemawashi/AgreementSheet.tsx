import { AnimatePresence, motion } from 'framer-motion';
import type { MeetingAgreement } from '@/types';
import { GlossaryText } from '@/components/common/GlossaryText';

export interface AgreementSheetProps {
  agreements: MeetingAgreement[];
  /** 合意が取れる見込みの総数（部長＋決裁者の懸念）。進捗表示用 */
  totalCount?: number;
  /** 最終結果画面などで、条項を最初から並べて見せる */
  compact?: boolean;
  /** リザルト用の注記（炎上で合意書が発効していない等） */
  notice?: string;
}

const SEAL: Record<MeetingAgreement['seal'], { mark: string; label: string; cls: string }> = {
  full: { mark: '印', label: '合意', cls: 'border-accent-danger text-accent-danger' },
  conditional: { mark: '△', label: '条件付き', cls: 'border-accent-warning text-accent-warning' },
};

/** 『📜 プロジェクト合意書』。懸念を1つ解決するたびに、合意条件が赤いハンコ付きで1行ずつ増える */
export function AgreementSheet({ agreements, totalCount, compact = false, notice }: AgreementSheetProps) {
  return (
    <section
      aria-label="プロジェクト合意書"
      className="rounded-2xl border-[3px] border-ink bg-board-cream p-3 shadow-pop flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-ink/60 pb-1.5">
        <h2 className="text-base font-black">📜 プロジェクト合意書</h2>
        {totalCount !== undefined && (
          <span className="text-xs font-black rounded-full border-2 border-ink bg-white px-2 py-0.5">
            {agreements.length}/{totalCount} 条
          </span>
        )}
      </div>

      {notice && (
        <div className="jp-wrap rounded-lg border-2 border-ink bg-sticky-coral/30 px-2.5 py-1.5 text-xs sm:text-sm font-black">
          {notice}
        </div>
      )}

      {agreements.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-ink/40 px-3 py-6 text-center text-sm font-bold text-ink/60">
          まだ合意が取れていません…
          <div className="mt-1 text-xs">懸念を1つ解決するたびに、ここへ条件とハンコが入ります。</div>
        </div>
      ) : (
        <ol className="flex flex-col gap-2" aria-live="polite">
          <AnimatePresence initial={compact ? false : true}>
            {agreements.map((a, i) => {
              const seal = a.revoked
                ? { mark: '✕', label: '撤回', cls: 'border-ink/50 text-ink/60' }
                : SEAL[a.seal];
              return (
                <motion.li
                  key={a.sourceId}
                  layout
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                  className="relative rounded-xl border-2 border-ink/70 bg-white px-2.5 py-2 pr-14"
                >
                  <div className="text-[11px] font-black text-ink/60">
                    第{i + 1}条 ／ {a.articleTitle ? `${a.articleTitle}（${a.partyLabel}）` : a.partyLabel}
                  </div>
                  <div className={`text-sm font-bold leading-snug ${a.revoked ? 'line-through decoration-2 text-ink/50' : ''}`}>
                    <GlossaryText text={a.clause} />
                  </div>
                  {a.revoked && (
                    <div className="text-[11px] font-black text-sticky-coral-deep">🔥 炎上で撤回（計画凍結）</div>
                  )}
                  <motion.div
                    initial={{ scale: 3, rotate: -30, opacity: 0 }}
                    animate={{ scale: 1, rotate: -12, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 14, delay: compact ? 0 : 0.25 }}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-[3px] flex flex-col items-center justify-center font-black leading-none bg-white/70 ${seal.cls}`}
                    aria-label={seal.label}
                  >
                    <span className="text-base">{seal.mark}</span>
                    <span className="text-[9px]">{a.revoked ? seal.label : a.seal === 'full' ? '✅' : seal.label}</span>
                  </motion.div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}
    </section>
  );
}

export default AgreementSheet;
