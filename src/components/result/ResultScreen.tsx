import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Flame,
  Home,
  Layers,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { APP_META } from '@/config/appMeta';
import {
  getScenarioCardsById,
  LEVEL_RULES,
  SCENARIOS_BY_ID,
  SKILL_CARDS_BY_ID,
} from '@/data';
import { buildDebriefReport, getLevelInfo, getSRankBlockers } from '@/engine';
import { useGameStore, useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { GlossaryText, LevelUpModal, SkillCardView } from '@/components/common';
import type { FourAxisScore, ProposalSlotGrade, ResultRank } from '@/types';

const RANK_META: Record<
  ResultRank,
  { bg: string; label: string; comment: string }
> = {
  S: {
    bg: 'bg-sticky-yellow',
    label: '伝説の現場FDE！',
    comment: '真の要件も地雷も完全看破。決裁者すら唸る神提案でした！',
  },
  A: {
    bg: 'bg-sticky-mint',
    label: '頼れるエースFDE！',
    comment: '重要論点を的確に押さえ、プロジェクトを安全圏へ導きました！',
  },
  B: {
    bg: 'bg-sticky-sky',
    label: '堅実な現場推進！',
    comment: '案件は着地できたが、まだ掘り下げられる余地が残っています。',
  },
  C: {
    bg: 'bg-sticky-coral',
    label: 'ヒヤリハット着地…',
    comment: '見落とした地雷が着工後に火を噴く予感！対策カードでリベンジしよう。',
  },
  F: {
    bg: 'bg-sticky-rose',
    label: '大炎上案件…！',
    comment: '手痛い洗礼！だが現場の修羅場こそFDEの糧。得たEXPと新カードで再挑戦だ！',
  },
};

const AXIS_ITEMS: Array<{
  key: keyof FourAxisScore;
  label: string;
  color: string;
}> = [
  { key: 'discovery', label: '要件発掘力', color: 'bg-sticky-sky' },
  { key: 'landmineAvoidance', label: '地雷回避力', color: 'bg-sticky-coral' },
  { key: 'proposalQuality', label: '提案構築力', color: 'bg-sticky-mint' },
  { key: 'persuasion', label: '決裁者論破・信頼管理力', color: 'bg-sticky-yellow' },
];

const PROPOSAL_GRADE_BADGE: Record<
  ProposalSlotGrade,
  { label: string; bg: string }
> = {
  best: { label: 'FDE真打案', bg: 'bg-sticky-mint' },
  accepted: { label: '堅実案', bg: 'bg-sticky-sky' },
  risky: { label: '危険案', bg: 'bg-sticky-rose' },
  unselected: { label: '未選択', bg: 'bg-board-subtle' },
};

export function ResultScreen() {
  const result = useGameStore((s) => s.result);
  const hearing = useGameStore((s) => s.hearing);
  const retryCurrentScenario = useGameStore((s) => s.retryCurrentScenario);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const exp = useProgressStore((s) => s.exp);

  const [copied, setCopied] = useState(false);
  const [debriefTab, setDebriefTab] = useState<'strategy' | 'timeline' | 'model'>('strategy');
  // 着工後シミュレーション演出（通常完了時のみ。信頼0打ち切り時は即リザルト表示）
  const [epilogueStage, setEpilogueStage] = useState<'intro' | 'outcome' | 'done'>(
    () => (result && result.abortedReason !== 'trust_depleted' ? 'intro' : 'done')
  );
  // レベルアップ時は着工後ドラマが終わったあとにモーダルを開く
  const [levelUpOpen, setLevelUpOpen] = useState(false);

  const scenario = result ? SCENARIOS_BY_ID[result.scenarioId] : undefined;
  const scenarioCardsById = useMemo(
    () => (scenario ? getScenarioCardsById(scenario) : {}),
    [scenario]
  );
  const levelInfo = useMemo(() => getLevelInfo(exp, LEVEL_RULES), [exp]);

  const debrief = useMemo(() => {
    if (!result || !scenario) return null;
    return buildDebriefReport(scenario, hearing, result, scenarioCardsById);
  }, [result, scenario, hearing, scenarioCardsById]);

  const newlyUnlockedCards = useMemo(() => {
    if (!result) return [];
    return result.newlyUnlockedCardIds
      .map((id) => SKILL_CARDS_BY_ID[id])
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [result]);

  useEffect(() => {
    if (!result) return;
    if (result.abortedReason === 'trust_depleted') {
      setEpilogueStage('done');
      return;
    }
    setEpilogueStage('intro');
    const t = window.setTimeout(() => {
      setEpilogueStage((cur) => (cur === 'intro' ? 'outcome' : cur));
      if (result.triggeredBurnouts.length > 0) {
        sfx.playBurnout();
      } else {
        sfx.playPanelFanfare();
      }
    }, 950);
    return () => window.clearTimeout(t);
  }, [result]);

  useEffect(() => {
    if (!result || epilogueStage !== 'done') return;
    sfx.playStamp();
    const timers: number[] = [];

    if (result.abortedReason === 'trust_depleted') {
      timers.push(window.setTimeout(() => sfx.playBurnout(), 360));
    }
    const leveledUp = result.newLevel > result.previousLevel;
    if (leveledUp) {
      timers.push(
        window.setTimeout(() => {
          setLevelUpOpen(true);
          sfx.playLevelUp();
        }, 420)
      );
    }

    return () => {
      for (const t of timers) window.clearTimeout(t);
    };
  }, [result, epilogueStage]);

  if (!result || !scenario) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">評価結果が見つかりません。</p>
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            returnToTitle();
          }}
          className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm"
        >
          案件ボードへ戻る
        </button>
      </div>
    );
  }

  const rankMeta = RANK_META[result.rank];
  // スコアは高いのにSランク条件を満たせなかった場合の「あと一歩」表示
  const nearSBlockers =
    (result.rank === 'A' || result.rank === 'B') &&
    result.totalScore >= 85 &&
    !result.abortedReason
      ? getSRankBlockers({
          totalScore: result.totalScore,
          triggeredBurnoutCount: result.triggeredBurnouts.length,
          missedLandmineCount: result.missedLandmineIds.length,
          proposalEvaluation: result.proposalEvaluation,
          objectionResults: result.objectionResults,
        })
      : [];
  const didLevelUp = result.newLevel > result.previousLevel;
  const expProgressPct =
    !levelInfo.nextRule || levelInfo.expForNextLevel <= 0
      ? 100
      : Math.min(
          100,
          Math.max(0, Math.round((levelInfo.expInLevel / levelInfo.expForNextLevel) * 100))
        );

  const chapterBySlotId = Object.fromEntries(
    scenario.proposalChapters.map((c) => [c.slotId, c])
  );

  const shareText = [
    `【${APP_META.title}】`,
    `${scenario.brief.caseCode}「${scenario.title}」`,
    `総合ランク：${result.rank}（${result.totalScore}点）`,
    `要件発掘 ${result.unlockedPanelIds.length}/${scenario.panels.length} ｜ 炎上IF ${result.triggeredBurnouts.length}件`,
    APP_META.shareHashtags.join(' '),
  ].join('\n');

  const handleCopyShare = async () => {
    sfx.playClick();
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const newLevelRule =
    LEVEL_RULES.find((r) => r.level === result.newLevel) ?? levelInfo.currentRule;

  return (
    <div className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* 着工後シミュレーション・エピローグドラマ（炎上IF or 無傷リリース演出） */}
      <AnimatePresence>
        {epilogueStage !== 'done' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/75 backdrop-blur-sm"
          >
            <motion.div
              key={epilogueStage}
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className={`max-w-xl w-full card-pop p-6 sm:p-8 border-4 border-ink shadow-pop-lg text-center space-y-5 ${
                epilogueStage === 'intro'
                  ? 'bg-board-surface'
                  : result.triggeredBurnouts.length > 0
                    ? 'bg-sticky-rose animate-shake-hit'
                    : 'bg-sticky-mint'
              }`}
            >
              {epilogueStage === 'intro' ? (
                <div className="space-y-3 py-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ink text-sticky-yellow text-xs font-black tracking-widest">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>PROJECT LAUNCH SIMULATION</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
                    ── プロジェクト着工、数週間後 ──
                  </h2>
                  <p className="text-sm font-bold text-ink-muted">
                    あなたの提案と要件定義は、現場の本番稼働に耐えられるか…？
                  </p>
                </div>
              ) : result.triggeredBurnouts.length > 0 ? (
                <div className="space-y-4">
                  <motion.div
                    initial={{ scale: 2, rotate: -12, opacity: 0 }}
                    animate={{ scale: 1, rotate: -3, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-accent-danger text-white border-2 border-ink shadow-pop-sm text-sm sm:text-base font-black"
                  >
                    <Flame className="w-5 h-5" />
                    <span>着工後に炎上発生！（{result.triggeredBurnouts.length}件）</span>
                  </motion.div>
                  <div className="space-y-2 text-left">
                    {result.triggeredBurnouts.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl bg-board-surface border-2 border-ink p-3 space-y-1"
                      >
                        <div className="text-sm font-black text-accent-danger flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{b.title}</span>
                        </div>
                        <p className="text-xs font-bold text-ink leading-relaxed">
                          {b.story}
                        </p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setEpilogueStage('done');
                    }}
                    className="btn-pop px-6 py-3 rounded-xl bg-ink text-white font-black text-sm sm:text-base"
                  >
                    最終ランク評価を見る →
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <motion.div
                    initial={{ scale: 2, rotate: -10, opacity: 0 }}
                    animate={{ scale: 1, rotate: -2, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-sticky-yellow text-ink border-2 border-ink shadow-pop-sm text-sm sm:text-base font-black"
                  >
                    <ShieldCheck className="w-5 h-5 text-accent-success" />
                    <span>✨ 炎上ゼロ・無傷リリース達成！</span>
                  </motion.div>
                  <p className="text-sm sm:text-base font-extrabold text-ink leading-relaxed">
                    見落とし地雷によるトラブルは一切なし！現場も決裁者も納得のスムーズな本番立ち上げに成功しました！
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setEpilogueStage('done');
                    }}
                    className="btn-pop px-6 py-3 rounded-xl bg-sticky-yellow text-ink font-black text-sm sm:text-base"
                  >
                    最終ランク評価を見る →
                  </button>
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setEpilogueStage('done');
                  }}
                  className="text-xs font-extrabold text-ink/70 underline hover:text-ink"
                >
                  演出をスキップして評価を見る
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <LevelUpModal
        open={didLevelUp && levelUpOpen}
        previousLevel={result.previousLevel}
        newLevel={result.newLevel}
        newLevelTitle={newLevelRule.title}
        previousDeckCapacity={result.previousDeckCapacity}
        newDeckCapacity={result.newDeckCapacity}
        newlyUnlockedCards={newlyUnlockedCards}
        onClose={() => setLevelUpOpen(false)}
      />

      {/* 信頼度0 打ち切りバナー */}
      {result.abortedReason === 'trust_depleted' && (
        <div className="card-pop bg-sticky-rose p-4 flex items-center gap-3">
          <AlertOctagon className="w-7 h-7 text-accent-danger shrink-0" />
          <div>
            <div className="text-base sm:text-lg font-black text-ink">
              {result.objectionResults.length > 0
                ? 'プレゼン途中打ち切り（クライアント信頼度 0）'
                : '商談途中打ち切り（クライアント信頼度 0）'}
            </div>
            <div className="text-xs sm:text-sm font-bold text-ink/90">
              {result.objectionResults.length > 0
                ? '決裁者プレゼンの反論対応中に信頼が尽き、案件受注を逃しました。下の教訓とEXPを糧にリベンジしよう！'
                : '信頼関係を損ねてしまい、提案フェーズへ進めませんでした。下の教訓とEXPを糧にリベンジしよう！'}
            </div>
          </div>
        </div>
      )}

      {/* 総合ランク＆4軸スコア */}
      <section className="card-pop bg-board-surface p-5 sm:p-7 space-y-5">
        {/* 💡 敗因・攻略ポイント1行ガイド（Sランク以外で「次どうすれば勝てるか」を即理解できる） */}
        {result.rank !== 'S' && (
          <div className="rounded-xl border-2 border-ink bg-sticky-sky/35 px-4 py-3 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-accent-primary shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs sm:text-sm font-bold text-ink leading-relaxed">
              <div className="font-black">💡 今回の振り返りと次回の勝ち方</div>
              <p>
                {result.unlockedPanelIds.length < Math.ceil(scenario.panels.length / 2)
                  ? `ヒアリングで確定できた証拠が ${result.unlockedPanelIds.length}/${scenario.panels.length} 枚と少なかったため、提案の裏付けと決裁者プレゼンの武器が不足しました。次回は「数字・頻度」や案件特化カードでまず半数以上のパネルを確定（unlocked）させてから提案書へ進もう！`
                  : result.triggeredBurnouts.length > 0
                    ? `見落とした重要地雷（${result.missedLandmineIds.length}件）が着工後に炎上しました。ヒアリングで案件特化カード（💡ひらめきカード含む）を使い、右上の「地雷潜伏」を0にしてから提案書を組もう！`
                    : result.objectionResults.some((o) => o.outcome !== 'perfect')
                      ? 'ヒアリングと提案書は良い線まで行っています！決裁者プレゼンで「このラウンドで守る提案方針」と噛み合う根拠パネルを選んで全問論破すればSランクに届きます！'
                      : 'あと一歩でSランク！提案書ビルダーで「🟢 現場の証拠で裏付け済み」の方針を揃え、地雷ゼロ＆全問論破を目指そう！'}
              </p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 左：巨大ハンコランク */}
          <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3">
            <div className="text-xs font-black uppercase tracking-wider text-ink-muted">
              {scenario.brief.caseCode} — EVALUATION RESULT
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-ink leading-snug">
              {scenario.title}
            </h1>

            <motion.div
              initial={{ scale: 2.2, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className={`w-36 h-36 sm:w-44 sm:h-44 rounded-3xl border-4 border-ink shadow-pop-lg flex flex-col items-center justify-center ${rankMeta.bg}`}
            >
              <span className="text-xs sm:text-sm font-black tracking-widest text-ink">
                RANK
              </span>
              <span className="text-7xl sm:text-8xl font-black leading-none text-ink">
                {result.rank}
              </span>
            </motion.div>

            <div className="space-y-1">
              <div className="text-xl font-black text-ink flex items-center justify-center gap-2">
                <Award className="w-5 h-5 text-accent-primary" />
                <span>{rankMeta.label}</span>
              </div>
              <div className="font-mono text-base font-black text-accent-primary">
                総合スコア：{result.totalScore} / 100 pt
              </div>
              <p className="text-sm font-bold text-ink-muted max-w-md">
                {rankMeta.comment}
              </p>
              {nearSBlockers.length > 0 && (
                <div className="mt-2 max-w-md mx-auto rounded-xl border-2 border-ink bg-sticky-yellow/60 p-3 text-left space-y-1">
                  <div className="text-sm font-black text-ink">
                    🔥 あと一歩でSランク！
                  </div>
                  <div className="text-xs font-extrabold text-ink/80">
                    未達条件：
                  </div>
                  <ul className="text-xs sm:text-sm font-bold text-ink space-y-0.5 list-disc pl-5">
                    {nearSBlockers.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* 右：4軸スコアバー＋サマリー */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-3 bg-board-bg p-4 sm:p-5 rounded-2xl border-2 border-ink/20">
              <h2 className="text-base font-black text-ink">4軸FDEスキル評価</h2>
              {AXIS_ITEMS.map((axis, idx) => {
                const score = result.axes[axis.key];
                return (
                  <div key={axis.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold">
                      <span className="text-ink">{axis.label}</span>
                      <span className="font-mono font-black text-ink">
                        {score} / 100
                      </span>
                    </div>
                    <div className="h-4 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                      <motion.div
                        className={`h-full ${axis.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                        transition={{ duration: 0.55, delay: 0.12 * idx }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 発掘・シナジー・反論突破ミニサマリー */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="card-pop-sm bg-board-surface p-3.5 space-y-1">
                <div className="text-xs font-bold text-ink-muted">発掘要件パネル</div>
                <div className="text-xl font-mono font-black text-ink">
                  {result.unlockedPanelIds.length}{' '}
                  <span className="text-sm text-ink-muted">
                    / {scenario.panels.length} 枚
                  </span>
                </div>
              </div>

              <div className="card-pop-sm bg-board-surface p-3.5 space-y-1">
                <div className="text-xs font-bold text-ink-muted">提案デッキシナジー</div>
                <div className="text-xl font-mono font-black text-ink">
                  {result.proposalEvaluation.triggeredSynergies.length}{' '}
                  <span className="text-sm text-ink-muted">件発動</span>
                </div>
                {(result.proposalEvaluation.riskyCount > 0 ||
                  result.proposalEvaluation.unselectedCount > 0) && (
                  <div className="text-xs font-extrabold text-accent-danger">
                    危険案 {result.proposalEvaluation.riskyCount} / 未選択{' '}
                    {result.proposalEvaluation.unselectedCount}
                  </div>
                )}
              </div>

              <div className="card-pop-sm bg-board-surface p-3.5 space-y-1">
                <div className="text-xs font-bold text-ink-muted">決裁者反論バトル</div>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {result.objectionResults.length === 0 ? (
                    <span className="text-sm font-bold text-ink-muted">未到達</span>
                  ) : (
                    result.objectionResults.map((obj, idx) => (
                      <span
                        key={`${obj.objectionId}-${idx}`}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-ink font-black text-xs ${
                          obj.outcome === 'perfect'
                            ? 'bg-sticky-mint'
                            : obj.outcome === 'partial'
                              ? 'bg-sticky-yellow'
                              : 'bg-sticky-rose'
                        }`}
                      >
                        {obj.outcome === 'perfect' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        Q{idx + 1}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 提案デッキ振り返り */}
      {result.proposalEvaluation.slotResults.length > 0 && (
        <section className="card-pop bg-board-surface p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-black text-ink flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent-primary" />
              <span>あなたの提案デッキ評価</span>
            </h2>
            <span className="font-mono text-sm font-black text-accent-primary">
              提案スコア {result.proposalEvaluation.totalProposalScore} pt
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {result.proposalEvaluation.slotResults.map((slotRes) => {
              const ch = chapterBySlotId[slotRes.slotId];
              const badge = PROPOSAL_GRADE_BADGE[slotRes.grade];
              return (
                <div
                  key={slotRes.slotId}
                  className="rounded-xl border-2 border-ink/25 bg-board-bg p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-ink-muted">
                      {ch
                        ? `第${ch.chapterNumber}章：${ch.label.replace(/^第\d+章[：:]\s*/, '')}`
                        : slotRes.slotId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md border border-ink text-xs font-black ${badge.bg}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-sm font-black text-ink leading-snug">
                    {slotRes.optionTitle ?? '未選択（方針なし）'}
                  </div>

                  {slotRes.persuasionStars > 0 && (
                    <div className="inline-flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < slotRes.persuasionStars
                              ? 'fill-sticky-yellow-deep text-ink'
                              : 'text-ink/20'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <p className="text-xs font-bold text-ink/85 leading-relaxed">
                    <GlossaryText text={slotRes.feedback} oncePerBlock />
                  </p>

                  {slotRes.riskNote && (
                    <div className="text-xs font-extrabold text-accent-danger flex items-start gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <GlossaryText text={slotRes.riskNote} oncePerBlock />
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 着工Xヶ月後の炎上IFレポート */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl border-2 border-ink shadow-pop-sm flex items-center justify-center ${
              result.triggeredBurnouts.length > 0
                ? 'bg-sticky-rose'
                : 'bg-sticky-mint'
            }`}
          >
            {result.triggeredBurnouts.length > 0 ? (
              <Flame className="w-5 h-5 text-accent-danger" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-accent-success" />
            )}
          </div>
          <div>
            <h2 className="text-xl font-black text-ink">
              着工後の未来予測：炎上IFレポート
            </h2>
            <p className="text-xs sm:text-sm font-bold text-ink-muted">
              {result.triggeredBurnouts.length > 0
                ? `見落とした地雷が着工後に炸裂…！（${result.triggeredBurnouts.length}件発生）`
                : 'すべての重大地雷を事前に潰し、プロジェクトは平和に稼働しました！'}
            </p>
          </div>
        </div>

        {result.triggeredBurnouts.length === 0 ? (
          <div className="card-pop bg-sticky-mint/40 p-5 flex items-center gap-4">
            <ShieldCheck className="w-10 h-10 text-accent-success shrink-0" />
            <div className="space-y-1">
              <div className="text-base sm:text-lg font-black text-ink">
                炎上ゼロ！完全防衛に成功！
              </div>
              <p className="text-sm font-bold text-ink/85 leading-relaxed">
                隠れたデータ品質問題・現場運用・組織の壁を見抜き、提案デッキへ落とし込みました。現場からも感謝の声が届いています！
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {result.triggeredBurnouts.map((burnout) => {
              const recCard =
                scenarioCardsById[burnout.recommendedCardId] ??
                SKILL_CARDS_BY_ID[burnout.recommendedCardId];
              return (
                <article
                  key={burnout.id}
                  className="card-pop bg-board-manila overflow-hidden flex flex-col"
                >
                  <div className="px-4 py-2.5 bg-accent-danger text-white border-b-2 border-ink flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-black tracking-wide inline-flex items-center gap-1.5">
                      <Flame className="w-4 h-4 fill-sticky-yellow text-sticky-yellow" />
                      <span>INCIDENT REPORT</span>
                    </span>
                    <span className="px-3 py-0.5 rounded-full bg-sticky-yellow text-ink border border-ink font-mono text-xs sm:text-sm font-black">
                      着工 {burnout.monthsLater} ヶ月後
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <h3 className="text-base sm:text-lg font-black text-ink leading-snug">
                        <GlossaryText text={burnout.title} />
                      </h3>
                      <div className="text-xs sm:text-sm font-extrabold text-accent-danger bg-board-surface/85 px-3 py-2 rounded-lg border border-accent-danger/30">
                        <GlossaryText text={burnout.summary} />
                      </div>
                      <p className="text-sm leading-relaxed text-ink bg-board-surface p-4 rounded-xl border border-ink/20 font-medium">
                        <GlossaryText text={burnout.story} />
                      </p>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="sticky-note bg-sticky-yellow/75 p-3.5 text-xs sm:text-sm space-y-1">
                        <div className="font-black text-ink flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4" />
                          <span>FDEの教訓</span>
                        </div>
                        <p className="font-bold text-ink/90 leading-relaxed">
                          <GlossaryText text={burnout.lesson} />
                        </p>
                      </div>

                      {recCard && (
                        <div className="px-3.5 py-2 rounded-xl bg-board-surface border-2 border-ink text-xs sm:text-sm flex items-center justify-between gap-2">
                          <span className="font-extrabold text-ink-muted">
                            リベンジ推奨カード：
                          </span>
                          <span className="px-2.5 py-0.5 rounded-lg bg-sticky-sky border border-ink font-black text-ink">
                            {recCard.name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 経験値＆レベルアップ＆新カード獲得 */}
      <section className="card-pop bg-board-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sticky-mint border-2 border-ink shadow-pop-sm flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-ink" />
            </div>
            <div>
              <h2 className="text-lg font-black text-ink">
                FDEキャリア成長レポート
              </h2>
              <p className="text-xs sm:text-sm font-bold text-ink-muted">
                今回の商談経験で{' '}
                <strong className="text-accent-primary font-mono text-base">
                  +{result.expGained} EXP
                </strong>{' '}
                を獲得！
              </p>
            </div>
          </div>

          {didLevelUp && (
            <motion.div
              initial={{ scale: 0.7, rotate: -6 }}
              animate={{ scale: 1, rotate: 2 }}
              className="px-4 py-1.5 rounded-full bg-sticky-yellow border-2 border-ink shadow-pop-sm text-sm sm:text-base font-black text-ink inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-accent-primary" />
              <span>
                LEVEL UP! Lv.{result.previousLevel} → Lv.{result.newLevel}
              </span>
            </motion.div>
          )}
        </div>

        {/* EXP進捗バー */}
        <div className="bg-board-bg rounded-xl border-2 border-ink/20 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
            <span className="text-ink">
              現在：Lv.{levelInfo.level} {levelInfo.currentRule.title}
            </span>
            <div className="flex items-center gap-3">
              {result.newDeckCapacity > result.previousDeckCapacity && (
                <span className="px-2.5 py-0.5 rounded-md bg-sticky-mint border border-ink font-black inline-flex items-center gap-1">
                  <Layers className="w-4 h-4" />
                  手札枠 {result.previousDeckCapacity} → {result.newDeckCapacity}枚！
                </span>
              )}
              <span className="font-mono text-ink-muted">
                {levelInfo.nextRule
                  ? `${levelInfo.expInLevel} / ${levelInfo.expForNextLevel} EXP`
                  : `MAX (${exp} EXP)`}
              </span>
            </div>
          </div>
          <div className="h-4 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
            <motion.div
              className="h-full bg-sticky-mint"
              initial={{ width: 0 }}
              animate={{ width: `${expProgressPct}%` }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* 新カード獲得ハイライト */}
        {newlyUnlockedCards.length > 0 && (
          <div className="space-y-3 pt-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sticky-yellow border-2 border-ink text-xs sm:text-sm font-black">
              <Sparkles className="w-4 h-4" />
              <span>NEW SKILL CARD 解放！（{newlyUnlockedCards.length}枚）</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {newlyUnlockedCards.map((card) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <SkillCardView card={card} selected />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 📊 商談戦略まとめ＆別アプローチ振り返り（段階開示） */}
      {debrief && (
        <section className="card-pop bg-board-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-black uppercase tracking-wider text-accent-primary flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                <span>DEBRIEF &amp; ALTERNATIVE STRATEGY</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-ink">
                商談戦略まとめ ＆ 再挑戦で試せる別アプローチ
              </h2>
              <p className="text-xs sm:text-sm font-bold text-ink-muted">
                {debrief.summaryHeadline}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={debriefTab === 'strategy'}
                onClick={() => {
                  sfx.playClick();
                  setDebriefTab('strategy');
                }}
                className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs font-black ${
                  debriefTab === 'strategy'
                    ? 'bg-sticky-yellow shadow-pop-sm text-ink'
                    : 'bg-board-subtle text-ink-muted'
                }`}
              >
                ① つまずき＆別アプローチ
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={debriefTab === 'timeline'}
                onClick={() => {
                  sfx.playClick();
                  setDebriefTab('timeline');
                }}
                className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs font-black ${
                  debriefTab === 'timeline'
                    ? 'bg-sticky-sky shadow-pop-sm text-ink'
                    : 'bg-board-subtle text-ink-muted'
                }`}
              >
                ② 今回の商談フロー（{debrief.timeline.length}手）
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={debriefTab === 'model'}
                onClick={() => {
                  sfx.playClick();
                  setDebriefTab('model');
                }}
                className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs font-black ${
                  debriefTab === 'model'
                    ? 'bg-sticky-mint shadow-pop-sm text-ink'
                    : 'bg-board-subtle text-ink-muted'
                }`}
              >
                {debrief.modelRoute ? '③ 🏆 完全モデルルート' : '③ 🔒 完全モデルルート（Sで解放）'}
              </button>
            </div>
          </div>

          {debriefTab === 'strategy' && (
            <div className="space-y-4">
              {/* 序盤の組み立てヒント */}
              <div className="rounded-xl border-2 border-ink bg-sticky-yellow/35 p-3.5 space-y-1">
                <div className="text-xs sm:text-sm font-black text-ink flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-accent-primary shrink-0" />
                  <span>序盤の組み立て戦略ヒント</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-ink leading-relaxed">
                  {debrief.openingStrategyHint}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* 今回のつまずき・もったいなかった点 */}
                <div className="space-y-2.5">
                  <h3 className="text-sm font-black text-ink">
                    ⚡ 今回のつまずき・改善できるポイント
                  </h3>
                  {debrief.stumblePoints.length === 0 ? (
                    <div className="rounded-xl border-2 border-ink bg-sticky-mint/35 p-3.5 text-xs sm:text-sm font-extrabold text-ink">
                      大きなミスや取りこぼしなし！非常に精度の高いヒアリング展開でした。
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {debrief.stumblePoints.map((pt, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border-2 border-ink bg-board-bg p-3 space-y-1"
                        >
                          <div className="text-xs sm:text-sm font-black text-ink">
                            {pt.headline}
                          </div>
                          <p className="text-xs font-bold text-ink-muted leading-relaxed">
                            {pt.whatHappened}
                          </p>
                          <div className="text-xs font-extrabold text-accent-primary pt-0.5">
                            👉 次の一手：{pt.betterMove}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 次回試せる別アプローチ（未確定パネルへの導線） */}
                <div className="space-y-2.5">
                  <h3 className="text-sm font-black text-ink">
                    🧭 次回試せる別アプローチ（未確定だった論点）
                  </h3>
                  {debrief.alternativeApproaches.length === 0 ? (
                    <div className="rounded-xl border-2 border-ink bg-sticky-mint/35 p-3.5 text-xs sm:text-sm font-extrabold text-ink">
                      全パネル確定済み！すべての重要事実を網羅できています。
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {debrief.alternativeApproaches.map((alt) => (
                        <div
                          key={alt.panelCode}
                          className="rounded-xl border-2 border-ink bg-board-bg p-3 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`font-mono text-[11px] font-black px-1.5 py-0.5 rounded border border-ink ${
                                alt.severity === 'critical_landmine'
                                  ? 'bg-sticky-rose text-ink'
                                  : 'bg-sticky-sky text-ink'
                              }`}
                            >
                              {alt.panelCode}
                            </span>
                            <span className="text-xs sm:text-sm font-black text-ink">
                              {alt.panelFogTitle}
                            </span>
                            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-board-subtle border border-ink/30 text-ink-muted">
                              {alt.currentState === 'hinted' ? '輪郭まで到達' : '未着手'}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-ink-muted">
                            入口：{alt.entryTopicLabel} の 『{alt.entryPhrase}』
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-black text-ink">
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
                          {alt.inspireTip && (
                            <div className="text-[11px] font-extrabold text-amber-800 bg-sticky-yellow/40 rounded-lg px-2 py-1">
                              {alt.inspireTip}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {debriefTab === 'timeline' && (
            <div className="space-y-2">
              {debrief.timeline.length === 0 ? (
                <p className="text-xs sm:text-sm font-bold text-ink-muted">
                  ヒアリング履歴はありません。
                </p>
              ) : (
                debrief.timeline.map((step) => (
                  <div
                    key={step.turn}
                    className="rounded-xl border-2 border-ink bg-board-bg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-black text-ink">
                        <span className="font-mono px-1.5 py-0.5 rounded bg-ink text-white text-[11px]">
                          T{step.turn}
                        </span>
                        <span>{step.actionLabel}</span>
                        {step.targetPhrase && (
                          <span className="text-ink-muted font-bold">
                            → 『{step.targetPhrase}』
                          </span>
                        )}
                        {step.comboLabel && (
                          <span className="px-1.5 py-0.5 rounded bg-sticky-yellow border border-ink text-[10px]">
                            ⚡ {step.comboLabel}
                          </span>
                        )}
                        {step.inspiredCardNames.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-sticky-mint border border-ink text-[10px]">
                            💡 ひらめき：{step.inspiredCardNames.join('・')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-ink-muted leading-snug">
                        {step.coachingFeedback}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {step.revealedPanelCodes.map((code) => (
                        <span
                          key={code}
                          className="font-mono text-[11px] font-black px-1.5 py-0.5 rounded bg-sticky-mint border border-ink"
                        >
                          {code}
                        </span>
                      ))}
                      <span
                        className={`font-mono text-xs font-black px-2 py-0.5 rounded border border-ink ${
                          step.trustDelta >= 0 ? 'bg-sticky-mint/60' : 'bg-sticky-rose/70'
                        }`}
                      >
                        信頼 {step.trustDelta >= 0 ? '+' : ''}
                        {step.trustDelta}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {debriefTab === 'model' && (
            <div>
              {debrief.modelRoute ? (
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm font-extrabold text-accent-success">
                    🏆 Sランク到達特典！この案件の理想的な発掘フロー（プロFDEモデルルート）です。
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {debrief.modelRoute.map((s) => (
                      <div
                        key={s.step}
                        className="rounded-xl border-2 border-ink bg-board-bg p-3 space-y-1"
                      >
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-black">
                          <span className="px-1.5 py-0.5 rounded bg-ink text-sticky-yellow font-mono">
                            STEP {s.step}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-sticky-sky border border-ink">
                            {s.phaseLabel}
                          </span>
                          <span className="font-mono px-1.5 py-0.5 rounded bg-sticky-mint border border-ink">
                            {s.panelCode}
                          </span>
                          {s.hasChoice && (
                            <span className="px-1.5 py-0.5 rounded bg-sticky-yellow border border-ink text-[10px]">
                              🎯 3択あり
                            </span>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm font-black text-ink">
                          「{s.cardName}」
                          {s.targetPhrase ? ` → 『${s.targetPhrase}』` : '（盤面全体）'}
                        </div>
                        <div className="text-xs font-bold text-ink-muted">
                          獲得：{s.panelTitle}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed border-ink/45 bg-board-subtle/70 p-6 text-center space-y-2">
                  <div className="text-base font-black text-ink">
                    🔒 完全モデルルートは Sランク達成で解放されます
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-ink-muted max-w-lg mx-auto">
                    まずは「① つまずき＆別アプローチ」のヒントをもとに、未発掘パネルや💡ひらめきカードを試して再挑戦してみよう！
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* フッターアクション */}
      <section className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => void handleCopyShare()}
          className="btn-pop px-4 py-2.5 rounded-xl bg-board-surface font-extrabold text-sm text-ink inline-flex items-center gap-2"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-accent-success" />
              <span>結果テキストをコピーしました！</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>結果シェアテキストをコピー</span>
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              returnToTitle();
            }}
            className="btn-pop px-5 py-3 rounded-xl bg-board-subtle font-black text-sm sm:text-base text-ink inline-flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>案件ボードへ戻る</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playStamp();
              retryCurrentScenario();
            }}
            className="btn-pop px-6 py-3 rounded-xl bg-sticky-yellow font-black text-sm sm:text-base text-ink inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {newlyUnlockedCards.length > 0
                ? '新カードでリベンジ！'
                : 'もう一度挑戦する！'}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
