import { motion } from 'framer-motion';
import { CalendarClock } from 'lucide-react';
import { getWorkloadBoard, PLAYER_OWNER_ID } from '@/engine/workloadEngine';
import type { CaseScenario, HearingSessionState, WorkloadBoardRow } from '@/types';

const STATUS_STYLE: Record<WorkloadBoardRow['tasks'][number]['status'], { chip: string; mark: string }> = {
  on_track: { chip: 'bg-sticky-mint/50 border-ink/40', mark: '' },
  delayed: { chip: 'bg-sticky-rose/70 border-accent-danger', mark: '⏰ ずれた' },
  waiting: { chip: 'bg-sticky-yellow/80 border-sticky-yellow-deep', mark: '⌛ 待ち' },
  added: { chip: 'bg-sticky-lavender/60 border-sticky-lavender-deep', mark: '＋ 引き受けた' },
};

/** 名前の頭文字を色つきの丸で出す小さなアイコン（作業予定パネル専用） */
function OwnerDot({ label, color }: { label: string; color: string }) {
  return (
    <span
      aria-hidden
      className="shrink-0 w-6 h-6 rounded-full border-2 border-ink text-[11px] font-black text-white flex items-center justify-center"
      style={{ backgroundColor: color }}
    >
      {label.slice(0, 1)}
    </span>
  );
}

/**
 * 相手の作業予定パネル（ADR-0011）。質問で頼んだ作業が誰の予定をずらしたかを一目で見せる。
 * scenario.workload がない案件では何も描画しない。
 */
export function WorkloadBoard({
  scenario,
  hearing,
  spareActions = 1,
}: {
  scenario: CaseScenario;
  hearing: HearingSessionState;
  /** 仲間集めの予備1手の見込み（自分が作業を引き取ると減る） */
  spareActions?: number;
}) {
  if (!scenario.workload) return null;
  const rows = getWorkloadBoard(hearing, scenario);
  const charById = Object.fromEntries(scenario.characters.map((c) => [c.id, c]));
  return (
    <section
      aria-label="みんなの今日の予定"
      className="shrink-0 card-pop-sm bg-board-surface px-2.5 py-1.5 flex flex-col gap-1"
    >
      <h2 className="text-xs font-black text-ink flex items-center gap-1.5">
        <CalendarClock className="w-4 h-4 text-accent-primary" aria-hidden />
        <span>みんなの今日の予定</span>
        <span className="font-bold text-ink-muted">（頼むとずれる）</span>
      </h2>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => {
          const isPlayer = row.ownerId === PLAYER_OWNER_ID;
          const ch = charById[row.ownerId];
          const name = isPlayer ? 'あなた' : `${ch?.name.split(' ')[0] ?? row.ownerId}さん`;
          return (
            <li key={row.ownerId} className="flex items-start gap-1.5">
              <OwnerDot label={name} color={isPlayer ? '#2563eb' : (ch?.accentColor ?? '#64748b')} />
              <div className="min-w-0 flex-1 flex flex-wrap items-center gap-1">
                <span className="text-xs font-black text-ink w-[3.6rem] shrink-0 truncate">{name}</span>
                {isPlayer && (
                  <>
                    <span className="px-1.5 py-0.5 rounded-md border border-ink/40 bg-sticky-sky/40 text-[11px] font-black text-ink">
                      残り時間 AP {hearing.remainingAp}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md border border-ink/40 bg-sticky-sky/40 text-[11px] font-black text-ink">
                      仲間集めの予備 {Math.max(0, spareActions)}
                    </span>
                  </>
                )}
                {row.tasks.map((t) => {
                  const st = STATUS_STYLE[t.status];
                  return (
                    <motion.span
                      key={t.id}
                      layout
                      initial={false}
                      animate={t.status === 'on_track' ? { scale: 1 } : { scale: [1, 1.08, 1] }}
                      transition={{ duration: 0.45 }}
                      className={`px-1.5 py-0.5 rounded-md border-2 text-[11px] font-bold text-ink leading-tight ${st.chip}`}
                      title={t.label}
                    >
                      {t.label}
                      <span className="ml-1 font-black">{t.shownDue}</span>
                      {st.mark && <span className="ml-1 font-black">{st.mark}</span>}
                    </motion.span>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
