/**
 * ローカルで遊んでいるときだけデバッグUIを出す。
 * `play:stable` は本番ビルドを配信するため、`import.meta.env.DEV` ではなく接続先で判定する。
 */
export const isLocalDebugEnabled = (): boolean =>
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
