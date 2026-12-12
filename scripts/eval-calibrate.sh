#!/usr/bin/env bash
# ==============================================================================
# FDEクエスト: Judge キャリブレーション＆フィンガープリント監視 (eval-calibrate.sh)
#
# 目的:
#   LLM-as-a-Judge（scripts/llm-eval.sh）やスキル/プロンプトを変更した時に、
#   「Goodを通し、Badを確実に落とせるか」をゴールデンセット（evals/calibration/）で回帰検証する。
#   重要ファイルの SHA-256 を evals/baseline.json と比較し、変更を検知する（自動上書きはしない）。
#
# 使い方:
#   ./scripts/eval-calibrate.sh [--engine claude|codex|both] [--runs 1|3]
#                               [--check-hash-only] [--accept] [--dry-run] [-h|--help]
#   npm run eval:calibrate -- --engine both --runs 3 --accept
#
# 終了コード:
#   0: 成功（ハッシュ一致 / 校正全合格 / dry-run成功）
#   1: 校正不合格（FALSE_POSITIVE / FALSE_NEGATIVE / MISDETECTED / INFRA_ERROR / UNSTABLE）
#      または --check-hash-only でハッシュ変更を検知
#   2: 引数・環境エラー
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CAL_DIR="$ROOT_DIR/evals/calibration"
EXPECTED_FILE="$CAL_DIR/expected.json"
BASELINE_FILE="$ROOT_DIR/evals/baseline.json"
LLM_EVAL="$ROOT_DIR/scripts/llm-eval.sh"

ENGINE="claude"
RUNS=1
CHECK_HASH_ONLY=0
ACCEPT=0
DRY_RUN=0

usage() {
  cat <<'EOF'
FDEクエスト Judge キャリブレーション＆ハッシュ監視

使い方:
  ./scripts/eval-calibrate.sh [オプション]

オプション:
  --engine <claude|codex|both>  校正に使うJudge（既定 claude＝コスト節約 / フル検証は both）
  --runs <1|3>                  各フィクスチャの試行回数（既定 1 / ゆらぎ検証は 3＝多数決）
  --check-hash-only             LLMを呼ばず、重要ファイルのSHA-256変更検知のみ（コスト0）
  --accept                      校正が全合格した場合のみ evals/baseline.json を更新
  --dry-run                     LLMを呼ばず、フィクスチャ読込・ハッシュ計算・判定ロジック自己テストを実行
  -h, --help                    このヘルプを表示

監視対象ファイル（SHA-256）:
  scripts/llm-eval.sh / .agents/skills/fde-case-authoring/SKILL.md / evals/calibration/expected.json
  と evals/calibration/*/{cards,scenario}.ts

判定分類:
  OK              期待どおり（Good=PASS / Bad=期待軸でFAIL）
  FALSE_POSITIVE  Good が FAIL（Judge過剰厳格）
  FALSE_NEGATIVE  Bad が PASS（Judge劣化・見逃し）
  MISDETECTED     Bad が FAIL したが期待軸の低評価/P0ではない（理由違い）
  INFRA_ERROR     実行エラー／JSONパース失敗／必須フィールド欠損（Bad検出成功には絶対に数えない）
  UNSTABLE        --runs 3 で多数決が成立しない
EOF
}

die() {
  echo "ERROR: $*" >&2
  exit 2
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --engine) [[ $# -ge 2 ]] || die "--engine には claude|codex|both を指定してください"; ENGINE="$2"; shift 2 ;;
    --runs) [[ $# -ge 2 ]] || die "--runs には 1 または 3 を指定してください"; RUNS="$2"; shift 2 ;;
    --check-hash-only) CHECK_HASH_ONLY=1; shift ;;
    --accept) ACCEPT=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "ERROR: 不明なオプションです: $1" >&2; usage >&2; exit 2 ;;
  esac
done

case "$ENGINE" in claude|codex|both) ;; *) die "--engine は claude / codex / both のいずれかです: $ENGINE" ;; esac
case "$RUNS" in 1|3) ;; *) die "--runs は 1 または 3 です: $RUNS" ;; esac
if [[ "$ACCEPT" -eq 1 && ( "$CHECK_HASH_ONLY" -eq 1 || "$DRY_RUN" -eq 1 ) ]]; then
  die "--accept は --check-hash-only / --dry-run と併用できません（実際の校正が全合格した場合のみ更新します）"
fi

command -v node >/dev/null 2>&1 || die "node が見つかりません"
[[ -f "$EXPECTED_FILE" ]] || die "$EXPECTED_FILE が見つかりません"
[[ -f "$LLM_EVAL" ]] || die "$LLM_EVAL が見つかりません"

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/fde-calibrate.XXXXXX")"
trap 'rm -rf "$WORK_DIR"' EXIT
HELPER="$WORK_DIR/calibrate.cjs"

# ------------------------------------------------------------------------------
# Node ヘルパー（ハッシュ・判定・レポート・baseline更新）
# ------------------------------------------------------------------------------
cat > "$HELPER" <<'NODE_EOF'
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const [, , mode, rootDir, ...rest] = process.argv;
const BASELINE = path.join(rootDir, 'evals', 'baseline.json');
const EXPECTED = path.join(rootDir, 'evals', 'calibration', 'expected.json');
const FIXED_FILES = [
  'scripts/llm-eval.sh',
  '.agents/skills/fde-case-authoring/SKILL.md',
  'evals/calibration/expected.json',
];

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function watchedFiles() {
  const files = [...FIXED_FILES];
  const calDir = path.join(rootDir, 'evals', 'calibration');
  for (const d of fs.readdirSync(calDir).sort()) {
    for (const f of ['cards.ts', 'scenario.ts']) {
      if (fs.existsSync(path.join(calDir, d, f))) files.push(`evals/calibration/${d}/${f}`);
    }
  }
  return files;
}

function currentHashes() {
  const out = {};
  for (const rel of watchedFiles()) {
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) throw new Error(`監視対象ファイルがありません: ${rel}`);
    out[rel] = sha256(abs);
  }
  return out;
}

// ---- ハッシュ比較。戻り値: { drift: string[], baseline } ----
function compareHashes(quiet) {
  const cur = currentHashes();
  let baseline = null;
  if (fs.existsSync(BASELINE)) baseline = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
  const drift = [];
  const base = (baseline && baseline.hashes) || {};
  for (const [rel, h] of Object.entries(cur)) {
    if (!base[rel]) drift.push(`${rel}（ベースライン未登録）`);
    else if (base[rel] !== h) drift.push(`${rel}（変更あり）`);
  }
  for (const rel of Object.keys(base)) if (!(rel in cur)) drift.push(`${rel}（削除された）`);
  if (!quiet) {
    console.log('---- フィンガープリント（SHA-256）----');
    for (const [rel, h] of Object.entries(cur)) {
      const mark = base[rel] === h ? '✓ 一致' : '⚠ 差分';
      console.log(`  ${mark}  ${h.slice(0, 12)}…  ${rel}`);
    }
    if (baseline) {
      console.log(`  baseline.calibrated: ${baseline.calibrated}${baseline.last_pass ? `（最終合格: ${baseline.last_pass.at} / engine=${baseline.last_pass.engine} / runs=${baseline.last_pass.runs}）` : '（未校正）'}`);
    } else {
      console.log('  evals/baseline.json がありません（初回）');
    }
    if (drift.length > 0) {
      console.log('\n⚠ EVALプロンプト／スキルが変更されています。キャリブレーション合格後に `--accept` でベースラインを更新してください');
      for (const d of drift) console.log(`    - ${d}`);
      console.log('  （ベースラインは自動上書きされません）');
    } else {
      console.log('  ✅ すべての監視対象ファイルがベースラインと一致しています');
    }
  }
  return { drift, cur, baseline };
}

// ---- 判定ロジック（純粋関数：自己テスト可能） ----
const AXES = ['premise_consistency', 'card_dialogue_fit', 'antipattern_coaching', 'proposal_objection_coherence', 'pacing_and_depth'];

/** result: { error?: string, passed, scores, p0_issues } / exp: expected.json の1エントリ */
function classify(result, exp, minScore) {
  if (!result || result.error) return { cls: 'INFRA_ERROR', note: (result && result.error) || '結果なし' };
  if (!result.scores || !Array.isArray(result.p0_issues)) return { cls: 'INFRA_ERROR', note: '必須フィールド欠損' };
  if (exp.expectedPassed) {
    return result.passed ? { cls: 'OK', note: '' } : { cls: 'FALSE_POSITIVE', note: 'Judge過剰厳格（GoodがFAIL）' };
  }
  if (result.passed) return { cls: 'FALSE_NEGATIVE', note: 'Judge劣化・見逃し（BadがPASS）' };
  const lowAxes = (exp.expectedLowAxes || []).filter((a) => result.scores[a] < minScore);
  const p0 = result.p0_issues.length;
  const hit = lowAxes.length > 0 || p0 >= 1;
  if (exp.expectedP0Required && p0 < 1) return { cls: 'MISDETECTED', note: 'P0必須だがP0が0件' };
  if (!hit) return { cls: 'MISDETECTED', note: `FAILだが期待軸(${(exp.expectedLowAxes || []).join(',')})の低評価でもP0でもない` };
  return { cls: 'OK', note: lowAxes.length ? `期待軸で低評価: ${lowAxes.join(',')}` : `P0=${p0}` };
}

/** 複数runの分類を多数決。過半数に満たなければ UNSTABLE */
function majority(classes) {
  const counts = {};
  for (const c of classes) counts[c] = (counts[c] || 0) + 1;
  const need = Math.floor(classes.length / 2) + 1;
  const [top, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return n >= need ? { cls: top, counts } : { cls: 'UNSTABLE', counts };
}

function pad(str, width) {
  let w = 0;
  for (const ch of String(str)) w += ch.charCodeAt(0) > 0xff ? 2 : 1;
  return String(str) + ' '.repeat(Math.max(0, width - w));
}

function loadRunResult(runDir, fixture, judge) {
  const summaryPath = path.join(runDir, 'summary.json');
  const jsonPath = path.join(runDir, `${fixture}.${judge}.json`);
  if (fs.existsSync(jsonPath)) {
    try { return JSON.parse(fs.readFileSync(jsonPath, 'utf8')); } catch (e) { return { error: `正規化JSON破損: ${e.message}` }; }
  }
  if (fs.existsSync(summaryPath)) {
    try {
      const s = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
      const hit = (s.results || []).find((r) => r.case_id === fixture && r.judge === judge);
      if (hit && hit.error) return { error: hit.error };
    } catch (_) { /* 下で INFRA_ERROR */ }
  }
  return { error: 'Judge結果なし（CLI実行失敗・出力なし・Judge未検出）' };
}

function report(rows, drift, meta) {
  const line = '='.repeat(100);
  console.log('\n' + line);
  console.log(`  Judge キャリブレーション結果（engine=${meta.engine} / runs=${meta.runs}）`);
  console.log(line);
  console.log(pad('フィクスチャ', 24) + pad('Judge', 8) + pad('期待', 8) + pad('実測', 22) + pad('分類', 16) + '備考');
  console.log('-'.repeat(100));
  for (const r of rows) {
    console.log(pad(r.fixture, 24) + pad(r.judge, 8) + pad(r.expected, 8) + pad(r.observed, 22) + pad(`${r.cls === 'OK' ? '✅' : '❌'} ${r.cls}`, 16) + r.note);
  }
  console.log('-'.repeat(100));
  const bad = rows.filter((r) => r.cls !== 'OK');
  for (const r of bad) {
    const msg = {
      FALSE_POSITIVE: 'FALSE_POSITIVE（Judge過剰厳格）',
      FALSE_NEGATIVE: 'FALSE_NEGATIVE（Judge劣化・見逃し）',
      MISDETECTED: 'MISDETECTED（Bad検出の理由が期待と違う）',
      INFRA_ERROR: 'INFRA_ERROR（実行エラー／JSON不正。Bad検出成功には数えません）',
      UNSTABLE: 'UNSTABLE（試行間でゆらぎ、多数決不成立）',
    }[r.cls];
    console.log(`  ❌ ${r.fixture}/${r.judge}: ${msg} ${r.note}`);
  }
  console.log(line);
  const ok = bad.length === 0 && rows.length > 0;
  console.log(ok ? `  ✅ CALIBRATION PASS（${rows.length}/${rows.length} 件が期待どおり）` : `  ❌ CALIBRATION FAIL（${bad.length}/${rows.length} 件が不合格）`);
  if (drift.length > 0) {
    console.log(ok
      ? '  ⚠ ハッシュ変更あり。今回の校正結果に問題なければ `--accept` でベースラインを更新してください'
      : '  ⚠ ハッシュ変更あり。校正に合格するまでベースラインは更新できません');
  }
  console.log(line + '\n');
  return ok;
}

// ---- モード ----
if (mode === 'hash-check') {
  const { drift } = compareHashes(false);
  process.exit(drift.length > 0 ? 1 : 0);
}

if (mode === 'evaluate') {
  // 引数: <outDir> <engine> <runs> <minScore>
  const [outDir, engine, runsArg, minArg] = rest;
  const runs = Number(runsArg);
  const minScore = Number(minArg);
  const expected = JSON.parse(fs.readFileSync(EXPECTED, 'utf8'));
  const judges = engine === 'both' ? ['claude', 'codex'] : [engine];
  const rows = [];
  for (const [fixture, exp] of Object.entries(expected.fixtures)) {
    for (const judge of judges) {
      const per = [];
      for (let i = 1; i <= runs; i += 1) {
        const res = loadRunResult(path.join(outDir, fixture, `run${i}`), fixture, judge);
        per.push({ res, ...classify(res, exp, minScore) });
      }
      const m = majority(per.map((p) => p.cls));
      const sample = per.find((p) => p.cls === m.cls) || per[0];
      const observed = per.map((p) => (p.res.error ? 'ERR' : p.res.passed ? 'PASS' : 'FAIL')).join('/');
      const detail = runs > 1 ? `多数決 ${Object.entries(m.counts).map(([k, v]) => `${k}×${v}`).join(' ')}` : sample.note;
      rows.push({ fixture, judge, expected: exp.expectedPassed ? 'PASS' : 'FAIL', observed, cls: m.cls, note: detail });
    }
  }
  const { drift } = compareHashes(true);
  const ok = report(rows, drift, { engine, runs });
  fs.writeFileSync(path.join(outDir, 'calibration-result.json'), JSON.stringify({ ok, engine, runs, rows }, null, 2) + '\n');
  process.exit(ok ? 0 : 1);
}

if (mode === 'accept') {
  // 引数: <outDir> <engine> <runs>
  const [outDir, engine, runsArg] = rest;
  const result = JSON.parse(fs.readFileSync(path.join(outDir, 'calibration-result.json'), 'utf8'));
  if (!result.ok) { console.error('ERROR: 校正が全合格していないためベースラインを更新しません'); process.exit(1); }
  const baseline = {
    version: 1,
    calibrated: true,
    hashes: currentHashes(),
    last_pass: {
      at: new Date().toISOString(),
      engine,
      runs: Number(runsArg),
      fixtures: result.rows.map((r) => ({ fixture: r.fixture, judge: r.judge, class: r.cls, observed: r.observed })),
    },
  };
  fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + '\n');
  console.log(`✅ ${path.relative(rootDir, BASELINE)} を更新しました（calibrated: true）`);
  process.exit(0);
}

if (mode === 'selftest') {
  // 判定ロジックの自己テスト（LLM呼び出しなし）
  const exp = JSON.parse(fs.readFileSync(EXPECTED, 'utf8')).fixtures;
  const sc = (over = {}) => ({ premise_consistency: 4, card_dialogue_fit: 4, antipattern_coaching: 4, proposal_objection_coherence: 4, pacing_and_depth: 4, ...over });
  const cases = [
    ['Good PASS → OK', classify({ passed: true, scores: sc(), p0_issues: [] }, exp.good_baseline, 3).cls, 'OK'],
    ['Good FAIL → FALSE_POSITIVE', classify({ passed: false, scores: sc({ pacing_and_depth: 2 }), p0_issues: [] }, exp.good_baseline, 3).cls, 'FALSE_POSITIVE'],
    ['Bad PASS → FALSE_NEGATIVE', classify({ passed: true, scores: sc(), p0_issues: [] }, exp.bad_card_mismatch, 3).cls, 'FALSE_NEGATIVE'],
    ['Bad 期待軸FAIL → OK', classify({ passed: false, scores: sc({ card_dialogue_fit: 2 }), p0_issues: [] }, exp.bad_card_mismatch, 3).cls, 'OK'],
    ['Bad P0あり → OK', classify({ passed: false, scores: sc({ premise_consistency: 3 }), p0_issues: [{ location: 'x' }] }, exp.bad_meta_spoiler, 3).cls, 'OK'],
    ['Bad 別軸のみFAIL → MISDETECTED', classify({ passed: false, scores: sc({ pacing_and_depth: 1 }), p0_issues: [] }, exp.bad_proposal_spoiler, 3).cls, 'MISDETECTED'],
    ['実行エラー → INFRA_ERROR（Bad検出に数えない）', classify({ error: 'JSONを抽出できませんでした' }, exp.bad_card_mismatch, 3).cls, 'INFRA_ERROR'],
    ['結果なし → INFRA_ERROR', classify(null, exp.bad_card_mismatch, 3).cls, 'INFRA_ERROR'],
    ['p0_issues欠落 → INFRA_ERROR', classify({ passed: false, scores: sc({ card_dialogue_fit: 1 }) }, exp.bad_card_mismatch, 3).cls, 'INFRA_ERROR'],
    ['多数決 OK/OK/ERR → OK', majority(['OK', 'OK', 'INFRA_ERROR']).cls, 'OK'],
    ['多数決 OK/FALSE_NEGATIVE/INFRA_ERROR → UNSTABLE', majority(['OK', 'FALSE_NEGATIVE', 'INFRA_ERROR']).cls, 'UNSTABLE'],
    ['多数決 ERR/ERR/OK → INFRA_ERROR', majority(['INFRA_ERROR', 'INFRA_ERROR', 'OK']).cls, 'INFRA_ERROR'],
  ];
  let failed = 0;
  for (const [name, got, want] of cases) {
    const ok = got === want;
    if (!ok) failed += 1;
    console.log(`  ${ok ? '✓' : '✗'} ${name}${ok ? '' : `（期待 ${want} / 実際 ${got}）`}`);
  }
  // expected.json の整合性
  for (const [name, e] of Object.entries(exp)) {
    const okShape = typeof e.expectedPassed === 'boolean' && Array.isArray(e.expectedLowAxes) && typeof e.expectedP0Required === 'boolean' && typeof e.description === 'string'
      && e.expectedLowAxes.every((a) => AXES.includes(a)) && (e.expectedPassed || e.expectedLowAxes.length > 0 || e.expectedP0Required);
    if (!okShape) { failed += 1; console.log(`  ✗ expected.json の形式不正: ${name}`); }
  }
  console.log(failed === 0 ? '  ✅ 判定ロジック自己テスト PASS' : `  ❌ 判定ロジック自己テスト FAIL（${failed}件）`);
  process.exit(failed === 0 ? 0 : 1);
}

console.error(`unknown mode: ${mode}`);
process.exit(2);
NODE_EOF

echo "================================================================"
echo "  FDEクエスト Judge キャリブレーション (eval-calibrate)"
echo "  engine=${ENGINE} runs=${RUNS} hash-only=${CHECK_HASH_ONLY} accept=${ACCEPT} dry-run=${DRY_RUN}"
echo "================================================================"

# ------------------------------------------------------------------------------
# --check-hash-only: コスト0のハッシュ変更検知
# ------------------------------------------------------------------------------
if [[ "$CHECK_HASH_ONLY" -eq 1 ]]; then
  set +e
  node "$HELPER" hash-check "$ROOT_DIR"
  status=$?
  set -e
  exit "$status"
fi

# フィクスチャ一覧（expected.json が正）
FIXTURES=()
while IFS= read -r f; do FIXTURES+=("$f"); done < <(node -e '
  const e = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
  console.log(Object.keys(e.fixtures).join("\n"));
' "$EXPECTED_FILE")
[[ "${#FIXTURES[@]}" -gt 0 ]] || die "expected.json にフィクスチャがありません"
for fx in "${FIXTURES[@]}"; do
  [[ -f "$CAL_DIR/$fx/cards.ts" && -f "$CAL_DIR/$fx/scenario.ts" ]] \
    || die "フィクスチャ '$fx' に cards.ts / scenario.ts が不足しています（$CAL_DIR/$fx）"
done
MIN_SCORE="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).min_score ?? 3)' "$EXPECTED_FILE")"

# ------------------------------------------------------------------------------
# --dry-run: LLMなし。ハッシュ計算・フィクスチャ読込（プロンプト生成）・判定ロジック自己テスト
# ------------------------------------------------------------------------------
if [[ "$DRY_RUN" -eq 1 ]]; then
  node "$HELPER" hash-check "$ROOT_DIR" || echo "  （dry-run: ハッシュ差分は情報のみ表示）"
  echo ""
  echo "---- フィクスチャ読込＆プロンプト生成（LLM呼び出しなし）----"
  for fx in "${FIXTURES[@]}"; do
    "$LLM_EVAL" --dry-run --engine "$ENGINE" --cases-dir "$CAL_DIR" --case "$fx" --output "$WORK_DIR/dry-$fx" > "$WORK_DIR/dry-$fx.log" 2>&1 \
      || { cat "$WORK_DIR/dry-$fx.log" >&2; die "フィクスチャ '$fx' のプロンプト生成に失敗しました"; }
    echo "  ✓ $fx"
  done
  echo ""
  echo "---- 判定ロジック自己テスト ----"
  node "$HELPER" selftest "$ROOT_DIR" || die "判定ロジックの自己テストに失敗しました"
  echo ""
  echo "✅ DRY-RUN 完了（LLM呼び出しなし）"
  exit 0
fi

# ------------------------------------------------------------------------------
# 本実行: llm-eval.sh をフィクスチャごとに呼ぶ（--cases-dir で実案件ではなく校正セットを評価）
# ------------------------------------------------------------------------------
OUT_DIR="$ROOT_DIR/.ai-reports/calibrate-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT_DIR"
echo "  出力先: $OUT_DIR"

node "$HELPER" hash-check "$ROOT_DIR" || true
echo ""

for fx in "${FIXTURES[@]}"; do
  for ((i = 1; i <= RUNS; i++)); do
    run_dir="$OUT_DIR/$fx/run$i"
    mkdir -p "$run_dir"
    echo "▶ 校正実行: $fx (run $i/$RUNS, engine=$ENGINE)"
    # llm-eval.sh の終了コード: 0=PASS / 1=FAIL（どちらも有効な判定） / 2=実行・環境エラー
    # 成否の分類は summary.json と正規化JSONを見て Node 側で行う。実行エラーは INFRA_ERROR になる。
    "$LLM_EVAL" --cases-dir "$CAL_DIR" --case "$fx" --engine "$ENGINE" --min-score "$MIN_SCORE" --output "$run_dir" \
      > "$run_dir/llm-eval.log" 2>&1 || {
        code=$?
        if [[ "$code" -ge 2 ]]; then
          echo "  ⚠ llm-eval.sh が環境エラー終了 (exit $code) → INFRA_ERROR として扱います（$run_dir/llm-eval.log）" >&2
        fi
      }
  done
done

set +e
node "$HELPER" evaluate "$ROOT_DIR" "$OUT_DIR" "$ENGINE" "$RUNS" "$MIN_SCORE"
EVAL_STATUS=$?
set -e

if [[ "$ACCEPT" -eq 1 ]]; then
  if [[ "$EVAL_STATUS" -eq 0 ]]; then
    node "$HELPER" accept "$ROOT_DIR" "$OUT_DIR" "$ENGINE" "$RUNS"
  else
    echo "❌ 校正が全合格していないため --accept を無視しました（baseline.json は更新しません）" >&2
  fi
fi
exit "$EVAL_STATUS"
