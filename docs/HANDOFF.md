# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-18 16:30**（Claude リード体制。全11案件が新フロー。決裁の自動送り、根拠なしカード、カード要点 purpose、AI実戦モードのステージ制 ADR-0020、人格/学習支援のデータ駆動化 ADR-0021、案件09〜11を反映。GitHub 公開済み・以降の変更は未push）
> ⚠ 陳腐化ガード: 要約です。**実コードと食い違う場合は必ず実コードを正としてください。** 更新日時が古ければ、まず `npm run verify` と `src/data/cases/` の実態を確認すること。

## 1. 現在の到達点
- **11案件**（CASE-01=`case00_tutorial`、02=`case01`、03=`case02`、04=`case03_retail_forecast`、05=`case04_buzzword_corp`、06=`case05_land_infra`、07=`case06_factory_ops`、08=`case07_maritime_logistics`、09=`case08_realestate_migration`、10=`case09_telecom_billing`、11=`case10_agri_grading`）。各案件 `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` で自己完結
- **流れ（全11案件共通）**: 聞き込み → 仲間集め（`NemawashiScreen`）→ 決裁バトル（`mode="boss"`）→ リザルト（`ExecutiveResultScreen`）。旧 `proposalChapters/objections/burnoutIfs` はデータとして残るが画面には出ない（validate/qa-paths/semantic が参照）
- **仲間集め/決裁（ADR-0008/0014/0015）**: 手札（`getMeetingHand`）の**カードをクリックした瞬間に出す**（「ぶつける」ボタン廃止）。下線2つの相手は両方に当てて軟化。`capIfMissingPanelIds`（予算・期間未取得は全面承認不可）
- **聞き込み→仲間集めの引き継ぎ（ADR-0018）**: `buildHearingCarryover` を `createInitialNemawashiState` 第4引数へ。納得済み（信頼60%以上・本人の発言を攻略・関連パネル確定・関係悪化なし）は「🙂条件付き賛成」で始まり、`continuity.settledHookIds` を手放して `nextConcern`（語句なしなら3択から）。本人と話していない／新メンバーは「🤔未判断」。初期賛同は表示のみで味方数・助け舟に数えない（`getActiveStakeholderMeeting` が初期発言・手札・判定の共通入口）。CASE-03 に法務、CASE-08 に現地代理店を追加（両案件は4人）
- **危険案の再確認と炎上（ADR-0009追補）**: 危険案を選ぶと決裁者が念押しの3択（立ち止まる/条件付き/そのまま）。根拠パネルを1枚でも取得済みなら回避(55点)/軽減(30点)、無ければ炎上(0点・計画凍結)。いずれもランクC以下。リザルトに「⏳ その後のプロジェクト」（`riskCheck` 任意データ、無くても汎用文で動く）
- **レベル（ADR-0016）**: 称号・EXP・成長記録のみ。カード解放/デッキ枠/図鑑は廃止、案件の全カードを持ち込み。初期手札と💡ひらめき（`inspireWhen`）は維持。旧セーブは EXP・記録のみ引き継ぎ
- **ネタバレ防止**: 結果ダイアログ/カットインが終わるまで背景の盤面は操作前のまま（`components/common/displaySnapshot.ts`、聞き込み・仲間集め・決裁で共用）。閉じた後に飛来アニメで反映
- **聞き込み画面**: 証言ホワイトボードをジャンル枠（`panelGenres.ts`、KPI・数字/制約・期限/関係者…）で表示。霧カード（未取得のヒント）は枠内に残す
- **チュートリアル**: 初回のみ CASE-01 へ誘導し各ステージで操作を説明（`components/tutorial/`、`PlayerProgress.tutorial?`、再生は「遊び方ガイド」内）
- **決定論検査（ADR-0013）**: `check:semantic`（A〜E、meeting 台詞の未聴取数値は WARN）。`qa:paths` は実際の会議APIでリプレイ（`meetingReplay`、危険案の再確認5経路）
- **UI**: 明るい統一テーマ（ダーク化しない）
- **AI実戦の人格・学習支援（ADR-0021）**: ID直書き（isTutorial）は廃止。`persona.behavior`（演技: leadsWhenLost/hookStyle/jargonAffinity/answerStyle）と `scenario.learning`（判定: classification/vagueQuestionPenalty/trustGain）を `{preset, overrides}` で指定。表は `src/data/liveMeetings/presets.json`（TS とサーバーが共有）、案件文面は `scenario.guidance`。ステージ1=`cooperative_guide`+`tutorial`、ステージ2=`standard`。挙動は `personaRegression.test.ts` で固定。サーバー演技の漏洩は破棄、語り漏れは決定論の台詞で補足

## 2. 最新の検証状態（2026-12-18）
- `npm run verify` 5/5 PASS、`qa:paths --all` PASS 66 / WARN 0 / FAIL 0（全11案件の最適経路S不変）、`check:semantic` FAIL 0、詰み探索 `softlockFuzz.test.ts`（全案件×直行/手札最小/打ち切り後、固定シード）
- `eval:llm`（claude）: 全案件 P0=0 で PASS を確認済み。ただし Judge はぶれる（CASE-06 `case05_land_infra` は直近1回 P0=3 の FAIL、直前は PASS。いずれも聞き込み台詞への指摘で purpose 起因ではない）
- 目視済み（1280x720/1440x900）: 進行帯、手応え/総評、決裁の自動送り、根拠なしカード、手札の追加確認メニュー、AI実戦ステージ1・2、案件選択11件。効果音は耳で未確認

## 3. 直近の変更・残課題・判断待ち
- 実装済み: 外し減点（ADR-0017）、話し合いの余裕と打ち切り（ADR-0019、CASE-01除く）、決裁は自動送り（NEXT TOPIC カットイン、帯は全件決着時のみ）、**🫥根拠なしカード**（手札の右端、再挑戦中も、減点・余裕消費なし）、**カード要点 purpose**（カード面は見出し＋1行、全文は「詳細」/ホバー/フォーカスで帯、検査は `src/data/cardFacePurpose.ts`）、炎上時の振り返り文言、尋問疲れ表示の差し引き併記、**AI実戦モード**（ADR-0020: ステージ1課題把握/2検証設計、確認6枠ボード、合意の根拠照合、F〜S判定）、案件09〜11、マスター音量、グラデ全撤去
- **公開**: `github.com/eretica/fde-quest`（Public, MIT）、Pages `https://eretica.github.io/fde-quest/`（noindex＋OGP）。main への push で自動デプロイ。**`git push` はユーザーの明示許可を得てから**（直近の公開済みコミットは `d5c4277`、以降は未push）
- 見送り・現状維持（ユーザー確認済み）: 危険案で味方との約束を破っても味方数が減らない／点数とランクの逆転（決裁結果と承認メーターが別物差し）／聞き込みミスは最終点に入れない（ADR-0017/0018）。採点が変わる変更はユーザー判断
- 未対応: AI実戦のサーバー側ミラー（`server/aiHearingServer.mjs`）に根拠照合・必須論点が未実装（クライアントが合否を決め直す）、AI実戦の異議文テンプレの言い回し重複、CASE-11 仲間集めで「全文表示」ボタンが長い発言に重なる、案件の qa:audit P1（コーチング定型文の食い違い等）、`docs/*-mock.html` の扱い
- 案件側の保留データ課題: CASE-01 c0_t5/c0_t6、CASE-04 c3_t5/c3_t6、CASE-05 の ROI と仲間集めの噛み合い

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
