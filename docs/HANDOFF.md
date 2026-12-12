# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-12（共通カード「数字・頻度を聞く」文言整合＋全5案件に整理・合意3択追加）**
> ⚠ 陳腐化ガード: この文書は要約です。**実コードと食い違う場合は必ず実コードを正としてください。** 更新日時が古ければ、まず `npm run verify` の結果と `src/data/cases/` の実態を確認すること。

## 1. 現在の到達点
- **Phase 1 実装済み5案件**: `case00_tutorial` / `case01` / `case02` / `case03_retail_forecast` / `case04_buzzword_corp`
  （各案件は `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` で自己完結）
- **共通基礎4枚（最新版）**: `数字・頻度を聞く`（旧:具体的には？） / `目的・ゴール`（旧:なぜ今？） / `予算と期限` / `整理・合意`（旧:認識合わせ）
- **主要機能・演出**:
  - **ヒアリング**: 初期手札常時オープン＋💡ひらめき派生（`inspireWhen`）＋勝負どころの聞き方3択（`QuestionChoiceModal`）＋カード投擲500ms＋2カラム応答モーダル＋`RewardFlyOverlay`（四角ドット信頼粒・付箋・💡ひらめき光球飛翔）＋ランダム突発割り込み（ADR-0007）
  - **提案書ビルダー**: 答えバレなし事実照合＆トレードオフ推理（ADR-0003）＋同席者の心の声ライブリアクション（`tradeoff`軸のみ・答えバレゼロ）＋全章コンプリートフラッシュ
  - **決裁者プレゼン**: 「根拠あり！！」証拠パネル投擲460ms＋`TrustDotMeter`1粒着弾＋振動＋`FdePlayerAvatar`切り返しセリフ
  - **リザルト**: 「── プロジェクト着工、数週間後 ──」エピローグドラマ（炎上IF赤フラッシュ or 無傷リリース演出、スキップ可）→ 巨大ランクスタンプ → `LevelUpModal`
  - **サウンド**: オリジナル3ムードBGM（`normal`/`good`/`bad`）＋コンプレッサー・ラウドネス補正＋`SoundRoomScreen`（BGM/SEマスター音量スライダー・効果音ボード）
- **最新検証状況**: `npm run verify` **5/5 PASS**（75テスト・本番ビルド）。`eval:llm` は `case00_tutorial` **20/25 P0=0 PASS**、`case03`/`case04` は2周目P0が残存。Judge校正は `calibrated: false`

## 2. 3モデル分担・エフォート使い分け方針（合意済み）
- **AGY（Gemini）**: React/Tailwind/Framer Motion の UI・演出・アニメーション直接実装、設計・モック、必要なときだけの最小枚数スクショ目視
- **ローカル Claude Code**（`./scripts/run-claude-task.sh`）: 大量日本語シナリオ執筆・5案件横断データ改修・大規模リファクタ
- **ローカル Codex**（`./scripts/run-codex-task.sh`）: 厳格ロジック検証・5軸意味EVAL Judge・エッジケース監査
- **エフォート使い分け**: 軽微修正・定型作業は軽量／低エフォート、複雑設計・心理戦ロジック・Judge評価は高エフォートで使い分ける

## 3. 次の検討候補
1. `case03_retail_forecast` / `case04_buzzword_corp` の2周目 `eval:llm` P0 解消（＋`case01`/`case02` 採点）
2. Judge 校正の初回実施: `npm run eval:calibrate -- --engine both --runs 3 --accept`
3. SNS公開導線（30秒お試し1問モード／FDE診断リザルトシェアカード）や Phase 2（AIクライアント×音声）

## 4. 新規セッション開始時のチェックリスト
1. `AGENTS.md` と本ファイルの更新日時を確認し、`docs/adr/INDEX.md` から**変更対象パスに該当するADRだけ**読む
2. `npm run verify` と `npm run eval:calibrate -- --check-hash-only` を実行し現状を確認
3. 案件制作・調整なら `.agents/skills/fde-case-authoring/SKILL.md` を読んでから着手

## 5. 主要コマンド一覧
| コマンド | 用途 |
|---|---|
| `npm run verify` | 決定論5段階ゲート（構造/型/テスト/EVAL/ビルド） |
| `npm run eval:llm -- --case <id> [--engine claude\|codex\|both]` | 5軸意味EVAL（Judge） |
| `npm run eval:calibrate [-- --engine both --runs 3]` | Judge/プロンプト/スキル変更時の校正（`--check-hash-only` はコスト0） |
| `npm run dev` / `npm run test` / `npm run typecheck` | 開発サーバー / vitest / 型チェック |
| `./scripts/run-claude-task.sh --task <md>` / `./scripts/run-codex-task.sh --task <md>` | ローカルCLIへ委譲（ADR-0001） |
