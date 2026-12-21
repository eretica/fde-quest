import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { LEVEL_RULES, LIVE_MEETING_SCENARIOS, SCENARIOS_BY_ID } from '@/data';
import { getLevelInfo } from '@/engine';
import { useGameStore, useProgressStore } from '@/store';
import { useLevelReveal } from '@/components/common/levelReveal';
import { sfx } from '@/audio/sfx';
import { bgm, type BgmMood } from '@/audio/bgm';
import { ErrorBoundary, TopBar } from '@/components/common';
import { LoadingFallback } from '@/components/common/LoadingFallback';
import { TitleBoardScreen } from '@/components/board/TitleBoardScreen';
import { isLiveMeetingLocked } from '@/components/live/LiveMeetingStagePicker';
import { navigate, parseHashRoute, useRouteHash } from '@/routing/hashRoute';
import { TutorialHost } from '@/components/tutorial/TutorialHost';
import type { PlayerSettings } from '@/types';

// 重い画面は初回表示に不要なので遅延ロード（TitleBoardScreen のみ即時）
const BriefingDeckScreen = lazy(() =>
  import('@/components/briefing/BriefingDeckScreen').then((m) => ({ default: m.BriefingDeckScreen }))
);
const HearingScreen = lazy(() =>
  import('@/components/hearing/HearingScreen').then((m) => ({ default: m.HearingScreen }))
);
const LiveMeetingScreen = lazy(() =>
  import('@/components/live/LiveMeetingScreen').then((m) => ({ default: m.LiveMeetingScreen }))
);
const LiveMeetingHubScreen = lazy(() =>
  import('@/components/live/LiveMeetingHubScreen').then((m) => ({ default: m.LiveMeetingHubScreen }))
);
const AiVoiceHearingScreen = lazy(() =>
  import('@/components/hearing/AiVoiceHearingScreen').then((m) => ({ default: m.AiVoiceHearingScreen }))
);
const ProposalBuilderScreen = lazy(() =>
  import('@/components/proposal/ProposalBuilderScreen').then((m) => ({ default: m.ProposalBuilderScreen }))
);
const NemawashiScreen = lazy(() =>
  import('@/components/nemawashi/NemawashiScreen').then((m) => ({ default: m.NemawashiScreen }))
);
const ExecutiveBossScreen = lazy(() =>
  import('@/components/nemawashi/ExecutiveBossScreen').then((m) => ({ default: m.ExecutiveBossScreen }))
);
const ExecutiveResultScreen = lazy(() =>
  import('@/components/nemawashi/ExecutiveResultScreen').then((m) => ({ default: m.ExecutiveResultScreen }))
);
const ObjectionBattleScreen = lazy(() =>
  import('@/components/objection/ObjectionBattleScreen').then((m) => ({ default: m.ObjectionBattleScreen }))
);
const ResultScreen = lazy(() =>
  import('@/components/result/ResultScreen').then((m) => ({ default: m.ResultScreen }))
);
const SoundRoomScreen = lazy(() =>
  import('@/components/sound/SoundRoomScreen').then((m) => ({ default: m.SoundRoomScreen }))
);

const TEXT_SPEED_ORDER: PlayerSettings['textSpeed'][] = [
  'normal',
  'fast',
  'instant',
];

const BGM_STORAGE_KEY = 'fde-quest-bgm-enabled';

function loadInitialBgmEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(BGM_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export default function App() {
  const phase = useGameStore((s) => s.phase);
  const hearingAdapterMode = useGameStore((s) => s.hearingAdapterMode);
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const hearing = useGameStore((s) => s.hearing);
  const lastOutcome = useGameStore((s) => s.lastOutcome);
  const proposalPlacement = useGameStore((s) => s.proposalPlacement);
  const objectionResults = useGameStore((s) => s.objectionResults);
  const result = useGameStore((s) => s.result);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const startLiveMeeting = useGameStore((s) => s.startLiveMeeting);
  const selectedLiveMeetingId = useGameStore((s) => s.selectedLiveMeetingId);
  const liveMeetingRecords = useProgressStore((s) => s.liveMeetingRecords);
  const routeHash = useRouteHash();
  const route = useMemo(() => parseHashRoute(routeHash), [routeHash]);

  const exp = useProgressStore((s) => s.exp);
  const settings = useProgressStore((s) => s.settings);
  const toggleMuted = useProgressStore((s) => s.toggleMuted);
  const setTextSpeed = useProgressStore((s) => s.setTextSpeed);

  const [bgmEnabled, setBgmEnabled] = useState<boolean>(loadInitialBgmEnabled);
  const [showSoundRoom, setShowSoundRoom] = useState<boolean>(false);
  const [previewMood, setPreviewMood] = useState<BgmMood | null>(null);

  // ハッシュ → ゲーム状態（直リンク・リロード・戻る/進む）。#/ai/stage/N はそのステージを開始、#/ai と #/ はライブ商談を抜ける
  useEffect(() => {
    if (route.kind === 'ai_stage') {
      const target = LIVE_MEETING_SCENARIOS.find((sc) => sc.stage.number === route.stage);
      if (!target || isLiveMeetingLocked(target, liveMeetingRecords).locked) {
        navigate({ kind: 'ai_hub' }, { replace: true });
        return;
      }
      const g = useGameStore.getState();
      if (g.phase !== 'live_meeting' || g.selectedLiveMeetingId !== target.id) startLiveMeeting(target.id);
      return;
    }
    if (useGameStore.getState().phase === 'live_meeting') returnToTitle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  // ゲーム状態 → ハッシュ（アプリ内の操作でステージに入った／出たとき URL を合わせる）
  const prevPhaseRef = useRef(phase);
  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = phase;
    if (phase === 'live_meeting') {
      const sc = LIVE_MEETING_SCENARIOS.find((x) => x.id === selectedLiveMeetingId);
      if (sc && parseHashRoute(window.location.hash).kind !== 'ai_stage') {
        navigate({ kind: 'ai_stage', stage: sc.stage.number });
      } else if (sc) {
        const cur = parseHashRoute(window.location.hash);
        if (cur.kind === 'ai_stage' && cur.stage !== sc.stage.number) {
          navigate({ kind: 'ai_stage', stage: sc.stage.number }, { replace: true });
        }
      }
    } else if (prev === 'live_meeting' && parseHashRoute(window.location.hash).kind === 'ai_stage') {
      // アプリ内の「戻る」: ステージのURLをハブに置き換える（ブラウザ戻るでステージに再突入しない）
      navigate({ kind: 'ai_hub' }, { replace: true });
    }
  }, [phase, selectedLiveMeetingId]);

  const levelInfo = useMemo(() => getLevelInfo(exp, LEVEL_RULES), [exp]);
  // リザルトでレベルアップしたときは、演出（カットイン／成長レポート）と同時にヘッダーの Lv を上げる
  const levelRevealed = useLevelReveal((s) => s.revealed);
  const heldLevel =
    phase === 'executive_result' && result && result.newLevel > result.previousLevel && !levelRevealed
      ? result.previousLevel
      : undefined;
  const shownLevel = heldLevel ?? levelInfo.level;
  const shownLevelTitle =
    heldLevel !== undefined
      ? LEVEL_RULES.find((r) => r.level === heldLevel)?.title ?? levelInfo.currentRule.title
      : levelInfo.currentRule.title;

  // ゲーム状態に応じた3ムードBGM自動算出
  const bgmMood: BgmMood = useMemo(() => {
    if (phase === 'hearing' && hearing) {
      if (
        hearing.trust <= 35 ||
        (lastOutcome?.feedbackTag === 'landmine_hit' && lastOutcome.trustDelta < 0) ||
        lastOutcome?.feedbackTag === 'miss'
      ) {
        return 'bad';
      }
      if (hearing.trust >= 70 || hearing.comboStreak >= 1) {
        return 'good';
      }
      return 'normal';
    }

    if (phase === 'proposal') {
      const scenario = selectedScenarioId
        ? SCENARIOS_BY_ID[selectedScenarioId]
        : undefined;
      if (scenario) {
        const picked = new Set(
          Object.values(proposalPlacement).filter((v): v is string => Boolean(v))
        );
        const hasSynergy = scenario.synergies.some((syn) =>
          syn.requiredOptionIds.every((id) => picked.has(id))
        );
        if (hasSynergy) return 'good';
      }
      return 'normal';
    }

    if (phase === 'objection') {
      const lastObj = objectionResults[objectionResults.length - 1];
      if ((hearing && hearing.trust <= 35) || lastObj?.outcome === 'failed') {
        return 'bad';
      }
      if (lastObj?.outcome === 'perfect') {
        return 'good';
      }
      return 'normal';
    }

    // Phase 3: 決裁バトルは壮大な専用BGM。Phase 4 はランクに応じたムードへ
    if (phase === 'executive_boss') return 'epic';

    if ((phase === 'result' || phase === 'executive_result') && result) {
      if (result.rank === 'F' || result.triggeredBurnouts.length >= 2) {
        return 'bad';
      }
      if (result.rank === 'S' || result.rank === 'A' || result.rank === 'B') {
        return 'good';
      }
      return 'normal';
    }

    return 'normal';
  }, [
    phase,
    hearing,
    lastOutcome,
    selectedScenarioId,
    proposalPlacement,
    objectionResults,
    result,
  ]);

  const activeBgmMood: BgmMood =
    showSoundRoom && previewMood ? previewMood : bgmMood;

  const effectiveBgmOn = bgmEnabled && !settings.muted;

  // ミュート設定を Web Audio SFX / BGM へ常時同期
  useEffect(() => {
    sfx.setMuted(settings.muted);
    bgm.setEnabled(effectiveBgmOn);
  }, [settings.muted, effectiveBgmOn]);

  // BGMムードを同期
  useEffect(() => {
    bgm.setMood(activeBgmMood);
  }, [activeBgmMood]);

  // 最初のユーザー操作時にBGMを自動再生開始（ブラウザ自動再生ポリシー対策）
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleFirstGesture = () => {
      bgm.startIfEnabled();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !settings.muted;
    toggleMuted();
    sfx.setMuted(nextMuted);
    bgm.setEnabled(bgmEnabled && !nextMuted);
    if (!nextMuted) {
      sfx.playClick();
      if (bgmEnabled) {
        bgm.startIfEnabled();
      }
    }
  };

  const handleToggleBgm = () => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    try {
      window.localStorage.setItem(BGM_STORAGE_KEY, String(next));
    } catch {
      // ignore storage errors
    }
    bgm.setEnabled(next && !settings.muted);
    if (next && !settings.muted) {
      sfx.playClick();
      bgm.startIfEnabled();
    } else if (!settings.muted) {
      sfx.playClick();
    }
  };

  const handleCycleTextSpeed = () => {
    sfx.playClick();
    const currentIdx = TEXT_SPEED_ORDER.indexOf(settings.textSpeed);
    const nextSpeed =
      TEXT_SPEED_ORDER[(currentIdx + 1) % TEXT_SPEED_ORDER.length] ?? 'normal';
    setTextSpeed(nextSpeed);
  };

  const handleReturnTitle = () => {
    sfx.playClick();
    if (route.kind !== 'home' && phase === 'title') navigate({ kind: 'home' });
    setShowSoundRoom(false);
    setPreviewMood(null);
    returnToTitle();
  };

  const handleToggleSoundRoom = () => {
    sfx.playClick();
    setShowSoundRoom((prev) => {
      if (prev) setPreviewMood(null);
      return !prev;
    });
  };

  const handleSelectPreviewMood = (mood: BgmMood) => {
    setPreviewMood(mood);
    if (settings.muted) {
      toggleMuted();
      sfx.setMuted(false);
    }
    if (!bgmEnabled) {
      setBgmEnabled(true);
      try {
        window.localStorage.setItem(BGM_STORAGE_KEY, 'true');
      } catch {
        // ignore storage errors
      }
    }
    bgm.setEnabled(true);
    bgm.setMood(mood);
    bgm.startIfEnabled();
  };

  const handleStopBgmFromRoom = () => {
    setBgmEnabled(false);
    try {
      window.localStorage.setItem(BGM_STORAGE_KEY, 'false');
    } catch {
      // ignore storage errors
    }
    bgm.setEnabled(false);
  };

  // 画面が切り替わったら先頭へ戻す（長いリザルトから戻ったときに途中位置のまま表示されない）
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase, showSoundRoom]);

  const isViewportLockedPhase =
    !showSoundRoom &&
    (phase === 'briefing' ||
      phase === 'hearing' ||
      phase === 'proposal' ||
      phase === 'nemawashi' ||
      phase === 'executive_boss' ||
      phase === 'live_meeting');

  const renderPhaseScreen = () => {
    switch (phase) {
      case 'title':
        return route.kind === 'ai_hub' ? <LiveMeetingHubScreen /> : <TitleBoardScreen />;
      case 'briefing':
        return <BriefingDeckScreen />;
      case 'hearing':
        return hearingAdapterMode === 'ai_voice' ? (
          <AiVoiceHearingScreen />
        ) : (
          <HearingScreen />
        );
      case 'proposal':
        return <ProposalBuilderScreen />;
      case 'nemawashi':
        return <NemawashiScreen />;
      case 'executive_boss':
        return <ExecutiveBossScreen />;
      case 'executive_result':
        return <ExecutiveResultScreen />;
      case 'objection':
        return <ObjectionBattleScreen />;
      case 'result':
        return <ResultScreen />;
      case 'live_meeting':
        return <LiveMeetingScreen />;
      default:
        return <TitleBoardScreen />;
    }
  };

  return (
    <div
      className={`min-h-screen bg-whiteboard-grid text-ink flex flex-col ${
        isViewportLockedPhase ? 'lg:h-dvh lg:overflow-hidden' : ''
      }`}
    >
      <TopBar
        level={shownLevel}
        levelTitle={shownLevelTitle}
        muted={settings.muted}
        textSpeed={settings.textSpeed}
        onToggleMute={handleToggleMute}
        onCycleTextSpeed={handleCycleTextSpeed}
        bgmEnabled={effectiveBgmOn}
        bgmMood={activeBgmMood}
        onToggleBgm={handleToggleBgm}
        isSoundRoomOpen={showSoundRoom}
        onToggleSoundRoom={handleToggleSoundRoom}
        showReturn={showSoundRoom || phase !== 'title'}
        onReturnTitle={
          showSoundRoom
            ? () => {
                sfx.playClick();
                setShowSoundRoom(false);
                setPreviewMood(null);
              }
            : handleReturnTitle
        }
      />

      <main
        className={`flex-1 ${
          isViewportLockedPhase
            ? 'lg:min-h-0 lg:overflow-hidden lg:flex lg:flex-col'
            : ''
        }`}
      >
        {/*
          画面切り替えは CSS の入場アニメのみ（退場待ちをしない）。
          以前の AnimatePresence(mode="wait") は退場が完了しないと次の画面が出ず、
          戻る操作のあとに背景だけが残ることがあった。
        */}
        <ErrorBoundary resetKey={showSoundRoom ? 'sound_room' : phase} onReturnTitle={handleReturnTitle}>
          <div
            key={showSoundRoom ? 'sound_room' : phase}
            className={`phase-enter ${
              isViewportLockedPhase ? 'lg:h-full lg:min-h-0 lg:flex lg:flex-col' : ''
            }`}
          >
            <Suspense fallback={<LoadingFallback />}>
            {showSoundRoom ? (
              <SoundRoomScreen
                activeMood={activeBgmMood}
                isPlaying={bgmEnabled}
                muted={settings.muted}
                onSelectMood={handleSelectPreviewMood}
                onStopBgm={handleStopBgmFromRoom}
                onToggleMute={handleToggleMute}
                onClose={() => {
                  sfx.playClick();
                  setShowSoundRoom(false);
                  setPreviewMood(null);
                }}
              />
            ) : (
              renderPhaseScreen()
            )}
            </Suspense>
          </div>
        </ErrorBoundary>
      </main>

      {/* 初回プレイ用チュートリアル（CASE-01 の各ステージで1回だけ・操作の説明のみ） */}
      <TutorialHost suspended={showSoundRoom} />
    </div>
  );
}
