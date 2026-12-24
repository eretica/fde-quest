import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Layers,
  RotateCcw,
  Sparkles,
  Star,
  Target,
} from 'lucide-react';
import { APP_META } from '@/config/appMeta';
import { LEVEL_RULES } from '@/data/levels';
import { CASE_CATALOG as SCENARIOS } from '@/data/caseCatalog';
import { getLevelInfo } from '@/engine';
import { useGameStore, useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { GlossaryText } from '@/components/common';
import { TutorialReplayButton } from '@/components/tutorial/TutorialHost';
import { LiveMeetingStagePicker } from '@/components/live/LiveMeetingStagePicker';
import type { ResultRank } from '@/types';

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
    title: '聞き込みで要件を発掘',
    body: '相談メールを読んだら商談スタート。相手のセリフの黄色マーカーをクリックし、手札の質問カードで深掘りしよう。勝負どころの聞き方3択や💡ひらめきカードで、真の要件と地雷を暴け。',
    color: 'bg-sticky-yellow',
  },
  {
    step: '02',
    title: '仲間集め（根回し）',
    body: '関係者の懸念に、聞き込みで集めた事実カードで答えて進め方を提案しよう。味方になった人は決裁バトルで助け舟を出してくれる。',
    color: 'bg-sticky-sky',
  },
  {
    step: '03',
    title: '決裁バトル',
    body: '決裁者の懸念に根拠のカードをぶつけ、味方の裏付けもふまえて決め手を選べ。危ない方針は「本当に大丈夫か？」と念を押される…！',
    color: 'bg-sticky-mint',
  },
  {
    step: '04',
    title: 'リザルトで振り返り',
    body: '決裁の結果とその後のプロジェクトの行方、4軸のスキル評価を確認。つまずきと別ルートを見て再挑戦しよう。',
    color: 'bg-sticky-coral',
  },
];

export function TitleBoardScreen() {
  const {
    exp,
    stageRecords,
    resetProgress,
  } = useProgressStore();
  const selectScenario = useGameStore((s) => s.selectScenario);

  const [showGuide, setShowGuide] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [caseFilter, setCaseFilter] = useState<'all' | 'uncleared' | 'cleared'>('all');
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);

  const levelInfo = useMemo(() => getLevelInfo(exp, LEVEL_RULES), [exp]);

  const expProgressPct = useMemo(() => {
    if (!levelInfo.nextRule || levelInfo.expForNextLevel <= 0) return 100;
    return Math.min(
      100,
      Math.max(0, Math.round((levelInfo.expInLevel / levelInfo.expForNextLevel) * 100))
    );
  }, [levelInfo]);

  // 成長記録（ADR-0016: レベルは称号・成長記録のみ。カード解放・手札枠は廃止）
  const growth = useMemo(() => {
    const records = Object.values(stageRecords);
    return {
      attempts: records.reduce((sum, r) => sum + r.attempts, 0),
      cleared: records.filter((r) => r.cleared).length,
    };
  }, [stageRecords]);

  const filteredScenarios = useMemo(() => {
    if (caseFilter === 'all') return SCENARIOS;
    return SCENARIOS.filter((s) => {
      const cleared = Boolean(stageRecords[s.id]?.cleared);
      return caseFilter === 'cleared' ? cleared : !cleared;
    });
  }, [caseFilter, stageRecords]);

  // ポートフォリオ・デモ: 全案件を最初から解放（前案件クリア・レベルによるロックなし）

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
    <div className="max-w-[1680px] w-full mx-auto px-3 sm:px-6 py-3 sm:py-8 space-y-3.5 sm:space-y-6">
      {/* モバイル専用：ファーストビューからすぐ案件を選べる圧縮ヘッダー */}
      <section className="md:hidden space-y-2">
        <div className="card-pop-sm bg-board-surface p-3 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xl font-black tracking-tight text-ink leading-tight">
                {APP_META.title}
              </h1>
              <p className="text-xs font-extrabold text-accent-primary">
                {APP_META.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setShowGuide((prev) => !prev);
              }}
              className="btn-pop min-h-[36px] px-2.5 py-1 rounded-lg bg-board-subtle text-[11px] font-extrabold text-ink inline-flex items-center gap-1 shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>遊び方</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div
              aria-current="page"
              className="rounded-xl border-2 border-ink bg-sticky-yellow px-2.5 py-2 text-center text-xs font-black text-ink"
            >
              🃏 カード（{SCENARIOS.length}案件）
            </div>
            <a
              href="#/ai"
              onClick={() => sfx.playClick()}
              className="btn-pop rounded-xl bg-board-surface px-2.5 py-2 text-center text-xs font-black text-ink inline-flex items-center justify-center gap-1"
            >
              🎙️ AI実戦・3ステージ →
            </a>
          </div>

          {/* 1行折りたたみプロフィール */}
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setMobileProfileOpen((v) => !v);
            }}
            aria-expanded={mobileProfileOpen}
            className="w-full rounded-lg border border-ink/25 bg-board-manila px-2.5 py-1.5 flex items-center justify-between gap-2 text-left"
          >
            <span className="text-xs font-black text-ink truncate">
              Lv.{levelInfo.level} {levelInfo.currentRule.title} ・ クリア {growth.cleared}/{SCENARIOS.length}
            </span>
            <span className="text-[11px] font-black text-accent-primary shrink-0">
              {mobileProfileOpen ? '▲' : 'EXP ▼'}
            </span>
          </button>

          {mobileProfileOpen && (
            <div className="rounded-lg border border-ink/25 bg-board-manila/60 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-ink">
                <span>経験値 (EXP)</span>
                <span className="font-mono">
                  {levelInfo.nextRule
                    ? `${levelInfo.expInLevel} / ${levelInfo.expForNextLevel}（次 Lv.${levelInfo.nextRule.level}）`
                    : `MAX (${exp} EXP)`}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                <div className="h-full bg-sticky-mint" style={{ width: `${expProgressPct}%` }} />
              </div>
            </div>
          )}

          {showGuide && (
            <div className="pt-2 border-t-2 border-dashed border-ink/20 space-y-2">
              <div className="grid grid-cols-1 gap-2">
                {GUIDE_STEPS.map((g) => (
                  <div key={g.step} className={`sticky-note ${g.color} p-2.5 space-y-1`}>
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-ink text-white font-mono text-[10px] font-extrabold">
                        STEP {g.step}
                      </span>
                      <h3 className="text-xs font-black text-ink">{g.title}</h3>
                    </div>
                    <p className="text-[11px] leading-relaxed text-ink/90 font-medium">
                      <GlossaryText text={g.body} />
                    </p>
                  </div>
                ))}
              </div>
              <TutorialReplayButton />
            </div>
          )}
        </div>
      </section>

      {/* PC・タブレット：モード切替ヘッダー（従来維持） */}
      <section className="hidden md:grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* 現在のモードの見出し（押せる見た目にしない。案件一覧はこの下に続く） */}
        <div
          className="text-left rounded-2xl border-l-[6px] border-ink bg-sticky-yellow/40 text-ink px-3.5 py-2.5 sm:px-5 sm:py-4 space-y-0.5 sm:space-y-1"
          aria-current="page"
        >
          <h2 className="text-sm sm:text-lg font-black">🃏 カードモード（全{SCENARIOS.length}案件・基礎＆戦略）</h2>
          <p className="text-[11px] sm:text-sm font-bold text-ink/80 leading-snug">
            いま選んでいる基本の遊び方。下の案件ボードから選んで挑戦します。
          </p>
        </div>
        {/* AI実戦モード: ステージ（案件の段階）を選ぶ（ADR-0020） */}
        <LiveMeetingStagePicker />
      </section>

      {/* PC・タブレット：ヒーロー＆FDEステータスボード（従来維持） */}
      <section className="hidden md:block card-pop bg-board-surface p-3.5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden
          className="hidden sm:block absolute -right-8 -top-8 w-44 h-44 rounded-full bg-sticky-yellow/35 pointer-events-none"
        />
        <div
          aria-hidden
          className="hidden sm:block absolute right-24 -bottom-12 w-36 h-36 rounded-full bg-sticky-sky/25 pointer-events-none"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 items-center">
          {/* ロゴ＆キャッチ */}
          <div className="lg:col-span-7 space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-sticky-yellow border-2 border-ink shadow-pop-sm text-[11px] sm:text-xs font-extrabold tracking-wide">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>FIELD DEPLOYMENT ENGINEER SIM</span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-5xl font-black tracking-tight text-ink leading-tight">
                {APP_META.title}
              </h1>
              <p className="text-sm sm:text-2xl font-extrabold text-accent-primary mt-0.5 sm:mt-1">
                {APP_META.subtitle}
              </p>
            </div>

            <p className="hidden sm:block text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl font-medium">
              <GlossaryText text={APP_META.tagline} />
            </p>

            <div className="flex flex-wrap gap-2 sm:gap-3 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setShowGuide((prev) => !prev);
                }}
                className="btn-pop inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-xl bg-board-subtle font-extrabold text-xs sm:text-sm text-ink"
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
            <div className="sticky-note bg-board-manila p-3 sm:p-5 space-y-2 sm:space-y-3.5">
              <div className="flex items-center sm:items-start justify-between gap-2 sm:gap-3">
                <div>
                  <div className="hidden sm:block text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                    FDE PROFILE
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-xl sm:text-4xl font-black text-ink">
                      Lv.{levelInfo.level}
                    </span>
                    <span className="text-sm sm:text-lg font-extrabold text-accent-primary">
                      {levelInfo.currentRule.title}
                    </span>
                  </div>
                </div>
                <div className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-board-surface border-2 border-ink text-[11px] sm:text-sm font-extrabold flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent-primary" />
                  <span>
                    クリア {growth.cleared}/{SCENARIOS.length}
                  </span>
                </div>
              </div>

              {/* EXP バー */}
              <div className="space-y-1 sm:space-y-1.5">
                <div className="flex items-center justify-between text-[11px] sm:text-sm font-bold text-ink">
                  <span>経験値 (EXP)</span>
                  <span className="font-mono">
                    {levelInfo.nextRule
                      ? `${levelInfo.expInLevel} / ${levelInfo.expForNextLevel}（次 Lv.${levelInfo.nextRule.level}）`
                      : `MAX (${exp} EXP)`}
                  </span>
                </div>
                <div className="h-3 sm:h-4 w-full rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                  <motion.div
                    className="h-full bg-sticky-mint"
                    initial={{ width: 0 }}
                    animate={{ width: `${expProgressPct}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>

              {/* 次レベル報酬プレビュー（PC・タブレット表示） */}
              <div className="hidden sm:flex text-xs sm:text-sm text-ink-muted bg-board-surface/85 rounded-lg border border-ink/20 px-3 py-2 items-center justify-between gap-2">
                {levelInfo.nextRule ? (
                  <>
                    <span className="font-bold text-ink">
                      次の称号：Lv.{levelInfo.nextRule.level}「{levelInfo.nextRule.title}」
                    </span>
                    <span className="font-mono font-extrabold text-accent-primary shrink-0">
                      あと {Math.max(0, levelInfo.expForNextLevel - levelInfo.expInLevel)} EXP
                    </span>
                  </>
                ) : (
                  <span className="font-bold text-accent-success">
                    最高位の称号に到達！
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
              {/* 初回だけ自動で出る操作説明（チュートリアル）の再生 */}
              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <TutorialReplayButton />
                <span className="text-xs sm:text-sm font-bold text-ink-muted">
                  各画面の操作の案内（CASE-01 で初回だけ表示）を、最初からもう一度見られます。
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 案件選択ボード */}
      <section id="case-board" className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-sticky-yellow border-2 border-ink shadow-pop-sm flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-ink" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-black text-ink">
                案件ファイルボード
              </h2>
              <p className="hidden sm:block text-xs sm:text-sm text-ink-muted font-bold">
                担当するクライアント案件を選んで商談ブリーフィングへ進もう（点線付きの専門用語はホバーで解説が見られます）
              </p>
            </div>
          </div>

          <span className="text-[11px] sm:text-sm font-extrabold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-board-surface border-2 border-ink shrink-0">
            全 {SCENARIOS.length} 案件
          </span>
        </div>

        {/* 単一フィルタ（すべて / 未クリア / クリア済み） */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `すべて (${SCENARIOS.length})` },
              { id: 'uncleared', label: `未クリア (${SCENARIOS.length - growth.cleared})` },
              { id: 'cleared', label: `クリア済み (${growth.cleared})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={caseFilter === f.id}
              onClick={() => {
                sfx.playClick();
                setCaseFilter(f.id);
              }}
              className={`btn-pop px-3 py-1 rounded-full text-xs font-black ${
                caseFilter === f.id
                  ? 'bg-ink text-sticky-yellow'
                  : 'bg-board-surface text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 md:gap-5">
          {filteredScenarios.length === 0 ? (
            <div className="col-span-full card-pop-sm bg-board-surface p-6 text-center text-sm font-bold text-ink-muted">
              該当する案件はまだありません。
            </div>
          ) : filteredScenarios.map((scenario) => {
            const record = stageRecords[scenario.id];
            const isTutorial = scenario.stageNumber === 1;
            const totalPanels = scenario.totalPanels;
            const discoveredCount = record?.discoveredPanelIds.length ?? 0;
            const discoveryPct =
              totalPanels > 0 ? Math.round((discoveredCount / totalPanels) * 100) : 0;
            const landmineCount = scenario.landmineCount;

            return (
              <motion.div
                key={scenario.id}
                data-tutorial={isTutorial ? 'case-card-tutorial' : undefined}
                whileHover={{ y: -3 }}
                className="relative md:pt-5 flex flex-col"
              >
                {/* マニラフォルダ風タブ（PC・タブレット表示。スマホはカード内1行目にインライン統合） */}
                <div
                  className={`hidden md:flex absolute top-0 left-4 px-3.5 py-1 rounded-t-xl border-2 border-b-0 border-ink text-sm font-black tracking-wide text-ink items-center gap-1.5 ${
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
                  className={`card-pop p-2.5 md:p-5 space-y-1.5 md:space-y-4 flex-1 flex flex-col justify-between ${
                    isTutorial
                      ? 'bg-board-surface ring-2 ring-accent-success/40'
                      : 'bg-board-surface'
                  }`}
                >
                  <div className="space-y-1 md:space-y-3.5">
                    {isTutorial && (
                      <div className="hidden md:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sticky-mint border-2 border-ink shadow-pop-sm text-xs font-black text-ink">
                        <GraduationCap className="w-4 h-4 text-accent-success" />
                        <span>初心者おすすめ・チュートリアル</span>
                      </div>
                    )}

                    {/* ヘッダー行 */}
                    <div className="flex items-start justify-between gap-2 md:gap-3">
                      <div className="space-y-0.5 md:space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1 md:gap-1.5 text-[10px] md:text-xs font-extrabold">
                          <span
                            className={`md:hidden px-1.5 py-0.5 rounded border border-ink font-black ${
                              isTutorial ? 'bg-sticky-mint' : 'bg-board-manila'
                            }`}
                          >
                            {scenario.brief.caseCode}
                          </span>
                          <span className="inline-flex items-center gap-0.5 px-1 md:px-2 py-0.5 rounded-md bg-sticky-yellow border border-ink">
                            {Array.from({ length: 3 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-2.5 h-2.5 md:w-3.5 md:h-3.5 ${
                                  idx < scenario.difficulty
                                    ? 'fill-ink text-ink'
                                    : 'text-ink/25'
                                }`}
                              />
                            ))}
                          </span>
                          <span className="px-1.5 md:px-2 py-0.5 rounded-md bg-sticky-rose/50 border border-ink/30 text-ink">
                            地雷{landmineCount}
                          </span>
                          {isTutorial && (
                            <span className="md:hidden px-1.5 py-0.5 rounded-full bg-sticky-mint border border-ink text-ink font-black">
                              🔰入門
                            </span>
                          )}
                          <span className="md:hidden text-ink-muted font-bold">
                            AP{scenario.maxAp}
                          </span>
                        </div>
                        <h3 className="text-sm md:text-xl font-black text-ink leading-snug">
                          <GlossaryText text={scenario.title} caseId={scenario.id} />
                        </h3>
                        <p className="text-[11px] md:text-sm font-bold text-ink-muted line-clamp-1 md:line-clamp-none">
                          <GlossaryText
                            text={`${scenario.subtitle} — ${scenario.brief.clientName}`}
                            caseId={scenario.id}
                          />
                        </p>
                      </div>

                      {/* ベストランクハンコ（S / A は斜め光沢シマー付き） */}
                      {record ? (
                        <div
                          className={`w-11 h-11 md:w-14 md:h-14 rounded-xl border-2 shadow-pop-sm flex flex-col items-center justify-center shrink-0 rotate-3 ${
                            RANK_STYLE[record.bestRank]
                          } ${record.bestRank === 'S' || record.bestRank === 'A' ? 'badge-shimmer' : ''}`}
                        >
                          <span className="text-[10px] md:text-xs font-black leading-none">
                            BEST
                          </span>
                          <span className="text-lg md:text-2xl font-black leading-none mt-0.5">
                            {record.bestRank}
                          </span>
                        </div>
                      ) : (
                        <div className="px-2 py-0.5 md:px-2.5 md:py-1 rounded-lg md:rounded-xl border-2 border-dashed border-ink/40 text-[11px] md:text-xs font-extrabold text-ink-muted shrink-0">
                          未着手
                        </div>
                      )}
                    </div>

                    {/* 案件メモ抜粋（PC・タブレットは全表示、スマホは1行要約のみ） */}
                    <div className="hidden md:block bg-board-bg rounded-xl border-2 border-ink/15 p-3 space-y-1.5 text-xs sm:text-sm">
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

                  <div className="space-y-2 md:space-y-3 pt-0.5 md:pt-1">
                    {/* 進捗バー＆実績（PCはバー上段、スマホはボタンと横並びコンパクト） */}
                    <div className="hidden md:block space-y-1.5">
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
                    <div className="flex items-center justify-between gap-2">
                      <div className="hidden md:block text-xs text-ink-muted font-bold">
                        AP <span className="font-mono text-ink">{scenario.maxAp}</span> / 信頼{' '}
                        <span className="font-mono text-ink">{scenario.initialTrust}</span>
                      </div>
                      <div className="md:hidden flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-muted">
                          <span>発見 {discoveredCount}/{totalPanels}</span>
                          {record?.cleared && (
                            <span className="text-accent-success font-black">✓ CLEAR</span>
                          )}
                        </div>
                        <div className="h-2 w-full rounded-full bg-board-subtle border border-ink/40 overflow-hidden">
                          <div
                            className="h-full bg-sticky-sky transition-all duration-300"
                            style={{ width: `${discoveryPct}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectScenario(scenario.id)}
                        className={`btn-pop px-3.5 py-1.5 md:px-5 md:py-2 rounded-xl font-black text-xs md:text-sm text-ink inline-flex items-center gap-1.5 shrink-0 ${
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
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* フッター：製作者・GitHubリンク・セーブ初期化 */}
      <footer className="pt-4 border-t-2 border-dashed border-ink/15 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-ink-muted">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            <span className="font-extrabold text-ink">{APP_META.title}</span>{' '}
            <span className="font-mono">{APP_META.version}</span> — セーブデータはブラウザに自動保存されます
          </span>
          <a
            href="https://github.com/eretica/fde-quest"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-extrabold text-accent-primary hover:underline"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18.92-.26 1.9-.38 2.88-.39.98.01 1.96.13 2.88.39 2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            <span>Created by @eretica（GitHub / 設計を見る）</span>
          </a>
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
    </div>
  );
}
