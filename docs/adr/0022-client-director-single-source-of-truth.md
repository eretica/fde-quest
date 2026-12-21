# ADR-0022: クライアント決定論 Director を唯一の正本にし、サーバーは演技に専念する

- 状態: Accepted
- 日付: 2026-12-21
- 関連: ADR-0020（ステージ制・合格判定）, ADR-0021（人格の振る舞い／学習支援）

## 背景
`server/aiHearingServer.mjs` に独自の簡易合否ミラー（`lmRecapFallback`・簡易合意判定・`lmResolveAllowed`）があり、
クライアントの Director（否定文ガード・根拠照合・必須論点・NG約束・伏線先回り）と二重管理だった。
サーバーが「合格」と返してもクライアント判定と食い違い、演技が破棄されて定型文に置換される無駄が起きていた。

## 決定
3層の責任を固定する。**合否・開示・伏線・地雷の判定はクライアント Director だけが行う**。
1. Layer 1 意図分類: サーバー LLM（またはオフライン規則）。結果は入力にすぎず、確定はしない。
2. Layer 2 判定: クライアント `advanceMeetingTurn` / `evaluateOralRecap`。唯一の正本。
3. Layer 3 演技: サーバー LLM。確定結果に沿ったセリフと囁き・講評を生成するだけ。

### リキャップ
- クライアントは先に `evaluateOralRecap` を実行し、`recapDecision`
  （`agreed` / `coveredTopicIds` / `matchedTopicIds` / `missingTopicIds` / `missingMandatoryTopicIds` /
  `negatedTopicIds` / `ungroundedTopicIds` / `violatedPromises` / `objections`）を `/api/live-meeting/recap` へ渡す。
- サーバーは合否を再計算せず、`recapDecision` に100%従う演技を返す（判定はエコー）。
  `recapDecision` 未指定の旧クライアントに限り最小フォールバック（`lmLegacyRecapDecision`）を使う。
- 否定文・根拠不足・必須論点不足でも、確定結果に沿った演技は破棄せず採用する。

### 通常ターン
- リクエストに `directorHints`（`revealedFactIds`・前提と信頼度を満たす `eligibleFactIds`）を含める。
- サーバーは許可事実を「開示済み ∪ eligible」に制限し、演技プロンプトにも範囲外の事実を語らない制約を明記する。

### 最終防衛線（変更なし＋強化）
- 通常ターン: クライアントの漏洩破棄・語り漏れの決定論補足は従来どおり。
- リキャップ: 合否の食い違い・サーバー `leakGuard` 発動・クライアント側の未開示事実10文字一致検査（`detectUnrevealedFactLeak`）
  のいずれかで演技・講評を決定論へ置換する。

## 影響
- サーバー側の重複ルールが減り、ステージ3（`meeting02_exec_budget_approval`）を含む全ステージで認識が一致する。
- リキャップの論点判定は決定論規則のみ（サーバー LLM によるリキャップ論点抽出は廃止）。意味的な取りこぼしは案件の `keywords` で調整する。
