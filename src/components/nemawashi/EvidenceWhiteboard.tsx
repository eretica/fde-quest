import { motion } from 'framer-motion';
import type { CaseScenario, PanelRevealState } from '@/types';
import { ROLE_BADGE } from './meetingTheme';

export interface EvidenceWhiteboardProps {
  scenario: CaseScenario;
  panelStates: Record<string, PanelRevealState>;
  /** パネルID → 手札に出る短い見出し */
  headlineOf: (panelId: string) => string | undefined;
  /** いま光らせるパネルID（光るワードをクリックして飛来する候補カード） */
  glowIds: string[];
}

/** 右ペイン『🗂 発掘ホワイトボード』。前半で探り当てた事実が貼られ、未獲得は点線のグレー枠。 */
export function EvidenceWhiteboard({
  scenario,
  panelStates,
  headlineOf,
  glowIds,
}: EvidenceWhiteboardProps) {
  const unlockedCount = scenario.panels.filter((p) => panelStates[p.id] === 'unlocked').length;
  return (
    <section
      aria-label="発掘ホワイトボード"
      className="rounded-2xl border-[3px] border-ink bg-white p-2.5 shadow-[4px_4px_0_#1F2430] flex flex-col gap-2 bg-[linear-gradient(#e8eef5_1px,transparent_1px),linear-gradient(90deg,#e8eef5_1px,transparent_1px)] bg-[length:18px_18px]"
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-ink/50 pb-1">
        <h2 className="text-sm font-black">🗂 発掘ホワイトボード</h2>
        <span className="text-[11px] font-black rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5">
          武器 {unlockedCount}/{scenario.panels.length}
        </span>
      </div>
      <p className="text-[11px] font-bold leading-snug text-ink/70">
        前半で自分が探り当てた事実です。光るワードを押すと、関係しそうな事実がここから手札へ飛び出します。
      </p>
      <div className="grid grid-cols-1 gap-1.5">
        {scenario.panels.map((p) => {
          const open = panelStates[p.id] === 'unlocked';
          const glow = open && glowIds.includes(p.id);
          if (!open) {
            return (
              <div
                key={p.id}
                data-wb-card={p.id}
                className="rounded-lg border-2 border-dashed border-slate-400 bg-slate-100/80 px-2 py-1.5 text-slate-500"
                aria-label="未獲得の事実"
              >
                <div className="text-[10px] font-black">🔒 未獲得</div>
                <div className="text-xs font-bold leading-snug blur-[0.6px] line-clamp-2">
                  {p.fogTitle}
                </div>
              </div>
            );
          }
          const badge = ROLE_BADGE[p.category];
          return (
            <motion.div
              key={p.id}
              data-wb-card={p.id}
              animate={
                glow
                  ? {
                      scale: [1, 1.05, 1],
                      boxShadow: [
                        '0 0 0 0 rgba(251,191,36,0)',
                        '0 0 18px 6px rgba(251,191,36,0.85)',
                        '0 0 10px 3px rgba(251,191,36,0.55)',
                      ],
                    }
                  : { scale: 1, boxShadow: '0 0 0 0 rgba(251,191,36,0)' }
              }
              transition={{ duration: 0.6 }}
              className={`rounded-lg border-2 px-2 py-1.5 ${badge.cls} ${glow ? 'ring-2 ring-amber-400' : ''}`}
            >
              <div className="text-[10px] font-black leading-tight">{badge.label}</div>
              <div className="text-xs font-black leading-snug break-words">
                {headlineOf(p.id) ?? p.title}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export default EvidenceWhiteboard;
