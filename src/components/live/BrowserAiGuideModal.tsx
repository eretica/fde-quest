import { useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { detectBrowser, type DetectedBrowserId } from '@/engine/browserDetect';
import type { BrowserAiAvailability } from '@/engine';
import { sfx } from '@/audio/sfx';

const CHROME_DL_URL = 'https://www.google.com/chrome/';

const BROWSER_AI_FLAGS = [
  { flag: 'chrome://flags/#prompt-api-for-gemini-nano', value: 'Enabled' },
  { flag: 'chrome://flags/#optimization-guide-on-device-model', value: 'Enabled BypassPerfRequirement' },
] as const;

const COMPONENTS_URL = 'chrome://components';

const TABS: { id: DetectedBrowserId; label: string }[] = [
  { id: 'chrome', label: 'Chrome（推奨）' },
  { id: 'edge', label: 'Edge' },
  { id: 'firefox', label: 'Firefox' },
  { id: 'safari', label: 'Safari' },
  { id: 'mobile', label: 'スマホ' },
];

const STATUS_BANNER: Record<BrowserAiAvailability, { tone: string; title: string }> = {
  available: { tone: 'bg-sticky-mint', title: '✅ 利用できます（Gemini Nano 準備完了）' },
  downloadable: { tone: 'bg-sticky-yellow', title: '⬇️ モデルが未ダウンロードです' },
  downloading: { tone: 'bg-sticky-sky', title: '⏳ モデルをダウンロード中です' },
  unavailable: { tone: 'bg-sticky-coral', title: '⚠️ いまは利用できません' },
};

function Step({ no, title, children }: { no: string; title: string; children?: ReactNode }) {
  return (
    <li className="rounded-xl border-2 border-ink bg-board-surface p-3 space-y-2">
      <div className="flex items-start gap-2">
        <span className="px-1.5 py-0.5 rounded bg-ink text-board-surface font-mono text-[11px] font-black shrink-0">
          {no}
        </span>
        <span className="text-sm font-black text-ink leading-snug">{title}</span>
      </div>
      {children}
    </li>
  );
}

export function BrowserAiGuideModal({
  status,
  detail,
  onClose,
  onUseDemo,
  demoLabel = '🧪 デモ応答で今すぐ遊ぶ',
  onRecheck,
  initialTab,
}: {
  status: BrowserAiAvailability;
  detail: string;
  onClose: () => void;
  onUseDemo?: () => void;
  /** フッター／各手順のデモボタン文言（既定: 🧪 デモ応答で今すぐ遊ぶ） */
  demoLabel?: string;
  /** 再チェック（呼び出し側で状態を更新する）。渡された場合のみフッターにボタンを出す */
  onRecheck?: () => void | Promise<void>;
  /** テスト・デバッグ用: 自動判定の代わりに初期タブを指定 */
  initialTab?: DetectedBrowserId;
}) {
  const detected = useMemo(
    () =>
      typeof navigator === 'undefined'
        ? detectBrowser('')
        : detectBrowser(navigator.userAgent, navigator.maxTouchPoints),
    []
  );
  const [tab, setTab] = useState<DetectedBrowserId>(initialTab ?? detected.id);
  const [copied, setCopied] = useState<string | null>(null);
  const [rechecking, setRechecking] = useState(false);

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

  const recheck = async () => {
    if (!onRecheck || rechecking) return;
    sfx.playClick();
    setRechecking(true);
    try {
      await onRecheck();
    } finally {
      setRechecking(false);
    }
  };

  const CopyButton = ({ text }: { text: string }) => (
    <button
      type="button"
      onClick={() => copy(text)}
      className="btn-pop px-2 py-0.5 rounded-lg bg-sticky-yellow text-ink text-[11px] font-black"
    >
      {copied === text ? '✅ コピー済み' : '📋 コピー'}
    </button>
  );

  const DemoButton = ({ label }: { label: string }) =>
    onUseDemo ? (
      <button
        type="button"
        onClick={() => {
          sfx.playClick();
          onUseDemo();
        }}
        className="btn-pop px-3 py-2 rounded-xl bg-sticky-yellow text-ink font-black text-sm"
      >
        {label}
      </button>
    ) : null;

  const ChromeDlLink = () => (
    <a
      href={CHROME_DL_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-pop inline-block px-3 py-1.5 rounded-xl bg-sticky-sky text-ink font-black text-xs"
    >
      ⬇️ Google Chrome をダウンロード（外部サイト）
    </a>
  );

  const GoChromeTab = () => (
    <button
      type="button"
      onClick={() => {
        sfx.playClick();
        setTab('chrome');
      }}
      className="btn-pop px-3 py-1.5 rounded-xl bg-board-surface text-ink font-black text-xs"
    >
      Chromeタブを見る →
    </button>
  );

  const ServerStep = ({ no }: { no: string }) => (
    <Step no={no} title="ローカルでAIサーバー連携（⚡ 高精度）">
      <p className="text-xs font-bold text-ink-muted">
        リポジトリをクローンし、ターミナルで <code>npm run play:stable</code> を実行すると、どのブラウザでも AI
        サーバー連携で遊べます。
      </p>
    </Step>
  );

  const demoStep = (no: string, note: string) => (
    <Step no={no} title="そのまま 🧪 デモ応答（AIなし）で遊ぶ">
      <p className="text-xs font-bold text-ink-muted">{note}</p>
      <DemoButton label={demoLabel} />
    </Step>
  );

  const unsupportedBody = (name: string, apiNote: string, extraSteps?: ReactNode) => (
    <div className="space-y-3">
      <div className="rounded-xl border-2 border-ink bg-sticky-coral px-3 py-2 text-xs font-bold text-ink">
        {apiNote}
      </div>
      <ol className="space-y-2 list-none">
        {demoStep('①', `${name} のままでも、3層ハーネス・OTel観測・音声はそのまま体験できます（相手役の返答は定型のデモ応答になります）。`)}
        <Step no="②" title="デスクトップ版 Chrome で内蔵AIを使う">
          <p className="text-xs font-bold text-ink-muted">無料で、サーバー不要。Chrome の手順は専用タブにまとめています。</p>
          <div className="flex flex-wrap gap-2">
            <ChromeDlLink />
            <GoChromeTab />
          </div>
        </Step>
        <ServerStep no="③" />
        {extraSteps}
      </ol>
    </div>
  );

  const chromeBody = (
    <div className="space-y-3">
      <div className={`rounded-xl border-2 border-ink px-3 py-2 ${STATUS_BANNER[status].tone}`}>
        <p className="text-sm font-black text-ink">{STATUS_BANNER[status].title}</p>
        <p className="text-xs font-bold text-ink">{detail}</p>
      </div>
      <ol className="space-y-2 list-none">
        <Step no="①" title="デスクトップ版 Google Chrome の最新版を用意する">
          <ChromeDlLink />
        </Step>
        <Step no="②" title="2つのフラグを有効にして Chrome を再起動する">
          {BROWSER_AI_FLAGS.map((f) => (
            <div
              key={f.flag}
              className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-ink bg-board-cream px-2 py-1.5"
            >
              <code className="text-[11px] break-all flex-1 min-w-0">{f.flag}</code>
              <span className="text-[11px] font-bold">→ {f.value}</span>
              <CopyButton text={f.flag} />
            </div>
          ))}
          <p className="text-[11px] text-ink-muted font-medium">
            ※ chrome:// はリンクとして開けないため、コピーして新しいタブのアドレスバーに貼り付けてください。
          </p>
        </Step>
        <Step no="③" title="モデルを確認・ダウンロードする">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-ink bg-board-cream px-2 py-1.5">
            <code className="text-[11px] flex-1 min-w-0">{COMPONENTS_URL}</code>
            <CopyButton text={COMPONENTS_URL} />
          </div>
          <p className="text-xs font-bold text-ink-muted">
            開いたら <code>Optimization Guide On Device Model</code> の「アップデートを確認」をクリック。
            初回はモデル取得に数分かかり、空き容量も必要です。
          </p>
        </Step>
        <Step no="④" title="再読み込みして状態を確認する">
          <p className="text-xs font-bold text-ink-muted">
            このページを再読み込みするか、下の「🔄 内蔵AIを再チェック」を押し、接続方式で「🌐 ブラウザ内蔵AI」を選んでください。
          </p>
        </Step>
      </ol>
    </div>
  );

  const edgeBody = unsupportedBody(
    'Edge',
    'Microsoft Edge は独自の実験的なオンデバイスAI機能を試験提供している段階で、このゲームが前提にする Chrome 内蔵の LanguageModel（Prompt API）での動作は確認していません。利用できない場合は下の3択をどうぞ。'
  );

  const firefoxBody = unsupportedBody(
    'Firefox',
    'Firefox は現在、Chrome 内蔵の LanguageModel（Prompt API）に未対応です。ブラウザ内蔵AIは使えません。'
  );

  const safariBody = unsupportedBody(
    'Safari',
    'Safari は現在、Chrome 内蔵の LanguageModel（Prompt API）に未対応です。ブラウザ内蔵AIは使えません。'
  );

  const mobileBody = (
    <div className="space-y-3">
      <div className="rounded-xl border-2 border-ink bg-sticky-coral px-3 py-2 text-xs font-bold text-ink">
        iOS / Android のモバイルブラウザは、現状オンデバイスの Prompt API（LanguageModel）に非対応です。
      </div>
      <ol className="space-y-2 list-none">
        {demoStep('①', 'スマホのままでも 🧪 デモ応答（AIなし）で最後まで体験できます。')}
        <Step no="②" title="内蔵AIを使うなら PC 版 Chrome で開く">
          <p className="text-xs font-bold text-ink-muted">
            このページを PC のデスクトップ版 Chrome で開き直してください。手順は Chrome タブにあります。
          </p>
          <div className="flex flex-wrap gap-2">
            <ChromeDlLink />
            <GoChromeTab />
          </div>
        </Step>
      </ol>
    </div>
  );

  const bodies: Record<DetectedBrowserId, ReactNode> = {
    chrome: chromeBody,
    edge: edgeBody,
    firefox: firefoxBody,
    safari: safariBody,
    mobile: mobileBody,
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ブラウザ内蔵AI 導入ガイダンス"
    >
      <div className="card-pop bg-board-surface max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-black text-ink">🌐 ブラウザ内蔵AI 導入ガイダンス</h2>
          <button type="button" onClick={onClose} aria-label="閉じる" className="btn-pop p-1 rounded-lg bg-board-surface">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs font-bold text-ink flex flex-wrap items-center gap-1.5">
          検出されたブラウザ：<span className="font-black">{detected.label}</span>
          <span
            className={`px-2 py-0.5 rounded-full border-2 border-ink text-[10px] font-black ${
              detected.supportsChromeBuiltInAi ? 'bg-sticky-mint' : 'bg-sticky-coral'
            }`}
          >
            {detected.supportsChromeBuiltInAi ? '内蔵AI 対応の可能性あり' : '内蔵AI 非対応'}
          </span>
        </p>

        <div role="tablist" aria-label="ブラウザ別の手順" className="flex flex-wrap gap-1.5">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  sfx.playClick();
                  setTab(t.id);
                }}
                className={`btn-pop px-2.5 py-1 rounded-lg text-xs font-black text-ink ${
                  active ? 'bg-sticky-yellow' : 'bg-board-surface'
                }`}
              >
                {t.label}
                {t.id === detected.id && (
                  <span className="ml-1 px-1 rounded bg-ink text-board-surface text-[10px]">📍 いまここ</span>
                )}
              </button>
            );
          })}
        </div>

        <div role="tabpanel">{bodies[tab]}</div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t-2 border-ink">
          {onRecheck && (
            <button
              type="button"
              onClick={recheck}
              disabled={rechecking}
              className="btn-pop px-3 py-2 rounded-xl bg-sticky-sky text-ink font-black text-sm"
            >
              {rechecking ? '確認中…' : '🔄 内蔵AIを再チェック'}
            </button>
          )}
          {onUseDemo && (
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onUseDemo();
              }}
              className="btn-pop px-3 py-2 rounded-xl bg-sticky-yellow text-ink font-black text-sm"
            >
              {demoLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-pop px-3 py-2 rounded-xl bg-board-surface text-ink font-black text-sm ml-auto"
          >
            閉じる
          </button>
        </div>
      </div>
    </motion.div>
  );
}
