# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-21 19:10**（全11案件新フロー・コード分割・GitHub Actions v5対応・GitHubリンク・AI実戦3ステージ＋右6枠ヒント＆通し台本・クライアント正本/サーバー演技専念 ADR-0022 まで完了＆push済み）
> ⚠ 陳腐化ガード: 要約です。**実コードと食い違う場合は必ず実コードを正としてください。**

## 1. 現在の到達点
- **11案件**（`case00_tutorial`〜`case10_agri_grading`）：全案件「聞き込み → 仲間集め → 決裁バトル → リザルト」統一。`check:semantic` **FAIL 0 / WARN 0**、`qa:paths --all` **PASS 66 / WARN 0 / FAIL 0**。
- **ゲーム性品質（2026-12-21 監査対応済み）**：
  - 危険案再確認で必要証言未取得時に自動強行せず「延期／強行」を再選択（P0-1）。
  - 決裁で有効根拠ゼロなら B 以上にせず最大 C 止まり、リザルトで到達点とスキル評価を併記（P1-4）。
  - 案件09〜11の選択肢リライト（最長文＝best を 11/12→2/12 へ解消、前半コピペ廃止）。
  - AI実戦の口頭まとめに節単位の否定文ガード追加（P0-2）＆必須論点未取得時の時間切れ案内を整合（P1-5）。
- **UI＆デザイントークン統一**：
  - 未定義 `shadow-card`・`board-cream`・`sticky-yellow-soft` を定義追加、共通 `StatusBadge` 新設、後半UIの生Tailwind色・生Hexを0件へ統一。
  - 仲間集め・決裁バトルの手札を **2クリック確定（誤爆防止）＋「⚡ 即出し: OFF/ON」トグル** へ改修。「全文表示」ボタンの本文被りも解消。
- **AI実戦モード（`#/ai`, `#/ai/stage/1..3`）**：
  - 専用ハッシュルーティング（`src/routing/hashRoute.ts`）＆3ステージ一覧・3層図解ハブ（`LiveMeetingHubScreen.tsx`）。ステージ3（`meeting02_exec_budget_approval`：役員決裁交渉）＋全ステージ右6枠ヒント＆5ステップお手本トーク台本を実装。
  - **クライアント正本・サーバー演技専念（ADR-0022）**：リキャップ判定（`recapDecision`）と開示候補（`directorHints`）をクライアントが決定論で確定してサーバーへ渡し、サーバーの独自合否ミラーを廃止。
  - **OpenTelemetry（OTLP/JSON準拠）**：`src/telemetry/otelTracer.ts` で実行中 Span をリアルタイム追跡。下部フル横幅常時ドック（`OtelBottomDock.tsx`）と待機バブル（`LivePipelineMini`）で6層パイプラインをライブ表示、OTLP JSON＆会話デバッグMarkdownをワンクリックコピー。
  - **決定論音声合成**：`voicevoxClient.ts`＋`voiceStyleEngine.ts`＋`useSpeechSynthesis.ts` でローカル VOICEVOX Engine（`/speakers` 感情スタイル切替・`/audio_query` モーラピッチ/母音長/ポーズ加工・`enable_interrogative_upspeak`・再生中リアルタイム速度変更）へ自動連携、未接続時は強化 Web Speech API へ自動フォールバック。
- **公開**：`github.com/eretica/fde-quest`（Public, MIT）、Pages `https://eretica.github.io/fde-quest/`（AIモード：`#/ai`）。`README.md` をポートフォリオ向けに全面刷新（Mermaid図＋プレイGIF＋OTel実画面スクショ）。

## 2. 最新の検証状態（2026-12-21）
- `npm run verify`: **5/5 PASS**（全37テストファイル・1,030テスト超 PASS・コード分割ビルド PASS）
- `npm run check:semantic`: **FAIL 0 / ALLOWED 0 / WARN 0**
- `npm run qa:paths -- --all`: **PASS 66 / WARN 0 / FAIL 0**
- 目視確認済み（Playwright 1280x720 / 1440x900）：OTel下部常時ドック（実行中・完了・ワイド）。

## 3. 残課題・今後の候補
- 実機での音質・体感確認（ローカル VOICEVOX 起動時の感情スタイル切替・再生中速度変更、2クリック確定の手触り）。
- AI実戦のサーバー側ミラー（`server/aiHearingServer.mjs`）への根拠照合・必須論点同期（現状はクライアントが正本として再判定し安全性を担保）。
- `docs/*-mock.html`（開発検討用モック）の整理可否判断。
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
