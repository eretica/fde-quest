import { useCallback, useEffect, useRef } from 'react';
import { GraduationCap } from 'lucide-react';
import { sfx } from '@/audio/sfx';
import { useGameStore, useProgressStore } from '@/store';
import { TutorialCoach } from './TutorialCoach';
import { flowIdForPhase, shouldShowTutorialFlow, type TutorialFlowId } from './tutorialLogic';
import { TUTORIAL_FLOWS } from './tutorialSteps';

/**
 * 現在のフェーズに応じて、そのステージのチュートリアルを1回だけ出す（CASE-01 のみ。案件ボードは初回の誘導）。
 * App 直下に1つ置く。
 */
export function TutorialHost({ suspended = false }: { suspended?: boolean }) {
  const phase = useGameStore((s) => s.phase);
  const scenarioId = useGameStore((s) => s.selectedScenarioId);
  const hearingAdapterMode = useGameStore((s) => s.hearingAdapterMode);
  const tutorial = useProgressStore((s) => s.tutorial);
  const hasAnyRecord = useProgressStore((s) => Object.keys(s.stageRecords).length > 0);
  const replayRequested = useProgressStore((s) => s.tutorialReplayRequested);
  const markSeen = useProgressStore((s) => s.markTutorialFlowSeen);
  const skipAll = useProgressStore((s) => s.skipAllTutorials);

  const flowId = flowIdForPhase(phase, { hearingAdapterMode });
  const show =
    !suspended &&
    shouldShowTutorialFlow({
      flowId,
      scenarioId: phase === 'title' ? null : scenarioId,
      progress: tutorial,
      hasAnyRecord,
      replayRequested,
    });

  if (!show || !flowId) return null;
  return <ActiveFlow key={flowId} flowId={flowId} markSeen={markSeen} skipAll={skipAll} />;
}

function ActiveFlow({
  flowId,
  markSeen,
  skipAll,
}: {
  flowId: TutorialFlowId;
  markSeen: (id: TutorialFlowId) => void;
  skipAll: () => void;
}) {
  const shownRef = useRef(false);
  const doneRef = useRef(false);

  // 一度表示したステージは、途中で画面を離れても既読（同じ説明を何度も出さない）
  useEffect(
    () => () => {
      if (shownRef.current && !doneRef.current) {
        doneRef.current = true;
        markSeen(flowId);
      }
    },
    [flowId, markSeen]
  );

  const handleShown = useCallback(() => {
    shownRef.current = true;
  }, []);
  const handleDone = useCallback(() => {
    doneRef.current = true;
    markSeen(flowId);
  }, [flowId, markSeen]);
  const handleSkipAll = useCallback(() => {
    doneRef.current = true;
    skipAll();
  }, [skipAll]);

  return (
    <TutorialCoach
      flow={TUTORIAL_FLOWS[flowId]}
      onShown={handleShown}
      onDone={handleDone}
      onSkipAll={handleSkipAll}
    />
  );
}

/** 案件ボードに置く「チュートリアルをもう一度見る」ボタン */
export function TutorialReplayButton({ className = '' }: { className?: string }) {
  const replay = useProgressStore((s) => s.replayTutorial);
  return (
    <button
      type="button"
      data-tutorial="replay"
      onClick={() => {
        sfx.playClick();
        replay();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      className={`btn-pop inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sticky-mint font-extrabold text-sm text-ink ${className}`}
    >
      <GraduationCap className="w-4 h-4" />
      <span>チュートリアルをもう一度見る</span>
    </button>
  );
}
