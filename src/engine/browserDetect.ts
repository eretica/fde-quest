/**
 * ブラウザ判定（純粋関数）。ブラウザ内蔵AI（Chrome の Prompt API / LanguageModel）の
 * 導入ガイダンスで、アクセス中のブラウザに合うタブを初期表示するために使う。
 */
export type DetectedBrowserId = 'chrome' | 'edge' | 'firefox' | 'safari' | 'mobile';

export interface DetectedBrowser {
  id: DetectedBrowserId;
  label: string;
  /** Chrome 内蔵の LanguageModel（Prompt API）を使える可能性があるブラウザか */
  supportsChromeBuiltInAi: boolean;
}

/**
 * @param userAgent `navigator.userAgent`
 * @param isMobileHint `true`、または `navigator.maxTouchPoints`（2以上でタッチ端末とみなす）。
 *   iPadOS は UA が Macintosh（デスクトップ Safari）になるため、このヒントで補正する。
 */
export function detectBrowser(userAgent: string, isMobileHint?: boolean | number): DetectedBrowser {
  const ua = userAgent ?? '';
  const touchy = typeof isMobileHint === 'number' ? isMobileHint > 1 : isMobileHint === true;
  const isIpadDesktopUa = /Macintosh/.test(ua) && touchy;

  if (/iPhone|iPad|iPod|Android|Mobile/i.test(ua) || isIpadDesktopUa) {
    return { id: 'mobile', label: 'スマホ・タブレット', supportsChromeBuiltInAi: false };
  }
  if (/Edg(e|A|iOS)?\//.test(ua)) {
    return { id: 'edge', label: 'Microsoft Edge', supportsChromeBuiltInAi: false };
  }
  if (/Firefox\/|FxiOS/.test(ua)) {
    return { id: 'firefox', label: 'Firefox', supportsChromeBuiltInAi: false };
  }
  const chromiumBased = /Chrome\/|Chromium\//.test(ua);
  if (chromiumBased && !/OPR\//.test(ua)) {
    return { id: 'chrome', label: 'Google Chrome', supportsChromeBuiltInAi: true };
  }
  if (/Safari\//.test(ua) && !chromiumBased) {
    return { id: 'safari', label: 'Safari', supportsChromeBuiltInAi: false };
  }
  return { id: 'chrome', label: 'ご利用のブラウザ', supportsChromeBuiltInAi: false };
}
