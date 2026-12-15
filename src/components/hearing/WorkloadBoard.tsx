import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, ChevronDown } from 'lucide-react';
import { getWorkloadBoard, PLAYER_OWNER_ID } from '@/engine/workloadEngine';
import type { CaseScenario, HearingSessionState, WorkloadBoardRow } from '@/types';

type TaskStatus = WorkloadBoardRow['tasks'][number]['status'];

const STATUS_STYLE: Record<TaskStatus, { chip: string; mark: string }> = {
  on_track: { chip: 'bg-sticky-mint/50 border-ink/40', mark: '' },
  delayed: { chip: 'bg-sticky-rose/70 border-accent-danger', mark: '⏰ ずれた' },
  waiting: { chip: 'bg-sticky-yellow/80 border-sticky-yellow-deep', mark: '⌛ 待ち' },
  added: { chip: 'bg-sticky-lavender/60 border-sticky-lavender-deep', mark: '＋ 引き受けた' },
};

/** 1行サマリーで出す状態の順（悪い知らせを先に） */
const SUMMARY_ORDER: TaskStatus[] = ['delayed', 'waiting', 'added'];

/** 名前の頭文字を色つきの丸で出す小さなアイコン（作業予定パネル専用） */
function OwnerDot({ label, color }: { label: string; color: string }) {
  return (
    <span
      aria-hidden
      className="shrink-0 w-5 h-5 rounded-full border-2 border-ink text-[10px] font-black text-white flex items-center justify-center"
      style={{ backgroundColor: color }}
    >
      {label.slice(0, 1)}
    </span>
  );
}

/**
 * 相手の作業予定パネル（ADR-0011）。質問で頼んだ作業が誰の予定をずらしたかを一目で見せる。
 * 1280x720 でもホワイトボードを圧迫しないよう、普段は「人ごとの状態」を1行で出し、
 * 予定の中身はクリックで開く重ね表示（レイアウトを押し下げない）にする。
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
  const [open, setOpen] = useState(false);
  if (!scenario.workload) return null;
  const rows = getWorkloadBoard(hearing, scenario);
  const charById = Object.fromEntries(scenario.characters.map((c) => [c.id, c]));
  const nameOf = (ownerId: string) =>
    ownerId === PLAYER_OWNER_ID ? 'あなた' : `${charById[ownerId]?.name.split(' ')[0] ?? ownerId}さん`;
  const colorOf = (ownerId: string) =>
    ownerId === PLAYER_OWNER_ID ? '#2563eb' : (charById[ownerId]?.accentColor ?? '#64748b');
  // 自分の行は、引き受けた作業があるときだけサマリーに出す（AP・予備は見出し右に常時表示）
  const summaryRows = rows.filter((r) => r.ownerId !== PLAYER_OWNER_ID || r.tasks.length > 0);

  return (
    <section aria-label="みんなの今日の予定" className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="workload-detail"
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left card-pop-sm bg-board-surface hover:bg-board-subtle/60 px-2.5 py-1 flex flex-col gap-0.5"
      >
        <span className="flex items-center gap-1.5 text-xs font-black text-ink">
          <CalendarClock className="w-4 h-4 text-accent-primary shrink-0" aria-hidden />
          <span className="whitespace-nowrap">みんなの今日の予定</span>
          <span className="font-bold text-ink-muted whitespace-nowrap">（頼むとずれる）</span>
          <span className="ml-auto inline-flex items-center gap-1 shrink-0">
            <span className="px-1.5 rounded-md border border-ink/40 bg-sticky-sky/40 text-[11px] font-black whitespace-nowrap">
              AP {hearing.remainingAp}
            </span>
            <span className="px-1.5 rounded-md border border-ink/40 bg-sticky-sky/40 text-[11px] font-black whitespace-nowrap">
              予備 {Math.max(0, spareActions)}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden
            />
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {summaryRows.map((row) => {
            const counts = SUMMARY_ORDER.map((st) => ({
              st,
              n: row.tasks.filter((t) => t.status === st).length,
            })).filter((c) => c.n > 0);
            return (
              <span key={row.ownerId} className="inline-flex items-center gap-1 min-w-0">
                <OwnerDot label={nameOf(row.ownerId)} color={colorOf(row.ownerId)} />
                <span className="text-[11px] font-black text-ink whitespace-nowrap">{nameOf(row.ownerId)}</span>
                {counts.length === 0 ? (
                  <span className="px-1 rounded border border-ink/30 bg-sticky-mint/50 text-[11px] font-bold text-ink whitespace-nowrap">
                    予定どおり
                  </span>
                ) : (
                  counts.map(({ st, n }) => (
                    <motion.span
                      key={st}
                      initial={{ scale: 1 }}
                      animate={{ scale: [1, 1.12, 1] }}
                      transition={{ duration: 0.45 }}
                      className={`px-1 rounded border-2 text-[11px] font-black text-ink whitespace-nowrap ${STATUS_STYLE[st].chip}`}
                    >
                      {STATUS_STYLE[st].mark}
                      {n > 1 ? ` ${n}` : ''}
                    </motion.span>
                  ))
                )}
              </span>
            );
          })}
        </span>
      </button>

      {/* 予定の中身（重ね表示。ホワイトボードの上に一時的に開く） */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="workload-detail"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-1 z-30 card-pop-sm bg-board-surface px-2.5 py-1.5"
          >
            <ul className="flex flex-col gap-1">
              {rows.map((row) => (
                <li key={row.ownerId} className="flex items-start gap-1.5">
                  <OwnerDot label={nameOf(row.ownerId)} color={colorOf(row.ownerId)} />
                  <div className="min-w-0 flex-1 flex flex-wrap items-center gap-1">
                    <span className="text-xs font-black text-ink w-[3.6rem] shrink-0 truncate">
                      {nameOf(row.ownerId)}
                    </span>
                    {row.tasks.length === 0 && (
                      <span className="text-[11px] font-bold text-ink-muted">追加の作業なし</span>
                    )}
                    {row.tasks.map((t) => {
                      const st = STATUS_STYLE[t.status];
                      return (
                        <span
                          key={t.id}
                          className={`px-1.5 py-0.5 rounded-md border-2 text-[11px] font-bold text-ink leading-tight ${st.chip}`}
                        >
                          {t.label}
                          <span className="ml-1 font-black">{t.shownDue}</span>
                          {st.mark && <span className="ml-1 font-black">{st.mark}</span>}
                        </span>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
