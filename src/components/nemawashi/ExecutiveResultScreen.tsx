import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { Check, Copy, Layers, Lightbulb, Sparkles, TrendingUp } from 'lucide-react';
import { useGameStore, useProgressStore } from '@/store';
import { COMMON_CARDS_BY_ID } from '@/data/commonCards';
import { LEVEL_RULES } from '@/data/levels';
import { getScenarioCardsByIdFromScenario, useCaseScenario } from '@/data/caseCatalog';
import {
  agreementsForResult,
  buildDebriefReport,
  buildMeetingStumbles,
  buildResultNarrative,
  getLevelInfo,
  noStumbleMessage,
} from '@/engine';
import { APP_META } from '@/config/appMeta';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar, GlossaryText, LevelUpCutin, RankSlotReveal, ResponsiveDisclosure, SkillCardView } from '@/components/common';
import { useTypewriter } from '@/hooks/useTypewriter';
import { useLevelReveal } from '@/components/common/levelReveal';
import type { FourAxisScore, NemawashiDecision, RiskAftermathView } from '@/types';
import { AgreementSheet } from './AgreementSheet';
import { ROLE_BADGE } from './meetingTheme';
import {
  collectMissingPieces,
  DECISION_LADDER,
  decisionLadderIndex,
  pickDecisiveEvidence,
  resultFxFor,
  stepsToApproval,
  type ResultFx,
  type ResultTone,
  type StampSfxKind,
} from './resultFx';

const AXIS_ITEMS: Array<{ key: keyof FourAxisScore; label: string; color: string }> = [
  { key: 'discovery', label: '要件発掘力', color: 'bg-sticky-sky' },
  { key: 'landmineAvoidance', label: '地雷回避力（味方づくり）', color: 'bg-sticky-coral' },
  { key: 'proposalQuality', label: '提案構築力', color: 'bg-sticky-mint' },
  { key: 'persuasion', label: '決裁での説得力', color: 'bg-sticky-yellow' },
];

/** 内部コード（[P-01] 等）は画面に出さない */
const stripCodes = (text: string) => text.replace(/\[[^\]]*\d[^\]]*\]\s*/g, '');

const DECISION_STAMP: Record<
  NemawashiDecision,
  { label: string; color: string; comment: string }
> = {
  approved: {
    label: '🎉 承認',
    color: 'text-accent-success border-accent-success',
    comment: '筋が通っている。この内容で進めてくれ。',
  },
  limited_pilot: {
    label: '🟢 限定検証',
    color: 'text-accent-success border-accent-success',
    comment: 'まずは範囲を絞って検証しよう。結果を見て判断する。',
  },
  investigation: {
    label: '🟡 追加調査',
    color: 'text-accent-warning border-accent-warning',
    comment: '未確認の点を先に調べてくれ。結果次第で決める。',
  },
  hold: {
    label: '🔴 保留',
    color: 'text-accent-danger border-accent-danger',
    comment: '今回は保留だ。根拠を固めて出直してくれ。',
  },
};


const AFTERMATH_BADGE: Record<RiskAftermathView['outcome'], { label: (m: number) => string; cls: string }> = {
  burned: { label: (m) => `🔥 炎上 — ${m}ヶ月後`, cls: 'bg-sticky-coral' },
  mitigated: { label: (m) => `🧯 小火で収まった — ${m}ヶ月後`, cls: 'bg-sticky-yellow' },
  avoided: { label: () => '🛑 炎上を回避', cls: 'bg-sticky-mint' },
};

/** 鉤括弧で囲む。中に「」を含む見出しは二重カギにする */
const quoteJa = (t: string) => (t.includes('「') ? `『${t}』` : `「${t}」`);

/** 危険な方針の行方: 炎上なら「数ヶ月後…」の帰結、回避・軽減ならどの証言が効いたか */
function RiskAftermathSection({ views }: { views: RiskAftermathView[] }) {
  return (
    <section className="card-pop-sm p-4 flex flex-col gap-2.5" aria-label="危険な方針の行方">
      <h2 className="text-base font-black">⏳ その後のプロジェクト — 危険な方針の行方</h2>
      {views.map((v) => {
        const badge = AFTERMATH_BADGE[v.outcome];
        return (
          <div key={v.questionId} className="rounded-xl border-2 border-ink bg-white p-3 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-md border-2 border-ink px-2 py-0.5 text-xs font-black ${badge.cls}`}>
                {badge.label(v.monthsLater)}
              </span>
              <span className="jp-wrap text-xs font-bold text-ink/70">
                第{v.questionOrder}問で選んだ「{v.policyLabel}」
              </span>
            </div>
            {/* 回避・軽減の本文は炎上IFの見出しを含むので、見出しは炎上したときだけ出す */}
            {v.outcome === 'burned' && <div className="jp-wrap text-sm sm:text-base font-black">{v.title}</div>}
            <p className="jp-wrap text-sm font-bold leading-relaxed">
              <GlossaryText text={v.aftermathText} />
            </p>
            {v.heldEvidenceTitles.length > 0 && v.outcome !== 'burned' && (
              <div className="jp-wrap rounded-lg border-2 border-accent-success bg-sticky-mint/20 px-2.5 py-1.5 text-xs sm:text-sm font-black">
                🔑 効いた証言：{v.heldEvidenceTitles.map(quoteJa).join('')}
              </div>
            )}
            {v.outcome === 'burned' && v.heldEvidenceTitles.length > 0 && (
              <div className="jp-wrap rounded-lg border-2 border-ink bg-sticky-yellow/50 px-2.5 py-1.5 text-xs sm:text-sm font-black">
                🔍 {v.heldEvidenceTitles.map(quoteJa).join('')}は聞けていた。押し通さずに照らし合わせていれば、立ち止まれた。
              </div>
            )}
            {v.outcome === 'burned' && v.heldEvidenceTitles.length === 0 && v.missingEvidenceTitles.length > 0 && (
              <div className="jp-wrap rounded-lg border-2 border-ink bg-sticky-yellow/50 px-2.5 py-1.5 text-xs sm:text-sm font-black">
                🔍 聞き込みで掘り下げられていなかった事実：
                {v.missingEvidenceTitles.map(quoteJa).join('')}
                。これを聞けていれば、念押しの場で立ち止まれた。
              </div>
            )}
            <div className="jp-wrap text-xs sm:text-sm font-bold text-ink/80">
              📘 教訓：<GlossaryText text={v.lesson} />
            </div>
          </div>
        );
      })}
    </section>
  );
}

const RANK_BG: Record<string, string> = {
  S: 'bg-sticky-yellow',
  A: 'bg-sticky-mint',
  B: 'bg-sticky-sky',
  C: 'bg-sticky-rose/70',
  F: 'bg-board-subtle',
};

const STAMP_DELAY_MS = 150;
const STAGE2_MS = 1400;
const STAGE2_MS_REDUCED = 700;
const STAGE2_TO_3_MS = 450;

type Stage = 1 | 2 | 3;

const STAMP_SFX: Record<StampSfxKind, () => void> = {
  approved: () => sfx.playStampApproved(),
  pilot: () => sfx.playStampPilot(),
  heavy: () => sfx.playStampHeavy(),
  burned: () => sfx.playStampBurned(),
};

/** 衝撃波リングの色（パステル）。決裁の種別ごと */
const RING_TONE: Record<NemawashiDecision, string> = {
  approved: 'border-sticky-mint',
  limited_pilot: 'border-sticky-sky',
  investigation: 'border-sticky-yellow',
  hold: 'border-sticky-rose',
};

/** ハンコ下の一言ピル（triumph はパステル帯で別描画） */
const VERDICT_TONE: Record<ResultTone, string> = {
  triumph: 'bg-sticky-yellow',
  success: 'bg-sticky-mint/70',
  partial: 'bg-sticky-sky/60',
  setback: 'bg-board-subtle',
  burned: 'bg-sticky-coral/60',
};

/** 承認メーターの塗り色（到達した段まで） */
const METER_FILL: Record<ResultTone, string> = {
  triumph: 'bg-sticky-mint',
  success: 'bg-sticky-mint',
  partial: 'bg-sticky-sky',
  setback: 'bg-sticky-yellow',
  burned: 'bg-sticky-coral',
};

const METER_LABEL: Record<NemawashiDecision, string> = {
  hold: '保留',
  investigation: '追加調査',
  limited_pilot: '限定検証',
  approved: '承認',
};

/** ハンコ着地の衝撃波（成功）／土ぼこり（失敗） */
function StampImpact({ fx, decision }: { fx: ResultFx; decision: NemawashiDecision }) {
  if (fx.ring === 'none') return null;
  if (fx.ring === 'dust') {
    const puffs = [-1, 1].flatMap((dir) => [
      { dir, dist: 70, y: 6, d: 0.2 },
      { dir, dist: 44, y: -4, d: 0.24 },
    ]);
    return (
      <>
        {puffs.map((p, i) => (
          <motion.span
            key={i}
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-1/2 -ml-3 h-6 w-6 rounded-full border-2 border-ink/20 bg-board-subtle"
            initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
            animate={{ x: p.dir * p.dist, y: p.y, scale: [0.3, 1.3, 1.6], opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.7, delay: p.d, ease: 'easeOut' }}
          />
        ))}
      </>
    );
  }
  const waves = fx.ring === 'double' ? [0, 0.14] : [0];
  return (
    <>
      {waves.map((d) => (
        <span key={d} aria-hidden className="pointer-events-none absolute inset-0">
          <motion.span
            className={`absolute inset-0 rounded-2xl border-[6px] ${RING_TONE[decision]}`}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: [0.9, 1.75], opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.6, delay: 0.1 + d, ease: 'easeOut' }}
          />
          <motion.span
            className="absolute inset-0 rounded-2xl border-[3px] border-ink"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: [0.95, 1.5], opacity: [0, 0.6, 0] }}
            transition={{ duration: 0.5, delay: 0.1 + d, ease: 'easeOut' }}
          />
        </span>
      ))}
    </>
  );
}

/** 承認メーター: 保留→追加調査→限定検証→承認 のどこに着地したかを、左から順に塗って見せる */
function DecisionMeter({
  decision,
  tone,
  burned,
  instant,
}: {
  decision: NemawashiDecision;
  tone: ResultTone;
  burned: boolean;
  instant: boolean;
}) {
  const reached = decisionLadderIndex(decision);
  const left = stepsToApproval(decision);
  return (
    <div className="w-full max-w-md flex flex-col items-center gap-1" aria-label={`決裁メーター：${METER_LABEL[decision]}`}>
      <div className="grid w-full grid-cols-4 gap-1">
        {DECISION_LADDER.map((d, i) => {
          const on = i <= reached;
          const here = i === reached;
          return (
            <motion.div
              key={d}
              className={`relative rounded-md border-2 px-1 py-0.5 text-center text-[11px] sm:text-xs font-black ${
                on ? `border-ink ${METER_FILL[tone]}` : 'border-dashed border-ink/30 bg-white text-ink/40'
              }`}
              initial={instant ? false : { opacity: 0.35, scale: 0.92 }}
              animate={here ? { opacity: 1, scale: [0.92, 1.12, 1] } : { opacity: on ? 1 : 0.8, scale: 1 }}
              transition={{ duration: here ? 0.35 : 0.2, delay: instant ? 0 : 0.25 + i * 0.09 }}
            >
              {d === 'hold' && burned ? '🔥 凍結' : METER_LABEL[d]}
              {here && (
                <span aria-hidden className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] leading-none">
                  ▼
                </span>
              )}
            </motion.div>
          );
        })}
      </div>
      <motion.div
        className="text-[11px] sm:text-xs font-black text-ink/70"
        initial={instant ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: instant ? 0 : 0.3 + reached * 0.09 + 0.2 }}
      >
        {left === 0 ? '✅ 最上段の「承認」まで到達' : `承認まで あと${left}段`}
      </motion.div>
    </div>
  );
}

/** Phase 4: 決裁バトルのあとの終了・振り返り画面。①決裁者コメント＋スタンプ → ②ランクスロット＆スコア → ③4軸評価・発掘・EXP・合意書・因果・戦略振り返り・ミニ問題 */
export function ExecutiveResultScreen() {
  const summary = useGameStore((s) => s.nemawashiSummary);
  const evalResult = useGameStore((s) => s.result);
  const scenarioId = useGameStore((s) => s.selectedScenarioId);
  const retry = useGameStore((s) => s.retryCurrentScenario);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const retryFromNemawashi = useGameStore((s) => s.retryFromNemawashi);
  const retryFromExecutiveBoss = useGameStore((s) => s.retryFromExecutiveBoss);
  const hasNemawashiCheckpoint = useGameStore((s) => s.nemawashiCheckpoint !== null);
  const hasBossCheckpoint = useGameStore((s) => s.executiveBossCheckpoint !== null);
  const hearing = useGameStore((s) => s.hearing);
  const nemawashiState = useGameStore((s) => s.nemawashi);
  const exp = useProgressStore((s) => s.exp);
  const reduceMotion = useReducedMotion() ?? false;
  const shakeControls = useAnimationControls();

  const [copied, setCopied] = useState(false);
  const [retrySheetOpen, setRetrySheetOpen] = useState(false);
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const [quizPick, setQuizPick] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>(1);
  const [stampShown, setStampShown] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [score, setScore] = useState(0);
  /** ハンコが着地した回数（衝撃波・画面の沈みを再生するキー） */
  const [impact, setImpact] = useState(0);
  const [rankSettled, setRankSettled] = useState(false);
  /** 画面の沈み（失敗系）を出している間だけ true。全面の backdrop-filter を常駐させない */
  const [sinking, setSinking] = useState(false);

  const { scenario } = useCaseScenario(scenarioId);
  const executive = scenario?.characters.find(
    (c) => c.id === scenario.nemawashi?.executiveCharacterId
  );
  const stamp = summary ? DECISION_STAMP[summary.decision] : undefined;
  const burnedAny = Boolean(summary?.riskAftermaths?.some((v) => v.outcome === 'burned'));
  // スタンプ・称号・一言は決裁 × 危険な方針の帰結（炎上／軽減／回避）で決める（engine/resultNarrative）
  const narrative = useMemo(() => (summary ? buildResultNarrative(summary) : null), [summary]);
  const stampComment = narrative?.stampComment ?? stamp?.comment;
  const comment = stamp ? `${executive ? `${executive.name}「` : '「'}${stampComment}」` : '';
  const typed = useTypewriter(comment, { instant: skipped, pitch: 0.8 });

  const fx = useMemo(
    () =>
      summary
        ? resultFxFor({ decision: summary.decision, rank: summary.rank, burned: burnedAny }, { reducedMotion: reduceMotion })
        : null,
    [summary, burnedAny, reduceMotion]
  );
  const verdict = (fx?.tone === 'burned' ? narrative?.verdict : undefined) ?? fx?.verdict;

  // 「正しくいけた理由」（効いた根拠）と「何が足りなかったか」（欠けたピース）
  const { decisive, missing } = useMemo(() => {
    if (!scenario || !nemawashiState) return { decisive: [], missing: [] };
    const panelsById = new Map(scenario.panels.map((p) => [p.id, p]));
    const endorsementTitle = new Map(
      (scenario.nemawashi?.stakeholders ?? []).flatMap((st) =>
        st.approaches.flatMap((a) => (a.endorsement ? [[a.endorsement.id, a.endorsement.title] as const] : []))
      )
    );
    const titleOf = (id: string) =>
      scenario.nemawashi?.cardFaces[id]?.headline ?? panelsById.get(id)?.title ?? endorsementTitle.get(id);
    const results = nemawashiState.executiveResults;
    return {
      decisive: pickDecisiveEvidence(results, titleOf, 2),
      missing: collectMissingPieces(
        results,
        nemawashiState.panelStates,
        {
          titleOf,
          fogTitleOf: (id) => panelsById.get(id)?.fogTitle,
          fallbackPanelIds: scenario.panels.map((p) => p.id),
        },
        3
      ),
    };
  }, [scenario, nemawashiState]);

  const levelInfo = useMemo(() => getLevelInfo(exp, LEVEL_RULES), [exp]);
  const scenarioCardsById = useMemo(
    () => (scenario ? getScenarioCardsByIdFromScenario(scenario) : {}),
    [scenario]
  );
  const debrief = useMemo(() => {
    if (!evalResult || !scenario) return null;
    return buildDebriefReport(scenario, hearing, evalResult, scenarioCardsById);
  }, [evalResult, scenario, hearing, scenarioCardsById]);
  const newlyUnlockedCards = useMemo(
    () =>
      (evalResult?.newlyUnlockedCardIds ?? [])
        .map((id) => scenarioCardsById[id] ?? COMMON_CARDS_BY_ID[id])
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [evalResult, scenarioCardsById]
  );
  const didLevelUp = Boolean(evalResult && evalResult.newLevel > evalResult.previousLevel);

  const hasSummary = Boolean(summary);
  const finalScore = summary?.score ?? 0;

  // Stage 1: コメントを送り終えたら決裁スタンプ → 一定時間後に Stage 2
  useEffect(() => {
    if (!hasSummary || skipped || stage !== 1 || !typed.done) return;
    const holdMs = fx?.holdMs ?? 800;
    const t1 = window.setTimeout(() => {
      setStampShown(true);
      if (fx) STAMP_SFX[fx.stampSfx]();
      setImpact((n) => n + 1);
    }, STAMP_DELAY_MS);
    // S/A の全面承認だけ、ハンコの直後に短いファンファーレを重ねる
    const t3 = fx?.celebrate ? window.setTimeout(() => sfx.playApprovalFanfare(), STAMP_DELAY_MS + 300) : undefined;
    const t2 = window.setTimeout(() => setStage(2), STAMP_DELAY_MS + holdMs);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [hasSummary, skipped, stage, typed.done, fx]);

  // ハンコ着地の揺れ: 成功は横に「ドン」、失敗は縦に「ズシン」
  useEffect(() => {
    if (impact === 0 || !fx || fx.shakePx <= 0) return;
    const a = fx.shakePx;
    const delay = fx.stampMotion === 'slam' ? 0.1 : 0.2;
    void shakeControls.start(
      fx.shakeAxis === 'x'
        ? { x: [0, -a, a, -a * 0.6, a * 0.6, -a * 0.25, 0], transition: { duration: 0.38, delay } }
        : { y: [0, a, -a * 0.4, a * 0.3, 0], transition: { duration: 0.42, delay } }
    );
  }, [impact, fx, shakeControls]);

  useEffect(() => {
    if (impact === 0 || !fx?.sink) return;
    setSinking(true);
    const t = window.setTimeout(() => setSinking(false), 1800);
    return () => window.clearTimeout(t);
  }, [impact, fx]);

  // ランク確定後: 欠けたピースが「コトッ」と並び、失敗なら学びバッジのチャイム
  useEffect(() => {
    if (!rankSettled || skipped || !fx) return;
    const timers: number[] = [];
    if (fx.showMissing && missing.length > 0 && !fx.positive) {
      timers.push(window.setTimeout(() => sfx.playMissingSlot(), 250));
    }
    if (fx.showLesson) timers.push(window.setTimeout(() => sfx.playLessonGet(), 650));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [rankSettled, skipped, fx, missing.length]);

  // Stage 2: スコアのカウントアップ（ランクスロットと同じ時間で止まる）
  useEffect(() => {
    if (stage !== 2 || skipped) return;
    let raf = 0;
    const start = performance.now();
    const duration = reduceMotion ? STAGE2_MS_REDUCED : STAGE2_MS;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setScore(Math.round(finalScore * (1 - (1 - p) ** 2)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stage, skipped, finalScore, reduceMotion]);

  const stage3Reached = skipped || stage === 3;
  /** 炎上（計画凍結）・ランクF では、祝賀のカットインを出さず成長レポートで控えめに伝える（凍結スタンプと温度差を作らない） */
  const levelUpSubdued = burnedAny || summary?.rank === 'F';
  const setLevelRevealed = useLevelReveal((s) => s.setRevealed);
  // ヘッダーの Lv は、レベルアップの演出と同時に上げる（それまでは直前のレベルを出す）
  useLayoutEffect(() => {
    if (!didLevelUp) return;
    setLevelRevealed(false);
    return () => setLevelRevealed(true);
  }, [didLevelUp, setLevelRevealed]);
  useEffect(() => {
    if (!stage3Reached || !didLevelUp) return;
    const t = window.setTimeout(
      () => {
        setLevelRevealed(true);
        if (levelUpSubdued) return;
        setLevelUpOpen(true);
        sfx.playLevelUp();
      },
      levelUpSubdued ? 2400 : 1600
    );
    return () => window.clearTimeout(t);
  }, [stage3Reached, didLevelUp, levelUpSubdued, setLevelRevealed]);

  const stage3Timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(stage3Timer.current), []);

  const skipAll = () => {
    window.clearTimeout(stage3Timer.current);
    setSkipped(true);
    setStampShown(true);
    setScore(finalScore);
    setRankSettled(true);
    setStage(3);
  };

  if (!summary || !stamp || !fx || !narrative) return null;
  const revealing = !(skipped || stage === 3);
  const feedbackBlocks =
    Number(fx.positive && decisive.length > 0) + Number(fx.showMissing && missing.length > 0) + Number(fx.showLesson);
  const showFeedbackRow = feedbackBlocks > 0;
  const stageAtLeast = (n: Stage) => skipped || stage >= n;
  const quiz = summary.transferQuiz;
  const rankMeta = { label: narrative.rankLabel, comment: narrative.rankComment };
  // 決裁・仲間集めのつまずき（炎上・条件付き決着など）を、聞き込みのつまずきより先に並べる
  const meetingStumbles =
    nemawashiState && scenario
    ? buildMeetingStumbles(nemawashiState, scenario, {
        decision: summary.decision,
        missCount: summary.responseAccuracy?.missCount,
        missPenalty: summary.responseAccuracy?.penalty,
      })
    : [];
  const stumbles = [...meetingStumbles, ...(debrief?.stumblePoints ?? [])];
  const resultAgreements = agreementsForResult(summary.agreements, summary.riskAftermaths);
  const shareText = [
    `【${APP_META.title}】`,
    `${scenario?.brief.caseCode ?? ''}「${scenario?.title ?? ''}」`,
    `総合ランク：${summary.rank}（${summary.score}点）／${narrative.stampLabel}`,
    `味方 ${summary.alliedCount}人 ｜ 要件発掘 ${evalResult?.unlockedPanelIds.length ?? 0}/${scenario?.panels.length ?? 0}`,
    APP_META.shareHashtags.join(' '),
  ].join('\n');
  const handleCopyShare = async () => {
    sfx.playClick();
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };
  const picked = quiz.choices.find((c) => c.id === quizPick);
  return (
    // ページ全体（window）でスクロールさせる。ここを overflow にすると下部ボタンの sticky が効かない
    <div className="p-3 sm:p-4 flex flex-col gap-3">
      <div className="mx-auto w-full max-w-[1180px] flex flex-col gap-3">
      {!(skipped || stage === 3) && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              skipAll();
            }}
            className="btn-pop px-3 py-1 rounded-lg bg-white text-xs font-black"
          >
            ⏭ 演出スキップ
          </button>
        </div>
      )}

      {/* Stage 1〜2 の演出中は、どこをクリックしても最後まで飛ばせる */}
      <motion.div
        animate={shakeControls}
        className={`flex flex-col gap-3 ${revealing ? 'cursor-pointer' : ''}`}
        onClick={() => {
          if (revealing) skipAll();
        }}
        title={revealing ? 'クリックで演出をスキップ' : undefined}
      >
      {/* Stage 1: 決裁者の最終コメント → 決裁スタンプ → 一言＋承認メーター */}
      <div className="card-pop-sm p-4 flex flex-col items-center gap-3" data-result-tone={fx.tone}>
        <div className="w-full flex items-center justify-center gap-3">
          {executive && (
            <CharacterAvatar
              character={executive}
              expression={stampShown ? fx.executiveExpression : 'neutral'}
              size="sm"
              speaking={!typed.done}
            />
          )}
          <div className="jp-wrap text-left text-base sm:text-lg font-black min-h-[1.8em]">{typed.shown}</div>
        </div>
        <div className="relative min-h-[84px] flex items-center justify-center">
          {stampShown && (
            <motion.div
              key={`stamp-${skipped ? 'skip' : 'play'}`}
              initial={
                skipped || reduceMotion
                  ? false
                  : fx.stampMotion === 'slam'
                    ? { scale: 3, rotate: -40, opacity: 0 }
                    : { y: -70, scaleX: 1.5, scaleY: 1.5, rotate: -8, opacity: 0 }
              }
              animate={
                fx.stampMotion === 'slam' || skipped || reduceMotion
                  ? { scale: 1, scaleX: 1, scaleY: 1, y: 0, rotate: -8, opacity: 1 }
                  : { y: [-70, 0, 0], scaleX: [1.5, 1.08, 1], scaleY: [1.5, 0.82, 1], rotate: -8, opacity: 1 }
              }
              transition={
                fx.stampMotion === 'slam'
                  ? { type: 'spring', stiffness: 260, damping: 12 }
                  : { duration: 0.42, times: [0, 0.55, 1], ease: 'easeIn' }
              }
              className={`relative px-4 sm:px-6 py-3 rounded-xl border-[6px] font-black text-3xl sm:text-4xl bg-white ${stamp.color}`}
            >
              {narrative.stampLabel}
              {!skipped && impact > 0 && <StampImpact key={impact} fx={fx} decision={summary.decision} />}
            </motion.div>
          )}
        </div>
        {stampShown && (
          <>
            {fx.celebrate ? (
              <div className="relative w-full max-w-2xl flex justify-center py-1">
                <motion.div
                  aria-hidden
                  className="absolute inset-x-0 top-0 bottom-0 -skew-y-1 bg-sticky-yellow border-y-4 border-ink"
                  initial={skipped || reduceMotion ? false : { scaleX: 0, originX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.28, delay: 0.25, ease: 'easeOut' }}
                />
                <motion.div
                  className="jp-wrap relative px-2 text-center text-xl sm:text-2xl font-black tracking-wide drop-shadow-[2px_2px_0_var(--color-board-surface)]"
                  initial={skipped || reduceMotion ? false : { x: 60, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.35 }}
                >
                  🎊 {verdict}
                </motion.div>
              </div>
            ) : (
              <motion.div
                className={`jp-wrap rounded-full border-2 border-ink px-4 py-1 text-sm sm:text-base font-black ${VERDICT_TONE[fx.tone]}`}
                initial={skipped ? false : { opacity: 0, y: fx.positive ? 6 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                {verdict}
              </motion.div>
            )}
            <DecisionMeter decision={summary.decision} tone={fx.tone} burned={burnedAny} instant={skipped} />
          </>
        )}
      </div>

      {/* Stage 2: スコアカウントアップ＋ランクスロット → 効いた根拠／足りなかったピース */}
      {stageAtLeast(2) && (
        <motion.div
          initial={skipped ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-pop-sm p-3 sm:p-4 flex flex-wrap items-center gap-4 sm:gap-6 justify-center"
        >
          <RankSlotReveal
            rank={summary.rank}
            durationMs={reduceMotion ? STAGE2_MS_REDUCED : STAGE2_MS}
            skip={skipped}
            className={RANK_BG[summary.rank] ?? 'bg-white'}
            onSettled={() => {
              setRankSettled(true);
              if (skipped) return;
              stage3Timer.current = window.setTimeout(() => setStage(3), STAGE2_TO_3_MS);
            }}
          />
          <div className="text-center">
            <div className="text-xs font-black text-ink/70">
              {scenario?.brief.caseCode} — 総合スコア
            </div>
            <div className="text-5xl font-black leading-none tabular-nums">
              {score}
              <span className="text-lg"> 点</span>
            </div>
            <div className="mt-1 text-xs font-bold text-ink/70">
              🤝 味方 {summary.alliedCount}人 ／ 🛟 助け舟で完全突破 {summary.comboCount}回
              {evalResult ? ` ／ +${evalResult.expGained} EXP` : ''}
            </div>
            <div
              className="mt-2 inline-flex max-w-full flex-col gap-0.5 rounded-lg border-2 border-ink/30 bg-white/70 px-2.5 py-1 text-left text-xs font-bold text-ink/80"
              aria-label="案件の到達点とFDEスキル評価の関係"
            >
              <span>
                📍 案件の到達点: <b className="font-black">{burnedAny ? '凍結（保留）' : METER_LABEL[summary.decision]}</b>
                （この案件が実際にどこまで進んだか）
              </span>
              <span>
                🎓 FDEスキル評価: <b className="font-black">ランク{summary.rank}・{summary.score}点</b>
                （根拠の掘り下げと提示・合意形成の出来）
              </span>
              <span className="text-ink/60">
                進んだ範囲が同じでも、根拠を示せていなければランクは上がらない（Bランク以上には、決裁での根拠提示が必要）。
              </span>
            </div>
            {(summary.responseAccuracy?.missCount ?? 0) > 0 && (
              <div
                className="mt-2 inline-flex flex-wrap items-center justify-center gap-x-1.5 rounded-lg border-2 border-sticky-coral-deep bg-sticky-coral/15 px-2.5 py-1 text-xs font-black text-ink"
                aria-label="懸念への応答精度の内訳"
              >
                <span>懸念への応答精度:</span>
                <span>合意達成 {summary.responseAccuracy.baseScore}点</span>
                <span>／ 切り返しの修正 {summary.responseAccuracy.missCount}回</span>
                <span className="text-sticky-coral-deep">／ −{summary.responseAccuracy.penalty}点</span>
                {summary.responseAccuracy.rankCap && summary.responseAccuracy.baseRank !== summary.rank && (
                  <span>（ランク上限 {summary.responseAccuracy.rankCap}）</span>
                )}
              </div>
            )}
          </div>
          {rankMeta && stageAtLeast(3) && (
            <div className="max-w-sm text-center sm:text-left">
              <div className="text-lg font-black">🏅 {rankMeta.label}</div>
              <p className="jp-wrap text-sm font-bold text-ink/80">{rankMeta.comment}</p>
            </div>
          )}
          {(rankSettled || skipped) && showFeedbackRow && (
            <div
              className={`basis-full grid gap-2 ${feedbackBlocks >= 3 ? 'lg:grid-cols-3' : feedbackBlocks === 2 ? 'md:grid-cols-2' : 'max-w-2xl mx-auto w-full'}`}
              aria-label="決裁の決め手と足りなかったこと"
            >
              {fx.positive && decisive.length > 0 && (
                <motion.div
                  initial={skipped ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border-2 border-ink bg-sticky-mint/30 p-2.5 flex flex-col gap-1.5"
                >
                  <div className="text-xs sm:text-sm font-black">🔑 正しくいけた理由 — 決め手になった根拠</div>
                  <div className="flex flex-wrap gap-1.5">
                    {decisive.map((p, i) => (
                      <motion.span
                        key={p.id}
                        initial={skipped ? false : { scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 16, delay: skipped ? 0 : 0.12 + i * 0.12 }}
                        className="jp-wrap rounded-lg border-2 border-ink bg-sticky-yellow px-2 py-0.5 text-xs sm:text-sm font-black shadow-pop-sm"
                      >
                        ✔ {p.title}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )}
              {fx.showMissing && missing.length > 0 && (
                <motion.div
                  initial={skipped ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: skipped ? 0 : 0.15 }}
                  className="rounded-xl border-2 border-ink bg-white p-2.5 flex flex-col gap-1.5"
                >
                  <div className="text-xs sm:text-sm font-black">
                    🧩 {fx.positive ? 'もう一段上へ — まだ埋まっていないピース' : '足りなかったピース — 次はここを埋めよう'}
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    {missing.map((m, i) => (
                      <motion.div
                        key={m.id}
                        initial={skipped ? false : { y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.25, delay: skipped ? 0 : 0.25 + i * 0.1, ease: 'easeIn' }}
                        className="rounded-lg border-2 border-dashed border-ink/50 bg-board-subtle px-2 py-1.5"
                      >
                        <div className="text-[10px] font-black text-ink/60">
                          {m.kind === 'unheard' ? '🔒 聞けていない' : '🗂 聞けたのに出せていない'}
                        </div>
                        <div className="jp-wrap text-xs font-black leading-snug line-clamp-2">{m.title}</div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="jp-wrap text-[11px] sm:text-xs font-bold text-ink/70">
                    👉{' '}
                    {missing.some((m) => m.kind === 'unheard')
                      ? '次は聞き込みで🔒の論点を掘り、根拠カードにしてから決裁へ。'
                      : '聞けていた事実を、決裁の問いに根拠として添えよう。'}
                  </div>
                </motion.div>
              )}
              {fx.showLesson && (
                <motion.div
                  initial={skipped ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18, delay: skipped ? 0 : 0.6 }}
                  className="rounded-xl border-2 border-ink bg-sticky-lavender/40 p-2.5 flex items-center gap-2.5"
                >
                  <span aria-hidden className="text-3xl leading-none">
                    📘
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-black">
                      学びを獲得！{evalResult ? ` +${evalResult.expGained} EXP` : ''}
                    </span>
                    <span className="jp-wrap text-[11px] sm:text-xs font-bold text-ink/70">
                      {fx.tone === 'burned'
                        ? 'この炎上は成長記録に残る。何を確かめ損ねたかが、次の武器になる。'
                        : 'この決裁の経験は成長記録に残る。足りなかったピースが、次の勝ち筋になる。'}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      )}
      </motion.div>

      {/* 失敗系: ハンコの「ズシン」に合わせて画面を一瞬だけ沈める（彩度・明度を少し落とす。暗転はしない） */}
      {sinking && !skipped && (
        <motion.div
          key={`sink-${impact}`}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-30 bg-ink-muted/10"
          style={{ backdropFilter: 'grayscale(0.5) brightness(0.96)', WebkitBackdropFilter: 'grayscale(0.5) brightness(0.96)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: reduceMotion ? 0.9 : 1.5, times: [0, 0.15, 0.65, 1], delay: 0.2 }}
        />
      )}

      {/* Stage 3: 危険な方針の行方 → 4軸評価・発掘・EXP → 合意書 → 因果＋戦略振り返り → ミニ問題 */}
      {stageAtLeast(3) && (
        <>
          {(summary.riskAftermaths?.length ?? 0) > 0 && (
            <motion.div
              initial={skipped ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <RiskAftermathSection views={summary.riskAftermaths} />
            </motion.div>
          )}
          {evalResult && scenario && (
            <motion.div
              initial={skipped ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="grid gap-3 lg:grid-cols-2"
            >
              {/* 4軸FDEスキル評価（スマホは折りたたみ可能、sm以上は常時展開） */}
              <ResponsiveDisclosure
                alwaysOpenQuery="(min-width: 640px)"
                className="card-pop-sm p-3 sm:p-4"
                title={<h2 className="text-base font-black">📈 4軸FDEスキル評価</h2>}
                closedPreview={
                  <span>
                    発掘 {evalResult.axes.discovery} ・ 回避 {evalResult.axes.landmineAvoidance} ・ 提案 {evalResult.axes.proposalQuality} ・ 説得 {evalResult.axes.persuasion}
                  </span>
                }
              >
                <div className="flex flex-col gap-2.5" aria-label="4軸FDEスキル評価">
                  {AXIS_ITEMS.map((axis, idx) => {
                    const v = evalResult.axes[axis.key];
                    return (
                      <div key={axis.key} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
                          <span className="jp-wrap min-w-0">{axis.label}</span>
                          <span className="font-mono font-black">{v} / 100</span>
                        </div>
                        <div className="h-4 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                          <motion.div
                            className={`h-full ${axis.color}`}
                            initial={skipped ? false : { width: 0 }}
                            animate={{ width: `${Math.min(100, Math.max(0, v))}%` }}
                            transition={{ duration: 0.55, delay: skipped ? 0 : 0.12 * idx }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ResponsiveDisclosure>

              {/* 発掘パネルの達成状況（スマホは折りたたみ可能、sm以上は常時展開） */}
              <ResponsiveDisclosure
                alwaysOpenQuery="(min-width: 640px)"
                className="card-pop-sm p-3 sm:p-4"
                title={
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-black">🗂 発掘パネル達成度</h2>
                    <span className="font-mono text-xs sm:text-sm font-black rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5">
                      {evalResult.unlockedPanelIds.length} / {scenario.panels.length} 枚
                    </span>
                  </div>
                }
              >
                <div className="grid gap-1.5 sm:grid-cols-2" aria-label="発掘パネル達成度">
                  {scenario.panels.map((p) => {
                    const open = evalResult.unlockedPanelIds.includes(p.id);
                    if (!open) {
                      return (
                        <div
                          key={p.id}
                          className="rounded-lg border-2 border-dashed border-ink-soft bg-board-subtle px-2 py-1.5 text-ink-muted"
                        >
                          <div className="text-[10px] font-black">🔒 未発掘</div>
                          <div className="jp-wrap text-xs font-bold leading-snug line-clamp-2">
                            {p.fogTitle}
                          </div>
                        </div>
                      );
                    }
                    const badge = ROLE_BADGE[p.category];
                    return (
                      <div key={p.id} className={`rounded-lg border-2 px-2 py-1.5 ${badge.cls}`}>
                        <div className="text-[10px] font-black">{badge.label}</div>
                        <div className="jp-wrap text-xs font-black leading-snug">
                          {scenario.nemawashi?.cardFaces[p.id]?.headline ?? p.title}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ResponsiveDisclosure>
            </motion.div>
          )}

          {evalResult && (
            <motion.section
              initial={skipped ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: skipped ? 0 : 0.2 }}
              className="card-pop-sm p-4 flex flex-col gap-3"
              aria-label="獲得EXPとレベル"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-black flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" /> FDEキャリア成長レポート
                  <span className="font-mono text-accent-primary">+{evalResult.expGained} EXP</span>
                </h2>
                {didLevelUp &&
                  (levelUpSubdued ? (
                    <span className="px-3 py-1 rounded-full bg-board-subtle border-2 border-ink/40 text-sm font-black inline-flex items-center gap-1.5 text-ink/80">
                      経験は積んだ：Lv.{evalResult.previousLevel} → Lv.{evalResult.newLevel}（失敗の学びも次に活きる）
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-sticky-yellow border-2 border-ink text-sm font-black inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> LEVEL UP! Lv.{evalResult.previousLevel} → Lv.
                      {evalResult.newLevel}
                    </span>
                  ))}
              </div>
              <div className="rounded-xl border-2 border-ink/20 bg-board-bg p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
                  <span>
                    現在：Lv.{levelInfo.level} {levelInfo.currentRule.title}
                  </span>
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {evalResult.newDeckCapacity > evalResult.previousDeckCapacity && (
                      <span className="px-2 py-0.5 rounded-md bg-sticky-mint border border-ink font-black inline-flex items-center gap-1">
                        <Layers className="w-4 h-4" /> 手札枠 {evalResult.previousDeckCapacity} →{' '}
                        {evalResult.newDeckCapacity}枚！
                      </span>
                    )}
                    <span className="font-mono text-ink/70">
                      {levelInfo.nextRule
                        ? `${levelInfo.expInLevel} / ${levelInfo.expForNextLevel} EXP`
                        : `MAX (${exp} EXP)`}
                    </span>
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                  <motion.div
                    className="h-full bg-sticky-mint"
                    initial={skipped ? false : { width: 0 }}
                    animate={{
                      width: `${
                        !levelInfo.nextRule || levelInfo.expForNextLevel <= 0
                          ? 100
                          : Math.min(
                              100,
                              Math.round((levelInfo.expInLevel / levelInfo.expForNextLevel) * 100)
                            )
                      }%`,
                    }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                  />
                </div>
              </div>
              {newlyUnlockedCards.length > 0 && (
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sticky-yellow border-2 border-ink text-xs sm:text-sm font-black">
                    <Sparkles className="w-4 h-4" /> NEW SKILL CARD 解放！（{newlyUnlockedCards.length}枚）
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {newlyUnlockedCards.map((card) => (
                      <SkillCardView key={card.id} card={card} selected />
                    ))}
                  </div>
                </div>
              )}
            </motion.section>
          )}

          <motion.div
            initial={skipped ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 0.4 }}
          >
            <AgreementSheet agreements={resultAgreements.agreements} notice={resultAgreements.notice} compact />
          </motion.div>

          <motion.div
            initial={skipped ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 0.6 }}
            className="flex flex-col gap-3"
          >
            <div className="card-pop-sm p-4 bg-sticky-yellow/40">
              <div className="text-xs font-black mb-1">🔎 今回もっとも重要だった因果</div>
              <div className="jp-wrap text-lg font-black mb-2">
                <GlossaryText text={summary.reflection.headline} />
              </div>
              <dl className="grid gap-2 sm:grid-cols-3 text-sm">
                <div className="rounded-lg border-2 border-ink bg-white p-2">
                  <dt className="text-xs font-black">📍 何が起きた</dt>
                  <dd className="jp-wrap whitespace-pre-line">
                    <GlossaryText text={summary.reflection.whatHappened} />
                  </dd>
                </div>
                <div className="rounded-lg border-2 border-ink bg-white p-2">
                  <dt className="text-xs font-black">💡 より良い一手</dt>
                  <dd className="jp-wrap">
                    <GlossaryText text={summary.reflection.betterMove} />
                  </dd>
                </div>
                <div className="rounded-lg border-2 border-ink bg-white p-2">
                  <dt className="text-xs font-black">✅ 効いたこと</dt>
                  <dd className="jp-wrap">
                    <GlossaryText text={summary.reflection.whatWorked} />
                  </dd>
                </div>
              </dl>
            </div>

            {summary.workloadNotes && summary.workloadNotes.length > 0 && (
              <section className="card-pop-sm p-4 bg-sticky-sky/30" aria-label="調べ方の振り返り">
                <div className="text-xs font-black mb-1">📅 調べ方の振り返り（精度と、誰の時間を使ったか）</div>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {summary.workloadNotes.map((note) => (
                    <li key={note} className="jp-wrap rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 font-bold">
                      <GlossaryText text={note} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {debrief && (
              <section className="card-pop-sm p-4 flex flex-col gap-3" aria-label="全体の戦略振り返り">
                <div>
                  <div className="text-xs font-black text-accent-primary">
                    DEBRIEF &amp; ALTERNATIVE STRATEGY
                  </div>
                  <h2 className="text-base sm:text-lg font-black">
                    📊 全体の戦略振り返り ＆ 再挑戦で試せる別ルート
                  </h2>
                  <p className="jp-wrap text-xs sm:text-sm font-bold text-ink/70">
                    {stripCodes(debrief.summaryHeadline)}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-ink bg-sticky-yellow/35 p-3 space-y-1">
                  <div className="text-xs sm:text-sm font-black flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-accent-primary shrink-0" />
                    序盤の組み立て戦略ヒント
                  </div>
                  <p className="jp-wrap text-xs sm:text-sm font-bold leading-relaxed">
                    {stripCodes(debrief.openingStrategyHint)}
                  </p>
                </div>
                <div className="grid gap-3 lg:grid-cols-2">
                  <div className="space-y-2">
                    <h3 className="text-sm font-black">⚡ 今回のつまずき・改善できるポイント</h3>
                    {stumbles.length === 0 ? (
                      <div className="rounded-xl border-2 border-ink bg-sticky-mint/35 p-3 text-xs sm:text-sm font-extrabold">
                        {noStumbleMessage(summary)}
                      </div>
                    ) : (
                      stumbles.map((pt, i) => (
                        <div key={i} className="rounded-xl border-2 border-ink bg-board-bg p-3 space-y-1">
                          <div className="jp-wrap text-xs sm:text-sm font-black">
                            {stripCodes(pt.headline)}
                          </div>
                          {pt.whatHappened && (
                            <p className="jp-wrap text-xs font-bold text-ink/70 leading-relaxed">
                              {stripCodes(pt.whatHappened)}
                            </p>
                          )}
                          <div className="jp-wrap text-xs font-extrabold text-accent-primary">
                            👉 次の一手：{stripCodes(pt.betterMove)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-black">🧭 次回試せる別アプローチ（未確定だった論点）</h3>
                    {debrief.alternativeApproaches.length === 0 ? (
                      <div className="rounded-xl border-2 border-ink bg-sticky-mint/35 p-3 text-xs sm:text-sm font-extrabold">
                        全パネル確定済み！すべての重要事実を網羅できています。
                      </div>
                    ) : (
                      debrief.alternativeApproaches.map((alt) => (
                        <div
                          key={alt.panelCode}
                          className="rounded-xl border-2 border-ink bg-board-bg p-3 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="jp-wrap text-xs sm:text-sm font-black">
                              {alt.panelFogTitle}
                            </span>
                            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-board-subtle border border-ink/30 text-ink/70">
                              {alt.currentState === 'hinted' ? '輪郭まで到達' : '未着手'}
                            </span>
                          </div>
                          <div className="jp-wrap text-xs font-bold text-ink/70">
                            入口：{alt.entryTopicLabel} の 『{alt.entryPhrase}』
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
                            <span>試したい切り口：</span>
                            {alt.suggestedCardNames.map((name) => (
                              <span
                                key={name}
                                className="px-2 py-0.5 rounded-md bg-sticky-yellow border border-ink text-[11px]"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            )}
          </motion.div>

          <motion.div
            initial={skipped ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 0.9 }}
          >
            <div className="card-pop-sm p-4">
              <div className="text-xs font-black mb-1">🧠 10秒応用ミニ問題</div>
              <div className="jp-wrap font-bold mb-2">
                <GlossaryText text={quiz.prompt} />
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {quiz.choices.map((c) => {
                  const on = quizPick === c.id;
                  const tone = !quizPick
                    ? 'bg-white'
                    : c.isCorrect
                      ? 'bg-sticky-mint'
                      : on
                        ? 'bg-sticky-coral/60'
                        : 'bg-white opacity-70';
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={Boolean(quizPick)}
                      onClick={() => {
                        setQuizPick(c.id);
                        if (c.isCorrect) sfx.playObjectionSuccess();
                        else sfx.playBadHit();
                      }}
                      className={`jp-wrap text-left text-sm font-bold p-2 rounded-lg border-2 border-ink ${tone}`}
                    >
                      <GlossaryText text={c.label} interactive={false} />
                    </button>
                  );
                })}
              </div>
              {picked && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="jp-wrap mt-2 rounded-lg border-2 border-ink bg-sticky-yellow/50 p-2 text-sm font-bold"
                >
                  {picked.isCorrect ? '⭕ 正解！ ' : '❌ おしい！ '}
                  <GlossaryText text={picked.explanation} />
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* 最終段が出たら画面下に固定（スマホは1段2ボタン＋再挑戦シートで縦圧迫ゼロ、PCは従来横並び維持） */}
          <motion.div
            initial={skipped ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 1.2 }}
            data-tutorial-bottom-safe
            className="sticky bottom-0 z-20 -mx-1 rounded-t-xl border-t-2 border-ink/15 bg-board-bg px-1 pt-2"
          >
            {/* スマホ専用：1段バー（再挑戦・案件一覧・シェアアイコン） */}
            <div className="sm:hidden flex items-center gap-2 pb-safe px-1">
              <button
                type="button"
                onClick={() => void handleCopyShare()}
                aria-label={copied ? 'コピーしました' : '結果をシェア用にコピー'}
                className="btn-pop min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white font-black text-xs inline-flex items-center justify-center shrink-0"
              >
                {copied ? <Check className="w-4 h-4 text-accent-success" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  if (hasBossCheckpoint || hasNemawashiCheckpoint) {
                    setRetrySheetOpen(true);
                  } else {
                    retry();
                  }
                }}
                className="btn-pop flex-1 min-h-[44px] px-3 rounded-xl bg-sticky-yellow font-black text-sm text-ink"
              >
                🔄 {hasBossCheckpoint || hasNemawashiCheckpoint ? 'やり直す…' : '再挑戦'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  returnToTitle();
                }}
                className="btn-pop flex-1 min-h-[44px] px-3 rounded-xl bg-board-surface font-black text-sm text-ink"
              >
                📋 案件一覧
              </button>
            </div>

            {/* PC・タブレット：従来の全アクション横並び */}
            <div data-tutorial="result-actions" className="hidden sm:flex sm:flex-wrap sm:justify-center sm:items-center gap-2 sm:pb-3">
              <button
                type="button"
                onClick={() => void handleCopyShare()}
                className="btn-pop px-4 py-2 rounded-lg bg-white font-black text-sm inline-flex items-center justify-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-accent-success" /> コピーしました！
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> 結果をシェア用にコピー
                  </>
                )}
              </button>
              {hasBossCheckpoint && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    retryFromExecutiveBoss();
                  }}
                  className="btn-pop px-5 py-2 rounded-lg bg-sticky-yellow font-black text-sm"
                >
                  🏛️ 決裁バトルからやり直す
                </button>
              )}
              {hasNemawashiCheckpoint && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    retryFromNemawashi();
                  }}
                  className="btn-pop px-5 py-2 rounded-lg bg-sticky-sky font-black text-sm"
                >
                  🤝 仲間集めからやり直す
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  retry();
                }}
                className="btn-pop px-5 py-2 rounded-lg bg-board-surface font-black text-sm"
              >
                🔄 {newlyUnlockedCards.length > 0 ? '新カードでリベンジ！' : '最初から挑戦'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  returnToTitle();
                }}
                className="btn-pop px-5 py-2 rounded-lg bg-board-surface font-black text-sm"
              >
                📋 案件ボードへ戻る
              </button>
            </div>
          </motion.div>

          {/* スマホ専用：再挑戦の開始地点選択シート */}
          {retrySheetOpen && (
            <div
              className="sm:hidden fixed inset-0 z-50 flex flex-col justify-end"
              role="dialog"
              aria-modal="true"
              aria-label="やり直す地点を選ぶ"
            >
              <button
                type="button"
                aria-label="閉じる"
                onClick={() => setRetrySheetOpen(false)}
                className="absolute inset-0 bg-ink/50 cursor-default"
              />
              <div className="relative rounded-t-2xl border-x-2 border-t-4 border-ink bg-board-surface p-4 pb-safe space-y-2.5 shadow-pop-lg">
                <div className="flex items-center justify-between border-b-2 border-ink pb-2">
                  <span className="text-sm font-black text-ink">どこからやり直しますか？</span>
                  <button
                    type="button"
                    onClick={() => setRetrySheetOpen(false)}
                    className="btn-pop min-h-[40px] px-3 rounded-lg bg-board-subtle text-xs font-black text-ink"
                  >
                    閉じる
                  </button>
                </div>
                {hasBossCheckpoint && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setRetrySheetOpen(false);
                      retryFromExecutiveBoss();
                    }}
                    className="btn-pop w-full min-h-[48px] px-4 rounded-xl bg-sticky-yellow font-black text-sm text-ink text-left"
                  >
                    🏛️ 決裁バトルからやり直す
                  </button>
                )}
                {hasNemawashiCheckpoint && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setRetrySheetOpen(false);
                      retryFromNemawashi();
                    }}
                    className="btn-pop w-full min-h-[48px] px-4 rounded-xl bg-sticky-sky font-black text-sm text-ink text-left"
                  >
                    🤝 仲間集めからやり直す
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setRetrySheetOpen(false);
                    retry();
                  }}
                  className="btn-pop w-full min-h-[48px] px-4 rounded-xl bg-board-surface font-black text-sm text-ink text-left"
                >
                  🔄 {newlyUnlockedCards.length > 0 ? '新カードで最初から挑戦！' : '最初から挑戦する'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
      </div>

      {evalResult && (
        <LevelUpCutin
          open={didLevelUp && levelUpOpen}
          previousLevel={evalResult.previousLevel}
          newLevel={evalResult.newLevel}
          newLevelTitle={
            LEVEL_RULES.find((r) => r.level === evalResult.newLevel)?.title ??
            levelInfo.currentRule.title
          }
          onClose={() => setLevelUpOpen(false)}
        />
      )}
    </div>
  );
}

export default ExecutiveResultScreen;
