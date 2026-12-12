# ADR-0005: 手札ドロー制とヒアリングの変化球（A/B/C/D）

- Status: Accepted (2026-12-12)

## 背景
全デッキを常時使えるため毎ターンの選択が単調で、案件10枚プールから厳選する意味も薄かった。

## 決定
- デッキ枠 Lv1=5→Lv5=8、毎ターン手札4〜5枚（`LEVEL_RULES.handSize`）。山札尽きは捨て札リシャッフル。決定論シード(`rngSeed`)
- 初手は初期発言に有効なカードを最低2枚保証（`collectOpeningEffectiveCardIds`。根拠必須ハイリスク・認識合わせ・条件付きは除外）。無料リロール2回（AP0）
- 🔥今が聞きどき: 直前に新hinted/新証言になったターゲットが次ターン限定で点灯。有効ヒットで信頼+5・AP+1（合計apRefund<=apCost）
- スタンス: empathy(失敗半減/現場・PM・スポンサーに+3) / logical(補正なし) / direct(成功+4,経営層+6/失敗-4)
- 突発ムチャぶり: 全案件必須、3択(best/ok/bad)。`triggerAfterTurn`以降の最初の機会(AP・信頼が残る時)に1回。解決まで`canPlayHearingCard`は不可

## 採用しなかった案
- 手札制約をUIのみで実装: EVALが実プレイ可能性を証明できないため不採用（探索も手札＋リロール制約で実施）
- 初手保証にハイリスクカードを含める: 根拠なしだと-25級の事故になるため除外

## 影響範囲
`src/engine/cardHearingEngine.ts`, `src/types/{game,engine,scenario}.ts`, `src/store/*`, `src/data/{eval,validate,levels}.ts`, `src/data/cases/*/scenario.ts`
