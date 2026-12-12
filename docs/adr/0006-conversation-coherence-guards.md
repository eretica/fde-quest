# ADR-0006: 会話整合性ガード（認識合わせ非確定・反応優先順・炎上/反論の条件限定）

- ステータス: Accepted（2026-12-12）

## 背景
5軸EVALとプレイ監査で、(1) hinted への「認識合わせ」が専用 chain 無しでも汎用文で `unlocked` になり未聴取の数値・結論を先回り確定できる、(2) 高リスクカードが `unsafeReactions`/`badCardIds` の個別反応に届かず汎用文に吸われる、(3) 炎上IFが採用していない提案の物語になる、(4) 反論の成功セリフが提示していない根拠まで語る、が横断的に見つかった。

## 決定
- **E1**: `card_summarize` を hinted ターゲットに当て、専用 `chainReactions/reactions['card_summarize']` が無い場合は **hinted 維持**（+3、次の裏取りを促すコーチング）。確定は専用 chain 経由のみ。
- **E2/E3**: 根拠不足ハイリスクの評価順は「明示 `unsafeReactions[cardId]` → `badCardIds` かつ明示 `reactions[cardId]` → 汎用 unsafe」。汎用 unsafe の質問は「根拠不足のまま切り込む」文、コーチングは先に確認すべきパネル名を示す。
- **E4**: `badCardIds`/`default_miss` の汎用コーチングは、噛み合わなかった理由＋有効な視点（カード名）を示す。条件未達のグローバルカードは +2 の方向性共有に留める。
- **E5**: `validate.ts` で `grade:'bad'` の `replyExpression:'impressed'` をエラー化。
- `BurnoutIf.onlyIfOptionIds`: 指定した提案オプションを採用した時のみ炎上（採用していない設計の物語を防ぐ）。
- `DecisionObjection.mustIncludePanelIds`: 成功セリフの前提となる根拠を必須化（欠けると partial）。

## 採用しなかった案とその理由
- 全ターゲットへの summarize chain 必須化: 作成コストが高く、未聴取の確定を安全に書ける保証がない。汎用側を非確定にする方が構造的に安全。
- 成功セリフのパネル別分岐: 型・UIの改修が大きい。必須根拠の指定で十分に整合を取れる。

## 影響範囲
`src/engine/cardHearingEngine.ts` / `objectionEngine.ts` / `progression.ts`, `src/types/scenario.ts`, `src/data/validate.ts`, `src/data/cases/*/scenario.ts`。
