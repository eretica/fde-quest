import React from 'react';
import {
  ArrowLeft,
  ClipboardList,
  Disc3,
  FastForward,
  Gauge,
  Music,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { BgmMood } from '@/audio/bgm';
import { APP_META } from '@/config/appMeta';
import { MasterVolumeControl } from './MasterVolumeControl';
import type { PlayerSettings } from '@/types';

export interface TopBarProps {
  level: number;
  levelTitle: string;
  muted: boolean;
  textSpeed: PlayerSettings['textSpeed'];
  onToggleMute: () => void;
  onCycleTextSpeed: () => void;
  onReturnTitle?: () => void;
  showReturn?: boolean;
  bgmEnabled?: boolean;
  bgmMood?: BgmMood;
  onToggleBgm?: () => void;
  isSoundRoomOpen?: boolean;
  onToggleSoundRoom?: () => void;
}

const BGM_MOOD_STYLE: Record<
  BgmMood,
  { label: string; activeBg: string; title: string }
> = {
  normal: {
    label: 'BGM♪',
    activeBg: 'bg-sticky-sky text-ink',
    title: 'BGM ON（通常ムード・クリックでOFF）',
  },
  good: {
    label: '好調♪',
    activeBg: 'bg-sticky-yellow text-ink',
    title: 'BGM ON（好調ムード・クリックでOFF）',
  },
  bad: {
    label: '緊迫♪',
    activeBg: 'bg-sticky-rose text-ink',
    title: 'BGM ON（緊迫ムード・クリックでOFF）',
  },
  epic: {
    label: '決戦♪',
    activeBg: 'bg-ink text-sticky-yellow',
    title: 'BGM ON（決裁バトル・クリックでOFF）',
  },
};

const SPEED_META: Record<
  PlayerSettings['textSpeed'],
  { label: string; icon: React.ReactNode }
> = {
  normal: {
    label: '標準',
    icon: <Gauge className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  fast: {
    label: '速い',
    icon: <FastForward className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  instant: {
    label: '一括',
    icon: <Zap className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
};

export const TopBar: React.FC<TopBarProps> = ({
  level,
  levelTitle,
  muted,
  textSpeed,
  onToggleMute,
  onCycleTextSpeed,
  onReturnTitle,
  showReturn = false,
  bgmEnabled = false,
  bgmMood = 'normal',
  onToggleBgm,
  isSoundRoomOpen = false,
  onToggleSoundRoom,
}) => {
  const speedInfo = SPEED_META[textSpeed];
  const moodInfo = BGM_MOOD_STYLE[bgmMood];

  return (
    <header className="sticky top-0 z-30 h-12 border-b-2 border-ink bg-board-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1680px] w-full items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
        {/* 左：ロゴ＋案件ボードへ戻る */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          {showReturn && onReturnTitle && (
            <button
              type="button"
              onClick={onReturnTitle}
              className="btn-pop inline-flex items-center gap-1 rounded-lg bg-board-subtle px-2.5 py-1 text-xs font-extrabold text-ink shrink-0"
              aria-label="案件ボードへ戻る"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.8} />
              <span className="hidden sm:inline">案件ボード</span>
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg border-2 border-ink bg-sticky-yellow shadow-pop-sm shrink-0">
              <ClipboardList className="w-4 h-4 text-ink" strokeWidth={2.6} />
            </span>
            <div className="min-w-0 leading-none">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-black text-sm sm:text-base text-ink tracking-tight truncate">
                  {APP_META.title}
                </span>
                <span className="hidden md:inline text-xs font-bold text-ink-muted truncate">
                  {APP_META.subtitle}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 右：FDEレベルバッジ＋設定トグル */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* FDEレベル＆肩書バッジ */}
          <div
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-sticky-yellow px-2.5 py-1 shadow-pop-sm"
            title={`FDE Lv.${level} ${levelTitle}`}
          >
            <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-xs font-extrabold text-sticky-yellow leading-none">
              Lv.{level}
            </span>
            <span className="hidden sm:inline text-xs font-extrabold text-ink leading-none">
              {levelTitle}
            </span>
          </div>

          {/* 文字送り速度切替 */}
          <button
            type="button"
            onClick={onCycleTextSpeed}
            className="btn-pop inline-flex items-center gap-1 rounded-lg bg-board-surface px-2.5 py-1 text-xs font-extrabold text-ink"
            title={`文字送り速度: ${speedInfo.label}（クリックで切替）`}
            aria-label={`文字送り速度: ${speedInfo.label}`}
          >
            {speedInfo.icon}
            <span className="hidden sm:inline">文字:{speedInfo.label}</span>
          </button>

          {/* BGMリスト（サウンドルーム） */}
          {onToggleSoundRoom && (
            <button
              type="button"
              onClick={onToggleSoundRoom}
              className={`btn-pop inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                isSoundRoomOpen
                  ? 'bg-ink text-sticky-yellow'
                  : 'bg-board-surface text-ink'
              }`}
              title="BGM ＆ 効果音リストを開く"
              aria-label="BGMリストを開く"
              aria-pressed={isSoundRoomOpen}
            >
              <Disc3 className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span className="hidden sm:inline">BGMリスト</span>
            </button>
          )}

          {/* BGM ON/OFF 切替 */}
          {onToggleBgm && (
            <button
              type="button"
              onClick={onToggleBgm}
              className={`btn-pop inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-extrabold ${
                bgmEnabled
                  ? moodInfo.activeBg
                  : 'bg-board-subtle text-ink-muted'
              }`}
              title={
                bgmEnabled
                  ? moodInfo.title
                  : 'BGM OFF（クリックでON）'
              }
              aria-label={bgmEnabled ? 'BGMをOFFにする' : 'BGMをONにする'}
              aria-pressed={bgmEnabled}
            >
              <Music
                className={`w-3.5 h-3.5 ${bgmEnabled ? '' : 'opacity-60'}`}
                strokeWidth={2.5}
              />
              <span className="hidden sm:inline">
                {bgmEnabled ? moodInfo.label : 'BGM OFF'}
              </span>
            </button>
          )}

          {/* 全体音量（マスター音量）ポップオーバー */}
          <MasterVolumeControl muted={muted} onToggleMute={onToggleMute} />

          {/* ミュート切替 */}
          <button
            type="button"
            onClick={onToggleMute}
            className={`btn-pop inline-flex items-center justify-center rounded-lg px-2 py-1 text-xs font-extrabold ${
              muted
                ? 'bg-board-subtle text-ink-muted'
                : 'bg-sticky-mint text-ink'
            }`}
            title={muted ? 'サウンドOFF（クリックでON）' : 'サウンドON（クリックでミュート）'}
            aria-label={muted ? 'サウンドをONにする' : 'サウンドをミュートにする'}
            aria-pressed={muted}
          >
            {muted ? (
              <VolumeX className="w-4 h-4" strokeWidth={2.5} />
            ) : (
              <Volume2 className="w-4 h-4" strokeWidth={2.5} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
