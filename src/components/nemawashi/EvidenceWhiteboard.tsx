import { motion } from 'framer-motion';
import { ClipboardList } from 'lucide-react';
import { RequirementPanelCard } from '@/components/common';
import type { CaseScenario, PanelRevealState } from '@/types';

export interface EvidenceWhiteboardProps {
  scenario: CaseScenario;
  panelStates: Record<string, PanelRevealState>;
  /** いま光らせるパネルID（光るワードをクリックして飛来する候補カード） */
  glowIds: string[];
  className?: string;
}

/**
 * 右ペイン『ホワイトボード：発掘要件』。相談画面のホワイトボードと同じ付箋（RequirementPanelCard）をそのまま貼り、
 * 光るワードを押すと関係する付箋が光って手札へ飛び出す（飛来元は data-wb-card）。
 */
export function EvidenceWhiteboard({ scenario, panelStates, glowIds, className = '' }: EvidenceWhiteboardProps) {
  const unlockedCount = scenario.panels.filter((p) => panelStates[p.id] === 'unlocked').length;
  return (
    <section
      aria-label="発掘ホワイトボード"
      className={`card-pop-sm bg-board-surface p-3 flex flex-col gap-2 ${className}`}
    >
      <div className="shrink-0 flex items-center justify-between gap-2 pb-1.5 border-b-2 border-ink/15">
        <div className="min-w-0">
          <h2 className="text-sm font-black text-ink flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4 text-accent-primary" />
            <span>ホワイトボード：発掘要件</span>
          </h2>
          <p className="text-xs font-bold text-ink-muted">
            前半で集めた事実 {unlockedCount} / {scenario.panels.length} 枚が武器になる
          </p>
        </div>
      </div>
      <div data-wb-scroll className="flex-1 lg:min-h-0 lg:overflow-y-auto p-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 pb-1">
          {scenario.panels.map((p) => {
            const state = panelStates[p.id] ?? 'locked';
            const glow = glowIds.includes(p.id);
            return (
              <motion.div
                key={p.id}
                data-wb-card={p.id}
                animate={glow ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={{ duration: 0.35 }}
                className={`relative rounded-xl ${
                  glow ? 'ring-4 ring-yellow-300 shadow-[0_0_16px_4px_rgba(250,204,21,0.8)]' : ''
                }`}
              >
                <RequirementPanelCard panel={p} state={state} compact />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default EvidenceWhiteboard;
