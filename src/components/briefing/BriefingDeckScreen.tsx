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
  X,
} from 'lucide-react';
import { getAvailableScenarioCards, SCENARIOS_BY_ID } from '@/data';
import { checkAiServerHealth, type AiServerHealth } from '@/engine';
import { useGameStore } from '@/store';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  GlossaryText,
  PreSharedMaterialsList,
  ResponsiveDisclosure,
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
  const [mobileTab, setMobileTab] = useState<'brief' | 'cards'>('brief');
  const [inspectCard, setInspectCard] = useState<SkillCard | null>(null);
  useEffect(() => {
    let active = true;
    checkAiServerHealth().then((h) => {
      if (active) setAiHealth(h);
    });
    return () => {
      active = false;
    };
  }, []);

  const scenario = selectedScenarioId ? SCENARIOS_BY_ID[selectedScenarioId] : undefined;

  // ADR-0016: レベル・枠による絞り込みはなく、案件の全カードを持ち込む。
  // 初期手札（inspireWhen なし）と💡ひらめき待機（あり）に分けて見せるだけ
  const deckCards = useMemo(
    () => (scenario ? getAvailableScenarioCards(scenario) : []),
    [scenario]
  );
  const initialHandCards = useMemo(
    () =>
      [...deckCards.filter((c) => !c.inspireWhen)].sort(
        (a, b) => (b.scope === 'case' ? 1 : 0) - (a.scope === 'case' ? 1 : 0)
      ),
    [deckCards]
  );
  const inspireCards = useMemo(() => deckCards.filter((c) => c.inspireWhen), [deckCards]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CardCategory, number> = {
      probe: 0,
      tech_constraint: 0,
      rapport_struct: 0,
      hypothesis: 0,
    };
    for (const card of deckCards) counts[card.category] += 1;
    return counts;
  }, [deckCards]);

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

  const canStart = deckCards.length > 0;

  const handleStart = () => {
    if (hearingAdapterMode === 'ai_voice') {
      sfx.playStamp();
      startAiVoiceHearing();
      return;
    }
    if (!canStart) return;
    sfx.playStamp();
    startHearing(deckCards.map((c) => c.id));
  };

  return (
    <div className="max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-3 pb-24 lg:pb-3 lg:h-[calc(100dvh-48px)] lg:overflow-hidden flex flex-col gap-3">
      {/* 上段ヘッダーバー（固定） */}
      <header className="shrink-0 card-pop-sm bg-board-surface px-3 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              returnToTitle();
            }}
            className="hidden lg:inline-flex btn-pop px-3 py-1.5 rounded-xl bg-board-subtle text-xs sm:text-sm font-extrabold items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>案件ボード</span>
          </button>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-accent-primary">
              {scenario.brief.caseCode} — BRIEFING
            </div>
            <h1 className="text-base sm:text-xl font-black text-ink truncate">
              {scenario.title}
            </h1>
          </div>
        </div>

        {/* 会議パラメータバッジ */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="card-pop-sm px-2 sm:px-3 py-1 sm:py-1.5 bg-sticky-sky/40 flex items-center gap-1 text-[11px] sm:text-sm font-extrabold">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sticky-sky-deep" />
            <span>AP {scenario.maxAp}</span>
          </div>
          <div className="card-pop-sm px-2 sm:px-3 py-1 sm:py-1.5 bg-sticky-mint/50 flex items-center gap-1 text-[11px] sm:text-sm font-extrabold">
            <HeartHandshake className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sticky-mint-deep" />
            <span>
              信頼 {scenario.initialTrust}/{scenario.maxTrust}
            </span>
          </div>
          <div className="card-pop-sm px-2 sm:px-3 py-1 sm:py-1.5 bg-sticky-yellow/60 flex items-center gap-1 text-[11px] sm:text-sm font-extrabold">
            <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-ink" />
            <span>要件 {scenario.panels.length}件</span>
          </div>
        </div>
      </header>

      {/* モバイル専用：開始方式（遊び方）の独立選択（二重タブ解消） */}
      <div
        role="radiogroup"
        aria-label="この案件の遊び方"
        className="lg:hidden card-pop-sm bg-board-manila p-2 space-y-1.5 shrink-0"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-black text-ink">この案件の遊び方</span>
          {hearingAdapterMode === 'ai_voice' && (
            <span className="text-[10px] font-black text-ink-muted">
              {aiHealth.online ? `LLM接続OK (${aiHealth.engine})` : 'オフライン厳格体験'}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            role="radio"
            aria-checked={hearingAdapterMode === 'card'}
            onClick={() => {
              sfx.playClick();
              setHearingAdapterMode('card');
            }}
            className={`min-h-[40px] px-2 py-1.5 rounded-xl border-2 border-ink text-xs font-black inline-flex items-center justify-center gap-1 ${
              hearingAdapterMode === 'card'
                ? 'bg-sticky-yellow text-ink shadow-pop-sm'
                : 'bg-board-surface text-ink-muted'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>カードで聞き込み</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={hearingAdapterMode === 'ai_voice'}
            onClick={() => {
              sfx.playClick();
              setHearingAdapterMode('ai_voice');
            }}
            className={`min-h-[40px] px-2 py-1.5 rounded-xl border-2 border-ink text-xs font-black inline-flex items-center justify-center gap-1 ${
              hearingAdapterMode === 'ai_voice'
                ? 'bg-ink text-sticky-yellow shadow-pop-sm'
                : 'bg-board-surface text-ink-muted'
            }`}
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span>AIと聞き込み</span>
          </button>
        </div>
      </div>

      {/* モバイル専用：表示切替タブ（案件詳細 / 今回使えるカード） */}
      <div
        role="tablist"
        aria-label="ブリーフィング表示切替"
        className="lg:hidden grid grid-cols-2 gap-1.5 shrink-0"
      >
        <button
          id="briefing-tab-brief"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'brief'}
          aria-controls="briefing-panel-brief"
          onClick={() => {
            sfx.playClick();
            setMobileTab('brief');
          }}
          className={`btn-pop min-h-[40px] py-2 px-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 ${
            mobileTab === 'brief'
              ? 'bg-sticky-yellow text-ink'
              : 'bg-board-surface text-ink-muted'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>案件・資料・相手</span>
        </button>
        <button
          id="briefing-tab-cards"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'cards'}
          aria-controls="briefing-panel-cards"
          onClick={() => {
            sfx.playClick();
            setMobileTab('cards');
          }}
          className={`btn-pop min-h-[40px] py-2 px-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 ${
            mobileTab === 'cards'
              ? 'bg-sticky-yellow text-ink'
              : 'bg-board-surface text-ink-muted'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>
            {hearingAdapterMode === 'ai_voice'
              ? 'AIモード説明'
              : `今回使えるカード (${deckCards.length})`}
          </span>
        </button>
      </div>

      {/* メイン2カラム（PC 1画面収束・各カラム独立スクロール / モバイルは選択タブのみ描画） */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4">
        {/* 左カラム：依頼メール＆同席メンバー（内部スクロール） */}
        <div
          id="briefing-panel-brief"
          role="tabpanel"
          aria-labelledby="briefing-tab-brief"
          className={`${
            mobileTab === 'brief' ? 'flex' : 'hidden'
          } lg:flex lg:col-span-5 flex-col lg:min-h-0`}
        >
          <div data-tutorial="briefing-mail" className="flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 space-y-3 pb-1">
            {/* モバイル専用：ゴール・予算・納期を最優先で表示 */}
            <div className="lg:hidden card-pop bg-board-surface p-3 space-y-2">
              <div className="sticky-note bg-board-manila p-2.5 text-xs space-y-1">
                <div className="font-black text-ink flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-accent-primary" />
                  <span>本日の商談ミッション</span>
                </div>
                <p className="font-bold text-ink/90 leading-relaxed">
                  <GlossaryText text={scenario.brief.meetingGoal} />
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="sticky-note bg-sticky-yellow/70 p-2 text-[11px] space-y-0.5">
                  <div className="font-black text-ink flex items-center gap-1">
                    <Wallet className="w-3 h-3" />
                    <span>予算感</span>
                  </div>
                  <div className="font-bold text-ink/90 leading-snug">
                    <GlossaryText text={scenario.brief.budgetHint} />
                  </div>
                </div>
                <div className="sticky-note bg-sticky-sky/60 p-2 text-[11px] space-y-0.5">
                  <div className="font-black text-ink flex items-center gap-1">
                    <CalendarClock className="w-3 h-3" />
                    <span>納期感</span>
                  </div>
                  <div className="font-bold text-ink/90 leading-snug">
                    <GlossaryText text={scenario.brief.deadlineHint} />
                  </div>
                </div>
              </div>
            </div>

            {/* 依頼メールUI（スマホは折りたたみアコーディオン、PCは従来通り全文表示） */}
            <ResponsiveDisclosure
              alwaysOpenQuery="(min-width: 1024px)"
              className="card-pop bg-board-surface overflow-hidden p-3 lg:p-0"
              title={
                <div className="flex items-center gap-2 lg:px-4 lg:py-2.5 lg:bg-ink lg:text-white lg:justify-between">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black lg:font-extrabold text-ink lg:text-white">
                    <Mail className="w-4 h-4 text-accent-primary lg:text-sticky-yellow shrink-0" />
                    <span>依頼メール（{scenario.brief.senderName}）</span>
                  </div>
                  <span className="hidden lg:inline text-xs font-mono text-white/80">
                    {scenario.brief.industry}
                  </span>
                </div>
              }
              closedPreview={
                <span className="line-clamp-2">
                  件名：{scenario.brief.emailSubject}
                </span>
              }
            >
              <div className="lg:p-4 space-y-3">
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

                {/* PC用付箋メモ：予算・納期・ゴール（モバイルは上部に独立表示済み） */}
                <div className="hidden lg:grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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

                <div className="hidden lg:block sticky-note bg-board-manila p-3 text-xs sm:text-sm space-y-1">
                  <div className="font-black text-ink flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-accent-primary" />
                    <span>本日の商談ミッション</span>
                  </div>
                  <p className="font-bold text-ink/90 leading-relaxed">
                    <GlossaryText text={scenario.brief.meetingGoal} />
                  </p>
                </div>
              </div>
            </ResponsiveDisclosure>

            {/* 事前共有資料（matchMedia購読でリサイズ追従） */}
            {(scenario.brief.preSharedMaterials?.length ?? 0) > 0 && (
              <ResponsiveDisclosure
                alwaysOpenQuery="(min-width: 1024px)"
                title={
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-accent-primary shrink-0" />
                    <h2 className="text-sm sm:text-base font-black text-ink">
                      📄 事前共有資料（{scenario.brief.preSharedMaterials?.length ?? 0}件）
                    </h2>
                  </div>
                }
                closedPreview={
                  <span className="line-clamp-1">
                    {(scenario.brief.preSharedMaterials ?? []).map((m) => m.title).join(' ／ ')}
                  </span>
                }
              >
                <div className="space-y-2">
                  <p className="text-xs font-bold text-ink-muted">
                    商談前にクライアントから共有済みの資料です。商談中も「📄 事前資料」から読み返せます。
                  </p>
                  <PreSharedMaterialsList
                    materials={scenario.brief.preSharedMaterials ?? []}
                  />
                </div>
              </ResponsiveDisclosure>
            )}

            {/* 商談相手一覧（matchMedia購読でリサイズ追従） */}
            <ResponsiveDisclosure
              alwaysOpenQuery="(min-width: 1024px)"
              title={
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-accent-primary shrink-0" />
                  <h2 className="text-sm sm:text-base font-black text-ink">
                    商談同席メンバー（{scenario.characters.length}名）
                  </h2>
                </div>
              }
              closedPreview={
                <span className="line-clamp-1">
                  {scenario.characters.map((c) => `${c.name}（${c.title}）`).join('・')}
                </span>
              }
            >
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
            </ResponsiveDisclosure>
          </div>
        </div>

        {/* 右カラム：モード切替（PCのみ表示・スマホは上部に独立）＋持ち込みカードの確認／AIモード案内＋下部固定「商談スタート！」フッター */}
        <div
          id="briefing-panel-cards"
          role="tabpanel"
          aria-labelledby="briefing-tab-cards"
          className={`${
            mobileTab === 'cards' ? 'flex' : 'hidden'
          } lg:flex lg:col-span-7 flex-col lg:min-h-0`}
        >
          <div className="flex-1 lg:min-h-0 card-pop bg-board-surface flex flex-col overflow-hidden">
            {/* モード切替タブ（PC用・スマホは上部に独立配置済みのため非表示） */}
            <div className="hidden lg:flex shrink-0 px-4 pt-3 pb-2.5 bg-board-manila border-b-2 border-ink flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl border-2 border-ink bg-white p-0.5 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setHearingAdapterMode('card');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition inline-flex items-center gap-1.5 ${
                    hearingAdapterMode === 'card'
                      ? 'bg-sticky-yellow text-ink border border-ink'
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
                      ? 'bg-ink text-sticky-yellow border border-ink'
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
                    発掘した要件パネルはそのまま次の<strong>仲間集め（根回し）・決裁バトル・リザルト評価</strong>に引き継がれます。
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
            {/* 持ち込みカードの見出し（固定） */}
            <div data-tutorial="briefing-cards" className="shrink-0 p-2.5 sm:p-4 sm:pb-3 border-b-2 border-ink/15 space-y-1.5 sm:space-y-2.5 bg-board-surface">
              <div className="hidden sm:flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-ink flex items-center gap-2">
                    <Layers className="w-5 h-5 text-accent-primary" />
                    <span>今回使える質問カード（全 {deckCards.length} 枚）</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted font-bold mt-0.5">
                    この案件のカードはすべて持ち込めます。最初は初期手札で聞き始め、話が進むと💡ひらめきで手札が増えます。
                  </p>
                </div>

                <div className="px-3 py-1.5 rounded-xl border-2 border-ink bg-sticky-yellow text-sm font-black">
                  初期手札 <span className="font-mono">{initialHandCards.length}</span>枚 ＋ 💡ひらめき待機{' '}
                  <span className="font-mono">{inspireCards.length}</span>枚
                </div>
              </div>

              {/* モバイル用1行案内（選択不要・タップで詳細） */}
              <p className="sm:hidden text-[11px] font-black text-ink">
                全 {deckCards.length} 枚を自動で持ち込みます（選択不要・タップで全文確認）
              </p>
              {/* カテゴリ構成ピル */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {(Object.keys(CATEGORY_META) as CardCategory[]).map((cat) => (
                  <span
                    key={cat}
                    className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-ink text-[11px] sm:text-xs font-extrabold ${CATEGORY_META[cat].color}`}
                  >
                    <span>{CATEGORY_META[cat].label}</span>
                    <span className="font-mono bg-board-surface px-1 sm:px-1.5 rounded-full border border-ink/40">
                      {categoryCounts[cat]}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* 持ち込みカード一覧（初期手札セクション＋💡ひらめき待機セクション） */}
            <div className="flex-1 lg:min-h-0 lg:overflow-y-auto p-3 sm:p-4 space-y-4 sm:space-y-5">
              {initialHandCards.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-100 border-2 border-ink text-xs font-black text-ink">
                      <Star className="w-3.5 h-3.5 fill-ink" />
                      <span>初期手札（{initialHandCards.length}枚）</span>
                    </span>
                    <span className="hidden sm:inline text-xs font-bold text-ink-muted">
                      商談の最初から手札に並ぶカード。使っても手札に残ります
                    </span>
                  </div>
                  <div className="grid grid-cols-2 xl:grid-cols-3 gap-2 sm:gap-3">
                    {initialHandCards.map((card) => (
                      <div key={card.id} className="min-w-0 flex flex-col">
                        <div className="sm:hidden flex-1 flex flex-col">
                          <SkillCardView
                            card={card}
                            variant="grid"
                            compact
                            dense
                            onClick={() => {
                              sfx.playClick();
                              setInspectCard(card);
                            }}
                          />
                        </div>
                        <div className="hidden sm:block">
                          <SkillCardView card={card} />
                        </div>
                        <InspireBadge card={card} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inspireCards.length > 0 && (
                <div className="pt-3 border-t-2 border-dashed border-ink/15 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-200 border-2 border-ink text-xs font-black text-ink">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>💡ひらめき待機（{inspireCards.length}枚）</span>
                    </span>
                    <span className="hidden sm:inline text-xs font-bold text-ink-muted">
                      {scenario.brief.caseCode} ならではの切り口。条件を満たすと商談中に手札へ加わります
                    </span>
                  </div>
                  <div className="grid grid-cols-2 xl:grid-cols-3 gap-2 sm:gap-3">
                    {inspireCards.map((card) => (
                      <div key={card.id} className="min-w-0 flex flex-col">
                        <div className="sm:hidden flex-1 flex flex-col">
                          <SkillCardView
                            card={card}
                            variant="grid"
                            compact
                            dense
                            onClick={() => {
                              sfx.playClick();
                              setInspectCard(card);
                            }}
                          />
                        </div>
                        <div className="hidden sm:block">
                          <SkillCardView card={card} />
                        </div>
                        <InspireBadge card={card} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
              </>
            )}

            {/* 下部固定：商談スタートCTAバー（PC用・右カラム内固定） */}
            <div className="hidden lg:flex shrink-0 bg-board-manila border-t-2 border-ink px-4 py-3 flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-ink">
                {hearingAdapterMode === 'ai_voice' ? (
                  <span className="font-black">
                    カード不要！マイクまたはテキストでそのまま実戦AI商談へ挑めます。
                  </span>
                ) : (
                  <span className="font-black">
                    準備万端！初期手札 {initialHandCards.length} 枚から聞き始めよう（💡ひらめき {inspireCards.length} 枚が待機中）
                  </span>
                )}
              </div>

              <button
                type="button"
                data-tutorial="briefing-start"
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

      {/* モバイル専用：画面最下部固定の商談スタートCTAバー */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 pb-safe bg-board-manila border-t-2 border-ink px-3 py-2.5 flex items-center justify-between gap-2 shadow-pop-lg">
        <div className="text-xs font-black text-ink leading-tight min-w-0">
          {hearingAdapterMode === 'ai_voice'
            ? 'AI×音声で実戦商談へ'
            : `初期手札 ${initialHandCards.length}枚 ＋ 💡${inspireCards.length}枚`}
        </div>
        <button
          type="button"
          data-tutorial="briefing-start-mobile"
          disabled={hearingAdapterMode === 'card' && !canStart}
          onClick={handleStart}
          className={`btn-pop px-5 py-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-black text-sm inline-flex items-center gap-1.5 shrink-0 ${
            hearingAdapterMode === 'ai_voice'
              ? 'bg-ink text-sticky-yellow'
              : 'bg-sticky-yellow text-ink'
          }`}
        >
          {hearingAdapterMode === 'ai_voice' ? (
            <>
              <Mic className="w-4 h-4" />
              <span>AI商談スタート！</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-ink" />
              <span>商談スタート！</span>
            </>
          )}
        </button>
      </div>
      {/* モバイル専用：カード全文確認シート */}
      {inspectCard && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${inspectCard.name} の詳細`}
        >
          <button
            type="button"
            aria-label="詳細を閉じる"
            onClick={() => setInspectCard(null)}
            className="absolute inset-0 bg-ink/50 cursor-default"
          />
          <div className="relative rounded-t-2xl border-x-2 border-t-4 border-ink bg-board-surface p-4 pb-safe space-y-3 shadow-pop-lg max-h-[80dvh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b-2 border-ink pb-2">
              <span className="text-sm font-black text-ink">カード詳細（自動持ち込み）</span>
              <button
                type="button"
                onClick={() => setInspectCard(null)}
                className="btn-pop min-h-[40px] px-3 rounded-lg bg-sticky-yellow text-xs font-black text-ink inline-flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                閉じる
              </button>
            </div>
            <SkillCardView card={inspectCard} />
            <InspireBadge card={inspectCard} />
          </div>
        </div>
      )}
    </div>
  );
}
