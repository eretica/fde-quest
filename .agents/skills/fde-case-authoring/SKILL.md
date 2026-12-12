---
name: fde-case-authoring
description: 『FDEクエスト』の案件シナリオ・案件特化カードを作成する際に、「どのタイミングで聞くか・どの順番で聞くか・ダメなパターン（逆効果/時期尚早/決めつけ）の作り込み」を実データ構造（CaseScenario / SkillCard / cardHearingEngine）に100%即して設計し、ローカルVerify＋Claude Code＋Codexの3層品質パイプラインで検証するための専用スキル。新規案件の追加、既存案件の順序・タイミング調整、ダメパターン強化、マルチLLM品質レビュー実行時に使用する。
---

# FDEクエスト 案件・タイミング設計＆マルチLLM検証スキル（`fde-case-authoring`）

本スキルは、『FDEクエスト 〜フワフワ現場の要件発掘〜』の面白さの核心である **「どのタイミングで聞くか・どの順番で聞くか・逆にダメなパターン」** を、実コードの仕様に100%即して作り込み、**ローカルVerify → Claude Code → Codex** の3層パイプラインで品質保証するための実践ガイドである。

> **詳細リファレンス（作業内容に応じて必ず参照すること）**
> - 商談の黄金順序・タイミング依存ギミック・ダメパターン6類型＆実装テンプレ → [references/timing-and-antipatterns.md](references/timing-and-antipatterns.md)
> - ローカルVerify / Claude Code / Codex の役割分担・プロンプト設計・クォータ節約術 → [references/llm-routing-guide.md](references/llm-routing-guide.md)
> - 既存の全体制作ルールブック → `docs/CONTENT_AUTHORING_RULES.md`

---

## 1. コア設計思想：「質問当てクイズ」ではなく「商談のリズム設計」

良いFDE案件は、プレイヤーが**「今この場で、この順番で聞いたから本音が出た／逆に早まって地雷を踏んだ」**と体感できる構造を持つ。

- **NG（クイズ型）**: どの順番でカードを切っても同じ反応が返り、認識合わせやハイリスク技をいつ撃っても得をする（ぬるゲー）。
- **OK（FDE商談型）**:
  1. **表層の定量化**で事実と信頼の土台を作る
  2. **2段階深掘りチェイン（`locked → hinted → unlocked`）**でデータ・現場・制約の裏を取る
  3. **節目の中間認識合わせ（新発見2件以上 / `hinted` 言語化）**でクライアントの警戒を解く
  4. **信頼ゲート突破（`minTrust`）**で現場の本音・社内政治を炙り出す
  5. **根拠パネルを握った上でハイリスク切り込み（`highRiskSafeCondition`）**を決め、技術地雷ブレイク・MVP突破口を確定させる

---

## 2. 実コード構造との100%対応表

実装前に必ず `src/types/scenario.ts`, `src/types/card.ts`, `src/types/game.ts`, `src/engine/cardHearingEngine.ts` の契約を守る。

### 2-1. ディレクトリ構成（案件自己完結方式）

```text
src/data/
├── commonCards.ts                 # 全案件共通の基礎カード4枚（scope: 'common'）
└── cases/
    ├── index.ts                   # SCENARIOS / getScenarioCards / getScenarioCardsById 等
    └── <case_id>/                 # 例: case00_tutorial, case01, case02, case03_retail_forecast
        ├── cards.ts               # その案件専用の特化カード群（scope: 'case', caseId: '<case_id>'）
        ├── scenario.ts            # CaseScenario 本体（commonCardIds + caseCards）
        └── index.ts               # カード＆シナリオの re-export
```

### 2-2. 共通基礎カード4枚（`src/data/commonCards.ts`）

すべての案件は `commonCardIds: [...COMMON_CARD_IDS]` で以下4枚を共有し、そこに案件固有の `caseCards` を組み合わせる。

| カードID | カード名 | AP | 商談上の役割 | タイミング制約 |
|---|---|---:|---|---|
| `card_concrete` | 具体的には？（数値・頻度） | 1 | 曖昧語を数値・頻度・具体事象へ変換 | 序盤の定番。データ裏取りの起点にもなる（連続使用は尋問疲れ-8） |
| `card_why_now` | 目的とゴールは？（目的・ゴール） | 1 | 事業課題・本当の目的・成功ゴール（KPI）を引き出す | 序盤〜中盤。目的・背景系ターゲットに刺さる |
| `card_budget_deadline` | 予算と期限は？ | 1 | 予算上限・必達期限・承認期間を確定 | **課題ヒアリング前の開幕ぶっぱはNG（badCardIds推奨）** |
| `card_summarize` | 整理・合意形成（整理・合意） | 1 | `hinted` の言語化・前提合意／節目の中間整理 | **エンジン厳格判定あり（開幕・連打・`locked` 指定は信頼-8）** |

### 2-3. `cardHearingEngine.ts` の実ランタイム仕様（最重要！）

シナリオを設計する際、以下のエンジン挙動を前提にデータを組むこと。

1. **`card_summarize`（認識合わせ）の厳格ルール**:
   - **ターゲット指定時**:
     - 対象パネルが `hinted` → `target.chainReactions['card_summarize']`（最優先）または `target.reactions['card_summarize']`、未定義時は自動言語化確定（`unlocked` / `trustDelta: +8`）。
     - 対象パネルが `locked` → 原則 **「決めつけNG！」ペナルティ**（`trustDelta: -8`, `feedbackTag: 'miss'`, `expression: 'guarded'`）。※追加証言専用ターゲット等で `effectiveCardIds` に明示定義した場合のみ例外許容。
     - 対象パネルが `unlocked` → 無駄撃ちペナルティ（`trustDelta: -4`, `feedbackTag: 'miss'`）。
   - **盤面全体（ターゲット未指定）使用時**:
     - `state.lastSummarizedPanelIds`（前回サマリー成功時点の `hinted`/`unlocked` パネルID一覧）と現在を比較し、**新規発見パネル数**を算出。
     - **成功条件**: 新規発見 **2件以上**、または「初回サマリー（`lastSummarizedPanelIds.length === 0`）かつ新発見1件以上かつ盤面に `hinted` ありかつ `globalCardActions` 条件合致」。
     - **未達時**: **「まだ早い…！」ペナルティ**（`trustDelta: -8`, `feedbackTag: 'miss'`, `expression: 'guarded'`）。
     - **成功時**: 無条件の自動パネル昇格は行われない（`globalCardActions` に明示された `additionalPanelUpdates` のみ反映）。

2. **ハイリスクカード（`condition.requiresEvidenceForSafeUse: true`）の判定順序**:
   - ターゲット指定時、最優先で `isHighRiskConditionMet(target.highRiskSafeCondition, target.panelId, state)` が評価される。
   - **重要落とし穴**: `target.highRiskSafeCondition` を省略すると、エンジンは「対象パネルが `hinted` 以上なら安全」とフォールバック判定する。意図せず緩くなるため、**ハイリスク技が刺さるターゲットには必ず `highRiskSafeCondition`（`requiredUnlockedPanelIds` / `minTrust` 等）と `unsafeReactions[cardId]` をペアで明示すること！**
   - 条件未達時は `target.unsafeReactions?.[card.id]` が発火（未定義時はデフォルト `trustDelta: card.condition.unsafeTrustPenalty ?? -20`, `expression: 'angry'`, `feedbackTag: 'landmine_hit'`）。

3. **2段階深掘りチェイン（`chainReactions`）とコンボAP返却**:
   - `currentPanelState === 'hinted'` かつ `target.chainReactions?.[card.id]` が定義されている場合、通常の `reactions[card.id]` より優先して発火する。
   - `chainReactions` で `unlocked` に到達したとき（`card_summarize` 除く）、`reaction.comboTrigger` 未定義でもエンジンが自動で `apRefund: 1, bonusTrust: 5` を付与する。
   - 同一 `comboGroup` のパネルを連続で `unlocked` にした場合も `AP+1 / 信頼+5` のコンボが発動する。
   - **無限AP防止**: 既解放パネルの再打撃では `panelUpdates` が空になるためコンボ不発だが、設計側でも `comboTrigger.apRefund <= card.apCost` を厳守する。

4. **カード使用前ゲート（`canPlayHearingCard`）**:
   - `card.condition.minTrust`: 信頼度が未満だとカード自体がロック表示になる（例: 現場本音 `minTrust: 60`、決裁者マップ `minTrust: 55`）。
   - `card.condition.minUnlockedPanels`: 解放済み（`unlocked`）パネル枚数が未満だとロック表示になる（例: MVPスコープ切り出し `minUnlockedPanels: 3`）。

5. **案件カードスコープ隔離（`validate.ts` 厳格チェック）**:
   - その案件の `statements`（`effectiveCardIds`, `partialCardIds`, `badCardIds`, `reactions`, `chainReactions`, `unsafeReactions`）、`globalCardActions`、`burnoutIfs[].recommendedCardId` に登場する全カードIDは、**必ずその案件の `commonCardIds ∪ caseCards` のみに限定**すること（他案件カードの混入はバリデータエラー）。

---

## 3. 案件設計・改訂の5ステップ手順

### Step 1: 商談の骨格と「5フェーズ黄金順序」を設計する
まずシナリオJSONを書き始める前に、以下の設計表を頭の中（またはメモ）で確定させる。詳細テンプレは [references/timing-and-antipatterns.md](references/timing-and-antipatterns.md) を参照。

1. **案件の真実（表の要望 vs 裏の真因＆地雷）**:
   - クライアントのフワフワ初期要望と、発掘すべきパネル（`root_cause`, `metric`, `constraint`, `landmine`, `stakeholder`, `past_failure`, `breakthrough`）の全体図。
2. **黄金ルート（理想の6〜10ターン）のAP＆信頼推移**:
   - `initialTrust` → 序盤定量化（+5〜+10）→ 2段階チェイン（AP+1返却）→ 中間認識合わせ（+12）→ `minTrust` ゲート突破 → 本音・社内政治発掘 → 根拠揃えてハイリスク切り込み／MVP突破口確定。
3. **逆順・早計プレイ時の「ダメパターン」配置図**:
   - どのターゲットに「時期尚早の予算確認」「根拠なし否定」「信頼不足ツッコミ」「見当違い質問」を仕込むかをマッピング。

### Step 2: 案件特化カード（`src/data/cases/<id>/cards.ts`）を設計する
- **ID命名**: `<prefix>_<snake_case>`（例: `c01_pdf_scan`, `c02_legal_audit`）。
- **`scope: 'case'`, `caseId: '<case_id>'`** を必ず設定。
- **`actionPreview`（必須・10文字以上）**: プレイヤーがカード選択時に「これを切ると具体的に何を確認するのか」が一瞬で伝わる実務表現にする。返答内容・解放パネルと1ミリもズレさせない。
- **`shortName`**: 全角8文字以内（全手札一覧グリッドで崩れない長さ）。
- **`exampleUtterance`**: 外側の `「` `」` を付けない。
- **Lv解放カーブ**:
  - Lv1初期カードは「共通4枚＋案件特化2枚＝計6枚」を基本とする。
  - Lv2〜Lv3の案件特化カードは「初見で踏んだ炎上IFのリベンジ特効薬」になるよう `burnoutIfs[].recommendedCardId` と直結させる。
- **死にカード禁止**: 全案件特化カードが、その案件内で最低1回は `effectiveCardIds` / `partialCardIds` / `chainReactions` / `globalCardActions` で活躍すること。

### Step 3: 発言・タイミングギミック・ダメパターン（`scenario.ts`）を作り込む
- **クライアントのセリフは自然に（メタ誘導厳禁！）**:
  - NG: 「まずは『具体的には？』で件数を聞いてください」「次はフォルダの中身を確認してね」
  - OK: 自分の困りごとや前提をリアルなビジネスの言葉で語り、プレイヤーが「ここ曖昧だな／裏がありそうだな」と自発的に気づける表現にする。進め方のガイドはすべて **`coachingFeedback`** 側へ寄せる。
- **理不尽ミス禁止原則（自然な深掘り質問を `default_miss` で怒らせない！）**:
  - 現実のFDEとして筋が通る自然な質問（例：「スキャンしたPDFばっかり」「共有フォルダ」「来月末まで」等に対して `具体的には？` を聞く、または要望ワードに `目的・ゴール` を聞く）を、登録漏れで `default_miss`（怒られ・信頼マイナス）に落としてはならない。
  - ベストの手（特化カードや `整理・合意形成`）ではなくても、現場の質問として妥当なものは必ず **`partialCardIds`＋専用 `reactions`（`revealTo: 'hinted'`, `trustDelta: +2〜+4`, `feedbackTag: 'partial'`）** として自然に返答し、`coachingFeedback` で次の確定カードへ導くこと。
  - `badCardIds` / `default_miss`（信頼マイナス）は、**明確な話題ズレ**（例：データ品質の話に予算を聞く）や**時期尚早・決めつけ・詰問**だけに限定する。
- **全 `AmbiguousTarget` の必須設計**:
  - `phrase` は親の `ClientStatement.text` と1文字も違わず完全一致＆同一発言内で他ターゲットと範囲重複禁止。
  - `partialCardIds` → `hinted` に留まるカードを用意した場合、必ず **`chainReactions`**（専門カード or `card_summarize` で `unlocked` へ昇格）をセットで設計する。
  - すべての `reactions` / `chainReactions` / `unsafeReactions` / `default_miss` / `globalCardActions` に **`playerQuestion`** と **`coachingFeedback`** を記述する。
  - **`badCardIds` / `unsafeReactions` / `default_miss` の `coachingFeedback` 2段ルール**:
    1. **なぜ今ダメだったか**（タイミング・根拠不足・信頼不足・論点ズレとクライアント心理）
    2. **代わりにどう聞くべきか**（先に確認すべき事実や、適切なカード・タイミングの指針）
- **追加証言（`initiallyVisible: false` ＋ `unlockStatementIds`）**:
  - 情シス・現場・法務など別ロールの「ポロッと本音」や「実は裏で…」を反応トリガーで出現させ、会議が進行している手応えを演出する。

### Step 4: 提案デッキ・決裁者反論・炎上IFを因果接続する
- **`proposalChapters`**:
  - 各章に必ず `requiredPanelIds: []` の `grade: 'risky'`（`persuasionStars: 1`, `riskNote` 必須）を1枚入れ、未発掘0枚でも絶対に進行詰みさせない。
  - `accepted`（基礎パネル1枚・★3）と `best`（核心/地雷パネル・★5・`evidenceBadge` & `targetObjectionSpeaker` 付与）を揃える。
- **`synergies`**: 異なる章の `ProposalOptionCard.id` 同士で同時選択可能な組み合わせのみ設定。
- **`objections`**: `counterPanelIds.length >= requiredEvidenceCount`。`requiredEvidenceCount: 2` には `partialSuccessDialogue` を必須記述。
- **`burnoutIfs`**: 全 `critical_landmine` パネルに対応する炎上IF（着工Xヶ月後のリアルな惨事＋教訓＋その案件の実在 `recommendedCardId`）を用意。

### Step 5: 3層品質パイプラインで検証・磨き込みする
変更完了後、必ず以下の順で品質検証を行う。詳細は [references/llm-routing-guide.md](references/llm-routing-guide.md) を参照。

```bash
# 1. ローカル厳格検証（コスト0・必須ゲート）
./scripts/verify-content.sh

# 2. 単体案件の3層フル品質パイプライン（Verify → Claude Code 意味監査 → Codex 順序/論理レビュー）
./scripts/ai-pipeline.sh --case <case_id>

# 3. 役割別の個別実行（クォータ節約）
./scripts/claude-audit.sh --case <case_id>    # 対話自然さ・actionPreview整合・コーチング納得感
./scripts/codex-review.sh --case <case_id>    # 聞く順番・タイミング条件・状態遷移・ぬるゲー抜け道
```

---

## 4. 仕上げチェックリスト（完了前に必ず確認）

- [ ] **黄金順序**: 序盤定量化 → 2段階チェイン → 中間認識合わせ → 信頼ゲート突破 → 根拠ありハイリスク の流れが気持ちよく成立するか？
- [ ] **チェイン＆追加証言**: 1案件あたり最低2本以上の2段階深掘り（`hinted → chainReactions`）または発言連鎖（`unlockStatementIds`）があるか？
- [ ] **ハイリスク厳格化**: `requiresEvidenceForSafeUse: true` のカードが効くターゲットすべてに `highRiskSafeCondition` と `unsafeReactions` が明示されているか？
- [ ] **ダメパターンの多様性**: 「時期尚早の予算確認」「根拠なし否定」「信頼不足ツッコミ」「見当違い質問」が最低2種類以上、`trustDelta < 0` かつ納得感ある2段 `coachingFeedback` 付きで仕込まれているか？
- [ ] **事前共有資料**: クライアントが「資料/スライド/メールに書いた」と言及する前提がすべて `brief.preSharedMaterials` に記載され、真因・地雷のネタバレになっていないか？
- [ ] **Sランク厳格条件**: 地雷100%発掘・全提案に根拠・反論全問perfect で Sランク到達ルートが実在するか（`npm run eval` で確認）？
- [ ] **メタ誘導ゼロ**: クライアントのセリフにゲーム操作の直接指示が混ざっていないか？
- [ ] **カード整合**: すべての `actionPreview` と反応テキスト・解放パネルが一致し、他案件カード混入・死にカードがゼロか？
- [ ] **3層検証**: `./scripts/verify-content.sh` が全項目PASSし、必要に応じて `claude-audit.sh` / `codex-review.sh` の P0 指摘がゼロになったか？
