#!/usr/bin/env node
/**
 * ゼロ依存・実ブラウザ Smoke Verify（Chrome DevTools Protocol 直接駆動）
 *
 * 「単体テスト通過 ≠ 実画面が壊れていない」ギャップを埋めるための決定論 Backpressure。
 * ビルド済み dist/ を vite preview で配信し、ローカル Chrome（headless）で
 * PC (1280x860) と iPhone SE (375x667) の主要画面を実際に開いて以下を証明する：
 *   1. 未捕捉例外 (pageerror) = 0 件
 *   2. console.error = 0 件
 *   3. HTTP 4xx / 5xx ネットワークエラー = 0 件（localhost の /api/* 未起動404は除く／静的モード検証含む）
 *   4. 横はみ出し (scrollWidth - innerWidth <= 1px)
 *   5. AI商談画面で1発話送信 → 相手返答が描画されること
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PREVIEW_PORT = Number(process.env.VERIFY_BROWSER_PORT || 4187);
const CDP_PORT = Number(process.env.VERIFY_CDP_PORT || 9229);

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  // Playwright キャッシュの Chromium もフォールバック探索
  const home = process.env.HOME || '';
  for (const cacheBase of [
    join(home, 'Library/Caches/ms-playwright'),
    join(home, '.cache/ms-playwright'),
  ]) {
    if (!existsSync(cacheBase)) continue;
    const dirs = readdirSync(cacheBase).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const d of dirs) {
      for (const rel of [
        'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
        'chrome-linux/chrome',
      ]) {
        const p = join(cacheBase, d, rel);
        if (existsSync(p)) return p;
      }
    }
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForHttp(url, timeoutMs = 10_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      /* retry */
    }
    await sleep(200);
  }
  return false;
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolveOpen, rejectOpen) => {
      this.ws.addEventListener('open', resolveOpen, { once: true });
      this.ws.addEventListener('error', rejectOpen, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
        else res(msg.result);
      } else if (msg.method) {
        const fns = this.listeners.get(msg.method) || [];
        for (const fn of fns) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    const arr = this.listeners.get(method) || [];
    arr.push(fn);
    this.listeners.set(method, arr);
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const out = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (out.exceptionDetails) {
      throw new Error(out.exceptionDetails.text || 'Runtime evaluation error');
    }
    return out.result?.value;
  }
  close() {
    try {
      this.ws?.close();
    } catch {
      /* noop */
    }
  }
}

async function main() {
  if (!existsSync(join(ROOT, 'dist/index.html'))) {
    console.error('❌ dist/index.html がありません。先に `npm run build` を実行してください。');
    process.exit(1);
  }
  const chromeBin = findChromeBinary();
  if (!chromeBin) {
    console.warn('⚠ [verify:browser SKIP] ローカル Chrome/Chromium が見つからないためスキップしました。');
    process.exit(0);
  }

  const profileDir = mkdtempSync(join(tmpdir(), 'fde-verify-chrome-'));
  const previewProc = spawn(
    'npx',
    ['vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'],
    { cwd: ROOT, stdio: 'ignore' }
  );
  const chromeProc = spawn(
    chromeBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profileDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  const failures = [];
  const results = [];

  try {
    const baseUrl = `http://127.0.0.1:${PREVIEW_PORT}`;
    const previewReady = await waitForHttp(baseUrl, 10_000);
    if (!previewReady) throw new Error('vite preview の起動がタイムアウトしました。');
    const cdpReady = await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/list`, 10_000);
    if (!cdpReady) throw new Error('Chrome DevTools Protocol の起動がタイムアウトしました。');

    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    if (!pageTarget) throw new Error('Chrome ページターゲットが見つかりません。');

    const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    let pageErrors = [];
    let consoleErrors = [];
    let httpErrors = [];

    cdp.on('Runtime.exceptionThrown', (p) => {
      const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Unknown exception';
      pageErrors.push(desc);
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        const msg = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        // ローカル preview にバックエンド未起動のときに出る /api/ai-hearing/health の 404 だけは許容
        if (msg.includes('/api/ai-hearing/health')) return;
        consoleErrors.push(msg);
      }
    });
    cdp.on('Network.responseReceived', (p) => {
      const status = p.response?.status ?? 200;
      const url = p.response?.url ?? '';
      if (status >= 400) {
        // ローカル preview 実行時は AI サーバー未起動で /api/ai-hearing/health のみ 404 になり得る
        if (url.includes('/api/ai-hearing/health')) return;
        httpErrors.push(`${status} ${url}`);
      }
    });

    const viewports = [
      { name: 'PC', width: 1280, height: 860 },
      { name: 'iPhoneSE', width: 375, height: 667 },
    ];
    const routes = [
      { name: 'TitleBoard', hash: '#/' },
      { name: 'AiHub', hash: '#/ai' },
      { name: 'AiStage1', hash: '#/ai/stage/1' },
    ];

    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.name === 'iPhoneSE',
      });

      for (const route of routes) {
        pageErrors = [];
        consoleErrors = [];
        httpErrors = [];

        await cdp.send('Page.navigate', { url: `${baseUrl}/${route.hash}` });
        await sleep(900);

        // AIステージの初回ガイドダイアログが出ていれば「デモ応答で進む」を閉じる
        if (route.name === 'AiStage1') {
          await cdp.eval(`(() => {
            const btns = Array.from(document.querySelectorAll('button'));
            const demo = btns.find((b) => b.textContent && b.textContent.includes('デモ応答'));
            if (demo) demo.click();
          })()`);
          await sleep(300);
        }

        const metrics = await cdp.eval(`(() => ({
          overflowX: Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth)),
          bodyChars: (document.body.innerText || '').trim().length,
        }))()`);

        // PC の AiStage1 で1発話の疎通テストも実施
        let turnOk = true;
        if (vp.name === 'PC' && route.name === 'AiStage1') {
          const beforeCount = await cdp.eval(`document.body.innerText.length`);
          await cdp.eval(`(() => {
            const ta = document.querySelector('textarea');
            if (!ta) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
            setter?.call(ta, '普段の業務の流れを教えてください');
            ta.dispatchEvent(new Event('input', { bubbles: true }));
            return true;
          })()`);
          await sleep(150);
          await cdp.eval(`(() => {
            const btns = Array.from(document.querySelectorAll('button'));
            const send = btns.find((b) => b.textContent && (b.textContent.includes('話す') || b.getAttribute('aria-label')?.includes('送信')));
            if (send && !send.disabled) send.click();
          })()`);
          await sleep(800);
          const afterCount = await cdp.eval(`document.body.innerText.length`);
          turnOk = afterCount > beforeCount + 10;
          if (!turnOk) {
            failures.push(`[${vp.name}/${route.name}] 1発話送信後に応答テキストが増加しませんでした。`);
          }
        }

        const label = `${vp.name}/${route.name}`;
        if (!metrics || metrics.bodyChars < 20) {
          failures.push(`[${label}] 画面が空またはレンダリング失敗しています。`);
        }
        if (metrics && metrics.overflowX > 1) {
          failures.push(`[${label}] 横はみ出し検知: ${metrics.overflowX}px`);
        }
        if (pageErrors.length > 0) {
          failures.push(`[${label}] pageerror ${pageErrors.length}件: ${pageErrors[0]}`);
        }
        if (consoleErrors.length > 0) {
          failures.push(`[${label}] console.error ${consoleErrors.length}件: ${consoleErrors[0]}`);
        }
        if (httpErrors.length > 0) {
          failures.push(`[${label}] HTTPエラー ${httpErrors.length}件: ${httpErrors[0]}`);
        }
        results.push({
          label,
          overflowX: metrics?.overflowX ?? -1,
          pageErrors: pageErrors.length,
          consoleErrors: consoleErrors.length,
          httpErrors: httpErrors.length,
          ...(vp.name === 'PC' && route.name === 'AiStage1' ? { turnOk } : {}),
        });
      }
    }

    cdp.close();
  } finally {
    try {
      chromeProc.kill('SIGTERM');
    } catch {
      /* noop */
    }
    try {
      previewProc.kill('SIGTERM');
    } catch {
      /* noop */
    }
    try {
      rmSync(profileDir, { recursive: true, force: true });
    } catch {
      /* noop */
    }
  }

  for (const r of results) {
    console.log(
      `  • ${r.label}: overflowX=${r.overflowX}px, pageErr=${r.pageErrors}, consoleErr=${r.consoleErrors}, httpErr=${r.httpErrors}${r.turnOk !== undefined ? `, turnOk=${r.turnOk}` : ''}`
    );
  }
  if (failures.length > 0) {
    console.error('❌ [verify:browser FAIL] 実ブラウザ検証で問題を検知:');
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log('✅ verify:browser PASS (PC/iPhone SE 全ルート・例外0・HTTPエラー0・横はみ出し0px・AI1往復疎通OK)');
}

main().catch((err) => {
  console.error(`❌ [verify:browser ERROR] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
