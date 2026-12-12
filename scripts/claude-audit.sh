#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

TARGET_CASE=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --case)
      if [[ $# -lt 2 ]]; then
        echo "エラー: --case には案件IDを指定してください（例: --case case00_tutorial）" >&2
        exit 1
      fi
      TARGET_CASE="$2"
      shift 2
      ;;
    -h|--help)
      echo "使い方: bash scripts/claude-audit.sh [--case <caseId>]"
      echo "  引数なし          : src/data/cases/* の全案件を Claude Code CLI で意味的監査"
      echo "  --case <caseId>   : 指定した1案件のみを監査（例: --case case00_tutorial）"
      exit 0
      ;;
    *)
      echo "不明な引数: $1 (--help でヘルプを表示)" >&2
      exit 1
      ;;
  esac
done

CLAUDE_BIN=""
if [[ -x "/opt/homebrew/bin/claude" ]]; then
  CLAUDE_BIN="/opt/homebrew/bin/claude"
elif command -v claude >/dev/null 2>&1; then
  CLAUDE_BIN="$(command -v claude)"
fi

if [[ -z "$CLAUDE_BIN" ]]; then
  echo "⚠ Claude Code CLI ('claude') がこの環境で見つかりませんでした。"
  echo "  インストール後（例: brew install claude-code または npm i -g @anthropic-ai/claude-code）、再実行してください。"
  echo "  なお構造・機械検証は 'npm run verify' でローカル完結実行できます。"
  exit 0
fi

COMMON_CARDS_FILE="$ROOT_DIR/src/data/commonCards.ts"
CASES_DIR="$ROOT_DIR/src/data/cases"

if [[ ! -f "$COMMON_CARDS_FILE" ]]; then
  echo "エラー: $COMMON_CARDS_FILE が見つかりません。" >&2
  exit 1
fi

CASE_IDS=()
if [[ -n "$TARGET_CASE" ]]; then
  if [[ ! -d "$CASES_DIR/$TARGET_CASE" ]]; then
    echo "エラー: 案件ディレクトリ '$CASES_DIR/$TARGET_CASE' が見つかりません。" >&2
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
  echo "エラー: 監査対象の案件が src/data/cases/ に見つかりません。" >&2
  exit 1
fi

echo "================================================================"
echo "  FDEクエスト Claude Code CLI 意味的監査 (Semantic Audit)"
echo "  CLI: $CLAUDE_BIN"
echo "  対象案件: ${CASE_IDS[*]}"
echo "================================================================"

for case_id in "${CASE_IDS[@]}"; do
  CARDS_FILE="$CASES_DIR/$case_id/cards.ts"
  SCENARIO_FILE="$CASES_DIR/$case_id/scenario.ts"

  if [[ ! -f "$CARDS_FILE" || ! -f "$SCENARIO_FILE" ]]; then
    echo "⚠ スキップ: $case_id (cards.ts または scenario.ts が不足)" >&2
    continue
  fi

  echo ""
  echo "----------------------------------------------------------------"
  echo "  🔍 監査中: $case_id"
  echo "----------------------------------------------------------------"

  AUDIT_PROMPT=$(cat <<EOF
あなたはFDE（Forward Deployed Engineer）体験ゲーム『FDEクエスト』の品質監査レビュアーです。
以下の3つのデータファイル（共通カード・この案件の特化カード・この案件のシナリオ）を読み込み、
静的テストでは検出できない「意味的なズレ・不自然さ・学習納得感」を厳格に監査してください。

【重点監査ポイント（3観点）】
1. **カードの actionPreview / 効果 と 返答テキスト・パネル解放の整合性**
   - プレイヤーが「このカードで確認すること（actionPreview）」を見て選んだのに、実際の質問セリフ（playerQuestion）やクライアント返答・解放されるパネルの内容がズレていないか？
   - 特に「要約・認識合わせ（card_summarize）」が未聴取の論点で不自然に万能化していないか？
2. **ダメだったとき（badCardIds / unsafeReactions / default_miss）の coachingFeedback の納得感**
   - 「①なぜ今このカードがズレていた／警戒されたのか」「②代わりにどの視点のカードで確認すべきだったか」がFDE実務目線で腑に落ちる内容になっているか？
3. **クライアントセリフの自然さ（特にチュートリアル等のメタ誘導禁止）**
   - クライアントが「まずはここから聞いてください」「次は〇〇のカードを使って」など不自然なゲーム誘導・メタ発言をしていないか？リアルなビジネス会話として自然か？

【出力形式（日本語・簡潔に）】
- 総合評価（A/B/C）と一言コメント
- 改善すべき具体的な箇所リスト（重要度：高/中/低、該当ID、問題点、修正案）。問題がなければ「重大なズレなし」と明記。

---
### FILE 1: src/data/commonCards.ts
$(cat "$COMMON_CARDS_FILE")

---
### FILE 2: src/data/cases/$case_id/cards.ts
$(cat "$CARDS_FILE")

---
### FILE 3: src/data/cases/$case_id/scenario.ts
$(cat "$SCENARIO_FILE")
EOF
)

  "$CLAUDE_BIN" -p "$AUDIT_PROMPT"
done

echo ""
echo "================================================================"
echo "  ✅ Claude Code CLI 意味的監査が完了しました。"
echo "================================================================"
