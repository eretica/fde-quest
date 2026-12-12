#!/usr/bin/env bash
# ==============================================================================
# FDEクエスト: ローカル契約 Claude Code 実行ラッパー
#
# 目的:
#   AGY 側のクォータを消費せず、ユーザー契約のローカル Claude Code CLI
#   (/opt/homebrew/bin/claude) に機能実装・対話改善・コンテンツ監査を委譲する。
#
# 使い方:
#   ./scripts/run-claude-task.sh --task <指示書.md> [--mode edit|readonly] [--log <出力先>]
#   ./scripts/run-claude-task.sh --prompt "単発プロンプト" [--mode edit|readonly]
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CLAUDE_BIN="${CLAUDE_BIN:-/opt/homebrew/bin/claude}"

TASK_FILE=""
INLINE_PROMPT=""
MODE="edit"
LOG_FILE=""
MODEL_ARG=""

usage() {
  cat <<'EOF'
使い方:
  ./scripts/run-claude-task.sh --task <指示書.md> [オプション]
  ./scripts/run-claude-task.sh --prompt "<プロンプト>" [オプション]

オプション:
  --task <path>       指示書ファイル（Markdown等）を標準入力経由で Claude Code へ渡す
  --prompt <text>     単発プロンプト文字列を標準入力経由で渡す
  --mode <edit|readonly>
                      edit (既定): ファイル編集・テスト実行を許可 (acceptEdits)
                      readonly: 読み取り・レビュー専用
  --model <name>      Claude Code 側のモデルを明示指定（省略時はデフォルト）
  --log <path>        出力をファイルにも保存する
  -h, --help          このヘルプを表示
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --task)
      TASK_FILE="${2:-}"
      shift 2
      ;;
    --prompt)
      INLINE_PROMPT="${2:-}"
      shift 2
      ;;
    --mode)
      MODE="${2:-edit}"
      shift 2
      ;;
    --model)
      MODEL_ARG="${2:-}"
      shift 2
      ;;
    --log)
      LOG_FILE="${2:-}"
      shift 2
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

if [[ ! -x "$CLAUDE_BIN" ]]; then
  if command -v claude >/dev/null 2>&1; then
    CLAUDE_BIN="$(command -v claude)"
  else
    echo "ERROR: ローカル Claude Code CLI が見つかりません ($CLAUDE_BIN)" >&2
    exit 1
  fi
fi

if [[ -z "$TASK_FILE" && -z "$INLINE_PROMPT" ]]; then
  echo "ERROR: --task または --prompt のいずれかを指定してください。" >&2
  usage >&2
  exit 2
fi

if [[ -n "$TASK_FILE" && ! -f "$TASK_FILE" ]]; then
  echo "ERROR: 指示書ファイルが見つかりません: $TASK_FILE" >&2
  exit 2
fi

CMD=("$CLAUDE_BIN" -p)

if [[ -n "$MODEL_ARG" ]]; then
  CMD+=(--model "$MODEL_ARG")
fi

if [[ "$MODE" == "edit" ]]; then
  CMD+=(--permission-mode acceptEdits --allowedTools "Bash,Read,Edit,Write,Glob,Grep")
elif [[ "$MODE" == "readonly" ]]; then
  CMD+=(--permission-mode plan --allowedTools "Read,Glob,Grep")
else
  echo "ERROR: --mode は edit または readonly を指定してください: $MODE" >&2
  exit 2
fi

echo "[run-claude-task] CLI: $CLAUDE_BIN"
echo "[run-claude-task] Mode: $MODE | CWD: $ROOT_DIR"

cd "$ROOT_DIR"

run_with_stdin() {
  if [[ -n "$TASK_FILE" ]]; then
    {
      echo "以下の指示書に従って、ワークスペース $ROOT_DIR で作業を完遂してください。"
      echo ""
      cat "$TASK_FILE"
    } | "${CMD[@]}"
  else
    printf '%s\n' "$INLINE_PROMPT" | "${CMD[@]}"
  fi
}

if [[ -n "$LOG_FILE" ]]; then
  mkdir -p "$(dirname "$LOG_FILE")"
  run_with_stdin | tee "$LOG_FILE"
else
  run_with_stdin
fi
