# ADR-0010: 光るワードを「🔍本当に？（事実）／🧭どうするの？（提案）」に分け、操作を1種類にそろえる

- ステータス: Accepted（`case00_tutorial` で先行適用。他案件は従来方式のまま）
- 対象: `src/types/nemawashi.ts`, `src/engine/nemawashiEngine.ts`, `src/store/useGameStore.ts`, `src/components/nemawashi/{NemawashiScreen,AllyHand}.tsx`, `src/data/cases/case00_tutorial/scenario.ts`, `scripts/qa-paths.ts`

## 背景
- プレイヤーが「相手の言葉に、根拠（事実）を出すのか、意見（提案）を出すのか分からない」と困っていた。
- 光るワードは全部同じ見た目で、事実カードを当てたあとの3択だけが別部品だった（操作が2種類）。
- 「誰が責任を取る」に事実カード（機密PDF混在）が正解になるなど、事実だけでは答えにならない問いが事実側に混ざっていた。

## 決定
- `MeetingHook.kind?: 'fact' | 'plan'` を追加（任意）。plan を1つでも持つ会議だけが新方式になる。
  - 🔍 本当に？（青・虫眼鏡）→ 手札に事実カード（聞き込みで掘ったパネル。お墨付きは並べない）
  - 🧭 どうするの？（黄・方位磁針）→ 手札に提案カード（部長は `choices`、決裁者は `policies` をそのまま）
- 2段階は維持: 🔍が刺さって軟化するまで🧭は🔒（押すと理由だけ出る）。そろったら🧭を押す→提案カード→ぶつける。
  判定は従来の `resolveStakeholderChoice` / `resolveExecutiveChoice` をそのまま使い、味方・決裁・ランクの意味は変えない。
- エンジンに `playProposalOnStakeholder` / `playProposalOnExecutive` / `getMeetingProposalIds` / `meetingUsesProposalHand` を追加。
  🧭ワードへの事実カード、🔍ワードへの提案は拒否する。合意した🧭ワードは `hitHookIds` に入り「合意済み」表示になる。
- 色だけに頼らず、ワード内にアイコン＋「本当に？／どうするの？」ラベル、凡例、手札上部の台詞プレビュー、次の一手の案内を常時出す。
- 提案カードの短い見出しは `MeetingChoice.cardHeadline` / `ExecutivePolicyOption.cardHeadline`（任意・全角20字以内）。
- case00 の全ワードを「事実で確かめられるか／進め方を決めないと答えにならないか」で点検し、各会議を🔍1〜2＋🧭1に再構成した
  （「誰が責任を取る」「全社員に見えてしまいます」「マニュアルの更新や答えられない質問」「どういう段取りで間に合わせるのか」を🧭に）。

## 採用しなかった案とその理由
- **🧭を最初から押せるようにする**: 事実で状況をそろえる→進め方を決める、の学びが崩れる。
- **決裁者の追及文の中に🧭ワードを置く**: 部長と決裁者で操作位置がずれる。🧭は常に相手の最初の発言に置く。
- **全案件へ一括適用**: case01 は別担当が改修中。任意フィールドで案件ごとに段階導入する。

## 影響範囲
- kind 未指定の案件（case01 など）は従来の「ワード→事実カード→3択」のまま。`chooseStakeholderPolicy` / `chooseExecutivePolicy` は `hookId` 省略時に従来動作。
- `scripts/qa-paths.ts` は新方式の会議に「🔍に刺さる事実パネルがある／🧭に出せる提案がある」構造チェックを追加。
