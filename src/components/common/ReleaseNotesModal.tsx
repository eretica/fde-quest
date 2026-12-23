import { CheckCircle2, History, X } from 'lucide-react';
import { APP_VERSION, RELEASE_MILESTONES, type ReleaseMilestone } from '@/data/releaseNotes';

export interface ReleaseNotesModalProps {
  open: boolean;
  onClose: () => void;
}

const TONE_STYLES: Record<ReleaseMilestone['tone'], { badge: string; body: string }> = {
  mint: { badge: 'bg-sticky-mint', body: 'bg-[#F0FDF4]' },
  sky: { badge: 'bg-sticky-sky', body: 'bg-[#F0F9FF]' },
  yellow: { badge: 'bg-sticky-yellow', body: 'bg-[#FFFBE6]' },
  lavender: { badge: 'bg-sticky-lavender', body: 'bg-[#FAF5FF]' },
  coral: { badge: 'bg-sticky-coral', body: 'bg-[#FFF7ED]' },
};

export function ReleaseNotesModal({ open, onClose }: ReleaseNotesModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="開発マイルストーンとリリースノート"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-2xl border-[3px] border-ink bg-board-surface shadow-pop overflow-hidden">
        {/* ヘッダー */}
        <div className="shrink-0 px-4 py-3 border-b-2 border-ink bg-board-manila flex items-center gap-2">
          <History className="w-5 h-5 text-ink shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-ink truncate">
              📋 開発マイルストーン / リリースノート（{APP_VERSION}）
            </h2>
            <p className="text-[11px] font-bold text-ink-muted">
              課題（Before）→ 設計判断と実装（After）→ 定量結果の順でまとめた技術改善ログ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-pop ml-auto shrink-0 rounded-xl bg-sticky-yellow px-2.5 py-1 text-xs font-black text-ink inline-flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            閉じる
          </button>
        </div>

        {/* マイルストーン一覧 */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
          {RELEASE_MILESTONES.map((m) => {
            const style = TONE_STYLES[m.tone];
            return (
              <article
                key={m.version}
                className={`sticky-note relative overflow-hidden border-ink p-3.5 space-y-2 ${style.body}`}
              >
                <div
                  aria-hidden="true"
                  className="sticky-tape pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-sm"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md border-2 border-ink font-mono text-xs font-black text-ink ${style.badge}`}
                  >
                    {m.version}
                  </span>
                  <span className="px-2 py-0.5 rounded-full border border-ink/50 bg-white/85 text-[10px] font-black text-ink">
                    {m.category}
                  </span>
                  <span className="ml-auto font-mono text-[11px] font-bold text-ink-muted">
                    {m.date}
                  </span>
                </div>

                <h3 className="font-display text-sm sm:text-base font-black text-ink leading-snug">
                  {m.title}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-ink/30 bg-white/85 p-2 space-y-0.5">
                    <div className="text-[10px] font-black text-ink-muted">課題（Before）</div>
                    <p className="font-bold text-ink/90 leading-relaxed">{m.problem}</p>
                  </div>
                  <div className="rounded-lg border border-ink/30 bg-white/85 p-2 space-y-0.5">
                    <div className="text-[10px] font-black text-ink-muted">設計判断・実装（After）</div>
                    <p className="font-bold text-ink/90 leading-relaxed">{m.solution}</p>
                  </div>
                </div>

                <div className="rounded-lg border-2 border-ink/40 bg-white/95 p-2 space-y-1">
                  <div className="text-[10px] font-black text-ink">定量効果・検証結果</div>
                  <ul className="space-y-1">
                    {m.impact.map((line) => (
                      <li key={line} className="flex items-start gap-1.5 text-xs font-bold text-ink leading-snug">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
