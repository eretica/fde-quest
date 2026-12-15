# HANDOFF — FDEクエスト 新規セッション引き継ぎ

**最終更新日時: 2026-12-15 16:10（ADR-0014 仲間集め・決裁バトルは光るワード選択を廃止し手札から直接出す／ADR-0013 決定論の意味整合検査 `npm run check:semantic`／ADR-0012 共通バグ4件＝反論は採用案を前提に判定・確定済みへの重ね聞きは短い返答・コーチングを手札に合わせる・根回し振り返りをレベル対応／ADR-0010 廃止＝CASE-01 も一本道＋見出し「①事実を示す／②進め方を提案する」に戻す／仲間集め・決裁バトルの決着後は画面中央の大きな「次の一手」オーバーレイで選ばせる（自動カウントダウン廃止）／後半4フェーズ分離＝hearing→nemawashi[仲間集め・右ホワイトボード飛来]→executive_boss[決裁バトル・専用BGM epic]→executive_result[振り返り統合]／Astra監査P0〜P2対応＝聞き取り事実追跡・決裁判定/ランク整合・CASE-01会話と3択の再執筆（ADR-0009）／決裁会議の刷新＝光るワード押下でカード展開／『📜プロジェクト合意書』リアルタイム完成／お墨付き一撃クリア廃止→二の矢＋味方の助け舟アシスト＋自力の決め手／会話タイプライター／リザルト段階演出＋ランクスロット。最終決裁会議UI刷新＝候補3〜4枚ピックアップ＋🔒未獲得カード／case00_tutorial にコンパクト決裁会議（高橋・中村・青山本部長）導入／CASE-01=case00_tutorial へ新カード体系「共通5型＋シチュエーションタグ」を先行導入／case01 後半「最終決裁会議」／Phase 2 音声対話モード）**
> ⚠ 陳腐化ガード: この文書は要約です。**実コードと食い違う場合は必ず実コードを正としてください。** 更新日時が古ければ、まず `npm run verify` の結果と `src/data/cases/` の実態を確認すること。

## 1. 現在の到達点
- **Phase 1 実装済み5案件**: `case00_tutorial` / `case01` / `case02` / `case03_retail_forecast` / `case04_buzzword_corp`
  （各案件は `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` で自己完結）
- **Phase 1 検証済み状態**: case02〜04 の Codex 5軸 P0 指摘を解消済み（コーチング誘導の適正化、成功台詞の中立化、チェイン反応追加、指標表記の一致、炎上リスクの因果統一）
- **共通基礎4枚**: `数字・頻度を聞く` / `目的・ゴール` / `予算と期限` / `整理・合意`
- **提案書ビルダー**: 未発掘（根拠パネル未取得）の選択肢は説得力を40%減衰＋シナジー判定を厳格化（ADR-0003 の答えバレなし方針は維持）
- **Phase 2 『AIクライアント×音声対話モード』**: 実装済み・実疎通済み（AIクライアントと音声でヒアリング）
- **case01（CASE-02）後半**: 根回し＋社長ボス戦を全員同席の「最終決裁会議」（`NemawashiScreen`）へ統合。反論語句×事実/お墨付きカード→勝負どころ3択、横槍・合体技あり。`executive_boss` はリザルト専用（ADR-0008 追記）。候補は `getRecommendedMeetingCards` で3〜4枚に絞り、前半で未解放の事実は🔒カード表示（予備1手で回収）。case00_tutorial も同会議を搭載。**決裁者は事実カード→二の矢→（blocker部長が味方なら）助け舟→3択で自力選択。perfect＝助け舟＋最善手＋必要事実。お墨付きカードは社長に投げられない**（`secondStrike`/`agreements`/`assistedBy`/`hitHookIds`）。共通部品: `useTypewriter`・`RankSlotReveal`・`AgreementSheet`。UIの実プレイ確認は未実施（型/テスト/ビルドのみ）
- **一本道＋見出し（ADR-0010 は廃止）**: 全案件「手札の事実カード→3択」（ADR-0014 で光るワード選択は廃止。手札＝全語句の候補の和集合 `getMeetingHand` を相手を開いた時点で配り、刺さる未解決の語句は `playMeetingCardAuto` が自動判定。カード面に「わかったこと／言えること」）。手札帯に「① 事実を示す」、3択に「② 進め方を提案する」の見出しだけ。case00 の「誰が責任を取る」は「誰がどこまで確かめた」（事実 c0_p_data_mine で答える）に変更
- **決着後の次への誘導（全案件・`NemawashiScreen`）**: 返答のタイプ送り＋0.9秒後に中央オーバーレイ（直前の返答とコーチングを再掲）。仲間集めは残りの相手を冒頭と同じ大カード（`StakeholderPickCard`）で、決裁は次の懸念（`ConcernPickCard`）で選ぶ。全員/全懸念後は大ボタン。予備の1手が残る相手は「再挑戦する」も併記。「会話を見返す」で閉じると手札トレイ位置に再表示ボタン。手動切替・見返しでは出ない。検証: verify 5/5・qa:paths FAIL 0・qa:audit(case00) P0=0・eval:llm(case00) 16/25 P0=3（いずれも既存箇所: c0_p_budget の pitch、approach の conditionalDialogue、c0_t5/t6 の安全条件）
- **後半4フェーズ分離（case00_tutorial/case01）**: Phase2=`NemawashiScreen`（部長のみ・ヘッダー「決裁バトルへ進む」`startExecutiveBattle`）、Phase3=`ExecutiveBossScreen`（`NemawashiScreen mode="boss"`・BGM `epic`・追及カットイン。「二の矢」表記は全廃）、Phase4=`ExecutiveResultScreen`（旧ResultScreenの4軸・発掘・EXP/レベル・戦略振り返りを復活）。実画面スクショ確認済み（1280x720/1440x900）
- **可視化資料**: `docs/harness-visualizer.html` 作成済み（未追跡ファイル。コミット要否は親が判断）
- **主要機能**: ヒアリング（💡ひらめき派生・聞き方3択・突発割り込み ADR-0007）／決裁者プレゼン（根拠あり！！証拠投擲）／リザルト（エピローグ→ランクスタンプ→`LevelUpModal`）／サウンド（3ムードBGM・`SoundRoomScreen`）
- **Astra監査対応（CASE-01）**: 会議の的確な切り返し後の失敗・同カード連打の聞いていない数字・ミス連打B・調査の全面承認昇格を修正。`qa:paths -- --case case00_tutorial` は PASS 6/WARN 0。未実施: ブラウザでの一周確認、`eval:llm` の再採点、会議△の言い直し導線（予備1手の共通再挑戦のまま）
- **最新検証**: `npm run verify` **5/5 PASS**、`npm run eval:calibrate -- --check-hash-only` PASS
- **ADR-0012（共通4件）**: 反論は `premiseChapters`（全23反論に宣言・validate必須）で採用案を照合し、危険案は failed・許容外は partial。確定済みパネルへの重ね聞き／合意済み提案カードの再使用は短い「先ほどの通り」。コーチングは表示時に `adaptCoachingToHand` で手札外カード名を外す。根回し振り返りはレベル未解放の相手を「レベルが上がると本音を聞ける」に。qa:paths は landmine_hit が case02〜07 で B→C（地雷回避スコアの採点は対象外・未変更）。検証: verify 5/5・qa:paths FAIL 0・テスト `adr0012.test.ts`
- **ADR-0013（決定論の意味整合検査）**: `src/data/semantic/`（検証時専用・実行時は不参照）。A 反論×許容提案／B 採点不変条件（全組み合わせ）／C 登場者・第一声の「先ほど」／D メタ語／E 未聴取数値。`npm run check:semantic [-- --verbose]`、verify は[3/5]の `semanticChecks.test.ts` で FAIL 0 を強制。既知FAILは `allowlist.ts` に理由付き。導入時 FAIL 0 / WARN 29（A 許容案の根拠と counterPanelIds が無関係10・B 炎上IFなしの危険案4・E 反論コーチング等の未聴取数値15）。LLM Judge は置き換えない
- **点検結果**: `eval:llm` は CASE-02〜08 で合格（P0=0）。ADR-0012 後の `qa:audit`（claude）残P0: case01/03/05 なし。case02・07=地雷回避が危険案でも100（採点方式は対象外）。case04=未聴取の「6週間・250万円」をコーチングが明かす。case06=助言どおり同じ発言へ数字を聞くと尋問疲れ-8／取りこぼし経路の反論コーチングが未聴取事実を明かす
- **Git運用**: ローカルGitコミット運用。**リモートへは未push**
- **Judge**: `baseline.calibrated: true`（2026-12-12 / engine=claude / runs=1 合格。フル検証 `--engine both --runs 3` は未実施）。`eval:llm` は case00 が 20/25 P0=0 PASS。case03/case04 は今回修正後の再採点が未実施
- **試作（未評価）: CASE-02=`case01`「質問すると相手に仕事が発生する」**（ADR-0011 / `workloadEngine.ts`）。ユーザーが遊んで採否を判断。不採用なら `worktree-agent-aad95be7f4a323e8e` の取り込み（merge commit）を revert。未解消: case01 の `eval:llm` P0 2件・`qa:audit` P0 4件（改修前からとの報告）、case00 の `eval:llm` P0 1件（c0_t6 が P-03 を解放）

## 2. 3モデル分担・エフォート使い分け方針（合意済み）
- **AGY（Gemini）**: UI・演出・アニメーション実装、設計・モック
- **ローカル Claude Code**（`./scripts/run-claude-task.sh`）: 大量日本語シナリオ執筆・横断データ改修・大規模リファクタ
- **ローカル Codex**（`./scripts/run-codex-task.sh`）: 厳格ロジック検証・5軸意味EVAL Judge・エッジケース監査
- **エフォート**: 軽微・定型は低、複雑設計・心理戦ロジック・Judge評価は高

## 3. 次の検討候補
1. case02〜04 の `eval:llm` 再採点（修正後の P0 確認）。case01/case02 の採点も未実施
2. Judge のフル校正（任意）: `npm run eval:calibrate -- --engine both --runs 3`（合格後のみ `--accept`）
3. SNS公開導線（30秒お試し1問モード／FDE診断シェアカード）

## 4. 新規セッション開始時のチェックリスト
1. `AGENTS.md` と本ファイルの更新日時を確認し、`docs/adr/INDEX.md` から**変更対象パスに該当するADRだけ**読む
2. `npm run verify` と `npm run eval:calibrate -- --check-hash-only` を実行し現状を確認
3. 案件制作・調整なら `.agents/skills/fde-case-authoring/SKILL.md` を読んでから着手

## 5. 主要コマンド一覧
| コマンド | 用途 |
|---|---|
| `npm run verify` | 決定論5段階ゲート（構造/型/テスト/EVAL/ビルド） |
| `npm run check:semantic [-- --verbose\|--case <id>]` | 決定論の意味整合検査（ADR-0013・数十ms・LLM不要） |
| `npm run eval:llm -- --case <id> [--engine claude\|codex\|both]` | 5軸意味EVAL（Judge） |
| `npm run eval:calibrate [-- --engine both --runs 3]` | Judge校正（`--check-hash-only` はコスト0） |
| `npm run dev` / `npm run test` / `npm run typecheck` | 開発サーバー / vitest / 型チェック |
| `./scripts/run-claude-task.sh --task <md>` / `./scripts/run-codex-task.sh --task <md>` | ローカルCLIへ委譲（ADR-0001） |
