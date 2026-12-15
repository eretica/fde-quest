/**
 * 決定論の意味整合検査 CLI 本体（scripts/check-semantic-cli.mjs が esbuild でバンドルして実行）。ADR-0013。
 * 使い方: npm run check:semantic -- [--case <id>] [--only A,B] [--verbose] [--json <file>]
 * 終了コード: FAIL が1件でもあれば 1（WARN・ALLOWED では落とさない）。
 */
import { writeFileSync } from 'node:fs';
import { SCENARIOS } from '@/data';
import { formatSemanticReport, runSemanticChecks, type SemanticCheckId } from '@/data/semantic';

export async function main(argv: string[]): Promise<number> {
  const get = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const caseId = get('--case');
  const only = get('--only')?.split(',').map((s) => s.trim().toUpperCase()) as SemanticCheckId[] | undefined;
  const verbose = argv.includes('--verbose');
  const jsonOut = get('--json');

  const scenarios = caseId ? SCENARIOS.filter((s) => s.id === caseId) : SCENARIOS;
  if (scenarios.length === 0) {
    console.error(`案件が見つかりません: ${caseId}`);
    return 2;
  }
  const t0 = performance.now();
  const report = runSemanticChecks(scenarios, { only });
  const ms = Math.round(performance.now() - t0);
  // --case 指定時は他案件の allowlist を古い扱いにしない
  if (caseId) report.staleAllowKeys = report.staleAllowKeys.filter((k) => k.split(':')[2] === caseId);
  console.log(formatSemanticReport(report, { verbose }));
  console.log(`所要時間: ${ms}ms（${scenarios.length} 案件）`);
  if (jsonOut) {
    writeFileSync(jsonOut, JSON.stringify({ ...report, elapsedMs: ms }, null, 2));
    console.log(`JSON: ${jsonOut}`);
  }
  return report.failCount > 0 ? 1 : 0;
}
