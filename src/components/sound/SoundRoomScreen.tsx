import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Disc3,
  Music,
  Play,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { bgm, type BgmMood } from '@/audio/bgm';
import { sfx } from '@/audio/sfx';

export interface SoundRoomScreenProps {
  activeMood: BgmMood;
  isPlaying: boolean;
  muted: boolean;
  onSelectMood: (mood: BgmMood) => void;
  onStopBgm: () => void;
  onToggleMute: () => void;
  onClose: () => void;
}

interface BgmTrackMeta {
  mood: BgmMood;
  number: string;
  title: string;
  subtitle: string;
  bpm: number;
  chords: string;
  waveInfo: string;
  scene: string;
  badgeBg: string;
}

const BGM_TRACKS: BgmTrackMeta[] = [
  {
    mood: 'normal',
    number: '01',
    title: 'ホワイトボード会議の午後',
    subtitle: '通常ムード — 明るく知的なインディーオフィス調',
    bpm: 108,
    chords: 'Cmaj7 → Am7 → Fmaj7 → G6',
    waveInfo: 'Triangle Arp + Sine Lead / LPF 1900Hz',
    scene: '案件ボード・ブリーフィング・通常時のヒアリング商談',
    badgeBg: 'bg-sticky-sky text-ink',
  },
  {
    mood: 'good',
    number: '02',
    title: '突破口！要件発掘フィーバー',
    subtitle: '好調ムード — メジャーコード＆キラキラ上声ベル',
    bpm: 118,
    chords: 'Fmaj7 → G7 → Em7 → Am7',
    waveInfo: 'Triangle Arp + Bright Sine Bell / LPF 2600Hz',
    scene: '信頼70以上・チェイン連続発動・提案シナジー成立・好成績リザルト',
    badgeBg: 'bg-sticky-yellow text-ink',
  },
  {
    mood: 'bad',
    number: '03',
    title: '地雷接近・緊迫の商談室',
    subtitle: '緊迫ムード — マイナー基調＋低音ベース鼓動＋タイトな刻み',
    bpm: 114,
    chords: 'Dm → Bb → Gm → A7',
    waveInfo: 'Sawtooth Arp + Triangle Lead / LPF 1450Hz',
    scene: '信頼35以下・ミス／地雷ヒット・反論失敗・炎上危機',
    badgeBg: 'bg-sticky-rose text-ink',
  },
  {
    mood: 'epic',
    number: '04',
    title: '決裁会議・最後の砦',
    subtitle: '決戦ムード — 重厚なパワーコード＋ティンパニ風キック＋ブラス風の主題',
    bpm: 92,
    chords: 'Dm → Bb → Gm → A7',
    waveInfo: 'Sawtooth Arp + Sawtooth Lead + Timpani Kick / LPF 1750Hz',
    scene: '決裁バトル（最終決裁会議）',
    badgeBg: 'bg-ink text-sticky-yellow',
  },
];

interface SfxButtonMeta {
  id: string;
  label: string;
  tag: string;
  color: string;
  play: () => void;
}

const SFX_LIST: SfxButtonMeta[] = [
  {
    id: 'card_play',
    label: 'カード選択',
    tag: '操作',
    color: 'bg-board-subtle',
    play: () => sfx.playCardPlay(),
  },
  {
    id: 'card_impact',
    label: 'カード投擲ヒット！',
    tag: '演出',
    color: 'bg-sticky-yellow',
    play: () => sfx.playCardImpact(),
  },
  {
    id: 'inspire',
    label: '💡 ひらめきチャイム',
    tag: '新機能',
    color: 'bg-sticky-yellow',
    play: () => sfx.playInspire(),
  },
  {
    id: 'dot_gain',
    label: '信頼ドット着弾（＋）',
    tag: '演出',
    color: 'bg-sticky-mint',
    play: () => {
      [0, 1, 2, 3].forEach((i) => {
        window.setTimeout(() => sfx.playDotHit(i, true), i * 95);
      });
    },
  },
  {
    id: 'dot_loss',
    label: '信頼ドット削れ（−）',
    tag: '演出',
    color: 'bg-sticky-rose',
    play: () => {
      [0, 1, 2].forEach((i) => {
        window.setTimeout(() => sfx.playDotHit(i, false), i * 100);
      });
    },
  },
  {
    id: 'panel_hint',
    label: '手がかり判明',
    tag: '発掘',
    color: 'bg-sticky-sky',
    play: () => sfx.playPanelHint(),
  },
  {
    id: 'panel_unlock',
    label: '要件パネル確定！',
    tag: '発掘',
    color: 'bg-sticky-mint',
    play: () => sfx.playPanelUnlock(),
  },
  {
    id: 'new_statement',
    label: '✨ 新たな本音出現',
    tag: '発掘',
    color: 'bg-sticky-coral',
    play: () => sfx.playNewStatement(),
  },
  {
    id: 'combo',
    label: 'チェインコンボ！',
    tag: '発掘',
    color: 'bg-sticky-yellow',
    play: () => sfx.playCombo(2),
  },
  {
    id: 'bad_hit',
    label: 'ズレ・地雷ダメージ',
    tag: '警告',
    color: 'bg-sticky-rose',
    play: () => sfx.playBadHit(),
  },
  {
    id: 'objection_ok',
    label: '決裁者を説得！',
    tag: '反論',
    color: 'bg-sticky-mint',
    play: () => sfx.playObjectionSuccess(),
  },
  {
    id: 'level_up',
    label: '🎉 レベルアップ！',
    tag: '報酬',
    color: 'bg-sticky-yellow',
    play: () => sfx.playLevelUp(),
  },
];

const EQ_BARS = [0.45, 0.9, 0.65, 1, 0.55];

export const SoundRoomScreen: React.FC<SoundRoomScreenProps> = ({
  activeMood,
  isPlaying,
  muted,
  onSelectMood,
  onStopBgm,
  onToggleMute,
  onClose,
}) => {
  const [lastSfxId, setLastSfxId] = useState<string | null>(null);
  const [bgmVolume, setBgmVolume] = useState<number>(() =>
    Math.round(bgm.getVolume() * 100)
  );
  const [sfxVolume, setSfxVolume] = useState<number>(() =>
    Math.round(sfx.getVolume() * 100)
  );

  const handleBgmVolumeChange = (pct: number) => {
    setBgmVolume(pct);
    bgm.setVolume(pct / 100);
  };

  const handleSfxVolumeChange = (pct: number) => {
    setSfxVolume(pct);
    sfx.setVolume(pct / 100);
  };

  const handlePlaySfx = (item: SfxButtonMeta) => {
    if (muted) {
      onToggleMute();
      window.setTimeout(() => item.play(), 40);
    } else {
      item.play();
    }
    setLastSfxId(item.id);
    window.setTimeout(() => {
      setLastSfxId((cur) => (cur === item.id ? null : cur));
    }, 450);
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* ヘッダー */}
      <section className="card-pop bg-board-surface p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl border-2 border-ink bg-sticky-yellow shadow-pop-sm flex items-center justify-center shrink-0">
            <Disc3
              className={`w-6 h-6 text-ink ${isPlaying && !muted ? 'animate-spin' : ''}`}
              style={{ animationDuration: '4s' }}
              strokeWidth={2.4}
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-accent-primary">
              <Music className="w-3.5 h-3.5" />
              <span>WEB AUDIO SYNTH SOUND ROOM</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-ink tracking-tight">
              FDEクエスト BGM ＆ 効果音リスト
            </h1>
            <p className="text-xs sm:text-sm font-bold text-ink-muted mt-0.5">
              外部音源ゼロ・Web Audio API リアルタイム合成の3ムードBGMと効果音を聴き比べできます
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {muted && (
            <button
              type="button"
              onClick={onToggleMute}
              className="btn-pop inline-flex items-center gap-1.5 rounded-xl bg-sticky-rose px-3 py-2 text-xs font-extrabold text-ink"
            >
              <VolumeX className="w-4 h-4" />
              <span>ミュート解除して聴く</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-pop inline-flex items-center gap-1.5 rounded-xl bg-board-subtle px-3.5 py-2 text-xs sm:text-sm font-extrabold text-ink"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.6} />
            <span>元の画面に戻る</span>
          </button>
        </div>
      </section>

      {/* 個別ボリューム調整バー（ヘッダの全体音量と掛け合わせて鳴る） */}
      <section className="card-pop bg-board-surface p-4 sm:p-5">
        <p className="mb-3 text-[11px] sm:text-xs font-bold text-ink-muted">
          ここで決めた音量に、画面上部の「全体音量」が掛け合わされます。
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-black text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Music className="w-4 h-4 text-accent-primary" />
                <span>BGM 音量</span>
              </span>
              <span className="font-mono px-2 py-0.5 rounded bg-board-subtle border border-ink/20">
                {bgmVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={bgmVolume}
              onChange={(e) => handleBgmVolumeChange(Number(e.target.value))}
              className="w-full accent-ink cursor-pointer"
              aria-label="BGM 音量"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-black text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-amber-500" />
                <span>SE（効果音）音量</span>
              </span>
              <span className="font-mono px-2 py-0.5 rounded bg-board-subtle border border-ink/20">
                {sfxVolume}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={sfxVolume}
              onChange={(e) => handleSfxVolumeChange(Number(e.target.value))}
              onPointerUp={() => {
                if (!muted) sfx.playClick();
              }}
              className="w-full accent-ink cursor-pointer"
              aria-label="SE 音量"
            />
          </div>
        </div>
      </section>

      {/* BGM 3曲リスト */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-black text-ink flex items-center gap-2">
            <Music className="w-5 h-5 text-accent-primary" />
            <span>ループBGM（全 {BGM_TRACKS.length} 曲）</span>
          </h2>
          {isPlaying && !muted && (
            <button
              type="button"
              onClick={onStopBgm}
              className="btn-pop inline-flex items-center gap-1.5 rounded-lg bg-board-subtle px-3 py-1.5 text-xs font-extrabold text-ink"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>BGMを停止</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {BGM_TRACKS.map((track) => {
            const playingThis = isPlaying && !muted && activeMood === track.mood;
            return (
              <motion.div
                key={track.mood}
                whileHover={{ y: -2 }}
                className={`card-pop p-4 sm:p-5 transition-colors ${
                  playingThis
                    ? 'bg-board-surface ring-2 ring-ink'
                    : 'bg-board-surface/90'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() =>
                        playingThis ? onStopBgm() : onSelectMood(track.mood)
                      }
                      className={`btn-pop w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        playingThis ? track.badgeBg : 'bg-board-subtle text-ink'
                      }`}
                      aria-label={
                        playingThis
                          ? `${track.title} を停止`
                          : `${track.title} を再生`
                      }
                    >
                      {playingThis ? (
                        <Square className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md border border-ink font-mono text-[11px] font-black ${track.badgeBg}`}
                        >
                          TRACK {track.number}
                        </span>
                        <h3 className="text-base sm:text-lg font-black text-ink">
                          {track.title}
                        </h3>
                        {playingThis && (
                          <span className="inline-flex items-end gap-0.5 h-4 px-1.5">
                            {EQ_BARS.map((scale, idx) => (
                              <motion.span
                                key={idx}
                                className="w-1 rounded-full bg-ink"
                                animate={{
                                  height: [
                                    `${Math.round(scale * 35)}%`,
                                    `${Math.round(scale * 100)}%`,
                                    `${Math.round(scale * 45)}%`,
                                  ],
                                }}
                                transition={{
                                  duration: 0.45 + idx * 0.08,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                }}
                              />
                            ))}
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm font-bold text-ink-muted">
                        {track.subtitle}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-board-subtle border border-ink/20 font-mono text-ink">
                          BPM {track.bpm}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-board-subtle border border-ink/20 font-mono text-ink">
                          {track.chords}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-board-subtle border border-ink/20 text-ink-muted">
                          {track.waveInfo}
                        </span>
                      </div>

                      <p className="text-xs text-ink-muted font-medium pt-0.5">
                        <span className="font-extrabold text-ink">使用シーン：</span>
                        {track.scene}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex sm:flex-col items-end justify-end gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        playingThis ? onStopBgm() : onSelectMood(track.mood)
                      }
                      className={`btn-pop inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-black ${
                        playingThis ? 'bg-ink text-white' : track.badgeBg
                      }`}
                    >
                      {playingThis ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>停止する</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>この曲を聴く</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 効果音サウンドボード */}
      <section className="card-pop bg-board-surface p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-black text-ink flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>効果音（SE）サウンドボード</span>
          </h2>
          <span className="text-xs font-bold text-ink-muted inline-flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5" />
            <span>クリックで即再生</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {SFX_LIST.map((item) => {
            const active = lastSfxId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handlePlaySfx(item)}
                className={`btn-pop text-left rounded-xl p-3 flex flex-col gap-1 transition-all ${
                  item.color
                } ${active ? 'ring-2 ring-ink -translate-y-0.5' : ''}`}
              >
                <span className="text-[10px] font-black uppercase tracking-wider text-ink/70">
                  {item.tag}
                </span>
                <span className="text-xs sm:text-sm font-black text-ink leading-snug">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
