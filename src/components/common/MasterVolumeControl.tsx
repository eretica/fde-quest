import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { sfx } from '@/audio/sfx';
import {
  masterVolume,
  percentToVolume,
  shouldPlayPreview,
  volumeToPercent,
} from '@/audio/volume';

export interface MasterVolumeControlProps {
  muted: boolean;
  onToggleMute: () => void;
}

/** スライダー操作中の確認SEの最短間隔（連打防止） */
const PREVIEW_SE_INTERVAL_MS = 140;

/**
 * 全画面共通ヘッダの「全体音量」ボタン＋ポップオーバー。
 * マスター音量（SE・BGM に乗算）とミュート切替をまとめて操作する。
 */
export const MasterVolumeControl: React.FC<MasterVolumeControlProps> = ({
  muted,
  onToggleMute,
}) => {
  const [open, setOpen] = useState(false);
  const [percent, setPercent] = useState<number>(() =>
    volumeToPercent(masterVolume.get())
  );
  const lastPreviewRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);
  const panelId = useId();

  // 他の場所から変更された場合も表示を追従させる
  useEffect(
    () =>
      masterVolume.subscribe((v) => {
        setPercent(volumeToPercent(v));
      }),
    []
  );

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  // 外側クリック・Escape で閉じる
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        close(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close(true);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, close]);

  useEffect(() => {
    if (open) sliderRef.current?.focus();
  }, [open]);

  const playPreview = () => {
    if (muted) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (shouldPlayPreview(now, lastPreviewRef.current, PREVIEW_SE_INTERVAL_MS)) {
      lastPreviewRef.current = now;
      sfx.playClick();
    }
  };

  const handleChange = (nextPercent: number) => {
    setPercent(nextPercent);
    masterVolume.set(percentToVolume(nextPercent));
    playPreview();
  };

  const handleToggle = () => {
    if (!muted) sfx.playClick();
    setOpen((prev) => !prev);
  };

  const displayLabel = muted ? 'ミュート' : `${percent}%`;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        className={`btn-pop inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold ${
          open ? 'bg-ink text-sticky-yellow' : 'bg-board-surface text-ink'
        }`}
        title={`全体音量: ${displayLabel}（クリックで調整）`}
        aria-label={`全体音量を調整（現在 ${displayLabel}）`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2.5} />
        <span className="hidden sm:inline font-mono tabular-nums">
          {muted ? 'OFF' : `${percent}%`}
        </span>
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="全体音量"
          className="absolute right-0 top-full mt-2 z-40 w-64 rounded-lg border-2 border-ink bg-board-surface p-3 shadow-pop"
        >
          <div className="flex items-center justify-between text-xs font-black text-ink">
            <span>全体音量（BGM・SE）</span>
            <span className="font-mono tabular-nums px-2 py-0.5 rounded bg-board-subtle border border-ink/20">
              {percent}%
            </span>
          </div>
          <input
            ref={sliderRef}
            type="range"
            min={0}
            max={100}
            step={5}
            value={percent}
            onChange={(e) => handleChange(Number(e.target.value))}
            className="mt-2 w-full accent-ink cursor-pointer"
            aria-label="全体音量"
            aria-valuetext={`${percent}%`}
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-ink-muted leading-tight">
              個別の音量はBGMリストで調整
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              className={`btn-pop inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold shrink-0 ${
                muted ? 'bg-board-subtle text-ink-muted' : 'bg-sticky-mint text-ink'
              }`}
              aria-pressed={muted}
              aria-label={muted ? 'サウンドをONにする' : 'サウンドをミュートにする'}
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" strokeWidth={2.5} />
              ) : (
                <Volume2 className="w-3.5 h-3.5" strokeWidth={2.5} />
              )}
              {muted ? 'ミュート中' : 'ミュート'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
