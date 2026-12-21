# FDEクエスト コンテンツ制作ルールブック（CONTENT_AUTHORING_RULES）

本書は『FDEクエスト 〜フワフワ現場の要件発掘〜』へ新しい **案件シナリオ・案件特化カード・共通基礎カード・専門用語** を追加・改訂する際の公式ルールブックです（最終更新: 2026-12-21。全11案件 `case00_tutorial`〜`case10_agri_grading` が対象）。
データ駆動の品質を維持し、カードと反応のズレ・他案件カードの混入・詰み・死にカード・ぬるゲー化を防ぐため、すべてのコンテンツは以下の構成と厳格チェック（`npm run verify` / `npm run check:semantic` / `npm run qa:paths -- --all` / `npm run eval:llm`）を満たす必要があります。迷ったら実コードを正とします。

## 0. ゲームの4フェーズ（全案件共通）

全11案件が同じ4フェーズで進みます。案件データはこの流れを前提に書きます。

| # | フェーズ | 主なデータ | 役割 |
|---|---|---|---|
| 1 | **聞き込み**（クライアントヒアリング） | `panels` / `statements` / `ambiguousTargets` / 各種 `reactions` | カードで曖昧語を掘り、事実パネルを `locked → hinted → unlocked` にする。ここで得た事実が以降の「手札の弾」になる |
| 2 | **仲間集め**（根回し・ステークホルダー） | `nemawashi.stakeholders` / `hooks` / `cardFaces` | 手札（聞き込みで掴んだ事実）を相手の懸念（光る語句）へ直接出して軟化させる。聞き込みの結果は引き継がれる（ADR-0018） |
| 3 | **決裁バトル**（社長・決裁者への質問） | `nemawashi.executive` の質問・方針3択 | 集めた事実と味方を根拠に、方針を選んで承認を得る。危険案は再確認を挟む |
| 4 | **リザルト** | `evaluateFinalResult` / `resultNarrative` | ランク（S〜）・スキル評価・危険案の帰結を表示 |

旧「提案書ビルダー／反論バトル」（`proposalChapters` / `objections` / `burnoutIfs`）はデータとして残りますが画面の主経路ではありません。`validate.ts`・`qa:paths`・`check:semantic` が参照するため、整合は維持してください。

---

## 1. ディレクトリ構成（自己完結ケース方式）

すべての案件は **`src/data/cases/<case_id>/`** に3ファイル一式で自己完結させます。

```text
src/data/
├── commonCards.ts                   # 全案件共通の基礎カード（COMMON_CARDS 4枚＋COMMON_CARDS_V2 の共通5型・scope: 'common'）
├── levels.ts                        # FDEレベル（称号・成長記録のみ。ADR-0016）
├── cardFacePurpose.ts               # 手札カード要点（cardFaces.purpose）の書き方ガイドと機械検査
├── solvability.ts                   # 攻略不能パターンの静的検知（決定論）
├── semantic/                        # 意味整合の決定論検査 A〜E（ADR-0013。npm run check:semantic）
├── glossary.ts / glossaryDomain.ts  # 専門用語ホバー解説辞書（案件別は cases/<id>/glossaryTerms.ts）
├── cases/
│   ├── index.ts                     # SCENARIOS 登録＆案件別カード取得ヘルパー
│   ├── case00_tutorial/
│   │   ├── cards.ts                 # 案件特化カード（scope: 'case', caseId: 'case00_tutorial'）
│   │   ├── scenario.ts              # CaseScenario 本体
│   │   └── index.ts                 # cards & scenario の re-export
│   ├── case01/ ...
│   ├── case02/ ...
│   ├── case03_retail_forecast/ ... case04_buzzword_corp/ ... case05_land_infra/ ...
│   └── case06_factory_ops/ ... case07_maritime_logistics/ ... case08_realestate_migration/ ...
│       case09_telecom_billing/ ... case10_agri_grading/ ...   # 計11案件
├── validate.ts                      # 厳格スキーマ＆参照整合性バリデータ
├── eval.ts                          # 実エンジン駆動の包括EVALスイート
└── index.ts                         # 統一エクスポート
```

新しい案件を追加する手順：
1. `src/data/cases/<new_case_id>/{cards.ts, scenario.ts, index.ts}` を作成する。
2. `src/data/cases/index.ts` の `SCENARIOS` 配列へ `stageNumber` 昇順で登録する。
3. 新しく登場した専門用語があれば `src/data/glossary.ts` へ追記する。
4. `npm run verify`（5段階ゲート）・`npm run check:semantic`（FAIL 0）・`npm run qa:paths -- --all`（FAIL 0）を実行し、すべての項目をクリアする。意味品質は §5 の `eval:llm` / `qa:audit` で確認する。

---

## 2. 共通基礎カード vs 案件特化カード設計ルール

### 2-1. 役割分担
- **共通基礎カード（`src/data/commonCards.ts`, `scope: 'common'`）**：どの業界・案件でも使うFDEの万能カード。むやみに増やさない。
  - **共通4枚（`COMMON_CARDS`）**：`card_concrete`, `card_why_now`, `card_budget_deadline`, `card_summarize`（case01〜case10 が採用）。
  - **共通5型（`COMMON_CARDS_V2`・シチュエーションタグ付き）**：`card_details`（中身）→ `card_volume`（数字）→ `card_goal`（目的）→ `card_conditions`（条件）→ `card_align`（整理）。旧4枚とはIDを分けた段階移行セットで、現状は `case00_tutorial` が採用。`situationTags` はカード表面にだけ表示し、発言側に正解タグは出さない。整理系は `SUMMARIZE_CARD_IDS`（`card_summarize` / `card_align`）、数字系は `VOLUME_CARD_IDS` で束ねて判定される。
- **案件特化カード（`src/data/cases/<id>/cards.ts`, `scope: 'case'`, `caseId: '<id>'`）**：その業界・現場ならではの切り口（例：町工場の `c01_pdf_scan`、金融コールセンターの `c02_crm_api` / `c02_legal_audit`）。
  - ID命名規則: `<casePrefix>_<snake_case>`（例: `c00_folder_check`, `c01_pdf_scan`, `c02_crm_api`）。
  - **レベルは称号・成長記録だけ（ADR-0016）**。カード解放・持ち込みデッキ枠は廃止され、案件の全カードを持ち込む。`unlockLevel` / `deckCapacity` は deprecated で未使用（旧セーブ互換のため値だけ残る）。
  - 初期手札かひらめき待機かは **`inspireWhen` の有無** で決まる（ADR-0007）。`inspireWhen` なしの特化カードは最初から手札に、あるカードは条件達成の瞬間に💡ひらめきで手札へ飛び込む。初手から「共通カード＋特化カード数枚」で成立する設計を基本とする。

### 2-2. カード記述の必須ルール
- `actionPreview`（**10文字以上必須**）：カードを選択した瞬間に「このカードを使うと具体的に何を確認するのか」が一発で分かる行動説明を書く。実際の反応（`dialogue` / パネル解放）と一切ズレがないこと。
- `shortName`：手札トレイ用の短縮名（全角8文字以内推奨）。
- `exampleUtterance`：**先頭・末尾に外側の `「` `」` を付けないこと**（二重カギカッコ防止）。内側の `『...』` は使用可。
- `icon`：`src/components/common/SkillCardView.tsx` の `ICON_REGISTRY` に登録済みの `lucide-react` アイコン名を指定すること。
- **死にカード禁止**：すべての案件特化カードは、その案件内で最低1回は `effectiveCardIds` / `chainReactions` / `globalCardActions` で有効に活躍すること。
- **他案件カード混入禁止**：案件シナリオ内に登場する全カードID（`effectiveCardIds`, `partialCardIds`, `badCardIds`, `reactions`, `chainReactions`, `unsafeReactions`, `globalCardActions`, `burnoutIfs.recommendedCardId`）は、必ずその案件の `commonCardIds ∪ caseCards` のみに限定すること。

### 2-3. 仲間集め・決裁の手札カード面（`nemawashi.cardFaces`）と `purpose`
- 仲間集め・決裁バトルは語句を選ばず、**手札から直接カードを出す**（ADR-0014）。手札＝聞き込みで確定した事実パネル（と味方のお墨付き）で、各カードの顔は `MeetingCardFace`（`headline` / `purpose` / `pitch` / `gist` / `negative`）で書く。
- **`cardFaces.purpose`（表示専用・任意）**：「このカードで何を伝えるか」を1行で。目安20〜26字・上限40字、体言止めか「〜を伝える／〜と示す」、句点で終えない、外側に「」を付けない、改行しない。比べるのに必要な条件（否定・数値・期間）は残す。
  - **禁止語**（`CARD_PURPOSE_FORBIDDEN_WORDS`）：「解消」「刺さ」「正解」「効く」「懸念」「攻略」「論破」など、どの語句に刺さるか・どの懸念を解消するか・正解かを示す言い回し。見出しの言い直しや要約・台詞の逐語切り取りも不可。
  - 検査は `src/data/cardFacePurpose.ts`（`validate.ts` から呼ばれる）。判定・手札・適合IDには使われない。
- `gist` は相手が返答で言い換える要約（普通体・句点なし）。否定的な事実は `negative: true`。

### 2-4. 「整理・合意形成（`card_summarize`）」の厳格ルール
ぬるゲー化を防ぐため、`card_summarize`（V2 では `card_align`）は以下の2用途に厳密設計する：
1. **ターゲット指定時**：対象パネルが **`hinted`（輪郭が出た状態）** のときに当てて言語化・確定（`unlocked`）させる。未聴取の `locked` ターゲットに撃つと「まだ話していないのに決めつけないでください（信頼-8）」ペナルティになるため、`locked` ターゲットの `effectiveCardIds` には置かず、`chainReactions['card_summarize']` に用意すること。
2. **盤面全体（中間サマリー）**：前回サマリー以降に **新規発見パネルが2件以上** 増えた節目でのみ成功（信頼UP）。開幕ぶっぱ・連打は逆効果ペナルティ（信頼-8）になる。

---

## 3. シナリオ・セリフ・反応の品質ルール

### 3-0. 事前共有資料（`brief.preSharedMaterials`）の整合ルール
- 全案件に `preSharedMaterials`（2〜3枚。`email` / `slide` / `memo` / `sheet`）を必ず用意する（`validate.ts` が必須チェック）。
- クライアントの発言・反応に「資料に書いた」「スライドにある」「メールで送った」等の言及がある場合、その前提は**100%** `preSharedMaterials` に記載し、プレイヤーが「聞いてないよ！」と感じないようにする。
- 逆に、ヒアリングで初めて発掘すべき地雷・真因・数値（パネルの `title` / `summary` 相当）は事前資料にネタバレさせない。
- プレイヤーはブリーフィング画面と、商談中のHUD「📄 事前資料」ボタンからいつでも読み返せる。

### 3-1. クライアントの自然なセリフ（メタ誘導禁止）
- チュートリアルを含め、クライアントのセリフに「まずはここから！」「〇〇カードを使ってください」「次は〜を聞いて」といった **ゲーム的なメタ誘導・不自然な指示を絶対に書かない**。
- 初心者向け案件では「困りごとを分かりやすい言葉で率直に語ってくれる優秀な担当者」として自然に演出し、プレイ上のヒント・進め方の補足はすべて **`coachingFeedback`（FDEコーチング帯）** に寄せる。

### 3-2. 曖昧語ターゲットと反応の絶対ルール
1. **`phrase` 完全一致＆非重複**：`AmbiguousTarget.phrase` は親の `ClientStatement.text` の部分文字列と1文字も違わず完全一致させ、同一発言内で文字範囲が重複しないこと。
2. **全反応への `playerQuestion` & `coachingFeedback` 必須**：
   - `reactions` / `chainReactions` / `unsafeReactions` / `default_miss` / `globalCardActions` の**すべて**に必須記述。
   - **失敗・ミス系（`badCardIds` / `unsafeReactions` / `default_miss`）の `coachingFeedback`** には必ず：
     1. **なぜこのカードは今ズレていた／警戒されたのか**
     2. **代わりにどの視点のカードで確認すべきか**
     の2点を具体的に書き、失敗から学べるトレーニング品質を保つ。
3. **`effectiveCardIds` と `badCardIds` の整合**：
   - `effectiveCardIds` に含まれるカードは、必ずパネル昇格（`revealTo` / `additionalPanelUpdates`）または追加証言（`unlockStatementIds`）を起こすこと。
   - `badCardIds` に含まれるカードは、必ず `trustDelta < 0` であること。
4. **Phase 2（AI×音声ヒアリング）用 `aiCriteria` 必須**：全パネルに `discoveryCriteria`, `hintCriteria`, `forbiddenSpoiler` を具体的に記述する。
5. **理不尽ミス禁止（自然な深掘り質問を `default_miss` で怒らせない原則）**：
   - 現実のFDEとして筋が通る自然な質問（特に全ターゲットでの `card_concrete`（具体的には？）や、要望・構想発言への `card_why_now`（目的・ゴール））を未登録のまま `default_miss` に落として信頼マイナスにしてはならない。
   - ベストの手ではなくても妥当な質問は **`partialCardIds`＋専用 `reactions`（`revealTo: 'hinted'`, `trustDelta: +2〜+4`, `feedbackTag: 'partial'`）** で自然に受け止め、次の確定カードへ導く（`card_concrete` の連打自体は尋問疲れ `-8` で自動的に抑制される）。
   - 全ターゲットで `card_concrete` は必ず `effectiveCardIds` / `partialCardIds` / `badCardIds` のいずれかへ明示分類し、無自覚な `default_miss` 落ちをゼロにする（`eval.ts` で自動検知）。

### 3-3. 提案デッキ（`proposalChapters` & `synergies`）と反論・炎上IF
- 各章3択（`risky` / `accepted` / `best`）構成を厳守し、各章に `requiredPanelIds: []` の常時選択可能なデフォルト案（`risky`, ★1, `riskNote` 必須）を必ず1枚入れる。
- `synergies[].requiredOptionIds` はすべて異なる章の実在 `option.id` とし、同時選択可能であること。
- `objections` は `counterPanelIds.length >= requiredEvidenceCount` を満たし、全 `critical_landmine` パネルに対応する `burnoutIfs` を用意すること。

### 3-4. 仲間集め・決裁のルール（現行の主経路）
1. **聞き込みの引き継ぎ（ADR-0018）**：納得済み（高信頼・本人と確認・パネル確定）の相手は条件付き賛成で始まり、解決済みの懸念を手放して次の論点へ進む。関係悪化は反対のまま。初期賛同は表示のみで味方数・助け舟に数えない。
2. **下線が2つある相手（ADR-0015）**：両方の語句に当てて初めて軟化する。1つ目で相手が残りの懸念を切り出し（followUp）、手札が入れ替わる。下線2つは各案件の一部の相手だけ。決裁バトルは対象外。
3. **危険案の再確認（`riskCheck` / `PolicyRiskCheck`）**：危険な方針（`isDangerous`）を選ぶと「本当に大丈夫か？」の再確認3択（`proceed` / `pause` / `conditions`）を挟む。根拠パネル（`safeguardPanelIds`。未設定なら炎上IFの `triggerMissingPanelIds`、それもなければ懸念の語句に刺さるパネル）を聞き込みで取得済みなら回避・軽減できる。**必要証言が未取得のときは自動で強行せず「延期（`defer`）／強行（`force`）」を再選択させる**。帰結は `burnoutIfId` か `aftermath`（数ヶ月後の物語・教訓）で用意し、リザルトに出す。
4. **話し合いの余裕（ADR-0019・`TENSION_LIMIT = 3`）**：相手／決裁の懸念ごとに余裕3。**答えられるのに外したカードと3択の bad で1減り、3回目でその話題だけ打ち切り**（仲間集め=保留・再訪不可で条件付き合意は維持／決裁=fail・0点で次へ）。追加減点はなく、詰み防止のため打ち切り後も進行手段を必ず残す。`case00_tutorial` は対象外（`TENSION_EXEMPT_SCENARIO_IDS`）。
   - 執筆上の注意：打ち切りに至る外しでも「答えようのない外れ」は減点しない設計。各懸念に**正解となる手札が最低1枚は必ず存在**すること。
5. **外しの記録と上限（ADR-0017）**：仲間集めの有効なカードプレイの miss を「懸念への応答精度」として数え、総合点 −3/回（−12で打ち切り）、ランク上限は1〜2回でA・3回以上でB。無ミスは不変。
6. **決裁の評価（ADR-0009）**：承認範囲と主要パネル発掘率でランクを決める。**有効根拠がゼロなら B 以上にせず最大 C 止まり**、リザルトで到達点とスキル評価を併記する。
7. **選択肢の書き方**：best が最長文になる、選択肢の前半をコピペして差分だけ変える、といった「長さ・形」で正解が分かる書き方を避ける。

---

## 4. 難易度設計基準

> **注**：下表の「対象Lv」は旧仕様（レベルでカード解放・デッキ枠が変わる）時代の目安で、現在は **称号・成長記録の参考値**（ADR-0016）。難易度は AP・初期信頼・パネル数・懸念数で調整する。全11案件の個別値は各 `scenario.ts` を正とする。

| 区分 | 対象Lv | 会議AP | 初期信頼 | パネル総数（地雷） | 提案章数 | 反論（必要証拠） | Sランク到達目標 |
|---|---|---:|---:|---|---:|---|---|
| **チュートリアル**（Stage 1） | Lv1 | 8 | 70 | 5枚（地雷1） | 3章 | 2連（1枚） | **Lv1初期6枚デッキのみで余裕のSランク到達可** |
| **標準〜中級**（Stage 2） | Lv1〜2 | 9 | 55 | 7枚（地雷3） | 3章 | 3連（1枚） | 初見Lv1では地雷を見落としやすく炎上IF→Lv2リベンジでSランク |
| **本格・上級**（Stage 3） | Lv3〜4 | 11 | 45 | 8枚（地雷4＋突破口） | 4章 | 3連（2枚） | Lv3特化カード活用＆中間サマリー連携でSランク |
| **本格・上級**（Stage 4） | Lv3 | 10 | 50 | 7枚（地雷3＋突破口） | 4章 | 3連（2枚） | 欠品バイアス・基幹ガード・責任分界を全発掘し、推奨アシスト型で全反論perfect→Sランク |
| **標準〜中級**（Stage 5） | Lv2〜3 | 9 | 55 | 7枚（地雷3＋突破口） | 4章 | 3連（1枚） | バズワードを日本語に翻訳し、散在・アジャイル丸投げ・ROI不在の3地雷と日本語MVP突破口を全発掘してS到達 |

### 4-1. Sランク条件（`src/engine/progression.ts`）
旧経路（提案書・反論）基準の記述。仲間集め・決裁の現行評価は §3-4（承認範囲・主要パネル発掘率・応答精度・有効根拠）と `evaluateFinalResult` を参照。Sランクは以下を**すべて**満たした場合のみ。1つでも欠けると最高A（反論に `failed` が1問でもあれば最高B）。
1. 総合スコア90点以上
2. 炎上IF 0件
3. 重要地雷（`critical_landmine`）を100%発掘
4. 提案書に高リスク案・未選択章がない
5. 提案書の全採用方針に現場の根拠がある（`hasEvidenceBacking !== false`）
6. 反論バトルを全問 `perfect`（完璧論破）で突破
`eval.ts` の全ステージSランク到達証明は、この新条件で検証される。

---

## 5. 必須検証・監査コマンド（厳格運用）

新しい案件・カードを追加・編集したら、**必ず以下を実行**して品質を担保すること（①②が決定論の必須ゲート、③④が意味品質の確認）。役割分担の全体像は `docs/AI_DEV_WORKFLOW.md`。

### ① 機械的厳格検証（5段階・全項目PASS必須）
```bash
npm run verify
# 内部実行: scripts/verify-content.sh
# 1. src/data/cases/<id>/{cards.ts,scenario.ts,index.ts} 構成＆cases/index.ts登録チェック
# 2. npm run typecheck（TypeScript strict型チェック）
# 3. npm run test（エンジン単体＋厳格バリデータ validate.ts＋semanticChecks＋softlockFuzz＋総合EVAL）
# 4. npm run eval（実エンジン駆動のSランク到達・詰み防止・死にカード0・無限AP0レポート）
# 5. npm run build（本番ビルド検証）
```
`validate.ts` は `solvability.ts`（§5-1）と `cardFacePurpose.ts`（§2-3）の検査も呼ぶ。

### ② 決定論の意味整合・経路QA（コスト0）
```bash
npm run check:semantic                 # FAIL 0 必須（WARN は確認。既知の例外のみ allowlist.ts に理由付きで登録）
npm run check:semantic -- --case case04_buzzword_corp --verbose
npm run qa:paths -- --all              # 11案件×6経路。FAIL 0 必須（現行 PASS 66 / WARN 0 / FAIL 0）
```
- `check:semantic`（ADR-0013）：A〜E の5検査＝反論×許容提案／採点不変条件／登場者（セリフの発話者の整合）／メタ語（ゲーム的誘導語の混入）／未聴取数値（まだ聞いていない数字の台詞化）。FAIL＝明確な矛盾、WARN＝誤検知の可能性。検査対象率（examined/total）も出るので、対象外を「合格」と読まないこと。
- `qa:paths`：実エンジンを LLM・乱数なしで駆動し、ランク・詰み・不変条件・バランスを集計。仲間集め／決裁を触ったら必ず確認する。

### 5-1. `solvability.ts`（攻略不能の静的検知）
実エンジンを回さず、信頼度・APは無視して**到達可能性のみ**を決定論で検査する（`checkScenarioSolvability`）。エンジンの反応選択（`cardHearingEngine.resolveTurn`）と同じ優先順位で「進展する反応」を判定する。
- 全ターゲットが**手持ちカード（初期手札＋💡ひらめき派生）**で解決できること。
- ハイリスク安全条件（`highRiskSafeCondition`）の前提パネルが、そのハイリスクカード自身に頼らず到達できること。
- ハイリスクカードの根拠不足時の反応（`unsafeReactions`）が定義されていること。
- パネル共有の追加証言ターゲットが、親ターゲット解決後でも単独で解決できること。
- 新カード・新ターゲットを足したら、まずここで落ちないかを確認する（`npm run test`）。

### ③ LLM-as-a-Judge 5軸構造化EVAL（意味品質ゲート）
```bash
npm run eval:llm                                          # 全案件 × Claude＋Codex の2 Judge
npm run eval:llm -- --case case04_buzzword_corp           # 単一案件のみ
npm run eval:llm -- --engine claude --min-score 4         # エンジン・合格ラインの指定
npm run eval:llm -- --dry-run --case case04_buzzword_corp # LLMを呼ばないプロンプト生成＋集計の自己テスト
```
- 5軸（各1〜5点・25点満点）：`premise_consistency`（事前共有資料との整合・ネタバレなし）／`card_dialogue_fit`（`actionPreview`↔質問↔返答↔パネル解放）／`antipattern_coaching`（ダメ手のコーチング）／`proposal_objection_coherence`（ヒアリング↔提案書↔反論↔炎上IF）／`pacing_and_depth`（順番の面白さ・抜け道のなさ）。
- **いずれかの軸が `--min-score`（既定3）未満、または `p0_issues` が1件以上あれば FAIL（終了コード1）**。P0 は修正して再実行し、PASS を確認してから完了とする。
- 詳細（オプション・出力ファイル・CLI探索）は `docs/AI_DEV_WORKFLOW.md` の「LLM-as-a-Judge 5軸構造化EVAL」を参照。

### ④ 会話台本の一括監査・Judge校正
```bash
npm run qa:paths -- --case case01 && npm run qa:audit -- --case case01 --engine claude   # 代表6経路を1回のLLM呼び出しで監査
npm run audit:claude                                       # 従来の全案件 意味監査（./scripts/claude-audit.sh --case <id> で単一案件）
npm run eval:calibrate -- --check-hash-only                # Judge/EVAL/スキル変更の検知（コスト0）
```
- `qa:audit` は P0 が1件でもあれば FAIL。`audit:claude` は `actionPreview` と返答の意味ズレ・コーチングの納得感・メタ誘導の混入を AI 監査する。指摘は修正後に再度 `npm run verify` を通して完了とする。
- `scripts/llm-eval.sh` / `SKILL.md` / `evals/calibration/**` を変えたら `npm run eval:calibrate` を回し、**合格後のみ `--accept`**（`evals/baseline.json` は自動上書き禁止）。
