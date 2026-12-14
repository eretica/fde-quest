import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock } from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import { useGameStore } from '@/store';

/**
 * 仲間集め・決裁バトルのヘッダーに置く「聞き込みで頼んだ作業のしわ寄せ」バッジ（ADR-0011）。
 * workloadEffects がない案件・影響ゼロなら何も描画しない。押すと詳細（届いた連絡・影響）を開く。
 */
export function WorkloadAftermath() {
  const scenarioId = useGameStore((s) => s.selectedScenarioId);
  const effects = useGameStore((s) => s.nemawashi?.workloadEffects);
  const [open, setOpen] = useState(false);
  const scenario = scenarioId ? SCENARIOS_BY_ID[scenarioId] : undefined;
  if (!scenario?.nemawashi || !effects) return null;
  const nameOf = (characterId: string) =>
    scenario.characters.find((c) => c.id === characterId)?.name ?? characterId;
  const stakeholderName = (id: string) => {
    const st = scenario.nemawashi?.stakeholders.find((s) => s.id === id);
    return st ? nameOf(st.characterId) : id;
  };
  const items: string[] = [
    ...effects.lateNotices.map((n) => `📨 ${nameOf(n.speakerId)}「${n.dialogue}」`),
    ...effects.stakeholderDelays.map(
      (d) => `⌛ ${stakeholderName(d.stakeholderId)}：頼んだ作業のしわ寄せが残っている。初回の話し合いは条件付き止まり（予備の1手で再挑戦できる）`
    ),
    ...effects.executiveCaps.map(() => '🎯 決裁バトル：実行の懸念で件数を聞かれたら、概数で答えることになる'),
  ];
  if (items.length === 0) return null;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-pop inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sticky-sky/60 text-xs font-black text-ink"
        aria-expanded={open}
      >
        <CalendarClock className="w-3.5 h-3.5" aria-hidden /> 時間差の影響 {items.length}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute right-0 top-full mt-1 z-40 w-[min(420px,90vw)] card-pop-sm bg-board-surface p-2.5 flex flex-col gap-1.5"
          >
            <div className="text-xs font-black text-ink">聞き込みで頼んだ作業・調べ方の影響</div>
            {items.map((t) => (
              <div key={t} className="jp-wrap rounded-lg border-2 border-ink bg-board-bg px-2 py-1 text-xs font-bold text-ink">
                {t}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
