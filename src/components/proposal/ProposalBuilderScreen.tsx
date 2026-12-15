import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  FileText,
  Hand,
  Layers,
  Scale,
} from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import { isProposalOptionUnlocked, shuffleOptionsDeterministic } from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  GlossaryText,
  PreSharedMaterialsDrawer,
} from '@/components/common';
import type { CharacterProfile, Expression, ProposalOptionCard } from '@/types';

const CIRCLED_NUMBERS = ['①', '②', '③', '④', '⑤', '⑥'];

function getCircledNumber(n: number): string {
  return CIRCLED_NUMBERS[n - 1] ?? `${n}.`;
}

function stripChapterPrefix(label: string): string {
  return label.replace(/^第\d+章[：:]\s*/, '');
}

type SideTab = 'preview' | 'memo';

const TRADEOFF_AXES = [
  { key: 'speed', label: 'スピード', bar: 'bg-sticky-sky' },
  { key: 'impact', label: 'インパクト', bar: 'bg-sticky-yellow' },
  { key: 'safety', label: '安全性', bar: 'bg-sticky-mint' },
] as const;

interface LiveReaction {
  character: CharacterProfile;
  expression: Expression;
  comment: string;
}

/** 答えバレゼロ（grade非参照・tradeoff軸のみ）で同席者の自然な心の声を生成 */
function buildNeutralLiveReaction(
  option: ProposalOptionCard,
  characters: CharacterProfile[]
): LiveReaction | null {
  const first = characters[0];
  if (!first) return null;
  const field = characters.find((c) => c.role === 'field') ?? first;
  const it = characters.find((c) => c.role === 'it') ?? first;
  const sponsor = characters.find((c) => c.role === 'sponsor') ?? first;
  const t = option.tradeoff ?? { speed: 2, impact: 2, safety: 2 };

  if (t.impact >= 3 && t.safety <= 1) {
    return {
      character: it,
      expression: 'sweating',
      comment: '（攻めた構想だな…ただ、運用や安全面の前提が崩れないか確認しておきたい）',
    };
  }
  if (t.safety >= 3 && t.speed >= 2) {
    return {
      character: field,
      expression: 'impressed',
      comment: '（現実的な落としどころだな。現場の前提と噛み合っているか見比べよう）',
    };
  }
  if (t.speed >= 3 && t.impact <= 1) {
    return {
      character: sponsor,
      expression: 'guarded',
      comment: '（立ち上がりは早そうだが、決裁者に成果インパクトをどう説明するかが鍵だな）',
    };
  }
  if (t.safety >= 3 && t.speed <= 1) {
    return {
      character: sponsor,
      expression: 'neutral',
      comment: '（手堅い守りだ。スケジュールや期限の制約と矛盾しないか照合しておこう）',
    };
  }
  return {
    character: field,
    expression: 'neutral',
    comment: '（バランスの取れた方針だ。発掘メモの事実と前提が合っているかチェックしよう）',
  };
}

/** 1〜3 の中立な3軸バー（スピード／インパクト／現場・技術の安全性） */
function TradeoffBars({
  tradeoff,
}: {
  tradeoff: NonNullable<ProposalOptionCard['tradeoff']>;
}) {
  return (
    <div className="space-y-1">
      {TRADEOFF_AXES.map((axis) => {
        const value = tradeoff[axis.key];
        return (
          <div key={axis.key} className="flex items-center gap-2 text-xs font-extrabold text-ink">
            <span className="w-16 shrink-0">{axis.label}</span>
            <span className="flex flex-1 gap-1" aria-label={`${axis.label} ${value} / 3`}>
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-2.5 flex-1 rounded-full border border-ink ${
                    n <= value ? axis.bar : 'bg-board-surface'
                  }`}
                />
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function ProposalBuilderScreen() {
  const hearing = useGameStore((s) => s.hearing);
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const proposalPlacement = useGameStore((s) => s.proposalPlacement);
  const setProposalSlot = useGameStore((s) => s.setProposalSlot);
  const submitProposal = useGameStore((s) => s.submitProposal);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const scenario = useMemo(() => {
    const id = hearing?.scenarioId ?? selectedScenarioId;
    return id ? SCENARIOS_BY_ID[id] : undefined;
  }, [hearing?.scenarioId, selectedScenarioId]);

  const chapters = scenario?.proposalChapters ?? [];
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [justUpdatedSlotId, setJustUpdatedSlotId] = useState<string | null>(null);
  const [liveReaction, setLiveReaction] = useState<LiveReaction | null>(null);
  const [allCompleteFlash, setAllCompleteFlash] = useState(false);
  const [sideTab, setSideTab] = useState<SideTab>('preview');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const slideSlotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const current = chapters[activeChapterIdx];
    if (!current) return;
    slideSlotRefs.current[current.slotId]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [activeChapterIdx, chapters]);

  const optionsById = useMemo(() => {
    const map: Record<string, ProposalOptionCard> = {};
    for (const ch of chapters) {
      for (const opt of ch.options) {
        map[opt.id] = opt;
      }
    }
    return map;
  }, [chapters]);

  if (!scenario || !hearing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">提案書データが見つかりません。</p>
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

  const currentChapter = chapters[activeChapterIdx] ?? chapters[0];
  const nextChapter = chapters[activeChapterIdx + 1];
  const isFirstChapter = activeChapterIdx <= 0;
  const isLastChapter = activeChapterIdx >= chapters.length - 1;

  const selectedChapterCount = chapters.filter((ch) =>
    Boolean(proposalPlacement[ch.slotId])
  ).length;
  const totalChapters = chapters.length;
  const isAllSelected = selectedChapterCount >= totalChapters;
  const isCurrentChapterSelected = currentChapter
    ? Boolean(proposalPlacement[currentChapter.slotId])
    : false;

  const selectedOptions = chapters
    .map((ch) => {
      const optId = proposalPlacement[ch.slotId];
      return optId ? optionsById[optId] : undefined;
    })
    .filter((o): o is ProposalOptionCard => Boolean(o));

  // 提案書の性格バランス（選択済み方針の3軸を合算し、満点比で中立表示）
  const balance = TRADEOFF_AXES.map((axis) => {
    const total = selectedOptions.reduce(
      (acc, opt) => acc + (opt.tradeoff?.[axis.key] ?? 0),
      0
    );
    const max = Math.max(1, totalChapters * 3);
    return { ...axis, total, max, pct: Math.round((total / max) * 100) };
  });

  // 選択済み方針のうち、前提となる現場の事実をヒアリングで確認できていた数
  const checkedPremiseCount = selectedOptions.filter((opt) =>
    isProposalOptionUnlocked(opt, hearing.panelStates)
  ).length;

  const unlockedPanelCount = scenario.panels.filter(
    (p) => hearing.panelStates[p.id] === 'unlocked'
  ).length;
  const panelsById = useMemo(
    () => Object.fromEntries(scenario.panels.map((p) => [p.id, p])),
    [scenario.panels]
  );

  // カードを選んでも勝手に別章へ飛ばず、その場で「✓ 採用中！」に切替＆右スライドが光る
  const handleSelectOption = (option: ProposalOptionCard) => {
    if (!currentChapter) return;
    const wasSelected = Boolean(proposalPlacement[currentChapter.slotId]);
    const nextSelectedCount = wasSelected
      ? selectedChapterCount
      : selectedChapterCount + 1;

    setProposalSlot(currentChapter.slotId, option.id);
    setLiveReaction(buildNeutralLiveReaction(option, scenario.characters));

    if (!wasSelected && nextSelectedCount >= totalChapters) {
      sfx.playInspire();
      setAllCompleteFlash(true);
      window.setTimeout(() => setAllCompleteFlash(false), 1800);
    } else {
      sfx.playPanelUnlock();
    }

    setJustUpdatedSlotId(currentChapter.slotId);
    window.setTimeout(() => {
      setJustUpdatedSlotId((prev) => (prev === currentChapter.slotId ? null : prev));
    }, 650);
  };

  const handlePrevChapter = () => {
    if (isFirstChapter) return;
    sfx.playClick();
    setActiveChapterIdx((prev) => Math.max(0, prev - 1));
  };

  const handleNextChapter = () => {
    if (isLastChapter) return;
    sfx.playClick();
    setActiveChapterIdx((prev) => Math.min(chapters.length - 1, prev + 1));
  };

  const unselectedChapters = chapters.filter((ch) => !proposalPlacement[ch.slotId]);

  const proceedToPresentation = () => {
    sfx.playStamp();
    setConfirmOpen(false);
    submitProposal();
  };

  // 未選択の章が残っていれば即遷移せず確認ダイアログを出す
  const handleSubmit = () => {
    if (unselectedChapters.length > 0) {
      sfx.playClick();
      setConfirmOpen(true);
      return;
    }
    proceedToPresentation();
  };

  const handleBackToFirstUnselected = () => {
    sfx.playClick();
    setConfirmOpen(false);
    const first = unselectedChapters[0];
    if (!first) return;
    const idx = chapters.findIndex((ch) => ch.slotId === first.slotId);
    if (idx >= 0) setActiveChapterIdx(idx);
  };

  return (
    <div className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-2.5 lg:h-[calc(100dvh-48px)] lg:overflow-hidden flex flex-col gap-3">
      <PreSharedMaterialsDrawer brief={scenario.brief} />
      {/* 上段ヘッダー：タイトル＆進捗＋ヒアリング証拠との繋がりガイド */}
      <header className="shrink-0 card-pop-sm bg-board-surface px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sticky-yellow border-2 border-ink shadow-pop-sm flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-ink" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black uppercase tracking-wider text-accent-primary">
              PHASE 2: PROPOSAL BUILDER — {scenario.brief.caseCode}
            </div>
            <h1 className="text-base sm:text-lg font-black text-ink leading-tight truncate">
              提案書を推理して組もう：集めた証拠（{unlockedPanelCount}/{scenario.panels.length}枚）が次の決裁者戦の武器になる！
            </h1>
          </div>
        </div>

        {unlockedPanelCount < Math.ceil(scenario.panels.length / 2) && (
          <div className="px-3 py-1 rounded-xl border-2 border-ink bg-sticky-rose/70 text-xs font-black text-ink">
            ⚠ 発掘証拠が少なめ（{unlockedPanelCount}/{scenario.panels.length}枚）— 決裁者戦で反撃できる武器が限られます
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-black">
          <span className="px-3 py-1 rounded-xl bg-sticky-sky/40 border-2 border-ink">
            発掘カギ：{unlockedPanelCount}/{scenario.panels.length} 枚
          </span>
          <span
            className={`px-3 py-1 rounded-xl border-2 border-ink font-mono ${
              isAllSelected ? 'bg-sticky-mint' : 'bg-sticky-yellow'
            }`}
          >
            決定済み {selectedChapterCount} / {totalChapters} 項目
          </span>
        </div>
      </header>

      {/* メイン2カラム（左7：いま決める項目＋3択カード＋前後ナビ / 右5：完成していく1枚の提案書スライド） */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 左エリア（7列）：選択ステージ＋明示的な前後ナビ */}
        <section className="lg:col-span-7 flex flex-col lg:min-h-0 gap-2.5">
          {currentChapter && (
            <>
              {/* いま決める項目ヘッダー */}
              <div className="shrink-0 card-pop-sm bg-board-manila px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-accent-primary text-white border-2 border-ink font-mono text-xs font-black">
                      STEP {activeChapterIdx + 1} / {totalChapters}
                    </span>
                    <span className="text-sm sm:text-base font-black text-ink">
                      {getCircledNumber(currentChapter.chapterNumber)}{' '}
                      {stripChapterPrefix(currentChapter.label)}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-ink leading-snug">
                    <GlossaryText text={currentChapter.promptQuestion} />
                  </h2>
                </div>

                <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-board-surface border-2 border-ink shrink-0">
                  {isCurrentChapterSelected
                    ? '✓ 採用済み（クリックで変更可）'
                    : '下の3枚を発掘した事実と照らして1つ選ぼう'}
                </span>
              </div>

              {/* 3択戦略カード一覧 */}
              <div className="flex-1 lg:min-h-0 lg:overflow-y-auto pr-1">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pb-1">
                  {shuffleOptionsDeterministic(
                    currentChapter.options,
                    scenario.id,
                    currentChapter.slotId
                  ).map((option) => {
                    const isPicked =
                      proposalPlacement[currentChapter.slotId] === option.id;

                    return (
                      <motion.div
                        key={option.id}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleSelectOption(option)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectOption(option);
                          }
                        }}
                        className={`rounded-2xl border-2 flex flex-col justify-between overflow-hidden cursor-pointer transition-all ${
                          isPicked
                            ? 'bg-sticky-mint/20 border-accent-success ring-4 ring-accent-success/30 shadow-pop-lg'
                            : 'bg-board-surface border-ink shadow-pop hover:shadow-pop-lg'
                        }`}
                      >
                        {/* 最上段：採用ステータス帯＋中立アプローチ種別 */}
                        <div
                          className={`px-3.5 py-2 border-b-2 border-ink flex items-center justify-between gap-2 ${
                            isPicked
                              ? 'bg-accent-success text-white'
                              : 'bg-board-subtle text-ink'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black">
                            {isPicked ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>✓ 採用中！</span>
                              </>
                            ) : (
                              <>
                                <Circle className="w-4 h-4 text-ink-muted" />
                                <span>クリックで採用</span>
                              </>
                            )}
                          </span>
                          {option.tagline && (
                            <span className="px-2 py-0.5 rounded border border-ink text-xs font-black text-ink bg-sticky-sky">
                              {option.tagline}
                            </span>
                          )}
                        </div>

                        {/* カード本体 */}
                        <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                          <div className="space-y-2.5">
                            <h3 className="text-base font-black text-ink leading-snug">
                              <GlossaryText text={option.title} />
                            </h3>

                            <p className="text-xs sm:text-sm leading-relaxed text-ink/90 font-medium">
                              <GlossaryText text={option.summary} />
                            </p>

                            {option.merit && (
                              <div className="rounded-xl bg-sticky-yellow/40 border-2 border-ink/70 p-2 text-xs font-bold text-ink leading-relaxed">
                                <div className="font-black mb-0.5">✨ 魅力</div>
                                <GlossaryText text={option.merit} />
                              </div>
                            )}

                            {option.assumption && (
                              <div className="rounded-xl bg-sticky-sky/30 border-2 border-ink/70 p-2 text-xs font-bold text-ink leading-relaxed">
                                <div className="font-black mb-0.5">⚖️ 成立の前提</div>
                                <GlossaryText text={option.assumption} />
                              </div>
                            )}

                            {option.tradeoff && <TradeoffBars tradeoff={option.tradeoff} />}

                            {/* 📎 現場の裏付け状況（答えバレゼロでヒアリングとの因果を可視化） */}
                            {(() => {
                              const reqIds = option.requiredPanelIds ?? [];
                              if (reqIds.length === 0) {
                                return (
                                  <div className="rounded-lg border border-dashed border-ink/40 bg-board-subtle/70 px-2.5 py-1.5 text-[11px] font-bold text-ink-muted">
                                    📎 前提条件なし（現場確認なしでも選べるが、決裁者のツッコミに注意）
                                  </div>
                                );
                              }
                              const unlockedReq = reqIds.filter(
                                (pid) => hearing.panelStates[pid] === 'unlocked'
                              );
                              const missingCount = reqIds.length - unlockedReq.length;
                              if (missingCount === 0) {
                                const codes = unlockedReq
                                  .map((pid) => panelsById[pid]?.code)
                                  .filter(Boolean)
                                  .join('・');
                                return (
                                  <div className="rounded-lg border-2 border-accent-success bg-sticky-mint/50 px-2.5 py-1.5 text-[11px] font-black text-ink">
                                    🟢 現場の証拠で裏付け済み（{codes}）
                                  </div>
                                );
                              }
                              return (
                                <div className="rounded-lg border-2 border-amber-500/80 bg-sticky-yellow/45 px-2.5 py-1.5 text-[11px] font-extrabold text-ink">
                                  ⚠ 裏付け未確認（必要事実あと {missingCount} 件が未発掘 — 決裁者戦で説得力ダウン）
                                </div>
                              );
                            })()}
                          </div>

                          <div
                            className={`mt-1 w-full py-2 px-3 rounded-xl border-2 border-ink text-xs sm:text-sm font-black text-center flex items-center justify-center gap-1.5 ${
                              isPicked
                                ? 'bg-sticky-mint text-ink'
                                : 'bg-sticky-yellow text-ink'
                            }`}
                          >
                            {isPicked ? (
                              <>
                                <Check className="w-4 h-4 text-accent-success" />
                                <span>
                                  {getCircledNumber(currentChapter.chapterNumber)} にセット済み！
                                </span>
                              </>
                            ) : (
                              <span>
                                {getCircledNumber(currentChapter.chapterNumber)} にこの方針を採用
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* 下部固定：明示的な前後ナビゲーションバー */}
              <div className="shrink-0 card-pop-sm bg-board-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isFirstChapter}
                  onClick={handlePrevChapter}
                  className="btn-pop px-4 py-2 rounded-xl bg-board-subtle disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-black text-ink inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>前の項目へ</span>
                </button>

                {!isLastChapter && nextChapter ? (
                  <button
                    type="button"
                    onClick={handleNextChapter}
                    className={`btn-pop px-5 py-2.5 rounded-xl font-black text-sm sm:text-base text-ink inline-flex items-center gap-2 ${
                      isCurrentChapterSelected
                        ? 'bg-sticky-yellow ring-4 ring-accent-secondary/35'
                        : 'bg-board-subtle'
                    }`}
                  >
                    <span>
                      次の項目へ進む（{getCircledNumber(nextChapter.chapterNumber)}{' '}
                      {stripChapterPrefix(nextChapter.label)}）
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className={`btn-pop px-5 py-2.5 rounded-xl font-black text-sm sm:text-base text-ink inline-flex items-center gap-2 ${
                      isAllSelected
                        ? 'bg-sticky-mint ring-4 ring-accent-success/35'
                        : 'bg-sticky-yellow'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    <span>提案書を提出して決裁者プレゼンへ！</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        {/* 右エリア（5列）：完成していく1枚の提案書スライド */}
        <aside className="lg:col-span-5 flex flex-col lg:min-h-0">
          <div className="flex-1 lg:min-h-0 card-pop bg-board-surface flex flex-col overflow-hidden">
            {/* スライドドキュメントヘッダー */}
            <div className="shrink-0 p-4 border-b-2 border-ink bg-board-bg space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-black text-ink flex items-center gap-2">
                  <FileText className="w-5 h-5 text-accent-primary" />
                  <span>提案書プレビュー — {scenario.brief.clientName}様向け</span>
                </h2>
              </div>

              {/* 中立：提案書の性格バランス＆前提チェック数 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold">
                  <span className="text-ink inline-flex items-center gap-1">
                    <Scale className="w-4 h-4 text-accent-primary" />
                    提案書の性格バランス
                  </span>
                  <span className="font-mono font-black text-accent-primary">
                    前提チェック {checkedPremiseCount} / {selectedOptions.length} 方針
                  </span>
                </div>
                {balance.map((axis) => (
                  <div key={axis.key} className="flex items-center gap-2 text-xs font-extrabold text-ink">
                    <span className="w-20 shrink-0">{axis.label}</span>
                    <span className="flex-1 h-3 rounded-full bg-board-surface border-2 border-ink overflow-hidden">
                      <motion.span
                        className={`block h-full ${axis.bar}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${axis.pct}%` }}
                        transition={{ duration: 0.35 }}
                      />
                    </span>
                    <span className="w-12 text-right font-mono">
                      {axis.total}/{axis.max}
                    </span>
                  </div>
                ))}
              </div>

                {/* 全章コンプリート達成チップ／同席者の心の声ライブリアクション */}
                <AnimatePresence mode="wait">
                  {allCompleteFlash ? (
                    <motion.div
                      key="all-complete"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-xl border-2 border-ink bg-sticky-yellow px-3 py-2 text-xs sm:text-sm font-black text-ink shadow-pop-sm text-center"
                    >
                      ✨ 全 {totalChapters} 章の方針が揃いました！決裁者プレゼンへ進めます
                    </motion.div>
                  ) : liveReaction ? (
                    <motion.div
                      key={`${liveReaction.character.id}-${liveReaction.comment}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="rounded-xl border-2 border-ink bg-board-surface px-2.5 py-2 flex items-center gap-2.5"
                    >
                      <CharacterAvatar
                        character={liveReaction.character}
                        expression={liveReaction.expression}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-black text-ink-muted">
                          {liveReaction.character.name}（{liveReaction.character.title}）の心の声
                        </div>
                        <p className="text-xs font-extrabold text-ink leading-snug">
                          <GlossaryText text={liveReaction.comment} />
                        </p>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

              {/* タブ：提案書プレビュー／ヒアリング発掘メモ */}
              <div className="grid grid-cols-2 gap-2" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={sideTab === 'preview'}
                  onClick={() => {
                    sfx.playClick();
                    setSideTab('preview');
                  }}
                  className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 ${
                    sideTab === 'preview' ? 'bg-sticky-yellow shadow-pop-sm' : 'bg-board-surface'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>① 提案書プレビュー</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sideTab === 'memo'}
                  onClick={() => {
                    sfx.playClick();
                    setSideTab('memo');
                  }}
                  className={`px-3 py-1.5 rounded-xl border-2 border-ink text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5 ${
                    sideTab === 'memo' ? 'bg-sticky-mint shadow-pop-sm' : 'bg-board-surface'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>② ヒアリング発掘メモ</span>
                </button>
              </div>
            </div>

            {/* 各章の枠①②③…（現在左で編集中の枠を太い青枠＋👈バッジで完全リンク） */}
            <div className="flex-1 lg:min-h-0 lg:overflow-y-auto p-3.5 space-y-2.5">
              {sideTab === 'memo' && (
                <div className="space-y-2.5">
                  <p className="text-xs font-extrabold text-ink-muted leading-relaxed">
                    ヒアリングで掴んだ事実の一覧です。左の各案の「成立の前提」と見比べて、前提が崩れていない案を推理しよう。
                  </p>
                  {scenario.panels.filter((p) => hearing.panelStates[p.id] === 'unlocked')
                    .length === 0 && (
                    <div className="rounded-xl border-2 border-dashed border-ink/50 p-3 text-xs font-extrabold text-ink-muted">
                      まだ発掘できた事実がありません。手がかりなしで方針を選ぶことになります。
                    </div>
                  )}
                  {scenario.panels
                    .filter((p) => hearing.panelStates[p.id] === 'unlocked')
                    .map((panel) => (
                      <div
                        key={panel.id}
                        className="rounded-xl bg-board-surface border-2 border-ink p-3 space-y-1"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono px-1.5 py-0.5 rounded bg-sticky-mint border border-ink text-xs font-black shrink-0">
                            {panel.code}
                          </span>
                          <span className="text-sm font-black text-ink leading-snug">
                            <GlossaryText text={panel.title} oncePerBlock />
                          </span>
                        </div>
                        <p className="text-xs font-medium text-ink/90 leading-relaxed">
                          <GlossaryText text={panel.summary} oncePerBlock />
                        </p>
                      </div>
                    ))}
                  {unlockedPanelCount < scenario.panels.length && (
                    <div className="rounded-xl border-2 border-dashed border-ink/50 p-3 text-xs font-extrabold text-ink-muted">
                      未発掘の事実：{scenario.panels.length - unlockedPanelCount} 枚
                    </div>
                  )}
                </div>
              )}

              {sideTab === 'preview' && chapters.map((ch, idx) => {
                const pickedId = proposalPlacement[ch.slotId];
                const pickedOpt = pickedId ? optionsById[pickedId] : undefined;
                const isEditing = idx === activeChapterIdx;
                const isJustUpdated = justUpdatedSlotId === ch.slotId;

                return (
                  <motion.button
                    key={ch.slotId}
                    ref={(el) => {
                      slideSlotRefs.current[ch.slotId] = el;
                    }}
                    type="button"
                    animate={isJustUpdated ? { scale: [1, 1.03, 1] } : undefined}
                    transition={{ duration: 0.3 }}
                    onClick={() => {
                      sfx.playClick();
                      setActiveChapterIdx(idx);
                    }}
                    className={`w-full text-left rounded-2xl border-2 p-3.5 transition-all space-y-1.5 ${
                      isEditing
                        ? 'border-accent-primary ring-4 ring-accent-primary/25 bg-sticky-sky/15 shadow-pop-sm'
                        : pickedOpt
                          ? 'border-ink bg-board-surface hover:bg-board-bg'
                          : 'border-dashed border-ink/50 bg-board-bg/60 hover:border-ink'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-7 h-7 rounded-lg border-2 border-ink font-black text-base flex items-center justify-center shrink-0 ${
                            isEditing
                              ? 'bg-accent-primary text-white'
                              : pickedOpt
                                ? 'bg-sticky-mint text-ink'
                                : 'bg-board-subtle text-ink-muted'
                          }`}
                        >
                          {getCircledNumber(ch.chapterNumber)}
                        </span>
                        <span className="text-sm font-black text-ink">
                          {stripChapterPrefix(ch.label)}
                        </span>
                      </div>

                      {isEditing ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-accent-primary text-white border border-ink text-xs font-black inline-flex items-center gap-1">
                          <Hand className="w-3.5 h-3.5" />
                          <span>いま左で選択中</span>
                        </span>
                      ) : pickedOpt ? (
                        <span className="px-2 py-0.5 rounded border border-ink text-xs font-black text-ink bg-sticky-mint">
                          ✓ 採用済み
                        </span>
                      ) : (
                        <span className="text-xs font-extrabold text-accent-warning">
                          未定
                        </span>
                      )}
                    </div>

                    {pickedOpt ? (
                      <div className="pl-9 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {pickedOpt.tagline && (
                            <span className="px-2 py-0.5 rounded border border-ink text-xs font-black text-ink bg-sticky-sky">
                              {pickedOpt.tagline}
                            </span>
                          )}
                          <span className="text-sm font-black text-ink">
                            <GlossaryText text={pickedOpt.title} oncePerBlock />
                          </span>
                        </div>
                        <p className="text-xs font-medium text-ink-muted leading-snug">
                          <GlossaryText text={pickedOpt.summary} oncePerBlock />
                        </p>
                      </div>
                    ) : (
                      <div className="pl-9 text-xs font-extrabold text-ink-muted">
                        未定 — 左の3枚から事実と照らして1つ選ぼう
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* 下部固定：決裁者プレゼン出撃CTA */}
            <div className="shrink-0 bg-board-manila border-t-2 border-ink p-3.5 space-y-2">
              <div className="text-xs sm:text-sm font-extrabold text-ink">
                {isAllSelected ? (
                  <span className="text-accent-success font-black">
                    全 {totalChapters} 項目が決定！いざ決裁者プレゼンへ！
                  </span>
                ) : (
                  <span className="text-accent-warning font-black">
                    残り {totalChapters - selectedChapterCount} 項目が未定です（このまま提出も可）
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                className={`btn-pop w-full py-3 rounded-xl font-black text-base text-ink inline-flex items-center justify-center gap-2 ${
                  isAllSelected
                    ? 'bg-sticky-mint ring-2 ring-accent-success/50'
                    : 'bg-sticky-yellow'
                }`}
              >
                <span>この提案書で決裁者プレゼンへ！</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {confirmOpen && (
          <motion.div
            key="unselected-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
            onClick={() => setConfirmOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="unselected-confirm-title"
              className="w-full max-w-md card-pop bg-board-surface p-5 space-y-4"
            >
              <h2
                id="unselected-confirm-title"
                className="text-base sm:text-lg font-black text-ink"
              >
                まだ未選択の項目があります
              </h2>
              <ul className="space-y-1.5">
                {unselectedChapters.map((ch) => (
                  <li
                    key={ch.slotId}
                    className="rounded-lg border-2 border-ink bg-board-subtle px-3 py-1.5 text-sm font-extrabold text-ink"
                  >
                    {getCircledNumber(ch.chapterNumber)} {stripChapterPrefix(ch.label)}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={handleBackToFirstUnselected}
                  className="btn-pop px-4 py-2.5 rounded-xl bg-accent-primary text-white text-sm font-black"
                >
                  戻って項目を選ぶ（最初の未選択章へジャンプ）
                </button>
                <button
                  type="button"
                  onClick={proceedToPresentation}
                  className="btn-pop px-4 py-2 rounded-xl bg-board-subtle text-ink text-xs sm:text-sm font-black"
                >
                  未選択のままプレゼンへ進む
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
