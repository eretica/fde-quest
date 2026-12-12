# マルチLLM品質パイプライン＆クォータ節約ガイド（Verify / Claude Code / Codex）

本ドキュメントは、『FDEクエスト』の案件制作・改訂において、**ローカル厳格検証（`verify-content.sh`）**、**Claude Code（Pro/Max 5x）**、**Codex CLI** の3者を最も得意な領域へ振り分け、最高品質と最小クォータ消費を両立するための実践ガイドである。

---

## 1. 3層品質パイプラインの役割分担

「全部を1つのLLMに丸投げする」のではなく、**機械的検証 → 対話・意味監査 → 順序・論理・抜け道推論** の3層に分離する。

```text
[Layer 1] ローカル厳格検証（scripts/verify-content.sh）
   │  コスト: 0 / 所要: 数秒 / 決定的（再現性100%）
   │  担当: ディレクトリ構造・TypeScript型・Zod整合性・死にカード・ビームサーチEVAL・ビルド
   │  ★ ここで1件でも失敗したら、クォータ保護のため Layer 2/3 は絶対に実行しない！
   ▼
[Layer 2] Claude Code 意味・対話監査（scripts/claude-audit.sh / claude -p）
   │  得意: 日本語ビジネス会話の自然さ・感情リアリティ・教育的納得感
   │  担当:
   │   - actionPreview ↔ playerQuestion ↔ dialogue ↔ panel.title の意味的ズレ監査
   │   - クライアント発言への不自然なメタ誘導（「次はこれを聞いて」等）の検知
   │   - badCardIds / unsafeReactions / default_miss の coachingFeedback の腹落ち度評価
   │   - キャラクター人格・炎上IFストーリーの説得力レビュー
   ▼
[Layer 3] Codex 順序・論理推論レビュー（scripts/codex-review.sh / codex exec）
      得意: 状態遷移グラフ推論・条件網羅・エッジケース・ゲームバランス抜け道発見
      担当:
       - 聞く順番（初期発言 → 追加証言 → hinted → chainReactions）のDAG整合性
       - cardHearingEngine.ts の実コードと scenario.ts の論理矛盾チェック
       - highRiskSafeCondition / minTrust / minUnlockedPanels / lastSummarizedPanelIds の穴検証
       - ぬるゲー抜け道（根拠なし突破・認識合わせ連打・AP返却エクスプロイト・甘すぎる提案条件）検出
       - 理想ルート vs 逆順プレイ時の AP / 信頼度 ターン別トレース
```

---

## 2. ワークフロー別・使い分け早見表（いつ何を叩くか）

| 作業内容 | 実行コマンド | 狙い・クォータ節約ポイント |
|---|---|---|
| 誤字修正・スコア微調整・用語追加 | `./scripts/verify-content.sh` | **LLM消費 0**。機械チェックのみで完結 |
| セリフ自然化・`coachingFeedback` 強化・`actionPreview` 調整 | `./scripts/ai-pipeline.sh --case <id> --skip-codex` | 対話ニュアンス特化の Claude Code のみ実行 |
| 順序チェイン追加・`highRiskSafeCondition` 変更・AP/信頼バランス調整 | `./scripts/ai-pipeline.sh --case <id> --skip-claude` | 状態遷移・抜け道推論特化の Codex のみ実行 |
| 新規案件の初版完成／大型リファクタの最終ゲート | `./scripts/ai-pipeline.sh --case <id>` | 3層フル実行＋統合レポート `SUMMARY.md` 保存 |
| 全案件リグレッション確認（リリース直前のみ） | `./scripts/ai-pipeline.sh` | 全案件通し監査（※クォータ消費が大きいため節目のみ） |

---

## 3. Claude Code vs Codex のプロンプト設計＆得意分野の使い分け

### 3-1. Claude Code（Pro/Max 5x）を活かす場面
- **強み**: 日本語表現の機微、ビジネス商談の空気感、「現場のリアルな言い回し」、学習者が読んでスッと理解できるコーチング文の生成・添削。
- **呼び出し方**:
  - 自動監査: `./scripts/claude-audit.sh --case <id>`
  - 対話リライト時のプロンプト例:
    > 「`src/data/cases/case01/scenario.ts` の `badCardIds` と `unsafeReactions` について、`.agents/skills/fde-case-authoring/references/timing-and-antipatterns.md` の6類型と2段コーチング基準に照らし、クライアントの感情変化がリアルで『なぜ今ダメだったか＋次の一手』が1読で腹落ちするように改善案を提示してください。」

### 3-2. Codex CLI（`codex exec`）を活かす場面
- **強み**: `cardHearingEngine.ts` のコードを読み込んだ上での厳密な状態遷移トレース、到達不能分岐の発見、条件漏れ（例: `highRiskSafeCondition` 未指定）の網羅検出、ゲーム攻略エクスプロイト（ぬるゲー抜け道）の発見。
- **呼び出し方**:
  - 自動推論レビュー: `./scripts/codex-review.sh --case <id>`
  - 推論強度・モデル指定例:
    ```bash
    ./scripts/codex-review.sh --case case01 --effort high
    CODEX_MODEL=o3 ./scripts/codex-review.sh --case case02
    ```
  - 実行モードは **`-s read-only`（読み取り専用サンドボックス）** を使用するため、レビュー中にソースファイルを誤って書き換える心配がない。

### 3-3. Claude と Codex の指摘が食い違ったときの判断基準
1. **エンジン挙動・条件判定の事実** → `src/engine/cardHearingEngine.ts` と `src/data/validate.ts` の実コードが唯一の正解。
2. **日本語の自然さ・キャラらしさ・コーチングの分かりやすさ** → **Claude Code の指摘を優先**。
3. **順序の破綻・AP/信頼計算・条件漏れ・ぬるゲー抜け道** → **Codex の指摘を優先**。

---

## 4. クォータ節約の5か条（Claude Pro/Max 5x & Codex 共通）

1. **必ず `--case <id>` で1案件ずつ回す**
   - 全案件を一括レビューするとトークン消費が3倍以上に跳ね上がり、指摘の解像度も落ちる。編集した案件だけを対象にする。
2. **Layer 1（`verify-content.sh`）を必ず先に通す**
   - `ai-pipeline.sh` はデフォルトで Step 1 失敗時に即停止する設計になっている。型エラーや `phrase` 不一致を抱えたまま LLM を叩かない。
3. **差分レビュー時は `--skip-claude` / `--skip-codex` を積極活用する**
   - セリフだけ直したなら `--skip-codex`、数値や条件だけ直したなら `--skip-claude` で十分。
4. **レポートを `.ai-reports/` に残して使い回す**
   - `ai-pipeline.sh` は実行ごとに `.ai-reports/<timestamp>_<scope>/SUMMARY.md` および各ステップのログを保存する。指摘リストを見ながらまとめて修正し、最後に1回だけ再実行する（1件直すたびに毎回LLMを叩かない）。
5. **1発構造化出力（`P0 / P1 / P2` + 対象ID + 修正案）で往復ゼロにする**
   - `codex-review.sh` / `claude-audit.sh` とも非対話ワンショットで重大度・該当ID・修正案まで出力するプロンプト設計にしており、無駄なチャット往復を発生させない。

---

## 5. ローカル環境でのCLI自動探索とトラブルシュート

| CLI | 自動探索される主なパス | 未検出時の対処 |
|---|---|---|
| `claude` | `PATH` / `/opt/homebrew/bin/claude` / `/usr/local/bin/claude` / `~/.local/bin/claude` | `CLAUDE_BIN=/path/to/claude` を指定、または `--skip-claude` |
| `codex` | `CODEX_BIN` / `PATH` / `~/.asdf/shims/codex` / `~/.asdf/installs/nodejs/*/bin/codex` / `~/.local/share/mise/shims/codex` / `/opt/homebrew/bin/codex` / `~/.nvm/versions/node/*/bin/codex` / `~/.volta/bin/codex` / `~/.npm-global/bin/codex` | `CODEX_BIN=/path/to/codex` を指定、または `--skip-codex`。`--dry-run` で解決先パスを確認可能 |

### ドライラン確認コマンド（クォータ消費ゼロ）
```bash
./scripts/codex-review.sh --case case01 --dry-run
./scripts/ai-pipeline.sh --case case01 --dry-run
```
