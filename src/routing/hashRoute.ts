import { useSyncExternalStore } from 'react';

/**
 * ハッシュルーティング（GitHub Pages は 404 になるのでパス方式を使わない）
 *   #/            通常（カードモード／タイトル）
 *   #/ai          AI本格モードのハブ（ステージ一覧）
 *   #/ai/stage/N  AIステージ N のプレイ
 */
export type AppRoute =
  | { kind: 'home' }
  | { kind: 'ai_hub' }
  | { kind: 'ai_stage'; stage: number };

export function parseHashRoute(hash: string): AppRoute {
  const path = hash.replace(/^#/, '').split('?')[0]!.replace(/\/+$/, '');
  if (path === '/ai') return { kind: 'ai_hub' };
  const m = /^\/ai\/stage\/(\d+)$/.exec(path);
  if (m) {
    const stage = Number(m[1]);
    if (Number.isInteger(stage) && stage >= 1) return { kind: 'ai_stage', stage };
  }
  return { kind: 'home' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.kind) {
    case 'ai_hub':
      return '#/ai';
    case 'ai_stage':
      return `#/ai/stage/${route.stage}`;
    default:
      return '#/';
  }
}

const ROUTE_EVENT = 'fde-route-change';

function currentHash(): string {
  return typeof window === 'undefined' ? '' : window.location.hash;
}

function subscribe(cb: () => void): () => void {
  window.addEventListener('hashchange', cb);
  window.addEventListener(ROUTE_EVENT, cb);
  return () => {
    window.removeEventListener('hashchange', cb);
    window.removeEventListener(ROUTE_EVENT, cb);
  };
}

/** 現在のハッシュ文字列を購読する（文字列なので参照比較で安定） */
export function useRouteHash(): string {
  return useSyncExternalStore(subscribe, currentHash, () => '');
}

/** ルート遷移。push は履歴に積む（戻る/進むが効く）、replace は現在の履歴を置換 */
export function navigate(route: AppRoute, options: { replace?: boolean } = {}): void {
  if (typeof window === 'undefined') return;
  const target = routeToHash(route);
  if (window.location.hash === target) return;
  if (options.replace) {
    window.history.replaceState(null, '', target);
    window.dispatchEvent(new Event(ROUTE_EVENT));
  } else {
    window.location.hash = target; // hashchange が発火する
  }
}
