# ADR-0008: 根回し＆社長ボス戦（提案書ビルダーと反論バトルの統合）

- ステータス: Accepted（`case01` で先行検証）
- 対象: `src/types/nemawashi.ts`, `src/engine/nemawashiEngine.ts`, `src/types/scenario.ts`, `src/data/cases/*/scenario.ts`

## 背景
- 提案書ビルダーで案を選び、その後の反論バトルで同じ根拠を再度問われる二度手間があり、2つの画面が分裂していた。
- 現実の提案は、決裁者の前に関係者へ個別に話を通す「根回し」で勝負が決まる。順番を間違えると協力が条件付きになる学びがなかった。
- ヒアリングで取りこぼした事実があると、後半が詰まる設計になりやすかった。

## 決定
- ヒアリング後の後半を「根回し → 社長ボス戦 → 因果振り返り＆10秒応用問題」に再編する。
- 根回し: 関係者3人を初回訪問する。再訪とパネル追加確認は共通の予備1手（`spareActionsLeft`）を消費する。
  結果は `allied` / `conditional` / `hold`。前提の味方（`preferredPriorAllyIds`）が先に必要な順番パズルを含む。
- 社長ボス戦: 経営大局3問（投資・実行・統治）。根拠は解放済みパネルとお墨付きを合わせて最大2枚。
  必要パネルとお墨付きが揃うと合体演出で最高評価になる。仲間ゼロでも、未確認事項を明示した調査・限定試行の着地なら前進できる。
- 結果は決裁（`approved` / `limited_pilot` / `investigation` / `hold`）とランクで返し、因果1点の振り返りと10秒応用問題で締める。
- 既存の `proposalChapters` / `objections` / `burnoutIfs` は残す。`CaseScenario.nemawashi` はオプショナル拡張とし、まず `case01` で検証する。
- エンジンは純粋関数のみ（乱数・時刻なし）。

## 採用しなかった案とその理由
- **既存の提案書ビルダーを直接改修**: 既存7案件と校正セットの前提が崩れる。
- **根回しの失敗でゲームオーバー**: 学びが止まる。`hold` でも予備手で回復できる形にした。
- **お墨付きを無制限に提示可能**: 根拠の取捨選択が消える。最大2枚に絞る。

## 影響範囲
- 他案件は `nemawashi` 未定義のまま動く。横展開は `case01` の検証後に別途判断する。
- UI統合（Phase 2以降）は本ADRの型とエンジンを前提にする。
- ADR番号について: 依頼書は 0004 としていたが、0004 は既存ADR（ヒアリングのぬるゲー防止ルール）が使用済みのため 0008 で採番した。

## 追記（2026-12-13）: 最終決裁会議への統合（案3）
- 根回し画面と社長ボス戦画面の分断をやめ、`phase: 'nemawashi'` を **全員同席の最終決裁会議** に統合した。`executive_boss` はリザルト専用（決裁スタンプ→因果1点→10秒応用問題）。
- 操作は「相手の反論語句をタップ → 手札（事実／お墨付き）を選ぶ → 使用前プレビュー → ぶつける」。的確なら軟化して勝負どころ3択（部長は `MeetingChoice` の best/ok/bad、社長は既存 `policies`）。ズレたら相手が自然に返し、コーチングを出す（手詰まりにしない）。
- 横槍: 社長の懸念に挑むとき、関連部長（`ExecutiveMeeting.blockerStakeholderId`）が反対のままだと割り込まれ、全面承認は条件付きに落ちる。味方のお墨付きカードをぶつけると合体技カットイン。
- 既存API（`visitStakeholder` / `answerExecutiveQuestion` 等）は `scripts/qa-paths.ts` のため維持。会議用は `playCardOnStakeholder` / `resolveStakeholderChoice` / `playCardOnExecutive` / `resolveExecutiveChoice` / `concludeMeeting` を追加。
- 手札UIは内部コード（`LM-01` 等）を出さず、`category` 別の役割バッジ＋`cardFaces` の短い見出しで表示する。

