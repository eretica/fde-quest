# ADR-0007: 💡ひらめき派生 × 勝負どころの聞き方3択（ランダムドロー/スタンス撤去）

- ステータス: Accepted（2026-12-12）。ADR-0005 の A（手札ドロー・初手保証・リロール）と D（聞き方スタンス）を置き換える。

## 背景
ランダムドローは「欲しいカードが来ない」ストレスが大きく、リロール/スタンスは操作が増えるわりに学びが薄かった。一方で「どう聞くか」の言い回しこそFDEの核心なのに、カード選択だけでは差が出ない。

## 決定
- **手札常時オープン**: `inspireWhen` 未設定のカード（共通4＋案件Lv1特化2＝6枚）は開始時から `handCardIds`。使ったカードも手札に残る。山札/捨て札/リロール/`rngSeed`/`HearingStance` は廃止。
- **💡ひらめき派生**: `SkillCard.inspireWhen`（`anyPanelIds`=hinted以上 / `anyStatementIds`=追加証言出現 / `minTrust`、いずれかでOR、`hintLabel`）。持つカードは `reserveCardIds` に待機し、ターン結果（割り込み回答の信頼変化も含む）で条件達成の瞬間に手札へ。`HearingTurnOutcome.inspiredCardIds` / `InterruptResult.inspiredCardIds` に記録。**Lv2以上の特化カードは必須、Lv1特化は不可**（validate）。
- **デッキ枠**: Lv1〜5 = 6/7/8/9/10枚（`handSize` 廃止）。`PROGRESS_SCHEMA_VERSION=5`（旧セーブは初期化）。
- **聞き方3択**: `AmbiguousTarget.questionChoices[cardId]`=best/ok/bad。`HearingInput.questionChoiceId` を渡すと、utterance が `playerQuestion` になり、best=元の成功反応＋信頼+2（`trustDeltaOverride`優先、パネル進展時のみ）／ok=hinted止まり＋返答上書き(partial)／bad=解放なし・怒り/警戒・大幅減(miss)。認識合わせと根拠不足ハイリスク時は本来の反応を優先（言い回しのみ記録）。各案件3箇所（計15）。
- **二重カギカッコ根治**: UIが外側を「」で囲むため、データの `playerQuestion`/`utterance`/`exampleUtterance` の語句引用は『』に統一。`normalizeDialogueBody`/`wrapDialogueQuote`（`src/engine/dialogueQuote.ts`）で先頭「の文字列を二重に囲まないガード。validate が「始まりを禁止。
- **EVAL**: 探索は `questionChoices` を best で選択。全カード持ち込みで全特化カードが手札に飛び込むこと（ひらめき詰みゼロ）と、3択の信頼差(best>ok>bad)・解放段階を実エンジンで検証。

## 採用しなかった案とその理由
- ランダム要素の温存（ドロー＋ひらめき併用）: 運要素が残りEVALも「全シード証明」が必要になるため却下。
- 聞き方3択を全ターゲットに展開: 執筆コストが大きい。勝負どころ（核心・地雷）に絞り、他は従来のカード選択で成立させる。

## 影響範囲
`src/types/{card,scenario,engine,game}.ts`, `src/engine/{cardHearingEngine,dialogueQuote,index}.ts`, `src/store/useGameStore.ts`, `src/data/{levels,validate,eval}.ts`, `src/data/cases/*/{cards,scenario}.ts`。UI（`HearingScreen`/`BriefingDeckScreen`/`TurnResolutionModal`）は Step 1 では最小整合のみ。聞き方3択の選択UIとひらめき演出は Step 2。
