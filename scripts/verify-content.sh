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

step() {
  echo -e "\n${CYAN}${BOLD}▶ $1${RESET}"
}

ok() {
  echo -e "${GREEN}✅ $1${RESET}"
}

fail() {
  echo -e "${RED}❌ $1${RESET}" >&2
  exit 1
}

echo -e "${BOLD}================================================================${RESET}"
echo -e "${BOLD}  FDEクエスト 厳格コンテンツ＆ビルド検証 (verify-content.sh)${RESET}"
echo -e "${BOLD}================================================================${RESET}"

# Step 1: ケースディレクトリ自己完結構造チェック
step "[1/5] 案件ケースディレクトリ構造チェック (src/data/cases/*)"

CASES_DIR="$ROOT_DIR/src/data/cases"
CASES_INDEX="$CASES_DIR/index.ts"

if [[ ! -d "$CASES_DIR" ]]; then
  fail "src/data/cases ディレクトリが存在しません。"
fi
if [[ ! -f "$CASES_INDEX" ]]; then
  fail "src/data/cases/index.ts が存在しません。"
fi
if [[ ! -f "$ROOT_DIR/src/data/commonCards.ts" ]]; then
  fail "src/data/commonCards.ts が存在しません。"
fi

CASE_COUNT=0
for case_dir in "$CASES_DIR"/*/; do
  [[ -d "$case_dir" ]] || continue
  case_id="$(basename "$case_dir")"
  CASE_COUNT=$((CASE_COUNT + 1))

  for req_file in cards.ts scenario.ts index.ts; do
    if [[ ! -f "$case_dir/$req_file" ]]; then
      fail "案件 '$case_id' に必須ファイル '$req_file' がありません ($case_dir/$req_file)"
    fi
  done

  if ! grep -q "$case_id" "$CASES_INDEX"; then
    fail "案件 '$case_id' が src/data/cases/index.ts に登録されていません。"
  fi
  echo -e "  • ${case_id}: cards.ts / scenario.ts / index.ts / cases/index.ts 登録 OK"
done

if [[ "$CASE_COUNT" -eq 0 ]]; then
  fail "src/data/cases/ 配下に案件ディレクトリが1件もありません。"
fi

if [[ -f "$ROOT_DIR/src/data/cards.ts" || -d "$ROOT_DIR/src/data/scenarios" ]]; then
  echo -e "${YELLOW}⚠ 旧構成ファイル (src/data/cards.ts または src/data/scenarios/) が残っています。削除を推奨します。${RESET}"
fi

ok "全 ${CASE_COUNT} 案件のディレクトリ構造・レジストリ登録を確認しました。"

# Step 1.5: ドキュメント単一ソース同期・参照パス・鮮度ハーネスチェック
step "[1.5/5] ドキュメント整合性＆鮮度チェック (npm run docs:check)"
npm run docs:check || fail "ドキュメント整合性チェックに失敗しました（npm run docs:sync で同期、またはリンク切れを修正してください）。"

# Step 2: TypeScript 型チェック
step "[2/5] TypeScript 厳格型チェック (npm run typecheck)"
npm run typecheck || fail "TypeScript 型チェックに失敗しました。"
ok "TypeScript 型チェック PASS"

# Step 3: 全ユニット＆データ整合性テスト
step "[3/5] 全テスト実行 (npm run test)"
npm run test || fail "Vitest テストに失敗しました。"
ok "全テスト PASS"

# Step 4: 実エンジン駆動 EVAL スイート
step "[4/5] 実エンジン駆動コンテンツ品質 EVAL (npm run eval)"
npm run eval || fail "コンテンツ品質 EVAL に失敗しました。レポートの FAIL 項目を修正してください。"
ok "コンテンツ品質 EVAL 全項目 PASS"

# Step 5: 本番ビルド
step "[5/5] Vite 本番ビルド確認 (npm run build)"
npm run build || fail "本番ビルドに失敗しました。"
ok "本番ビルド PASS"

echo -e "\n${GREEN}${BOLD}================================================================${RESET}"
echo -e "${GREEN}${BOLD}  🎉 ALL VERIFICATION CHECKS PASSED! (5/5)${RESET}"
echo -e "${GREEN}${BOLD}================================================================${RESET}"
