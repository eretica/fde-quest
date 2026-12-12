#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

GREEN='\033[0;32m'
RED='\033[0;31m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
BOLD='\033[1m'
RESET='\033[0m'

TARGET_CASE=""
SKIP_VERIFY=0
SKIP_CLAUDE=0
SKIP_CODEX=0
CONTINUE_ON_ERROR=0
NO_SAVE=0
DRY_RUN=0
CUSTOM_REPORT_DIR=""
CODEX_MODEL_ARG="${CODEX_MODEL:-}"
CODEX_EFFORT_ARG="${CODEX_REASONING_EFFORT:-}"

usage() {
  cat <<'EOF'
使い方: bash scripts/ai-pipeline.sh [オプション]

『FDEクエスト』の3層コンテンツ品質パイプラインを一貫実行し、統合レポートを出力します。
  Layer 1: scripts/verify-content.sh  （ローカル厳格検証：構造・型・テスト・EVAL・ビルド）
  Layer 2: scripts/claude-audit.sh    （Claude Code CLI：対話自然さ・意味ズレ・コーチング監査）
  Layer 3: scripts/codex-review.sh    （Codex CLI：聞く順番・タイミング条件・状態遷移・抜け道推論）

オプション:
  --case <caseId>         対象案件IDを指定（例: --case case01。未指定時は全案件）
  --skip-verify           Layer 1 (verify-content.sh) をスキップ
  --skip-claude           Layer 2 (claude-audit.sh) をスキップ
  --skip-codex            Layer 3 (codex-review.sh) をスキップ
  --continue-on-error     Layer 1 失敗時でも Layer 2/3 を継続（デフォルトはクォータ保護のため即停止）
  --report-dir <dir>      統合レポート＆各ログの保存先ディレクトリを指定
                          （デフォルト: .ai-reports/<timestamp>_<scope>）
  --no-save               レポートファイルを保存せず終了時に一時ログを削除
  --codex-model <model>   Codex CLI 使用モデルを指定
  --codex-effort <level>  Codex CLI 推論強度を指定（low / medium / high）
  --dry-run               各ステップを実行せず、CLI検出状態と実行計画のみ表示
  -h, --help              このヘルプを表示

おすすめクォータ節約パターン:
  - セリフ・コーチング修正後 : bash scripts/ai-pipeline.sh --case case01 --skip-codex
  - 順序・タイミング調整後   : bash scripts/ai-pipeline.sh --case case01 --skip-claude
  - リリース前の完全審査     : bash scripts/ai-pipeline.sh --case case01
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --case)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --case には案件IDを指定してください（例: --case case01）${RESET}" >&2
        exit 1
      fi
      TARGET_CASE="$2"
      shift 2
      ;;
    --skip-verify)
      SKIP_VERIFY=1
      shift
      ;;
    --skip-claude)
      SKIP_CLAUDE=1
      shift
      ;;
    --skip-codex)
      SKIP_CODEX=1
      shift
      ;;
    --continue-on-error)
      CONTINUE_ON_ERROR=1
      shift
      ;;
    --report-dir)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --report-dir にはディレクトリパスを指定してください${RESET}" >&2
        exit 1
      fi
      CUSTOM_REPORT_DIR="$2"
      shift 2
      ;;
    --no-save)
      NO_SAVE=1
      shift
      ;;
    --codex-model)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --codex-model にはモデル名を指定してください${RESET}" >&2
        exit 1
      fi
      CODEX_MODEL_ARG="$2"
      shift 2
      ;;
    --codex-effort)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --codex-effort には推論強度を指定してください${RESET}" >&2
        exit 1
      fi
      CODEX_EFFORT_ARG="$2"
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
      echo -e "${RED}不明な引数: $1 (--help でヘルプを表示)${RESET}" >&2
      exit 1
      ;;
  esac
done

# 案件ID妥当性チェック
if [[ -n "$TARGET_CASE" && ! -d "$ROOT_DIR/src/data/cases/$TARGET_CASE" ]]; then
  echo -e "${RED}エラー: 案件ディレクトリ 'src/data/cases/$TARGET_CASE' が見つかりません。${RESET}" >&2
  exit 1
fi

# ------------------------------------------------------------------
# CLI 検出ヘルパー（未インストールCLIの安全スキップ判定用）
# ------------------------------------------------------------------
detect_claude_bin() {
  if [[ -n "${CLAUDE_BIN:-}" && -x "${CLAUDE_BIN}" ]]; then
    echo "${CLAUDE_BIN}"
    return 0
  fi
  if [[ -x "/opt/homebrew/bin/claude" ]]; then
    echo "/opt/homebrew/bin/claude"
    return 0
  fi
  if command -v claude >/dev/null 2>&1; then
    command -v claude
    return 0
  fi
  local candidate
  for candidate in "/usr/local/bin/claude" "$HOME/.local/bin/claude"; do
    if [[ -x "$candidate" ]]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

detect_codex_bin() {
  if [[ -n "${CODEX_BIN:-}" && -x "${CODEX_BIN}" ]]; then
    echo "${CODEX_BIN}"
    return 0
  fi
  local path_codex=""
  if command -v codex >/dev/null 2>&1; then
    path_codex="$(command -v codex)"
    if [[ "$path_codex" != *"/.asdf/shims/"* ]]; then
      echo "$path_codex"
      return 0
    fi
  fi
  local pattern matches latest_match
  for pattern in \
    "$HOME/.asdf/installs/nodejs/*/bin/codex" \
    "$HOME/.local/share/mise/installs/node/*/bin/codex" \
    "$HOME/.nvm/versions/node/*/bin/codex"; do
    # shellcheck disable=SC2086
    matches="$(ls -1 $pattern 2>/dev/null | sort -V 2>/dev/null || ls -1 $pattern 2>/dev/null | sort || true)"
    if [[ -n "$matches" ]]; then
      latest_match="$(printf '%s\n' "$matches" | tail -n 1)"
      if [[ -x "$latest_match" ]]; then
        echo "$latest_match"
        return 0
      fi
    fi
  done
  if [[ -n "$path_codex" && -x "$path_codex" ]]; then
    echo "$path_codex"
    return 0
  fi
  local candidate
  for candidate in \
    "$HOME/.asdf/shims/codex" \
    "$HOME/.local/share/mise/shims/codex" \
    "/opt/homebrew/bin/codex" \
    "/usr/local/bin/codex" \
    "$HOME/.volta/bin/codex" \
    "$HOME/.npm-global/bin/codex" \
    "$HOME/.local/bin/codex"; do
    if [[ -x "$candidate" ]]; then
      echo "$candidate"
      return 0
    fi
  done
  return 1
}

VERIFY_SCRIPT="$ROOT_DIR/scripts/verify-content.sh"
CLAUDE_SCRIPT="$ROOT_DIR/scripts/claude-audit.sh"
CODEX_SCRIPT="$ROOT_DIR/scripts/codex-review.sh"

DETECTED_CLAUDE="$(detect_claude_bin || true)"
DETECTED_CODEX="$(detect_codex_bin || true)"

SCOPE_LABEL="${TARGET_CASE:-all_cases}"
TIMESTAMP="$(date '+%Y%m%d_%H%M%S')"

TEMP_REPORT_DIR=""
if [[ "$DRY_RUN" -eq 1 || "$NO_SAVE" -eq 1 ]]; then
  TEMP_REPORT_DIR="$(mktemp -d)"
  REPORT_DIR="$TEMP_REPORT_DIR"
else
  if [[ -n "$CUSTOM_REPORT_DIR" ]]; then
    REPORT_DIR="$CUSTOM_REPORT_DIR"
  else
    REPORT_DIR="$ROOT_DIR/.ai-reports/${TIMESTAMP}_${SCOPE_LABEL}"
  fi
  mkdir -p "$REPORT_DIR"
fi

cleanup() {
  if [[ -n "$TEMP_REPORT_DIR" && -d "$TEMP_REPORT_DIR" ]]; then
    rm -rf "$TEMP_REPORT_DIR"
  fi
}
trap cleanup EXIT

echo -e "${BOLD}================================================================${RESET}"
echo -e "${BOLD}  FDEクエスト 3層AI品質パイプライン (ai-pipeline.sh)${RESET}"
echo -e "  対象範囲   : ${CYAN}${SCOPE_LABEL}${RESET}"
echo -e "  Claude CLI : ${CYAN}${DETECTED_CLAUDE:-未検出（安全スキップ対象）}${RESET}"
echo -e "  Codex CLI  : ${CYAN}${DETECTED_CODEX:-未検出（安全スキップ対象）}${RESET}"
if [[ "$DRY_RUN" -eq 0 && "$NO_SAVE" -eq 0 ]]; then
  echo -e "  レポート先 : ${CYAN}${REPORT_DIR}${RESET}"
fi
echo -e "${BOLD}================================================================${RESET}"

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo ""
  echo -e "${CYAN}${BOLD}[dry-run] 実行計画:${RESET}"
  if [[ "$SKIP_VERIFY" -eq 1 ]]; then
    echo "  1. Local Verify : SKIP (--skip-verify)"
  elif [[ -f "$VERIFY_SCRIPT" ]]; then
    echo "  1. Local Verify : RUN  bash $VERIFY_SCRIPT"
  else
    echo "  1. Local Verify : SKIP (scripts/verify-content.sh 未配置)"
  fi

  if [[ "$SKIP_CLAUDE" -eq 1 ]]; then
    echo "  2. Claude Audit : SKIP (--skip-claude)"
  elif [[ ! -f "$CLAUDE_SCRIPT" ]]; then
    echo "  2. Claude Audit : SKIP (scripts/claude-audit.sh 未配置)"
  elif [[ -z "$DETECTED_CLAUDE" ]]; then
    echo "  2. Claude Audit : SKIP (claude CLI 未検出)"
  else
    echo "  2. Claude Audit : RUN  bash $CLAUDE_SCRIPT ${TARGET_CASE:+--case $TARGET_CASE}"
  fi

  if [[ "$SKIP_CODEX" -eq 1 ]]; then
    echo "  3. Codex Review : SKIP (--skip-codex)"
  elif [[ ! -f "$CODEX_SCRIPT" ]]; then
    echo "  3. Codex Review : SKIP (scripts/codex-review.sh 未配置)"
  elif [[ -z "$DETECTED_CODEX" ]]; then
    echo "  3. Codex Review : SKIP (codex CLI 未検出)"
  else
    echo "  3. Codex Review : RUN  bash $CODEX_SCRIPT ${TARGET_CASE:+--case $TARGET_CASE} ${CODEX_MODEL_ARG:+--model $CODEX_MODEL_ARG} ${CODEX_EFFORT_ARG:+--effort $CODEX_EFFORT_ARG}"
  fi
  echo -e "\n${GREEN}✅ dry-run チェック完了（クォータ消費 0）${RESET}"
  exit 0
fi

# ステップ状態管理
S1_STATUS="PENDING"; S1_NOTE=""; S1_SEC=0; S1_LOG="$REPORT_DIR/01_verify.log"
S2_STATUS="PENDING"; S2_NOTE=""; S2_SEC=0; S2_LOG="$REPORT_DIR/02_claude_audit.log"
S3_STATUS="PENDING"; S3_NOTE=""; S3_SEC=0; S3_LOG="$REPORT_DIR/03_codex_review.md"

OVERALL_FAILED=0

# ------------------------------------------------------------------
# Layer 1: ローカル厳格検証 (scripts/verify-content.sh)
# ------------------------------------------------------------------
echo -e "\n${CYAN}${BOLD}[Layer 1/3] ローカル厳格検証 (verify-content.sh)${RESET}"
if [[ "$SKIP_VERIFY" -eq 1 ]]; then
  S1_STATUS="SKIPPED"
  S1_NOTE="--skip-verify 指定"
  echo -e "${YELLOW}⏭ スキップしました（${S1_NOTE}）${RESET}"
elif [[ ! -f "$VERIFY_SCRIPT" ]]; then
  S1_STATUS="SKIPPED"
  S1_NOTE="scripts/verify-content.sh 未配置"
  echo -e "${YELLOW}⚠ scripts/verify-content.sh が見つからないためスキップします。${RESET}"
else
  t0="$(date +%s)"
  set +e
  bash "$VERIFY_SCRIPT" 2>&1 | tee "$S1_LOG"
  rc="${PIPESTATUS[0]}"
  set -e
  t1="$(date +%s)"
  S1_SEC=$((t1 - t0))

  if [[ "$rc" -eq 0 ]]; then
    S1_STATUS="PASS"
    S1_NOTE="全ローカル検証 PASS"
  else
    S1_STATUS="FAIL"
    S1_NOTE="終了コード ${rc}（ログ確認必須）"
    OVERALL_FAILED=1
    if [[ "$CONTINUE_ON_ERROR" -eq 0 ]]; then
      echo -e "\n${RED}${BOLD}❌ Layer 1（ローカル検証）が失敗したため、LLMクォータ保護のため後続を中断します。${RESET}"
      echo -e "   先に型・テスト・EVALのエラーを解消してから再実行してください。"
      echo -e "   （※強制続行したい場合は --continue-on-error を付与）"
      S2_STATUS="SKIPPED"; S2_NOTE="Layer 1 失敗により中断（クォータ保護）"
      S3_STATUS="SKIPPED"; S3_NOTE="Layer 1 失敗により中断（クォータ保護）"
    fi
  fi
fi

# ------------------------------------------------------------------
# Layer 2: Claude Code 意味・対話監査 (scripts/claude-audit.sh)
# ------------------------------------------------------------------
if [[ "$S2_STATUS" == "PENDING" ]]; then
  echo -e "\n${CYAN}${BOLD}[Layer 2/3] Claude Code 意味・対話監査 (claude-audit.sh)${RESET}"
  if [[ "$SKIP_CLAUDE" -eq 1 ]]; then
    S2_STATUS="SKIPPED"
    S2_NOTE="--skip-claude 指定"
    echo -e "${YELLOW}⏭ スキップしました（${S2_NOTE}）${RESET}"
  elif [[ ! -f "$CLAUDE_SCRIPT" ]]; then
    S2_STATUS="SKIPPED"
    S2_NOTE="scripts/claude-audit.sh 未配置"
    echo -e "${YELLOW}⚠ scripts/claude-audit.sh が見つからないため安全スキップします。${RESET}"
  elif [[ -z "$DETECTED_CLAUDE" ]]; then
    S2_STATUS="SKIPPED"
    S2_NOTE="claude CLI 未検出"
    echo -e "${YELLOW}⚠ Claude Code CLI ('claude') が未検出のため安全スキップします。${RESET}"
    echo "   導入例: brew install claude-code または npm install -g @anthropic-ai/claude-code"
  else
    CLAUDE_ARGS=()
    if [[ -n "$TARGET_CASE" ]]; then
      CLAUDE_ARGS+=(--case "$TARGET_CASE")
    fi

    t0="$(date +%s)"
    set +e
    bash "$CLAUDE_SCRIPT" "${CLAUDE_ARGS[@]}" 2>&1 | tee "$S2_LOG"
    rc="${PIPESTATUS[0]}"
    set -e
    t1="$(date +%s)"
    S2_SEC=$((t1 - t0))

    if [[ "$rc" -eq 0 ]]; then
      S2_STATUS="PASS"
      S2_NOTE="Claude 意味監査完了"
    else
      S2_STATUS="FAIL"
      S2_NOTE="終了コード ${rc}"
      OVERALL_FAILED=1
    fi
  fi
fi

# ------------------------------------------------------------------
# Layer 3: Codex 順序・タイミング・論理推論レビュー (scripts/codex-review.sh)
# ------------------------------------------------------------------
if [[ "$S3_STATUS" == "PENDING" ]]; then
  echo -e "\n${CYAN}${BOLD}[Layer 3/3] Codex 順序・タイミング・論理推論レビュー (codex-review.sh)${RESET}"
  if [[ "$SKIP_CODEX" -eq 1 ]]; then
    S3_STATUS="SKIPPED"
    S3_NOTE="--skip-codex 指定"
    echo -e "${YELLOW}⏭ スキップしました（${S3_NOTE}）${RESET}"
  elif [[ ! -f "$CODEX_SCRIPT" ]]; then
    S3_STATUS="SKIPPED"
    S3_NOTE="scripts/codex-review.sh 未配置"
    echo -e "${YELLOW}⚠ scripts/codex-review.sh が見つからないため安全スキップします。${RESET}"
  elif [[ -z "$DETECTED_CODEX" ]]; then
    S3_STATUS="SKIPPED"
    S3_NOTE="codex CLI 未検出"
    echo -e "${YELLOW}⚠ Codex CLI ('codex') が未検出のため安全スキップします。${RESET}"
    echo "   導入例: npm install -g @openai/codex（または CODEX_BIN=/path/to/codex 指定）"
  else
    CODEX_ARGS=(--output "$S3_LOG" --strict)
    if [[ -n "$TARGET_CASE" ]]; then
      CODEX_ARGS+=(--case "$TARGET_CASE")
    fi
    if [[ -n "$CODEX_MODEL_ARG" ]]; then
      CODEX_ARGS+=(--model "$CODEX_MODEL_ARG")
    fi
    if [[ -n "$CODEX_EFFORT_ARG" ]]; then
      CODEX_ARGS+=(--effort "$CODEX_EFFORT_ARG")
    fi

    t0="$(date +%s)"
    set +e
    bash "$CODEX_SCRIPT" "${CODEX_ARGS[@]}"
    rc=$?
    set -e
    t1="$(date +%s)"
    S3_SEC=$((t1 - t0))

    if [[ "$rc" -eq 0 ]]; then
      S3_STATUS="PASS"
      S3_NOTE="Codex 推論レビュー完了"
    elif [[ "$rc" -eq 2 ]]; then
      S3_STATUS="SKIPPED"
      S3_NOTE="codex CLI 未検出"
    else
      S3_STATUS="FAIL"
      S3_NOTE="終了コード ${rc}"
      OVERALL_FAILED=1
    fi
  fi
fi

# ------------------------------------------------------------------
# 統合レポート (SUMMARY.md) 生成
# ------------------------------------------------------------------
SUMMARY_FILE="$REPORT_DIR/SUMMARY.md"
{
  echo "# FDEクエスト 3層AI品質パイプライン 統合レポート"
  echo ""
  echo "- 実行日時: $(date '+%Y-%m-%d %H:%M:%S %Z')"
  echo "- 対象範囲: \`${SCOPE_LABEL}\`"
  echo "- Claude CLI: \`${DETECTED_CLAUDE:-未検出}\`"
  echo "- Codex CLI: \`${DETECTED_CODEX:-未検出}\`"
  echo ""
  echo "## 実行サマリー"
  echo ""
  echo "| Layer | ツール | ステータス | 所要時間 | 備考 |"
  echo "|---|---|---|---:|---|"
  echo "| Layer 1 | \`verify-content.sh\`（ローカル厳格検証） | **${S1_STATUS}** | ${S1_SEC}s | ${S1_NOTE} |"
  echo "| Layer 2 | \`claude-audit.sh\`（Claude Code 意味監査） | **${S2_STATUS}** | ${S2_SEC}s | ${S2_NOTE} |"
  echo "| Layer 3 | \`codex-review.sh\`（Codex 順序・論理レビュー） | **${S3_STATUS}** | ${S3_SEC}s | ${S3_NOTE} |"
  echo ""

  if [[ -s "$S2_LOG" ]]; then
    echo "## Layer 2: Claude Code 意味・対話監査ログ"
    echo ""
    echo '```text'
    cat "$S2_LOG"
    echo '```'
    echo ""
  fi

  if [[ -s "$S3_LOG" ]]; then
    echo "## Layer 3: Codex 順序・タイミング・論理推論レビュー"
    echo ""
    cat "$S3_LOG"
    echo ""
  fi
} > "$SUMMARY_FILE"

format_badge() {
  case "$1" in
    PASS)    echo -e "${GREEN}PASS${RESET}" ;;
    FAIL)    echo -e "${RED}FAIL${RESET}" ;;
    SKIPPED) echo -e "${YELLOW}SKIPPED${RESET}" ;;
    *)       echo "$1" ;;
  esac
}

echo ""
echo -e "${BOLD}================================================================${RESET}"
echo -e "${BOLD}  📊 3層AI品質パイプライン 統合サマリー (${SCOPE_LABEL})${RESET}"
echo -e "${BOLD}================================================================${RESET}"
echo -e "  Layer 1 [Local Verify] : $(format_badge "$S1_STATUS")  (${S1_SEC}s) - ${S1_NOTE}"
echo -e "  Layer 2 [Claude Audit] : $(format_badge "$S2_STATUS")  (${S2_SEC}s) - ${S2_NOTE}"
echo -e "  Layer 3 [Codex Review] : $(format_badge "$S3_STATUS")  (${S3_SEC}s) - ${S3_NOTE}"
if [[ "$NO_SAVE" -eq 0 ]]; then
  echo -e "  📄 統合レポート        : ${CYAN}${SUMMARY_FILE}${RESET}"
  echo -e "     （※ .ai-reports/ 配下は作業ログのためコミット不要です）"
fi
echo -e "${BOLD}================================================================${RESET}"

if [[ "$OVERALL_FAILED" -ne 0 ]]; then
  exit 1
fi
exit 0
