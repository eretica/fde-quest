import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  ClipboardList,
  Disc3,
  FastForward,
  Gauge,
  History,
  Menu,
  Music,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { BgmMood } from '@/audio/bgm';
import { APP_META } from '@/config/appMeta';
import { masterVolume, percentToVolume, volumeToPercent } from '@/audio/volume';
import { APP_VERSION } from '@/data/releaseNotes';
import { MasterVolumeControl } from './MasterVolumeControl';
import { ReleaseNotesModal } from './ReleaseNotesModal';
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

const GithubIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18.92-.26 1.9-.38 2.88-.39.98.01 1.96.13 2.88.39 2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
);

const GITHUB_URL = 'https://github.com/eretica/fde-quest';

/** < md 用：文字サイズ・BGM・音量・GitHub をまとめた「メニュー」ポップオーバー */
const MobileMenu: React.FC<{
  muted: boolean;
  textSpeed: PlayerSettings['textSpeed'];
  onCycleTextSpeed: () => void;
  bgmEnabled: boolean;
  bgmMood: BgmMood;
  onToggleBgm?: () => void;
  isSoundRoomOpen: boolean;
  onToggleSoundRoom?: () => void;
  onOpenReleaseNotes: () => void;
}> = ({
  muted,
  textSpeed,
  onCycleTextSpeed,
  bgmEnabled,
  bgmMood,
  onToggleBgm,
  isSoundRoomOpen,
  onToggleSoundRoom,
  onOpenReleaseNotes,
}) => {
  const [open, setOpen] = useState(false);
  const [percent, setPercent] = useState<number>(() =>
    volumeToPercent(masterVolume.get())
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const speedInfo = SPEED_META[textSpeed];
  const moodInfo = BGM_MOOD_STYLE[bgmMood];

  useEffect(() => masterVolume.subscribe((v) => setPercent(volumeToPercent(v))), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const rowCls =
    'btn-pop flex w-full min-h-[40px] items-center gap-2 rounded-lg px-3 text-xs font-extrabold text-ink';

  return (
    <div ref={rootRef} className="relative md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`btn-pop inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-lg px-2 text-xs font-extrabold ${
          open ? 'bg-ink text-sticky-yellow' : 'bg-board-surface text-ink'
        }`}
        aria-label="メニュー（文字送り・BGM・音量・GitHub）"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
      >
        <Menu className="w-4 h-4" strokeWidth={2.8} />
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="メニュー"
          className="absolute right-0 top-full z-40 mt-2 w-[min(18rem,calc(100vw-1.5rem))] space-y-2 rounded-lg border-2 border-ink bg-board-surface p-3 shadow-pop"
        >
          <button type="button" onClick={onCycleTextSpeed} className={`${rowCls} bg-board-surface`}>
            {speedInfo.icon}
            文字送り：{speedInfo.label}
          </button>
          {onToggleSoundRoom && (
            <button
              type="button"
              onClick={() => {
                onToggleSoundRoom();
                setOpen(false);
              }}
              aria-pressed={isSoundRoomOpen}
              className={`${rowCls} ${isSoundRoomOpen ? 'bg-ink text-sticky-yellow' : 'bg-board-surface'}`}
            >
              <Disc3 className="w-3.5 h-3.5" strokeWidth={2.5} />
              BGMリスト
            </button>
          )}
          {onToggleBgm && (
            <button
              type="button"
              onClick={onToggleBgm}
              aria-pressed={bgmEnabled}
              className={`${rowCls} ${bgmEnabled ? moodInfo.activeBg : 'bg-board-subtle text-ink-muted'}`}
            >
              <Music className="w-3.5 h-3.5" strokeWidth={2.5} />
              {bgmEnabled ? `BGM ON（${moodInfo.label}）` : 'BGM OFF'}
            </button>
          )}
          <div className="rounded-lg border-2 border-ink bg-board-subtle px-3 py-2">
            <div className="flex items-center justify-between text-xs font-black text-ink">
              <span>全体音量</span>
              <span className="font-mono tabular-nums">{muted ? 'OFF' : `${percent}%`}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={percent}
              onChange={(e) => {
                const n = Number(e.target.value);
                setPercent(n);
                masterVolume.set(percentToVolume(n));
              }}
              className="mt-1 h-8 w-full accent-ink cursor-pointer"
              aria-label="全体音量"
            />
          </div>
          <button
            type="button"
            data-open-release-notes="true"
            onClick={() => {
              setOpen(false);
              onOpenReleaseNotes();
            }}
            className={`${rowCls} bg-sticky-sky`}
          >
            <History className="w-3.5 h-3.5" strokeWidth={2.5} />
            更新履歴（{APP_VERSION}）
          </button>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${rowCls} bg-board-surface`}
          >
            <GithubIcon />
            GitHub
          </a>
        </div>
      )}
    </div>
  );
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
  const [releaseOpen, setReleaseOpen] = useState(false);

  return (
    <>
    <header className="sticky top-0 z-30 h-12 border-b-2 border-ink bg-board-surface">
      <div className="mx-auto flex h-full max-w-[1680px] w-full items-center justify-between gap-1.5 px-2 py-1.5 sm:gap-2 sm:px-5">
        {/* 左：ロゴ＋案件ボードへ戻る */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
          {showReturn && onReturnTitle && (
            <button
              type="button"
              onClick={onReturnTitle}
              className="btn-pop inline-flex h-10 min-w-10 sm:h-8 sm:min-w-8 items-center justify-center gap-1 rounded-lg bg-board-subtle px-2 text-xs font-extrabold text-ink shrink-0 sm:px-2.5"
              aria-label="案件ボードへ戻る"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.8} />
              <span className="hidden sm:inline">案件ボード</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg border-2 border-ink bg-sticky-yellow shadow-pop-sm shrink-0">
              <ClipboardList className="w-4 h-4 text-ink" strokeWidth={2.6} />
            </span>
            <div className="min-w-0 leading-none">
              <div className="flex items-baseline gap-2 min-w-0">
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
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-sticky-yellow px-1.5 py-1 shadow-pop-sm sm:px-2.5"
            title={`FDE Lv.${level} ${levelTitle}`}
          >
            <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-xs font-extrabold text-sticky-yellow leading-none">
              Lv.{level}
            </span>
            <span className="hidden sm:inline text-xs font-extrabold text-ink leading-none">
              {levelTitle}
            </span>
          </div>

          {/* md以上：従来どおり全コントロールを横展開 */}
          <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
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

          {/* 開発マイルストーン / リリースノート */}
          <button
            type="button"
            data-open-release-notes="true"
            onClick={() => setReleaseOpen(true)}
            className="btn-pop inline-flex items-center gap-1 rounded-lg bg-sticky-sky px-2 py-1 text-xs font-extrabold text-ink shrink-0"
            title="開発マイルストーン・リリースノート（課題→設計→定量効果）を見る"
            aria-label="リリースノートを開く"
          >
            <History className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="font-mono">{APP_VERSION}</span>
          </button>

          {/* GitHub リポジトリ（製作者・設計資料） */}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pop inline-flex items-center gap-1 rounded-lg bg-board-surface px-2 py-1 text-xs font-extrabold text-ink shrink-0"
            title="GitHub リポジトリ（@eretica / 設計・ソースコードを見る）"
            aria-label="GitHub リポジトリを開く"
          >
            <GithubIcon />
            <span className="hidden lg:inline">GitHub</span>
          </a>
          </div>

          {/* md未満：ミュート＋メニュー（文字送り・BGM・音量・GitHub） */}
          <button
            type="button"
            onClick={onToggleMute}
            className={`btn-pop inline-flex h-10 w-10 items-center justify-center rounded-lg text-xs font-extrabold md:hidden ${
              muted ? 'bg-board-subtle text-ink-muted' : 'bg-sticky-mint text-ink'
            }`}
            aria-label={muted ? 'サウンドをONにする' : 'サウンドをミュートにする'}
            aria-pressed={muted}
          >
            {muted ? (
              <VolumeX className="w-4 h-4" strokeWidth={2.5} />
            ) : (
              <Volume2 className="w-4 h-4" strokeWidth={2.5} />
            )}
          </button>
          <MobileMenu
            muted={muted}
            textSpeed={textSpeed}
            onCycleTextSpeed={onCycleTextSpeed}
            bgmEnabled={bgmEnabled}
            bgmMood={bgmMood}
            onToggleBgm={onToggleBgm}
            isSoundRoomOpen={isSoundRoomOpen}
            onToggleSoundRoom={onToggleSoundRoom}
            onOpenReleaseNotes={() => setReleaseOpen(true)}
          />
        </div>
      </div>
    </header>
    <ReleaseNotesModal open={releaseOpen} onClose={() => setReleaseOpen(false)} />
    </>
  );
};
