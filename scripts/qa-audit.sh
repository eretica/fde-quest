#!/usr/bin/env bash
# ==============================================================================
# FDEクエスト: 代表6経路の一括会話LLM監査 (qa-audit.sh)
#
# 目的:
#   `npm run qa:paths` が生成した <caseId>.transcripts.json（6経路の実会話台本＋既知情報）を、
#   1案件につき【1回のLLM呼び出し】でまとめて監査し、構造化JSONで保存する（低コスト）。
#
# 使い方:
#   ./scripts/qa-audit.sh --case <id> [--engine claude|codex] [--paths-dir <dir>] [--output <dir>] [--dry-run]
#   npm run qa:audit -- --case case01 --engine claude
#
# 終了コード:
#   0: overallVerdict が PASS / WARN
#   1: overallVerdict が FAIL（P0 が1件以上）または LLM 出力が不正
#   2: 引数・環境エラー
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

TARGET_CASE=""
ENGINE="claude"
PATHS_DIR=""
OUTPUT_DIR=""
DRY_RUN=0

usage() {
  cat <<'EOF'
FDEクエスト 代表6経路の一括会話LLM監査（1案件=1回のLLM呼び出し）

使い方:
  ./scripts/qa-audit.sh --case <caseId> [オプション]

オプション:
  --case <caseId>          監査する案件ID（必須）
  --engine <claude|codex>  claude: /opt/homebrew/bin/claude -p --model sonnet（既定）
                           codex : asdf実体の codex exec --skip-git-repo-check
  --paths-dir <dir>        qa:paths の出力ディレクトリ（<caseId>.transcripts.json を含む）。
                           省略時は `npm run qa:paths -- --case <id>` を先に自動実行する
  --output <dir>           出力先（既定 .ai-reports/qa-audit-<timestamp>/）
  --dry-run                LLMを呼ばず、プロンプト生成と出力正規化の自己テストのみ実行
  -h, --help               このヘルプを表示

監査観点:
  1. 未聴取の事実を共有済み扱いしていないか
  2. 怒られる/成功する理由がその時点で納得できるか
  3. 助言（コーチング）が実行可能か
  4. 1ミス復帰・取りこぼし・地雷踏みの結末まで因果が通っているか
  5. ゲームバランス上の懸念

出力: <output>/<caseId>.<engine>.json
  { caseId, engine, overallVerdict: PASS|WARN|FAIL,
    findings: [{ pathId, turn, severity: P0|P1|P2, quotedLine, reason, suggestion }], balanceNotes: [] }
EOF
}

die() {
  echo "ERROR: $*" >&2
  exit 2
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --case)
      [[ $# -ge 2 ]] || die "--case には案件IDを指定してください"
      TARGET_CASE="$2"
      shift 2
      ;;
    --engine)
      [[ $# -ge 2 ]] || die "--engine には claude|codex を指定してください"
      ENGINE="$2"
      shift 2
      ;;
    --paths-dir)
      [[ $# -ge 2 ]] || die "--paths-dir にはディレクトリを指定してください"
      PATHS_DIR="$2"
      shift 2
      ;;
    --output)
      [[ $# -ge 2 ]] || die "--output には出力ディレクトリを指定してください"
      OUTPUT_DIR="$2"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "ERROR: 不明なオプションです: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

[[ -n "$TARGET_CASE" ]] || { usage >&2; die "--case は必須です"; }
case "$ENGINE" in
  claude|codex) ;;
  *) die "--engine は claude / codex のいずれかです: $ENGINE" ;;
esac

# ------------------------------------------------------------------------------
# CLI 解決（llm-eval.sh / run-codex-task.sh と同じ探索）
# ------------------------------------------------------------------------------
resolve_claude_bin() {
  if [[ -n "${CLAUDE_BIN:-}" && -x "${CLAUDE_BIN}" ]]; then echo "$CLAUDE_BIN"; return 0; fi
  if [[ -x "/opt/homebrew/bin/claude" ]]; then echo "/opt/homebrew/bin/claude"; return 0; fi
  if command -v claude >/dev/null 2>&1; then command -v claude; return 0; fi
  return 1
}

# asdf shim は .tool-versions 不在時に失敗するため実体を優先
resolve_codex_bin() {
  if [[ -n "${CODEX_BIN:-}" && -x "${CODEX_BIN}" ]]; then echo "$CODEX_BIN"; return 0; fi
  local asdf_candidate=""
  asdf_candidate="$(ls -1d "$HOME"/.asdf/installs/nodejs/*/bin/codex 2>/dev/null | sort -V | tail -n 1 || true)"
  if [[ -n "$asdf_candidate" && -x "$asdf_candidate" ]]; then
    export PATH="$(dirname "$asdf_candidate"):$PATH"
    echo "$asdf_candidate"
    return 0
  fi
  if command -v codex >/dev/null 2>&1; then command -v codex; return 0; fi
  return 1
}

CLI_BIN=""
if [[ "$ENGINE" == "claude" ]]; then
  CLI_BIN="$(resolve_claude_bin || true)"
  if [[ -z "$CLI_BIN" && "$DRY_RUN" -eq 0 ]]; then
    die "ローカル Claude Code CLI が見つかりません（CLAUDE_BIN または /opt/homebrew/bin/claude を確認）"
  fi
else
  CLI_BIN="$(resolve_codex_bin || true)"
  if [[ -z "$CLI_BIN" && "$DRY_RUN" -eq 0 ]]; then
    die "ローカル Codex CLI が見つかりません（CODEX_BIN または asdf の nodejs を確認）"
  fi
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
if [[ -z "$OUTPUT_DIR" ]]; then
  OUTPUT_DIR="$ROOT_DIR/.ai-reports/qa-audit-$STAMP"
fi
mkdir -p "$OUTPUT_DIR"

# ------------------------------------------------------------------------------
# 経路台本の用意（未指定なら qa:paths を自動実行）
# ------------------------------------------------------------------------------
if [[ -z "$PATHS_DIR" ]]; then
  PATHS_DIR="$OUTPUT_DIR/paths"
  echo "▶ qa:paths を実行して台本を生成します: $TARGET_CASE"
  # 不変条件 FAIL でも台本は出力されるため終了コードは無視し、台本の有無で判断する
  (cd "$ROOT_DIR" && node scripts/qa-paths-cli.mjs --case "$TARGET_CASE" --out "$PATHS_DIR") || true
fi
TRANSCRIPT_FILE="$PATHS_DIR/$TARGET_CASE.transcripts.json"
[[ -f "$TRANSCRIPT_FILE" ]] || die "台本が見つかりません: $TRANSCRIPT_FILE"

PROMPT_FILE="$OUTPUT_DIR/$TARGET_CASE.$ENGINE.prompt.txt"
RAW_FILE="$OUTPUT_DIR/$TARGET_CASE.$ENGINE.raw.txt"
RESULT_FILE="$OUTPUT_DIR/$TARGET_CASE.$ENGINE.json"

# ------------------------------------------------------------------------------
# プロンプト生成（台本JSONは1案件分をそのまま埋め込む＝LLM呼び出し1回）
# ------------------------------------------------------------------------------
build_prompt() {
  cat <<'EOF'
あなたはゲーム「FDEクエスト」（FDE=顧客先常駐エンジニアのヒアリング〜提案〜決裁を学ぶ会話ゲーム）のQA監査官です。
以下は1案件ぶんの【代表6経路の実プレイ台本】です。ツールやファイル参照は不要です。台本JSONだけを根拠に監査し、結果をJSONだけで返してください。

# 台本JSONの読み方
- paths[]: 6経路（optimal_s=順当 / reverse_or_detour=遠回り / missing_key_panel=重要パネル取りこぼし / one_mistake_recovery=1ミス復帰 / miss_spam=ミス連打 / landmine_hit=地雷・危険案）
- events[]: 時系列。phase=hearing/interrupt/proposal/objection/nemawashi/executive/result
- hearing の knownBeforeTurn: そのターン開始時点でプレイヤーが把握済みのパネルコード（confirmed=確定 / outlineOnly=輪郭のみ）
- panelCatalog: パネルコード→正式な事実（監査用の辞書。プレイヤーは確定するまで知らない）
- statements: 証言IDの辞書（targetStatementId・newStatementIds で参照）
- coachingShownToPlayer / coaching: ターン後にプレイヤーへ表示された助言

# 監査観点（すべて、台本に実際に現れる台詞・数値だけで判断すること）
1. 未聴取の事実の共有済み扱い: クライアントが、まだ聞かれていない／未確定のパネル事実（panelCatalog の中身）や「資料に書いた」前提を、既に共有済みのように話していないか。プレイヤー質問が未聴取の事実を前提にしていないか。
2. 理由の納得感: 怒られる（信頼減・ミス）／成功する（パネル解放・高評価）理由が、その時点の会話と既知情報から納得できるか。理不尽ミスや、唐突な本音の吐露・急な納得がないか。
3. 助言の実行可能性: コーチングが「なぜダメか」と「次に何をすればよいか」を、その時点の手札・既知情報で実行できる具体性で述べているか。ネタバレや、実行不能な助言（まだ持っていないカード・情報への言及）がないか。
4. 因果の貫通: 1ミス復帰・取りこぼし・地雷踏み・危険案の選択が、反論／根回し／社長質問／炎上IF／最終ランクまで因果が通っているか。結末のセリフが、実際に起きた経緯（採用案・提示した根拠）と矛盾しないか。
5. ゲームバランス: 6経路のランク・スコア・信頼推移を見て、順当経路と失敗経路の差、ミス連打の着地、信頼の張り付き、抜け道（ノーリスクで高評価）などの懸念。

# 重要度
- P0: プレイヤーを誤誘導／ゲームの前提を壊す明確な矛盾・未聴取事実のネタバレ・因果破綻。修正必須
- P1: 納得感を大きく損なう。修正推奨
- P2: 軽微な違和感・改善提案
指摘が無い観点は無理に作らないこと。確信が持てない推測は P2 に留め、quotedLine には台本からの【正確な引用】を入れること。

# 出力形式（JSONのみ。前置き・説明・コードフェンス禁止）
{
  "caseId": "<案件ID>",
  "engine": "<claude|codex>",
  "overallVerdict": "PASS" | "WARN" | "FAIL",
  "findings": [
    { "pathId": "<経路ID>", "turn": <数値。該当ターン。経路全体/終盤の場合は 0>, "severity": "P0" | "P1" | "P2",
      "quotedLine": "<台本からの引用>", "reason": "<なぜ問題か>", "suggestion": "<具体的な修正案>" }
  ],
  "balanceNotes": ["<バランス上の懸念を1行ずつ>"]
}
overallVerdict の基準: P0が1件以上=FAIL / P0なしでP1が1件以上=WARN / それ以外=PASS。

# 台本JSON
EOF
  cat "$TRANSCRIPT_FILE"
  echo
}

build_prompt > "$PROMPT_FILE"
PROMPT_BYTES="$(wc -c < "$PROMPT_FILE" | tr -d ' ')"

# ------------------------------------------------------------------------------
# 出力の抽出・正規化（Node）
# ------------------------------------------------------------------------------
NORMALIZER="$OUTPUT_DIR/.normalize-audit.mjs"
cat > "$NORMALIZER" <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';

const [rawFile, outFile, caseId, engine] = process.argv.slice(2);
const raw = readFileSync(rawFile, 'utf8');

function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidates = fenced ? [fenced[1], text] : [text];
  for (const c of candidates) {
    const start = c.indexOf('{');
    const end = c.lastIndexOf('}');
    if (start < 0 || end <= start) continue;
    try {
      return JSON.parse(c.slice(start, end + 1));
    } catch {
      /* 次の候補へ */
    }
  }
  return null;
}

const parsed = extractJson(raw);
if (!parsed || typeof parsed !== 'object') {
  console.error('ERROR: LLM出力からJSONを抽出できませんでした');
  process.exit(1);
}

const SEV = new Set(['P0', 'P1', 'P2']);
const findings = (Array.isArray(parsed.findings) ? parsed.findings : [])
  .filter((f) => f && typeof f === 'object')
  .map((f) => ({
    pathId: String(f.pathId ?? ''),
    turn: Number.isFinite(Number(f.turn)) ? Number(f.turn) : 0,
    severity: SEV.has(f.severity) ? f.severity : 'P2',
    quotedLine: String(f.quotedLine ?? ''),
    reason: String(f.reason ?? ''),
    suggestion: String(f.suggestion ?? ''),
  }));
const balanceNotes = (Array.isArray(parsed.balanceNotes) ? parsed.balanceNotes : []).map(String);

// overallVerdict は findings から再計算し、LLM申告と食い違う場合は厳しい方を採用する
const computed = findings.some((f) => f.severity === 'P0')
  ? 'FAIL'
  : findings.some((f) => f.severity === 'P1')
    ? 'WARN'
    : 'PASS';
const order = { PASS: 0, WARN: 1, FAIL: 2 };
const claimed = ['PASS', 'WARN', 'FAIL'].includes(parsed.overallVerdict) ? parsed.overallVerdict : computed;
const overallVerdict = order[claimed] >= order[computed] ? claimed : computed;

const result = { caseId, engine, overallVerdict, findings, balanceNotes };
writeFileSync(outFile, JSON.stringify(result, null, 2));

const count = (s) => findings.filter((f) => f.severity === s).length;
const icon = { PASS: '✅ PASS', WARN: '⚠️  WARN', FAIL: '❌ FAIL' }[overallVerdict];
console.log('');
console.log(`■ QA監査 ${caseId} (${engine}) → ${icon}   P0:${count('P0')} P1:${count('P1')} P2:${count('P2')}`);
for (const f of findings) {
  console.log(`  [${f.severity}] ${f.pathId} T${f.turn}: ${f.reason}`);
  if (f.quotedLine) console.log(`      引用: ${f.quotedLine.slice(0, 120)}`);
  if (f.suggestion) console.log(`      提案: ${f.suggestion.slice(0, 160)}`);
}
if (balanceNotes.length > 0) {
  console.log('  バランスメモ:');
  for (const n of balanceNotes) console.log(`   - ${n}`);
}
process.exit(overallVerdict === 'FAIL' ? 1 : 0);
EOF

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "[dry-run] case=$TARGET_CASE engine=$ENGINE cli=${CLI_BIN:-<未検出>}"
  echo "[dry-run] プロンプト生成 OK (${PROMPT_BYTES} bytes, LLM呼び出し 0回) -> $PROMPT_FILE"
  cat > "$RAW_FILE" <<EOF
前置き
\`\`\`json
{"caseId":"$TARGET_CASE","engine":"$ENGINE","overallVerdict":"PASS","findings":[{"pathId":"miss_spam","turn":2,"severity":"P2","quotedLine":"selftest","reason":"自己テスト","suggestion":"なし"}],"balanceNotes":["selftest"]}
\`\`\`
EOF
  node "$NORMALIZER" "$RAW_FILE" "$RESULT_FILE" "$TARGET_CASE" "$ENGINE" && echo "[dry-run] 正規化 OK -> $RESULT_FILE"
  exit 0
fi

# ------------------------------------------------------------------------------
# LLM 呼び出し（1案件=1回）
# ------------------------------------------------------------------------------
echo "▶ 監査実行中: $TARGET_CASE / $ENGINE （プロンプト ${PROMPT_BYTES} bytes, LLM呼び出し1回）"
if [[ "$ENGINE" == "claude" ]]; then
  # ツール不要の純監査。読み取り専用(plan)で実行
  if ! "$CLI_BIN" -p --model sonnet --permission-mode plan < "$PROMPT_FILE" > "$RAW_FILE" 2> "$OUTPUT_DIR/$TARGET_CASE.$ENGINE.stderr.log"; then
    echo "ERROR: claude の実行に失敗しました（stderr: $OUTPUT_DIR/$TARGET_CASE.$ENGINE.stderr.log）" >&2
    exit 1
  fi
else
  if ! "$CLI_BIN" exec --skip-git-repo-check -s read-only -C "$ROOT_DIR" -o "$RAW_FILE" - < "$PROMPT_FILE" > "$OUTPUT_DIR/$TARGET_CASE.$ENGINE.stdout.log" 2> "$OUTPUT_DIR/$TARGET_CASE.$ENGINE.stderr.log"; then
    echo "ERROR: codex の実行に失敗しました（stderr: $OUTPUT_DIR/$TARGET_CASE.$ENGINE.stderr.log）" >&2
    exit 1
  fi
fi

set +e
node "$NORMALIZER" "$RAW_FILE" "$RESULT_FILE" "$TARGET_CASE" "$ENGINE"
CODE=$?
set -e
echo "結果: $RESULT_FILE"
exit "$CODE"
