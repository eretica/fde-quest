# AGENTS.md — FDEクエスト（超スリム常時ロード）

コードから推測できる事項は書かない。迷ったら実コードを正とする。

## 必須コマンド
- `npm run verify` — 最終ゲート（構造/ドキュメント整合/型/テスト/EVAL/ビルド）。完了前に必ず実行
- `npm run verify:browser` — 実ブラウザ検証（PC/iPhone SE の `console.error`/`pageerror`/4xx-5xx/横はみ出し0・AI1往復疎通）。UI・通信・ルーティング変更時は必須（Prove it works）
- `npm run docs:sync` / `npm run docs:check` — `src/data/releaseNotes.ts` から `CHANGELOG.md`/`README.md` を単一ソース同期＆参照パス・鮮度検査
- `npm run eval:llm -- --case <id>` — 5軸意味EVAL（Judge）
- `npm run eval:calibrate` — Judge/EVALプロンプト/スキル変更時の校正（`--check-hash-only` はコスト0）
- `./scripts/run-claude-task.sh` / `./scripts/run-codex-task.sh` — ローカルCLIへ実装・監査を委譲

## 開発ループ＆ロングセッション原則（Anti-Slop / Context Drift 防止）
- **Inner / Outer ループ分離**：試行錯誤中は `npm run typecheck && npm run build && npm run verify:browser`（約12秒）で高速に回し、完了前にフル `npm run verify` を通す
- **曖昧な依頼は最小 diff で仮説提示**：仕様があやふやな時は過剰なワークアラウンド（Slop）を積まず、最小 diff の方針を1つ選んで実装し前提を1行明示する
- **同一セッション多段依頼の陳腐化防止**：方針転換や連続指示の着手前に、記憶に頼らず `git diff --stat` と対象ファイル実体を正本として再確認する

## 絶対ルール＆罠（Gotchas）
- AGY内のサードパーティClaude枠は使わない。ローカル契約の `/opt/homebrew/bin/claude` / `codex` を使う
  （codexはasdf実体を探索し `--skip-git-repo-check` 付きで実行。shimは.tool-versions不在で失敗する）
- ワークスペースは git 未初期化の場合がある。`git diff` 等に依存せず、ファイル直接参照で確認する
- 案件データは自己完結: `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}`。変更後は必ず `npm run verify`
- `scripts/llm-eval.sh` / `SKILL.md` / `evals/calibration/**` を変えたら校正を回し、合格後のみ `--accept`
  （`evals/baseline.json` は自動上書き禁止）

- 決定論の `verify` が通っても意味品質は保証されない。会話・コーチング・提案の中立性は `eval:llm` で見る
- 校正でコストを抑えるなら `--engine claude --runs 1`、フル検証は `--engine both --runs 3`
- 実行ログ・レポートは `.ai-reports/` に出る（コミット対象外）

## Progressive Disclosure（オンデマンド参照）
- 新規セッション開始時はまず `docs/HANDOFF.md`。冒頭の更新日時を確認し、実ファイルと食い違えば実コードを正とする
- 変更対象パスに該当する設計判断だけ `docs/adr/INDEX.md` から選んで読む（全ADRを一括ロードしない）
- 案件制作・調整時は `.agents/skills/fde-case-authoring/SKILL.md` を読む
- 役割分担・開発ループの詳細は `docs/AI_DEV_WORKFLOW.md`


## ディレクトリの要点（推測しにくいものだけ）
- `evals/calibration/` — Judge校正用ゴールデンセット（1フィクスチャ＝欠陥1軸）。実案件ではない
- `evals/baseline.json` — 監視対象ファイルのSHA-256。`--accept` 以外で書き換えない
- `docs/CONTENT_AUTHORING_RULES.md` — 案件制作の全体ルール（SKILL.md から参照）

## Compact / Handoff
- 大きな区切りで `docs/HANDOFF.md` を60行以内で最新化する（更新日時も更新）
- 判断が割れた重要な設計変更のみ `docs/adr/` に追記し、`docs/adr/INDEX.md` の表も更新する
