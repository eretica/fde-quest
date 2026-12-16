import { describe, expect, it } from 'vitest';
import { CONFIRM_GUARD_MS, resolveTurnDialogInput } from '../turnResolutionInput';

describe('resolveTurnDialogInput（応答ダイアログの入力解釈）', () => {
  it('途中（Step 1/2）のクリック・Space・Enter は最終ステップまでスキップする', () => {
    for (const beat of [1, 2] as const) {
      for (const input of ['click', 'space', 'enter'] as const) {
        expect(resolveTurnDialogInput(beat, input, 0)).toBe('skip');
      }
    }
  });

  it('最終ステップのダイアログ内クリック・Space では閉じない', () => {
    expect(resolveTurnDialogInput(3, 'click', 10_000)).toBe('none');
    expect(resolveTurnDialogInput(3, 'space', 10_000)).toBe('none');
  });

  it('最終ステップでは確認ボタン・Enter で閉じる', () => {
    expect(resolveTurnDialogInput(3, 'confirm', CONFIRM_GUARD_MS)).toBe('close');
    expect(resolveTurnDialogInput(3, 'enter', CONFIRM_GUARD_MS + 1)).toBe('close');
  });

  it('最終ステップ到達直後の連打（ガード時間内）は閉じない', () => {
    expect(resolveTurnDialogInput(3, 'confirm', 0)).toBe('none');
    expect(resolveTurnDialogInput(3, 'enter', CONFIRM_GUARD_MS - 1)).toBe('none');
  });
});
