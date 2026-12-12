# FDE商談「黄金順序・タイミング依存ギミック・ダメパターン」設計カタログ

本書は、『FDEクエスト』の案件シナリオ（`src/data/cases/<case_id>/scenario.ts` および `cards.ts`）において、**「どの順番で聞くか」「どのタイミングで切るか」「逆にやると失敗するダメパターン」**を高解像度に作り込むための実践カタログ＆実装テンプレート集である。

---

## 1. FDE商談の「黄金リズム」5フェーズ設計モデル

現実のFDE（Forward Deployed Engineer）商談では、いきなり技術否定や社内政治へ踏み込むと即座に警戒される。シナリオは以下の **5フェーズの自然な呼吸** に乗るように設計する。

```text
[Phase 1: 表層の定量化]
   └─ 曖昧語を数値・頻度・背景に落とす（信頼の土台＋違和感の種まき）
         ↓
[Phase 2: データ・現場・制約の裏取り（2段階チェイン）]
   └─ 一次確認（hinted / 追加証言解放）→ 専門監査（chainReactions で unlocked＋AP+1返却）
         ↓
[Phase 3: 節目の中間認識合わせ]
   └─ 新発見2件以上の節目で card_summarize（信頼+12・警戒解除・minTrustゲート突破）
         ↓
[Phase 4: 信頼ゲート突破後の現場本音・社内政治]
   └─ minTrust 到達で解禁される踏み込みカードで、ベテラン反発・縦割り対立・前回PoC真因を暴く
         ↓
[Phase 5: 根拠を握ってのハイリスク切り込み＆MVPブレイクスルー]
   └─ requiredUnlockedPanelIds を満たして highRiskSafeCondition 突破！技術地雷破壊＆突破口確定
```

### 各フェーズの設計ポイントと数値目安

| フェーズ | 主な使用カード例 | 盤面の状態変化 | 信頼・AP設計のコツ |
|---|---|---|---|
| **① 表層の定量化** | `card_concrete`, `card_why_now` | `P-01`（真因）や `P-02`（KPI）を `unlocked` / `hinted` | 序盤1〜2手で `+5〜+8` の手応えを出し、プレイヤーにリズムを掴ませる |
| **② データ・制約の裏取り** | 案件特化 `tech_constraint` / `probe`（所在確認 → 品質スキャン 等） | `locked → hinted → unlocked`（2段階チェイン）＋ `unlockStatementIds` | `hinted → chainReactions` で **AP+1返却** を発生させ、「順番通りに深掘りする気持ちよさ」を演出 |
| **③ 節目の中間認識合わせ** | `card_summarize`（盤面全体 or `hinted` ターゲット指定） | 信頼 `+12`（全体）／`hinted → unlocked`＋信頼 `+8`（指定） | `initialTrust` と `minTrust` の差を `+5〜+15` に設定し、中間サマリーで気持ちよくゲート突破させる |
| **④ 信頼ゲート後の本音** | `minTrust: 55〜60` の `rapport_struct`（ベテラン本音・決裁者マップ等） | 社内政治・現場抵抗 `landmine` / `stakeholder` を `unlocked` | 信頼不足のまま別カードで踏み込むと反発する設計にし、ラポール形成の意味を明確化 |
| **⑤ 根拠ありハイリスク突破** | `requiresEvidenceForSafeUse: true`（AI要否ツッコミ・自動化線引き） / `minUnlockedPanels: 3`（MVP切出） | 技術地雷ブレイク・`breakthrough` パネル確定・信頼 `+10〜+15` | `highRiskSafeCondition` に必ず具体的な根拠パネルIDを指定し、根拠なし早撃ちを許さない |

---

## 2. タイミング依存ギミック実装テンプレート（5パターン）

### パターンA：2段階深掘りチェイン（`partialCardIds` → `hinted` → `chainReactions`）
1手目で「輪郭（`hinted`）」を掴み、2手目に専門カードまたは `card_summarize` を当てると一気に核心（`unlocked`＋AP返却）を突く王道ギミック。

```ts
{
  id: 'c01_t_data',
  phrase: '過去10年分の見積データ',
  panelId: 'c01_p_pdf_hell',
  effectiveCardIds: ['c01_pdf_scan'],
  partialCardIds: ['c01_data_location', 'card_concrete'],
  badCardIds: ['c01_ai_necessity'],
  reactions: {
    // 1段階目：まず所在確認で輪郭（hinted）＆情シスの追加証言を出現させる
    c01_data_location: {
      playerQuestion: '過去10年分の見積書は、どのファイルサーバーにどんな形式で置かれていますか？',
      dialogue: '共有NASの部署別フォルダに入っています。ただ形式はバラバラかもしれませんね…情シスの佐藤に聞いた方が正確かも。',
      expression: 'neutral',
      trustDelta: 4,
      revealTo: 'hinted',
      unlockStatementIds: ['c01_s_it_hint'],
      feedbackTag: 'partial',
      cutInText: '違和感キャッチ！',
      coachingFeedback:
        '良い一次確認です！共有NASに分散している輪郭（hinted）を掴めました。次は「過去見積データ品質スキャン」で中身の実態へ2段階深掘りするとチェインAP返却を狙えます！',
    },
  },
  // 2段階目：既に hinted の状態で撃つと優先発火！（cardHearingEngine.ts 仕様）
  chainReactions: {
    c01_pdf_scan: {
      playerQuestion: '先ほどの共有NASのファイルを1件拝見しました。文字検索できないスキャンPDFと手書きメモが混ざっていませんか？',
      dialogue: 'うわっ、そこまで見抜かれましたか…！ 実は半分以上が紙をスキャンした画像PDFで、担当者ごとの独自Excelも乱立してるんです。',
      expression: 'sweating',
      trustDelta: 8,
      revealTo: 'unlocked',
      feedbackTag: 'critical',
      cutInText: 'データ地雷・完全特定！',
      comboTrigger: {
        group: 'data',
        apRefund: 1, // apCost (2) 以下を厳守！
        bonusTrust: 5,
        label: 'データ裏取りチェイン！ AP+1',
      },
      coachingFeedback:
        '完璧な2段階裏取りです！所在確認（hinted）から実ファイル点検へ繋いだことで、OCR必須＆独自Excel混在の致命的地雷をAPを節約しながら確定できました。',
    },
    card_summarize: {
      playerQuestion: 'つまり「過去10年分ある」という前提は、形式が揃った学習用データではなく部署別の非統一ファイル群という認識で合っていますか？',
      dialogue: 'はい、おっしゃる通りです。そのままAIに読み込ませるのは難しそうですね…。',
      expression: 'impressed',
      trustDelta: 8,
      revealTo: 'unlocked',
      feedbackTag: 'rapport',
      cutInText: '言語化・認識一致！',
      coachingFeedback:
        '引き出した輪郭（hinted）を自分の言葉で言語化確認する理想的な「要約・認識合わせ」の使い方です！',
    },
  },
}
```

### パターンB：発言連鎖（`initiallyVisible: false` ＋ `unlockStatementIds`）
初期発言だけでは見えない「情シス・現場・法務の割り込み証言」を、特定の質問成功で会話タイムラインに追加する。

- 開始時に全発言を出しすぎない（初期表示は **2〜3発言** が見やすく、追加証言が **1〜2発言** 増える構成が最もドラマティック）。
- 追加発言の中にも `AmbiguousTarget` を仕込み、「Aを聞いたからBの発言が出て、Bの曖昧語を突いて地雷を暴く」という自然な順序を作る。

### パターンC：根拠条件付きハイリスク切り込み（`highRiskSafeCondition` ＋ `unsafeReactions`）
`SkillCard.condition.requiresEvidenceForSafeUse: true` のカードを使うターゲットでは、**必ず `highRiskSafeCondition` を明示する**（省略すると `hinted` のみで安全判定されてしまうため厳禁！）。

```ts
{
  id: 'c01_t_auto_quote',
  phrase: 'AIに見積金額まで自動計算',
  panelId: 'c01_p_llm_calc_mine',
  effectiveCardIds: ['c01_ai_necessity'],
  // 【必須】根拠パネルが unlocked（および必要に応じ minTrust）を満たすまで安全使用不可！
  highRiskSafeCondition: {
    requiredUnlockedPanelIds: ['c01_p_root'],
    minTrust: 55,
  },
  reactions: {
    c01_ai_necessity: {
      playerQuestion:
        '先ほど確認した通り、手間なのは「過去事例探し」で、金額計算自体は単価表×係数の厳密なルールですよね？ 計算までLLMに任せると誤計算で赤字リスクが出ませんか？',
      dialogue:
        '……ハッとしました。たしかに計算ミスで赤字見積を出したら信用問題ですね。検索だけAI、計算はルール式の方がずっと安全だ！',
      expression: 'impressed',
      trustDelta: 12,
      revealTo: 'unlocked',
      feedbackTag: 'critical',
      cutInText: '根拠あり・AI要否ブレイク！',
      coachingFeedback:
        '最高の一撃です！先に業務実態（P-01）と信頼を固めた上で「計算はルール式、検索はAI」と構造的に切り込んだため、クライアントの納得を勝ち取れました。',
    },
  },
  unsafeReactions: {
    c01_ai_necessity: {
      playerQuestion: '見積の自動計算って、そもそもAIを使う必要ありますか？ 普通のExcelで十分では？',
      dialogue:
        'ちょっと待ってください！ うちの現場の苦労も聞かずに「AIは不要」と頭ごなしに否定されるのは心外です。',
      expression: 'angry',
      trustDelta: -20,
      feedbackTag: 'landmine_hit',
      cutInText: '根拠なき否定…！',
      coachingFeedback:
        '【なぜダメか】業務実態（P-01）を確認し信頼を築く前に「AI不要論」をぶつけたため、推進担当者のメンツを潰して強い反発を招きました。【次の一手】まず「具体的には？」や現場トレースで真因パネルを確定させ、事実を根拠にしてから切り込みましょう！',
    },
  },
}
```

### パターンD：節目の中間サマリー専用イベント（`globalCardActions`）
`card_summarize` を盤面全体に使った際、新発見2件以上の条件を満たし、かつ特定パネルが揃っている節目で追加証言や信頼ブーストを発火させる。

```ts
globalCardActions: [
  {
    cardId: 'card_summarize',
    minUnlockedPanels: 2,
    oncePerStage: true,
    reaction: {
      playerQuestion:
        'ここまでお聞きしたボトルネックとデータ制約を整理します。方向性にズレはないでしょうか？',
      dialogue:
        'まさにその通りです！ 短時間でここまで本質を整理してもらえて安心しました。実はもう一つ、現場側の懸念もお話ししておきたいのですが…',
      expression: 'impressed',
      trustDelta: 14,
      unlockStatementIds: ['c01_s_veteran_hint'],
      feedbackTag: 'rapport',
      cutInText: '中間サマリーで警戒解除！',
      coachingFeedback:
        '新発見が揃った絶妙な節目での中間整理です！信頼度が大きく上がり、現場の本音に関わる追加証言も引き出せました。',
    },
  },
]
```

### パターンE：信頼ゲート＆パネル枚数ゲート（`card.condition`）
- **信頼ゲート（`condition.minTrust`）**:
  - 現場の本音・社内政治系カードに設定（例: `minTrust: 60` / `minTrust: 55`）。
  - `initialTrust` より **+5〜+15 高く** 設定することで、「序盤に最低1〜2手の好手 or 中間認識合わせを挟まないと使えない」自然なリズムが生まれる。
- **パネル枚数ゲート（`condition.minUnlockedPanels`）**:
  - MVPスコープ切り出し・方針転換（ピボット）奥義に設定（例: `minUnlockedPanels: 3`）。
  - 事実を3つ以上集めて初めて「ではこういうMVPに絞りましょう」と提案できるFDEの実務プロセスをそのままゲーム化する。

---

## 3. リアルな「ダメパターン（アンチパターン）」カタログ（6類型）

FDEクエストの学習価値と面白さは、**「ダメな聞き方をしたときのリアルな冷や汗と、腹落ちするFDEコーチング」**で決まる。すべての案件で最低2〜4類型を意図的に組み込むこと。

### ダメパターン①：開幕「認識合わせ」ぶっぱ＆新発見ゼロ連打
- **現実のFDE現場でなぜダメか**: 相手の話をほとんど聞いていないのに「要するに〇〇ですよね？」とまとめに入ると、「テンプレ営業」「話を聞く気がない」と一気に不信感を買われる。
- **実装メカニズム**: `cardHearingEngine.ts` に標準実装済み（`lastSummarizedPanelIds` による新発見2件未満検知・`locked` ターゲット指定時の「決めつけNG！」判定で `trustDelta: -8`）。
- **シナリオ制作側の注意点**:
  - 初期状態（パネル解放0）で `globalCardActions` が誤発火しないよう、必ず `minUnlockedPanels: 2`（または `requiredPanelIds`）を設定する。
  - `locked` の通常ターゲットの `effectiveCardIds` に安易に `card_summarize` を入れない（`hinted` 時の `chainReactions` に置くのが原則！）。

### ダメパターン②：根拠なしAI不要論・頭ごなし否定（時期尚早のハイリスク切り込み）
- **現実のFDE現場でなぜダメか**: クライアントは社内を説得して「AIで変えたい」と期待を持って相談に来ている。実態も聞かずに「それAI要りませんよ」と一刀両断すると、正論であっても感情的にシャットアウトされる。
- **実装箇所**: `highRiskSafeCondition` ＋ `unsafeReactions[cardId]`
- **感情変化**: `expression: 'angry'`, `trustDelta: -12 〜 -20`, `feedbackTag: 'landmine_hit'`, `cutInText: '根拠なき否定…！'`
- **クライアント返答例**: 「まだ現場の実態もお話ししていないのに、いきなり『AIは不要』と決めつけられるのは心外です！」
- **コーチング書き方**: 「【なぜダメか】事実の根拠を掴む前に否定から入ったため、担当者のメンツを潰して硬化させました。【次の一手】先に定量化・現場確認で事実パネルを確定させてから『この部分はルール式の方が安全では？』と提案しましょう。」

### ダメパターン③：信頼不足・関係性ゼロでの社内政治・本音ツッコミ
- **現実のFDE現場でなぜダメか**: 初対面の外部エンジニアから、信頼関係もないうちに「社内で反対している人は誰ですか？」「ベテランが非協力的なのでは？」と聞かれれば、クライアントは身内を守るため「いえ、社内は一枚岩です」と心を閉ざす。
- **実装箇所**: カード側の `condition.minTrust`（55〜60）＋ 表層ターゲットへ強引に当てた場合の `badCardIds` / `reactions`
- **感情変化**: `expression: 'guarded' | 'angry'`, `trustDelta: -10 〜 -15`, `feedbackTag: 'landmine_hit'`
- **クライアント返答例**: 「……えっ、初対面でいきなりうちの社内事情やベテランの悪口を聞き出そうとされるのは、ちょっと警戒してしまいますね。」
- **コーチング書き方**: 「【なぜダメか】まだ十分な信頼残高がない段階で社内政治や人間関係に踏み込んだため、防衛反応を引き起こしました。【次の一手】まず課題整理と中間認識合わせで信頼度を高めてから、現場の本音へアプローチしましょう。」

### ダメパターン④：話の腰を折る時期尚早の「予算と期限」確認（ラポール前の値踏み）
- **現実のFDE現場でなぜダメか**: 相手が「今こんなことで困っていて…」と課題の背景を語り始めた瞬間に「で、ご予算とおいくらで、いつまでですか？」と遮ると、「課題を一緒に考えるパートナーではなく、単なる受託見積もり屋だ」と失望される。
- **実装箇所**: 課題・背景・困りごと系ターゲット（例: `同じような問い合わせ` / `見積作成が大変`）の **`badCardIds: ['card_budget_deadline']`** ＋ 専用 `reactions.card_budget_deadline`
- **感情変化**: `expression: 'guarded'`, `trustDelta: -8 〜 -12`, `feedbackTag: 'landmine_hit'`（チュートリアルでは `-8`、中級以降では `-10 〜 -12`）
- **クライアント返答例**: 「あ、予算や期限の話ですか？ まだ何に困っているかの中身もお伝えできていないので、まず課題の整理から聞いていただけると助かるのですが…」
- **コーチング書き方**: 「【なぜダメか】相手が困りごとを語り始めた冒頭で『予算と期限』を切り出したため、話の腰を折って値踏みしている印象を与えました。【次の一手】まずは『具体的には？』で課題の解像度を上げ、『いつまでに・小さく始めたい』などスケジュール関連の発言に対して予算・期限を確認しましょう！」
- **対比の妙**: 別の発言にある「来月までに」「今期中に」などの期限系ターゲットでは `card_budget_deadline` を **`effectiveCardIds`（大成功）** にすることで、「同じカードでも**どの発言・どのタイミングで聞くか**で正反対の結果になる」面白さが際立つ！

### ダメパターン⑤：見当違いターゲットへの売り込み・ピント外れ質問（手段先行・専門用語押し付け）
- **現実のFDE現場でなぜダメか**: 経営目的や現場の業務フローを話している最中に、文脈を無視して「API仕様は？」「法務ガイドラインは？」と飛びついたり、逆に情シス担当者に経営ROIを問い詰めると「話が噛み合わない」と信頼を落とす。
- **実装箇所**: ターゲット固有の `badCardIds` または必ず個別に書き下ろした **`reactions.default_miss`**（全ターゲット共通の雑なテンプレ使い回し禁止！）
- **感情変化**: `expression: 'guarded'`, `trustDelta: -8 〜 -12`, `feedbackTag: 'miss'`
- **クライアント返答例**: 「うーん、今は『問い合わせの中身』のお話をしているところなので、いきなりその話に飛ぶとちょっと噛み合わないですね…。」
- **コーチング書き方**: 「【なぜダメか】このフレーズは『日々の業務実態』に関する発言であり、選んだカードの論点（法務／システム連携等）とズレていました。【次の一手】発言のキーワードが『課題・データ・制約・体制』のどれに属するかを見極めて切り込みましょう。」

### ダメパターン⑥：既解放パネルへの無駄撃ち＆決めつけ確認
- **現実のFDE現場でなぜダメか**: すでに相手が回答した内容をもう一度聞き直すと「議事録を取っていない」「話を聞いていない」と思われ、限られた会議時間（AP）を浪費する。
- **実装メカニズム**: `cardHearingEngine.ts` で既 `unlocked` パネルへの再打撃はパネル昇格ゼロ・コンボ不発、`card_summarize` は `trustDelta: -4`。

---

## 4. `coachingFeedback` の品質基準（NG vs OK）

プレイヤーは `TurnResolutionModal` で毎ターン必ず `coachingFeedback` を読む。特に **ダメパターン（`badCardIds`, `unsafeReactions`, `default_miss`）** では以下の **2段構造** を徹底する。

| 項目 | NG例（禁止） | OK例（推奨テンプレ） |
|---|---|---|
| **ダメパターン時** | 「このカードは合っていませんでした。別のカードを試してください。」 | 「【なぜダメか】課題の中身を確認する前に『予算と期限』を問うたため、担当者に『話を聞かずに見積もりだけ急いでいる』と警戒されました。【次の一手】まずは『具体的には？』で件数と内訳を定量化し、納期・予算の話題で制約を確認しましょう。」 |
| **部分ヒット（`hinted`）時** | 「少し情報が分かりました。」 | 「良い入り口です！共有NASにデータがある輪郭（hinted）を掴めました。次は『過去見積データ品質スキャン』で中身を裏取りすると、2段階チェインでAP返却も狙えます！」 |
| **大成功・チェイン時** | 「正解です！パネルが解放されました。」 | 「完璧な2段階裏取りです！所在確認から実ファイル点検へ繋いだことで、PDF地獄の地雷を確定できました。この事実が提案デッキの真打案と決裁者論破の決定打になります。」 |

---

## 5. 難易度別 タイミング設計マトリクス

新規案件を設計・調整する際の標準バランス目安（`docs/CONTENT_AUTHORING_RULES.md` 準拠＋タイミング設計指標）：

| 難易度区分 | 対象Lv | `maxAp` | `initialTrust` | 信頼ゲート (`minTrust`) | 2段階チェイン数 | ハイリスク根拠条件 | ダメパターン密度 |
|---|---|---:|---:|---|---:|---|---|
| **チュートリアル（Stage 1）** | Lv1 | 8 | 70 | なし（基本フロー体感優先） | 1〜2本（任意でも可） | 根拠パネル1枚（`trustPenalty: -12`） | 時期尚早予算確認・根拠なし範囲線引きの2種を優しく体感 |
| **標準・中級（Stage 2）** | Lv1〜2 | 9 | 55 | `minTrust: 60`（差+5） | 2〜3本（AP+1返却が鍵） | 根拠パネル1枚＋必要に応じ信頼（`-20`） | 予算先走り・根拠なしAI不要論・信頼不足本音・見当違いの4種 |
| **本格・上級（Stage 3）** | Lv3〜4 | 11 | 45 | `minTrust: 55`（差+10）＋ `minUnlockedPanels: 3` | 3本以上＋発言連鎖2本 | 根拠パネル1〜2枚＋`minTrust`（`-20`） | 全6類型フル活用。開幕ぶっぱ・早計否定は即炎上リスク |
