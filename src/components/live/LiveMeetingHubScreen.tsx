import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mic, ShieldCheck } from 'lucide-react';
import { APP_META } from '@/config/appMeta';
import { LIVE_MEETING_SCENARIOS } from '@/data/liveMeetings';
import { useProgressStore } from '@/store';
import { sfx } from '@/audio/sfx';
import { navigate } from '@/routing/hashRoute';
import { resolveLearningPolicy, resolvePersonaBehavior } from '@/engine/liveMeetingPolicy';
import { GlossaryText, ResponsiveDisclosure } from '@/components/common';
import { checkAiServerHealth, checkBrowserAiAvailability, type BrowserAiAvailability } from '@/engine';
import { detectBrowser } from '@/engine/browserDetect';
import { BrowserAiGuideModal } from './BrowserAiGuideModal';
import { FdeDiagnosisModal } from './FdeDiagnosisModal';
import type { LiveMeetingScenario, ResultRank } from '@/types';

const RANK_STYLE: Record<ResultRank, string> = {
  S: 'bg-sticky-yellow',
  A: 'bg-sticky-mint',
  B: 'bg-sticky-sky',
  C: 'bg-sticky-coral',
  F: 'bg-sticky-rose',
};

/** 難易度（1〜3）を、ステージ番号・ターン数・合格論点数・人格/学習プリセットから導出する純関数 */
export function deriveLiveDifficulty(scenario: LiveMeetingScenario): 1 | 2 | 3 {
  const persona = resolvePersonaBehavior(scenario);
  const learning = resolveLearningPolicy(scenario);
  let score = scenario.stage.number - 1;
  if (scenario.closing.passTopicCount >= 4) score += 1;
  if (scenario.maxTurns <= 12) score += 1;
  if (persona.answerStyle !== 'structured') score += 1;
  if (!persona.leadsWhenLost) score += 1;
  if (learning.classification === 'broad') score -= 1;
  if (learning.vagueQuestionPenalty === 0) score -= 1;
  if (score <= 1) return 1;
  if (score <= 3) return 2;
  return 3;
}

/** 同一セッションで自動ガイドを閉じたら再表示しない（ヘッダーのボタンからはいつでも再オープン可） */
const AI_GUIDE_DISMISSED_KEY = 'fde.live.aiGuideDismissed';

function readGuideDismissed(): boolean {
  try {
    return sessionStorage.getItem(AI_GUIDE_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeGuideDismissed(): void {
  try {
    sessionStorage.setItem(AI_GUIDE_DISMISSED_KEY, '1');
  } catch {
    /* sessionStorage 不可の環境では無視 */
  }
}

const DIFFICULTY_LABEL: Record<1 | 2 | 3, string> = { 1: 'やさしい', 2: 'ふつう', 3: 'むずかしい' };

const ARCH_BLOCKS: {
  no: string;
  title: string;
  llm: string;
  llmUsed: boolean;
  role: string;
  safety: string;
  tone: string;
}[] = [
  {
    no: '①',
    title: '入力正規化・意図抽出',
    llm: 'LLM: 補助のみ',
    llmUsed: true,
    role: '発話を正規化し、質問・提案などの意図を取り出す。',
    safety: '分類が曖昧でも決定論ルールにフォールバックする。',
    tone: 'bg-sticky-sky',
  },
  {
    no: '②',
    title: '決定論Director判定',
    llm: 'LLM: 使わない',
    llmUsed: false,
    role: '信頼度・開示してよい事実・地雷を決める「正本」。',
    safety: '同じ入力なら同じ結果。テストと検証で再現できる。',
    tone: 'bg-sticky-mint',
  },
  {
    no: '③',
    title: '演技LLM＋漏洩ガード',
    llm: 'LLM: 言い回しだけ',
    llmUsed: true,
    role: '許可済みの事実だけを渡し、相手役の台詞に仕上げる。',
    safety: '10文字一致の漏洩ガードと、語り漏れの決定論補足。',
    tone: 'bg-sticky-yellow',
  },
  {
    no: '④',
    title: '音声合成',
    llm: 'LLM: 使わない',
    llmUsed: false,
    role: '確定した台詞を読み上げる（VOICEVOX / ブラウザ音声）。',
    safety: '台詞は③の検査後のテキストのみ。状態は変えない。',
    tone: 'bg-sticky-coral',
  },
];

function ArchitectureDiagram() {
  return (
    <ResponsiveDisclosure
      alwaysOpenQuery="(min-width: 768px)"
      className="card-pop min-w-0 bg-board-surface p-3 sm:p-5"
      title={
        <h2 className="text-sm sm:text-lg font-black text-ink inline-flex items-center gap-2 leading-snug">
          <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          このAIモードの3層アーキテクチャ
        </h2>
      }
      closedPreview={<span>状態の正本は常に決定論Director。LLMは言い回しだけ。</span>}
    >
      <div className="space-y-3">
      <ol className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-3">
        {ARCH_BLOCKS.map((b, i) => (
          <li key={b.no} className="relative flex min-w-0 flex-col">
            <div className={`flex-1 rounded-xl border-2 border-ink shadow-pop-sm p-3 space-y-1.5 ${b.tone}`}>
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-ink text-sticky-yellow font-mono text-[11px] font-black">{b.no}</span>
                <span className="text-sm font-black text-ink leading-tight">{b.title}</span>
              </div>
              <span
                className={`inline-block px-2 py-0.5 rounded-full border-2 border-ink text-[10px] font-black text-ink ${
                  b.llmUsed ? 'bg-board-surface' : 'bg-board-manila'
                }`}
              >
                {b.llm}
              </span>
              <p className="text-[11px] font-bold text-ink leading-snug">
                <span className="font-black">役割: </span>
                {b.role}
              </p>
              <p className="text-[11px] font-bold text-ink leading-snug">
                <span className="font-black">安全: </span>
                {b.safety}
              </p>
            </div>
            {i < ARCH_BLOCKS.length - 1 && (
              <span aria-hidden className="text-center text-ink font-black text-lg leading-none py-1 md:hidden">
                ↓
              </span>
            )}
            {i < ARCH_BLOCKS.length - 1 && (
              <span
                aria-hidden
                className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 text-ink font-black text-lg z-10"
              >
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="rounded-xl border-2 border-ink bg-board-manila px-3 py-2 space-y-1">
        <p className="text-sm font-black text-ink">状態の正本は常に決定論Director。LLMは言い回しだけ。</p>
        <p className="text-[11px] font-bold text-ink/80">
          プレイ中は右上の「📡 OTelトレース/デバッグ」で、この流れ（入力→判定→生成→ガード）をリアルタイムに観測できます。
        </p>
      </div>
      </div>
    </ResponsiveDisclosure>
  );
}

function StageCard({ scenario }: { scenario: LiveMeetingScenario }) {
  const records = useProgressStore((s) => s.liveMeetingRecords);
  const rec = records?.[scenario.id];
  const diff = deriveLiveDifficulty(scenario);
  const required = scenario.closing.requiredTopics.length;
  const pass = scenario.closing.passTopicCount;

  return (
    <li
      data-live-stage={scenario.id}
      className="card-pop min-w-0 p-3 sm:p-4 space-y-2 flex flex-col bg-board-surface break-words"
    >
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="px-1.5 py-0.5 rounded bg-ink text-sticky-yellow font-mono text-[11px] font-black">
          {scenario.stage.code}
        </span>
        <span className="text-xs font-black text-ink">{scenario.stage.label}</span>
        <span className="px-1.5 py-0.5 rounded-full border-2 border-ink bg-board-manila text-[10px] font-black text-ink">
          おすすめ {scenario.stage.number}番目
        </span>
        <span className="ml-auto shrink-0">
          {rec ? (
            <span
              className={`inline-block px-2 py-0.5 rounded border-2 border-ink text-[11px] font-black text-ink ${RANK_STYLE[rec.bestRank]}`}
            >
              BEST {rec.bestRank}
              {rec.cleared ? ' ✓' : ''}
            </span>
          ) : (
            <span className="text-[11px] font-black text-ink-muted">未挑戦</span>
          )}
        </span>
      </div>
      <h3 className="text-base font-black text-ink leading-snug">{scenario.title}</h3>
      <div className="text-[11px] font-black text-ink">
        難易度: {'★'.repeat(diff)}
        <span className="text-ink-muted">{'★'.repeat(3 - diff)}</span> {DIFFICULTY_LABEL[diff]}
      </div>
      <div className="text-xs font-bold text-ink/80">
        <GlossaryText text={`相手: ${scenario.persona.name}（${scenario.persona.title}）`} />
      </div>
      <div className="rounded-lg border-2 border-ink bg-sticky-yellow/40 px-2.5 py-1.5 space-y-0.5">
        <p className="text-[11px] font-black text-ink">達成条件</p>
        <p className="text-[11px] font-bold text-ink leading-snug">{scenario.stage.goal}</p>
        <p className="text-[11px] font-bold text-ink/80 leading-snug">
          最後の口頭まとめで、必須{required}論点のうち{pass}つ以上に触れて合意できれば合格（最大{scenario.maxTurns}ターン）。
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          sfx.playClick();
          navigate({ kind: 'ai_stage', stage: scenario.stage.number });
        }}
        className="btn-pop mt-auto w-full min-h-[44px] rounded-xl border-2 border-ink bg-sticky-mint px-3 py-2 text-sm font-black text-ink"
      >
        このステージを始める
      </button>
    </li>
  );
}

/** AI本格モード専用トップ（#/ai）: ステージ一覧＋3層アーキテクチャ図解 */
export function LiveMeetingHubScreen() {
  const [guideOpen, setGuideOpen] = useState(false);
  const [diagnosisOpen, setDiagnosisOpen] = useState(false);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [browserAi, setBrowserAi] = useState<{ status: BrowserAiAvailability; detail: string }>({
    status: 'unavailable',
    detail: '確認中…',
  });
  const detected = useMemo(() => detectBrowser(navigator.userAgent, navigator.maxTouchPoints), []);
  useEffect(() => {
    let active = true;
    void Promise.all([checkAiServerHealth(), checkBrowserAiAvailability()]).then(([h, b]) => {
      if (!active) return;
      setServerOnline(h.online);
      setBrowserAi(b);
      // 未導入（AIサーバーも内蔵AIも無い）なら、ステージ開始前に1回だけ自動で案内する
      if (!h.online && b.status !== 'available' && !readGuideDismissed()) setGuideOpen(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const closeGuide = () => {
    writeGuideDismissed();
    setGuideOpen(false);
  };
  const noAi = serverOnline === false && browserAi.status !== 'available';
  return (
    <div className="max-w-5xl mx-auto w-full min-w-0 overflow-x-hidden p-3 sm:p-6 space-y-3 sm:space-y-4">
      {noAi && (
        <div
          data-live-demo-banner
          role="status"
          className="rounded-xl border-2 border-ink bg-sticky-yellow px-3 py-2 text-xs sm:text-sm font-black text-ink leading-snug break-words"
        >
          🧪 現在：デモ応答（AIなし）で動作中 — AI未導入でも全3ステージ体験できます（自由対話AIを使うには設定ガイドへ）
        </div>
      )}
      <header className="flex flex-wrap items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            navigate({ kind: 'home' });
          }}
          className="btn-pop bg-board-surface border-2 border-ink rounded-xl px-3 py-1.5 max-sm:min-h-[44px] max-sm:w-full max-sm:justify-center text-xs font-black text-ink inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          カードモード（タイトル）へ
        </button>
        <h1 className="text-xl sm:text-2xl font-black text-ink inline-flex items-center gap-2 min-w-0">
          <Mic className="w-5 h-5" />
          AI実戦モード
        </h1>
        <div className="sm:ml-auto flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
          <span
            className={`max-w-full px-2 py-0.5 rounded-full border-2 border-ink text-[11px] font-black text-ink leading-snug break-words ${
              detected.supportsChromeBuiltInAi ? 'bg-sticky-mint' : 'bg-sticky-coral'
            }`}
          >
            {detected.label}：{detected.supportsChromeBuiltInAi ? '内蔵AI 対応の可能性あり' : '内蔵AI 非対応'}
          </span>
          <button
            type="button"
            data-open-diagnosis="true"
            onClick={() => {
              sfx.playClick();
              setDiagnosisOpen(true);
            }}
            className="btn-pop bg-sticky-mint border-2 border-ink rounded-xl px-3 py-1.5 max-sm:min-h-[44px] max-sm:w-full text-xs font-black text-ink"
          >
            🩺 FDEクセ診断＆30秒ドリル
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setGuideOpen(true);
            }}
            className="btn-pop bg-sticky-yellow border-2 border-ink rounded-xl px-3 py-1.5 max-sm:min-h-[44px] max-sm:w-full text-xs font-black text-ink"
          >
            🌐 ブラウザ内蔵AI 設定ガイド
          </button>
        </div>
      </header>

      <p className="text-xs sm:text-sm font-bold text-ink/80">
        全ステージ最初から選べます（おすすめ順：STAGE-1 → 2 → 3）。カードなし。自分の言葉で聞き、資料を示し、最後は口頭で合意をまとめる。ホワイトボードの「聞くべき項目」が埋まっていく。
      </p>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-w-0">
        {LIVE_MEETING_SCENARIOS.map((sc) => (
          <StageCard key={sc.id} scenario={sc} />
        ))}
      </ul>

      <ArchitectureDiagram />

      <p className="text-[11px] font-bold text-ink-muted">
        GitHub Pages 公開時は 🌐 ブラウザ内蔵AI（Chrome・無料）、ローカル実行時は ⚡ AIサーバー連携。どちらも無ければ 🧪 デモ応答で遊べます。
      </p>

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
      </footer>
      <FdeDiagnosisModal open={diagnosisOpen} onClose={() => setDiagnosisOpen(false)} />
      <AnimatePresence>
        {guideOpen && (
          <BrowserAiGuideModal
            status={browserAi.status}
            detail={browserAi.detail}
            onClose={closeGuide}
            onUseDemo={closeGuide}
            demoLabel="今回は 🧪 デモ応答（AIなし）でそのまま進む"
            onRecheck={async () => setBrowserAi(await checkBrowserAiAvailability())}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
