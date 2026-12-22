# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-22 20:10**（ローカルLLM4段階高速化・SSEストリーミング＆1文目先行読上・10ターン品質AB検証・AIボードをカードモード完全統一デザインへ刷新）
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
  - **応答高速化（4段階・10ターン品質AB検証済み）**：①`haiku`＋極小JSON出力、②ハイブリッド分類で通常ターンLLM 1回化（`shouldSendOfflineClassification`）、③軽量フラグ＋`stream-json`常駐ワーカー（8ターン自動リサイクル＆単発フォールバック）、④`POST /api/live-meeting/turn-stream` SSEストリーミング＋`LIVE応答中…`逐次描画＋1文目先行読み上げ（`useSpeechSynthesis` `onEnd`連結）。10ターン同条件比較で平均TTFT **9,829ms → 3,471ms（-64.7%）**、漏洩0件・平均文字数138字完全一致。
  - **ライブホワイトボード完全統一**：`WhiteboardPane` をカードモード `RequirementPanelCard` の `PANEL_CATEGORY_VISUALS`（ミント/イエロー/スカイ/ローズ/ラベンダー/コーラル）・`sticky-note`・`sticky-tape`・`bg-fog-pattern`・アイコン付きコードバッジへ完全統一（PC/iPhone SE `375px` 横はみ出し `0px` 目視確認済み）。
  - **5タブブラウザ内蔵AI導入ガイダンス**（Chrome/Edge/Firefox/Safari/スマホ自動判定）・**OpenTelemetry下部常時ドック**・**VOICEVOX/WebSpeech決定論音声合成** 完備。
- **公開**：`github.com/eretica/fde-quest`（Public, MIT）、Pages `https://eretica.github.io/fde-quest/`（AIモード：`#/ai`）。

## 2. 最新の検証状態（2026-12-22）
- `npm run verify`: **5/5 PASS**（全41テストファイル・1,062テスト PASS・コード分割ビルド PASS）
- 実画面スクショ検証済み（Playwright）：iPhone SE (`375x667`)・iPhone標準 (`390x844`)・PC (`1280x720`) 全主要画面で横はみ出し `0px`・崩れなし。

## 3. 残課題・今後の候補
- 実機での音質・体感確認（ローカル VOICEVOX 起動時の感情スタイル切替、ローカル `haiku` サーバーおよび Chrome 内蔵AI の応答速度体感）。
- 案件側の保留データ課題（CASE-01 `c0_t5`/`c0_t6`、CASE-04 `c3_t5`/`c3_t6`、CASE-05 ROIと仲間集めの噛み合い）。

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
