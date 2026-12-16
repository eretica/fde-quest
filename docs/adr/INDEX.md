# ADR インデックス（軽量ADR）

> **全ADRを一括で読まないこと。自分が変更するファイルパスに一致するADRだけ読むこと。**
> 新規ADRは判断が割れた重要な設計変更のみ。各30〜45行、`背景 / 決定 / 採用しなかった案とその理由 / 影響範囲` の形式。

| ID | タイトル | ステータス | 適用対象パス (glob) | 1行サマリー |
|---|---|---|---|---|
| [0001](0001-local-cli-delegation.md) | ローカルCLI委譲（AGY内Claudeを使わない） | Accepted | `scripts/**`, `docs/AI_DEV_WORKFLOW.md` | 実装・監査はローカル契約のClaude Code/Codexへ委譲し、Geminiは采配に集中する |
| [0002](0002-case-scoped-cards.md) | 案件スコープのカード設計 | Accepted | `src/data/cases/**`, `src/data/commonCards.ts`, `src/store/useProgressStore.ts` | 共通14枚を廃止し「共通4枚＋案件特化カード＋案件別デッキ」にする |
| [0003](0003-proposal-no-spoiler-answer.md) | 提案書ビルダーの答えバレ撤廃 | Accepted | `src/components/proposal/**`, `src/engine/proposalEvaluator.ts`, `src/data/cases/*/scenario.ts` | 星・正解ラベル・ロック・事前シナジー表示をやめ、事実照合＆トレードオフ推理にする |
| [0004](0004-anti-cheese-hearing-rules.md) | ヒアリングのぬるゲー防止ルール | Accepted | `src/engine/cardHearingEngine.ts`, `src/data/commonCards.ts` | 認識合わせの開幕ぶっぱ/連打と「具体的には？」連続使用にペナルティを課す |
| [0005](0005-hand-draw-and-hearing-twists.md) | 手札ドロー制とヒアリングの変化球 | Accepted | `src/engine/cardHearingEngine.ts`, `src/types/**`, `src/store/**`, `src/data/eval.ts` | 手札4〜5枚・初手保証・リロール・今が聞きどき・スタンス・突発イベントを導入（ドロー・リロール・スタンスは0007で撤去） |
| [0006](0006-conversation-coherence-guards.md) | 会話整合性ガード | Accepted | `src/engine/**`, `src/types/scenario.ts`, `src/data/validate.ts`, `src/data/cases/*/scenario.ts` | 認識合わせの未聴取確定を廃止し、反応優先順・炎上/反論の条件限定で会話と結果を整合させる |
| [0007](0007-inspire-and-question-choices.md) | 💡ひらめき派生 × 聞き方3択 | Accepted | `src/engine/cardHearingEngine.ts`, `src/types/**`, `src/data/cases/*/{cards,scenario}.ts`, `src/data/{validate,eval,levels}.ts` | ランダムドロー/スタンス/リロールを廃止し、手札常時オープン＋条件達成で特化カードがひらめく。勝負どころは best/ok/bad の聞き方3択 |
| [0009](0009-fact-tracking-and-meeting-scoring.md) | 聞き取り事実の追跡と決裁会議の評価整合 | Accepted | `src/engine/{cardHearingEngine,nemawashiEngine}.ts`, `src/types/**`, `src/data/cases/case00_tutorial/scenario.ts` | チェインを聞き取り済み事実で判定し、決裁・ランクを承認範囲と主要パネル発掘率で決める |
| [0010](0010-fact-or-plan-words.md) | 光るワードを「本当に？（事実）／どうするの？（提案）」に分ける | **Deprecated** | `src/components/nemawashi/**`, `src/data/cases/case00_tutorial/scenario.ts` | 2026-12-15 廃止。2種類の分岐でかえって迷うため、一本道（ワード→事実カード→3択）＋見出し「①事実を示す／②進め方を提案する」に戻した |
| [0008](0008-nemawashi-and-executive-battle.md) | 根回し＆社長ボス戦 | Accepted | `src/types/nemawashi.ts`, `src/engine/nemawashiEngine.ts`, `src/data/cases/case01/scenario.ts` | 提案書ビルダーと反論バトルを、根回し（3人＋予備1手）→社長大局3問→因果振り返りに統合し、まず case01 で検証する |
| [0011](0011-question-creates-work.md) | 質問すると相手に仕事が発生する（試作） | Proposed | `src/types/workload.ts`, `src/engine/workloadEngine.ts`, `src/engine/nemawashiEngine.ts`, `src/data/cases/case01/scenario.ts`, `src/components/hearing/Work*.tsx` | 精度の高い調査は誰かの予定をずらす。代償を事前に見せ、結果を仲間集め・決裁・振り返りへ時間差で返す（case01 のみ） |
| [0012](0012-premise-aware-objections-and-hand-aware-coaching.md) | 反論は採用案を前提に判定し、コーチングは手札とレベルに合わせる | Accepted | `src/engine/{objectionEngine,cardHearingEngine,coachingHand,nemawashiEngine}.ts`, `src/types/scenario.ts`, `src/data/validate.ts`, `src/data/cases/*/scenario.ts` | 反論に premiseChapters を必須化し危険案は perfect 不可。確定済みへの重ね聞きは短い返答、手札にないカード名は表示時に外し、レベル未解放の相手は「レベルが上がると本音を聞ける」と振り返る |
| [0013](0013-deterministic-semantic-checks.md) | LLM Judge の前段に決定論の意味整合検査を置く | Accepted | `src/data/semantic/**`, `scripts/check-semantic*`, `src/engine/__tests__/semanticChecks.test.ts` | 反論×許容提案・採点不変条件・登場者・メタ語・未聴取数値を検証時だけ機械検査（FAIL=明確な矛盾、他はWARN、検査対象率を表示、既知はallowlist）。verify の[3/5]テストで実行 |
| [0014](0014-direct-hand-play-in-meetings.md) | 仲間集め・決裁バトルは語句を選ばず、手札から直接カードを出す | Accepted | `src/components/nemawashi/**`, `src/engine/nemawashiEngine.ts`, `src/store/useGameStore.ts` | 光るワード選択を廃止。手札＝全語句の候補の和集合を最初から配り、出したカードが刺さる未解決の語句をエンジンが自動判定（hit/miss条件は従来と同一）。カード面に「わかったこと／言えること」を表示 |
| [0015](0015-two-hook-stakeholders.md) | 仲間集めで下線が2つある相手は、両方に当ててはじめて軟化する | Accepted | `src/engine/nemawashiEngine.ts`, `src/types/nemawashi.ts`, `src/components/nemawashi/**`, `src/data/cases/{case00_tutorial,case01}/scenario.ts`, `scripts/qa-paths.ts` | 下線2つの相手は1つ目で相手が残りの懸念を切り出し（followUp）、手札が入れ替わり、両方で軟化。下線2つは各案件の一部の相手だけ。決裁バトルは対象外 |
| [0016](0016-level-cosmetic-only.md) | レベルは称号・成長記録だけにし、カード解放と持ち込みデッキ枠を廃止する | Accepted | `src/data/{levels,validate,eval}.ts`, `src/data/cases/index.ts`, `src/store/{useProgressStore,useGameStore}.ts`, `src/engine/{progression,coachingHand}.ts`, `src/components/{briefing,board,result,common}/**` | 案件の全カードを持ち込み、`inspireWhen` の有無で初期手札かひらめき待機かを決める。`unlockLevel`/`deckCapacity` は deprecated で未使用。旧セーブは EXP・記録を保ったまま復元する |
