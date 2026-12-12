/** 文字列から決定論的な32bitシードを作る（FNV-1a） */
function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** 軽量な決定論的乱数（mulberry32） */
function createRng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 提案カードの表示順を `scenarioId + slotId` に基づいて決定論的にシャッフルする。
 * データ上の並び（危険案→堅実案→真打案）がそのまま画面に出て、
 * 「右端が正解」になることを防ぐ。同じ入力なら常に同じ順序を返す。
 */
export function shuffleOptionsDeterministic<T>(
  items: readonly T[],
  scenarioId: string,
  slotId: string
): T[] {
  const result = [...items];
  const rng = createRng(hashSeed(`${scenarioId}:${slotId}`));
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i]!;
    result[i] = result[j]!;
    result[j] = tmp;
  }
  return result;
}
