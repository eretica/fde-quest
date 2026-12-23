# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-23 12:03**（cases-data案件別動的ロード化・商談セッション分離型差分プロトコル・詳細OTel通信トレース＆ハーネス解剖ビュー・What-If 1ターンやり直し・FDEクセ診断カルテ＆30秒マイクロドリル実装完了）
> ⚠ 陳腐化ガード: 要約です。**実コードと食い違う場合は必ず実コードを正としてください。**

## 1. 現在の到達点
- **全11案件（カードモード）**：`case00_tutorial`〜`case10_agri_grading` 全解放（ロック撤廃）。「聞き込み → 仲間集め → 決裁バトル → リザルト」統一、チェックポイント・リトライ（決裁／仲間集めから再開）＆全要件揃い切り上げバナー実装済み。`check:semantic` **FAIL 0 / WARN 0**、`qa:paths --all` **PASS 66 / FAIL 0**。
- **スマートフォン完全対応（iPhone SE `375x667` / 標準 `390x844`・PC `>= 1024px` 非破壊）**：
  - 共通シェル `GameStageShell.tsx`（`100dvh` 1画面固定・下部2段タブ＋ボトムシート＋獲得バウンス＆フォーカス管理）と `useMediaQuery.tsx` / `ResponsiveDisclosure` を基盤化。
  - タイトルは1画面目から `CASE-01`〜`03` 表示＋単一フィルタ。ブリーフィングは遊び方選択を独立（二重タブ解消）＋カードタップ全文シート。聞き込みはHUD1段化・証言一覧1画面収束・スマホ確認カード（うっかり即実行防止）。仲間集め/リザルト/応答モーダルも375px検証済み。
- **AI実戦モード（`#/ai`, `#/ai/stage/1..3`）**：
  - 3ステージ（課題把握／検証設計／役員決裁交渉）全解放。自然な話し言葉の5ステップお手本トーク台本（PCは右サイドパネル非モーダル・スマホはモーダル）＆全ステージDirector疎通回帰テスト（`liveMeetingTalkScript.test.ts`）完備。
  - 締めフェーズを **「🎯 最後のひと押し確認（うっかり確認への3択切り返し＋スキップして総評＋合意カットイン）」** へ刷新。ライブホワイトボードもカードモードと同じ **霧ロック→マスキングテープ付きカラー付箋** へ統一。
  - 終了後に **「💬 会話の総評＆流れのフィードバック」**（序盤・裏取り・制約タイミング・改善提案）を表示。
  - **応答高速化（4段階＋差分セッションプロトコル）**：①`haiku`＋極小JSON、②ハイブリッド分類で通常ターンLLM 1回化、③軽量フラグ＋`stream-json`常駐ワーカー＋**商談 `sessionKey` 分離型の差分プロトコル**（2ターン目以降のTTFT **574〜1,226ms**、ステージ切替・クリア・やり直し・What-If巻き戻し時は `/api/live-meeting/session-reset` で確実リセット）、④SSEストリーミング＋1文目先行TTS。
  - **学習＆観測の新機能**：AIモードに **What-If 1ターンやり直し（`↩ 別表現で試す`）**、**FDEクセ診断カルテ（5軸SVGレーダー）× 30秒弱点ドリル（実験）**（`FdeDiagnosisModal.tsx` / `fdeDiagnosis.ts`）、**詳細OTel通信Span（`net.http_connect` / `net.sse_ttft` / `net.sse_stream`）＋ 🔬 ハーネス解剖ビュー** を追加。
  - **初回ロード軽量化（`caseCatalog.ts`）**：`cases-data`（1,882kB）を全11案件の個別チャンク（各 ~40kB gzip）へオンデマンド動的ロード化。500kB超えビルド警告ゼロ。
  - **ライブホワイトボード完全統一**：`WhiteboardPane` をカードモード `RequirementPanelCard` の `PANEL_CATEGORY_VISUALS`・`sticky-note`・`sticky-tape`・`bg-fog-pattern` へ完全統一。
  - **5タブブラウザ内蔵AI導入ガイダンス**（Chrome/Edge/Firefox/Safari/スマホ自動判定）・**OpenTelemetry下部常時ドック**・**VOICEVOX/WebSpeech決定論音声合成** 完備。
- **公開**：`github.com/eretica/fde-quest`（Public, MIT）、Pages `https://eretica.github.io/fde-quest/`（AIモード：`#/ai`）。

## 2. 最新の検証状態（2026-12-22）
- `npm run verify`: **5/5 PASS**（全43テストファイル・1,065テスト PASS・コード分割ビルド PASS・500kB超え警告ゼロ）
- 実画面スクショ検証済み（Playwright）：iPhone SE (`375x667`)・iPhone標準 (`390x844`)・PC (`1280x720`) 全主要画面で横はみ出し `0px`・崩れなし。

## 3. 残課題・今後の候補
- 実機での音質・体感確認（ローカル VOICEVOX 起動時の感情スタイル切替、ローカル `haiku` 差分セッションおよび Chrome 内蔵AI の応答速度体感）。
- 今後の拡張候補：カードモード結果の FDE 5軸診断カルテ統合、GitHub Actions CI バッジ整備。（※CASE-01/04/05 の保留データ課題は解消済み）

## 4. 新規セッション開始時のチェックリスト
1. `AGENTS.md` と本ファイルの更新日時を確認し、`docs/adr/INDEX.md` から変更対象パスに該当するADRだけ読む
2. `npm run verify` と `npm run check:semantic` で現状確認
3. `evals/baseline.json` / `SKILL.md` / `scripts/llm-eval.sh` は校正手順（`--accept`）以外で編集しない

## 5. 主要コマンド
| コマンド | 用途 |
|---|---|
| `npm run verify` | 決定論5段階ゲート（構造/型/テスト/EVAL/ビルド） |
| `npm run qa:paths [-- --all\|--case <id>]` | 代表6経路＋危険案再確認の再生 |
| `npm run check:semantic [-- --verbose\|--case <id>]` | 決定論の意味整合検査 |
| `npm run eval:llm -- --case <id> --engine claude` | LLM-as-a-Judge 5軸意味EVAL |
| `./scripts/run-claude-task.sh` / `./scripts/run-codex-task.sh --mode readonly --task <md>` | 委譲・批判レビュー（Codex=gpt-6-astra） |
