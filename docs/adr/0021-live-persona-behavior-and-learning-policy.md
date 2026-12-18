# ADR-0021: AI実戦モードの人格の振る舞いと学習支援をデータ駆動にする

- ステータス: Accepted（2026-12-18）
- 対象: `src/types/liveMeeting.ts`, `src/engine/{liveMeetingPolicy,liveMeetingDirector,liveMeetingClient,browserAiClient}.ts`, `src/data/liveMeetings/**`（`presets.json` を含む）, `src/components/live/LiveMeetingScreen.tsx`, `server/aiHearingServer.mjs`

## 背景
ステージ1（`meeting00_hr_onboarding`）のチュートリアル挙動は、ID の直書き（`isTutorialScenario`／`TUTORIAL_SCENARIO_IDS`、サーバー側の `lmIsTutorial`／`LM_TUTORIAL_IDS`、`difficulty===1`）で分岐していた。この分岐が Director・サーバー・ブラウザAI・画面の4か所に散らばっていた。人事案件専用の文面（F-01 などに結び付いたフック・主導文・分類の手がかり）もコードに埋まっていた。今後はペルソナごとに「優しい／無能／有能／専門用語好き」などを作り分けるので、この形では拡張できない。サーバーの演技とクライアントの決定論の判定がずれたとき（許可した事実が違う、開示したのに台詞で語られない）の防御も無かった。

## 決定
- **2軸に分けて独立させる**。`persona.behavior`（演技・誘導。採点には効かない）は `leadsWhenLost`／`hookStyle`／`jargonAffinity`／`answerStyle` を持つ。`scenario.learning`（判定の寛容さ・信頼度。決定論）は `classification`／`vagueQuestionPenalty`／`trustGain` を持つ。指定はどちらも `{ preset, overrides? }`。
- **プリセット表の単一情報源は `src/data/liveMeetings/presets.json`**。汎用文・迷い／丸投げの正規表現・プロンプトの文面もここに置く。TS は import し、サーバーは fs で読む。解決順は 既定 → プリセット → 案件 overrides。不正値は `console.warn` を出して既定へ戻す。検証用に `listPolicyProblems` を用意し、テストで全シナリオを確認する。
- **案件固有の文面は `scenario.guidance`** に置く（badge／topicGuide／navigationReply／wrapUpLead／事実ID別の hooks・leads／broadCues）。無い場合、コードは presets.json の汎用文（霧ヒントの差し込み）を使う。
- 判定は ID ではなく解決後の値で決める。丸投げ案内と主導文は `leadsWhenLost`、フックは `hookStyle`（explicit=デモ応答にも付ける／subtle=LLM に任せる）、分類の緩和は `classification=broad`、丸投げの減点は `vagueQuestionPenalty`、前進なしの加点は `trustGain` で決める。
- デモ応答の台詞の加工は画面から `liveMeetingClient.applyOfflinePersonaGuidance` に移す。画面は完成した台詞を表示するだけにする。
- **整合防御**。(1) サーバーの `allowedFactIds` にクライアント判定で未許可の事実が含まれていたら、サーバーの台詞と囁きを捨てて決定論の応答にする。(2) 今回開示した事実をサーバーの台詞が語っていなければ、`spokenLine ?? content` を補う。照合は連続8文字一致・単位付きの数字・キーワード2語のどれかで行い、重複を避ける。サーバーが許可していなかった事実は必ず補う。(3) リキャップでサーバーの返答を採用しないときは、講評も決定論の `buildOfflineRecapComment` にする。

## 採用しなかった案とその理由
- 1つのフラグ（`isTutorial` / `difficulty`）で切り替える案: 「優しいが支援なし」「厳しいが案内あり」を表せない。
- プリセットを TS とサーバーに別々に書く案: ずれの原因になる。JSON を共有する。
- サーバーで TS を実行する／ビルドする案: 起動手順が増える。解決ロジックは数十行の最小ミラーにとどめる。
- 演技 LLM の語り漏れを LLM で判定する案: 非決定でコストもかかる。簡易照合で十分とした。

## 影響範囲
- ステージ1・2の挙動は `personaRegression.test.ts` で固定し、変わっていない。ステージ2の演技プロンプトにだけ、standard（`answerStyle: tentative`）の留保の1行が新たに入る。
- 新しいペルソナは presets.json にプリセットを1つ足し、案件で `behavior` / `learning` / `guidance` を指定すれば作れる。
- サーバー側の根拠照合・必須論点は引き続き未実装（ADR-0020）。合否はクライアントが正本。
