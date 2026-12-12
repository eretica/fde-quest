# FDEクエスト コンテンツ制作ルールブック（CONTENT_AUTHORING_RULES）

本書は『FDEクエスト 〜フワフワ現場の要件発掘〜』へ新しい **案件シナリオ・案件特化カード・共通基礎カード・専門用語** を追加・改訂する際の公式ルールブックです。
データ駆動の品質を維持し、カードと反応のズレ・他案件カードの混入・詰み・死にカード・ぬるゲー化を防ぐため、すべてのコンテンツは以下の構成と厳格チェック（`verify-content.sh` / `claude-audit.sh`）を満たす必要があります。

---

## 1. ディレクトリ構成（自己完結ケース方式）

すべての案件は **`src/data/cases/<case_id>/`** に3ファイル一式で自己完結させます。

```text
src/data/
├── commonCards.ts                   # 全案件共通の基礎カード（4枚・scope: 'common'）
├── levels.ts                        # FDEレベル＆デッキ枠ルール（Lv1:6 → Lv5:10）
├── glossary.ts                      # 専門用語ホバー解説辞書
├── cases/
│   ├── index.ts                     # SCENARIOS 登録＆案件別カード取得ヘルパー
│   ├── case00_tutorial/
│   │   ├── cards.ts                 # 案件特化カード（scope: 'case', caseId: 'case00_tutorial'）
│   │   ├── scenario.ts              # CaseScenario 本体
│   │   └── index.ts                 # cards & scenario の re-export
│   ├── case01/ ...
│   ├── case02/ ...
│   ├── case03_retail_forecast/ ...
│   └── case04_buzzword_corp/ ...
├── validate.ts                      # 厳格スキーマ＆参照整合性バリデータ
├── eval.ts                          # 実エンジン駆動の包括EVALスイート
└── index.ts                         # 統一エクスポート
```

新しい案件を追加する手順：
1. `src/data/cases/<new_case_id>/{cards.ts, scenario.ts, index.ts}` を作成する。
2. `src/data/cases/index.ts` の `SCENARIOS` 配列へ `stageNumber` 昇順で登録する。
3. 新しく登場した専門用語があれば `src/data/glossary.ts` へ追記する。
4. `npm run verify`（`scripts/verify-content.sh`）と `npm run audit:claude`（`scripts/claude-audit.sh`）を実行し、すべての項目をクリアする。

---

## 2. 共通基礎カード vs 案件特化カード設計ルール

### 2-1. 役割分担
- **共通基礎カード（`src/data/commonCards.ts`, `scope: 'common'`）**：どの業界・案件でも必ず使うFDEの万能基礎4枚（`card_concrete`, `card_why_now`, `card_budget_deadline`, `card_summarize`）。むやみに増やさない。
- **案件特化カード（`src/data/cases/<id>/cards.ts`, `scope: 'case'`, `caseId: '<id>'`）**：その業界・現場ならではの切り口（例：町工場の `c01_pdf_scan`、金融コールセンターの `c02_crm_api` / `c02_legal_audit`）。
  - ID命名規則: `<casePrefix>_<snake_case>`（例: `c00_folder_check`, `c01_pdf_scan`, `c02_crm_api`）。
  - Lv1初期解放の特化カードを最低2枚用意し、**Lv1で「共通4枚＋特化2枚＝初期6枚」** からスタートできる設計を基本とする。

### 2-2. カード記述の必須ルール
- `actionPreview`（**10文字以上必須**）：カードを選択した瞬間に「このカードを使うと具体的に何を確認するのか」が一発で分かる行動説明を書く。実際の反応（`dialogue` / パネル解放）と一切ズレがないこと。
- `shortName`：手札トレイ用の短縮名（全角8文字以内推奨）。
- `exampleUtterance`：**先頭・末尾に外側の `「` `」` を付けないこと**（二重カギカッコ防止）。内側の `『...』` は使用可。
- `icon`：`src/components/common/SkillCardView.tsx` の `ICON_REGISTRY` に登録済みの `lucide-react` アイコン名を指定すること。
- **死にカード禁止**：すべての案件特化カードは、その案件内で最低1回は `effectiveCardIds` / `chainReactions` / `globalCardActions` で有効に活躍すること。
- **他案件カード混入禁止**：案件シナリオ内に登場する全カードID（`effectiveCardIds`, `partialCardIds`, `badCardIds`, `reactions`, `chainReactions`, `unsafeReactions`, `globalCardActions`, `burnoutIfs.recommendedCardId`）は、必ずその案件の `commonCardIds ∪ caseCards` のみに限定すること。

### 2-3. 「整理・合意形成（`card_summarize`）」の厳格ルール
ぬるゲー化を防ぐため、`card_summarize` は以下の2用途に厳密設計する：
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

---

## 4. 難易度設計基準

| 区分 | 対象Lv | 会議AP | 初期信頼 | パネル総数（地雷） | 提案章数 | 反論（必要証拠） | Sランク到達目標 |
|---|---|---:|---:|---|---:|---|---|
| **チュートリアル**（Stage 1） | Lv1 | 8 | 70 | 5枚（地雷1） | 3章 | 2連（1枚） | **Lv1初期6枚デッキのみで余裕のSランク到達可** |
| **標準〜中級**（Stage 2） | Lv1〜2 | 9 | 55 | 7枚（地雷3） | 3章 | 3連（1枚） | 初見Lv1では地雷を見落としやすく炎上IF→Lv2リベンジでSランク |
| **本格・上級**（Stage 3） | Lv3〜4 | 11 | 45 | 8枚（地雷4＋突破口） | 4章 | 3連（2枚） | Lv3特化カード活用＆中間サマリー連携でSランク |
| **本格・上級**（Stage 4） | Lv3 | 10 | 50 | 7枚（地雷3＋突破口） | 4章 | 3連（2枚） | 欠品バイアス・基幹ガード・責任分界を全発掘し、推奨アシスト型で全反論perfect→Sランク |
| **標準〜中級**（Stage 5） | Lv2〜3 | 9 | 55 | 7枚（地雷3＋突破口） | 4章 | 3連（1枚） | バズワードを日本語に翻訳し、散在・アジャイル丸投げ・ROI不在の3地雷と日本語MVP突破口を全発掘してS到達 |

### 4-1. Sランク条件（厳格化済み・`src/engine/progression.ts`）
Sランクは以下を**すべて**満たした場合のみ。1つでも欠けると最高A（反論に `failed` が1問でもあれば最高B）。
1. 総合スコア90点以上
2. 炎上IF 0件
3. 重要地雷（`critical_landmine`）を100%発掘
4. 提案書に高リスク案・未選択章がない
5. 提案書の全採用方針に現場の根拠がある（`hasEvidenceBacking !== false`）
6. 反論バトルを全問 `perfect`（完璧論破）で突破
`eval.ts` の全ステージSランク到達証明は、この新条件で検証される。

---

## 5. 必須検証・監査コマンド（厳格運用）

新しい案件・カードを追加・編集したら、**必ず以下のスクリプトを実行**して品質を担保すること（①必須ゲート、②③は意味品質の確認）。

### ① 機械的厳格検証（全項目PASS必須）
```bash
npm run verify
# 内部実行: scripts/verify-content.sh
# 1. src/data/cases/<id>/{cards.ts,scenario.ts,index.ts} 構成＆cases/index.ts登録チェック
# 2. npm run typecheck（TypeScript strict型チェック）
# 3. npm run test（エンジン単体テスト + 厳格バリデータ + 総合EVALテスト）
# 4. npm run eval（実エンジン駆動のSランク到達・詰み防止・死にカード0・無限AP0レポート）
# 5. npm run build（本番ビルド検証）
```

### ② Claude Code CLI による意味的品質監査（Semantic Audit）
```bash
npm run audit:claude                   # 全案件を意味的監査
./scripts/claude-audit.sh --case case01 # 単一案件のみを監査
```
- カードの `actionPreview` と返答・解放パネルの意味的ズレがないか
- ミス／根拠不足時の `coachingFeedback` が納得感のある学びになっているか
- クライアントのセリフに不自然なメタ誘導が混入していないか
を AI 監査し、指摘があれば修正後に再度 `npm run verify` を通して完了とする。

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
