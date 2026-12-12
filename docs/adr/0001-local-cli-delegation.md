# ADR-0001: ローカルCLI委譲（AGY内Claudeを使わない）

- ステータス: Accepted
- 対象: `scripts/**`, `docs/AI_DEV_WORKFLOW.md`

## 背景
- Antigravity（AGY）内で使えるサードパーティ Claude 枠はクォータが限られ、大規模な実装・監査で枯渇しやすい。
- ユーザーはローカルに Claude Code / Codex のサブスクリプションを契約済みで、枠を別に持っている。
- 実装・文章執筆・ロジック監査・EVALを同じモデルに寄せると、役割ごとの得意不得意を活かせない。

## 決定
- Claude を呼ぶ際は常にローカル契約の `/opt/homebrew/bin/claude`（`scripts/run-claude-task.sh`, `claude-audit.sh`）を使う。
- Codex は `scripts/run-codex-task.sh` / `codex-review.sh` 経由で呼ぶ。asdf の実体バイナリを優先探索し、`--skip-git-repo-check` を付ける。
- Gemini（AGY）は全体采配・企画すり合わせ・指示書作成・軽量確認に集中する。
- 役割分担: 複数ファイル実装・会話文/コーチング執筆は Claude、厳密ロジック・抜け道検出は Codex、構造/型/テストは `npm run verify`（コスト0）。

- 指示書（Markdown）を渡して実行させ、結果は `.ai-reports/` と決定論ゲートで確認する。
- Gemini は1回の采配で複数タスクを束ねず、ローカルCLIの実行単位を小さく保つ。
- 失敗時は原因（CLI未検出・認証・パス）を切り分けて報告し、AGY内Claudeへ黙ってフォールバックしない。

## 採用しなかった案とその理由
- **AGY内のClaude枠で実装まで行う**: クォータ枯渇リスクが高く、ユーザー契約の枠を遊ばせる。
- **Geminiだけで全工程を回す**: 長い会話文の質とロジック監査の厳密さで不足しやすい。
- **asdf shim の `codex` を直接呼ぶ**: `.tool-versions` が無いディレクトリで失敗する。実体パス探索の方が堅い。
- **CLI呼び出しをその都度手書きする**: 権限設定・探索ロジックが散らばるため、スクリプトに集約する。

- 見直しの契機: ローカル契約の枠が不足した場合や、AGY側の契約条件が変わった場合。

## 影響範囲
- `scripts/run-*.sh`, `scripts/*-audit.sh`, `scripts/*-review.sh`, `scripts/llm-eval.sh` はこのルールに従う。
- 新しいスクリプトでもCLI探索は同じ方式（`CLAUDE_BIN` / `CODEX_BIN` の環境変数上書き可）にそろえる。
- git未初期化の環境でも動くよう、Codexは `--skip-git-repo-check` を前提にする。
- 手順の詳細は `docs/AI_DEV_WORKFLOW.md` を正とし、本ADRは「なぜそうするか」だけを保持する。
