/**
 * GameStageShell の純ロジック（DOM非依存・テスト容易）。
 * シート開閉・通知パルス検知・タブ数上限をここに集約する。
 */

export type MobileSheetPulseTone = 'yellow' | 'mint' | 'sky';

/** ボトムシートのタブは最大4つ（375px幅で1行に収めるため） */
export const MAX_MOBILE_SHEETS = 4;

/** パルス演出（バウンス＋付箋バッジ）の表示時間 */
export const PULSE_VISIBLE_MS = 1100;

export interface SheetIdentity {
  id: string;
  pulseKey?: number;
}

/** 4つを超えるシートは切り捨てる（先頭優先） */
export function limitSheets<T>(sheets: readonly T[]): T[] {
  return sheets.slice(0, MAX_MOBILE_SHEETS);
}

/** タップ時の開閉：同じタブなら閉じ、別タブなら切り替える */
export function toggleSheet(openId: string | null, tappedId: string): string | null {
  return openId === tappedId ? null : tappedId;
}

/** 存在しないIDが開いたままにならないよう正規化する */
export function resolveOpenSheet(
  openId: string | null,
  sheets: readonly SheetIdentity[]
): string | null {
  if (openId === null) return null;
  return sheets.some((s) => s.id === openId) ? openId : null;
}

/** pulseKey が前回より増えた時だけ true（初回マウント・減少・同値では鳴らさない） */
export function shouldPulse(prev: number | undefined, next: number | undefined): boolean {
  if (next === undefined) return false;
  if (prev === undefined) return false;
  return next > prev;
}

/** 増分から「+1」「+3」等の付箋ラベルを作る。1以下は「✨ NEW」 */
export function pulseLabel(prev: number | undefined, next: number | undefined): string {
  if (!shouldPulse(prev, next)) return '';
  const delta = (next as number) - (prev as number);
  return delta > 1 ? `+${delta}` : '✨ NEW';
}

/** タブごとの直近 pulseKey を保持する Map を更新し、パルスすべきIDを返す */
export function detectPulses(
  prevKeys: ReadonlyMap<string, number | undefined>,
  sheets: readonly SheetIdentity[]
): { pulses: Array<{ id: string; label: string }>; nextKeys: Map<string, number | undefined> } {
  const nextKeys = new Map<string, number | undefined>();
  const pulses: Array<{ id: string; label: string }> = [];
  for (const s of sheets) {
    const prev = prevKeys.get(s.id);
    if (prevKeys.has(s.id) && shouldPulse(prev, s.pulseKey)) {
      pulses.push({ id: s.id, label: pulseLabel(prev, s.pulseKey) });
    }
    nextKeys.set(s.id, s.pulseKey);
  }
  return { pulses, nextKeys };
}
