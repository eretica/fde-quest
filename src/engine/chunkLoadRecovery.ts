/**
 * デプロイ更新直後の旧チャンク404（Failed to fetch dynamically imported module）を
 * 無限リロードを防ぎつつ1回だけ自動リロードで復旧するユーティリティ。
 */

const RELOAD_STAMP_KEY = 'fde-quest:chunk-reload-at';
export const CHUNK_RELOAD_COOLDOWN_MS = 30_000;

const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /error loading dynamically imported module/i,
  /loading (?:css )?chunk/i,
  /chunkloaderror/i,
];

/** 動的 import / チャンク読み込み失敗のエラーかを判定する */
export function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const name = typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name ?? '') : '';
  const msg =
    typeof err === 'string'
      ? err
      : typeof err === 'object' && 'message' in err
        ? String((err as { message?: unknown }).message ?? '')
        : '';
  const combined = `${name} ${msg}`;
  return CHUNK_ERROR_PATTERNS.some((re) => re.test(combined));
}

export interface ChunkRecoveryOptions {
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  reload?: () => void;
  now?: number;
}

/**
 * 直近 CHUNK_RELOAD_COOLDOWN_MS 以内に未実行なら、タイムスタンプを記録して 1 回だけリロードする。
 * 無限リロード防止のため、クールダウン中の再発時は false を返してリロードしない。
 */
export function tryRecoverFromChunkError(opts: ChunkRecoveryOptions = {}): boolean {
  const storage =
    opts.storage !== undefined
      ? opts.storage
      : typeof window !== 'undefined'
        ? window.sessionStorage
        : null;
  const reload =
    opts.reload ??
    (typeof window !== 'undefined' ? () => window.location.reload() : null);
  if (!reload) return false;

  const now = opts.now ?? Date.now();
  try {
    const prevRaw = storage?.getItem(RELOAD_STAMP_KEY);
    const prev = prevRaw ? Number(prevRaw) : 0;
    if (Number.isFinite(prev) && prev > 0 && now - prev < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    storage?.setItem(RELOAD_STAMP_KEY, String(now));
  } catch {
    // プライベートブラウズ等で sessionStorage が使えない場合は無限ループを避け自動リロードしない
    return false;
  }

  reload();
  return true;
}

/** Vite 公式の `vite:preloadError` イベントへ 1 回限定自動リロードを登録する */
export function installVitePreloadErrorRecovery(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    tryRecoverFromChunkError();
  });
}
