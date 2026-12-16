# ADR-0018: 聞き込みの結果を仲間集めへ引き継ぐ（納得済みの相手は条件付き賛成から、解決済みの懸念は蒸し返さない）

- ステータス: Accepted（2026-12-16）
- 対象: `src/engine/nemawashiContinuity.ts`, `src/engine/nemawashiEngine.ts`, `src/types/{nemawashi,game}.ts`, `src/store/useGameStore.ts`, `src/components/nemawashi/NemawashiScreen.tsx`, `src/data/cases/*/scenario.ts`, `scripts/qa-paths.ts`

## 背景
聞き込みで信頼100・事実も確かめ合った相手が、仲間集めでは毎回「😠反対」から始まり、解決済みの懸念を言い直していた。一方、初期値を `stakeholderStates.conditional` に入れると、`commitStakeholderOutcome` が降格しないため、後で悪い案を出しても条件付きのまま残る。

## 決定
- 3層に分ける。関係性（信頼・人物別の関係悪化）／論点の状態（解決済みの語句）／正式な協力合意（従来どおり会議の3択で獲得）。引き継ぎは前の2層だけを動かす。
- `proceedToProposal()` が `buildHearingCarryover(hearing)`（信頼・攻略済みターゲット・人物別の関係悪化）を `createInitialNemawashiState` の第4引数に渡し、相手ごとの `stakeholderEntries` を会議開始時に確定する。`qa-paths` の従来評価側・`runMeetingReplay` も同じ入力で初期化する。
- 冒頭の態度: 未修復の関係悪化（同じ相手への好反応で修復。別人や全体信頼では消えない。割り込みも記録）→反対／信頼60%以上＋本人の発言を攻略＋協力に要るパネルと手放す語句の根拠が確定＋案件の `continuity` あり→条件付き賛成／それ以外で信頼・パネルがそろう（本人と話していない・新メンバー）→未判断／他→反対。
- 条件付き賛成の相手は `continuity.settledHookIds` を手放し、`nextConcern`（前の事実を覚えている台詞＋担当・範囲・責任の語句）から話す。語句が残らなければ新しい懸念を足さず協力条件の3択から始める（全面協力に届かなければ予備の1手で3択をやり直せる）。次の懸念に答える事実が手元にない場合は元の懸念のまま（詰み防止）。
- 初期発言・手札・判定・返答生成は `getActiveStakeholderMeeting()` で同じ懸念を見る。解決済みの語句は `stakeholderEntries` に保持し、再挑戦でも戻さない。
- 横槍・助け舟・味方数・お墨付き・合意は正式な協力（`getMeetingStance` / `stakeholderStates`）のみで判定。初期賛同は表示（`ENTRY_BADGE`・表情）だけ。必要パネル・予算期限上限・危険案上限・`preferredPriorAllyIds` は従来どおり。
- 新メンバーは「既存人物では約束できない合意権限」がある案件だけ: CASE-03 法務（技術説明と利用可否の合意を分ける）、CASE-08 現地代理店（社外の書類運用）。懸念1つ・既存パネルで答えられる範囲、新パネルは作らない。役割分離が学習目標のため両案件は4人、ほかは従来の人数。

## 採用しなかった案とその理由
- 初期値を `stakeholderStates.conditional` にする: 降格しないため悪手でも条件付きが残り、味方数・助け舟にも波及する。
- 新しい懸念を必ず1つ発生させる: 全部解決済みの相手に作為的な論点を足すことになる。
- 解決済みの判定を台詞やタグから推測: `landmine_hit` は発掘成功にも付くため誤判定する。案件側で `settledHookIds` を明示する。

## 影響範囲
- 引き継ぎなし（旧状態）は `stakeholderEntries` 未設定で従来と同一。`qa:paths` は全48経路PASS、全案件の最適経路はS（CASE-03/08 は4人化で点数が数点動くがランク不変）。
- テスト: `src/engine/__tests__/hearingCarryover.test.ts`。
