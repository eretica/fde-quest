import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ClipboardList,
  Lightbulb,
  Mic,
  MicOff,
  Quote,
  Send,
  Timer,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { getLiveMeetingScenario } from '@/data';
import {
  buildLiveMeetingReview,
  checkAiServerHealth,
  checkBrowserAiAvailability,
  buildHabitRephrases,
  createInitialLiveMeetingState,
  detectPhraseHabits,
  runLiveMeetingRecap,
  runLiveMeetingSilence,
  runLiveMeetingTurn,
  type AiConnectionMode,
  type AiServerHealth,
  type BrowserAiAvailability,
} from '@/engine';
import { useGameStore } from '@/store';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar, TrustDotMeter } from '@/components/common';
import type {
  CharacterProfile,
  CitedMaterialLine,
  Expression,
  LiveMeetingReview,
  LiveMeetingScenario,
  LiveMeetingState,
  MeetingFact,
  MentorWhisper,
  TechLiteracy,
} from '@/types';

const SILENCE_MS = 9000;
/** 入力なしで連続して自動発火する沈黙の上限（相手が延々喋り続けないように） */
const MAX_AUTO_SILENCE_STREAK = 2;

const LITERACY_LABEL: Record<TechLiteracy, string> = {
  low: 'IT用語: かみ砕き推奨',
  medium: 'IT用語: 基本は通じる',
  high: 'IT用語: そのままでOK',
};

const BROWSER_AI_FLAGS = [
  { flag: 'chrome://flags/#prompt-api-for-gemini-nano', value: 'Enabled' },
  { flag: 'chrome://flags/#optimization-guide-on-device-model', value: 'Enabled BypassPerfRequirement' },
] as const;

function BrowserAiGuideModal({
  status,
  detail,
  onClose,
  onUseDemo,
}: {
  status: BrowserAiAvailability;
  detail: string;
  onClose: () => void;
  onUseDemo: () => void;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (text: string) => {
    sfx.playClick();
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopied(text);
        window.setTimeout(() => setCopied(null), 1500);
      })
      .catch(() => undefined);
  };
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ブラウザ内蔵AI 有効化ガイダンス"
    >
      <div className="card-pop bg-board-surface max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-black text-ink">🌐 ブラウザ内蔵AI 有効化ガイダンス</h2>
          <button type="button" onClick={onClose} aria-label="閉じる" className="btn-pop p-1 rounded-lg bg-white">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs font-bold text-ink-muted">
          現在の状態: <span className="text-ink">{status}</span> — {detail}
        </p>
        <ol className="space-y-3 text-sm font-bold text-ink list-none">
          <li>① デスクトップ版 Google Chrome の最新版で開く</li>
          <li className="space-y-2">
            <div>② 以下のフラグを有効にして Chrome を再起動</div>
            {BROWSER_AI_FLAGS.map((f) => (
              <div key={f.flag} className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-white px-2 py-1.5">
                <code className="text-[11px] break-all flex-1 min-w-0">{f.flag}</code>
                <span className="text-[11px]">→ {f.value}</span>
                <button
                  type="button"
                  onClick={() => copy(f.flag)}
                  className="btn-pop px-2 py-0.5 rounded-lg bg-sticky-yellow text-[11px] font-black"
                >
                  {copied === f.flag ? '✅ コピー済み' : '📋 コピー'}
                </button>
              </div>
            ))}
            <p className="text-[11px] text-ink-muted font-medium">
              ※ chrome:// URL はリンクとして開けないため、コピーしてアドレスバーに貼り付けてください。
            </p>
          </li>
          <li>
            ③ もっと高精度で遊ぶなら：リポジトリをクローンして <code>npm run play:stable</code>（⚡ AIサーバー連携）
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onUseDemo();
              }}
              className="btn-pop px-3 py-2 rounded-xl bg-sticky-yellow font-black text-sm"
            >
              ④ まずはこのまま 🧪 デモ応答（AIなし）で試す
            </button>
          </li>
        </ol>
      </div>
    </motion.div>
  );
}

interface Exchange {
  id: string;
  turn: number;
  kind: 'opening' | 'turn' | 'silence' | 'recap';
  playerText: string | null;
  cited: string | null;
  clientText: string;
  expression: Expression;
}

interface CutIn {
  key: string;
  text: string;
  tone: 'good' | 'bad';
}

function toCharacter(scenario: LiveMeetingScenario): CharacterProfile {
  const p = scenario.persona;
  return {
    id: p.id,
    name: p.name,
    title: p.title,
    role: 'sponsor',
    avatarSeed: p.avatarSeed,
    accentColor: p.accentColor,
    personality: p.personality,
  };
}

function MaterialsPane({
  scenario,
  cited,
  onCite,
}: {
  scenario: LiveMeetingScenario;
  cited: CitedMaterialLine | null;
  onCite: (line: CitedMaterialLine) => void;
}) {
  const p = scenario.persona;
  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 rounded-2xl border-2 border-ink bg-board-surface shadow-card overflow-hidden">
      <div className="flex-1 lg:min-h-0 overflow-y-auto p-3 space-y-3">
        <section className="rounded-xl border-2 border-ink bg-sticky-yellow/40 p-2.5 space-y-1.5">
          <div className="text-sm font-black text-ink">📌 商談の前提・ゴール</div>
          <dl className="space-y-1 text-xs font-bold text-ink/90 leading-snug">
            <div>
              <dt className="text-[11px] font-black text-ink-muted">顧客企業</dt>
              <dd>{scenario.companyName}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">相手</dt>
              <dd>
                {p.name}（{p.title}）／ {LITERACY_LABEL[p.techLiteracy]}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">本日の商談ゴール</dt>
              <dd>
                {scenario.closing.requiredTopics.length > 0
                  ? `最後に「${scenario.closing.requiredTopics.map((t) => t.label).join('」「')}」を口頭でまとめて合意する`
                  : '課題を引き出し、口頭で合意をまとめる'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-black text-ink-muted">初期状況</dt>
              <dd>{scenario.summary}</dd>
            </div>
          </dl>
        </section>
        <div className="font-black text-sm text-ink">
          📄 事前共有資料
          <span className="ml-1.5 text-[11px] font-bold text-ink-muted">（行クリックで会話に引用）</span>
        </div>
        {scenario.materials.map((m) => (
          <div key={m.id} className="rounded-xl border-2 border-ink/30 bg-white p-2.5 space-y-1.5">
            <div className="text-xs font-black text-ink">{m.title}</div>
            <ul className="space-y-1">
              {m.lines.map((line) => {
                const active = cited?.lineId === line.id;
                return (
                  <li key={line.id}>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        onCite({ materialId: m.id, lineId: line.id, text: line.text });
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg border text-xs font-bold leading-snug transition ${
                        active
                          ? 'bg-sticky-yellow border-ink text-ink'
                          : 'bg-board-subtle/60 border-transparent hover:border-ink hover:bg-sticky-yellow/50 text-ink/90'
                      }`}
                    >
                      ・{line.text}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function WhiteboardPane({
  scenario,
  state,
  highlightIds,
}: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  highlightIds: string[];
}) {
  const revealed = new Set(state.revealedFactIds);
  const open = scenario.facts.filter((f) => revealed.has(f.id));
  const fog = scenario.facts.filter((f) => !revealed.has(f.id));
  const groups: Array<{ label: string; tone: string; match: (f: MeetingFact) => boolean }> = [
    {
      label: '✅ 開示済みの事実',
      tone: 'bg-sticky-mint/40',
      match: (f) => f.boardColumn === 'fact' || f.boardColumn === 'hypothesis' || f.boardColumn === 'open',
    },
    { label: '💎 潜在ニーズ', tone: 'bg-sticky-yellow/50', match: (f) => f.boardColumn === 'latent_need' },
    {
      label: '🚧 制約・地雷',
      tone: 'bg-sticky-coral/40',
      match: (f) => f.boardColumn === 'constraint' || f.layer === 'landmine',
    },
  ];

  return (
    <div className="space-y-2.5">
      {groups.map((g) => {
        const items = open.filter(g.match);
        return (
          <div key={g.label} className="space-y-1">
            <div className="text-[11px] font-black text-ink-muted">{g.label}</div>
            {items.length === 0 ? (
              <div className="text-[11px] font-bold text-ink-muted/70 px-2">まだありません</div>
            ) : (
              items.map((f) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`rounded-xl border-2 border-ink/40 px-2.5 py-1.5 space-y-0.5 ${g.tone} ${
                    highlightIds.includes(f.id) ? 'ring-4 ring-sticky-yellow border-ink' : ''
                  }`}
                >
                  <div className="text-xs font-black text-ink">
                    <span className="font-mono text-[10px] text-ink-muted mr-1">{f.code}</span>
                    {f.title}
                  </div>
                  <div className="text-[11px] font-bold text-ink/85 leading-snug">{f.content}</div>
                </motion.div>
              ))
            )}
          </div>
        );
      })}

      <div className="space-y-1">
        <div className="text-[11px] font-black text-ink-muted">🌫️ 未確認のモヤ（{fog.length}）</div>
        {fog.map((f) => (
          <div
            key={f.id}
            className="rounded-xl border-2 border-dashed border-ink/30 bg-board-subtle/50 px-2.5 py-1.5 text-[11px] font-bold text-ink-muted"
          >
            ？ {f.fogHint}
          </div>
        ))}
      </div>
    </div>
  );
}

function HabitCheck({ playerUtterances }: { playerUtterances: string[] }) {
  const habits = detectPhraseHabits(playerUtterances);
  const top = habits[0];
  return (
    <div className="space-y-1.5">
      <div className="text-[11px] font-black text-ink-muted">🗣️ 言い回しクセチェック</div>
      {!top ? (
        <div className="text-[11px] font-bold text-ink-muted">今のところ同じ言い回しの連続はありません。</div>
      ) : (
        <>
          <p className="rounded-xl bg-sticky-coral/30 border-2 border-ink/40 px-2.5 py-1.5 text-xs font-bold text-ink">
            同じ言い回しが続いています（例: 『{top.phrase}』×{top.count}回）
          </p>
          {buildHabitRephrases(top).map((o) => (
            <div key={o.style} className="rounded-xl border-2 border-ink/40 bg-sticky-sky/30 px-2.5 py-1.5 space-y-0.5">
              <div className="text-[11px] font-black text-ink">{o.label}</div>
              <p className="text-xs font-bold text-ink/90 leading-snug">{o.text}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

const HINTS_STORAGE_KEY = 'fde-quest-live-show-hints';
const TTS_SPEED_STORAGE_KEY = 'fde-quest-live-tts-speed';
const TTS_SPEEDS = [1, 1.25, 1.5] as const;

function readTtsSpeed(): number {
  try {
    const v = Number(window.localStorage.getItem(TTS_SPEED_STORAGE_KEY));
    return (TTS_SPEEDS as readonly number[]).includes(v) ? v : 1.25;
  } catch {
    return 1.25;
  }
}

function readShowHints(): boolean {
  try {
    return window.localStorage.getItem(HINTS_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

function HintToggle({ showHints, onToggle }: { showHints: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={showHints}
      className="w-full rounded-xl border-2 border-ink/40 bg-white px-2.5 py-1 text-[11px] font-black text-ink hover:bg-sticky-yellow/30"
    >
      🧭 ヒント表示: {showHints ? 'ON（クリックで実戦モード＝非表示）' : 'OFF（実戦モード・クリックで再表示）'}
    </button>
  );
}

function WhisperPane({
  whisper,
  playerUtterances,
  showHints,
  onToggleHints,
}: {
  whisper: MentorWhisper | null;
  playerUtterances: string[];
  showHints: boolean;
  onToggleHints: () => void;
}) {
  if (!whisper) {
    return (
      <div className="space-y-3">
        <HintToggle showHints={showHints} onToggle={onToggleHints} />
        <div className="text-xs font-bold text-ink-muted p-2">
          最初の発話をすると、メンターの囁きがここに届きます。
        </div>
        <HabitCheck playerUtterances={playerUtterances} />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <HintToggle showHints={showHints} onToggle={onToggleHints} />
      <HabitCheck playerUtterances={playerUtterances} />
      <div className="space-y-1">
        <div className="text-[11px] font-black text-ink-muted">👀 今クライアントが受けた印象</div>
        <p className="rounded-xl bg-white border-2 border-ink/30 px-2.5 py-1.5 text-xs font-bold text-ink">
          {whisper.clientImpression}
        </p>
      </div>
      <div className="space-y-1.5">
        <div className="text-[11px] font-black text-ink-muted">🗣️ プロFDEの言い換え幅（2パターン）</div>
        {whisper.rephraseOptions.length === 0 && (
          <div className="text-[11px] font-bold text-ink-muted">（今回は言い換え例なし）</div>
        )}
        {whisper.rephraseOptions.map((o) => (
          <div
            key={o.style}
            className={`rounded-xl border-2 border-ink/40 px-2.5 py-1.5 space-y-0.5 ${
              o.style === 'soft' ? 'bg-sticky-coral/25' : 'bg-sticky-sky/30'
            }`}
          >
            <div className="text-[11px] font-black text-ink">
              {o.style === 'soft' ? '柔らかめ（共感型）' : '構造化（切り分け型）'}
            </div>
            <p className="text-xs font-bold text-ink/90 leading-snug">{o.text}</p>
          </div>
        ))}
      </div>
      {whisper.focusHint && showHints && (
        <details open className="rounded-xl border-2 border-dashed border-ink/40 px-2.5 py-1.5">
          <summary className="cursor-pointer text-[11px] font-black text-ink-muted">
            🧭 次の観点ヒント
          </summary>
          <p className="mt-1.5 rounded-xl bg-sticky-yellow/40 border-2 border-ink/30 px-2.5 py-1.5 text-xs font-bold text-ink">
            {whisper.focusHint}
          </p>
        </details>
      )}
    </div>
  );
}

function ReviewView({
  review,
  scenario,
  onRetry,
  onTitle,
}: {
  review: LiveMeetingReview;
  scenario: LiveMeetingScenario;
  onRetry: () => void;
  onTitle: () => void;
}) {
  const sceneStyle = {
    caught_slip: { icon: '⚡', tone: 'bg-sticky-mint/50' },
    missed_moment: { icon: '🫥', tone: 'bg-sticky-coral/40' },
    agreement_driver: { icon: '🤝', tone: 'bg-sticky-yellow/50' },
  } as const;
  return (
    <div className="flex-1 lg:min-h-0 overflow-y-auto p-3 sm:p-5">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="card-pop bg-board-surface p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-black text-ink-muted">{scenario.title}</div>
            <h2 className="text-2xl sm:text-3xl font-black text-ink">🎯 決定的な3場面レビュー</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-[11px] font-black text-ink-muted">総合スコア</div>
              <div className="text-3xl font-black font-mono text-ink">{review.score}</div>
            </div>
            <div className="h-16 w-16 rounded-2xl border-[3px] border-ink bg-sticky-yellow flex items-center justify-center text-4xl font-black text-ink shadow-pop-sm">
              {review.rank}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs font-black">
          {(
            [
              ['信頼', review.breakdown.trust],
              ['引き出した事実', review.breakdown.facts],
              ['伏線', review.breakdown.slips],
              ['合意', review.breakdown.agreement],
              ['地雷減点', -review.breakdown.landminePenalty],
            ] as const
          ).map(([label, v]) => (
            <div key={label} className="rounded-xl border-2 border-ink/30 bg-white py-1.5">
              <div className="text-[10px] text-ink-muted">{label}</div>
              <div className="font-mono text-base text-ink">{v}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          {review.scenes.map((scene, i) => (
            <div
              key={`${scene.kind}-${i}`}
              className={`rounded-2xl border-2 border-ink p-3.5 space-y-1.5 shadow-card ${sceneStyle[scene.kind].tone}`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-black text-ink">
                <span>
                  {sceneStyle[scene.kind].icon} 場面{i + 1}: {scene.title}
                </span>
                <span className="text-[11px] font-mono text-ink-muted">Turn {scene.turn}</span>
              </div>
              {scene.quote && (
                <p className="text-xs font-bold text-ink/80 border-l-4 border-ink/40 pl-2">「{scene.quote}」</p>
              )}
              <p className="text-xs sm:text-sm font-bold text-accent-danger leading-relaxed">
                ✍️ {scene.commentary}
              </p>
            </div>
          ))}
        </div>

        {review.agreement && (
          <div className="rounded-2xl border-2 border-ink bg-white p-3.5 space-y-1.5 shadow-card">
            <div className="text-sm font-black text-ink">📝 合意メモ一覧</div>
            <ul className="space-y-1">
              {review.agreement.summaryLines.map((line, i) => (
                <li key={i} className="text-xs font-bold text-ink/90">
                  ・{line}
                </li>
              ))}
            </ul>
            {review.agreement.openItems.length > 0 && (
              <div className="text-[11px] font-bold text-ink-muted">
                未整理: {review.agreement.openItems.join(' / ')}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onRetry}
            className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm text-ink"
          >
            🔁 もう一度挑戦
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="btn-pop px-5 py-2.5 rounded-xl bg-ink text-sticky-yellow font-black text-sm"
          >
            タイトルへ戻る
          </button>
        </div>
      </div>
    </div>
  );
}

export function LiveMeetingScreen() {
  const selectedLiveMeetingId = useGameStore((s) => s.selectedLiveMeetingId);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const scenario = selectedLiveMeetingId
    ? getLiveMeetingScenario(selectedLiveMeetingId)
    : undefined;

  if (!scenario) {
    return (
      <div className="p-8 text-center font-black text-ink space-y-3">
        <div>商談シナリオが選択されていません。</div>
        <button type="button" className="btn-pop px-4 py-2 rounded-xl bg-sticky-yellow" onClick={returnToTitle}>
          タイトルへ戻る
        </button>
      </div>
    );
  }
  return <LiveMeetingRoom key={scenario.id} scenario={scenario} />;
}

function LiveMeetingRoom({ scenario }: { scenario: LiveMeetingScenario }) {
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const character = useMemo(() => toCharacter(scenario), [scenario]);

  const [meeting, setMeeting] = useState<LiveMeetingState>(() =>
    createInitialLiveMeetingState(scenario)
  );
  const [exchanges, setExchanges] = useState<Exchange[]>(() => [
    {
      id: 'opening',
      turn: 0,
      kind: 'opening',
      playerText: null,
      cited: null,
      clientText: scenario.openingStatement,
      expression: 'neutral',
    },
  ]);
  const [prevTrust, setPrevTrust] = useState<number>(scenario.initialTrust);
  const [whisper, setWhisper] = useState<MentorWhisper | null>(null);
  const [whisperUnread, setWhisperUnread] = useState(false);
  const [whisperOpen, setWhisperOpen] = useState(false);
  const [leftOpen, setLeftOpen] = useState(false);
  const [highlightIds, setHighlightIds] = useState<string[]>([]);
  const [cutIn, setCutIn] = useState<CutIn | null>(null);
  const [cited, setCited] = useState<CitedMaterialLine | null>(null);
  const [draft, setDraft] = useState('');
  const [usedVoice, setUsedVoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'talk' | 'recap'>('talk');
  const [recapCovered, setRecapCovered] = useState<string[]>([]);
  const [recapObjections, setRecapObjections] = useState<string[]>([]);
  const [stamp, setStamp] = useState(false);
  const [review, setReview] = useState<LiveMeetingReview | null>(null);
  const [minutesOpen, setMinutesOpen] = useState(false);
  const [serverHealth, setServerHealth] = useState<AiServerHealth>({ online: false });
  const [timerKey, setTimerKey] = useState(0);
  const [pending, setPending] = useState<{ text: string; cited: string | null; recap: boolean } | null>(null);
  const [connectionMode, setConnectionMode] = useState<AiConnectionMode>('demo');
  const [browserAi, setBrowserAi] = useState<{ status: BrowserAiAvailability; detail: string }>({
    status: 'unavailable',
    detail: '確認中…',
  });
  const [guideOpen, setGuideOpen] = useState(false);
  const modeChosenRef = useRef(false);
  const [fellBack, setFellBack] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState<number>(readTtsSpeed);
  const tts = useSpeechSynthesis(ttsSpeed);
  const cycleTtsSpeed = useCallback(() => {
    setTtsSpeed((cur) => {
      const next = TTS_SPEEDS[(TTS_SPEEDS.indexOf(cur as (typeof TTS_SPEEDS)[number]) + 1) % TTS_SPEEDS.length] ?? 1.25;
      try {
        window.localStorage.setItem(TTS_SPEED_STORAGE_KEY, String(next));
      } catch {
        /* localStorage 不可でもセッション内では切替可能 */
      }
      return next;
    });
  }, []);
  const [showHints, setShowHints] = useState<boolean>(readShowHints);
  const toggleHints = useCallback(() => {
    setShowHints((v) => {
      try {
        window.localStorage.setItem(HINTS_STORAGE_KEY, String(!v));
      } catch {
        /* localStorage 不可でもセッション内では切替可能 */
      }
      return !v;
    });
  }, []);

  const meetingRef = useRef(meeting);
  meetingRef.current = meeting;
  const silenceStreakRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const connectionModeRef = useRef(connectionMode);
  connectionModeRef.current = connectionMode;

  // 初期モード自動選択: サーバーオンライン → server / オフライン+ブラウザ内蔵AI可 → browser_ai / どちらも不可 → demo
  useEffect(() => {
    let active = true;
    Promise.all([checkAiServerHealth(), checkBrowserAiAvailability()]).then(([h, b]) => {
      if (!active) return;
      setServerHealth(h);
      setBrowserAi(b);
      if (modeChosenRef.current) return;
      if (h.online) setConnectionMode('server');
      else if (b.status === 'available') setConnectionMode('browser_ai');
      else {
        setConnectionMode('demo');
        setGuideOpen(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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
      setUsedVoice(true);
    }, []),
  });

  // マイク録音開始時は読み上げを止める（自分の声と被らないように）
  const { cancel: cancelTts, speak: speakTts } = tts;
  useEffect(() => {
    if (listening) cancelTts();
  }, [listening, cancelTts]);

  const speakClient = useCallback(
    (text: string, expression: Expression, trust: number) =>
      speakTts(text, { seed: scenario.persona.avatarSeed, expression, trust }),
    [speakTts, scenario.persona.avatarSeed]
  );

  const showCutIn = useCallback((text: string, tone: 'good' | 'bad') => {
    const key = `cut-${Date.now()}`;
    setCutIn({ key, text, tone });
    window.setTimeout(() => setCutIn((cur) => (cur?.key === key ? null : cur)), 1700);
  }, []);

  const pushWhisper = useCallback((w: MentorWhisper) => {
    setWhisper(w);
    setWhisperUnread(true);
  }, []);
  useEffect(() => {
    if (whisperOpen) setWhisperUnread(false);
  }, [whisperOpen, whisper]);

  // ---- 沈黙タイマー ---------------------------------------------------------
  const latest = exchanges[exchanges.length - 1];
  const atTurnLimit = meeting.status === 'ended' || meeting.turn >= scenario.maxTurns;
  const silenceArmed =
    mode === 'talk' &&
    !review &&
    !stamp &&
    meeting.status === 'active' &&
    meeting.turn >= 1 &&
    !atTurnLimit &&
    !busy &&
    !listening &&
    !draft.trim() &&
    !interimTranscript &&
    silenceStreakRef.current < MAX_AUTO_SILENCE_STREAK;

  // 送信後・応答完了後に入力欄へフォーカスを戻す
  useEffect(() => {
    if (busy || listening || review || stamp) return;
    const t = window.setTimeout(() => textareaRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [busy, listening, review, stamp, mode]);

  const fireSilence = useCallback(async () => {
    const current = meetingRef.current;
    setBusy(true);
    try {
      const out = await runLiveMeetingSilence({
        scenario,
        state: current,
        connectionMode: connectionModeRef.current,
      });
      setFellBack(connectionModeRef.current !== 'demo' && out.source === 'offline');
      silenceStreakRef.current += 1;
      setPrevTrust(current.trust);
      setMeeting(out.state);
      setExchanges((prev) => [
        ...prev,
        {
          id: `sil-${out.state.events.length}`,
          turn: out.state.turn,
          kind: 'silence',
          playerText: null,
          cited: null,
          clientText: out.result.text,
          expression: 'neutral',
        },
      ]);
      sfx.playPanelHint();
      speakClient(out.result.text, 'neutral', out.state.trust);
    } finally {
      setBusy(false);
      setTimerKey((k) => k + 1);
    }
  }, [scenario, speakClient]);

  useEffect(() => {
    if (!silenceArmed) return;
    const t = window.setTimeout(() => void fireSilence(), SILENCE_MS);
    return () => window.clearTimeout(t);
  }, [silenceArmed, timerKey, meeting.turn, meeting.silenceCount, fireSilence]);

  // ---- 通常ターン / リキャップ送信 -------------------------------------------
  const handleSend = useCallback(async () => {
    const text = `${draft}${interimTranscript ? ` ${interimTranscript}` : ''}`.trim();
    if (!text || busy) return;
    if (listening) stopListening();
    sfx.playClick();
    const inputMode: 'voice' | 'free_text' = usedVoice ? 'voice' : 'free_text';
    const citation = cited;
    const before = meetingRef.current;
    setDraft('');
    setUsedVoice(false);
    setCited(null);
    silenceStreakRef.current = 0;
    cancelTts();
    setPending({ text, cited: citation?.text ?? null, recap: mode === 'recap' });
    setBusy(true);
    try {
      if (mode === 'recap') {
        const out = await runLiveMeetingRecap({
          scenario,
          state: before,
          recapText: text,
          inputMode,
          connectionMode: connectionModeRef.current,
        });
        setFellBack(connectionModeRef.current !== 'demo' && out.source === 'offline');
        speakClient(out.result.clientReply, out.expression, out.state.trust);
        setPrevTrust(before.trust);
        setMeeting(out.state);
        setRecapCovered(out.result.coveredTopicIds);
        setRecapObjections(out.result.agreed ? [] : out.result.objectionPoints);
        setExchanges((prev) => [
          ...prev,
          {
            id: `recap-${out.state.turn}`,
            turn: out.state.turn,
            kind: 'recap',
            playerText: text,
            cited: null,
            clientText: out.result.clientReply,
            expression: out.expression,
          },
        ]);
        if (out.result.agreed) {
          sfx.playStamp();
          setStamp(true);
          window.setTimeout(() => {
            setStamp(false);
            setReview(buildLiveMeetingReview(out.state, scenario));
          }, 1900);
        } else {
          sfx.playBadHit();
          showCutIn(
            out.result.violatedPromises.length > 0 ? '⚠️ 未確認の約束に異議あり！' : '📝 論点がまだ足りない…',
            'bad'
          );
        }
        return;
      }

      const out = await runLiveMeetingTurn({
        scenario,
        state: before,
        utterance: text,
        inputMode,
        citedMaterialLine: citation,
        connectionMode: connectionModeRef.current,
      });
      setFellBack(connectionModeRef.current !== 'demo' && out.source === 'offline');
      speakClient(out.clientDialogue, out.expression, out.state.trust);
      setPrevTrust(before.trust);
      setMeeting(out.state);
      setExchanges((prev) => [
        ...prev,
        {
          id: out.event.id,
          turn: out.event.turn,
          kind: 'turn',
          playerText: text,
          cited: citation?.text ?? null,
          clientText: out.clientDialogue,
          expression: out.expression,
        },
      ]);
      pushWhisper(out.mentorWhisper);
      if (out.source === 'llm') setServerHealth((h) => ({ ...h, online: true }));

      const ev = out.event;
      const newlyOpened = scenario.facts.filter((f) => ev.revealedFactIds.includes(f.id));
      setHighlightIds(newlyOpened.map((f) => f.id));
      window.setTimeout(() => setHighlightIds([]), 2400);

      if (ev.recoveredSlipIds.length > 0) {
        sfx.playPanelFanfare();
        showCutIn('⚡ 伏線回収！', 'good');
      } else if (out.classification.intents.includes('use_heavy_jargon') || ev.landmineIds.length > 0) {
        sfx.playBadHit();
        showCutIn(
          out.classification.intents.includes('use_heavy_jargon')
            ? '⚠️ 専門用語で戸惑い…'
            : '⚠️ 地雷を踏んだ…',
          'bad'
        );
      } else if (newlyOpened.length > 0) {
        sfx.playPanelUnlock();
      } else {
        sfx.playCardImpact();
      }
    } finally {
      setPending(null);
      setBusy(false);
      setTimerKey((k) => k + 1);
    }
  }, [
    draft,
    interimTranscript,
    busy,
    listening,
    stopListening,
    usedVoice,
    cited,
    mode,
    scenario,
    showCutIn,
    pushWhisper,
    cancelTts,
    speakClient,
  ]);

  const handleWait = () => {
    if (busy || atTurnLimit || mode !== 'talk' || meeting.turn < 1) return;
    sfx.playClick();
    void fireSilence();
  };

  const handleCite = (line: CitedMaterialLine) => {
    setCited(line);
    textareaRef.current?.focus();
  };

  const handleRetry = () => {
    sfx.playClick();
    const fresh = createInitialLiveMeetingState(scenario);
    setMeeting(fresh);
    setPrevTrust(fresh.trust);
    setExchanges([
      {
        id: 'opening',
        turn: 0,
        kind: 'opening',
        playerText: null,
        cited: null,
        clientText: scenario.openingStatement,
        expression: 'neutral',
      },
    ]);
    setWhisper(null);
    setWhisperUnread(false);
    setWhisperOpen(false);
    setHighlightIds([]);
    setCited(null);
    setDraft('');
    setMode('talk');
    setRecapCovered([]);
    setRecapObjections([]);
    setReview(null);
    setStamp(false);
    setPending(null);
    setFellBack(false);
    cancelTts();
    silenceStreakRef.current = 0;
    setTimerKey((k) => k + 1);
  };

  const handleToTitle = () => {
    sfx.playClick();
    cancelTts();
    returnToTitle();
  };

  const openSlips = meeting.slips
    .filter((s) => s.status === 'open')
    .map((rec) => {
      const slip = scenario.slips.find((x) => x.id === rec.slipId);
      if (!slip) return null;
      const remaining = Math.max(0, slip.recoveryWindowTurns - (meeting.turn - rec.firedAtTurn));
      return { slip, remaining, total: slip.recoveryWindowTurns };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const minutesCount = exchanges.filter((e) => e.kind !== 'opening').length;
  const canSend = (draft.trim() || interimTranscript.trim()) && !busy && !(mode === 'talk' && atTurnLimit);
  const trustLow = meeting.trust <= 30;
  const playerUtterances = meeting.events.filter((e) => e.kind === 'turn').map((e) => e.utterance);

  return (
    <div className="relative flex flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* カットインフラッシュ */}
      <AnimatePresence>
        {cutIn && (
          <motion.div
            key={cutIn.key}
            initial={{ opacity: 0, scale: 0.7, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.08, y: -24 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
          >
            <div
              className={`px-6 py-2.5 rounded-2xl border-2 border-ink shadow-pop font-black text-lg sm:text-xl ${
                cutIn.tone === 'bad' ? 'bg-accent-danger text-white' : 'bg-sticky-yellow text-ink'
              }`}
            >
              {cutIn.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 合意メモ確定スタンプ */}
      <AnimatePresence>
        {stamp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 2.4, rotate: -16, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
              className="px-8 py-4 rounded-3xl border-[6px] border-accent-danger bg-white text-accent-danger text-3xl sm:text-5xl font-black shadow-pop"
            >
              🤝 合意メモ確定！
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 上部バー */}
      <div className="shrink-0 bg-board-manila/95 border-b-2 border-ink px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ink text-sticky-yellow border-2 border-ink text-xs font-black shrink-0">
            🎙️ AIライブ商談ルーム（独立MVP）
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border-2 border-ink text-xs font-extrabold ${
              serverHealth.online ? 'bg-sticky-mint text-ink' : 'bg-sticky-coral/60 text-ink'
            }`}
            title={serverHealth.online ? 'AIサーバーに接続できます' : 'AIサーバー未起動（npm run play:stable で起動）'}
          >
            {serverHealth.online ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-accent-success" />
                AIサーバー稼働中{serverHealth.engine ? ` (${serverHealth.engine})` : ''}
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-accent-danger" />
                AIサーバー未起動
              </>
            )}
          </span>
          <div className="inline-flex rounded-xl border-2 border-ink overflow-hidden text-xs font-black">
            {(
              [
                { id: 'server', label: '⚡ AIサーバー連携', on: 'bg-sticky-mint' },
                { id: 'browser_ai', label: '🌐 ブラウザ内蔵AI', on: 'bg-sticky-sky' },
                { id: 'demo', label: '🧪 デモ応答（AIなし）', on: 'bg-sticky-yellow' },
              ] as const
            ).map((m, i) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={connectionMode === m.id}
                onClick={() => {
                  sfx.playClick();
                  modeChosenRef.current = true;
                  setConnectionMode(m.id);
                  setFellBack(false);
                  if (m.id === 'browser_ai' && browserAi.status !== 'available') setGuideOpen(true);
                }}
                className={`px-2.5 py-1 ${i > 0 ? 'border-l-2 border-ink' : ''} ${
                  connectionMode === m.id ? `${m.on} text-ink` : 'bg-white text-ink-muted'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setGuideOpen(true);
            }}
            className="btn-pop px-2.5 py-1 rounded-xl bg-white font-black text-xs text-ink"
          >
            ❓ ガイド
          </button>
          <button
            type="button"
            disabled={!tts.supported}
            onClick={() => {
              sfx.playClick();
              tts.toggleEnabled();
            }}
            title={tts.supported ? undefined : 'このブラウザは音声読み上げ非対応です'}
            className="btn-pop px-2.5 py-1 rounded-xl bg-white font-black text-xs text-ink disabled:opacity-40"
          >
            🔊 音声 {tts.supported && tts.enabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            disabled={!tts.supported}
            onClick={() => {
              sfx.playClick();
              cycleTtsSpeed();
            }}
            title="読み上げ速度（クリックで 1.0x → 1.25x → 1.5x）"
            aria-label={`読み上げ速度 ${ttsSpeed}倍`}
            className="btn-pop px-2.5 py-1 rounded-xl bg-white font-black text-xs text-ink font-mono disabled:opacity-40"
          >
            {ttsSpeed.toFixed(ttsSpeed === 1.25 ? 2 : 1)}x
          </button>
          {tts.speaking && (
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                tts.cancel();
              }}
              className="btn-pop px-2.5 py-1 rounded-xl bg-accent-danger text-white font-black text-xs"
            >
              ⏹ 停止
            </button>
          )}
          <span className="hidden xl:inline text-xs font-extrabold text-ink-muted truncate">
            {scenario.companyName}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setMinutesOpen((v) => !v);
            }}
            className="btn-pop px-2.5 py-1.5 rounded-xl bg-white font-black text-xs text-ink"
          >
            📜 議事録 ({minutesCount}往復)
          </button>
          {!review && mode === 'talk' && (
            <button
              type="button"
              disabled={busy || meeting.turn < 1}
              onClick={() => {
                sfx.playClick();
                setMode('recap');
              }}
              className="btn-pop px-3 py-1.5 rounded-xl bg-sticky-yellow font-black text-xs sm:text-sm text-ink inline-flex items-center gap-1.5 disabled:opacity-40"
              title={meeting.turn < 1 ? '少し話を聞いてから締めましょう' : undefined}
            >
              <span>📝 今日の整理・合意へ進む</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {!review && mode === 'recap' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                sfx.playClick();
                setMode('talk');
              }}
              className="btn-pop px-3 py-1.5 rounded-xl bg-sticky-sky font-black text-xs sm:text-sm text-ink"
            >
              ↩ 商談に戻る
            </button>
          )}
          <button
            type="button"
            onClick={handleToTitle}
            className="btn-pop px-2.5 py-1.5 rounded-xl bg-board-subtle font-black text-xs text-ink"
          >
            案件ボードへ戻る
          </button>
        </div>
      </div>

      {fellBack && (
        <div className="shrink-0 px-4 py-1 bg-sticky-coral/40 border-b border-ink/40 text-[11px] font-bold text-ink">
          {connectionMode === 'server' ? (
            <>
              AIサーバー未接続のためデモ応答で返しました（<code>npm run play:stable</code> で起動
              {browserAi.status === 'available' ? '、または「🌐 ブラウザ内蔵AI」に切替' : ''}）
            </>
          ) : (
            'ブラウザ内蔵AIの生成に失敗したためデモ応答で返しました'
          )}
        </div>
      )}

      <AnimatePresence>
        {guideOpen && (
          <BrowserAiGuideModal
            status={browserAi.status}
            detail={browserAi.detail}
            onClose={() => setGuideOpen(false)}
            onUseDemo={() => {
              modeChosenRef.current = true;
              setConnectionMode('demo');
              setFellBack(false);
              setGuideOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {review ? (
        <ReviewView review={review} scenario={scenario} onRetry={handleRetry} onTitle={handleToTitle} />
      ) : (
        <div className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 sm:p-4 max-w-[1680px] w-full mx-auto">
          {/* 左ペイン：前提・事前共有資料 */}
          <div className="lg:col-span-3 flex flex-col lg:min-h-0 gap-2">
            <button
              type="button"
              aria-expanded={leftOpen}
              onClick={() => {
                sfx.playClick();
                setLeftOpen((v) => !v);
              }}
              className="lg:hidden btn-pop px-3 py-2 rounded-xl bg-board-manila font-black text-sm text-ink"
            >
              📌 前提・事前資料を{leftOpen ? '閉じる' : '開く'}
            </button>
            <div className={`${leftOpen ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-1 lg:min-h-0 max-h-[60vh] lg:max-h-none`}>
              <MaterialsPane scenario={scenario} cited={cited} onCite={handleCite} />
            </div>
          </div>

          {/* 中央ペイン：今の一往復 */}
          <div className="lg:col-span-5 flex flex-col lg:min-h-0 gap-2.5">
            {/* クライアントヘッダー */}
            <div className="shrink-0 rounded-2xl border-2 border-ink bg-board-surface shadow-card p-3 flex items-center gap-3">
              <CharacterAvatar character={character} expression={latest?.expression ?? 'neutral'} size="lg" speaking={busy} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-black text-ink">{scenario.persona.name}</span>
                  <span className="text-xs font-bold text-ink-muted">{scenario.persona.title}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-sticky-sky/60 border border-ink/40 text-[11px] font-black text-ink">
                    {LITERACY_LABEL[scenario.persona.techLiteracy]}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-ink/30 text-[11px] font-mono font-black text-ink-muted">
                    往復 {meeting.turn}/{scenario.maxTurns}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black text-ink-muted shrink-0">信頼</span>
                  <TrustDotMeter
                    value={meeting.trust}
                    previousValue={prevTrust}
                    animateKey={meeting.events.length}
                    compact
                  />
                  <span className={`text-xs font-mono font-black ${trustLow ? 'text-accent-danger' : 'text-ink'}`}>
                    {meeting.trust}
                  </span>
                </div>
              </div>
            </div>

            {/* 今の一往復 */}
            <div className="flex-1 lg:min-h-0 overflow-y-auto rounded-2xl border-2 border-ink bg-board-surface p-3 sm:p-4 space-y-3 shadow-card">
              {(pending ?? latest?.playerText) && (
                <div className="flex justify-end">
                  <div className="max-w-[90%] rounded-2xl rounded-tr-sm border-2 border-ink bg-sticky-sky/50 px-4 py-2.5 space-y-1">
                    <div className="text-[11px] font-black text-ink-muted">
                      {(pending ? pending.recap : latest?.kind === 'recap') ? 'あなたのまとめ' : 'あなた（FDE）'}
                    </div>
                    {(pending ? pending.cited : latest?.cited) && (
                      <div className="text-[11px] font-bold text-ink/70 inline-flex items-center gap-1">
                        <Quote className="w-3 h-3" />
                        引用: {pending ? pending.cited : latest?.cited}
                      </div>
                    )}
                    <p className="text-sm sm:text-base font-bold text-ink leading-relaxed whitespace-pre-wrap">
                      {pending ? pending.text : latest?.playerText}
                    </p>
                  </div>
                </div>
              )}
              {!pending && latest?.kind === 'silence' && (
                <div className="text-center text-[11px] font-black text-ink-muted">…（沈黙）…</div>
              )}
              <div className="rounded-2xl rounded-tl-sm border-[3px] border-ink bg-white px-4 py-3.5 space-y-1.5 shadow-pop-sm">
                <div className="text-xs font-black text-ink">{scenario.persona.name}</div>
                {busy ? (
                  <div className="flex items-center gap-2 text-sm font-black text-ink-muted">
                    <span className="inline-flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-ink animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-ink animate-bounce" style={{ animationDelay: '120ms' }} />
                      <span className="w-2 h-2 rounded-full bg-ink animate-bounce" style={{ animationDelay: '240ms' }} />
                    </span>
                    {pending ? `${scenario.persona.name}が返答を考えています…` : '考えています…'}
                  </div>
                ) : (
                  <p className="text-base sm:text-lg font-bold text-ink leading-relaxed whitespace-pre-wrap">
                    「{latest?.clientText}」
                  </p>
                )}
              </div>

              {/* ポロッと伏線カード */}
              <AnimatePresence>
                {mode === 'talk' &&
                  openSlips.map(({ slip, remaining, total }) => (
                    <motion.button
                      key={slip.id}
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, boxShadow: ['0 0 0px #facc15', '0 0 18px #facc15', '0 0 0px #facc15'] }}
                      transition={{ boxShadow: { repeat: Infinity, duration: 1.8 } }}
                      exit={{ opacity: 0 }}
                      onClick={() => {
                        sfx.playClick();
                        handleCite({ lineId: `slip:${slip.id}`, text: slip.text });
                      }}
                      className="w-full text-left rounded-2xl border-[3px] border-ink bg-sticky-yellow px-3.5 py-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-black text-ink">
                        <span>✨ ポロッと一言（クリックで引用して掘り下げ）</span>
                        <span className="font-mono">回収猶予 あと{remaining}往復</span>
                      </div>
                      <p className="text-sm font-bold text-ink">「{slip.text}」</p>
                      <div className="flex gap-1">
                        {Array.from({ length: total }).map((_, i) => (
                          <span
                            key={i}
                            className={`h-2 flex-1 rounded-full border border-ink ${i < remaining ? 'bg-ink' : 'bg-white/60'}`}
                          />
                        ))}
                      </div>
                    </motion.button>
                  ))}
              </AnimatePresence>

              {/* 締めモードの観点チップ */}
              {mode === 'recap' && (
                <div className="rounded-2xl border-2 border-dashed border-ink bg-sticky-yellow/30 p-3 space-y-2">
                  <div className="text-sm font-black text-ink">📝 口頭リキャップ合意：4観点でまとめて伝えよう</div>
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.closing.requiredTopics.map((t) => (
                      <span
                        key={t.id}
                        title={t.description}
                        className={`px-2.5 py-1 rounded-full border-2 border-ink text-xs font-black ${
                          recapCovered.includes(t.id) ? 'bg-sticky-mint' : 'bg-white'
                        }`}
                      >
                        {recapCovered.includes(t.id) ? '✓ ' : ''}
                        {t.label}
                      </span>
                    ))}
                  </div>
                  {recapObjections.length > 0 && (
                    <ul className="text-xs font-bold text-accent-danger space-y-0.5">
                      {recapObjections.map((o, i) => (
                        <li key={i}>・{o}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* 入力ドック */}
            <div className="shrink-0 rounded-2xl border-2 border-ink bg-board-manila p-3 space-y-2 shadow-card">
              {silenceArmed && (
                <div className="flex items-center gap-2">
                  <Timer className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                  <div className="flex-1 h-1 rounded-full bg-ink/10 overflow-hidden">
                    <motion.div
                      key={timerKey}
                      className="h-full bg-ink/40"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: SILENCE_MS / 1000, ease: 'linear' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleWait}
                    className="px-2 py-0.5 rounded-full bg-white border border-ink/50 text-[11px] font-extrabold text-ink hover:bg-sticky-yellow"
                  >
                    ⏱️ 黙って待つ
                  </button>
                </div>
              )}
              {mode === 'talk' && !silenceArmed && !busy && meeting.turn >= 1 && !atTurnLimit && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleWait}
                    className="px-2 py-0.5 rounded-full bg-white border border-ink/50 text-[11px] font-extrabold text-ink hover:bg-sticky-yellow"
                  >
                    ⏱️ 黙って待つ
                  </button>
                </div>
              )}

              {cited && (
                <div className="inline-flex items-center gap-1.5 max-w-full px-2.5 py-1 rounded-full bg-sticky-yellow border-2 border-ink text-xs font-black text-ink">
                  <span className="truncate">📄 引用: {cited.text}</span>
                  <button type="button" aria-label="引用を外す" onClick={() => setCited(null)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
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
                    {interimTranscript ? `🎙️ 認識中: 「${interimTranscript}」` : '🎙️ 録音中… 話しかけてください'}
                  </span>
                </div>
              )}
              {mode === 'talk' && atTurnLimit && (
                <div className="rounded-xl bg-sticky-yellow/80 border-2 border-ink px-3 py-2 text-xs font-black text-ink">
                  商談時間いっぱいです。「📝 今日の整理・合意へ進む」で口頭リキャップに入りましょう。
                </div>
              )}

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    sfx.playClick();
                    cancelTts();
                    toggleListening();
                  }}
                  title={speechSupported ? (listening ? '音声入力を停止' : 'マイクで話しかける') : 'このブラウザは音声認識非対応です'}
                  className={`shrink-0 h-14 w-14 rounded-2xl border-2 border-ink flex items-center justify-center transition shadow-pop-sm ${
                    listening
                      ? 'bg-accent-danger text-white animate-pulse'
                      : speechSupported
                        ? 'bg-sticky-yellow hover:bg-amber-300 text-ink'
                        : 'bg-board-subtle text-ink-muted'
                  }`}
                >
                  {listening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </button>
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={draft}
                  disabled={busy || (mode === 'talk' && atTurnLimit)}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setUsedVoice(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder={
                    mode === 'recap'
                      ? '主課題・初期スコープ・未確認事項・次の一歩を、口頭でまとめるように入力（Enterで送信）'
                      : '🎙️ マイクで話すか入力（Enterで送信 / Shift+Enterで改行）'
                  }
                  className="flex-1 resize-none rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-bold text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-accent-primary"
                />
                <button
                  type="button"
                  disabled={!canSend}
                  onClick={() => void handleSend()}
                  className="btn-pop shrink-0 h-14 px-4 rounded-2xl bg-ink text-sticky-yellow disabled:opacity-40 disabled:cursor-not-allowed font-black text-sm inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{mode === 'recap' ? '合意を提案' : '話す'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 右ペイン：ホワイトボード常時表示 ＋ メンター囁きアコーディオン */}
          <div className="lg:col-span-4 flex flex-col min-h-[320px] lg:min-h-0 rounded-2xl border-2 border-ink bg-board-surface shadow-card overflow-hidden">
            <div className="shrink-0 px-3 py-2 border-b-2 border-ink bg-board-manila font-black text-sm text-ink inline-flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4" />
              📋 ライブホワイトボード
            </div>
            <div data-whiteboard-target="true" className="flex-1 min-h-0 overflow-y-auto p-3">
              <WhiteboardPane scenario={scenario} state={meeting} highlightIds={highlightIds} />
            </div>
            <div className="shrink-0 border-t-2 border-ink flex flex-col min-h-0">
              <button
                type="button"
                aria-expanded={whisperOpen}
                onClick={() => {
                  sfx.playClick();
                  setWhisperOpen((v) => !v);
                  setWhisperUnread(false);
                }}
                className="relative shrink-0 w-full px-3 py-2 bg-board-manila hover:bg-white/60 text-sm font-black text-ink inline-flex items-center gap-1.5"
              >
                <Lightbulb className="w-4 h-4" />
                💡 メンター囁き（印象・言い換え・クセ補正・ヒント）
                <span className="ml-auto text-xs">{whisperOpen ? '▼' : '▲'}</span>
                {whisperUnread && !whisperOpen && (
                  <span className="absolute top-1.5 right-7 h-2.5 w-2.5 rounded-full bg-accent-danger border border-white" />
                )}
              </button>
              {whisperOpen && (
                <div className="max-h-[44%] lg:max-h-[44vh] overflow-y-auto p-3 border-t-2 border-ink/30">
                  <WhisperPane
                    whisper={whisper}
                    playerUtterances={playerUtterances}
                    showHints={showHints}
                    onToggleHints={toggleHints}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 議事録ドロワー */}
      <AnimatePresence>
        {minutesOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-ink/30"
              onClick={() => setMinutesOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[420px] bg-board-surface border-l-2 border-ink shadow-pop flex flex-col"
            >
              <div className="shrink-0 px-4 py-3 border-b-2 border-ink bg-board-manila flex items-center justify-between">
                <span className="font-black text-sm text-ink">📜 議事録（{minutesCount}往復）</span>
                <button type="button" aria-label="閉じる" onClick={() => setMinutesOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
                {exchanges.map((e) => (
                  <div key={e.id} className="space-y-1.5">
                    <div className="text-[10px] font-mono font-black text-ink-muted">
                      {e.kind === 'opening' ? '冒頭' : `Turn ${e.turn}${e.kind === 'silence' ? '（沈黙）' : e.kind === 'recap' ? '（リキャップ）' : ''}`}
                    </div>
                    {e.playerText && (
                      <div className="rounded-xl border-2 border-ink/30 bg-sticky-sky/40 px-2.5 py-1.5 text-xs font-bold text-ink">
                        <span className="font-black">あなた: </span>
                        {e.cited && <span className="text-ink/60">[引用: {e.cited}] </span>}
                        {e.playerText}
                      </div>
                    )}
                    <div className="rounded-xl border-2 border-ink/30 bg-white px-2.5 py-1.5 text-xs font-bold text-ink whitespace-pre-wrap">
                      <span className="font-black">{scenario.persona.name}: </span>
                      {e.clientText}
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
