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
CODEX_MODEL_ARG="${CODEX_MODEL:-}"
CODEX_EFFORT_ARG="${CODEX_REASONING_EFFORT:-}"
OUTPUT_FILE=""
DRY_RUN=0
STRICT_MISSING=0

usage() {
  cat <<'EOF'
使い方: bash scripts/codex-review.sh [オプション]

Codex CLI (codex exec) を用いて、『FDEクエスト』の案件シナリオにおける
「聞く順番・タイミング条件・状態遷移エッジケース・ダメパターンの設計強度・ぬるゲー抜け道」
を実エンジンコード (src/engine/cardHearingEngine.ts) と照合しながら推論レビューします。

オプション:
  --case <caseId>    指定した1案件のみをレビュー（例: --case case01）
                     ※省略時は src/data/cases/* の全案件を順にレビュー
  --model <model>    Codex の使用モデルを上書き（環境変数 CODEX_MODEL でも指定可）
  --effort <level>   推論強度を指定（low / medium / high。環境変数 CODEX_REASONING_EFFORT でも指定可）
  --output <path>    レビュー結果を Markdown ファイルへ保存（標準出力にも表示）
  --dry-run          Codex CLI を実行せず、検出パス・対象案件・プロンプト構成のみ確認
  --strict           codex CLI が見つからない場合に終了コード 2 で終了（未指定時は案内表示して安全終了 0）
  -h, --help         このヘルプを表示

環境変数:
  CODEX_BIN                 使用する codex 実行ファイルのフルパスを明示指定
  CODEX_MODEL               デフォルト使用モデル
  CODEX_REASONING_EFFORT    デフォルト推論強度（例: high）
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
    --model)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --model にはモデル名を指定してください${RESET}" >&2
        exit 1
      fi
      CODEX_MODEL_ARG="$2"
      shift 2
      ;;
    --effort)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --effort には推論強度を指定してください（例: high）${RESET}" >&2
        exit 1
      fi
      CODEX_EFFORT_ARG="$2"
      shift 2
      ;;
    --output)
      if [[ $# -lt 2 ]]; then
        echo -e "${RED}エラー: --output には出力ファイルパスを指定してください${RESET}" >&2
        exit 1
      fi
      OUTPUT_FILE="$2"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --strict)
      STRICT_MISSING=1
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

# ------------------------------------------------------------------
# Codex CLI 自動探索（PATH / asdf / mise / Homebrew / nvm / volta / npm global）
# ------------------------------------------------------------------
resolve_codex_bin() {
  # 1. 明示指定
  if [[ -n "${CODEX_BIN:-}" && -x "${CODEX_BIN}" ]]; then
    echo "${CODEX_BIN}"
    return 0
  fi

  # 2. 現在の PATH（ただし asdf shim は .tool-versions 不在時に失敗するため実体バイナリを優先探索）
  local path_codex=""
  if command -v codex >/dev/null 2>&1; then
    path_codex="$(command -v codex)"
    if [[ "$path_codex" != *"/.asdf/shims/"* ]]; then
      echo "$path_codex"
      return 0
    fi
  fi

  # 3. asdf / mise / nvm のバージョン別実体バイナリ（.tool-versions 無しでも確実に動作させる）
  local glob_patterns=(
    "$HOME/.asdf/installs/nodejs/*/bin/codex"
    "$HOME/.local/share/mise/installs/node/*/bin/codex"
    "$HOME/.nvm/versions/node/*/bin/codex"
  )

  local pattern matches latest_match
  for pattern in "${glob_patterns[@]}"; do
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

  # 4. PATH 上で見つかった asdf shim（実体が見つからなかった場合のフォールバック）
  if [[ -n "$path_codex" && -x "$path_codex" ]]; then
    echo "$path_codex"
    return 0
  fi

  # 5. その他の固定候補パス（mise shims / Homebrew / Volta / npm global）
  local fixed_candidates=(
    "$HOME/.asdf/shims/codex"
    "$HOME/.local/share/mise/shims/codex"
    "/opt/homebrew/bin/codex"
    "/usr/local/bin/codex"
    "$HOME/.volta/bin/codex"
    "$HOME/.npm-global/bin/codex"
    "$HOME/.local/bin/codex"
  )

  local candidate
  for candidate in "${fixed_candidates[@]}"; do
    if [[ -x "$candidate" ]]; then
      echo "$candidate"
      return 0
    fi
  done

  return 1
}

RESOLVED_CODEX="$(resolve_codex_bin || true)"

# 解決した実体バイナリの bin ディレクトリ（対応する node を含む）を PATH 先頭に補完
if [[ -n "$RESOLVED_CODEX" ]]; then
  CODEX_DIR="$(dirname "$RESOLVED_CODEX")"
  case ":$PATH:" in
    *":$CODEX_DIR:"*) ;;
    *) export PATH="$CODEX_DIR:$PATH" ;;
  esac
fi

COMMON_CARDS_FILE="$ROOT_DIR/src/data/commonCards.ts"
CASES_DIR="$ROOT_DIR/src/data/cases"
ENGINE_FILE="$ROOT_DIR/src/engine/cardHearingEngine.ts"
GUIDE_FILE="$ROOT_DIR/.agents/skills/fde-case-authoring/references/timing-and-antipatterns.md"

if [[ ! -f "$COMMON_CARDS_FILE" ]]; then
  echo -e "${RED}エラー: $COMMON_CARDS_FILE が見つかりません。${RESET}" >&2
  exit 1
fi
if [[ ! -f "$ENGINE_FILE" ]]; then
  echo -e "${RED}エラー: $ENGINE_FILE が見つかりません。${RESET}" >&2
  exit 1
fi

CASE_IDS=()
if [[ -n "$TARGET_CASE" ]]; then
  if [[ ! -d "$CASES_DIR/$TARGET_CASE" ]]; then
    echo -e "${RED}エラー: 案件ディレクトリ '$CASES_DIR/$TARGET_CASE' が見つかりません。${RESET}" >&2
    exit 1
  fi
  CASE_IDS+=("$TARGET_CASE")
else
  for dir in "$CASES_DIR"/*/; do
    [[ -d "$dir" ]] || continue
    CASE_IDS+=("$(basename "$dir")")
  done
fi

if [[ "${#CASE_IDS[@]}" -eq 0 ]]; then
  echo -e "${RED}エラー: レビュー対象の案件が src/data/cases/ に見つかりません。${RESET}" >&2
  exit 1
fi

if [[ -z "$RESOLVED_CODEX" ]]; then
  echo -e "${YELLOW}⚠ Codex CLI ('codex') がこの環境で見つかりませんでした。${RESET}"
  echo "  探索した主な場所:"
  echo "    - \$CODEX_BIN / \$PATH"
  echo "    - ~/.asdf/installs/nodejs/*/bin/codex / ~/.asdf/shims/codex"
  echo "    - ~/.local/share/mise/installs/node/*/bin/codex / ~/.local/share/mise/shims/codex"
  echo "    - /opt/homebrew/bin/codex / /usr/local/bin/codex / ~/.nvm / ~/.volta / ~/.npm-global"
  echo "  導入例: npm install -g @openai/codex"
  echo "  または: CODEX_BIN=/path/to/codex bash scripts/codex-review.sh --case <id>"
  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo -e "${CYAN}[dry-run] 対象案件: ${CASE_IDS[*]}（CLI未検出のため実行スキップ扱い）${RESET}"
    exit 0
  fi
  if [[ "$STRICT_MISSING" -eq 1 ]]; then
    exit 2
  fi
  exit 0
fi

echo -e "${BOLD}================================================================${RESET}"
echo -e "${BOLD}  FDEクエスト Codex CLI 順序・タイミング・論理推論レビュー${RESET}"
echo -e "  CLI      : ${CYAN}${RESOLVED_CODEX}${RESET}"
echo -e "  対象案件 : ${CYAN}${CASE_IDS[*]}${RESET}"
if [[ -n "$CODEX_MODEL_ARG" ]]; then
  echo -e "  モデル   : ${CYAN}${CODEX_MODEL_ARG}${RESET}"
fi
if [[ -n "$CODEX_EFFORT_ARG" ]]; then
  echo -e "  推論強度 : ${CYAN}${CODEX_EFFORT_ARG}${RESET}"
fi
if [[ -n "$OUTPUT_FILE" ]]; then
  echo -e "  保存先   : ${CYAN}${OUTPUT_FILE}${RESET}"
fi
echo -e "${BOLD}================================================================${RESET}"

if [[ -n "$OUTPUT_FILE" && "$DRY_RUN" -eq 0 ]]; then
  mkdir -p "$(dirname "$OUTPUT_FILE")"
  {
    echo "# Codex 順序・タイミング・論理推論レビューレポート"
    echo ""
    echo "- 実行日時: $(date '+%Y-%m-%d %H:%M:%S %Z')"
    echo "- 対象案件: \`${CASE_IDS[*]}\`"
    echo "- 使用CLI: \`$RESOLVED_CODEX\`"
    if [[ -n "$CODEX_MODEL_ARG" ]]; then
      echo "- モデル: \`$CODEX_MODEL_ARG\`"
    fi
    if [[ -n "$CODEX_EFFORT_ARG" ]]; then
      echo "- 推論強度: \`$CODEX_EFFORT_ARG\`"
    fi
    echo ""
  } > "$OUTPUT_FILE"
fi

build_prompt() {
  local case_id="$1"
  local guide_note=""
  if [[ -f "$GUIDE_FILE" ]]; then
    guide_note="- .agents/skills/fde-case-authoring/references/timing-and-antipatterns.md（商談黄金順序＆ダメパターン基準）"
  fi

  cat <<EOF
あなたは『FDEクエスト』のゲームシステム＆商談ロジック専門レビュアーです。
ワークスペース内の以下の実ファイルを必ず読み取り、コードとデータの論理整合性を厳密に推論レビューしてください（ファイル編集は一切行わないでください）。

【必読ファイル】
- src/engine/cardHearingEngine.ts（実エンジンの厳密な状態遷移・チェイン・ハイリスク・認識合わせ判定仕様）
- src/types/scenario.ts
- src/types/card.ts
- src/types/game.ts
- src/data/commonCards.ts
- src/data/cases/${case_id}/cards.ts
- src/data/cases/${case_id}/scenario.ts
${guide_note}

【今回の重点レビュー観点（5領域・すべて実コード根拠付きで検証すること）】

1. **聞く順番・商談の黄金リズム（DAG整合性＆ターン別シミュレーション）**
   - 「①表層の定量化 → ②データ/制約の裏取り（2段階チェイン） → ③節目の中間認識合わせ → ④信頼ゲート突破後の現場本音・社内政治 → ⑤根拠を握ってのハイリスク切り込み」という黄金順序が自然に成立しているか。
   - 初期表示発言（initiallyVisible: true）→ 追加証言（unlockStatementIds）→ hinted → chainReactions の依存グラフに循環・到達不能分岐・順序破綻がないか。
   - 理想ルート（Lv1初期6枚 / 推奨Lvフル構成）でのターン別 AP消費・AP返却・信頼度推移を簡易トレースし、maxAp / initialTrust / minTrust ゲートと矛盾がないか検証せよ。

2. **タイミング条件＆状態遷移エッジケース（cardHearingEngine.ts 照合）**
   - highRiskSafeCondition の未設定（エンジンは省略時に hinted 以上で安全扱いへフォールバックする）や、unsafeReactions 未定義の漏れがないか。
   - card_summarize の lastSummarizedPanelIds（新規発見2件ルール）および locked ターゲットペナルティと、globalCardActions / target.reactions が衝突していないか。
   - minTrust / minUnlockedPanels ゲートが「初期信頼から確実に到達可能か」かつ「最初から素通りできるほど緩すぎないか」。

3. **ダメパターンの設計強度（アンチパターン網羅と手応え）**
   - 開幕認識合わせぶっぱ、根拠なしAI不要論、信頼不足での社内政治ツッコミ、話の腰を折る時期尚早の予算・期限確認、見当違いターゲットへの売り込み質問が、案件の難易度相応に badCardIds / unsafeReactions / default_miss へ設計されているか。
   - badCardIds に trustDelta >= 0 の甘い反応が混ざっていないか、default_miss が汎用の使い回しで不自然になっていないか。

4. **ぬるゲー抜け道・エクスプロイト監査**
   - 聞く順番やタイミングを無視して脳死連打しても高ランク／全パネル解放できてしまう抜け道がないか。
   - comboTrigger.apRefund や連続コンボによる過剰AP回収、1枚のカードで地雷を安易に複数抜きできるバランス崩壊がないか。
   - proposalChapters（risky/accepted/best の requiredPanelIds）・synergies・objections・burnoutIfs の連動に穴（重要地雷を見逃しても S ランクや論破が容易に通る等）がないか。

5. **重大度別アクションリスト**
   - 指摘はすべて **P0（破綻・深刻な抜け道・即修正） / P1（順序の面白さ・緊張感を大きく高める改善） / P2（磨き込み）** に分類し、
     「対象ID（statementId / targetId / cardId / panelId 等）」「実コード上の根拠」「具体的な修正案」を簡潔に提示すること。

【出力形式（日本語・Markdown）】
## 総合判定（案件: ${case_id}）
- 順序・タイミング設計スコア: S / A / B / C（理由を2行以内）
- ぬるゲー危険度: 低 / 中 / 高
- 理想ルート簡易トレース（ターン・カード・ターゲット・AP残・信頼度・解放パネル）

## 指摘事項（P0 / P1 / P2）
（重大度順に箇条書き。問題がない領域は「重大な問題なし」と明記）

## ダメパターン強化の追加提案（最大3件）
（この案件らしさを一段引き上げる「やりがちなダメ質問＆リアクション」案）
EOF
}

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

FAILED=0

for case_id in "${CASE_IDS[@]}"; do
  CARDS_FILE="$CASES_DIR/$case_id/cards.ts"
  SCENARIO_FILE="$CASES_DIR/$case_id/scenario.ts"

  if [[ ! -f "$CARDS_FILE" || ! -f "$SCENARIO_FILE" ]]; then
    echo -e "${YELLOW}⚠ スキップ: $case_id (cards.ts または scenario.ts が不足)${RESET}" >&2
    continue
  fi

  echo ""
  echo -e "${CYAN}${BOLD}----------------------------------------------------------------${RESET}"
  echo -e "${CYAN}${BOLD}  🧠 Codex 推論レビュー中: ${case_id}${RESET}"
  echo -e "${CYAN}${BOLD}----------------------------------------------------------------${RESET}"

  PROMPT_FILE="$TMP_DIR/prompt_${case_id}.txt"
  CASE_OUT_FILE="$TMP_DIR/review_${case_id}.md"
  build_prompt "$case_id" > "$PROMPT_FILE"

  CODEX_ARGS=(
    exec
    -C "$ROOT_DIR"
    -s read-only
    --skip-git-repo-check
    -o "$CASE_OUT_FILE"
  )
  if [[ -n "$CODEX_MODEL_ARG" ]]; then
    CODEX_ARGS+=(-m "$CODEX_MODEL_ARG")
  fi
  if [[ -n "$CODEX_EFFORT_ARG" ]]; then
    CODEX_ARGS+=(-c "model_reasoning_effort=\"${CODEX_EFFORT_ARG}\"")
  fi
  CODEX_ARGS+=(-)

  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo -e "${CYAN}[dry-run] 実行予定コマンド:${RESET}"
    echo "  $RESOLVED_CODEX ${CODEX_ARGS[*]}"
    echo -e "${CYAN}[dry-run] 対象ファイル:${RESET}"
    echo "  - $ENGINE_FILE"
    echo "  - $COMMON_CARDS_FILE"
    echo "  - $CARDS_FILE"
    echo "  - $SCENARIO_FILE"
    echo -e "${CYAN}[dry-run] プロンプト行数: $(wc -l < "$PROMPT_FILE" | tr -d ' ') 行${RESET}"
    continue
  fi

  if "$RESOLVED_CODEX" "${CODEX_ARGS[@]}" < "$PROMPT_FILE"; then
    if [[ -s "$CASE_OUT_FILE" ]]; then
      echo ""
      echo -e "${GREEN}${BOLD}--- Codex レビュー結果 (${case_id}) ---${RESET}"
      cat "$CASE_OUT_FILE"
      if [[ -n "$OUTPUT_FILE" ]]; then
        {
          echo "---"
          echo ""
          cat "$CASE_OUT_FILE"
          echo ""
        } >> "$OUTPUT_FILE"
      fi
    fi
  else
    echo -e "${RED}❌ Codex レビュー実行に失敗しました: ${case_id}${RESET}" >&2
    FAILED=1
  fi
done

echo ""
if [[ "$FAILED" -ne 0 ]]; then
  echo -e "${RED}${BOLD}================================================================${RESET}"
  echo -e "${RED}${BOLD}  ❌ Codex CLI レビューで一部エラーが発生しました。${RESET}"
  echo -e "${RED}${BOLD}================================================================${RESET}"
  exit 1
fi

echo -e "${GREEN}${BOLD}================================================================${RESET}"
if [[ "$DRY_RUN" -eq 1 ]]; then
  echo -e "${GREEN}${BOLD}  ✅ Codex CLI レビュー (dry-run) 確認完了${RESET}"
else
  echo -e "${GREEN}${BOLD}  ✅ Codex CLI 順序・タイミング・論理推論レビュー完了${RESET}"
  if [[ -n "$OUTPUT_FILE" ]]; then
    echo -e "${GREEN}  📄 保存済みレポート: ${OUTPUT_FILE}${RESET}"
  fi
fi
echo -e "${GREEN}${BOLD}================================================================${RESET}"
