import { describe, expect, it } from 'vitest';
import { detectBrowser } from '../browserDetect';

const UA = {
  chrome:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0',
  safari:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  android:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  opera:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 OPR/110.0.0.0',
};

describe('detectBrowser', () => {
  it('Chrome → chrome（内蔵AI対応）', () => {
    expect(detectBrowser(UA.chrome)).toEqual({ id: 'chrome', label: 'Google Chrome', supportsChromeBuiltInAi: true });
  });
  it('Edge は Chrome/ を含んでいても edge', () => {
    const r = detectBrowser(UA.edge);
    expect(r.id).toBe('edge');
    expect(r.supportsChromeBuiltInAi).toBe(false);
  });
  it('Firefox / FxiOS → firefox', () => {
    expect(detectBrowser(UA.firefox).id).toBe('firefox');
    expect(detectBrowser('Mozilla/5.0 (Windows NT 10.0) FxiOS/127.0 Safari/605.1.15').id).toBe('firefox');
  });
  it('デスクトップ Safari → safari', () => {
    const r = detectBrowser(UA.safari);
    expect(r.id).toBe('safari');
    expect(r.supportsChromeBuiltInAi).toBe(false);
  });
  it('iPhone / Android → mobile（Android Chrome も mobile）', () => {
    expect(detectBrowser(UA.iphone).id).toBe('mobile');
    expect(detectBrowser(UA.android).id).toBe('mobile');
    expect(detectBrowser(UA.android).supportsChromeBuiltInAi).toBe(false);
  });
  it('iPadOS のデスクトップUAはタッチヒントがあれば mobile、無ければ safari', () => {
    expect(detectBrowser(UA.safari, 5).id).toBe('mobile');
    expect(detectBrowser(UA.safari, true).id).toBe('mobile');
    expect(detectBrowser(UA.safari, 0).id).toBe('safari');
    expect(detectBrowser(UA.safari).id).toBe('safari');
  });
  it('Opera 等（Chrome/ + OPR/）や不明UAは「ご利用のブラウザ」へフォールバック', () => {
    expect(detectBrowser(UA.opera)).toMatchObject({ id: 'chrome', label: 'ご利用のブラウザ' });
    expect(detectBrowser('')).toMatchObject({ id: 'chrome', label: 'ご利用のブラウザ' });
    expect(detectBrowser('SomeUnknownAgent/1.0')).toMatchObject({ id: 'chrome', label: 'ご利用のブラウザ' });
  });
});
