#!/usr/bin/env node
// 決定論の意味整合検査（ADR-0013）起動ラッパー。qa-paths-cli.mjs と同じく esbuild（vite 同梱）で一時バンドルして実行する。
// 使い方: npm run check:semantic -- [--case <id>] [--only A,B] [--verbose] [--json <file>]
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = mkdtempSync(join(tmpdir(), 'fde-check-semantic-'));
const outFile = join(outDir, 'runner.mjs');

try {
  await build({
    entryPoints: [join(rootDir, 'scripts/check-semantic.ts')],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'error',
    absWorkingDir: rootDir,
    tsconfig: join(rootDir, 'tsconfig.json'),
    define: { 'import.meta.env': '{}' },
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
