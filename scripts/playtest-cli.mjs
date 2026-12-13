#!/usr/bin/env node
// ヘッドレスCLIプレイテスター起動ラッパー。
// esbuild（vite 同梱）で scripts/playtest-runner.ts を一時バンドルして実行する。追加パッケージ不要。
// 使い方: npm run playtest -- <start|play|interrupt|proposal-view|proposal-submit|objection|status> [options]
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = mkdtempSync(join(tmpdir(), 'fde-playtest-'));
const outFile = join(outDir, 'runner.mjs');

try {
  await build({
    entryPoints: [join(rootDir, 'scripts/playtest-runner.ts')],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'error',
    absWorkingDir: rootDir,
    tsconfig: join(rootDir, 'tsconfig.json'),
    define: { 'import.meta.env': '{}' },
    // ESM バンドル内で CJS 依存の require が残っても動くようにする
    banner: {
      js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
    },
  });
  const { main } = await import(pathToFileURL(outFile).href);
  const code = await main(process.argv.slice(2));
  process.exitCode = typeof code === 'number' ? code : 0;
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
