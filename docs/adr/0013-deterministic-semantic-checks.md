# ADR-0013: LLM Judge の前段に、決定論の意味整合検査を置く

- ステータス: Accepted（2026-12-15）
- 対象: `src/data/semantic/**`, `scripts/check-semantic{.ts,-cli.mjs}`, `src/engine/__tests__/semanticChecks.test.ts`, `package.json`

## 背景
eval:llm / qa:audit の P0 には、文面を機械的に照らせば分かるもの（成功台詞が採用していない案の数字を言う、危険案でも地雷回避が高い、
未聴取の数字をコーチングが明かす、メタ語）が混ざっていた。LLM 採点は遅く・費用がかかり・ぶれるため、毎回の変更で回せない。

## 決定
- 検査は `src/data/semantic/` に置き、ビルド・検証時専用とする（実行時のエンジン・UI・台詞・スコアからは import しない）。案件データに宣言フィールドは足さない。
- 5検査: **A** 反論×許容提案の総当たり（premiseChapters の全組み合わせで、許容案の根拠と counterPanelIds のつながり、成功台詞・成功コーチングの数値の出典）、
  **B** 採点不変条件（全パネル確定・信頼最大で提案の全組み合わせを実エンジン採点。危険案→地雷回避≦40かつ rank が全best構成より下、各危険案に炎上IFか減点。根回し案件は社長方針の全組み合わせ）、
  **C** 登場者・第一声の「先ほど」、**D** NPC台詞のメタ語辞書、**E** コーチング／反論文の未聴取数値（静的近似）。
- FAIL は明確な矛盾だけ（A: 別の案にしかない数値／B: 不変条件違反／D: ゲームの仕組みの語）。誤検知がありうるものは WARN。C・E は WARN のみ。
- 未宣言（premiseChapters なし等）は合格扱いにせず、検査ごとに「検査対象率 examined/total」を表示する。
- 既知の FAIL は `src/data/semantic/allowlist.ts` に理由付きで登録して ALLOWED にする。直ったのに残った登録は「古い登録」として test を落とす。
- verify の 5段階表記は変えず、[3/5] のテスト（`semanticChecks.test.ts` の実データ FAIL 0）で組み込む。詳細レポートは `npm run check:semantic [-- --verbose|--case <id>|--only A,B|--json <file>]`。
- LLM の全文チェック（eval:llm / qa:audit）は置き換えない。決定論で落とせるものを先に落とすための前段。

## 採用しなかった案とその理由
- **verify-content.sh に6段階目を足す**: 「5/5」表記を参照する文書・運用が多い。テスト段に含めれば同じ効果。
- **案件データに検査用の宣言（数値の出典など）を足す**: 実行時に使わないフィールドが増え、執筆負担も増える。まず文面から推定し、誤検知は WARN に留める。
- **E を聞き込みの全経路の状態追跡で厳密にする**: 経路爆発で遅くなる。静的近似（ブリーフ＋開始発言＋その場の台詞）＋ WARN で十分な手がかりになる。
- **B を qa:paths に統合**: qa:paths は代表6経路の再生が目的。全組み合わせの採点は別の網羅検査として分けた方が速く、失敗の意味も明確。

## 影響範囲
- 実行時の挙動・UI・スコアの変更なし。新規案件・台詞の変更時に `npm run check:semantic` で WARN を確認し、FAIL は直すか allowlist に理由を書く。
- 導入時点の結果: FAIL 0 / WARN 29（A 根拠のつながり10・B 炎上IFなし危険案4・E 未聴取数値15）。所要時間は全8案件で数十ms。

## 追記（2026-12-16）: 検査E を仲間集め・決裁の台詞へ拡張（Codex #9）
- 対象を追加: 部長の statement / hooks の missReaction・missCoaching・followUp・followUpCoaching / hitReaction / choices の reply・coaching / お墨付きの文面、決裁の questionText / statement / missReaction・missCoaching / hitReaction / secondStrike（challenge・noAssistCoaching・assistLine）/ interjection・interjectionCoaching。
- 許容: その場面に来た時点で手札として出せている（取得が保証される）パネルの数値のみ。hitReaction 以降は語句に刺さるカードのパネル（お墨付きなら協力に要った根拠パネル）、best の返答はさらにその部長の requiredPanelIds、助け舟は味方部長の requiredPanelIds とお墨付きの文面。同じやりとりの先行台詞に出た数値は既知。
- 指摘種別 `meeting_line_reveals_unheard_number`、WARN のみ。決裁方針（policies の各台詞）とパネル用 cardFaces は未対象。
