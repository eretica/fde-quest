/**
 * 聞き込み応答ダイアログ（TurnResolutionModal）の入力解釈（純粋ロジック）
 *
 * - 途中（Step 1〜2）でのクリック / Space / Enter は、最終ステップ（Step 3）まで一気にスキップ
 * - 最終ステップでのダイアログ内クリック / Space では閉じない（結果とコーチングを読み飛ばさない）
 * - 最終ステップで閉じるのは確認ボタンか Enter のみ。到達直後の連打はガード時間内なら無視
 */

export type TurnDialogBeat = 1 | 2 | 3;

/** ダイアログへの入力種別（'confirm' は確認ボタンのクリック） */
export type TurnDialogInput = 'click' | 'space' | 'enter' | 'confirm';

export type TurnDialogAction = 'skip' | 'close' | 'none';

/** 最終ステップ到達直後の確定入力を無視する時間（連打で結果を読み飛ばさないため） */
export const CONFIRM_GUARD_MS = 450;

export function resolveTurnDialogInput(
  beat: TurnDialogBeat,
  input: TurnDialogInput,
  msSinceFinalBeat: number
): TurnDialogAction {
  if (beat < 3) {
    // 途中の確認ボタンは存在しないが、来ても閉じずにスキップ扱い
    return 'skip';
  }
  if (input === 'enter' || input === 'confirm') {
    return msSinceFinalBeat < CONFIRM_GUARD_MS ? 'none' : 'close';
  }
  return 'none';
}
