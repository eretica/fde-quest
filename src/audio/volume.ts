/**
 * 音量の合成ロジック（純関数）とマスター音量ストア。
 * - 最終音量 = マスター音量 × 個別音量（SE / BGM）。いずれも 0〜1 にクランプする。
 * - 個別音量の保存キー（fde-quest-sfx-volume / fde-quest-bgm-volume）はそのまま維持し、
 *   マスター音量だけを別キー fde-quest-master-volume に保存する（既定 0.5 = 50%）。
 * - 非ブラウザ環境（Node / Vitest）でも例外を投げない。
 */

export const MASTER_VOLUME_KEY = 'fde-quest-master-volume';
export const DEFAULT_MASTER_VOLUME = 0.5;

/** 0〜1 にクランプする。NaN / 非有限値は fallback を返す。 */
export function clampVolume(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

/** マスター × 個別 の最終音量（0〜1）。 */
export function combineVolume(master: number, individual: number): number {
  return clampVolume(clampVolume(master) * clampVolume(individual));
}

/** localStorage の生値を音量へ。未保存・不正値は fallback。 */
export function parseStoredVolume(raw: string | null, fallback: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const v = Number(raw);
  return Number.isFinite(v) ? clampVolume(v) : fallback;
}

/** 0〜1 → 0〜100 の整数パーセント。 */
export function volumeToPercent(volume: number): number {
  return Math.round(clampVolume(volume) * 100);
}

/** 0〜100 のパーセント → 0〜1。 */
export function percentToVolume(percent: number): number {
  return clampVolume(percent / 100);
}

/** 確認用SEの間引き判定（前回再生から intervalMs 以上経過していれば鳴らす）。 */
export function shouldPlayPreview(
  nowMs: number,
  lastPlayedMs: number | null,
  intervalMs: number
): boolean {
  if (lastPlayedMs === null) return true;
  return nowMs - lastPlayedMs >= intervalMs;
}

type Listener = (volume: number) => void;

function loadStoredMasterVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_MASTER_VOLUME;
  try {
    return parseStoredVolume(
      window.localStorage.getItem(MASTER_VOLUME_KEY),
      DEFAULT_MASTER_VOLUME
    );
  } catch {
    return DEFAULT_MASTER_VOLUME;
  }
}

let masterVolumeValue = loadStoredMasterVolume();
const listeners = new Set<Listener>();

export const masterVolume = {
  get(): number {
    return masterVolumeValue;
  },
  set(next: number): void {
    const clamped = clampVolume(next, masterVolumeValue);
    masterVolumeValue = clamped;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MASTER_VOLUME_KEY, String(clamped));
      } catch {
        // ignore storage errors
      }
    }
    listeners.forEach((listener) => {
      try {
        listener(clamped);
      } catch {
        // リスナーの例外でゲームを止めない
      }
    });
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
