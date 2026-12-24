import type { GlossaryEntry } from '@/types';
import { DOMAIN_GLOSSARY_ENTRIES } from './glossaryDomain';

/**
 * FDEクエスト 専門用語ホバー解説辞書（基本語。案件の業界用語は glossaryDomain.ts）
 * - PC: ホバー／フォーカス、モバイル: タップで表示
 * - 平易なひとこと定義（shortDef）＋ FDE現場のワンポイント（fdeTip）
 */
const BASE_GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // ============================================
  // FDE・推進系（fde）
  // ============================================
  {
    id: 'term_fde',
    term: 'FDE',
    reading: 'エフディーイー',
    category: 'fde',
    shortDef:
      'Forward Deployed Engineer。顧客の現場に入り込み、曖昧な課題の言語化からMVP開発・本番定着まで一気通貫で突破するエンジニア。',
    fdeTip:
      '「言われたものを作る」のではなく、現場の制約と真の課題を暴いて小さく価値を証明するのが腕の見せ所。',
  },
  {
    id: 'term_mvp',
    term: 'MVP',
    reading: 'エムブイピー',
    category: 'fde',
    shortDef:
      'Minimum Viable Product。価値を検証できる最小限の動くプロダクト。完璧を目指さず最速で現場へ届ける第一歩。',
    fdeTip:
      '「機能が少ない試作品」ではなく「現場の1つの痛みを確実に解決する最小構成」として切るのがコツ。',
  },
  {
    id: 'term_poc_graveyard',
    term: 'PoCの墓場',
    reading: 'ピーオーシーのはかば',
    category: 'fde',
    shortDef:
      '検証デモ（PoC）までは大好評だったのに、本番の権限・連携・運用オーナーが決まらずお蔵入りになってしまう現象。',
    fdeTip:
      '初週から「本番移行の承認ゲート」と「運用責任者」を握らないと、どんな高精度デモも墓場行きになる。',
  },
  {
    id: 'term_poc',
    term: 'PoC',
    reading: 'ピーオーシー',
    category: 'fde',
    shortDef:
      'Proof of Concept（概念実証）。本格導入の前に「本当に技術的に動くか・効果が出るか」を小さく試す検証プロジェクト。',
    fdeTip:
      '着手前に「何％改善したら本番へ進むか（Go/No-Go基準）」を握らないと終わらない無限PoCに陥る。',
  },
  {
    id: 'term_scope',
    term: 'スコープ',
    category: 'fde',
    shortDef:
      '今回のプロジェクトで「やること」と「あえてやらないこと」の境界線・対象範囲のこと。',
    fdeTip:
      '優秀なFDEほど「今回はやらないこと（例：古いスキャンPDFの変換）」を明確に合意して期限内に勝つ。',
  },
  {
    id: 'term_bottleneck',
    term: 'ボトルネック',
    category: 'fde',
    shortDef:
      '業務全体のスピードや成果を一番詰まらせている「最大のネック箇所」。瓶の首のように流れを狭めている工程。',
    fdeTip:
      'ボトルネック以外をどれだけAIで高速化しても全体の成果は動かない。まず現場の1日を辿って真因を特定しよう。',
  },
  {
    id: 'term_zokujinka',
    term: '属人化',
    reading: 'ぞくじんか',
    category: 'fde',
    shortDef:
      '特定のベテラン担当者しか仕事のやり方や判断基準を知らず、他の人が代わりに対応できない状態。',
    fdeTip:
      'ベテランのノウハウをいきなり奪おうとすると反発される。本人の面倒な作業を助ける設計で味方につけよう。',
  },
  {
    id: 'term_leadtime',
    term: 'リードタイム',
    category: 'fde',
    shortDef:
      '依頼や申請が始まってから完了・承認されるまでにかかる合計の所要時間・待機期間。',
    fdeTip:
      '開発期間だけでなく「情シスセキュリティ審査6週間」のような承認リードタイムを見落とすと納期が破綻する。',
  },

  // ============================================
  // AI・LLM系（ai）
  // ============================================
  {
    id: 'term_genai',
    term: '生成AI',
    reading: 'せいせいエーアイ',
    category: 'ai',
    shortDef:
      '文章・要約・コード・画像などを新しく生成できるAIの総称。自然な言葉の理解や非構造データの整理が得意。',
    fdeTip:
      '「万能の魔法」ではない。厳密な金額計算や100%の正確性が要る処理は従来ロジックと役割分担すべき。',
  },
  {
    id: 'term_llm',
    term: 'LLM',
    reading: 'エルエルエム',
    category: 'ai',
    shortDef:
      'Large Language Model（大規模言語モデル）。膨大なテキストから言語パターンを学習した生成AIの中核エンジン。',
    fdeTip:
      '確率的に文章を紡ぐ仕組み上、厳密な四則演算や最新社内ルールだけの判断を丸投げすると誤答リスクが高い。',
  },
  {
    id: 'term_rag',
    term: 'RAG',
    aliases: ['RAGチャットボット', 'RAG化'],
    reading: 'ラグ',
    category: 'ai',
    shortDef:
      'Retrieval-Augmented Generation（検索拡張生成）。社内文書を検索して見つけた根拠をもとにAIへ回答させる手法。',
    fdeTip:
      '元の社内文書がスキャンPDFや表記揺れだらけだと検索が外れてゴミ回答しか出ない。まずデータ品質の確認が命！',
  },
  {
    id: 'term_hallucination',
    term: 'ハルシネーション',
    category: 'ai',
    shortDef:
      'AIが事実とは異なる嘘や存在しない数値・根拠を、あたかも本当のことのように堂々と生成してしまう現象。',
    fdeTip:
      '見積金額や保険契約などミスが許されない領域では、AI出力をそのまま出さずルール検証や人間確認を必ず挟む。',
  },
  {
    id: 'term_ai_agent',
    term: 'AIエージェント',
    category: 'ai',
    shortDef:
      'AIが自律的に計画を立て、外部ツールやシステムを操作しながら複数ステップの業務を完結させる仕組み。',
    fdeTip:
      '基幹システムへの書き込み権限を渡すと法務・事故リスクが跳ね上がる。まずは参照専用や人間承認付きが安全。',
  },
  {
    id: 'term_copilot',
    term: 'Co-pilot',
    aliases: ['コパイロット'],
    reading: 'コパイロット',
    category: 'ai',
    shortDef:
      '「副操縦士」型のAI設計。AIが全自動で完結するのではなく、人間の隣で検索・要約・下書きを支援し最終判断は人が行う。',
    fdeTip:
      '規制産業や現場抵抗が強い案件では、全自動よりCo-pilot型へピボットすると法務・現場・情シス全員が納得しやすい。',
  },
  {
    id: 'term_rule_based',
    term: 'ルールベース',
    aliases: ['ルールエンジン', 'ルール式'],
    category: 'ai',
    shortDef:
      '「単価表×係数」「AならB」のように、あらかじめ決めた明確な計算式や条件分岐で100%再現性高く処理する仕組み。',
    fdeTip:
      'AIで全部解こうとせず「検索・要約はAI、計算・判定はルールベース」と組み合わせるのがプロFDEの王道。',
  },

  // ============================================
  // ビジネス・指標系（business）
  // ============================================
  {
    id: 'term_kpi',
    term: 'KPI',
    reading: 'ケーピーアイ',
    category: 'business',
    shortDef:
      'Key Performance Indicator（重要業績評価指標）。プロジェクトが成功したかを測る具体的な目標数値。',
    fdeTip:
      '「業務を効率化したい」はKPIではない。「回答3日→当日」「処理時間30%短縮」など測れる数字で合意せよ。',
  },
  {
    id: 'term_roi',
    term: 'ROI',
    reading: 'アールオーアイ',
    category: 'business',
    shortDef:
      'Return on Investment（投資対効果）。かけた開発・運用コストに対して、どれだけ売上増やコスト削減のリターンがあるか。',
    fdeTip:
      '経営層・CFOを動かすには技術の新しさではなく「月5件の失注回復＝年1,800万円」のような事業インパクトで語る。',
  },
  {
    id: 'term_aht',
    term: 'AHT',
    reading: 'エーエイチティー',
    category: 'business',
    shortDef:
      'Average Handling Time（平均処理時間）。コールセンターで1件の問い合わせ対応＋後処理にかかる平均時間。',
    fdeTip:
      '人員削減と言うと現場は反発するが、「AHT短縮でオペレーターの負担と離職を減らす」と語ると味方が増える。',
  },
  {
    id: 'term_dx',
    term: 'DX',
    reading: 'ディーエックス',
    category: 'business',
    shortDef:
      'Digital Transformation。デジタル技術を使って単なる電子化に留まらず、業務プロセスや事業競争力そのものを変革すること。',
    fdeTip:
      '「とりあえず最新ツールを入れる」だけのDXは定着しない。現場の業務フローと評価軸までセットで設計しよう。',
  },
  {
    id: 'term_stakeholder',
    term: 'ステークホルダー',
    category: 'business',
    shortDef:
      'プロジェクトの利害関係者。経営陣・推進室だけでなく、情シス・法務・現場リーダーなど導入に影響を受ける全員。',
    fdeTip:
      '商談相手（推進役）が賛成していても、情シスや現場長が反対していれば本番導入は必ず止まる。',
  },

  // ============================================
  // システム・データ系（system）
  // ============================================
  {
    id: 'term_rest_api',
    term: 'REST API',
    reading: 'レストエーピーアイ',
    category: 'system',
    shortDef:
      'Web標準の仕組み（HTTP）を使って、外部アプリからリアルタイムにデータ取得や操作を呼び出せるモダンな連携窓口。',
    fdeTip:
      '古いオンプレ基幹には存在しないことが多い。「APIで繋げば簡単」という言葉が出たら即座に一次確認しよう。',
  },
  {
    id: 'term_api',
    term: 'API',
    reading: 'エーピーアイ',
    category: 'system',
    shortDef:
      'Application Programming Interface。異なるシステムやソフト同士がデータや機能をやり取りするための「接続口」。',
    fdeTip:
      'APIが無いレガシーシステムに無理やり新設しようとすると数千万円＆半年コース。夜間バッチ等の現実解を探ろう。',
  },
  {
    id: 'term_onprem',
    term: 'オンプレ',
    aliases: ['オンプレミス'],
    category: 'system',
    shortDef:
      'クラウドではなく、自社のサーバールームや専用データセンター内にサーバー機器を設置して運用する形態。',
    fdeTip:
      '金融や製造業の基幹システムに多い。外部クラウドAIからの直接接続が禁止されている前提で疎結合設計を考える。',
  },
  {
    id: 'term_crm',
    term: 'CRM',
    reading: 'シーアールエム',
    category: 'system',
    shortDef:
      'Customer Relationship Management（顧客管理システム）。顧客情報・契約履歴・問い合わせ履歴を管理する基幹データベース。',
    fdeTip:
      '顧客データの宝庫だが、権限・個人情報規制・レガシー制約が最も厳しい場所でもある。読み取り専用連携から検討を。',
  },
  {
    id: 'term_batch',
    term: 'バッチ',
    aliases: ['CSVバッチ', '夜間バッチ'],
    category: 'system',
    shortDef:
      'データをリアルタイムではなく、夜間などの決まった時刻にまとめて一括出力・取り込みする処理方式。',
    fdeTip:
      '地味だが基幹システムへ負荷をかけずに安全連携できる最強の現実解。リアルタイム性が本当に必須か見極めよう。',
  },
  {
    id: 'term_ocr',
    term: 'OCR',
    reading: 'オーシーアール',
    category: 'system',
    shortDef:
      'Optical Character Recognition（光学文字認識）。スキャンPDFや画像に写った文字をテキストデータへ読み取る技術。',
    fdeTip:
      '斜めスキャン・手書きメモ・複雑な表が混ざる現場PDFは精度がガタ落ちする。無理に全部読まず綺麗な直近データから攻めよ。',
  },
  {
    id: 'term_sfa',
    term: 'SFA',
    reading: 'エスエフエー',
    category: 'system',
    shortDef:
      'Sales Force Automation（営業支援ツール）。商談進捗や顧客対応を管理するシステム。',
    fdeTip:
      '現場営業に入力負荷だけ押し付けて放置された「過去SFA失敗トラウマ」を持つ企業は驚くほど多い。',
  },
  {
    id: 'term_saas',
    term: 'SaaS',
    reading: 'サース',
    category: 'system',
    shortDef:
      'Software as a Service。インストール不要でインターネット経由・月額課金等で利用するクラウド型ソフトウェア（SlackやGoogle Workspace等）。',
    fdeTip:
      'API連携が豊富な反面、社内の閲覧権限やデータ持ち出しポリシーの確認を怠ると情報漏洩事故に直結する。',
  },
  {
    id: 'term_onboarding',
    term: 'オンボーディング',
    category: 'business',
    shortDef:
      '新入社員や新しいツールの利用者が、迷わず業務や仕組みに定着できるよう受け入れ・立ち上げ支援を行うプロセス。',
    fdeTip:
      '新入社員の受け入れ時期や業務切替日は、社内FAQや支援ツールの導入効果（ROI）を最速で実証できる絶好のマイルストーンになる。',
  },

  // ============================================
  // 法務・ガバナンス系（governance）
  // ============================================
  {
    id: 'term_nda',
    term: 'NDA',
    reading: 'エヌディーエー',
    category: 'governance',
    shortDef:
      'Non-Disclosure Agreement（秘密保持契約）。取引先の機密情報や単価・図面などを外部へ漏らさない法的約束。',
    fdeTip:
      '無料・学習利用ありのパブリックAIへ顧客名や原価表を貼ると一発で契約違反。法人オプトアウト環境＋マスキング必須。',
  },
  {
    id: 'term_audit_log',
    term: '監査ログ',
    reading: 'かんさログ',
    category: 'governance',
    shortDef:
      '「いつ・誰が・どのデータを見て・AIに何を聞いて何が出たか」を改ざんできない形で記録する証跡履歴。',
    fdeTip:
      '金融・医療・大企業ではモデル精度より先に監査ログ要件で止まる。最初からログ設計を標準装備しておくと信頼爆上がり。',
  },
  {
    id: 'term_hitl',
    term: 'HITL',
    reading: 'エイチアイティーエル',
    category: 'governance',
    shortDef:
      'Human-in-the-Loop（人間介在型）。AIが提案や下書きを作り、最終的な実行や顧客送信の承認は必ず人間が行う安全設計。',
    fdeTip:
      '法務NGや誤案内リスクを一気にクリアしつつ、現場のプライド（「最終判断はプロの仕事」）も守れる万能パターン。',
  },
  {
    id: 'term_pos',
    term: 'POS',
    reading: 'ポス',
    category: 'system',
    shortDef:
      'Point of Sale。レジで「いつ・何が・いくつ売れたか」を記録する販売時点情報管理システム。',
    fdeTip:
      'POSに残るのは「売れた事実」だけ。売り切れて買えなかった需要や、天気・チラシの影響は映らないので、項目を一次確認しよう。',
  },
  {
    id: 'term_demand_forecast',
    term: '需要予測',
    reading: 'じゅようよそく',
    category: 'ai',
    shortDef:
      '過去の販売実績や天気・曜日・特売などから、将来どれくらい売れるかを数字で見積もること。',
    fdeTip:
      '精度の高さより「外れたときに誰がどう困るか」を先に聞く。予測値は発注・在庫・廃棄の責任と必ずセットで設計する。',
  },
  {
    id: 'term_stockout_bias',
    term: '欠品バイアス',
    aliases: ['機会損失'],
    reading: 'けっぴんバイアス',
    category: 'ai',
    shortDef:
      '売り切れた日の売上を「その日の需要」とみなしてしまい、本当の需要より低く学習してしまう偏り。',
    fdeTip:
      '人気商品ほど売り切れやすく、需要を過小評価するので要注意。売り切れ時刻の記録や補正の有無を必ず確認しよう。',
  },
  {
    id: 'term_pilot',
    term: 'パイロット',
    reading: 'パイロット',
    category: 'business',
    shortDef:
      '全社展開の前に、限られた店舗・期間・予算で試して効果を確かめる小規模な試行運用。',
    fdeTip:
      '「何をもって成功とするか」を事前に数字で決めておくこと。基準のないパイロットは、PoCの墓場への入口になる。',
  },
  {
    id: 'term_safety_cap',
    term: '安全キャップ',
    aliases: ['上下限ガード', '上下限キャップ'],
    reading: 'あんぜんキャップ',
    category: 'governance',
    shortDef:
      'AIが出した数量に上限・下限を設け、異常な値がそのままシステムへ流れないようにする安全装置。',
    fdeTip:
      '自動連携を提案するときは、モデル精度より先に「異常値を止める仕組み」を設計に入れると、情シスの信頼が一気に上がる。',
  },

  // ============================================
  // 横文字ビジネス・IT用語（CASE-05 バズワード企業向け）
  // ============================================
  {
    id: 'term_agenda',
    term: 'アジェンダ',
    reading: 'アジェンダ',
    category: 'business',
    shortDef:
      '会議で話す議題と進め方の一覧。「今日は何を決める会議か」を事前に揃えるための予定表。',
    fdeTip:
      '「アジェンダを擦り合わせましょう」と言われたら、議題の数より「この会議で何を決めるのか」を先に聞くと話が早い。',
  },
  {
    id: 'term_legacy',
    term: 'レガシー',
    reading: 'レガシー',
    category: 'system',
    shortDef:
      '古くから使われ続けている社内システムや業務のやり方。動いてはいるが、改修や連携が難しいことが多い。',
    fdeTip:
      '「レガシーを刷新したい」は大きな話になりがち。まず「どの作業が一番困っているか」に切り分けて小さく始めよう。',
  },
  {
    id: 'term_agile',
    term: 'アジャイル',
    reading: 'アジャイル',
    category: 'fde',
    shortDef:
      '小さく作って確認し、短いサイクルで直していく開発の進め方。「仕様を決めない」という意味ではない。',
    fdeTip:
      '「アジャイルで」は丸投げの言い訳に使われやすい。完了条件とスコープを先に決め、短い周期で検証するのが本物のアジャイル。',
  },
  {
    id: 'term_scalable',
    term: 'スケーラブル',
    reading: 'スケーラブル',
    category: 'system',
    shortDef:
      '利用者や処理が増えても、仕組みを作り直さず対応できること。拡張しやすいという意味。',
    fdeTip:
      '最初から「全社でスケーラブルに」と考えると重くなる。まず1チームで効果を測り、うまくいってから広げる順番が安全。',
  },
  {
    id: 'term_ecosystem',
    term: 'エコシステム',
    reading: 'エコシステム',
    category: 'business',
    shortDef:
      '複数のツールや会社、人が互いに繋がり合って価値を生み出す仕組み全体。本来は生態系という意味。',
    fdeTip:
      '意味が広すぎる言葉は要注意。「誰が、どの画面で、何をする作業のこと？」と日本語に翻訳してもらうのが最初の一手。',
  },
  {
    id: 'term_governance',
    term: 'ガバナンス',
    reading: 'ガバナンス',
    category: 'governance',
    shortDef:
      '組織やシステムを、ルールと責任の所在を決めて正しく管理・統制する仕組み。',
    fdeTip:
      '「ガバナンスを効かせる」と言うなら、誰が何を承認するのかまで決まっているか確認しよう。掛け声だけの場合が多い。',
  },
  {
    id: 'term_commit',
    term: 'コミット',
    reading: 'コミット',
    category: 'business',
    shortDef:
      '成果や期限を「責任を持って約束する」こと。ビジネスでは達成を宣言する意味で使われる。',
    fdeTip:
      '「コミットします」は約束の中身が数字で決まって初めて意味を持つ。何をいつまでにどれだけか、を数字で聞こう。',
  },
  {
    id: 'term_seamless',
    term: 'シームレス',
    reading: 'シームレス',
    category: 'system',
    shortDef:
      '継ぎ目がなく、つなぎ目を意識せずに使えること。画面やツールの切り替えが要らない状態。',
    fdeTip:
      '「シームレスに繋ぐ」の裏には、手作業でつないでいる継ぎ目が隠れていることが多い。今どこで人が手で写しているかを確認しよう。',
  },
  {
    id: 'term_ownership',
    term: 'オーナーシップ',
    reading: 'オーナーシップ',
    category: 'fde',
    shortDef:
      '自分ごととして責任を持ち、最後までやり抜く当事者意識。運用の責任者がいる状態。',
    fdeTip:
      '「各部門がオーナーシップを持って」と言われたら、運用の責任者が具体的に誰かを確認しよう。決まっていないとPoCの墓場行き。',
  },
  {
    id: 'term_pain',
    term: 'ペイン',
    reading: 'ペイン',
    category: 'business',
    shortDef:
      '現場が日々感じている痛みや困りごと。「ペインポイント」とも言い、解決の出発点になる。',
    fdeTip:
      'ペインは本人が気づいていないことも多い。「1日の終わりに何をしているか」を順番に追うと、泥臭い痛みが見えてくる。',
  },
  {
    id: 'term_kgi',
    term: 'KGI',
    reading: 'ケージーアイ',
    category: 'business',
    shortDef:
      'Key Goal Indicator（重要目標達成指標）。最終的に達成したいゴールを数字で表したもの。KPIはそこへ向かう途中の指標。',
    fdeTip:
      'KGIは「売上」「削減時間」など最終ゴールの数字。KGIが曖昧なままKPIを置いても、何を目指すのか誰も説明できなくなる。',
  },
  {
    id: 'term_usecase',
    term: 'ユースケース',
    reading: 'ユースケース',
    category: 'fde',
    shortDef:
      '「誰が、どんな場面で、何のために使うか」を具体的に書いた利用場面のこと。',
    fdeTip:
      '「AIを使いたい」だけでは作れない。ユースケースを「営業が夜に日報を書く場面」まで具体化できると、MVPが切り出せる。',
  },
  {
    id: 'term_exit_criteria',
    term: '撤退基準',
    reading: 'てったいきじゅん',
    category: 'fde',
    shortDef:
      'PoCや試験導入で「この条件を満たせなければ中止・見直しにする」と事前に決めておく判断ライン。',
    fdeTip:
      '成功条件だけでなく撤退基準も先に握っておくと、役員決裁での不安が減り、終わらないPoCを防げる。',
  },
  {
    id: 'term_phased_rollout',
    term: '段階導入',
    reading: 'だんかいどうにゅう',
    category: 'fde',
    shortDef:
      '最初から全社・全範囲に一斉展開せず、一部の部署や対象から小さく始めて効果を見ながら広げる進め方。',
    fdeTip:
      '対象範囲を絞って早く実績を作ると、現場の抵抗と投資リスクを同時に抑えられる。',
  },
  {
    id: 'term_non_goals',
    term: 'Non-Goals',
    reading: 'ノンゴールズ',
    category: 'fde',
    shortDef:
      '今回のプロジェクトや検証では「あえてやらないこと（対象外）」を明文化したもの。',
    fdeTip:
      'やることを並べるより「今回はやらないこと」を先に合意すると、後からの仕様膨張や認識ズレを防げる。',
  },
  {
    id: 'term_internal_control',
    term: '内部統制',
    reading: 'ないぶとうせい',
    category: 'governance',
    shortDef:
      '不正やミスを防ぎ、業務がルール通り正しく行われていることを社内でチェック・統制する仕組み。',
    fdeTip:
      '支払い承認や契約変更などお金・法令に関わる処理は、AIの自動実行が監査NGになりやすい。必ず人間承認を残そう。',
  },
  {
    id: 'term_ringi',
    term: '稟議',
    aliases: ['稟議書'],
    reading: 'りんぎ',
    category: 'business',
    shortDef:
      '予算の支出や契約などを決めるため、関係する上長・部署・役員へ順番に書類を回して承認を得る社内手続き。',
    fdeTip:
      '稟議が通るまでのリードタイムと「誰のハンコが必須か」を早めに聞いておくと、導入時期のズレを防げる。',
  },
  {
    id: 'term_jotei',
    term: '上程',
    reading: 'じょうてい',
    category: 'business',
    shortDef:
      '取締役会や経営会議などの意思決定の場に、議案を正式に提出して審議にかけること。',
    fdeTip:
      '会議に上程する前の「事前根回し（CFOや関係役員の同意）」が本番の合否を分けることが多い。',
  },
];

/** 全用語（FDE・AI・ビジネス等の基本語＋案件の業界・ドメイン用語 glossaryDomain.ts） */
export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  ...BASE_GLOSSARY_ENTRIES,
  ...DOMAIN_GLOSSARY_ENTRIES,
];
