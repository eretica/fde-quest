import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Layers,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Target,
  X,
} from 'lucide-react';
import { APP_META } from '@/config/appMeta';
import {
  COMMON_CARDS,
  COMMON_CARDS_V2,
  LEVEL_RULES,
  SCENARIOS,
  SKILL_CARDS,
} from '@/data';
import { getLevelInfo } from '@/engine';
import { useGameStore, useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { GlossaryText, SkillCardView } from '@/components/common';
import type { CaseScenario, ResultRank, SkillCard } from '@/types';

const RANK_STYLE: Record<ResultRank, string> = {
  S: 'bg-sticky-yellow text-ink border-ink',
  A: 'bg-sticky-mint text-ink border-ink',
  B: 'bg-sticky-sky text-ink border-ink',
  C: 'bg-sticky-coral text-ink border-ink',
  F: 'bg-sticky-rose text-ink border-ink',
};

const GUIDE_STEPS = [
  {
    step: '01',
    title: '依頼メール＆手札編成',
    body: 'ふわっとした相談メールを読み、共通基礎＋案件特化の質問スキルカードを編成しよう。',
    color: 'bg-sticky-yellow',
  },
  {
    step: '02',
    title: '曖昧語を突いて発掘',
    body: '相手のセリフの黄色マーカーをクリック！勝負どころの聞き方3択や💡ひらめきカードで真の要件と地雷を暴け。',
    color: 'bg-sticky-sky',
  },
  {
    step: '03',
    title: '提案書スライドを完成',
    body: '発掘した事実と照らし合わせて、現場に刺さる現実的な提案方針を各章から選んで1枚の提案書に仕上げろ。',
    color: 'bg-sticky-mint',
  },
  {
    step: '04',
    title: '決裁者反論を論破',
    body: '鋭いツッコミに発掘済みの根拠パネルをつきつけろ！見落とし地雷は着工後に炎上…！？',
    color: 'bg-sticky-coral',
  },
];

export function TitleBoardScreen() {
  const {
    exp,
    level,
    deckCapacity,
    unlockedCardIds,
    stageRecords,
    resetProgress,
  } = useProgressStore();
  const selectScenario = useGameStore((s) => s.selectScenario);
  const startLiveMeeting = useGameStore((s) => s.startLiveMeeting);

  const [showCodex, setShowCodex] = useState(false);
  // 図鑑のスコープタブ：'common'（共通基礎）または各案件ID
  const [codexTab, setCodexTab] = useState<string>('common');
  const [showGuide, setShowGuide] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const levelInfo = useMemo(() => getLevelInfo(exp, LEVEL_RULES), [exp]);

  const expProgressPct = useMemo(() => {
    if (!levelInfo.nextRule || levelInfo.expForNextLevel <= 0) return 100;
    return Math.min(
      100,
      Math.max(0, Math.round((levelInfo.expInLevel / levelInfo.expForNextLevel) * 100))
    );
  }, [levelInfo]);

  const unlockedSet = useMemo(() => new Set(unlockedCardIds), [unlockedCardIds]);

  const isCardUnlocked = (card: SkillCard): boolean =>
    unlockedSet.has(card.id) || card.unlockLevel <= level;

  const unlockedTotalCount = useMemo(
    () => SKILL_CARDS.filter((c) => unlockedSet.has(c.id) || c.unlockLevel <= level).length,
    [unlockedSet, level]
  );

  const codexTabs = useMemo(() => {
    return [
      {
        id: 'common',
        label: '共通基礎',
        badge: `${COMMON_CARDS.length}枚`,
        cards: COMMON_CARDS,
        subtitle: 'CASE-02以降で使えるFDEの基本ヒアリングカード',
      },
      {
        id: 'common_v2',
        label: '共通5型',
        badge: `${COMMON_CARDS_V2.length}枚`,
        cards: COMMON_CARDS_V2,
        subtitle: '場面（シチュエーションタグ）から選ぶ新体系の共通カード。CASE-01で先行導入',
      },
      ...SCENARIOS.map((sc) => ({
        id: sc.id,
        label: sc.brief.caseCode,
        badge: `${sc.caseCards.length}枚`,
        cards: sc.caseCards,
        subtitle: `${sc.title}（${sc.brief.clientName}）の案件特化カード`,
      })),
    ];
  }, []);

  const activeCodexTab =
    codexTabs.find((t) => t.id === codexTab) ?? codexTabs[0];

  const isScenarioLocked = (scenario: CaseScenario): { locked: boolean; reason?: string } => {
    const cond = scenario.unlockCondition;
    if (!cond) return { locked: false };
    if (cond.minLevel && level < cond.minLevel) {
      return { locked: true, reason: `FDE Lv.${cond.minLevel} で解放` };
    }
    if (cond.requiredClearedStageId) {
      const rec = stageRecords[cond.requiredClearedStageId];
      if (!rec?.cleared) {
        return { locked: true, reason: '前案件クリアで解放' };
      }
    }
    return { locked: false };
  };

  const handleSelectScenario = (scenarioId: string) => {
    sfx.playClick();
    selectScenario(scenarioId);
  };

  const handleResetProgress = () => {
    sfx.playClick();
    resetProgress();
    setConfirmReset(false);
  };

  return (
    <div className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* モード切替ヘッダー：カードモード / AI実戦モード */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            document.getElementById('case-board')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="btn-pop text-left rounded-2xl border-2 border-ink bg-sticky-yellow text-ink px-5 py-4 shadow-pop space-y-1"
          aria-current="page"
        >
          <div className="text-base sm:text-lg font-black">🃏 カードモード（全8案件・基礎＆戦略）</div>
          <p className="text-xs sm:text-sm font-bold text-ink/80">
            デフォルト。案件を選んでカードでヒアリング・提案を組み立てる基本の遊び方。
          </p>
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            startLiveMeeting('meeting00_hr_onboarding');
          }}
          className="btn-pop text-left rounded-2xl border-2 border-ink bg-ink text-white px-5 py-4 shadow-pop space-y-1"
        >
          <div className="text-base sm:text-lg font-black text-sticky-yellow">
            🎙️ AI実戦モード（ライブ商談ルーム）
          </div>
          <p className="text-xs sm:text-sm font-bold text-white/85">
            カードなし。クライアントの「ポロッと一言」を拾い、資料を指差しながら話し、最後は口頭で合意をまとめる。
          </p>
          <p className="text-[11px] sm:text-xs font-bold text-sticky-mint">
            GitHub Pages 公開時は 🌐 ブラウザ内蔵AI（Chrome・無料）、ローカル実行時は ⚡ AIサーバー連携 に対応
          </p>
          <span className="inline-block mt-1 px-3 py-1 rounded-xl bg-sticky-yellow text-ink font-black text-xs border-2 border-ink">
            商談ルームへ入る →
          </span>
        </button>
      </section>

      {/* ヒーロー＆FDEステータスボード */}
      <section className="card-pop bg-board-surface p-5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden
          className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-sticky-yellow/35 pointer-events-none"
        />
        <div
          aria-hidden
          className="absolute right-24 -bottom-12 w-36 h-36 rounded-full bg-sticky-sky/25 pointer-events-none"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* ロゴ＆キャッチ */}
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sticky-yellow border-2 border-ink shadow-pop-sm text-xs font-extrabold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>FIELD DEPLOYMENT ENGINEER SIM</span>
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-ink leading-tight">
                {APP_META.title}
              </h1>
              <p className="text-lg sm:text-2xl font-extrabold text-accent-primary mt-1">
                {APP_META.subtitle}
              </p>
            </div>

            <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl font-medium">
              <GlossaryText text={APP_META.tagline} />
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setShowCodex(true);
                }}
                className="btn-pop inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sticky-sky font-extrabold text-sm text-ink"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  所持カード図鑑（{unlockedTotalCount}/{SKILL_CARDS.length}）
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setShowGuide((prev) => !prev);
                }}
                className="btn-pop inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-board-subtle font-extrabold text-sm text-ink"
              >
                <HelpCircle className="w-4 h-4" />
                <span>遊び方ガイド</span>
                {showGuide ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* FDEステータス付箋 */}
          <div className="lg:col-span-5">
            <div className="sticky-note bg-board-manila p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                    FDE PROFILE
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="text-3xl sm:text-4xl font-black text-ink">
                      Lv.{levelInfo.level}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-accent-primary">
                      {levelInfo.currentRule.title}
                    </span>
                  </div>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-board-surface border-2 border-ink text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shrink-0">
                  <Layers className="w-4 h-4 text-accent-primary" />
                  <span>手札枠 {deckCapacity}枚</span>
                </div>
              </div>

              {/* EXP バー */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-ink">
                  <span>経験値 (EXP)</span>
                  <span className="font-mono">
                    {levelInfo.nextRule
                      ? `${levelInfo.expInLevel} / ${levelInfo.expForNextLevel}（次 Lv.${levelInfo.nextRule.level}）`
                      : `MAX (${exp} EXP)`}
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                  <motion.div
                    className="h-full bg-sticky-mint"
                    initial={{ width: 0 }}
                    animate={{ width: `${expProgressPct}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>

              {/* 次レベル報酬プレビュー */}
              <div className="text-xs sm:text-sm text-ink-muted bg-board-surface/85 rounded-lg border border-ink/20 px-3 py-2 flex items-center justify-between gap-2">
                {levelInfo.nextRule ? (
                  <>
                    <span className="font-bold text-ink">
                      次Lv解放：手札枠 {levelInfo.nextRule.deckCapacity}枚 ＆ 新質問カード
                    </span>
                    <span className="font-mono font-extrabold text-accent-primary shrink-0">
                      あと {Math.max(0, levelInfo.expForNextLevel - levelInfo.expInLevel)} EXP
                    </span>
                  </>
                ) : (
                  <span className="font-bold text-accent-success">
                    全FDEランク到達！すべての質問カードが解放済みです
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 遊び方ミニガイド */}
        <AnimatePresence>
          {showGuide && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-5 pt-5 border-t-2 border-dashed border-ink/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {GUIDE_STEPS.map((g) => (
                  <div
                    key={g.step}
                    className={`sticky-note ${g.color} p-4 space-y-2`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-ink text-white font-mono text-xs font-extrabold">
                        STEP {g.step}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-ink">
                        {g.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-ink/90 font-medium">
                      <GlossaryText text={g.body} />
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 案件選択ボード（5案件グリッド） */}
      <section id="case-board" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sticky-yellow border-2 border-ink shadow-pop-sm flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-ink" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-ink">
                案件ファイルボード
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted font-bold">
                担当するクライアント案件を選んで商談ブリーフィングへ進もう（点線付きの専門用語はホバーで解説が見られます）
              </p>
            </div>
          </div>

          <span className="text-xs sm:text-sm font-extrabold px-3.5 py-1.5 rounded-full bg-board-surface border-2 border-ink">
            全 {SCENARIOS.length} 案件 収録
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {SCENARIOS.map((scenario) => {
            const record = stageRecords[scenario.id];
            const lockInfo = isScenarioLocked(scenario);
            const isTutorial = scenario.stageNumber === 1;
            const totalPanels = scenario.panels.length;
            const discoveredCount = record?.discoveredPanelIds.length ?? 0;
            const discoveryPct =
              totalPanels > 0 ? Math.round((discoveredCount / totalPanels) * 100) : 0;
            const landmineCount = scenario.panels.filter(
              (p) => p.severity === 'critical_landmine'
            ).length;

            return (
              <motion.div
                key={scenario.id}
                whileHover={lockInfo.locked ? undefined : { y: -3 }}
                className="relative pt-5 flex flex-col"
              >
                {/* マニラフォルダ風タブ */}
                <div
                  className={`absolute top-0 left-4 px-3.5 py-1 rounded-t-xl border-2 border-b-0 border-ink text-xs sm:text-sm font-black tracking-wide text-ink flex items-center gap-1.5 ${
                    isTutorial ? 'bg-sticky-mint' : 'bg-board-manila'
                  }`}
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>{scenario.brief.caseCode}</span>
                  <span className="text-ink-muted font-bold truncate max-w-[140px]">
                    / {scenario.brief.industry}
                  </span>
                </div>

                <div
                  className={`card-pop p-5 space-y-4 flex-1 flex flex-col justify-between ${
                    lockInfo.locked
                      ? 'bg-board-subtle opacity-80'
                      : isTutorial
                        ? 'bg-board-surface ring-2 ring-accent-success/40'
                        : 'bg-board-surface'
                  }`}
                >
                  <div className="space-y-3.5">
                    {isTutorial && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sticky-mint border-2 border-ink shadow-pop-sm text-xs font-black text-ink">
                        <GraduationCap className="w-4 h-4 text-accent-success" />
                        <span>初心者おすすめ・チュートリアル</span>
                      </div>
                    )}

                    {/* ヘッダー行 */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-sticky-yellow border border-ink">
                            {Array.from({ length: 3 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < scenario.difficulty
                                    ? 'fill-ink text-ink'
                                    : 'text-ink/25'
                                }`}
                              />
                            ))}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-board-subtle border border-ink/30 text-ink-muted">
                            推奨 Lv.{scenario.recommendedLevel}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-sticky-rose/50 border border-ink/30 text-ink">
                            地雷 {landmineCount}件
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-black text-ink leading-snug">
                          <GlossaryText text={scenario.title} caseId={scenario.id} />
                        </h3>
                        <p className="text-xs sm:text-sm font-bold text-ink-muted">
                          <GlossaryText
                            text={`${scenario.subtitle} — ${scenario.brief.clientName}`}
                            caseId={scenario.id}
                          />
                        </p>
                      </div>

                      {/* ベストランクハンコ */}
                      {record ? (
                        <div
                          className={`w-14 h-14 rounded-xl border-2 shadow-pop-sm flex flex-col items-center justify-center shrink-0 rotate-3 ${
                            RANK_STYLE[record.bestRank]
                          }`}
                        >
                          <span className="text-xs font-black leading-none">
                            BEST
                          </span>
                          <span className="text-2xl font-black leading-none mt-0.5">
                            {record.bestRank}
                          </span>
                        </div>
                      ) : (
                        <div className="px-2.5 py-1 rounded-xl border-2 border-dashed border-ink/40 text-xs font-extrabold text-ink-muted shrink-0">
                          未着手
                        </div>
                      )}
                    </div>

                    {/* 案件メモ抜粋 */}
                    <div className="bg-board-bg rounded-xl border-2 border-ink/15 p-3 space-y-1.5 text-xs sm:text-sm">
                      <div className="flex items-start gap-2">
                        <Target className="w-4 h-4 text-accent-primary shrink-0 mt-0.5" />
                        <span className="font-bold text-ink leading-relaxed">
                          <GlossaryText text={scenario.brief.meetingGoal} caseId={scenario.id} />
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted pl-6 font-bold">
                        <span>予算: {scenario.brief.budgetHint}</span>
                        <span>納期: {scenario.brief.deadlineHint}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    {/* 進捗バー＆実績 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-ink-muted">
                          要件発見（{discoveredCount}/{totalPanels}）
                        </span>
                        <div className="flex items-center gap-2">
                          {record && record.triggeredBurnoutIds.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-accent-danger font-extrabold">
                              <Flame className="w-3.5 h-3.5" />
                              炎上 {record.triggeredBurnoutIds.length}
                            </span>
                          )}
                          {record?.cleared && (
                            <span className="inline-flex items-center gap-1 text-accent-success font-extrabold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              CLEAR
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-board-subtle border border-ink/40 overflow-hidden">
                        <div
                          className="h-full bg-sticky-sky transition-all duration-300"
                          style={{ width: `${discoveryPct}%` }}
                        />
                      </div>
                    </div>

                    {/* アクションボタン */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-ink-muted font-bold">
                        AP <span className="font-mono text-ink">{scenario.maxAp}</span> / 信頼{' '}
                        <span className="font-mono text-ink">{scenario.initialTrust}</span>
                      </div>

                      {lockInfo.locked ? (
                        <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-board-subtle border-2 border-ink/40 text-xs font-extrabold text-ink-muted">
                          <Lock className="w-3.5 h-3.5" />
                          <span>{lockInfo.reason}</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectScenario(scenario.id)}
                          className={`btn-pop px-5 py-2 rounded-xl font-black text-sm text-ink inline-flex items-center gap-2 ${
                            isTutorial ? 'bg-sticky-mint' : 'bg-sticky-yellow'
                          }`}
                        >
                          <span>
                            {record
                              ? '再受注する'
                              : isTutorial
                                ? 'まずはここから！'
                                : '案件を開く'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* フッター：セーブ初期化 */}
      <footer className="pt-4 border-t-2 border-dashed border-ink/15 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-ink-muted">
        <div>
          <span className="font-extrabold text-ink">{APP_META.title}</span>{' '}
          <span className="font-mono">{APP_META.version}</span> — セーブデータはブラウザに自動保存されます
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setConfirmReset(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink/30 hover:bg-sticky-rose/40 text-ink-muted hover:text-ink font-bold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>セーブ初期化</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 bg-sticky-rose/30 border-2 border-ink rounded-xl px-3 py-1.5">
            <span className="font-extrabold text-ink">本当に初期化しますか？</span>
            <button
              type="button"
              onClick={handleResetProgress}
              className="px-2.5 py-1 rounded-lg bg-accent-danger text-white font-extrabold border border-ink"
            >
              初期化する
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1 rounded-lg bg-board-surface text-ink font-extrabold border border-ink"
            >
              やめる
            </button>
          </div>
        )}
      </footer>

      {/* 所持カード図鑑モーダル（共通基礎＋案件別タブ整理） */}
      <AnimatePresence>
        {showCodex && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px] flex items-center justify-center p-4"
            onClick={() => setShowCodex(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card-pop bg-board-bg w-full max-w-6xl max-h-[88vh] flex flex-col overflow-hidden"
            >
              <div className="p-4 sm:p-5 bg-board-surface border-b-2 border-ink flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-ink flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-accent-primary" />
                    <span>FDE質問スキルカード図鑑（共通基礎＆案件特化）</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted font-bold mt-0.5">
                    解放済み {unlockedTotalCount} / {SKILL_CARDS.length} 枚（FDEレベルが上がると各案件の特化カードが解放！）
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setShowCodex(false);
                  }}
                  className="btn-pop w-9 h-9 rounded-xl bg-board-subtle flex items-center justify-center"
                  aria-label="閉じる"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 共通基礎＋案件別タブ */}
              <div className="px-4 sm:px-5 py-3 bg-board-subtle border-b border-ink/20 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  {codexTabs.map((tab) => {
                    const isActive = tab.id === activeCodexTab?.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setCodexTab(tab.id);
                        }}
                        className={`px-3.5 py-1.5 rounded-full border-2 border-ink text-xs sm:text-sm font-black transition-colors inline-flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-sticky-yellow text-ink shadow-pop-sm'
                            : 'bg-board-surface text-ink-muted hover:text-ink'
                        }`}
                      >
                        {tab.id !== 'common' && (
                          <Star className="w-3.5 h-3.5 fill-sticky-yellow-deep text-ink" />
                        )}
                        <span>{tab.label}</span>
                        <span className="font-mono text-xs opacity-75">
                          ({tab.badge})
                        </span>
                      </button>
                    );
                  })}
                </div>
                {activeCodexTab && (
                  <span className="text-xs font-bold text-ink-muted">
                    {activeCodexTab.subtitle}
                  </span>
                )}
              </div>

              {/* カード一覧 */}
              <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCodexTab?.cards.map((card) => {
                  const unlocked = isCardUnlocked(card);
                  return (
                    <div key={card.id} className="flex flex-col gap-1.5">
                      <SkillCardView
                        card={card}
                        locked={!unlocked}
                        disabled={!unlocked}
                        disabledReason={
                          !unlocked ? `FDE Lv.${card.unlockLevel} で解放` : undefined
                        }
                      />
                      {unlocked && (
                        <div className="px-3 py-2 rounded-xl bg-board-surface border border-ink/20 text-xs text-ink space-y-1 leading-relaxed">
                          <div className="flex items-start gap-1.5 font-extrabold text-accent-primary">
                            <Search className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              確認内容：
                              <GlossaryText text={card.actionPreview} oncePerBlock />
                            </span>
                          </div>
                          <div className="text-ink-muted">
                            <span className="font-extrabold text-ink">言い回し例：</span>
                            「<GlossaryText text={card.exampleUtterance} oncePerBlock />」
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
