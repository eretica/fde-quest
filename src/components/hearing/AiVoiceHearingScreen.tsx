import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  Cpu,
  HelpCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Terminal,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { SCENARIOS_BY_ID } from '@/data';
import {
  checkAiServerHealth,
  wrapDialogueQuote,
  type AiServerHealth,
} from '@/engine';
import { useGameStore } from '@/store';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { sfx } from '@/audio/sfx';
import {
  CharacterAvatar,
  ClientEmotionStage,
  FdePlayerAvatar,
  GlossaryText,
  PreSharedMaterialsModal,
  RequirementPanelCard,
  ResourceBars,
  RewardFlyOverlay,
  planTrustOrbs,
  type RewardFlyPlan,
  type RewardPanelChip,
  type TrustCellPulse,
  type TrustOrbPlan,
} from '@/components/common';
import type {
  AiCoachingMeta,
  CharacterProfile,
  FeedbackTag,
  HearingTurnOutcome,
  PanelRevealState,
} from '@/types';

const FDE_ANGLE_CHIPS: Array<{
  label: string;
  starter: string;
  hint: string;
}> = [
  {
    label: '🎯 対象・範囲',
    starter: 'まず確認させてください。今回の対象となる業務やデータの範囲は、',
    hint: 'どの部署・どのデータ・どこまでを対象にするか絞る',
  },
  {
    label: '📊 数値・頻度',
    starter: '現状の負荷を把握したいのですが、月あたり何件ほど発生していて、',
    hint: '件数・時間・コスト・エラー率など定量で聞く',
  },
  {
    label: '🔄 業務フロー',
    starter: '普段の現場の手順を教えてください。最初から最後まで、誰がどのツールで',
    hint: '例外処理や手作業のボトルネックを掘り出す',
  },
  {
    label: '🚧 制約・リスク',
    starter: '導入を進める上で絶対に外せないセキュリティや法務、システム連携の制約は',
    hint: '地雷（API不可・法務NG・権限問題）を先に炙り出す',
  },
  {
    label: '🏁 成功指標',
    starter: '今回のプロジェクトが成功したと言える状態は、いつまでに何がどう変わることでしょうか？',
    hint: 'KGI・KPI・期限・予算の合意基準を確認する',
  },
];

function getFdeExpression(
  tag?: FeedbackTag,
  trustDelta = 0
): 'confident' | 'thinking' | 'excited' | 'sweating' {
  if (tag === 'critical') return 'excited';
  if (tag === 'landmine_hit') {
    return trustDelta < 0 ? 'sweating' : 'excited';
  }
  if (tag === 'miss') return 'sweating';
  if (tag === 'partial') return 'thinking';
  return 'confident';
}

export function AiVoiceHearingScreen() {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const hearing = useGameStore((s) => s.hearing);
  const isResolvingTurn = useGameStore((s) => s.isResolvingTurn);
  const submitAiHearingUtterance = useGameStore(
    (s) => s.submitAiHearingUtterance
  );
  const proceedToProposal = useGameStore((s) => s.proceedToProposal);
  const abortByTrustDepleted = useGameStore((s) => s.abortByTrustDepleted);

  const scenario = selectedScenarioId
    ? SCENARIOS_BY_ID[selectedScenarioId]
    : undefined;

  const [draft, setDraft] = useState('');
  const [usedVoiceForDraft, setUsedVoiceForDraft] = useState(false);
  const [targetSpeakerId, setTargetSpeakerId] = useState<string>('');
  const [serverHealth, setServerHealth] = useState<AiServerHealth>({
    online: false,
  });
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [cutInBanner, setCutInBanner] = useState<{
    key: string;
    text: string;
    tone: 'good' | 'bad' | 'neutral';
  } | null>(null);
  const [lastAiMeta, setLastAiMeta] = useState<
    Record<string, AiCoachingMeta>
  >({});

  // RewardFlyOverlay 用（信頼ドット＋パネル飛翔着弾のドーパミン演出）
  const [rewardPlan, setRewardPlan] = useState<RewardFlyPlan | null>(null);
  const [displayTrustOverride, setDisplayTrustOverride] = useState<
    number | null
  >(null);
  const [trustImpact, setTrustImpact] = useState<TrustCellPulse>({ tick: 0, slot: -1, gain: true });
  const [heldPanelStates, setHeldPanelStates] = useState<
    Record<string, PanelRevealState>
  >({});
  const [justUpdatedPanelId, setJustUpdatedPanelId] = useState<string | null>(
    null
  );
  const [logCopied, setLogCopied] = useState(false);
  const pendingTrustDepletedRef = useRef(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // ローカルAIサーバーの稼働状況を起動時にチェック
  useEffect(() => {
    let active = true;
    checkAiServerHealth().then((h) => {
      if (active) setServerHealth(h);
    });
    return () => {
      active = false;
    };
  }, []);

  // 対話ログ（Markdown）をクリップボードへコピー
  const handleCopyLog = useCallback(async () => {
    if (!scenario || !hearing || hearing.logs.length === 0) return;
    const nameOf = (id: string) =>
      scenario.characters.find((c) => c.id === id)?.name ?? id;
    const panelLines = scenario.panels.map(
      (p) => `- ${p.title} (${p.id}): ${hearing.panelStates[p.id] ?? 'locked'}`
    );
    const turnBlocks = hearing.logs.map((log) => {
      const meta = lastAiMeta[log.id];
      const lines = [
        `### Turn ${log.turn}（${log.mode}）`,
        `- **FDE**: ${log.playerQuestion || log.actionLabel}`,
        `- **${nameOf(log.speakerId)}**: ${log.dialogue}`,
        `- trustDelta: ${log.trustDelta >= 0 ? '+' : ''}${log.trustDelta} / feedback: ${log.feedbackTag}`,
        `- パネル更新: ${
          log.revealedPanelIds.length > 0
            ? log.revealedPanelIds.join(', ')
            : 'なし'
        }`,
        `- コーチング: ${log.coachingFeedback || 'なし'}`,
      ];
      if (meta?.goodPoints.length) {
        lines.push(`- 良かった点: ${meta.goodPoints.join(' / ')}`);
      }
      if (meta?.missingPoints.length) {
        lines.push(`- 次の深掘り: ${meta.missingPoints.join(' / ')}`);
      }
      if (meta?.strictnessNote) {
        lines.push(`- 厳格判定: ${meta.strictnessNote}`);
      }
      return lines.join('\n');
    });
    const text = [
      `# AIヒアリング対話ログ: ${scenario.id}`,
      '',
      `信頼度: ${hearing.trust}/${hearing.maxTrust} / 残りAP: ${hearing.remainingAp}/${hearing.maxAp}`,
      '',
      '## 現在のパネル状態',
      ...panelLines,
      '',
      '## 会話',
      ...turnBlocks.flatMap((b) => [b, '']),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setLogCopied(true);
      window.setTimeout(() => setLogCopied(false), 1500);
    } catch {
      // クリップボード不可環境では何もしない
    }
  }, [scenario, hearing, lastAiMeta]);

  // 初期ターゲット話者を設定
  useEffect(() => {
    if (scenario && !targetSpeakerId) {
      setTargetSpeakerId(
        hearing?.activeSpeakerId || scenario.characters[0]?.id || ''
      );
    }
  }, [scenario, hearing?.activeSpeakerId, targetSpeakerId]);

  const {
    supported: speechSupported,
    listening,
    interimTranscript,
    error: speechError,
    toggleListening,
    stopListening,
  } = useSpeechRecognition({
    lang: 'ja-JP',
    onFinalTranscript: useCallback((chunk: string) => {
      setDraft((prev) => (prev ? `${prev} ${chunk}` : chunk));
      setUsedVoiceForDraft(true);
    }, []),
  });

  // チャット最下部へ自動スクロール
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [hearing?.logs.length, isResolvingTurn]);

  const charactersById = useMemo(() => {
    const map: Record<string, CharacterProfile> = {};
    if (scenario) {
      for (const c of scenario.characters) {
        map[c.id] = c;
      }
    }
    return map;
  }, [scenario]);

  const initialStatements = useMemo(() => {
    if (!scenario) return [];
    return scenario.statements.filter((s) => s.initiallyVisible);
  }, [scenario]);

  if (!scenario || !hearing) return null;

  const effectivePanelStates: Record<string, PanelRevealState> = {
    ...hearing.panelStates,
    ...heldPanelStates,
  };
  const unlockedCount = Object.values(effectivePanelStates).filter(
    (s) => s === 'unlocked'
  ).length;
  const totalPanelCount = scenario.panels.length;
  const shownTrust = displayTrustOverride ?? hearing.trust;
  const isOutOfAp = hearing.remainingAp <= 0;

  const handleSubmit = async () => {
    const combined = `${draft}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim();
    if (!combined || isResolvingTurn || isOutOfAp) return;

    if (listening) {
      stopListening();
    }

    sfx.playClick();
    const prevTrust = hearing.trust;
    const prevLogCount = hearing.logs.length;
    const inputMode: 'voice' | 'free_text' = usedVoiceForDraft
      ? 'voice'
      : 'free_text';

    setDraft('');
    setUsedVoiceForDraft(false);

    const outcome: HearingTurnOutcome | null = await submitAiHearingUtterance(
      combined,
      inputMode,
      targetSpeakerId || undefined
    );

    if (!outcome) return;

    // 話者を応答クライアントに同期
    if (outcome.clientReply.speakerId) {
      setTargetSpeakerId(outcome.clientReply.speakerId);
    }

    // メタ情報（良かった点・足りなかった点）を直近ログIDに紐付け
    if (outcome.aiCoachingMeta) {
      const nextLogs = useGameStore.getState().hearing?.logs ?? [];
      const newestLog = nextLogs[prevLogCount];
      if (newestLog) {
        setLastAiMeta((prev) => ({
          ...prev,
          [newestLog.id]: outcome.aiCoachingMeta!,
        }));
      }
      if (outcome.aiCoachingMeta.source === 'llm') {
        setServerHealth((prev) => ({
          ...prev,
          online: true,
          engine: outcome.aiCoachingMeta?.engine ?? prev.engine,
        }));
      }
    }

    // カットイン演出
    if (outcome.cutInText) {
      const tone =
        outcome.feedbackTag === 'miss' ||
        (outcome.feedbackTag === 'landmine_hit' && outcome.trustDelta < 0)
          ? 'bad'
          : outcome.feedbackTag === 'critical' ||
              outcome.feedbackTag === 'landmine_hit' ||
              outcome.feedbackTag === 'rapport'
            ? 'good'
            : 'neutral';
      setCutInBanner({
        key: `cutin-${Date.now()}`,
        text: outcome.cutInText,
        tone,
      });
      setTimeout(() => {
        setCutInBanner(null);
      }, 1600);
    }

    // 効果音
    if (outcome.feedbackTag === 'landmine_hit' && outcome.trustDelta >= 0) {
      sfx.playInspire();
    } else if (outcome.feedbackTag === 'critical') {
      sfx.playPanelFanfare();
    } else if (outcome.feedbackTag === 'miss' || outcome.trustDelta < 0) {
      sfx.playBadHit();
    } else {
      sfx.playCardImpact();
    }

    // 信頼ドット＆パネル飛翔着弾（ドーパミン演出）
    const nextTrust = Math.max(
      0,
      Math.min(hearing.maxTrust, prevTrust + outcome.trustDelta)
    );
    const orbs = planTrustOrbs(prevTrust, nextTrust, hearing.maxTrust);
    const panels: RewardPanelChip[] = outcome.panelUpdates.map((upd) => {
      const panelDef = scenario.panels.find((p) => p.id === upd.panelId);
      return {
        panelId: upd.panelId,
        code: panelDef?.code ?? upd.panelId,
        previousState: upd.previousState,
        nextState: upd.nextState,
      };
    });

    if (orbs.length > 0 || panels.length > 0) {
      if (orbs.length > 0) {
        setDisplayTrustOverride(prevTrust);
      }
      if (panels.length > 0) {
        const held: Record<string, PanelRevealState> = {};
        for (const p of panels) {
          held[p.panelId] = p.previousState;
        }
        setHeldPanelStates(held);
      }
      pendingTrustDepletedRef.current = outcome.isTrustDepleted;
      setRewardPlan({
        key: `ai-reward-${Date.now()}`,
        trustDelta: outcome.trustDelta,
        orbs,
        panels,
      });
    } else if (outcome.isTrustDepleted) {
      abortByTrustDepleted();
    }
  };

  const handleTrustImpact = (orb: TrustOrbPlan, k: number) => {
    setDisplayTrustOverride(orb.value);
    setTrustImpact((p) => ({ tick: p.tick + 1, slot: orb.cell, gain: orb.gain }));
    sfx.playDotHit(k, orb.gain);
  };

  const handlePanelImpact = (chip: RewardPanelChip) => {
    setHeldPanelStates((prev) => {
      const next = { ...prev };
      delete next[chip.panelId];
      return next;
    });
    setJustUpdatedPanelId(chip.panelId);
    sfx.playPanelUnlock();
    setTimeout(() => {
      setJustUpdatedPanelId((cur) => (cur === chip.panelId ? null : cur));
    }, 1200);
  };

  const handleRewardDone = () => {
    setRewardPlan(null);
    setDisplayTrustOverride(null);
    setTrustImpact({ tick: 0, slot: -1, gain: true });
    setHeldPanelStates({});
    if (pendingTrustDepletedRef.current) {
      pendingTrustDepletedRef.current = false;
      abortByTrustDepleted();
    }
  };

  const handleInsertAngle = (starter: string) => {
    sfx.playClick();
    setDraft((prev) => (prev.trim() ? `${prev.trim()} ${starter}` : starter));
    textareaRef.current?.focus();
  };

  const handleRefreshHealth = async () => {
    sfx.playClick();
    const h = await checkAiServerHealth();
    setServerHealth(h);
  };

  return (
    <div className="relative flex flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* 左端：事前共有資料フォルダドロワー */}
      <PreSharedMaterialsModal
        brief={scenario.brief}
        defaultOpen={hearing.turn === 0}
        storageHintKey={`fde-pre-materials-ai-${scenario.id}`}
      />

      {/* ドーパミン飛翔着弾オーバーレイ */}
      {rewardPlan && (
        <RewardFlyOverlay
          plan={rewardPlan}
          onTrustImpact={handleTrustImpact}
          onPanelImpact={handlePanelImpact}
          onDone={handleRewardDone}
        />
      )}

      {/* カットインフラッシュ */}
      <AnimatePresence>
        {cutInBanner && (
          <motion.div
            key={cutInBanner.key}
            initial={{ opacity: 0, scale: 0.7, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.08, y: -24 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
          >
            <div
              className={`px-6 py-2.5 rounded-2xl border-2 border-ink shadow-pop font-black text-lg sm:text-xl tracking-wide ${
                cutInBanner.tone === 'bad'
                  ? 'bg-accent-danger text-white'
                  : cutInBanner.tone === 'good'
                    ? 'bg-sticky-yellow text-ink'
                    : 'bg-sticky-sky text-ink'
              }`}
            >
              {cutInBanner.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 上部バー：AIモード状態・AP・次フェーズ遷移 */}
      <div className="shrink-0 bg-board-manila/95 border-b-2 border-ink px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ink text-sticky-yellow border-2 border-ink text-xs font-black shrink-0">
            <Mic className="w-3.5 h-3.5" />
            <span>AI×音声 実戦プロモード</span>
          </span>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setShowSetupGuide((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 border-ink text-xs font-extrabold transition ${
              serverHealth.online
                ? 'bg-sticky-mint text-ink'
                : 'bg-sticky-coral/60 text-ink hover:bg-sticky-coral'
            }`}
            title="クリックでローカルLLM接続ガイドを表示"
          >
            {serverHealth.online ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-accent-success" />
                <span>ローカルLLM接続中 ({serverHealth.engine || 'LLM'})</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-accent-danger" />
                <span>オフライン厳格体験（LLM接続手順）</span>
              </>
            )}
          </button>

          <span className="hidden xl:inline text-xs font-extrabold text-ink-muted truncate">
            {scenario.brief.caseCode}: {scenario.title}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ResourceBars
            remainingAp={hearing.remainingAp}
            maxAp={hearing.maxAp}
            trust={shownTrust}
            maxTrust={hearing.maxTrust}
            compact
            hideTrust
          />
          {hearing.logs.length > 0 && (
            <button
              type="button"
              onClick={handleCopyLog}
              className="btn-pop px-2.5 py-1.5 rounded-xl bg-white font-black text-xs text-ink inline-flex items-center gap-1"
              title="対話ログをMarkdownでクリップボードへコピー"
            >
              <span>{logCopied ? 'コピー済！' : '📋 ログコピー'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              proceedToProposal();
            }}
            className="btn-pop px-3.5 py-1.5 rounded-xl bg-sticky-yellow font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1.5"
          >
            <span>{scenario?.nemawashi ? '🤝 仲間集めへ（根回し）' : '提案書作成へ'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ローカルLLM接続ガイド（折りたたみドロワー） */}
      <AnimatePresence>
        {showSetupGuide && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0 overflow-hidden bg-ink text-white border-b-2 border-ink"
          >
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <div className="font-black text-sticky-yellow flex items-center gap-1.5">
                  <Terminal className="w-4 h-4" />
                  <span>
                    ローカル契約の Claude Code / Codex で本物のAIクライアント対話を動かすには
                  </span>
                </div>
                <p className="text-white/85 font-medium">
                  ターミナルで{' '}
                  <code className="px-1.5 py-0.5 rounded bg-white/15 font-mono text-sticky-yellow">
                    npm run dev:ai
                  </code>{' '}
                  を起動すると、ポート 8787 のAIブリッジ経由で厳格ペルソナ対話が有効になります（未起動でも決定論オフライン体験で動作します）。
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefreshHealth}
                  className="px-3 py-1.5 rounded-lg bg-sticky-mint text-ink font-black text-xs border border-ink"
                >
                  接続を再確認
                </button>
                <button
                  type="button"
                  onClick={() => setShowSetupGuide(false)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                  aria-label="閉じる"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* メイン2ペイン（左：AI商談ステージ＋会話＋音声入力 / 右：ホワイトボード発掘パネル） */}
      <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 max-w-[1600px] w-full mx-auto">
        {/* 左〜中央：AIクライアント商談ルーム (8 cols) */}
        <div className="lg:col-span-8 flex flex-col lg:min-h-0 gap-2.5">
          {/* 大型クライアント感情ステージ＋同席者切替 */}
          <div className="shrink-0 space-y-2">
            <ClientEmotionStage
              characters={scenario.characters}
              activeSpeakerId={targetSpeakerId || hearing.activeSpeakerId}
              activeExpression={hearing.activeExpression}
              trust={shownTrust}
              maxTrust={hearing.maxTrust}
              comboStreak={hearing.comboStreak}
              unlockedCount={unlockedCount}
              totalPanelCount={totalPanelCount}
              trustControlled={Boolean(rewardPlan)}
              trustImpact={trustImpact}
            />

            {/* 複数同席者がいる場合の話しかけ先切替チップ */}
            {scenario.characters.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 px-1">
                <span className="text-[11px] font-black text-ink-muted mr-1">
                  話しかける相手:
                </span>
                {scenario.characters.map((c) => {
                  const selected =
                    (targetSpeakerId || hearing.activeSpeakerId) === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setTargetSpeakerId(c.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 text-xs font-extrabold transition ${
                        selected
                          ? 'bg-sticky-yellow border-ink text-ink shadow-pop-sm'
                          : 'bg-board-surface border-ink/30 text-ink-muted hover:border-ink'
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="text-[10px] opacity-75">({c.title})</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ライブ会話タイムライン */}
          <div className="flex-1 lg:min-h-0 overflow-y-auto rounded-2xl border-2 border-ink bg-board-surface p-3 sm:p-4 space-y-3 shadow-card">
            {/* 商談開始時の初期クライアント発言 */}
            {initialStatements.map((st) => {
              const speaker = charactersById[st.speakerId];
              return (
                <div
                  key={st.id}
                  className="rounded-xl border-2 border-ink/30 bg-board-manila/60 p-3 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    {speaker && (
                      <CharacterAvatar
                        character={speaker}
                        expression="neutral"
                        size="sm"
                      />
                    )}
                    <div className="text-xs font-black text-ink">
                      {speaker?.name ?? st.speakerId}{' '}
                      <span className="text-ink-muted font-bold">
                        — 商談冒頭の相談
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-ink leading-relaxed">
                    <GlossaryText text={wrapDialogueQuote(st.text)} />
                  </p>
                </div>
              );
            })}

            {/* まだ発話がないときのウェルカムガイド */}
            {hearing.logs.length === 0 && (
              <div className="rounded-xl border-2 border-dashed border-ink/30 bg-sticky-sky/20 p-3.5 text-xs sm:text-sm text-ink space-y-1.5">
                <div className="font-black flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-accent-primary" />
                  <span>実戦FDEヒアリング開始！自分の言葉で切り込もう</span>
                </div>
                <p className="font-medium text-ink/85 leading-relaxed">
                  下の <strong>🎙️ マイクボタン</strong>（音声入力）またはテキスト欄から直接質問できます。
                  「具体的に教えてください」のような丸投げ質問には<strong>厳格に聞き返される</strong>ので、事前資料（左タブ）と冒頭発言の違和感を起点に、具体的な切り口で踏み込んでみましょう。
                </p>
              </div>
            )}

            {/* 各ターンの対話＋FDEリアルタイムコーチング */}
            {hearing.logs.map((log) => {
              const speaker = charactersById[log.speakerId];
              const meta = lastAiMeta[log.id];
              const fdeExpr = getFdeExpression(log.feedbackTag, log.trustDelta);
              const isMiss =
                log.feedbackTag === 'miss' ||
                (log.feedbackTag === 'landmine_hit' && log.trustDelta < 0);

              return (
                <div key={log.id} className="space-y-2">
                  {/* プレイヤー（FDE）の発話 */}
                  <div className="flex items-start justify-end gap-2">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-sky/50 px-3.5 py-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-black text-ink-muted">
                        <span>
                          Turn {log.turn} ・ あなた（FDE）
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/80 border border-ink/20">
                          {log.mode === 'voice' ? (
                            <>
                              <Volume2 className="w-3 h-3 text-accent-primary" />
                              <span>音声発話</span>
                            </>
                          ) : (
                            <span>テキスト</span>
                          )}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-ink leading-relaxed">
                        {wrapDialogueQuote(log.playerQuestion || log.actionLabel)}
                      </p>
                    </div>
                    <FdePlayerAvatar expression={fdeExpr} size="sm" />
                  </div>

                  {/* クライアントの返答 */}
                  <div className="flex items-start gap-2">
                    {speaker && (
                      <CharacterAvatar
                        character={speaker}
                        expression={log.expression}
                        size="sm"
                      />
                    )}
                    <div className="max-w-[85%] space-y-1.5">
                      <div className="rounded-2xl rounded-tl-sm border-2 border-ink bg-white px-3.5 py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-black">
                          <span className="text-ink">
                            {speaker?.name ?? log.speakerId}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full border border-ink/30 font-mono ${
                              log.trustDelta > 0
                                ? 'bg-sticky-mint text-ink'
                                : log.trustDelta < 0
                                  ? 'bg-sticky-coral text-ink'
                                  : 'bg-board-subtle text-ink-muted'
                            }`}
                          >
                            信頼 {log.trustDelta >= 0 ? `+${log.trustDelta}` : log.trustDelta}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-ink leading-relaxed">
                          <GlossaryText text={wrapDialogueQuote(log.dialogue)} />
                        </p>
                        {log.revealedPanelIds.length > 0 && (
                          <div className="pt-1 flex flex-wrap gap-1">
                            {log.revealedPanelIds.map((pid) => {
                              const p = scenario.panels.find((x) => x.id === pid);
                              return (
                                <span
                                  key={pid}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sticky-yellow border border-ink text-[11px] font-black text-ink"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>
                                    {p ? `${p.code}: ${p.title}` : pid} 更新！
                                  </span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* FDEリアルタイムコーチング帯 */}
                      <div
                        className={`rounded-xl border-2 px-3 py-2 text-xs space-y-1.5 ${
                          isMiss
                            ? 'border-accent-danger/60 bg-rose-50'
                            : 'border-ink/25 bg-board-manila/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-black text-ink">
                          <span className="inline-flex items-center gap-1">
                            {isMiss ? (
                              <AlertTriangle className="w-3.5 h-3.5 text-accent-danger" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 text-accent-success" />
                            )}
                            <span>FDEトレーナー評価</span>
                          </span>
                          {meta && (
                            <span className="text-[10px] font-mono text-ink-muted inline-flex items-center gap-1">
                              <Cpu className="w-3 h-3" />
                              {meta.source === 'llm'
                                ? `${meta.engine ?? 'LLM'}${meta.latencyMs ? ` · ${(meta.latencyMs / 1000).toFixed(1)}s` : ''}`
                                : 'オフライン厳格判定'}
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-ink/90 leading-relaxed">
                          {log.coachingFeedback}
                        </p>
                        {meta?.strictnessNote && (
                          <div className="rounded-lg bg-white/80 border border-accent-danger/40 px-2.5 py-1 text-[11px] font-bold text-accent-danger">
                            🛡️ 厳格ジャッジ: {meta.strictnessNote}
                          </div>
                        )}
                        {meta &&
                          (meta.goodPoints.length > 0 ||
                            meta.missingPoints.length > 0) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                              {meta.goodPoints.length > 0 && (
                                <div className="rounded-lg bg-sticky-mint/40 border border-ink/20 px-2 py-1 space-y-0.5">
                                  <div className="text-[10px] font-black text-ink">
                                    ✅ 良かった切り口
                                  </div>
                                  {meta.goodPoints.map((g, idx) => (
                                    <div
                                      key={idx}
                                      className="text-[11px] font-bold text-ink/90"
                                    >
                                      ・{g}
                                    </div>
                                  ))}
                                </div>
                              )}
                              {meta.missingPoints.length > 0 && (
                                <div className="rounded-lg bg-sticky-yellow/40 border border-ink/20 px-2 py-1 space-y-0.5">
                                  <div className="text-[10px] font-black text-ink">
                                    🎯 次に踏み込む観点
                                  </div>
                                  {meta.missingPoints.map((m, idx) => (
                                    <div
                                      key={idx}
                                      className="text-[11px] font-bold text-ink/90"
                                    >
                                      ・{m}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* AI思考中インジケーター */}
            {isResolvingTurn && (
              <div className="flex items-center gap-2.5 rounded-xl border-2 border-ink/30 bg-sticky-yellow/30 px-3.5 py-2.5 text-xs font-black text-ink">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-ink animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-ink animate-bounce"
                    style={{ animationDelay: '120ms' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-ink animate-bounce"
                    style={{ animationDelay: '240ms' }}
                  />
                </span>
                <span>
                  {charactersById[targetSpeakerId]?.name ?? 'クライアント'}
                  が回答を考えています…
                </span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* 下部：音声＆テキスト発話ドック */}
          <div className="shrink-0 rounded-2xl border-2 border-ink bg-board-manila p-3 space-y-2 shadow-card">
            {/* FDE 5観点フレームワーク・ガイドチップ（答えバレなし） */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-ink-muted mr-0.5">
                <Compass className="w-3.5 h-3.5" />
                <span>切り口アシスト:</span>
              </span>
              {FDE_ANGLE_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={isOutOfAp || isResolvingTurn}
                  onClick={() => handleInsertAngle(chip.starter)}
                  title={chip.hint}
                  className="px-2 py-0.5 rounded-full bg-white hover:bg-sticky-yellow border border-ink/60 text-[11px] font-extrabold text-ink transition disabled:opacity-40"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* 音声認識エラーや暫定文字起こし表示 */}
            {speechError && (
              <div className="text-[11px] font-bold text-accent-danger bg-rose-50 border border-accent-danger/40 rounded-lg px-2.5 py-1">
                {speechError}
              </div>
            )}

            {listening && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 border-2 border-accent-danger px-3 py-1.5 text-xs font-black text-accent-danger">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-danger opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-danger" />
                </span>
                <span className="truncate">
                  {interimTranscript
                    ? `🎙️ 認識中: 「${interimTranscript}」`
                    : '🎙️ 録音中… クライアントにそのまま話しかけてください（停止で確定）'}
                </span>
              </div>
            )}

            {isOutOfAp ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sticky-yellow/80 border-2 border-ink px-3.5 py-2.5">
                <div className="text-xs sm:text-sm font-black text-ink">
                  {scenario?.nemawashi
                    ? 'ヒアリング時間（AP）を使い切りました！発掘した情報を武器に仲間集め（根回し）へ進みましょう。'
                    : 'ヒアリング時間（AP）を使い切りました！発掘した情報をもとに提案書を作成しましょう。'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    proceedToProposal();
                  }}
                  className="btn-pop px-4 py-2 rounded-xl bg-ink text-sticky-yellow font-black text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  <span>{scenario?.nemawashi ? '🤝 仲間集めへ（根回し）' : '提案書ビルダーへ進む'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-end gap-2">
                {/* 大型マイクボタン */}
                <button
                  type="button"
                  disabled={isResolvingTurn}
                  onClick={() => {
                    sfx.playClick();
                    toggleListening();
                  }}
                  title={
                    speechSupported
                      ? listening
                        ? '音声入力を停止'
                        : 'マイクで話しかける（Web Speech API）'
                      : 'このブラウザは音声認識非対応です'
                  }
                  className={`shrink-0 h-12 w-12 rounded-2xl border-2 border-ink flex items-center justify-center transition shadow-pop-sm ${
                    listening
                      ? 'bg-accent-danger text-white animate-pulse'
                      : speechSupported
                        ? 'bg-sticky-yellow hover:bg-amber-300 text-ink'
                        : 'bg-board-subtle text-ink-muted'
                  }`}
                >
                  {listening ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </button>

                {/* テキスト入力欄 */}
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={draft}
                  disabled={isResolvingTurn}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSubmit();
                    }
                  }}
                  placeholder="🎙️ マイクで話すか、具体的な質問を入力（Enterで送信 / Shift+Enterで改行）"
                  className="flex-1 resize-none rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-bold text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent-primary"
                />

                {/* 送信ボタン */}
                <button
                  type="button"
                  disabled={
                    isResolvingTurn ||
                    (!draft.trim() && !interimTranscript.trim())
                  }
                  onClick={() => void handleSubmit()}
                  className="btn-pop shrink-0 h-12 px-4 sm:px-5 rounded-2xl bg-ink text-sticky-yellow disabled:opacity-40 disabled:cursor-not-allowed font-black text-sm inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">質問する</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 右カラム：ホワイトボード発掘パネル (4 cols) */}
        <div
          data-whiteboard-target="true"
          className="lg:col-span-4 flex flex-col lg:min-h-0 rounded-2xl border-2 border-ink bg-board-surface shadow-card overflow-hidden"
        >
          <div className="shrink-0 px-3.5 py-2.5 bg-board-manila border-b-2 border-ink flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-black text-sm text-ink">
              <ClipboardList className="w-4 h-4" />
              <span>発掘した要件パネル</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white border border-ink font-mono text-xs font-black text-ink">
              {unlockedCount} / {totalPanelCount}
            </span>
          </div>

          <div className="flex-1 lg:min-h-0 overflow-y-auto p-3 space-y-2.5">
            {scenario.panels.map((panel) => {
              const reveal = effectivePanelStates[panel.id] ?? 'locked';
              return (
                <div
                  key={panel.id}
                  data-panel-id={panel.id}
                  className={
                    justUpdatedPanelId === panel.id
                      ? 'ring-4 ring-sticky-yellow rounded-xl transition'
                      : ''
                  }
                >
                  <RequirementPanelCard
                    panel={panel}
                    state={reveal}
                    compact
                  />
                </div>
              );
            })}
          </div>

          <div className="shrink-0 px-3 py-2 bg-board-subtle border-t-2 border-ink/20 text-[11px] font-bold text-ink-muted flex items-start gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              各パネルには厳格な解放条件が設定されています。発掘した証拠はそのまま次の{scenario?.nemawashi ? '「仲間集め（根回し）」「決裁バトル」' : '「提案書ビルダー」「決裁者反論バトル」'}で使えます。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
