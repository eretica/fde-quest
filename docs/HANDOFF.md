# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-15 20:30**（Claude リード体制。仲間集め/決裁の手札直出し ADR-0014・下線2つの相手 ADR-0015・決定論検査 ADR-0013・用語ツールチップ77語を反映）
> ⚠ 陳腐化ガード: 要約です。**実コードと食い違う場合は必ず実コードを正としてください。** 更新日時が古ければ、まず `npm run verify` と `src/data/cases/` の実態を確認すること。

## 1. 現在の到達点
- **8案件**（CASE-01=`case00_tutorial`、CASE-02=`case01`、03=`case02`、04=`case03_retail_forecast`、05=`case04_buzzword_corp`、06=`case05_land_infra`、07=`case06_factory_ops`、08=`case07_maritime_logistics`）。各案件 `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` で自己完結
- **流れ**: 聞き込み → 仲間集め（根回し, `NemawashiScreen`）→ 決裁バトル（`mode="boss"`）→ リザルト。CASE-01/02 が根回しフロー（反論画面は出ない）、03〜08 は提案書ビルダー＋反論
- **仲間集め/決裁（ADR-0014/0015）**: 光るワード選択は廃止。手札（関係カードのみ＝全語句の候補の和集合 `getMeetingHand`）から直接出し、`playMeetingCardAuto` が刺さる未解決語句を自動判定。下線が2つの相手（CASE-01=人事総務、CASE-02=営業部長のみ）は両方に当てて軟化（1つ目で `followUp` 台詞→手札入替）。予備手が尽きたら保留中の軟化を解除（`releaseStaleRetries`）。決着後は中央の「次の一手」オーバーレイ
- **共通修正（ADR-0012）**: 反論は `premiseChapters` で採用案を照合（危険案は failed）、重ね聞きは短い返答、コーチングは手札に合わせ表示時に調整。地雷回避軸は危険案で40以下（`landmineAxis.ts`）
- **決定論検査（ADR-0013）**: `npm run check:semantic`（`src/data/semantic/`、数十ms、LLM不要）。A 反論×許容提案/B 採点不変条件＋炎上IF不発検出/C 登場者・「先ほど」/D メタ語/E 未聴取数値。verify の[3/5]テストが FAIL 0 を強制。LLM Judge は置き換えない
- **用語ツールチップ**: 既存辞書＋`src/data/glossaryDomain.ts`（77語・`caseIds` で案件スコープ）。照合は `glossaryMatcher.ts`、表示は `GlossaryText`（ボタン内は自動でクリック素通し）。聞き込み/提案書/反論/リザルト/仲間集めに適用済み
- **CASE-02 試作（ADR-0011）**: 「質問すると相手に仕事が発生する」（`workloadEngine.ts`）。1280x720で予定パネルを畳み、選択肢に負担帯を表示。採否はユーザーが判断
- **UI**: 聞き込み画面の明るい統一テーマ（ダーク化しない）。反論プレビューは手札の上

## 2. 最新の検証状態（2026-12-15）
- `npm run verify` 5/5 PASS、`npm run qa:paths` PASS 47 / WARN 1（CASE-02 optimal が A 止まり・許容）/ FAIL 0
- `check:semantic` FAIL 0 / WARN 18（A 許容案の根拠不一致・B 他案件の危険案で炎上IF不発7件〔case03/05/06/07〕・E 反論コーチングの未聴取数値）
- `eval:llm`（claude）は Judge のぶれが大きい（同一案件で P0 が出る回/出ない回がある）。直近の全案件採点: CASE-02,05,07,08 PASS、CASE-01,03,04,06 は修正後に再採点で P0=0 を確認した回あり（CASE-01 は毎回別内容の P0 が残る）。`qa:audit`(claude) は全案件 P0=0
- **未実施**: ブラウザでの全案件一周の通し確認、Judge フル校正（`--engine both --runs 3`）

## 3. 残課題・判断待ち
1. CASE-04 反論の `premiseChapters` が商品形態を正解にしすぎ（approach 非best で S→A）。要設計判断
2. 仲間集めで外れカードを何度出しても無ミスと同評価（miss が状態に残らない）。評価設計の判断待ち
3. 他案件の危険案で炎上IFが不発の構成7件（case03/05/06/07、`check:semantic` B）
4. 結果画面「次回試せる別アプローチ」が Lv1 で未解放カードを勧める（`debriefAnalyzer.ts`）
5. 手札カードの「まだ言えないこと」表示は新規データが必要なため未実装
6. 公開前整備（README・不要ファイル・Authorメール）は**ユーザー指示待ち**。**`git push` はユーザーの明示許可まで禁止**（ローカルcommitのみ）

## 4. 新規セッション開始時のチェックリスト
1. `AGENTS.md` と本ファイルの更新日時を確認し、`docs/adr/INDEX.md` から**変更対象パスに該当するADRだけ**読む
2. `npm run verify` と `npm run check:semantic` を実行し現状確認
3. 案件制作・調整なら `.agents/skills/fde-case-authoring/SKILL.md` を読んでから着手（SKILL.md・`evals/baseline.json`・`scripts/llm-eval.sh` は `--accept` 手順以外で編集しない）

## 5. 主要コマンド
| コマンド | 用途 |
|---|---|
| `npm run verify` | 決定論5段階ゲート（構造/型/テスト/EVAL/ビルド） |
| `npm run qa:paths [-- --all\|--case <id>]` | 代表6経路の再生（ランク・詰み検出） |
| `npm run check:semantic [-- --verbose\|--case <id>]` | 決定論の意味整合検査 |
| `npm run eval:llm -- --case <id> --engine claude` / `npm run qa:audit -- --case <id> --engine claude` | 意味EVAL / 台本監査（P0=0が合格） |
| `npm run play:stable` | 本番ビルドを localhost:4173 で起動 |
| `./scripts/run-claude-task.sh` / `./scripts/run-codex-task.sh --mode readonly --task <md>` | 委譲・批判レビュー（Codex=gpt-6-astra） |
