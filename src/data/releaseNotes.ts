export interface ReleaseMilestone {
  version: string;
  date: string;
  title: string;
  category: 'Performance / AI' | 'Observability / Harness' | 'UX / Mobile' | 'Learning / Content' | 'Architecture';
  tone: 'mint' | 'sky' | 'yellow' | 'lavender' | 'coral';
  problem: string;
  solution: string;
  impact: string[];
}

export const APP_VERSION = 'v0.7';

/**
 * 職務経歴・ポートフォリオ観点で「課題 → 設計判断と実装 → 定量効果」を整理した技術マイルストーン
 */
export const RELEASE_MILESTONES: readonly ReleaseMilestone[] = [
  {
    version: 'v0.7',
    date: '2026-12-23',
    title: '入室プリウォーム・PC常時メンター囁き（非同期AI提案）・AI詳細総評・ドキュメントハーネス',
    category: 'Performance / AI',
    tone: 'sky',
    problem:
      'ターン1のみセッション初期化で遅延が残り、メンター囁きはボード下部に隠れて見づらく、最終総評も決定論のみだった。また静的ホスティング時の404/405やドキュメント陳腐化リスクも残っていた。',
    solution:
      '入室時プリウォーム（ローカルLLM `/session-init`＋ブラウザ内蔵AI `initialPrompts` 修正）を導入。PC広幅（xl以上）は4カラム化して右端に「💡 メンター囁き」を常時表示し、メイン応答をブロックしない独立非同期エンドポイントで具体的質問提案（`/mentor-hint`）と会話ログ全体のAI詳細総評（`/review-feedback`＋Chrome内蔵AI対応）を実装。さらに `isLocalServerHost()` で静的ホストの API/VOICEVOX 呼び出しを完全抑止し、`releaseNotes.ts` 単一ソース同期＋参照パス/鮮度検証ハーネス（`docs:sync` / `docs:check`）を整備。',
    impact: [
      '入室プリウォーム後のターン1 TTFT: 537ms（完了 1,105ms）／ブラウザ内蔵AIの初回初期化待ちを解消',
      'GitHub Pages 公開時の /api/* 404・405 および VOICEVOX 接続拒否エラーを 0 件化',
      '全 44 テストファイル・1,070 テスト PASS＋ドキュメント SSOT 同期＆リンク切れ検知を verify へ統合',
    ],
  },
  {
    version: 'v0.6',
    date: '2026-12-23',
    title: 'AI応答レイテンシの 4 段階最適化・差分セッション・詳細 OTel・学習ループ拡張',
    category: 'Performance / AI',
    tone: 'mint',
    problem:
      'ローカル CLI 経由の AI 対話が 1 ターン 9〜14 秒かかり会話テンポを損ねていたほか、11 案件データ（1.88MB）が一括バンドルされ初回ロードが重かった。',
    solution:
      'OTel 実測でボトルネックを特定し、①モデル軽量化＋極小JSON、②ハイブリッド分類による 2回直列→1回化、③stream-json 常駐ワーカー＋商談単位の差分セッション（ステージ切替・クリア時は完全リセット）、④JSON非破壊の SSE ストリーミング＋1文目先行 TTS を実装。あわせて 11 案件の動的 import() 分割、What-If 1ターンやり直し、FDE 5軸診断＆30秒弱点ドリルを追加。',
    impact: [
      '通常発話 TTFT: 9.8〜14.3秒 → 0.57〜1.22秒（差分セッション時・最大 11 倍高速化）',
      '10 ターン A/B 比較: JSON成功率 10/10・漏洩 0件・平均文字数 138字完全一致（品質劣化ゼロ）',
      '初回バンドル: cases-data 1,882kB → 0kB（案件選択時 ~40kB gzip 動的ロード、500kB超え警告ゼロ）',
    ],
  },
  {
    version: 'v0.5',
    date: '2026-12-22',
    title: 'スマートフォン完全対応（iPhone SE 375px）＆ AI実戦モード UX 刷新',
    category: 'UX / Mobile',
    tone: 'sky',
    problem:
      'PC 前提の 3 ペイン構成でスマホ表示が縦長・スクロール過多になり、AI モードの締めフェーズやホワイトボードもカードモードとデザイン乖離していた。',
    solution:
      '100dvh 固定シェル（GameStageShell）・ボトムシート・ResponsiveDisclosure を共通基盤化し全画面を 375px 対応。AI モードに自然な話し言葉台本＋疎通回帰テスト、3択の「最後のひと押し確認」、会話総評、カードモード統一のマスキングテープ付箋ボードを導入。',
    impact: [
      'Playwright 実機サイズ検証（375x667 / 390x844 / 1280x720）で全主要画面の横はみ出し 0px',
      'スマホ縦スクロール量を大幅圧縮（タイトル 7,130px → 2,143px、ブリーフィング 5,370px → 897px）',
      '全 3 ステージのお手本台本で空振りゼロ・地雷ゼロ・クリア保証の回帰テストを常設',
    ],
  },
  {
    version: 'v0.4',
    date: '2026-12-21',
    title: 'OpenTelemetry ライブ計装・決定論 VOICEVOX 音声・ブラウザ内蔵 AI 対応',
    category: 'Observability / Harness',
    tone: 'lavender',
    problem:
      'AI の判断根拠や遅延箇所がブラックボックスになりやすく、静的ホスティング（GitHub Pages）だけでは AI 対話を体験しづらかった。',
    solution:
      'ブラウザ完結の OTel トレーサーと下部常時ドック（タイムライン／3層ハーネス解剖／デバッグログ）を実装。Chrome Built-in AI（Prompt API）のセッション clone 再利用＆5タブ導入ガイド、VOICEVOX/WebSpeech 決定論プロソディ制御を追加。',
    impact: [
      'HTTP接続・SSE TTFT・ストリーム受信・Director判定・LeakGuard・TTS を 0.1ms 精度でリアルタイム可視化',
      'API キー不要で GitHub Pages 上でもブラウザ内蔵 AI／デモ応答のシームレス体験を実現',
    ],
  },
  {
    version: 'v0.3',
    date: '2026-12-18',
    title: '3 層ハーネス分離（ADR-0022）＆ 5 軸 LLM-as-a-Judge 品質パイプライン',
    category: 'Architecture',
    tone: 'yellow',
    problem:
      'LLM にゲーム進行・判定・演技を丸投げすると、未開示情報のネタバレや評価ブレが発生し学習教材としての信頼性が保てない。',
    solution:
      '状態の正本と漏洩検査を決定論 Director＋LeakGuard に完全分離し、LLM は許可済み事実の範囲内での「演技」に専念。5段階の決定論 verify ゲートと、ゴールデンセット校正済みの 5 軸意味 EVAL を整備。',
    impact: [
      '全 11 案件・43 テストファイル・1,065 テストで構造・型・経路・意味整合を自動検証',
      '66 経路の網羅再生（qa:paths）でソフトロック・不整合 0 件を継続保証',
    ],
  },
  {
    version: 'v0.2',
    date: '2026-12-14',
    title: 'FDE 基本 4 フェーズ（聞き込み→仲間集め→決裁バトル→リザルト）＆ 11 案件拡充',
    category: 'Learning / Content',
    tone: 'coral',
    problem:
      '単なる質問カード消化では、現場の合意形成（根回し・役員決裁での反論突破・やらないことの線引き）まで体感できなかった。',
    solution:
      '「共通質問カード＋案件特化カード」体系を確立し、証言ツリー・リカバリー分岐・仲間集め・決裁バトル・チェックポイントリトライを実装。製造・金融・小売・海運・不動産・通信・農業など 11 業種のシナリオを収録。',
    impact: [
      '全 11 案件を初期解放し、チュートリアルから実戦難関案件まで一貫した判断軸を学習可能に',
    ],
  },
] as const;
