# FDEクエスト 〜フワフワ現場の要件発掘〜

顧客の「AIで〇〇したい」を、FDE（Forward Deployed Engineer）として現場で聞き込み、仲間を集め、決裁者に提案を通すまでを体験するカードゲーム型の学習教材です。

<p align="center">
  <img src="docs/assets/demo-hearing.gif" alt="聞き込みで質問カードを出し、返答と地雷が表示される。続いて仲間集めで事実カードを出し、相手が味方になるまでのプレイ映像" width="800">
</p>

**▶ [ブラウザで遊ぶ](https://eretica.github.io/fde-quest/)**

## 収録案件（全11件）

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

案件データは `src/data/cases/<id>/{cards.ts,scenario.ts,index.ts}` にまとまっています（CASE-01 = `case00_tutorial`、CASE-02〜11 = `case01`〜`case10_*`）。

## ゲームの流れ

| | フェーズ | やること |
|---|---|---|
| 1 | **聞き込み** | 依頼者の曖昧な言葉を手札の質問カードで深掘りし、要件と地雷を発掘する |
| 2 | **仲間集め** | 関係者それぞれの懸念に、聞き込みで集めた事実カードで答えて味方を増やす |
| 3 | **決裁バトル** | 決裁者の懸念に事実カードと味方の助け舟で答え、提案を通す。危うい案は念押しされる |
| ✓ | **リザルト** | 総合ランクと4軸評価、その後のプロジェクトの行方を振り返る |

<p align="center">
  <img src="docs/assets/demo-boss.gif" alt="決裁バトルからリザルトまでのプレイ映像" width="640">
</p>

カードモードのほかに、LLM を相手役にした「AI実戦モード（ライブ商談）」があります。課題把握と検証設計の2ステージで、確認すべき6項目（KPI・成功基準・期日と範囲・データと権限・審査と決裁者・運用と本番移行）を聞き出します（ADR-0020）。

カードの投擲、表情が変わる立ち絵（SVG描画）、カットインやスタンプなどの演出は framer-motion で、SE と BGM は Web Audio API で合成しています。専門用語にはホバーで解説が出ます。

## 始め方

Node.js 20 以上を推奨します。

```bash
npm install
npm run dev      # 開発サーバー（Vite）
npm run build    # 本番ビルド（dist/）
npm run preview  # ビルド結果の確認
```

進行状況はブラウザの localStorage に保存されます。

**技術スタック**: React 19 / TypeScript / Vite / Tailwind CSS / Zustand / framer-motion / Zod / Vitest

## 品質ゲート

| コマンド | 内容 |
|---|---|
| `npm run verify` | 決定論の5段階チェック（構造 / 型 / テスト / 実エンジンでの探索EVAL / ビルド） |
| `npm run qa:paths` | 代表的なプレイ経路と危険案の念押しを、実際のゲームロジックで再生して確認 |
| `npm run check:semantic` | 台詞と採点の整合性を機械的に検査 |
| `npm run eval:llm -- --case <id>` | （任意）LLM を審査員にした会話品質の採点。ローカルに Claude Code / Codex CLI が必要 |

開発の進め方や設計判断は [`docs/`](docs/) にあります（[`docs/adr/INDEX.md`](docs/adr/INDEX.md)、[`docs/CONTENT_AUTHORING_RULES.md`](docs/CONTENT_AUTHORING_RULES.md)、[`docs/AI_DEV_WORKFLOW.md`](docs/AI_DEV_WORKFLOW.md)）。

## ディレクトリ構成

```
src/
  components/   画面と演出（board / briefing / hearing / nemawashi / tutorial / common …）
  engine/       ゲームロジック（聞き込み・仲間集め・決裁の判定、採点、成長）
  data/         案件データ（cases/）、用語集、検証
  audio/        Web Audio の合成SE・BGM
  store/        Zustand のゲーム状態と進行データ
scripts/        verify・qa・eval などの検証スクリプト
evals/          LLM審査の校正データ
docs/           設計判断（ADR）、制作ルール、開発ワークフロー
```

## ライセンス

[MIT License](LICENSE)。無保証・無責任での提供です（利用は自己責任でお願いします）。
