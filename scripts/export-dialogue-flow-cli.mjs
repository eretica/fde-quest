#!/usr/bin/env node
// 決定論的な構造化会話フロー出力CLI（JSON + Markdown台本）。
// 使い方: npm run export:flow -- --case case11_knowledge_foundation [--out-dir .ai-reports/dialogue-flows]
//        npm run export:flow -- --all
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = mkdtempSync(join(tmpdir(), 'fde-export-flow-'));
const outFile = join(outDir, 'runner.mjs');

try {
  await build({
    entryPoints: [join(rootDir, 'scripts/export-dialogue-flow.ts')],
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
