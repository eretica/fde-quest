import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Clock,
  Cpu,
  FileText,
  HeartHandshake,
  Layers,
  Mail,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
  Wallet,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  getScenarioCards,
  getScenarioCardsById,
  getScenarioDeckCapacity,
  getUnlockedScenarioCards,
  SCENARIOS_BY_ID,
} from '@/data';
import { checkAiServerHealth, type AiServerHealth } from '@/engine';
import { useGameStore, useProgressStore } from '@/store';
import type { DeckPreset } from '@/store/useProgressStore';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  GlossaryText,
  PreSharedMaterialsList,
  SkillCardView,
} from '@/components/common';
import type { CardCategory, CharacterRole, SkillCard } from '@/types';

const ROLE_BADGE: Record<CharacterRole, { label: string; color: string }> = {
  sponsor: { label: '起案者', color: 'bg-sticky-yellow' },
  field: { label: '現場担当', color: 'bg-sticky-mint' },
  it: { label: '情シス/IT', color: 'bg-sticky-sky' },
  executive: { label: '決裁者', color: 'bg-sticky-coral' },
  legal: { label: '法務/監査', color: 'bg-sticky-lavender' },
  pm: { label: 'PM/推進', color: 'bg-board-manila' },
};

const DECK_PRESETS: Array<{ id: DeckPreset; label: string; hint: string; color: string }> = [
  { id: 'balanced', label: '⚖️ バランス', hint: '4カテゴリを偏りなく編成', color: 'bg-sticky-lavender' },
  { id: 'tech_data', label: '🔧 データ・技術重視', hint: 'データ・システム系の論点を厚めに', color: 'bg-sticky-sky' },
  { id: 'org_field', label: '🤝 現場・組織重視', hint: '現場・信頼構築系の論点を厚めに', color: 'bg-sticky-mint' },
];

const CATEGORY_META: Record<CardCategory, { label: string; color: string }> = {
  probe: { label: '深掘り', color: 'bg-sticky-yellow' },
  tech_constraint: { label: '技術・データ', color: 'bg-sticky-sky' },
  rapport_struct: { label: '信頼・整理', color: 'bg-sticky-mint' },
  hypothesis: { label: '仮説・切り込み', color: 'bg-sticky-coral' },
};

/** 初期手札／💡ひらめき の区別バッジ（カード直下に1行） */
function InspireBadge({ card }: { card: SkillCard }) {
  if (!card.inspireWhen) {
    return (
      <div className="mt-1 px-1">
        <span className="inline-flex items-center rounded-full border border-ink/40 bg-sky-100 px-2 py-0.5 text-[11px] font-black text-ink">
          初期手札
        </span>
      </div>
    );
  }
  return (
    <div className="mt-1 flex min-w-0 items-center gap-1.5 px-1">
      <span className="inline-flex shrink-0 items-center rounded-full border border-ink bg-amber-200 px-2 py-0.5 text-[11px] font-black text-ink">
        💡 商談中にひらめき
      </span>
      <span className="min-w-0 truncate text-[11px] font-bold text-ink-muted" title={card.inspireWhen.hintLabel}>
        {card.inspireWhen.hintLabel}
      </span>
    </div>
  );
}

export function BriefingDeckScreen() {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const hearingAdapterMode = useGameStore((s) => s.hearingAdapterMode);
  const setHearingAdapterMode = useGameStore((s) => s.setHearingAdapterMode);
  const startHearing = useGameStore((s) => s.startHearing);
  const startAiVoiceHearing = useGameStore((s) => s.startAiVoiceHearing);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const [aiHealth, setAiHealth] = useState<AiServerHealth>({ online: false });
  useEffect(() => {
    let active = true;
    checkAiServerHealth().then((h) => {
      if (active) setAiHealth(h);
    });
    return () => {
      active = false;
    };
  }, []);

  const {
    level,
    deckCapacity: baseDeckCapacity,
    stageDecks,
    getStageDeck,
    toggleStageDeckCard,
    autoBuildStageDeck,
  } = useProgressStore();

  const scenario = selectedScenarioId ? SCENARIOS_BY_ID[selectedScenarioId] : undefined;
  const deckCapacity = scenario
    ? getScenarioDeckCapacity(scenario, baseDeckCapacity)
    : baseDeckCapacity;

  const allScenarioCards = useMemo(
    () => (scenario ? getScenarioCards(scenario) : []),
    [scenario]
  );

  const scenarioCardsById = useMemo(
    () => (scenario ? getScenarioCardsById(scenario) : {}),
    [scenario]
  );

  const unlockedScenarioCards = useMemo(
    () => (scenario ? getUnlockedScenarioCards(scenario, level) : []),
    [scenario, level]
  );

  const unlockedIdSet = useMemo(
    () => new Set(unlockedScenarioCards.map((c) => c.id)),
    [unlockedScenarioCards]
  );

  const commonUnlockedCards = useMemo(
    () => unlockedScenarioCards.filter((c) => c.scope === 'common'),
    [unlockedScenarioCards]
  );

  const caseUnlockedCards = useMemo(
    () => unlockedScenarioCards.filter((c) => c.scope === 'case'),
    [unlockedScenarioCards]
  );

  const lockedScenarioCards = useMemo(
    () => allScenarioCards.filter((c) => !unlockedIdSet.has(c.id)),
    [allScenarioCards, unlockedIdSet]
  );

  const activeDeckIds = useMemo(() => {
    if (!scenario) return [];
    // stageDecks の変化も購読しつつ、ストアの安全解決済みデッキを取得
    const stored = stageDecks[scenario.id];
    const resolved = stored ? stored : getStageDeck(scenario.id);
    return resolved
      .filter((id) => unlockedIdSet.has(id))
      .slice(0, deckCapacity);
  }, [scenario, stageDecks, getStageDeck, unlockedIdSet, deckCapacity]);

  const deckSet = useMemo(() => new Set(activeDeckIds), [activeDeckIds]);

  // 構造サマリー：初期手札（inspireWhen なし）と💡ひらめき待機（あり）の内訳
  const deckSplit = useMemo(() => {
    let initial = 0;
    let inspire = 0;
    for (const id of activeDeckIds) {
      const card = scenarioCardsById[id];
      if (!card) continue;
      if (card.inspireWhen) inspire += 1;
      else initial += 1;
    }
    return { initial, inspire };
  }, [activeDeckIds, scenarioCardsById]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CardCategory, number> = {
      probe: 0,
      tech_constraint: 0,
      rapport_struct: 0,
      hypothesis: 0,
    };
    for (const id of activeDeckIds) {
      const card = scenarioCardsById[id];
      if (card) counts[card.category] += 1;
    }
    return counts;
  }, [activeDeckIds, scenarioCardsById]);

  if (!scenario) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">案件が選択されていません。</p>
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

  const isDeckFull = activeDeckIds.length >= deckCapacity;
  const canStart = activeDeckIds.length > 0;

  const handleToggleCard = (cardId: string) => {
    sfx.playClick();
    toggleStageDeckCard(scenario.id, cardId);
  };

  const handlePreset = (preset: DeckPreset) => {
    sfx.playClick();
    autoBuildStageDeck(scenario.id, preset);
  };

  const handleStart = () => {
    if (hearingAdapterMode === 'ai_voice') {
      sfx.playStamp();
      startAiVoiceHearing();
      return;
    }
    if (!canStart) return;
    sfx.playStamp();
    startHearing(activeDeckIds);
  };

  return (
    <div className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-3 lg:h-[calc(100dvh-48px)] lg:overflow-hidden flex flex-col gap-3">
      {/* 上段ヘッダーバー（固定） */}
      <header className="shrink-0 card-pop-sm bg-board-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              returnToTitle();
            }}
            className="btn-pop px-3 py-1.5 rounded-xl bg-board-subtle text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>案件ボード</span>
          </button>
          <div className="min-w-0">
            <div className="text-xs font-black uppercase tracking-wider text-accent-primary">
              BRIEFING &amp; DECK SETUP — {scenario.brief.caseCode}
            </div>
            <h1 className="text-lg sm:text-xl font-black text-ink truncate">
              {scenario.title}
            </h1>
          </div>
        </div>

        {/* 会議パラメータバッジ */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="card-pop-sm px-3 py-1.5 bg-sticky-sky/40 flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
            <Clock className="w-4 h-4 text-sticky-sky-deep" />
            <span>会議AP：{scenario.maxAp}</span>
          </div>
          <div className="card-pop-sm px-3 py-1.5 bg-sticky-mint/50 flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
            <HeartHandshake className="w-4 h-4 text-sticky-mint-deep" />
            <span>
              初期信頼度：{scenario.initialTrust}/{scenario.maxTrust}
            </span>
          </div>
          <div className="card-pop-sm px-3 py-1.5 bg-sticky-yellow/60 flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
            <Target className="w-4 h-4 text-ink" />
            <span>隠れた要件：{scenario.panels.length}件</span>
          </div>
        </div>
      </header>

      {/* メイン2カラム（PC 1画面収束・各カラム独立スクロール） */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 左カラム：依頼メール＆同席メンバー（内部スクロール） */}
        <div className="lg:col-span-5 flex flex-col lg:min-h-0">
          <div className="flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-3.5 pb-1">
            {/* 依頼メールUI */}
            <div className="card-pop bg-board-surface overflow-hidden">
              <div className="px-4 py-2.5 bg-ink text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold">
                  <Mail className="w-4 h-4 text-sticky-yellow" />
                  <span>受信トレイ：新規相談メール</span>
                </div>
                <span className="text-xs font-mono text-white/80">
                  {scenario.brief.industry}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <div className="space-y-1.5 pb-2.5 border-b-2 border-dashed border-ink/15 text-xs sm:text-sm">
                  <div className="flex gap-2">
                    <span className="w-14 shrink-0 font-extrabold text-ink-muted">差出人</span>
                    <span className="font-extrabold text-ink">
                      {scenario.brief.clientName} {scenario.brief.senderName}（
                      {scenario.brief.senderTitle}）
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="w-14 shrink-0 font-extrabold text-ink-muted">件名</span>
                    <span className="font-black text-ink">
                      <GlossaryText text={scenario.brief.emailSubject} />
                    </span>
                  </div>
                </div>

                <div className="text-sm sm:text-[15px] leading-relaxed text-ink whitespace-pre-line bg-board-bg p-3.5 rounded-xl border border-ink/15 font-medium">
                  <GlossaryText text={scenario.brief.emailBody} />
                </div>

                {/* 付箋メモ：予算・納期・ゴール */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="sticky-note bg-sticky-yellow/70 p-2.5 text-xs sm:text-sm space-y-0.5">
                    <div className="font-black text-ink flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5" />
                      <span>予算感</span>
                    </div>
                    <div className="font-bold text-ink/90">
                      <GlossaryText text={scenario.brief.budgetHint} />
                    </div>
                  </div>
                  <div className="sticky-note bg-sticky-sky/60 p-2.5 text-xs sm:text-sm space-y-0.5">
                    <div className="font-black text-ink flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>納期感</span>
                    </div>
                    <div className="font-bold text-ink/90">
                      <GlossaryText text={scenario.brief.deadlineHint} />
                    </div>
                  </div>
                </div>

                <div className="sticky-note bg-board-manila p-3 text-xs sm:text-sm space-y-1">
                  <div className="font-black text-ink flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-accent-primary" />
                    <span>本日の商談ミッション</span>
                  </div>
                  <p className="font-bold text-ink/90 leading-relaxed">
                    <GlossaryText text={scenario.brief.meetingGoal} />
                  </p>
                </div>
              </div>
            </div>

            {/* 事前共有資料 */}
            {(scenario.brief.preSharedMaterials?.length ?? 0) > 0 && (
              <div className="card-pop bg-board-surface p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-accent-primary" />
                  <h2 className="text-sm sm:text-base font-black text-ink">
                    📄 事前共有資料（{scenario.brief.preSharedMaterials?.length ?? 0}件）
                  </h2>
                </div>
                <p className="text-xs font-bold text-ink-muted">
                  商談前にクライアントから共有済みの資料です。商談中も「📄 事前資料」ボタンから読み返せます。
                </p>
                <PreSharedMaterialsList
                  materials={scenario.brief.preSharedMaterials ?? []}
                />
              </div>
            )}

            {/* 商談相手一覧 */}
            <div className="card-pop bg-board-surface p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-accent-primary" />
                <h2 className="text-sm sm:text-base font-black text-ink">
                  商談同席メンバー（{scenario.characters.length}名）
                </h2>
              </div>

              <div className="space-y-2">
                {scenario.characters.map((char) => {
                  const roleInfo = ROLE_BADGE[char.role];
                  return (
                    <div
                      key={char.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-board-bg border border-ink/15"
                    >
                      <CharacterAvatar
                        character={char}
                        expression="neutral"
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm sm:text-base font-black text-ink">
                            {char.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full border border-ink text-xs font-extrabold ${roleInfo.color}`}
                          >
                            {roleInfo.label}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-ink-muted">
                          {char.title}
                        </div>
                        <p className="text-xs sm:text-sm text-ink/85 mt-0.5 leading-snug">
                          <GlossaryText text={char.personality} />
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 右カラム：モード切替（カード基礎 vs AI×音声プロ）＋デッキ編成／AIモード案内＋下部固定「商談スタート！」フッター */}
        <div className="lg:col-span-7 flex flex-col lg:min-h-0">
          <div className="flex-1 lg:min-h-0 card-pop bg-board-surface flex flex-col overflow-hidden">
            {/* モード切替タブ（固定最上段） */}
            <div className="shrink-0 px-4 pt-3 pb-2.5 bg-board-manila border-b-2 border-ink flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl border-2 border-ink bg-white p-0.5 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setHearingAdapterMode('card');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition inline-flex items-center gap-1.5 ${
                    hearingAdapterMode === 'card'
                      ? 'bg-sticky-yellow text-ink border border-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>🃏 カードで学ぶ（基礎）</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setHearingAdapterMode('ai_voice');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition inline-flex items-center gap-1.5 ${
                    hearingAdapterMode === 'ai_voice'
                      ? 'bg-ink text-sticky-yellow border border-ink shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>🎙️ AI×音声で挑む（実戦プロ）</span>
                </button>
              </div>

              {hearingAdapterMode === 'ai_voice' && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-ink text-[11px] font-black ${
                    aiHealth.online
                      ? 'bg-sticky-mint text-ink'
                      : 'bg-white text-ink-muted'
                  }`}
                >
                  {aiHealth.online ? (
                    <>
                      <Wifi className="w-3.5 h-3.5 text-accent-success" />
                      <span>ローカルLLM接続OK ({aiHealth.engine})</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3.5 h-3.5 text-accent-warning" />
                      <span>オフライン厳格体験（npm run dev:ai でLLM接続）</span>
                    </>
                  )}
                </span>
              )}
            </div>

            {hearingAdapterMode === 'ai_voice' ? (
              <div className="flex-1 lg:min-h-0 lg:overflow-y-auto p-5 space-y-4">
                <div className="rounded-2xl border-2 border-ink bg-sticky-yellow/35 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-base sm:text-lg font-black text-ink">
                    <Mic className="w-5 h-5 text-accent-primary" />
                    <span>カードなし・自分の声と言葉で要件を引き出す実戦モード</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-ink/90 leading-relaxed">
                    Web Speech API（音声入力）＋テキスト入力で、ペルソナを持ったAIクライアントと直接商談します。
                    発掘した要件パネルはそのまま次の<strong>提案書ビルダー・決裁者反論バトル・リザルト評価</strong>に引き継がれます。
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border-2 border-ink/80 bg-white p-3.5 space-y-1.5">
                    <div className="text-xs font-black text-ink flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-accent-danger" />
                      <span>「甘い解釈」なし・厳格クライアント判定</span>
                    </div>
                    <p className="text-xs font-medium text-ink/85 leading-relaxed">
                      「具体的に教えてください」等の丸投げ質問はリアルに聞き返されます。対象・数値・業務手順・制約を絞って踏み込んだ質問にだけ、現場の隠れた事実（全{scenario.panels.length}パネル）が開きます。
                    </p>
                  </div>

                  <div className="rounded-xl border-2 border-ink/80 bg-white p-3.5 space-y-1.5">
                    <div className="text-xs font-black text-ink flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-accent-primary" />
                      <span>毎ターンのFDEリアルタイムコーチング</span>
                    </div>
                    <p className="text-xs font-medium text-ink/85 leading-relaxed">
                      1発話ごとに「良かった切り口」「次に踏み込むべき観点」「なぜクライアントが答えた／警戒したか」をネタバレなしでフィードバックします。
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border-2 border-dashed border-ink/40 bg-board-subtle p-3.5 space-y-1.5 text-xs">
                  <div className="font-black text-ink">
                    💻 ローカルLLM接続について（クローン実行時）
                  </div>
                  <p className="font-medium text-ink/85 leading-relaxed">
                    ローカル環境で{' '}
                    <code className="px-1.5 py-0.5 rounded bg-white border border-ink/20 font-mono font-bold">
                      npm run dev:ai
                    </code>{' '}
                    を起動すると、Claude Code (Sonnet) / Codex による本物のAIペルソナ対話が有効になります。静的公開環境やサーバー未起動時は、決定論的な厳格オフライン体験モードで動作します。
                  </p>
                </div>
              </div>
            ) : (
              <>
            {/* 編成ヘッダー（固定） */}
            <div className="shrink-0 p-4 pb-3 border-b-2 border-ink/15 space-y-2.5 bg-board-surface">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-ink flex items-center gap-2">
                    <Layers className="w-5 h-5 text-accent-primary" />
                    <span>質問スキル手札を編成（最大 {deckCapacity} 枚）</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted font-bold mt-0.5">
                    「共通基礎」と「{scenario.brief.caseCode} 特化カード」から最大 {deckCapacity} 枚を選んで商談へ！
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    className={`px-3 py-1.5 rounded-xl border-2 border-ink text-sm font-black ${
                      isDeckFull ? 'bg-sticky-mint' : 'bg-sticky-yellow'
                    }`}
                  >
                    初期手札 <span className="font-mono">{deckSplit.initial}</span>枚 ＋ 💡ひらめき待機{' '}
                    <span className="font-mono">{deckSplit.inspire}</span>枚（合計{' '}
                    <span className="font-mono">{activeDeckIds.length}/{deckCapacity}</span>）
                  </div>
                </div>
              </div>

              {/* 仮説プリセット */}
              <div className="space-y-1">
                <div className="text-xs font-black text-ink-muted">
                  事前資料から立てた仮説でワンクリック編成
                </div>
                <div className="flex flex-wrap gap-2">
                  {DECK_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePreset(p.id)}
                      title={p.hint}
                      className={`btn-pop px-3.5 py-1.5 rounded-xl ${p.color} font-extrabold text-xs sm:text-sm text-ink`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* カテゴリ構成ピル */}
              <div className="flex flex-wrap gap-2">
                {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => (
                  <span
                    key={cat}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-ink text-xs font-extrabold ${CATEGORY_META[cat].color}`}
                  >
                    <span>{CATEGORY_META[cat].label}</span>
                    <span className="font-mono bg-board-surface px-1.5 rounded-full border border-ink/40">
                      {categoryCounts[cat]}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* 所持カード一覧（案件特化セクション＋共通基礎セクション＋未解放プレビュー） */}
            <div className="flex-1 lg:min-h-0 lg:overflow-y-auto p-4 space-y-5">
              {/* この案件の特化カード */}
              {caseUnlockedCards.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sticky-yellow border-2 border-ink text-xs font-black text-ink">
                      <Star className="w-3.5 h-3.5 fill-ink" />
                      <span>{scenario.brief.caseCode} 案件特化カード</span>
                    </span>
                    <span className="text-xs font-bold text-ink-muted">
                      この現場ならではの論点・地雷に切り込む専用スキル
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {caseUnlockedCards.map((card) => {
                      const isSelected = deckSet.has(card.id);
                      const blockedByCap = !isSelected && isDeckFull;
                      return (
                        <div key={card.id} className="min-w-0">
                          <SkillCardView
                            card={card}
                            selected={isSelected}
                            disabled={blockedByCap}
                            disabledReason={
                              blockedByCap ? '枠上限（他を外すと選択可）' : undefined
                            }
                            onClick={() => {
                              if (!blockedByCap || isSelected) {
                                handleToggleCard(card.id);
                              }
                            }}
                          />
                          <InspireBadge card={card} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 共通基礎カード */}
              {commonUnlockedCards.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sticky-sky/60 border-2 border-ink text-xs font-black text-ink">
                      <span>共通基礎カード</span>
                    </span>
                    <span className="text-xs font-bold text-ink-muted">
                      どの案件でも使うFDEの基本ヒアリングスキル
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {commonUnlockedCards.map((card) => {
                      const isSelected = deckSet.has(card.id);
                      const blockedByCap = !isSelected && isDeckFull;
                      return (
                        <div key={card.id} className="min-w-0">
                          <SkillCardView
                            card={card}
                            selected={isSelected}
                            disabled={blockedByCap}
                            disabledReason={
                              blockedByCap ? '枠上限（他を外すと選択可）' : undefined
                            }
                            onClick={() => {
                              if (!blockedByCap || isSelected) {
                                handleToggleCard(card.id);
                              }
                            }}
                          />
                          <InspireBadge card={card} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 未解放カードチラ見せ */}
              {lockedScenarioCards.length > 0 && (
                <div className="pt-3 border-t-2 border-dashed border-ink/15 space-y-2.5">
                  <div className="text-xs sm:text-sm font-extrabold text-ink-muted">
                    FDEレベルアップでこの案件に解放される上位特化カード（残り {lockedScenarioCards.length} 枚）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 opacity-80">
                    {lockedScenarioCards.map((card) => (
                      <SkillCardView
                        key={card.id}
                        card={card}
                        locked
                        compact
                        disabled
                        disabledReason={`Lv.${card.unlockLevel} で解放`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
              </>
            )}

            {/* 下部固定：商談スタートCTAバー（スクロール不要で常時アクセス） */}
            <div className="shrink-0 bg-board-manila border-t-2 border-ink px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-ink">
                {hearingAdapterMode === 'ai_voice' ? (
                  <span className="font-black">
                    デッキ編成不要！マイクまたはテキストでそのまま実戦AI商談へ挑めます。
                  </span>
                ) : !canStart ? (
                  <span className="text-accent-danger font-black">
                    最低1枚以上のカードを選択してください
                  </span>
                ) : activeDeckIds.length < deckCapacity ? (
                  <span>
                    あと{' '}
                    <strong className="font-mono text-base">
                      {deckCapacity - activeDeckIds.length}
                    </strong>{' '}
                    枚追加できます（このまま開始もOK）
                  </span>
                ) : (
                  <span className="font-black">
                    準備万端！{activeDeckIds.length} 枚の質問カードでヒアリングに挑もう！
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={hearingAdapterMode === 'card' && !canStart}
                onClick={handleStart}
                className={`btn-pop px-7 py-3 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed font-black text-base inline-flex items-center gap-2 shrink-0 ${
                  hearingAdapterMode === 'ai_voice'
                    ? 'bg-ink text-sticky-yellow'
                    : 'bg-sticky-yellow text-ink'
                }`}
              >
                {hearingAdapterMode === 'ai_voice' ? (
                  <>
                    <Mic className="w-5 h-5" />
                    <span>AI×音声で商談スタート！</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-ink" />
                    <span>商談スタート！</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
