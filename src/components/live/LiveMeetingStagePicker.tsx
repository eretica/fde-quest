import { Mic } from 'lucide-react';
import { LIVE_MEETING_SCENARIOS } from '@/data/liveMeetings';
import { useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { navigate } from '@/routing/hashRoute';
import type { ResultRank } from '@/types';

const RANK_STYLE: Record<ResultRank, string> = {
  S: 'bg-sticky-yellow',
  A: 'bg-sticky-mint',
  B: 'bg-sticky-sky',
  C: 'bg-sticky-coral',
  F: 'bg-sticky-rose',
};

/** タイトルのモード切替ヘッダー用: AI実戦モード（#/ai）へのエントリカード */
export function LiveMeetingStagePicker() {
  const records = useProgressStore((s) => s.liveMeetingRecords);
  const ranks = LIVE_MEETING_SCENARIOS.map((sc) => records?.[sc.id]?.bestRank).filter(
    (r): r is ResultRank => !!r
  );
  const order: ResultRank[] = ['S', 'A', 'B', 'C', 'F'];
  const best = order.find((r) => ranks.includes(r));

  return (
    <div className="card-pop bg-board-surface px-4 py-3.5 space-y-2.5 h-full flex flex-col">
      <div className="space-y-0.5">
        <h2 className="text-base sm:text-lg font-black text-ink inline-flex items-center gap-1.5">
          <Mic className="w-4 h-4" />
          AI実戦モード
        </h2>
        <p className="text-xs font-bold text-ink/80">
          カードなし。自分の言葉で聞き、資料を示し、最後は口頭で合意をまとめる。AIが相手役の本格商談。
        </p>
      </div>
      <div className="flex items-center gap-2 text-[11px] font-black text-ink">
        <span className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-sky">
          全{LIVE_MEETING_SCENARIOS.length}ステージ（最初から全開放）
        </span>
        <span className={`px-2 py-0.5 rounded-full border-2 border-ink ${best ? RANK_STYLE[best] : 'bg-board-subtle text-ink-muted'}`}>
          {best ? `最高 ${best}ランク` : '未挑戦'}
        </span>
      </div>
      <button
        type="button"
        data-live-entry
        onClick={() => {
          sfx.playClick();
          navigate({ kind: 'ai_hub' });
        }}
        className="btn-pop mt-auto w-full rounded-xl border-2 border-ink bg-sticky-yellow px-4 py-3 text-base font-black text-ink"
      >
        🎙️ AI実戦モードへ
      </button>
    </div>
  );
}
