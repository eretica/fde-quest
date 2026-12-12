#!/usr/bin/env bash
# ==============================================================================
# FDEクエスト: ローカル契約 Codex CLI 実行ラッパー
#
# 目的:
#   AGY 側のクォータを消費せず、ユーザー契約のローカル Codex CLI に
#   ロジック検証・推論レビュー・エッジケース修正を委譲する。
#
# 使い方:
#   ./scripts/run-codex-task.sh --task <指示書.md> [--mode readonly|edit] [--output <path>]
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

TASK_FILE=""
INLINE_PROMPT=""
MODE="readonly"
OUTPUT_FILE=""
MODEL_ARG=""

usage() {
  cat <<'EOF'
使い方:
  ./scripts/run-codex-task.sh --task <指示書.md> [オプション]
  ./scripts/run-codex-task.sh --prompt "<プロンプト>" [オプション]

オプション:
  --task <path>       指示書ファイルを標準入力経由で Codex CLI へ渡す
  --prompt <text>     単発プロンプト文字列を標準入力経由で渡す
  --mode <readonly|edit>
                      readonly (既定): 読み取り・推論レビュー専用 (-s read-only)
                      edit: ワークスペース編集許可 (-s workspace-write)
  --model <name>      Codex モデルを明示指定（省略時はデフォルト）
  --output <path>     最終メッセージをファイル保存 (-o)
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
      MODE="${2:-readonly}"
      shift 2
      ;;
    --model)
      MODEL_ARG="${2:-}"
      shift 2
      ;;
    --output)
      OUTPUT_FILE="${2:-}"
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

resolve_codex_bin() {
  if [[ -n "${CODEX_BIN:-}" && -x "${CODEX_BIN}" ]]; then
    echo "$CODEX_BIN"
    return 0
  fi

  # asdf shim は .tool-versions 不在時に失敗するため実体バイナリを優先探索
  local asdf_candidate=""
  asdf_candidate="$(ls -1d "$HOME"/.asdf/installs/nodejs/*/bin/codex 2>/dev/null | sort -V | tail -n 1 || true)"
  if [[ -n "$asdf_candidate" && -x "$asdf_candidate" ]]; then
    export PATH="$(dirname "$asdf_candidate"):$PATH"
    echo "$asdf_candidate"
    return 0
  fi

  if command -v codex >/dev/null 2>&1; then
    command -v codex
    return 0
  fi

  return 1
}

CODEX_RESOLVED="$(resolve_codex_bin || true)"
if [[ -z "$CODEX_RESOLVED" ]]; then
  echo "ERROR: ローカル Codex CLI が見つかりません。" >&2
  exit 1
fi

if [[ -z "$TASK_FILE" && -z "$INLINE_PROMPT" ]]; then
  echo "ERROR: --task または --prompt のいずれかを指定してください。" >&2
  usage >&2
  exit 2
fi

SANDBOX_MODE="read-only"
if [[ "$MODE" == "edit" ]]; then
  SANDBOX_MODE="workspace-write"
elif [[ "$MODE" != "readonly" ]]; then
  echo "ERROR: --mode は readonly または edit を指定してください: $MODE" >&2
  exit 2
fi

CMD=("$CODEX_RESOLVED" exec --skip-git-repo-check -s "$SANDBOX_MODE" -C "$ROOT_DIR")
if [[ -n "$MODEL_ARG" ]]; then
  CMD+=(-m "$MODEL_ARG")
fi
if [[ -n "$OUTPUT_FILE" ]]; then
  mkdir -p "$(dirname "$OUTPUT_FILE")"
  CMD+=(-o "$OUTPUT_FILE")
fi
CMD+=(-)

echo "[run-codex-task] CLI: $CODEX_RESOLVED"
echo "[run-codex-task] Mode: $MODE ($SANDBOX_MODE) | CWD: $ROOT_DIR"

if [[ -n "$TASK_FILE" ]]; then
  cat "$TASK_FILE" | "${CMD[@]}"
else
  printf '%s\n' "$INLINE_PROMPT" | "${CMD[@]}"
fi
