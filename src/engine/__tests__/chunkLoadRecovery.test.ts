import { describe, expect, it, vi } from 'vitest';
import {
  CHUNK_RELOAD_COOLDOWN_MS,
  isChunkLoadError,
  tryRecoverFromChunkError,
} from '@/engine/chunkLoadRecovery';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

describe('chunkLoadRecovery', () => {
  it('各ブラウザの動的import・チャンク読み込み失敗エラーを正しく検知し、通常エラーは誤検知しない', () => {
    expect(
      isChunkLoadError(
        new TypeError(
          'Failed to fetch dynamically imported module: https://eretica.github.io/fde-quest/assets/BriefingDeckScreen-DZh0JZ9h.js'
        )
      )
    ).toBe(true);
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('error loading dynamically imported module'))).toBe(true);
    expect(isChunkLoadError(new Error('ChunkLoadError: Loading chunk 12 failed.'))).toBe(true);

    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'id')"))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });

  it('1回目のみリロードを実行し、クールダウン中の2回目は無限ループ防止でスキップする', () => {
    const storage = createMemoryStorage();
    const reload = vi.fn();

    const first = tryRecoverFromChunkError({ storage, reload, now: 100_000 });
    expect(first).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);

    const second = tryRecoverFromChunkError({
      storage,
      reload,
      now: 100_000 + CHUNK_RELOAD_COOLDOWN_MS - 1,
    });
    expect(second).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    const afterCooldown = tryRecoverFromChunkError({
      storage,
      reload,
      now: 100_000 + CHUNK_RELOAD_COOLDOWN_MS + 1,
    });
    expect(afterCooldown).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('storage が例外を投げる環境では無限リロードを避けて自動リロードしない', () => {
    const brokenStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('SecurityError');
      },
    };
    const reload = vi.fn();
    expect(tryRecoverFromChunkError({ storage: brokenStorage, reload, now: 100_000 })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
