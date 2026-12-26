# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-26 01:42**（決定論的な会話フロー構造化 `.flow.json`/`.flow.md` ＋ メタデータ除去小説化 `.novel.md` 出力ツール `npm run export:flow` とWレビュー基盤 `scripts/review-dialogue-flows.sh` を構築し、全12案件の台本・読者WレビューとP0違和感修正を完遂）
> ⚠ 陳腐化ガード: 要約です。**実コードと食い違う場合は必ず実コードを正としてください。**

## 1. 現在の到達点
- **全12案件（カードモード）**：`case00_tutorial`〜`case11_knowledge_foundation` 全解放。4フェーズ統一・チェックポイントリトライ・全要件揃い切り上げバナー完備。光る対象ワード内＆AIモード専門用語ホバー解説、仲間集め振り返り＋次相手選択同時表示、決裁バトル連続会議化＆軽やかカットインキュー連続再生。二重括弧・答えバレ語禁止テスト完備。`check:semantic`（検査A〜G＋G-3ハイライト外れ/G-4共起ミス落ち）**FAIL 0 / WARN 0**、`qa:paths --all` **PASS**。
- **自律ケース品質監査パイプライン**：①決定論1msの検査A〜H、②`npm run eval:blind -- --case <id> --audit-miss`、③`eval:llm`（5軸Judge）、④`qa:personas`（初心者/逆張り通しプレイ）、⑤`npm run export:flow -- --all`（構造化台本 `.flow.json`/`.flow.md`＋読者小説 `.novel.md` の決定論出力＆`scripts/review-dialogue-flows.sh` Wレビュー）。実験記録は `docs/NLP_EVAL_EXPERIMENT_NOTES.md`、カリキュラム方針は `docs/CURRICULUM_DESIGN.md`。
- **スマートフォン完全対応（iPhone SE `375x667` / PC `>= 1024px` 非破壊）**：`GameStageShell.tsx`（`100dvh` 固定＋ボトムシート）・`ResponsiveDisclosure` を基盤化。全主要画面で横はみ出し `0px` 検証済み。
- **AI実戦モード（`#/ai`, `#/ai/stage/1..3`）**：
  - 3ステージ全解放。5ステップお手本トーク台本（回帰テスト完備）、3択「最後のひと押し確認」、カードモード統一のマスキングテープ付箋ホワイトボード。
  - **応答高速化＆入室プリウォーム**：①`haiku`＋極小JSON、②ハイブリッド分類、③`stream-json`常駐ワーカー＋商談 `sessionKey` 分離差分プロトコル＋入室時プリウォーム（`/session-init`：ターン1 TTFT **537ms** / 完了 **1,105ms**）、④SSEストリーミング＋1文目先行TTS。ブラウザ内蔵AIも `initialPrompts` プリウォーム＆`clone()` 再利用＋直近6往復履歴＋伏せ字禁止を実装。
  - **PC 4カラム常時メンター囁き＆非同期AI支援**：PC広幅（`xl`以上）右端に「💡 メンター囁き」を常時独立表示。メイン応答を一切ブロックせず、0ms決定論提案の後に独立エンドポイント（`/mentor-hint`）で具体的な質問案＆言い換えを非同期更新（明確なローディングカード付き）。
  - **最終結果の非同期AI詳細総評**：0msでスコア・ランク・決定論3視点（良かった点／悪かった点／次回アクション）を即表示しつつ、裏で会話ログ全体からAI詳細総評を生成（ローカル `/review-feedback`＋Chrome内蔵AI両対応）。
  - **学習＆観測**：What-If 1ターンやり直し、FDE 5軸SVGレーダー診断＆30秒ドリル、詳細OTel通信Span＋🔬ハーネス解剖ビュー、VOICEVOX/WebSpeech決定論音声合成。
  - **静的ホスト完全ガード**：`src/engine/localHost.ts`（`isLocalServerHost()`）により、GitHub Pages 上で `/api/*` やローカル VOICEVOX へ一切 `fetch` せず 404/405/接続拒否 0 件。
- **初回ロード＆CI・ハーネス**：11案件を動的 `import()` 分割（500kB超え警告ゼロ）。GitHub Actions CI（`.github/workflows/ci.yml`）整備。`src/data/releaseNotes.ts` を単一正本とする `npm run docs:sync` / `docs:check` を `verify` に統合。
- **公開**：`github.com/eretica/fde-quest`（Public, MIT）、Pages `https://eretica.github.io/fde-quest/`（AIモード：`#/ai`）。

## 2. 最新の検証状態（2026-12-26）
- `npm run verify`: **5/5 PASS**（全12案件・全46テストファイル・1,112テスト PASS・検査A〜H WARN/FAIL 0・本番ビルド PASS）
- `npm run qa:paths -- --all`: **72経路中 PASS 71 / WARN 1 / FAIL 0**（全12案件 `optimal_s` ランクS・100点）
- `npm run verify:browser`: **PASS**（PC / iPhone SE 全6ルートで例外0・HTTPエラー0・横はみ出し0px・AI1往復疎通OK）
- **全12案件の5軸Judge・Blind監査・ペルソナ完走**:
  - `eval:blind --audit-miss`: 無関係カード誤誘発 **0件** / 迷い **0件** / 本命納得 **93/101（92.1%）**
  - `eval:llm`（Claude 5軸Judge）: **全12案件 P0=0 PASS**（Codex は1周目全11案件＋2周目8案件回収＆全P0修正済み、上限到達のため残りの再確認は 4:53 AM 以降に実行可能）
  - `qa:personas`（`beginner` / `contrarian`）: **全12案件 完走率100%・詰まり0件・`contrarian` 全員 F ランク（抜け道0）**

## 3. 残課題・今後の候補
- 実機での音質・体感確認（ローカル VOICEVOX 起動時の感情スタイル切替、Chrome 内蔵AI のプリウォーム後のターン1速度体感）。
- 今後の拡張候補：カードモード結果の FDE 5軸診断カルテ統合。

## 4. 新規セッション開始時のチェックリスト
1. `AGENTS.md` と本ファイルの更新日時を確認し、`docs/adr/INDEX.md` から変更対象パスに該当するADRだけ読む
2. `npm run verify` と `npm run check:semantic` で現状確認
3. `evals/baseline.json` / `SKILL.md` / `scripts/llm-eval.sh` は校正手順（`--accept`）以外で編集しない

## 5. 主要コマンド
| コマンド | 用途 |
|---|---|
| `npm run verify` | 決定論ゲート（構造/ドキュメント整合/型/テスト/EVAL/ビルド） |
| `npm run verify:browser` | ゼロ依存 Chrome CDP 実ブラウザ検証（PC/iPhone SE 例外0・4xx/5xx 0・横はみ出し0・AI1往復疎通） |
| `npm run docs:sync` / `docs:check` | `releaseNotes.ts` から `CHANGELOG.md`/`README.md` を自動同期・参照パス＆鮮度検査 |
| `npm run qa:paths [-- --all\|--case <id>]` | 代表6経路＋危険案再確認の再生 |
| `npm run check:semantic [-- --verbose\|--case <id>]` | 決定論の意味整合検査（A〜G：ハイライト外れ・共起ミス落ち含む） |
| `npm run eval:blind -- --case <id> --audit-miss` | ブラインドTop-3分類＋逆向き不自然ミス監査（ハイライト/カード修正案） |
| `npm run export:flow -- --all` | 全12案件の決定論的な構造化会話フロー（`.flow.json`/`.flow.md`）＋純粋な小説台本（`.novel.md`）を出力 |
| `npm run eval:llm -- --case <id> --engine claude` | LLM-as-a-Judge 5軸意味EVAL |
| `./scripts/run-claude-task.sh` / `./scripts/run-codex-task.sh --mode readonly --task <md>` | 委譲・批判レビュー（Codex=gpt-6-astra） |
