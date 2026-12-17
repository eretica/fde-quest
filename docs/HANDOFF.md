# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-17 10:10**（Claude リード体制。全8案件が新フロー、決裁の進行帯＋手応え・総評、README 整備まで反映。push 前）
> ⚠ 陳腐化ガード: 要約です。**実コードと食い違う場合は必ず実コードを正としてください。** 更新日時が古ければ、まず `npm run verify` と `src/data/cases/` の実態を確認すること。

## 1. 現在の到達点
- **8案件**（CASE-01=`case00_tutorial`、02=`case01`、03=`case02`、04=`case03_retail_forecast`、05=`case04_buzzword_corp`、06=`case05_land_infra`、07=`case06_factory_ops`、08=`case07_maritime_logistics`）。各案件 `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` で自己完結
- **流れ（全8案件共通）**: 聞き込み → 仲間集め（`NemawashiScreen`）→ 決裁バトル（`mode="boss"`）→ リザルト（`ExecutiveResultScreen`）。旧 `proposalChapters/objections/burnoutIfs` はデータとして残るが画面には出ない（validate/qa-paths/semantic が参照）
- **仲間集め/決裁（ADR-0008/0014/0015）**: 手札（`getMeetingHand`）の**カードをクリックした瞬間に出す**（「ぶつける」ボタン廃止）。下線2つの相手は両方に当てて軟化。`capIfMissingPanelIds`（予算・期間未取得は全面承認不可）
- **聞き込み→仲間集めの引き継ぎ（ADR-0018）**: `buildHearingCarryover` を `createInitialNemawashiState` 第4引数へ。納得済み（信頼60%以上・本人の発言を攻略・関連パネル確定・関係悪化なし）は「🙂条件付き賛成」で始まり、`continuity.settledHookIds` を手放して `nextConcern`（語句なしなら3択から）。本人と話していない／新メンバーは「🤔未判断」。初期賛同は表示のみで味方数・助け舟に数えない（`getActiveStakeholderMeeting` が初期発言・手札・判定の共通入口）。CASE-03 に法務、CASE-08 に現地代理店を追加（両案件は4人）
- **危険案の再確認と炎上（ADR-0009追補）**: 危険案を選ぶと決裁者が念押しの3択（立ち止まる/条件付き/そのまま）。根拠パネルを1枚でも取得済みなら回避(55点)/軽減(30点)、無ければ炎上(0点・計画凍結)。いずれもランクC以下。リザルトに「⏳ その後のプロジェクト」（`riskCheck` 任意データ、無くても汎用文で動く）
- **レベル（ADR-0016）**: 称号・EXP・成長記録のみ。カード解放/デッキ枠/図鑑は廃止、案件の全カードを持ち込み。初期手札と💡ひらめき（`inspireWhen`）は維持。旧セーブは EXP・記録のみ引き継ぎ
- **ネタバレ防止**: 結果ダイアログ/カットインが終わるまで背景の盤面は操作前のまま（`components/common/displaySnapshot.ts`、聞き込み・仲間集め・決裁で共用）。閉じた後に飛来アニメで反映
- **聞き込み画面**: 証言ホワイトボードをジャンル枠（`panelGenres.ts`、KPI・数字/制約・期限/関係者…）で表示。霧カード（未取得のヒント）は枠内に残す
- **チュートリアル**: 初回のみ CASE-01 へ誘導し各ステージで操作を説明（`components/tutorial/`、`PlayerProgress.tutorial?`、再生は「遊び方ガイド」内）
- **決定論検査（ADR-0013）**: `check:semantic`（A〜E、meeting 台詞の未聴取数値は WARN）。`qa:paths` は実際の会議APIでリプレイ（`meetingReplay`、危険案の再確認5経路）
- **UI**: 明るい統一テーマ（ダーク化しない）

## 2. 最新の検証状態（2026-12-17）
- `npm run verify` 5/5 PASS、`qa:paths --all` PASS 48 / WARN 0 / FAIL 0（最適経路S不変）、`check:semantic` FAIL 0
- `eval:llm` は Judge のぶれが大きい。直近は CASE-01/04/05 が FAIL（聞き込みの台詞・データ整合のP0、修正未着手）
- **未実施**: CASE-01（チュートリアル）の決裁バトルの実画面確認（進行帯とコーチの重なり）

## 3. 直近の変更・残課題・判断待ち
- 実装済み: 外し減点（ADR-0017）、仲間集めの「次の一手」は常にダイアログ（閉じた後は下段バーから直接進む）、決裁は会話内予告＋下段の進行帯、決着時に手応え＋📝総評、README と `docs/assets/`
- **提案中（承認待ち）**: 相手/懸念ごとの「話し合いの余裕」3段階、3回目のズレでその話題を打ち切り（新ADR・`qa:paths` 期待値の分離が必要。CASE-01 は打ち切りなし）
- **push**: リモート未設定。全コミットの author が個人メールのため、書き換えの判断が先。**`git push` はユーザーの明示許可まで禁止**。GitHub Pages 公開はまだしない
- 公開前の判断待ち: `docs/*-mock.html`・`harness-visualizer.html` の扱い、ローカル固定パスや AGY の記述、タイトル画面の「GitHub Pages 公開時は」文言
- eval 残り: case00 の承認待ちが提案書に先出し、case03_retail の「さきほど言われてから」「2割」、case04_buzzword の佐伯の立場逆転と `c4_opt_mvp_risky` の数値先出し、ROI 数値 30名/250時間 vs 10名/6週間
- 未実装の案: お墨付きの全面/条件付き出し分け、「まだ言えないこと」表示

## 4. 新規セッション開始時のチェックリスト
1. `AGENTS.md` と本ファイルの更新日時を確認し、`docs/adr/INDEX.md` から**変更対象パスに該当するADRだけ**読む
2. `npm run verify` と `npm run check:semantic` を実行し現状確認
3. 案件制作・調整なら `.agents/skills/fde-case-authoring/SKILL.md` を読んでから着手（SKILL.md・`evals/baseline.json`・`scripts/llm-eval.sh` は `--accept` 手順以外で編集しない）

## 5. 主要コマンド
| コマンド | 用途 |
|---|---|
| `npm run verify` | 決定論5段階ゲート（構造/型/テスト/EVAL/ビルド） |
| `npm run qa:paths [-- --all\|--case <id>]` | 代表6経路＋危険案再確認の再生 |
| `npm run check:semantic [-- --verbose\|--case <id>]` | 決定論の意味整合検査 |
| `npm run eval:llm -- --case <id> --engine claude` / `npm run qa:audit -- --case <id> --engine claude` | 意味EVAL / 台本監査（P0=0が合格） |
| `./scripts/run-claude-task.sh` / `./scripts/run-codex-task.sh --mode readonly --task <md>` | 委譲・批判レビュー（Codex=gpt-6-astra） |
