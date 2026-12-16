import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Layers, Lightbulb, Sparkles, TrendingUp } from 'lucide-react';
import { useGameStore, useProgressStore } from '@/store';
import { getScenarioCardsById, LEVEL_RULES, SCENARIOS_BY_ID, SKILL_CARDS_BY_ID } from '@/data';
import { buildDebriefReport, getLevelInfo } from '@/engine';
import { APP_META } from '@/config/appMeta';
import { sfx } from '@/audio/sfx';
import { GlossaryText, LevelUpCutin, RankSlotReveal, SkillCardView } from '@/components/common';
import { useTypewriter } from '@/hooks/useTypewriter';
import type { FourAxisScore, NemawashiDecision, RiskAftermathView } from '@/types';
import { AgreementSheet } from './AgreementSheet';
import { ROLE_BADGE } from './meetingTheme';

const RANK_META: Record<string, { label: string; comment: string }> = {
  S: {
    label: '伝説の現場FDE！',
    comment: '現場も決裁者も動かした、お手本のような根回しと提案でした！',
  },
  A: {
    label: '頼れるエースFDE！',
    comment: '重要論点を的確に押さえ、プロジェクトを安全圏へ導きました！',
  },
  B: {
    label: '堅実な現場推進！',
    comment: '案件は着地できたが、まだ掘り下げられる余地が残っています。',
  },
  C: {
    label: '条件付きの前進',
    comment: '追加調査止まり。未確認の論点を詰めて、もう一度決裁に挑もう。',
  },
  F: {
    label: '今回は保留…',
    comment: '手痛い洗礼！だが現場の修羅場こそFDEの糧。得たEXPで再挑戦だ！',
  },
};

const AXIS_ITEMS: Array<{ key: keyof FourAxisScore; label: string; color: string }> = [
  { key: 'discovery', label: '要件発掘力', color: 'bg-sticky-sky' },
  { key: 'landmineAvoidance', label: '地雷回避力（味方づくり）', color: 'bg-sticky-coral' },
  { key: 'proposalQuality', label: '提案構築力', color: 'bg-sticky-mint' },
  { key: 'persuasion', label: '決裁者論破・信頼管理力', color: 'bg-sticky-yellow' },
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
    color: 'text-emerald-600 border-emerald-600',
    comment: 'まずは範囲を絞って検証しよう。結果を見て判断する。',
  },
  investigation: {
    label: '🟡 追加調査',
    color: 'text-amber-600 border-amber-600',
    comment: '未確認の点を先に調べてくれ。結果次第で決める。',
  },
  hold: {
    label: '🔴 保留',
    color: 'text-red-600 border-red-600',
    comment: '今回は保留だ。根拠を固めて出直してくれ。',
  },
};

/** 危険な方針を押し通して炎上したときの決裁者コメント（決裁は「数ヶ月後にどうなったか」を表す。ADR-0009 追補） */
const BURNED_COMMENT = '……結局、あの方針で炎上した。計画は凍結だ。何を確かめ損ねたのか、洗い出してから出直してくれ。';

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
              <div className="jp-wrap rounded-lg border-2 border-emerald-600 bg-emerald-50 px-2.5 py-1.5 text-xs sm:text-sm font-black">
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
  F: 'bg-slate-200',
};

const STAMP_DELAY_MS = 150;
const STAGE1_MS = 800;
const STAGE2_MS = 1400;
const STAGE2_TO_3_MS = 450;

type Stage = 1 | 2 | 3;

/** Phase 4: 決裁バトルのあとの終了・振り返り画面。①決裁者コメント＋スタンプ → ②ランクスロット＆スコア → ③4軸評価・発掘・EXP・合意書・因果・戦略振り返り・ミニ問題 */
export function ExecutiveResultScreen() {
  const summary = useGameStore((s) => s.nemawashiSummary);
  const evalResult = useGameStore((s) => s.result);
  const scenarioId = useGameStore((s) => s.selectedScenarioId);
  const retry = useGameStore((s) => s.retryCurrentScenario);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const hearing = useGameStore((s) => s.hearing);
  const exp = useProgressStore((s) => s.exp);

  const [copied, setCopied] = useState(false);
  const [levelUpOpen, setLevelUpOpen] = useState(false);
  const [quizPick, setQuizPick] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>(1);
  const [stampShown, setStampShown] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [score, setScore] = useState(0);

  const scenario = scenarioId ? SCENARIOS_BY_ID[scenarioId] : undefined;
  const executive = scenario?.characters.find(
    (c) => c.id === scenario.nemawashi?.executiveCharacterId
  );
  const stamp = summary ? DECISION_STAMP[summary.decision] : undefined;
  const burnedAny = Boolean(summary?.riskAftermaths?.some((v) => v.outcome === 'burned'));
  const stampComment = burnedAny ? BURNED_COMMENT : stamp?.comment;
  const comment = stamp ? `${executive ? `${executive.name}「` : '「'}${stampComment}」` : '';
  const typed = useTypewriter(comment, { instant: skipped, pitch: 0.8 });

  const levelInfo = useMemo(() => getLevelInfo(exp, LEVEL_RULES), [exp]);
  const debrief = useMemo(() => {
    if (!evalResult || !scenario) return null;
    return buildDebriefReport(scenario, hearing, evalResult, getScenarioCardsById(scenario));
  }, [evalResult, scenario, hearing]);
  const newlyUnlockedCards = useMemo(
    () =>
      (evalResult?.newlyUnlockedCardIds ?? [])
        .map((id) => SKILL_CARDS_BY_ID[id])
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [evalResult]
  );
  const didLevelUp = Boolean(evalResult && evalResult.newLevel > evalResult.previousLevel);

  const hasSummary = Boolean(summary);
  const finalScore = summary?.score ?? 0;

  // Stage 1: コメントを送り終えたら決裁スタンプ → 一定時間後に Stage 2
  useEffect(() => {
    if (!hasSummary || skipped || stage !== 1 || !typed.done) return;
    const t1 = window.setTimeout(() => {
      setStampShown(true);
      sfx.playStamp();
    }, STAMP_DELAY_MS);
    const t2 = window.setTimeout(() => setStage(2), STAMP_DELAY_MS + STAGE1_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [hasSummary, skipped, stage, typed.done]);

  // Stage 2: スコアのカウントアップ（ランクスロットと同じ時間で止まる）
  useEffect(() => {
    if (stage !== 2 || skipped) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / STAGE2_MS, 1);
      setScore(Math.round(finalScore * (1 - (1 - p) ** 2)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stage, skipped, finalScore]);

  const stage3Reached = skipped || stage === 3;
  useEffect(() => {
    if (!stage3Reached || !didLevelUp) return;
    const t = window.setTimeout(() => {
      setLevelUpOpen(true);
      sfx.playLevelUp();
    }, 1600);
    return () => window.clearTimeout(t);
  }, [stage3Reached, didLevelUp]);

  const stage3Timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(stage3Timer.current), []);

  const skipAll = () => {
    window.clearTimeout(stage3Timer.current);
    setSkipped(true);
    setStampShown(true);
    setScore(finalScore);
    setStage(3);
  };

  if (!summary || !stamp) return null;
  const stageAtLeast = (n: Stage) => skipped || stage >= n;
  const quiz = summary.transferQuiz;
  const rankMeta = RANK_META[summary.rank];
  const shareText = [
    `【${APP_META.title}】`,
    `${scenario?.brief.caseCode ?? ''}「${scenario?.title ?? ''}」`,
    `総合ランク：${summary.rank}（${summary.score}点）／${stamp.label}`,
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

      {/* Stage 1: 決裁者の最終コメント → 決裁スタンプ */}
      <div className="card-pop-sm p-4 flex flex-col items-center gap-3">
        <div
          className="w-full text-center text-base sm:text-lg font-black min-h-[1.8em]"
          onClick={() => !typed.done && typed.skip()}
        >
          {typed.shown}
        </div>
        <div className="min-h-[84px] flex items-center justify-center">
          {stampShown && (
            <motion.div
              initial={skipped ? false : { scale: 3, rotate: -40, opacity: 0 }}
              animate={{ scale: 1, rotate: -8, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 12 }}
              className={`px-6 py-3 rounded-xl border-[6px] font-black text-4xl bg-white ${stamp.color}`}
            >
              {stamp.label}
            </motion.div>
          )}
        </div>
      </div>

      {/* Stage 2: スコアカウントアップ＋ランクスロット */}
      {stageAtLeast(2) && (
        <motion.div
          initial={skipped ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-pop-sm p-4 flex flex-wrap items-center gap-6 justify-center"
        >
          <RankSlotReveal
            rank={summary.rank}
            durationMs={STAGE2_MS}
            skip={skipped}
            className={RANK_BG[summary.rank] ?? 'bg-white'}
            onSettled={() => {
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
          </div>
          {rankMeta && stageAtLeast(3) && (
            <div className="max-w-sm text-center sm:text-left">
              <div className="text-lg font-black">🏅 {rankMeta.label}</div>
              <p className="jp-wrap text-sm font-bold text-ink/80">{rankMeta.comment}</p>
            </div>
          )}
        </motion.div>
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
              {/* 4軸FDEスキル評価 */}
              <section className="card-pop-sm p-4 flex flex-col gap-2.5" aria-label="4軸FDEスキル評価">
                <h2 className="text-base font-black">📈 4軸FDEスキル評価</h2>
                {AXIS_ITEMS.map((axis, idx) => {
                  const v = evalResult.axes[axis.key];
                  return (
                    <div key={axis.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold">
                        <span>{axis.label}</span>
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
              </section>

              {/* 発掘パネルの達成状況 */}
              <section className="card-pop-sm p-4 flex flex-col gap-2" aria-label="発掘パネル達成度">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-black">🗂 発掘パネル達成度</h2>
                  <span className="font-mono text-sm font-black rounded-full border-2 border-ink bg-sticky-yellow px-2.5 py-0.5">
                    {evalResult.unlockedPanelIds.length} / {scenario.panels.length} 枚
                  </span>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {scenario.panels.map((p) => {
                    const open = evalResult.unlockedPanelIds.includes(p.id);
                    if (!open) {
                      return (
                        <div
                          key={p.id}
                          className="rounded-lg border-2 border-dashed border-slate-400 bg-slate-100 px-2 py-1.5 text-slate-500"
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
              </section>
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
                {didLevelUp && (
                  <span className="px-3 py-1 rounded-full bg-sticky-yellow border-2 border-ink text-sm font-black inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> LEVEL UP! Lv.{evalResult.previousLevel} → Lv.
                    {evalResult.newLevel}
                  </span>
                )}
              </div>
              <div className="rounded-xl border-2 border-ink/20 bg-board-bg p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
                  <span>
                    現在：Lv.{levelInfo.level} {levelInfo.currentRule.title}
                  </span>
                  <span className="flex items-center gap-3">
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
            <AgreementSheet agreements={summary.agreements} compact />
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
                    {debrief.stumblePoints.length === 0 ? (
                      <div className="rounded-xl border-2 border-ink bg-sticky-mint/35 p-3 text-xs sm:text-sm font-extrabold">
                        大きなミスや取りこぼしなし！精度の高いヒアリング展開でした。
                      </div>
                    ) : (
                      debrief.stumblePoints.map((pt, i) => (
                        <div key={i} className="rounded-xl border-2 border-ink bg-board-bg p-3 space-y-1">
                          <div className="jp-wrap text-xs sm:text-sm font-black">
                            {stripCodes(pt.headline)}
                          </div>
                          <p className="jp-wrap text-xs font-bold text-ink/70 leading-relaxed">
                            {stripCodes(pt.whatHappened)}
                          </p>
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

          {/* 最終段が出たら画面下に固定（長い振り返りを最後までスクロールしなくても再挑戦・ボードへ戻れる） */}
          <motion.div
            initial={skipped ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: skipped ? 0 : 1.2 }}
            className="sticky bottom-0 z-20 -mx-1 rounded-t-xl border-t-2 border-ink/15 bg-board-bg/90 px-1 pt-2 backdrop-blur-[2px]"
          >
            <div data-tutorial="result-actions" className="flex flex-wrap gap-2 justify-center items-center pb-3">
              <button
                type="button"
                onClick={() => void handleCopyShare()}
                className="btn-pop px-4 py-2 rounded-lg bg-white font-black text-sm inline-flex items-center gap-2"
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
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  retry();
                }}
                className="btn-pop px-5 py-2 rounded-lg bg-sticky-yellow font-black text-sm"
              >
                🔄 {newlyUnlockedCards.length > 0 ? '新カードでリベンジ！' : 'もう一度挑戦'}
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
