import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, RotateCcw, Sparkles, Target, X } from 'lucide-react';
import {
  buildFdeProfile,
  FDE_AXES,
  loadDiagnosisStats,
  pickWeaknessDrills,
  recordDrillSuccess,
  resetDiagnosisStats,
  type FdeDiagnosisStats,
  type MicroDrillOption,
} from '@/engine/fdeDiagnosis';
import { sfx } from '@/audio/sfx';

export interface FdeDiagnosisModalProps {
  open: boolean;
  onClose: () => void;
}

/** SVG 5軸レーダーチャート（軽量・外部依存ゼロ） */
function FiveAxisRadar({ scores }: { scores: Record<string, number> }) {
  const cx = 110;
  const cy = 105;
  const r = 72;
  const point = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return [cx + Math.cos(angle) * r * ratio, cy + Math.sin(angle) * r * ratio] as const;
  };
  const ring = (ratio: number) =>
    FDE_AXES.map((_, i) => point(i, ratio).join(',')).join(' ');
  const dataPoints = FDE_AXES.map((a, i) => point(i, (scores[a.id] ?? 50) / 100).join(',')).join(' ');

  return (
    <svg viewBox="0 0 220 215" className="w-full max-w-[230px] mx-auto" role="img" aria-label="FDE 5軸診断レーダー">
      {[0.33, 0.66, 1].map((ratio) => (
        <polygon
          key={ratio}
          points={ring(ratio)}
          fill={ratio === 1 ? '#FFFDF5' : 'none'}
          stroke="#1E293B"
          strokeOpacity={ratio === 1 ? 0.35 : 0.16}
          strokeWidth={ratio === 1 ? 1.5 : 1}
        />
      ))}
      {FDE_AXES.map((a, i) => {
        const [x, y] = point(i, 1);
        const [lx, ly] = point(i, 1.24);
        return (
          <g key={a.id}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#1E293B" strokeOpacity={0.2} strokeWidth={1} />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-ink text-[10px] font-black"
            >
              {a.shortLabel}
            </text>
          </g>
        );
      })}
      <polygon
        points={dataPoints}
        fill="#34D399"
        fillOpacity={0.38}
        stroke="#0F172A"
        strokeWidth={2.2}
      />
      {FDE_AXES.map((a, i) => {
        const [x, y] = point(i, (scores[a.id] ?? 50) / 100);
        return <circle key={a.id} cx={x} cy={y} r={3.5} fill="#FACC15" stroke="#0F172A" strokeWidth={1.6} />;
      })}
    </svg>
  );
}

export function FdeDiagnosisModal({ open, onClose }: FdeDiagnosisModalProps) {
  const [tab, setTab] = useState<'karte' | 'drill'>('karte');
  const [stats, setStats] = useState<FdeDiagnosisStats>(() => loadDiagnosisStats());
  const profile = useMemo(() => buildFdeProfile(stats), [stats]);
  const drills = useMemo(() => pickWeaknessDrills(profile.weakestAxis.id, 3), [profile.weakestAxis.id]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [picked, setPicked] = useState<MicroDrillOption | null>(null);

  if (!open) return null;

  const currentDrill = drills[drillIdx % drills.length]!;

  const handlePickOption = (opt: MicroDrillOption) => {
    if (picked) return;
    setPicked(opt);
    if (opt.verdict === 'best') {
      sfx.playPanelFanfare();
      setStats(recordDrillSuccess(currentDrill.axis));
    } else if (opt.verdict === 'ng') {
      sfx.playBadHit();
    } else {
      sfx.playClick();
    }
  };

  const handleNextDrill = () => {
    sfx.playClick();
    setPicked(null);
    setDrillIdx((i) => (i + 1) % drills.length);
  };

  const handleReset = () => {
    sfx.playClick();
    setStats(resetDiagnosisStats());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="FDEクセ診断カルテと30秒マイクロドリル"
    >
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl border-[3px] border-ink bg-board-surface shadow-pop overflow-hidden">
        {/* ヘッダー */}
        <div className="shrink-0 px-4 py-3 border-b-2 border-ink bg-board-manila flex items-center gap-2">
          <Activity className="w-5 h-5 text-ink shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-ink truncate">
              🩺 FDEクセ診断カルテ × 30秒マイクロドリル
            </h2>
            <p className="text-[11px] font-bold text-ink-muted">
              AI実戦ログから5軸の傾向を可視化し、弱点だけを30秒で反復練習（実験機能）
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onClose();
            }}
            className="btn-pop ml-auto shrink-0 rounded-xl bg-sticky-yellow px-2.5 py-1 text-xs font-black text-ink inline-flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            閉じる
          </button>
        </div>

        {/* タブ切替 */}
        <div className="shrink-0 px-4 py-2 border-b-2 border-ink bg-white flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setTab('karte');
            }}
            className={`btn-pop px-3 py-1.5 rounded-xl text-xs font-black text-ink inline-flex items-center gap-1.5 ${
              tab === 'karte' ? 'bg-sticky-yellow' : 'bg-board-subtle'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            診断カルテ（累計 {profile.totalTurns} ターン）
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setTab('drill');
            }}
            className={`btn-pop px-3 py-1.5 rounded-xl text-xs font-black text-ink inline-flex items-center gap-1.5 ${
              tab === 'drill' ? 'bg-sticky-mint' : 'bg-board-subtle'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            30秒弱点ドリル（正解 {profile.drillCleared} 問）
          </button>
        </div>

        {/* 本文 */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          {tab === 'karte' ? (
            <>
              {profile.totalTurns === 0 && (
                <div className="rounded-xl border-2 border-dashed border-ink/50 bg-sticky-sky/30 px-3 py-2 text-xs font-bold text-ink">
                  まだAI実戦の会話ログがありません（初期値50で表示中）。AI実戦を数ターン遊ぶか、下の「30秒弱点ドリル」を解くとあなたの傾向がリアルタイムに更新されます！
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div className="sticky-note border-ink bg-[#FFFDF5] p-3">
                  <FiveAxisRadar scores={profile.scores} />
                </div>
                <div className="space-y-2">
                  {FDE_AXES.map((axis) => {
                    const score = profile.scores[axis.id];
                    const isWeak = axis.id === profile.weakestAxis.id;
                    return (
                      <div key={axis.id} className="space-y-0.5">
                        <div className="flex items-center justify-between text-xs font-black text-ink">
                          <span className="inline-flex items-center gap-1">
                            {axis.label}
                            {isWeak && (
                              <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-rose text-[10px]">
                                伸びしろ
                              </span>
                            )}
                          </span>
                          <span className="font-mono">{score}</span>
                        </div>
                        <div className="h-2.5 rounded-full border border-ink bg-white overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              score >= 75 ? 'bg-sticky-mint' : score >= 55 ? 'bg-sticky-yellow' : 'bg-sticky-coral'
                            }`}
                            style={{ width: `${score}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="sticky-note border-ink bg-[#FFFBE6] p-3 space-y-1.5">
                <div className="text-xs font-black text-ink">
                  🎯 いま一番伸ばすと効くポイント：{profile.weakestAxis.label}
                </div>
                <p className="text-xs font-bold text-ink/85 leading-relaxed">{profile.weakestAxis.advice}</p>
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setTab('drill');
                      setPicked(null);
                      setDrillIdx(0);
                    }}
                    className="btn-pop rounded-xl bg-sticky-mint px-3 py-1.5 text-xs font-black text-ink inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    この弱点の30秒ドリルを解く →
                  </button>
                  {profile.totalTurns > 0 && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-pop rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-black text-ink-muted inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      診断ログをリセット
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-yellow text-[11px] font-black text-ink">
                  重点テーマ：{FDE_AXES.find((a) => a.id === currentDrill.axis)?.label}
                </span>
                <span className="font-mono text-xs font-black text-ink-muted">
                  Q{(drillIdx % drills.length) + 1} / {drills.length}
                </span>
              </div>

              <div className="sticky-note border-ink bg-[#F0F9FF] p-3 space-y-1.5">
                <div className="text-[11px] font-black text-sticky-sky-deep">{currentDrill.scene}</div>
                <p className="text-sm sm:text-base font-black text-ink leading-relaxed">
                  {currentDrill.clientLine}
                </p>
              </div>

              <div className="space-y-2">
                {currentDrill.options.map((opt) => {
                  const isPicked = picked?.id === opt.id;
                  const tone =
                    !picked
                      ? 'bg-white hover:bg-sticky-yellow/30'
                      : opt.verdict === 'best'
                        ? 'bg-sticky-mint/60 ring-2 ring-ink'
                        : isPicked && opt.verdict === 'ng'
                          ? 'bg-sticky-rose/60'
                          : 'bg-white/60 opacity-75';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(picked)}
                      onClick={() => handlePickOption(opt)}
                      className={`btn-pop w-full text-left rounded-xl border-2 border-ink px-3 py-2.5 text-xs sm:text-sm font-bold text-ink leading-snug transition-colors ${tone}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div
                  className={`rounded-xl border-2 border-ink p-3 space-y-2 ${
                    picked.verdict === 'best'
                      ? 'bg-sticky-mint/50'
                      : picked.verdict === 'ng'
                        ? 'bg-sticky-rose/45'
                        : 'bg-sticky-yellow/45'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-black text-ink">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {picked.verdict === 'best'
                      ? '✨ ベスト切り返し！（診断スコア +1 反映）'
                      : picked.verdict === 'ng'
                        ? '⚠️ 現場でつまずきやすいパターン'
                        : '💡 悪くないが、もう一歩踏み込める'}
                  </div>
                  <p className="text-xs font-bold text-ink/90 leading-relaxed">{picked.feedback}</p>
                  <button
                    type="button"
                    onClick={handleNextDrill}
                    className="btn-pop rounded-xl bg-sticky-yellow px-3 py-1.5 text-xs font-black text-ink"
                  >
                    次の30秒ドリルへ →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
