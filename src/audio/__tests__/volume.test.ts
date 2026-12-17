import { describe, expect, it, vi } from 'vitest';
import {
  clampVolume,
  combineVolume,
  DEFAULT_MASTER_VOLUME,
  masterVolume,
  parseStoredVolume,
  percentToVolume,
  shouldPlayPreview,
  volumeToPercent,
} from '../volume';

describe('clampVolume', () => {
  it('0〜1 に収める', () => {
    expect(clampVolume(0.5)).toBe(0.5);
    expect(clampVolume(-0.2)).toBe(0);
    expect(clampVolume(1.7)).toBe(1);
  });
  it('NaN / Infinity は fallback', () => {
    expect(clampVolume(Number.NaN)).toBe(0);
    expect(clampVolume(Number.NaN, 0.8)).toBe(0.8);
    expect(clampVolume(Number.POSITIVE_INFINITY, 0.3)).toBe(0.3);
  });
});

describe('combineVolume（マスター × 個別）', () => {
  it('乗算する', () => {
    expect(combineVolume(1, 0.8)).toBeCloseTo(0.8);
    expect(combineVolume(0.5, 0.8)).toBeCloseTo(0.4);
    expect(combineVolume(0, 0.8)).toBe(0);
    expect(combineVolume(0.5, 0)).toBe(0);
  });
  it('マスター100%なら個別音量をそのまま維持（既存挙動と互換）', () => {
    for (const v of [0, 0.25, 0.8, 1]) {
      expect(combineVolume(DEFAULT_MASTER_VOLUME, v)).toBeCloseTo(v);
    }
  });
  it('範囲外の入力はクランプしてから合成', () => {
    expect(combineVolume(2, 0.5)).toBeCloseTo(0.5);
    expect(combineVolume(-1, 0.5)).toBe(0);
    expect(combineVolume(0.5, 3)).toBeCloseTo(0.5);
    expect(combineVolume(Number.NaN, 0.5)).toBe(0);
  });
});

describe('parseStoredVolume', () => {
  it('未保存・空・不正値は fallback', () => {
    expect(parseStoredVolume(null, 1)).toBe(1);
    expect(parseStoredVolume('', 0.8)).toBe(0.8);
    expect(parseStoredVolume('abc', 0.8)).toBe(0.8);
  });
  it('既存形式（String(number)）を読み、範囲外はクランプ', () => {
    expect(parseStoredVolume('0.35', 0.8)).toBeCloseTo(0.35);
    expect(parseStoredVolume('0', 0.8)).toBe(0);
    expect(parseStoredVolume('5', 0.8)).toBe(1);
    expect(parseStoredVolume('-1', 0.8)).toBe(0);
  });
});

describe('percent 変換', () => {
  it('往復で整数パーセントになる', () => {
    expect(volumeToPercent(0.8)).toBe(80);
    expect(volumeToPercent(0.333)).toBe(33);
    expect(volumeToPercent(2)).toBe(100);
    expect(percentToVolume(45)).toBeCloseTo(0.45);
    expect(percentToVolume(150)).toBe(1);
    expect(percentToVolume(-5)).toBe(0);
  });
});

describe('shouldPlayPreview（確認SEの間引き）', () => {
  it('初回は鳴らし、間隔未満は鳴らさない', () => {
    expect(shouldPlayPreview(1000, null, 140)).toBe(true);
    expect(shouldPlayPreview(1100, 1000, 140)).toBe(false);
    expect(shouldPlayPreview(1140, 1000, 140)).toBe(true);
  });
});

describe('masterVolume ストア', () => {
  it('既定は100%で、set はクランプして購読者へ通知する', () => {
    expect(masterVolume.get()).toBe(DEFAULT_MASTER_VOLUME);
    const listener = vi.fn();
    const unsubscribe = masterVolume.subscribe(listener);
    masterVolume.set(0.4);
    expect(masterVolume.get()).toBeCloseTo(0.4);
    expect(listener).toHaveBeenLastCalledWith(0.4);
    masterVolume.set(9);
    expect(masterVolume.get()).toBe(1);
    unsubscribe();
    masterVolume.set(0.2);
    expect(listener).toHaveBeenCalledTimes(2);
    masterVolume.set(DEFAULT_MASTER_VOLUME);
  });
});
