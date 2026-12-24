# AI開発ワークフロー＆マルチLLM使い分けルール

> 最終更新: 2026-12-24。現行の到達点・検証状態は `docs/HANDOFF.md`、常時ロードの必須ルールは `AGENTS.md` を正とする（食い違えば実コードが正）。

本リポジトリ（全11案件・`case00_tutorial`〜`case10_agri_grading`）は、**Gemini（采配・設計）× Claude Code（実装・テスト）× Codex Astra（批判的監査）** の3者分担で開発する。品質は「コスト0の決定論ゲート」と「LLM による意味EVAL」の2層で担保し、機械で測れるものは機械に、意味・自然さ・抜け道は Judge と監査役に任せる。

---

## 1. 役割分担マトリクス

| ツール / モデル | 主な担当 | 実行方法 |
|---|---|---|
| **Gemini（采配・設計）** | 全体采配・ユーザーとの企画すり合わせ・仕様／指示書作成・ADR方針・スクリーンショット等の目視判断・小さな修正 | チャット / 軽量ワーカー（`medium` / `low` 優先でクォータを節約） |
| **Claude Code（実装・テスト）** | 複数ファイルにまたがる機能実装・UI/UX改修・案件シナリオ／会話／FDEコーチング執筆・テスト追加・`verify` 失敗の修正 | `./scripts/run-claude-task.sh --task <指示書.md> --mode edit` |
| **Codex Astra（批判的監査）** | 状態遷移のエッジケース・詰み／ぬるゲー抜け道・採点不変条件の批判レビュー、ロジック／アルゴリズム修正（原則 readonly で監査） | `./scripts/run-codex-task.sh --task <指示書.md> --mode readonly` / `./scripts/codex-review.sh --case <id>` |
| **LLM-as-a-Judge（Claude＋Codex）** | 決定論で測れない「やり取りの自然さ・カードと返答の噛み合い・前提違和感・コーチング納得感」の5軸採点＆PASS/FAILゲート | `npm run eval:llm`（`scripts/llm-eval.sh`） |
| **決定論ゲート（コスト0）** | 構造・型・テスト・実エンジンEVAL・ビルド、意味整合検査、全経路QA、詰みファズ | `npm run verify` / `npm run check:semantic` / `npm run qa:paths -- --all` |

> **重要ルール**: AGY 内のサードパーティ Claude モデル枠は使用せず、Claude／Codex は必ずローカル契約の `/opt/homebrew/bin/claude` と asdf 実体の `codex` を経由する（`run-claude-task.sh` / `run-codex-task.sh`。ADR-0001）。Codex は `--skip-git-repo-check` 付きで実行され、asdf の shim は `.tool-versions` 不在で失敗するため使わない。

---

## 2. 品質ゲートの全体像

### 2-1. 決定論ゲート（コスト0・必ず先に通す）

| コマンド | 内容 |
|---|---|
| `npm run verify` | **決定論ゲート**（`scripts/verify-content.sh`）：①案件ディレクトリ構造＆`cases/index.ts`登録 → ①.5 `docs:check`（SSOT同期・参照パス・鮮度WARN）→ ②`typecheck` → ③`test`（Vitest 44ファイル・1,070テスト。`validate.ts`・`semanticChecks.test.ts`・`softlockFuzz.test.ts` を含む）→ ④`eval`（実エンジン駆動：S到達・死にカード0・無限AP0・`solvability.ts`）→ ⑤`build` |
| `npm run verify:browser` | **ゼロ依存 Chrome CDP 実ブラウザ検証**（`scripts/verify-browser.mjs`）：ビルド済み `dist/` を PC (`1280x860`) / iPhone SE (`375x667`) で実際に開き、`pageerror=0`・`console.error=0`・HTTP 4xx/5xx=0・横はみ出し `0px`・AI商談1往復疎通を約10秒で証明（Prove it works） |
| `npm run docs:sync` / `docs:check` | **ドキュメント単一ソース同期＆鮮度検査**（`scripts/sync-docs.mjs`）：`src/data/releaseNotes.ts` から `docs/CHANGELOG.md` / `README.md` を自動同期し、SSOT不一致・リンク切れは **FAIL**、HANDOFF 60行超え／`feat` 3件以上放置は **WARN** で通知 |
| `npm run check:semantic` | 意味整合の決定論検査（ADR-0013。A〜E の5検査：反論×許容提案／採点不変条件／登場者／メタ語／未聴取数値）。**FAIL＝明確な矛盾で終了コード1**、WARN は誤検知可能性、既知の例外は `allowlist.ts` に理由付きで登録。`--case <id>` `--only A,B` `--verbose` `--json <file>` |
| `npm run qa:paths -- --all` | 全案件の代表6経路を、実エンジン（LLM・乱数なし）で自動生成・再生し、不変条件とバランステレメトリを集計。`.ai-reports/` に `<caseId>.transcripts.json` を出す。基準は **PASS 66 / WARN 0 / FAIL 0**（11案件×6経路） |
| `src/engine/__tests__/softlockFuzz.test.ts` | 詰み（進行不能）の回帰。全案件で、仲間集め→決裁→最終決裁を固定シードのランダム操作（通常／聞き込みを飛ばした／予備の1手0／外し多め・危険案多め）で通し、「押せる操作が必ずある」「次の一手に従えば最終決裁へ届く」を検証（`verify` の③で実行） |

> `verify` が通っても意味品質は保証されない。会話・コーチング・提案の中立性は次の意味EVALで見る。

### 2-2. 意味EVAL（LLM を使う・クォータ消費）

| コマンド | 内容 |
|---|---|
| `npm run eval:llm -- --case <id>` | 5軸ルーブリックの Judge（Claude＋Codex）。詳細は §3 |
| `npm run qa:audit -- --case <id> --engine claude` | `qa:paths` の6経路台本を**1案件1回のLLM呼び出し**でまとめて会話監査（`scripts/qa-audit.sh`）。`overallVerdict` が FAIL（P0あり）なら終了コード1 |
| `npm run eval:calibrate` | Judge／EVALプロンプト／スキルを変えた時の校正。ゴールデンセット（`evals/calibration/`）で「Goodを通しBadを確実に落とせるか」を回帰検証し、重要ファイルの SHA-256 を `evals/baseline.json` と比較する |

校正の運用:
- `npm run eval:calibrate -- --check-hash-only`：コスト0。監視対象ファイル（`scripts/llm-eval.sh` / `SKILL.md` / `evals/calibration/**`）のハッシュ変化だけ検知する。
- 低コスト校正は `--engine claude --runs 1`、フル検証は `--engine both --runs 3`。
- **合格後のみ `--accept`**。`evals/baseline.json` は手で書き換えず自動上書きもしない。

---

## 3. 標準の開発ループ

1. **要件整理＆指示書作成（Gemini）**：ユーザーと合意した内容を、スコープ・完了条件つきの実装指示書（Markdown）に落とす。変更対象パスに該当する ADR だけを `docs/adr/INDEX.md` から選んで読む（全ADR一括ロード禁止）。案件制作・調整なら `.agents/skills/fde-case-authoring/SKILL.md` と `docs/CONTENT_AUTHORING_RULES.md` を先に読む。
2. **実装委譲（Claude Code）**：
   ```bash
   ./scripts/run-claude-task.sh --task /path/to/task.md --mode edit
   ```
3. **決定論ゲート（コスト0・Inner / Outer ループ分離）**：
   - **Inner Loop（試行錯誤中・約12秒）**：`npm run typecheck && npm run build && npm run verify:browser` で実画面エラー・横はみ出しを高速に潰す。
   - **Outer Loop（完了前・約35秒）**：
   ```bash
   npm run verify
   npm run verify:browser
   npm run check:semantic
   npm run qa:paths -- --all
   ```
   案件・エンジン変更後は必ず `verify`、UI・通信・ルーティング変更時は必ず `verify:browser`。エンジン（仲間集め／決裁）を触ったときは `qa:paths --all` と `softlockFuzz.test.ts` の通過も確認する。
4. **批判的監査（Codex Astra）**：
   ```bash
   ./scripts/codex-review.sh --case case00_tutorial
   ./scripts/run-codex-task.sh --task /path/to/audit.md --mode readonly
   ```
   詰み・ぬるゲー抜け道・採点の不整合を探させる。指摘は Claude Code に差し戻して修正→手順3へ戻る。
5. **意味EVAL（新案件・大型変更時）**：
   ```bash
   npm run eval:llm -- --case <caseId>                       # 5軸Judge
   npm run qa:paths -- --case <caseId> && npm run qa:audit -- --case <caseId> --engine claude   # 会話台本の一括監査
   ./scripts/ai-pipeline.sh --case <caseId>                  # 統合品質パイプライン
   ```
   P0 は必ず修正して再実行する（P1 は任意）。Judge／EVALプロンプト／スキルを変えた場合は `npm run eval:calibrate` を回す。
6. **引き継ぎ更新**：大きな区切りで `docs/HANDOFF.md`（60行以内・更新日時つき）を最新化。判断が割れた重要な設計変更のみ `docs/adr/` へ追記し、`docs/adr/INDEX.md` の表も更新する。

### 3-1. 運用メモ
- ワークスペースは git 未初期化の場合がある。`git diff` に依存せずファイルを直接確認する。
- 実行ログ・レポートは `.ai-reports/`（コミット対象外）に出る。
- LLM 呼び出しは契約クォータを消費するため、日常の軽微な修正は決定論ゲートだけで済ませ、`--case` で対象を絞る。

---

## 4. LLM-as-a-Judge 5軸構造化EVAL（`scripts/llm-eval.sh`）

`npm run verify` はデータ構造・Sランク到達・死にカード等の「決定論チェック」であり、会話の自然さやコーチングの納得感は測れない。
`llm-eval.sh` は、ユーザー契約のローカル Claude Code / Codex CLI を Judge として、毎回ブレの少ない**ルーブリック採点＋JSON出力＋PASS/FAILゲート**を行う。

### 4-1. オプション

| オプション | 内容 |
|---|---|
| `--case <caseId>` | 評価する案件ID。省略時は `src/data/cases/*` の全案件 |
| `--engine <claude\|codex\|both>` | 既定 `both`。`claude`＝対話・自然さ・コーチング Judge、`codex`＝論理・因果・抜け道 Judge |
| `--min-score <1-5>` | 既定 `3`。**いずれかの軸がこの値未満、または `p0_issues` が1件以上あれば FAIL（終了コード1）** |
| `--output <dir>` | 既定 `.ai-reports/llm-eval-<timestamp>/` |
| `--dry-run` | LLMを呼ばず、CLI検出・プロンプト生成・集計処理の自己テストのみ実行 |
| `-h`, `--help` | ヘルプ表示 |

### 4-2. 5軸ルーブリック（各1〜5点・25点満点）

| 軸 | 見るもの |
|---|---|
| `premise_consistency` | 事前共有資料と発言前提の整合性（知らない前提の言及なし・地雷ネタバレなし） |
| `card_dialogue_fit` | `actionPreview` ↔ 質問セリフ ↔ 相手返答 ↔ パネル解放の噛み合い（ズレ・唐突な納得なし） |
| `antipattern_coaching` | ダメ手・ミス・認識合わせ誤爆時の「なぜダメか＆次の一手」コーチングの説得力 |
| `proposal_objection_coherence` | ヒアリング ↔ 提案書（案Aの中立性・前提） ↔ 反論 ↔ 炎上IFの因果一貫性 |
| `pacing_and_depth` | 聞く順番・タイミングの面白さとぬるゲー抜け道のなさ |

### 4-3. 出力とゲート

- 各Judgeは次のJSONを返す：`{ case_id, judge, scores, total_score, passed, p0_issues: [{ location, issue, fix_suggestion }], p1_improvements: [...] }`
- スクリプト側が `node` でJSONを抽出し、**合計点・passed はスクリプト側で再計算**（Judgeの自己申告は信用しない）して見やすいスコアカードを表示する。
- 出力ファイル：`<case>.<judge>.json`（正規化済み）、`<case>.<judge>.raw.txt`（生出力）、`<case>.<judge>.prompt.md`、`summary.json`。
- 終了コード：`0`＝全Judge PASS、`1`＝FAIL（軸が `--min-score` 未満 / P0あり / Judge出力のJSON不正）、`2`＝引数・環境エラー。
- CLI探索：Codex は `scripts/run-codex-task.sh` と同じ asdf 実体探索（`CODEX_BIN` 優先）、Claude は `CLAUDE_BIN` → `/opt/homebrew/bin/claude` → `PATH` の順。`both` で片方が未検出なら警告して残りのみ実行する。
- 運用目安：新案件・大型改修後に `npm run verify` を通したうえで実行し、P0 は必ず修正してから再実行する（P1 は任意）。LLM呼び出しはクォータを消費するため、日常の軽微な修正では `--case` で絞ること。
