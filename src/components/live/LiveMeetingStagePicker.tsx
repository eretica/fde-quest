import { Lock, Mic } from 'lucide-react';
import { LIVE_MEETING_SCENARIOS } from '@/data';
import { useGameStore, useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { GlossaryText } from '@/components/common';
import type { LiveMeetingScenario, ResultRank } from '@/types';

const RANK_STYLE: Record<ResultRank, string> = {
  S: 'bg-sticky-yellow',
  A: 'bg-sticky-mint',
  B: 'bg-sticky-sky',
  C: 'bg-sticky-coral',
  F: 'bg-sticky-rose',
};

/** ステージの解放判定（カード側 unlockCondition.requiredClearedStageId に倣う。ADR-0020） */
export function isLiveMeetingLocked(
  scenario: LiveMeetingScenario,
  records: Record<string, { cleared: boolean }> | undefined
): { locked: boolean; reason?: string } {
  const req = scenario.unlockCondition?.requiredClearedMeetingId;
  if (!req) return { locked: false };
  if (records?.[req]?.cleared) return { locked: false };
  const prev = LIVE_MEETING_SCENARIOS.find((s) => s.id === req);
  return { locked: true, reason: `${prev?.stage.code ?? '前ステージ'}をBランク以上でクリアで解放` };
}

/** タイトルの「AI実戦モード」枠: ステージ（案件の段階）を選んで商談ルームへ入る */
export function LiveMeetingStagePicker() {
  const startLiveMeeting = useGameStore((s) => s.startLiveMeeting);
  const records = useProgressStore((s) => s.liveMeetingRecords);

  return (
    <div className="rounded-2xl border-2 border-ink bg-board-surface px-4 py-3.5 shadow-card space-y-2.5">
      <div className="space-y-0.5">
        <h2 className="text-base sm:text-lg font-black text-ink inline-flex items-center gap-1.5">
          <Mic className="w-4 h-4" />
          AI実戦モード（ライブ商談ルーム）
        </h2>
        <p className="text-xs font-bold text-ink/80">
          カードなし。自分の言葉で聞き、資料を示し、最後は口頭で合意をまとめる。右のホワイトボードで「聞くべき項目」が埋まっていく。
        </p>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {LIVE_MEETING_SCENARIOS.map((sc) => {
          const rec = records?.[sc.id];
          const lock = isLiveMeetingLocked(sc, records);
          return (
            <li key={sc.id}>
              <button
                type="button"
                disabled={lock.locked}
                data-live-stage={sc.id}
                onClick={() => {
                  sfx.playClick();
                  startLiveMeeting(sc.id);
                }}
                className={`w-full h-full text-left rounded-xl border-2 border-ink px-3 py-2 space-y-1 ${
                  lock.locked
                    ? 'bg-board-subtle text-ink-muted cursor-not-allowed'
                    : 'btn-pop bg-sticky-yellow/40 hover:bg-sticky-yellow/70 text-ink'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-ink text-white font-mono text-[10px] font-black">
                    {sc.stage.code}
                  </span>
                  <span className="text-xs font-black">{sc.stage.label}</span>
                  <span className="ml-auto shrink-0">
                    {lock.locked ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : rec ? (
                      <span
                        className={`inline-block px-1.5 rounded border border-ink text-[10px] font-black ${RANK_STYLE[rec.bestRank]}`}
                      >
                        BEST {rec.bestRank}
                        {rec.cleared ? ' ✓' : ''}
                      </span>
                    ) : (
                      <span className="text-[10px] font-black text-ink-muted">未挑戦</span>
                    )}
                  </span>
                </div>
                <div className="text-sm font-black leading-snug">{sc.title}</div>
                <div className="text-[11px] font-bold text-ink/75 leading-snug">
                  {lock.locked ? (
                    lock.reason
                  ) : (
                    <GlossaryText text={`${sc.persona.name}（${sc.persona.title}）`} />
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] font-bold text-ink-muted">
        GitHub Pages 公開時は 🌐 ブラウザ内蔵AI（Chrome・無料）、ローカル実行時は ⚡ AIサーバー連携。どちらも無ければ 🧪 デモ応答で遊べます。
      </p>
    </div>
  );
}
