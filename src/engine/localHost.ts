/**
 * ローカル開発サーバー（/api/* およびローカル VOICEVOX）が稼働し得るホストかどうかを判定する。
 *
 * - GitHub Pages 等の静的ホスティング（https://*.github.io 等）では false を返し、
 *   存在しない /api/* や http://127.0.0.1:50021 への fetch による 404/405/接続拒否エラーを完全に防ぐ。
 * - Node / Vitest 環境（typeof window === 'undefined'）では true を返し、既存の fetch モックテストをそのまま通す。
 */
export function isLocalServerHost(): boolean {
  if (typeof window === 'undefined') return true;
  const h = window.location?.hostname ?? '';
  return h === 'localhost' || h === '127.0.0.1' || h === '::1';
}
