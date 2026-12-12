# AI開発ワークフロー＆マルチLLM使い分けルール

本リポジトリでは、Antigravity（Gemini）のクォータ消費を抑えつつ開発品質と速度を最大化するため、**ユーザー契約済みのローカル Claude Code / Codex CLI** と **Gemini（采配・軽量確認）** を役割分担して運用する。

---

## 1. 役割分担マトリクス

| ツール / モデル | 主な得意領域・担当 | 実行方法 |
|---|---|---|
| **Antigravity Gemini（Medium / Low 優先）** | 全体采配・ユーザーとの企画すり合わせ・仕様書作成・スクリーンショット目視判断・小さな修正 | チャット / 最小限の軽量ワーカー（`high` は原則使わず `medium` / `low` で節約） |
| **ローカル Claude Code（ユーザー契約）** | 複数ファイルにまたがる機能実装・UI/UX改修・リアルな会話テキスト＆FDEコーチング執筆・シナリオ意味監査 | `./scripts/run-claude-task.sh --task <指示書.md>` / `./scripts/claude-audit.sh` |
| **ローカル Codex CLI（ユーザー契約）** | 厳密なロジック推論・状態遷移エッジケース監査・ぬるゲー抜け道検出・アルゴリズム/テスト修正 | `./scripts/run-codex-task.sh --task <指示書.md>` / `./scripts/codex-review.sh` |
| **ローカル LLM-as-a-Judge（Claude＋Codex）** | 決定論では測れない「やり取りの自然さ・カードと返答の噛み合い・前提違和感のなさ・コーチング納得感」の5軸ルーブリック採点＆PASS/FAILゲート | `npm run eval:llm`（`scripts/llm-eval.sh`） |
| **ローカル決定論 Verify（コスト0）** | ディレクトリ構造・TypeScript型・ユニットテスト・実エンジン探索EVAL・Viteビルド | `npm run verify`（`scripts/verify-content.sh`） |

> **重要ルール**: AGY 内のサードパーティ Claude モデル枠は使用せず、Claude を呼ぶ際は必ずローカル契約の `/opt/homebrew/bin/claude`（`scripts/run-claude-task.sh` / `scripts/claude-audit.sh`）を経由する。

---

## 2. 標準の開発ループ

1. **要件整理＆指示書作成（Gemini・采配）**：ユーザーと合意した内容を明確な実装指示書（Markdown）に落とす。
2. **実装委譲（ローカル Claude Code）**：
   ```bash
   ./scripts/run-claude-task.sh --task /path/to/task.md --mode edit
   ```
3. **決定論ゲート（コスト0）**：
   ```bash
   npm run verify
   ```
4. **ロジック＆抜け道推論レビュー（ローカル Codex）**：
   ```bash
   ./scripts/codex-review.sh --case case00_tutorial
   ```
5. **統合品質パイプライン（新案件・大型変更時）**：
   ```bash
   ./scripts/ai-pipeline.sh --case <caseId>
   ```
6. **LLM-as-a-Judge 5軸構造化EVAL（意味品質ゲート）**：
   ```bash
   npm run eval:llm                                          # 全案件 × Claude＋Codex の2 Judge
   npm run eval:llm -- --case case04_buzzword_corp           # 単一案件のみ
   npm run eval:llm -- --engine claude --min-score 4         # Claudeのみ・合格ラインを厳しく
   npm run eval:llm -- --dry-run --case case04_buzzword_corp # LLMを呼ばずプロンプト生成と集計の自己テストのみ
   ```

---

## 3. LLM-as-a-Judge 5軸構造化EVAL（`scripts/llm-eval.sh`）

`npm run verify` はデータ構造・Sランク到達・死にカード等の「決定論チェック」であり、会話の自然さやコーチングの納得感は測れない。
`llm-eval.sh` は、ユーザー契約のローカル Claude Code / Codex CLI を Judge として、毎回ブレの少ない**ルーブリック採点＋JSON出力＋PASS/FAILゲート**を行う。

### 3-1. オプション

| オプション | 内容 |
|---|---|
| `--case <caseId>` | 評価する案件ID。省略時は `src/data/cases/*` の全案件 |
| `--engine <claude\|codex\|both>` | 既定 `both`。`claude`＝対話・自然さ・コーチング Judge、`codex`＝論理・因果・抜け道 Judge |
| `--min-score <1-5>` | 既定 `3`。**いずれかの軸がこの値未満、または `p0_issues` が1件以上あれば FAIL（終了コード1）** |
| `--output <dir>` | 既定 `.ai-reports/llm-eval-<timestamp>/` |
| `--dry-run` | LLMを呼ばず、CLI検出・プロンプト生成・集計処理の自己テストのみ実行 |
| `-h`, `--help` | ヘルプ表示 |

### 3-2. 5軸ルーブリック（各1〜5点・25点満点）

| 軸 | 見るもの |
|---|---|
| `premise_consistency` | 事前共有資料と発言前提の整合性（知らない前提の言及なし・地雷ネタバレなし） |
| `card_dialogue_fit` | `actionPreview` ↔ 質問セリフ ↔ 相手返答 ↔ パネル解放の噛み合い（ズレ・唐突な納得なし） |
| `antipattern_coaching` | ダメ手・ミス・認識合わせ誤爆時の「なぜダメか＆次の一手」コーチングの説得力 |
| `proposal_objection_coherence` | ヒアリング ↔ 提案書（案Aの中立性・前提） ↔ 反論 ↔ 炎上IFの因果一貫性 |
| `pacing_and_depth` | 聞く順番・タイミングの面白さとぬるゲー抜け道のなさ |

### 3-3. 出力とゲート

- 各Judgeは次のJSONを返す：`{ case_id, judge, scores, total_score, passed, p0_issues: [{ location, issue, fix_suggestion }], p1_improvements: [...] }`
- スクリプト側が `node` でJSONを抽出し、**合計点・passed はスクリプト側で再計算**（Judgeの自己申告は信用しない）して見やすいスコアカードを表示する。
- 出力ファイル：`<case>.<judge>.json`（正規化済み）、`<case>.<judge>.raw.txt`（生出力）、`<case>.<judge>.prompt.md`、`summary.json`。
- 終了コード：`0`＝全Judge PASS、`1`＝FAIL（軸が `--min-score` 未満 / P0あり / Judge出力のJSON不正）、`2`＝引数・環境エラー。
- CLI探索：Codex は `scripts/run-codex-task.sh` と同じ asdf 実体探索（`CODEX_BIN` 優先）、Claude は `CLAUDE_BIN` → `/opt/homebrew/bin/claude` → `PATH` の順。`both` で片方が未検出なら警告して残りのみ実行する。
- 運用目安：新案件・大型改修後に `npm run verify` を通したうえで実行し、P0 は必ず修正してから再実行する（P1 は任意）。LLM呼び出しはクォータを消費するため、日常の軽微な修正では `--case` で絞ること。
