/**
 * 決定論の意味整合検査（ADR-0013）のまとめ役。
 * ビルド・検証時専用（npm run check:semantic / vitest）。実行時のエンジン・UI からは import しない。
 * LLM Judge（eval:llm / qa:audit）の全文チェックを置き換えるものではなく、機械的に分かる矛盾を先に落とす。
 */
import type { CaseScenario } from '@/types';
import { SEMANTIC_ALLOWLIST } from './allowlist';
import { checkDialoguePresence } from './checkDialoguePresence';
import { checkFollowupCoherence } from './checkFollowupCoherence';
import { checkFrameAlignment } from './checkFrameAlignment';
import { checkMetaWords } from './checkMetaWords';
import { checkNemawashiDialogueFit } from './checkNemawashiDialogueFit';
import { checkObjectionPremise } from './checkObjectionPremise';
import { checkScoringInvariants } from './checkScoringInvariants';
import { checkUnheardNumbers } from './checkUnheardNumbers';
import type {
  SemanticAllowEntry,
  SemanticCheckId,
  SemanticCoverage,
  SemanticFinding,
} from './types';

export * from './types';

export interface SemanticReport {
  findings: SemanticFinding[];
  coverage: SemanticCoverage[];
  /** allowlist にあるが、もう検出されないキー（古くなった登録） */
  staleAllowKeys: string[];
  /** 検査ごとの所要時間（ms） */
  timings: Partial<Record<SemanticCheckId, number>>;
  failCount: number;
  warnCount: number;
  allowedCount: number;
}

const CHECKS: Array<[SemanticCheckId, (s: CaseScenario[]) => { findings: SemanticFinding[]; coverage: SemanticCoverage[] }]> = [
  ['A', checkObjectionPremise],
  ['B', checkScoringInvariants],
  ['C', checkDialoguePresence],
  ['D', checkMetaWords],
  ['E', checkUnheardNumbers],
  ['F', checkFollowupCoherence],
  ['G', checkFrameAlignment],
  ['H', checkNemawashiDialogueFit],
];

export function applyAllowlist(
  findings: SemanticFinding[],
  allowlist: SemanticAllowEntry[]
): { findings: SemanticFinding[]; staleAllowKeys: string[] } {
  const byKey = new Map(allowlist.map((e) => [e.key, e]));
  const used = new Set<string>();
  const out = findings.map((f) => {
    const entry = byKey.get(f.key);
    if (!entry || f.level !== 'FAIL') return f;
    used.add(f.key);
    return { ...f, level: 'ALLOWED' as const, allowReason: entry.reason };
  });
  return { findings: out, staleAllowKeys: allowlist.filter((e) => !used.has(e.key)).map((e) => e.key) };
}

export function runSemanticChecks(
  scenarios: CaseScenario[],
  options: { only?: SemanticCheckId[]; allowlist?: SemanticAllowEntry[] } = {}
): SemanticReport {
  const allowlist = options.allowlist ?? SEMANTIC_ALLOWLIST;
  const raw: SemanticFinding[] = [];
  const coverage: SemanticCoverage[] = [];
  const timings: SemanticReport['timings'] = {};
  for (const [id, fn] of CHECKS) {
    if (options.only && !options.only.includes(id)) continue;
    const t0 = performance.now();
    const r = fn(scenarios);
    timings[id] = Math.round(performance.now() - t0);
    raw.push(...r.findings);
    coverage.push(...r.coverage);
  }
  const { findings, staleAllowKeys } = applyAllowlist(raw, allowlist);
  // 一部の検査だけを回したときは、対象外の検査の allowlist を古い扱いにしない
  const ran = new Set(coverage.map((c) => c.check));
  const stale = staleAllowKeys.filter((k) => ran.has(k.split(':')[0] as SemanticCheckId));
  return {
    findings,
    coverage,
    staleAllowKeys: stale,
    timings,
    failCount: findings.filter((f) => f.level === 'FAIL').length,
    warnCount: findings.filter((f) => f.level === 'WARN').length,
    allowedCount: findings.filter((f) => f.level === 'ALLOWED').length,
  };
}

const CHECK_LABEL: Record<SemanticCheckId, string> = {
  A: '反論×許容提案',
  B: '採点不変条件',
  C: '登場者・先ほど',
  D: 'メタ語',
  E: '未聴取数値',
  F: '追撃整合・旧仕様',
  G: '意味フレーム整合',
  H: '根回し・決裁対話整合',
};

/** 端末向けの要約。verbose なら WARN も全件、そうでなければ検査×コードごとの件数と代表例 */
export function formatSemanticReport(report: SemanticReport, opts: { verbose?: boolean } = {}): string {
  const lines: string[] = [];
  lines.push('== 決定論 意味整合検査（ADR-0013） ==');
  for (const c of report.coverage) {
    const pct = c.total === 0 ? 100 : Math.round((c.examined / c.total) * 100);
    const ms = report.timings[c.check];
    lines.push(`[${c.check}] ${c.label}: 検査対象率 ${c.examined}/${c.total} (${pct}%)${ms !== undefined ? ` ${ms}ms` : ''}${c.note ? ` — ${c.note}` : ''}`);
  }
  lines.push('');
  const groups = new Map<string, SemanticFinding[]>();
  for (const f of report.findings) {
    const g = `${f.check}|${f.level}|${f.code}`;
    groups.set(g, [...(groups.get(g) ?? []), f]);
  }
  const order: Record<string, number> = { FAIL: 0, ALLOWED: 1, WARN: 2 };
  const keys = [...groups.keys()].sort((a, b) => {
    const [ca, la] = a.split('|');
    const [cb, lb] = b.split('|');
    return (ca ?? '').localeCompare(cb ?? '') || (order[la ?? ''] ?? 9) - (order[lb ?? ''] ?? 9) || a.localeCompare(b);
  });
  for (const g of keys) {
    const list = groups.get(g)!;
    const [check, level, code] = g.split('|') as [SemanticCheckId, string, string];
    lines.push(`${level === 'FAIL' ? '❌' : level === 'ALLOWED' ? '☑️ ' : '⚠️ '} [${check}:${CHECK_LABEL[check]}] ${level} ${code} × ${list.length}`);
    const show = opts.verbose || level === 'FAIL' ? list : list.slice(0, 3);
    for (const f of show) {
      lines.push(`    - ${f.caseId} ${f.location}: ${f.message}${f.allowReason ? `（allowlist: ${f.allowReason}）` : ''}`);
    }
    if (show.length < list.length) lines.push(`    …ほか ${list.length - show.length} 件（--verbose で全件）`);
  }
  if (report.staleAllowKeys.length > 0) {
    lines.push('');
    lines.push(`⚠️  allowlist の古い登録 ${report.staleAllowKeys.length} 件（もう検出されません。削除してください）:`);
    for (const k of report.staleAllowKeys) lines.push(`    - ${k}`);
  }
  lines.push('');
  lines.push(`結果: FAIL ${report.failCount} / ALLOWED ${report.allowedCount} / WARN ${report.warnCount}`);
  return lines.join('\n');
}
