import { create } from 'zustand';

/**
 * リザルトでのレベルアップの「お披露目」状態。
 * EXP はリザルト到達時点で保存されるが、ヘッダーの Lv はレベルアップの演出（カットイン／成長レポート）と同時に上げる。
 * revealed=false のあいだ、ヘッダーは直前のレベルを表示する。
 */
interface LevelRevealState {
  revealed: boolean;
  setRevealed: (revealed: boolean) => void;
}

export const useLevelReveal = create<LevelRevealState>((set) => ({
  revealed: true,
  setRevealed: (revealed) => set({ revealed }),
}));
