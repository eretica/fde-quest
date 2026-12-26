#!/usr/bin/env bash
# 構造化会話台本（.flow.md）＋純粋な小説・会話劇（.novel.md）のWレビューを実行する
# 使い方: bash scripts/review-dialogue-flows.sh [--cases case00_tutorial,case01,...] [--mode both|flow|novel] [--concurrency 5]
set -euo pipefail

CASES_CSV=""
MODE="both"
CONCURRENCY=5
FLOW_DIR=".ai-reports/dialogue-flows"
OUT_DIR=".ai-reports/flow-reviews"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --cases) CASES_CSV="$2"; shift 2 ;;
    --mode) MODE="$2"; shift 2 ;;
    --concurrency) CONCURRENCY="$2"; shift 2 ;;
    *) echo "Unknown arg: $1" >&2; exit 1 ;;
  esac
done

mkdir -p "$OUT_DIR"

if [[ -z "$CASES_CSV" ]]; then
  CASES=(case00_tutorial case01 case02 case03_retail_forecast case04_buzzword_corp case05_land_infra case06_factory_ops case07_maritime_logistics case08_realestate_migration case09_telecom_billing case10_agri_grading)
else
  IFS=',' read -r -a CASES <<< "$CASES_CSV"
fi

FLOW_PROMPT='あなたはFDE（Forward Deployed Engineer）体験ゲーム『FDEクエスト』の厳格な構造化会話台本レビュアーです。ツールは使わず、標準入力で渡された決定論的な構造化会話フローだけを読んで、以下の観点でレビューしてください。

【観点】
1. 質問と返答の噛み合い（未聴取の先読み・オウム返し・話者ズレ・役職誤記）
2. 仲間集め・決裁バトルの1往復会話（ピッチと相手返答の自然さ、引き継ぎトークの未聴取言及）
3. 3択・軌道修正・方針選択肢の納得感・中立性
4. FDEポイントと次の一手ヒントの分離・一貫性

【出力形式（日本語・簡潔に）】
- 総合判定: PASS（問題なし） / MINOR（軽微な改善余地のみ） / FAIL（要修正の破綻あり）
- P0（要修正の破綻・明確な違和感）: あればIDと理由・修正案。なければ「0件」
- P1（軽微な改善余地）: 3件以内。なければ「なし」
- 総評（2〜3行）'

NOVEL_PROMPT='あなたは1人の読者（IT・業務改革の現場経験があるビジネス小説の愛読者）です。ツールは一切使わず、標準入力で渡された短い会話劇（ビジネス小説の草稿）だけを読んでください。

ゲームや仕様のことは一切考えず、純粋に『1冊の読み物・会話劇』として頭から最後まで読んだ率直な感想だけを教えてください。

特に次のような『読者としての生の引っかかり・違和感』があれば、具体的なセリフを引用して教えてください。
- 『さっき聞いたことをまた聞いてない？』『急に話が飛んだ』
- 『この人、さっきまで反対していたのに急に納得しすぎじゃない？』
- 『質問に答えていない／会話が噛み合っていない／約束になっていない』
- 『本人を前に三人称で呼ぶ・人間ならこんな言い方しない』

【出力形式（日本語・簡潔に）】
1. 読者としての率直な第一印象（2〜3行）
2. 読んでいて引っかかった会話・違和感（重大なもの最大4件、セリフ引用＋理由。無ければ『特に大きな引っかかりなし』）
3. 良かった・リアルだと感じた場面（2点）'

run_one() {
  local cid="$1"
  local kind="$2"
  local infile="$FLOW_DIR/${cid}.${kind}.md"
  local outfile="$OUT_DIR/${cid}.${kind}.review.md"
  if [[ ! -f "$infile" ]]; then
    echo "⚠ missing: $infile" >&2
    return 1
  fi
  if [[ "$kind" == "flow" ]]; then
    /opt/homebrew/bin/claude -p --model sonnet "$FLOW_PROMPT" < "$infile" > "$outfile"
  else
    /opt/homebrew/bin/claude -p --model sonnet "$NOVEL_PROMPT" < "$infile" > "$outfile"
  fi
  local verdict
  verdict=$(grep -m1 "総合判定" "$outfile" || echo "（読者感想完了）")
  echo "✅ [${cid}/${kind}] ${verdict}"
}

running=0
pids=()
for cid in "${CASES[@]}"; do
  if [[ "$MODE" == "both" || "$MODE" == "flow" ]]; then
    run_one "$cid" "flow" &
    pids+=($!)
    running=$((running + 1))
    if (( running >= CONCURRENCY )); then
      wait -n || true
      running=$((running - 1))
    fi
  fi
  if [[ "$MODE" == "both" || "$MODE" == "novel" ]]; then
    run_one "$cid" "novel" &
    pids+=($!)
    running=$((running + 1))
    if (( running >= CONCURRENCY )); then
      wait -n || true
      running=$((running - 1))
    fi
  fi
done

for pid in "${pids[@]}"; do
  wait "$pid" || true
done

echo "🎉 全レビュー完了: $OUT_DIR"
