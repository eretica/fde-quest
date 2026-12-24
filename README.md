# FDEクエスト 〜フワフワ現場の要件発掘〜

[![CI Verify](https://github.com/eretica/fde-quest/actions/workflows/ci.yml/badge.svg)](https://github.com/eretica/fde-quest/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/eretica/fde-quest/actions/workflows/pages.yml/badge.svg)](https://github.com/eretica/fde-quest/actions/workflows/pages.yml)

> **「AIで何とかしたい」を、実行できる合意に変える。**
>
> 顧客の曖昧な要望から要件・制約・地雷を発掘し、関係者との合意形成から決裁までを練習する **FDE（Forward Deployed Engineer）向けトレーニングゲーム** です。

<p align="center">
  <a href="https://eretica.github.io/fde-quest/"><strong>▶ カードモードで遊ぶ（全11案件）</strong></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://eretica.github.io/fde-quest/#/ai"><strong>🎙️ AI実戦モードで遊ぶ（#/ai）</strong></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#設計と技術的なこだわり-engineering-highlights"><strong>🔧 設計と技術的なこだわり</strong></a>
</p>

<p align="center">
  <img src="docs/assets/demo-hearing.gif" alt="聞き込みで質問カードを出し、返答と地雷が表示される。続いて仲間集めで事実カードを出し、相手が味方になるまでのプレイ映像" width="800">
</p>

---

## なぜ、この教材を作ったか

実際のFDE・ソリューションアーキテクトの現場でプロジェクトが止まる原因の多くは、技術実装そのものではなく **「要件の前提・現場の制約・隠れた地雷を聞き落とすこと」** と **「根拠を伴う合意形成ができないこと」** にあります。

しかし、この工程は本番の商談でしか試しづらく、失敗のコストが高い領域です。そこで **「質問の順番・聞き方・やらないこと（Non-Goals）の線引き・関係者との合意」を安全に反復練習できる教材** として設計しました。

---

## 型を身につけ、自由対話で試す（2つのモード）

基礎の型を再現性高く学ぶ **カードモード** と、自由対話で実践的な質問・提案・合意形成を試す **AI実戦モード** の2段構成にしています。

| | 🃏 カードモード（`#/`） | 🎙️ AI実戦モード（`#/ai`） |
|---|---|---|
| **学習対象** | FDEの基礎の型を再現性高く身につける | 自由な質問・判断・口頭での合意形成を試す |
| **仕組み** | 全11案件、共通5型＋案件特化、会話ツリー、△危機回避 | 課題把握／検証設計／決裁交渉の3ステージ、霧→付箋6枠ボード＋質問ヒント＆自然な話し言葉台本（PCサイドパネル／スマホモーダル） |
| **体験の流れ** | 聞き込み → 仲間集め → 決裁バトル → 振り返り | 自由対話（音声/テキスト） → 最後のひと押し確認（3択／自由返し） → 会話総評・講評 |
| **動作環境** | ブラウザ完結（PC・スマホ iPhone SE `375px`〜対応） | Pages ではデモ／Chrome 内蔵 AI（5タブ導入ガイド付）、ローカルでは高速 AI サーバー連携（既定 `haiku`） |

<p align="center">
  <img src="docs/assets/demo-boss.gif" alt="決裁バトルからリザルトまでのプレイ映像" width="680">
</p>

---

## 設計と技術的なこだわり（Engineering Highlights）

このプロダクトの中心テーマは、**「曖昧な顧客要望を扱う教材で、AIの自由度と学習評価の再現性をどう両立するか」** です。AIに丸投げせず、責任境界・観測性・検証方法まで設計しています。

### 1. 会話の自由度と、学習判定の再現性を分離する（3層ハーネス）

**課題**：LLM 1本に相手役と合否判定を任せると、「未確認の事実を先出しする」「否定文や曖昧なまとめでも甘く合格させる」といった破綻が起きます。  
**判断**：入力の意図抽出、学習状態の判定（決定論 Director）、相手役の演技生成を3層に分離し、**合否と開示許可の正本をクライアント側の決定論エンジンに置きました**。

```mermaid
flowchart LR
    A["自由入力<br/>(音声 / テキスト)"] --> B["① 意図抽出<br/>LLM / ローカル分類"]
    B --> C["② 決定論 Director<br/>開示条件・否定文ガード<br/>根拠照合・必須論点"]
    C --> D["③ 演技生成<br/>LLM / デモ応答"]
    D --> E["出力検査<br/>10文字漏洩検査<br/>語り漏れ決定論補足"]
    E --> F["表示・音声合成"]
```

- **否定文・根拠照合ガード**：口頭まとめで「KPIも管理表も決めません」のような否定節を含む発話はキーワード一致で通さず弾き、かつ開示済みの根拠事実と必須論点が揃わない限り合意成立にしません。
- **漏洩検査と語り漏れ補足**：サーバー側では未開示事実との連続10文字一致で漏洩を検知し、クライアント側で開示許可を再照合して不整合な応答を破棄。開示したのに語られていない事実は決定論の台詞で補足します。
- **人格と学習支援のデータ駆動化（[ADR-0021](docs/adr/0021-live-persona-behavior-and-learning-policy.md)）**：案件IDの直書き分岐を廃止し、相手の振る舞い（`persona.behavior`）と学習支援の厳しさ（`scenario.learning`）を独立プリセット（共有 JSON `src/data/liveMeetings/presets.json`）で管理しています。

---

### 2. 1ターンの待ち時間を、層ごとに説明できる（ブラウザ完結 OpenTelemetry）

**課題**：複数層で動くAI対話は、応答が遅い・意図しない判定になったときに「どの層で何が起きたか」がブラックボックスになりがちです。  
**判断**：外部の収集サーバーを必要としない **OTLP/JSON 準拠の軽量ブラウザトレーサー**（[`src/telemetry/otelTracer.ts`](src/telemetry/otelTracer.ts)）を実装し、GitHub Pages 上でも内部処理をリアルタイムに観察できるようにしました。

<p align="center">
  <img src="docs/assets/otel-live-dock.png" alt="AI実戦モードの下部常時ドックで、6層パイプラインとOpenTelemetry Waterfallタイムラインをリアルタイム表示している画面" width="800">
</p>

- **常時ドック＆ライブ待機表示**：画面下部のフル横幅ドックと会話欄の待機バブルの両方で、**いま実行中の層・経過ミリ秒・通過／ブロック状態** をリアルタイムに表示します。
- **ワンクリックで持ち出せるデバッグ情報**：標準 OTLP `resourceSpans` 形式の JSON と、会話履歴・分類意図・開示事実・所要時間をまとめた Markdown デバッグログをボタン1つでコピーできます。

---

### 3. 感情と文の構造から、声の読み方を決定論的に組み立てる（VOICEVOX ＋ Web Speech）

**課題**：OS標準の Web Speech API へ1文をそのまま渡すと棒読みになりやすく、長時間の会話トレーニングでストレスになります。一方で重い音声モデルをブラウザに同梱すると公開デモの起動が重くなります。  
**判断**：キャラクター・感情（5種）・文内位置（文頭／中盤／疑問・平叙文末）・ためらい表現（「うーん」「ええと」）から **速度・抑揚・間を決定論的に算出するプロソディ層**（[`src/engine/voiceStyleEngine.ts`](src/engine/voiceStyleEngine.ts)）を作り、実行環境に応じて2つの音声エンジンへ出力します。

```mermaid
flowchart LR
    A["台詞 + 感情 + 信頼度"] --> B["決定論プロソディ制御<br/>文節分割・抑揚カーブ・ためらい間"]
    B --> C{"VOICEVOX<br/>ローカル起動?"}
    C -- Yes --> D["VOICEVOX Engine API<br/>/speakers 感情スタイル切替<br/>/audio_query モーラ pitch・母音長・ポーズ加工"]
    C -- No / Web公開 --> E["強化 Web Speech API<br/>高品質日本語音声優先<br/>チャンク単位ピッチ・間制御"]
```

- **VOICEVOX Engine API の細部制御**：`/speakers` から利用可能な感情スタイルを自動解決し、`/audio_query` の `accent_phrases` 単位で疑問文末の `is_interrogative`、感嘆のアクセント核ピッチ、ためらい語の `vowel_length` と `pause_mora` を加工して `/synthesis` へ渡します。
- **再生中のリアルタイム速度変更**：発話開始後に速度（`1.0x〜3.0x`）を変えても、VOICEVOX は `playbackRate` 即時更新、Web Speech API は読み残し位置からの即再スケジュールで途切れず追従します。

---

### 4. 結果を理解する順序まで、UIと演出で設計する

**課題**：ゲーム演出を後から足すと、「結果ダイアログより先に盤面が書き換わってネタバレする」「読むつもりの1クリックで誤提出して評価が落ちる」など、学習体験と演出が衝突します。  
**判断**：明るいホワイトボード・付箋・インク枠（`border-ink` / `shadow-pop`）の統一デザイントークンを整備し、**操作と情報反映の順序を状態管理で厳密に制御**しました。

- **ネタバレ防止スナップショット**（[`displaySnapshot.ts`](src/components/common/displaySnapshot.ts)）：結果モーダルやカットインが終わるまで背面の盤面を操作前の状態に保ち、閉じた直後に飛来アニメーションで反映します。
- **誤操作防止とモバイル最適化**：仲間集め・決裁バトルでは「1クリック目で詳細確認 → 2クリック目／提出ボタンで確定」を既定とし、熟練者向けの即出しトグルを併設。スマホ（iPhone SE `375px`〜）では共通シェル [`GameStageShell.tsx`](src/components/common/GameStageShell.tsx) による `100dvh` 1画面固定＋ボトムシート＋横スワイプ手札で PC レイアウトを崩さず最適化し、AI実戦のライブホワイトボードもカードモードと共通の「霧ロック → 獲得付箋」ビジュアルへ統一しています。

---

### 5. ゲームの成立と、会話の納得感を別々に検証する（多層品質保証ハーネス）

**課題**：シナリオと分岐が11案件に増えると、手作業のテストだけでは「詰み」「未聴取数値の先出し」「長文＝正解の偏り」「選択肢の矛盾」を見落とします。  
**判断**：**機械的に壊れてはいけないルールは決定論テストで100%縛り、会話の自然さやコーチングの納得感は校正付きの LLM Judge で評価する** 二段構えの品質ゲートを構築しました。

| 検証ゲート | コマンド | 検証していること |
|---|---|---|
| **決定論ゲート** | `npm run verify` | 11案件構造 / ドキュメントSSOT＆参照パス(`docs:check`) / TypeScript型 / 全44ファイル・1,070テスト / 実エンジン探索EVAL / 本番ビルド |
| **実ブラウザ検証** | `npm run verify:browser` | ゼロ依存 Chrome CDP で PC / iPhone SE の `pageerror=0`・`console.error=0`・4xx/5xx=0・横はみ出し `0px`・AI商談1往復疎通を実測証明 |
| **意味整合検査** | `npm run check:semantic` | 反論×許容提案・採点不変条件・NPC登場者・メタ語・未聴取数値の漏れを機械検査（0 WARN） |
| **経路リプレイ** | `npm run qa:paths -- --all` | 全11案件×代表6経路＝**66経路**＋危険案の再確認分岐を実エンジンで再生（PASS 66 / FAIL 0） |
| **詰み探索** | `softlockFuzz.test.ts` | 固定シードで直行・手札最小・打ち切り後の進行不能を自動探索 |
| **AI台本＆内蔵AI耐性** | `liveMeetingTalkScript.test.ts` / `browserAiClient.test.ts` | AI全3ステージのお手本台本疎通・最後の1球合意・Gemini Nano 壊れたJSON救出＆セッション再利用を自動検証 |
| **5軸意味EVAL＋校正** | `npm run eval:llm` / `eval:calibrate` | 前提整合・カード噛み合い・ダメ手指導・提案因果・順序深さの5軸評価と、既知欠陥の検知校正＋ハッシュ監視 |

判断が割れた設計変更は軽量 ADR（[`docs/adr/INDEX.md`](docs/adr/INDEX.md) に22本）として背景・決定・不採用案まで記録しています。

---

### 6. OTel 実測起点の 4 段階低レイテンシ化と 10 ターン品質比較ベンチマーク

**課題**：ローカルCLI経由のLLMやブラウザ内蔵AI（Gemini Nano）は 1 ターンに 9〜14 秒かかりやすく、会話トレーニングのテンポを損ないます。  
**判断**：3層ハーネスで「状態の判定・漏洩防止（決定論 Director）」と「台詞の演技（LLM）」を分離しているため、**プロンプトを削って品質を落とすのではなく、OTel でボトルネックを特定し 4 段階の構造最適化**で品質劣化ゼロのまま高速化しました。

#### Before → After 実測比較（ステージ 1・2 横断 10 ターン同条件・計 20 ターン）

| 指標 | Before（単発 `spawn`・2回直列・非SSE） | After（常駐ワーカー・ハイブリッド・SSE） | 変化 |
|---|---:|---:|---|
| **平均 TTFT（最初の1文字）** | 9,829 ms | **3,471 ms**（最速 **1,893 ms**） | **-64.7%（約 2.8 倍高速）** |
| **平均 完了時間** | 9,829 ms | **3,913 ms**（最速 **2,501 ms**） | **-60.2%（約 2.5 倍高速）** |
| **最悪ターン（最大完了時間）** | 12,274 ms | **7,577 ms**（※8ターン自動リサイクル時） | **-38.3% 短縮** |
| **JSON パース成功率** | 10 / 10（100%） | **10 / 10（100%）** | 劣化なし |
| **漏洩ガード発火（ネタバレ）** | 0 件 | **0 件** | 劣化なし |
| **自然な日本語終端率** | 10 / 10（100%） | **10 / 10（100%）** | 劣化なし |
| **平均返答文字数** | 138 字 | **138 字** | 完全一致（質・量とも不変） |
| **事実開示数（Stage 1 / Stage 2）** | 4 件 / 4 件 | **4 件 / 5 件** | 同等以上 |

*※計測条件：STAGE-1（6 ターン：通常 4・専門用語地雷 1・自由言い換え 1）＋ STAGE-2（4 ターン：通常 3・自由言い換え 1）を同一スクリプトで比較。`claude:haiku` 既定（`AI_HEARING_CLAUDE_MODEL` で任意切替可）。なお初期 `sonnet` 2回直列時は 11.7〜14.3 秒。*

#### 実施した 4 段階のボトルネック解消
1. **モデル軽量化＋出力 JSON 極小化**（[`server/aiHearingServer.mjs`](server/aiHearingServer.mjs)）：既定モデルを `haiku` とし、メンター囁きをサーバー出力から分離（クライアント決定論で 0ms 補完）して出力トークンを約 1/3 へ削減。
2. **ハイブリッド意図分類で「2回直列 → 1回化」**（[`src/engine/liveMeetingClient.ts`](src/engine/liveMeetingClient.ts)）：クライアント決定論で具体的な意図・事実キーワードを拾えた通常発話は `classification` を同梱してサーバー側の分類 LLM をスキップ。辞書外の自由な言い換えだけサーバー分類へフォールバック。
3. **CLI 起動オーバーヘッドの撤廃：`stream-json` 常駐ワーカー**（[`server/aiHearingServer.mjs`](server/aiHearingServer.mjs)）：軽量フラグ（`--disable-slash-commands --strict-mcp-config --setting-sources ""`）＋ `/tmp` 実行に加え、`--input-format stream-json --output-format stream-json` の常駐ワーカーをサーバー起動時にプリウォーム（毎ターンのプロセス起動 1.5〜2.5 秒 → **0ms**、CLI 単体平均 3,337ms → **879ms**）。8 ターンごとの自動リサイクル＆異常時の単発 `spawn` フォールバックで履歴汚染を防止。
4. **JSON スキーマ非破壊の SSE ストリーミング＋1文目先行 TTS**（[`server/aiHearingServer.mjs`](server/aiHearingServer.mjs) / [`src/components/live/LiveMeetingScreen.tsx`](src/components/live/LiveMeetingScreen.tsx) / [`src/hooks/useSpeechSynthesis.ts`](src/hooks/useSpeechSynthesis.ts)）：`--include-partial-messages` で届く生成途中 JSON から `"dialogue"` の増分だけをリアルタイム抽出し `POST /api/live-meeting/turn-stream` で逐次配信。最初の 1 文字で **`LIVE応答中…`** 描画を開始し、最初の 1 文（`。`/`！`/`？`）確定と同時に音声読み上げを先行開始（漏洩ガード発火時は即時キャンセル差し替え）。
- **ブラウザ内蔵 AI の最適化**（[`src/engine/browserAiClient.ts`](src/engine/browserAiClient.ts)）：同一シナリオ中は `LanguageModel.create()` のベースセッションをキャッシュし `clone()` 再利用＋壊れた JSON 救出パーサーで軽量モデルでも安定動作。

---

## 収録案件：11の現場で判断を練習する

まずは代表的な3案件でFDEの判断の幅を体験できます。

- **CASE-01「社内FAQチャットボットを作りたい」**（★ チュートリアル）：協力的な情シスと学ぶ、FDEの基本4フェーズと機密混在の発見
- **CASE-05「全社DXでAI×RAGエコシステムをアジャイルに」**（★★）：横文字だらけの商談で、バズワードを現場の作業とKPIへ翻訳する
- **CASE-09「契約書PDFをAIに読ませて、台帳移行を一発で」**（★★★）：正本と履歴、サブリース例外など、移行現場の落とし穴を見極める

<details>
<summary><strong>全11案件の一覧を見る</strong></summary>

| ID | 依頼 | 難度 | テーマ |
|---|---|:---:|---|
| CASE-01 | 「社内FAQチャットボットを作りたい」 | ★ | チュートリアル。協力的な情シスと、FDEの基本の流れを体験する |
| CASE-02 | 「見積業務にAIを入れたい」 | ★ | 町工場DX。「AIで自動見積」の裏にあるボトルネックとデータの実態 |
| CASE-03 | 「次世代AIコールセンター構想」 | ★★★ | 大手生保。縦割り組織と「PoCの墓場」からの脱出 |
| CASE-04 | 「需要予測AIで自動発注したい」 | ★★★ | 食品スーパー。POSデータの落とし穴と、現場の発注責任 |
| CASE-05 | 「全社DXでAI×RAGエコシステムをアジャイルに」 | ★★ | 横文字だらけの商談。バズワードを日本語の作業に翻訳する |
| CASE-06 | 「ドローン×AIで橋梁・トンネル点検を全自動化したい！」 | ★★ | インフラ保全。「全自動化」の中身を現場の言葉で確かめる |
| CASE-07 | 「全ラインにIoTとAIで、予知保全も生産計画も全自動に」 | ★★★ | 精密部品工場。レガシー制御の壁と稼働ロスの本当の原因 |
| CASE-08 | 「AIで配船・航路・通関を丸ごと自動化し、港湾遅延をゼロに」 | ★★★ | 外航海運。AIに任せてはいけない境界線を見極める |
| CASE-09 | 「契約書PDFをAIに読ませて、台帳移行を一発で」 | ★★★ | 賃貸管理。正本と履歴、サブリースなどの例外を見極める |
| CASE-10 | 「AIで請求の照合も修正も全自動にして、締めを早めたい」 | ★★★ | 通信（MVNO）。再送による二重計上と、監査証跡のある修正 |
| CASE-11 | 「AIカメラで桃の等級判定を全自動にして、検査員を半分に」 | ★★★ | 農協の選果場。評価条件の違いと、等級の誤判定コスト |

案件データは `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` で自己完結しています。

</details>

---

## ローカルで動かす

Node.js 20 以上を推奨します。進行状況はブラウザの `localStorage` に保存されます。

```bash
npm install
npm run dev          # 開発サーバー（Vite）
npm run play:stable  # ビルド済み配信（HMRなし・localhost:4173）
npm run build        # 本番ビルド（dist/）
```

- **AIサーバー連携（任意）**：ローカルで `node server/aiHearingServer.mjs` を起動すると、AI実戦モード（`#/ai`）でローカル CLI 経由の LLM 対話が有効になります。
- **VOICEVOX 連携（任意）**：ローカルで VOICEVOX Engine（`http://127.0.0.1:50021`）を起動しておくと、自動で検知して自然な日本語音声へ切り替わります（未起動時は自動で Web Speech API にフォールバック）。

**技術スタック**：React 19 / TypeScript / Vite / Tailwind CSS / Zustand / framer-motion / Zod / Vitest / Web Audio API / OpenTelemetry (OTLP/JSON) / VOICEVOX Engine API

---

## 主要な技術マイルストーン（リリースノート）

<!-- MILESTONES:START -->
大きな設計判断と改善を「**課題（Before）→ 設計・実装（After）→ 定量結果**」でまとめています（詳細アーカイブ：[`docs/CHANGELOG.md`](docs/CHANGELOG.md) ／ 公開アプリ内のヘッダー **`v0.7`** ボタンからも閲覧可能）。

| Version | 領域 | 課題（Before）→ 設計判断・実装（After） | 定量効果・検証結果 |
|---|---|---|---|
| **v0.7** | Performance | ターン1のみセッション初期化で遅延が残り、メンター囁きはボード下部に隠れて見づらく、最終総評も決定論のみだった。また静的ホスティング時の404/405やドキュメント陳腐化リスクも残っていた → 入室時プリウォーム（ローカルLLM `/session-init`＋ブラウザ内蔵AI `initialPrompts` 修正）を導入。PC広幅（xl以上）は4カラム化して右端に「💡 メンター囁き」を常時表示し、メイン応答をブロックしない独立非同期エンドポイントで具体的質問提案（`/mentor-hint`）と会話ログ全体のAI詳細総評（`/review-feedback`＋Chrome内蔵AI対応）を実装。さらに `isLocalServerHost()` で静的ホストの API/VOICEVOX 呼び出しを完全抑止し、`releaseNotes.ts` 単一ソース同期＋参照パス/鮮度検証ハーネス（`docs:sync` / `docs:check`）を整備 | 入室プリウォーム後のターン1 TTFT: 537ms（完了 1,105ms）／ブラウザ内蔵AIの初回初期化待ちを解消／GitHub Pages 公開時の /api/* 404・405 および VOICEVOX 接続拒否エラーを 0 件化／全 44 テストファイル・1,070 テスト PASS＋ドキュメント SSOT 同期＆リンク切れ検知を verify へ統合 |
| **v0.6** | Performance | ローカル CLI 経由の AI 対話が 1 ターン 9〜14 秒かかり会話テンポを損ねていたほか、11 案件データ（1.88MB）が一括バンドルされ初回ロードが重かった → OTel 実測でボトルネックを特定し、①モデル軽量化＋極小JSON、②ハイブリッド分類による 2回直列→1回化、③stream-json 常駐ワーカー＋商談単位の差分セッション（ステージ切替・クリア時は完全リセット）、④JSON非破壊の SSE ストリーミング＋1文目先行 TTS を実装。あわせて 11 案件の動的 import() 分割、What-If 1ターンやり直し、FDE 5軸診断＆30秒弱点ドリルを追加 | 通常発話 TTFT: 9.8〜14.3秒 → 0.57〜1.22秒（差分セッション時・最大 11 倍高速化）／10 ターン A/B 比較: JSON成功率 10/10・漏洩 0件・平均文字数 138字完全一致（品質劣化ゼロ）／初回バンドル: cases-data 1,882kB → 0kB（案件選択時 ~40kB gzip 動的ロード、500kB超え警告ゼロ） |
| **v0.5** | UX | PC 前提の 3 ペイン構成でスマホ表示が縦長・スクロール過多になり、AI モードの締めフェーズやホワイトボードもカードモードとデザイン乖離していた → 100dvh 固定シェル（GameStageShell）・ボトムシート・ResponsiveDisclosure を共通基盤化し全画面を 375px 対応。AI モードに自然な話し言葉台本＋疎通回帰テスト、3択の「最後のひと押し確認」、会話総評、カードモード統一のマスキングテープ付箋ボードを導入 | Playwright 実機サイズ検証（375x667 / 390x844 / 1280x720）で全主要画面の横はみ出し 0px／スマホ縦スクロール量を大幅圧縮（タイトル 7,130px → 2,143px、ブリーフィング 5,370px → 897px）／全 3 ステージのお手本台本で空振りゼロ・地雷ゼロ・クリア保証の回帰テストを常設 |
| **v0.4** | Observability | AI の判断根拠や遅延箇所がブラックボックスになりやすく、静的ホスティング（GitHub Pages）だけでは AI 対話を体験しづらかった → ブラウザ完結の OTel トレーサーと下部常時ドック（タイムライン／3層ハーネス解剖／デバッグログ）を実装。Chrome Built-in AI（Prompt API）のセッション clone 再利用＆5タブ導入ガイド、VOICEVOX/WebSpeech 決定論プロソディ制御を追加 | HTTP接続・SSE TTFT・ストリーム受信・Director判定・LeakGuard・TTS を 0.1ms 精度でリアルタイム可視化／API キー不要で GitHub Pages 上でもブラウザ内蔵 AI／デモ応答のシームレス体験を実現 |
| **v0.3** | Architecture | LLM にゲーム進行・判定・演技を丸投げすると、未開示情報のネタバレや評価ブレが発生し学習教材としての信頼性が保てない → 状態の正本と漏洩検査を決定論 Director＋LeakGuard に完全分離し、LLM は許可済み事実の範囲内での「演技」に専念。5段階の決定論 verify ゲートと、ゴールデンセット校正済みの 5 軸意味 EVAL を整備 | 全 11 案件・43 テストファイル・1,065 テストで構造・型・経路・意味整合を自動検証／66 経路の網羅再生（qa:paths）でソフトロック・不整合 0 件を継続保証 |
| **v0.2** | Learning | 単なる質問カード消化では、現場の合意形成（根回し・役員決裁での反論突破・やらないことの線引き）まで体感できなかった → 「共通質問カード＋案件特化カード」体系を確立し、証言ツリー・リカバリー分岐・仲間集め・決裁バトル・チェックポイントリトライを実装。製造・金融・小売・海運・不動産・通信・農業など 11 業種のシナリオを収録 | 全 11 案件を初期解放し、チュートリアルから実戦難関案件まで一貫した判断軸を学習可能に |
<!-- MILESTONES:END -->

---

## 設計資料・現在の制約

- **開発マイルストーン（詳細）**：[`docs/CHANGELOG.md`](docs/CHANGELOG.md)
- **設計判断（ADR）**：[`docs/adr/INDEX.md`](docs/adr/INDEX.md)
- **案件制作ルール**：[`docs/CONTENT_AUTHORING_RULES.md`](docs/CONTENT_AUTHORING_RULES.md)
- **開発ワークフロー**：[`docs/AI_DEV_WORKFLOW.md`](docs/AI_DEV_WORKFLOW.md)
- **現在の制約（意図的な割り切り）**：
  - AI実戦モードの合否・根拠照合・必須論点の正本はクライアント側の決定論 Director に完全統一しています（[ADR-0022](docs/adr/0022-client-director-single-source-of-truth.md)）。サーバーはクライアント確定結果と許可候補（`directorHints`）を受け取って自然な演技生成に専念します。
  - GitHub Pages（HTTPS）からローカルの `http://127.0.0.1:50021`（VOICEVOX）へ接続する場合はブラウザの混在コンテンツ／CORS 制限を受けるため、VOICEVOX 連携はローカル実行向けとし、公開版では Web Speech API へ自動フォールバックします。

<details>
<summary><strong>ディレクトリ構成を見る</strong></summary>

```text
src/
  components/   画面と演出（board / briefing / hearing / nemawashi / live / tutorial / common）
  engine/       ゲームロジック（聞き込み・仲間集め・決裁・AI実戦Director・VOICEVOX/プロソディ）
  telemetry/    ブラウザ完結の OpenTelemetry（OTLP/JSON）トレーサー
  routing/      GitHub Pages 対応ハッシュルーティング（#/・#/ai・#/ai/stage/N）
  data/         11案件データ（cases/）、AI実戦プリセット（liveMeetings/）、用語集、検証
  audio/        Web Audio API 合成SE・BGM
  store/        Zustand のゲーム状態と進行データ
server/         ローカルAI実戦モード用プロキシサーバー（localhost限定CORS）
scripts/        verify / qa:paths / check:semantic / eval:llm などの検証スクリプト
evals/          LLM-as-a-Judge 校正フィクスチャ・ベースラインハッシュ
docs/           軽量ADR（22本）、制作ルール、開発ワークフロー、デモ素材
```

</details>

---

## ライセンス

[MIT License](LICENSE)。無保証・無責任での提供です（利用は自己責任でお願いします）。
