import type { GlossaryEntry } from '@/types';
import { C08_GLOSSARY } from './cases/case08_realestate_migration/glossaryTerms';
import { C09_GLOSSARY } from './cases/case09_telecom_billing/glossaryTerms';
import { C10_GLOSSARY } from './cases/case10_agri_grading/glossaryTerms';

/**
 * 案件の業界・ドメイン用語（一般の人には分かりにくい専門語・略語）
 *
 * - `caseIds` 付き: その案件を遊んでいる間だけ下線を引く（別案件で別の意味になる語の衝突を避ける。
 *   例: 工場の「段取り（替え）」は他案件では一般語の「段取り」）
 * - `caseIds` なし: どの案件でも同じ意味の一般的な業務・IT用語
 * - 解説は一般的な定義に留め、案件の答え（ヒアリングで掴むべき事実）は書かない
 * - 全表記は案件テキストに実在すること（src/data/__tests__/glossaryDomain.test.ts で検査）
 */

const C00 = 'case00_tutorial';
const C01 = 'case01';
const C02 = 'case02';
const C03 = 'case03_retail_forecast';
const C04 = 'case04_buzzword_corp';
const C05 = 'case05_land_infra';
const C06 = 'case06_factory_ops';
const C07 = 'case07_maritime_logistics';
const C08 = 'case08_realestate_migration';

export const DOMAIN_GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // ============================================
  // 共通（どの案件でも同じ意味）
  // ============================================
  {
    id: 'dom_joshisu',
    term: '情シス',
    reading: 'じょうシス',
    category: 'system',
    shortDef:
      '「情報システム部門」の略。社内のPC・ネットワーク・業務システムやセキュリティを担う部署。',
    fdeTip:
      '情シスは導入後の運用やセキュリティ審査を担うことが多い。早めに「何を気にしているか」を聞いておくと後で詰まりにくい。',
  },
  {
    id: 'dom_read_only',
    term: '参照専用',
    reading: 'さんしょうせんよう',
    category: 'system',
    shortDef:
      'データを読むことはできるが、書き換え・削除はできない権限や接続のこと（リードオンリー）。',
    fdeTip:
      '「読むだけ」か「書き込むか」で、必要な審査や責任の重さが大きく変わる。どちらを前提に話しているか確かめよう。',
  },
  {
    id: 'dom_responsibility_boundary',
    term: '責任分界',
    reading: 'せきにんぶんかい',
    category: 'governance',
    shortDef:
      'トラブルが起きたとき、どこからどこまでを誰（どの部署・会社・システム）が責任を持つかの境界線。',
    fdeTip:
      '技術的に作れても、責任の線引きが決まらないと本番に出せないことが多い。決めるのは誰かもあわせて確認しよう。',
  },
  {
    id: 'dom_vendor',
    term: 'ベンダー',
    category: 'business',
    shortDef: '製品・サービスやシステム開発を提供する外部の会社。',
    fdeTip:
      '過去にベンダーと何をやり、なぜそこで止まったのかは貴重な情報。責める調子にならないよう事実を順に聞こう。',
  },
  {
    id: 'dom_production_migration',
    term: '本番移行',
    reading: 'ほんばんいこう',
    category: 'system',
    shortDef:
      '試験用の環境で動かしていた仕組みを、実際の業務で使う本番環境へ切り替えること。',
    fdeTip:
      '本番移行には審査・権限・運用担当などの関門があることが多い。最初に「本番までに何が必要か」を一覧にしておこう。',
  },
  {
    id: 'dom_roadmap',
    term: 'ロードマップ',
    category: 'business',
    shortDef: '目標にたどり着くまでの段取りを、時系列で示した計画表。',
    fdeTip:
      '遠い将来の絵より「最初の一歩で何を確かめるか」が具体的かどうかで、計画の実行力が見えてくる。',
  },
  {
    id: 'dom_business_day',
    term: '営業日',
    reading: 'えいぎょうび',
    category: 'business',
    shortDef: '土日・祝日など会社の休業日を除いた、営業している日。',
    fdeTip:
      '「3日」と「3営業日」では週末をまたぐと大きく違う。期間や効果を数字にするときは単位をそろえよう。',
  },
  {
    id: 'dom_view_permission',
    term: '閲覧権限',
    reading: 'えつらんけんげん',
    category: 'governance',
    shortDef: 'ファイルやフォルダ、システムの情報を「見る」ことができる権限。',
    fdeTip:
      'AIに資料を読ませると、その資料を見られる人の範囲がそのまま回答の範囲になりうる。誰が何を見られる設定か確認しよう。',
  },
  {
    id: 'dom_cfo',
    term: 'CFO',
    reading: 'シーエフオー',
    category: 'business',
    shortDef: 'Chief Financial Officer（最高財務責任者）。会社のお金・投資判断の責任者。',
    fdeTip:
      'CFOは「いくら使って、何がどれだけ返ってくるか」を見る。効果の数字と、その測り方をセットで用意しよう。',
  },
  {
    id: 'dom_cto',
    term: 'CTO',
    reading: 'シーティーオー',
    category: 'business',
    shortDef: 'Chief Technology Officer（最高技術責任者）。会社の技術戦略・開発の責任者。',
    fdeTip:
      '技術の話が通じやすい相手だからこそ、言葉の定義（何をもって完了か等）を具体的にそろえると話が早い。',
  },
  {
    id: 'dom_csv',
    term: 'CSV',
    reading: 'シーエスブイ',
    category: 'system',
    shortDef:
      '表形式のデータを、値をカンマで区切って保存するファイル形式。多くのシステムやExcelで読み書きできる。',
    fdeTip:
      '古いシステムでも「CSVなら出せる」ことは多い。データの出し方・頻度・項目を具体的に聞こう。',
  },
  {
    id: 'dom_db',
    term: 'DB',
    reading: 'ディービー',
    category: 'system',
    shortDef: 'データベースの略。データを整理して保存し、検索・更新できるようにした仕組み。',
    fdeTip:
      '既存のDBに直接つなぐか、写しを別に用意するかで、影響範囲と審査の重さが変わる。',
  },
  {
    id: 'dom_enterprise',
    term: 'エンタープライズ',
    category: 'business',
    shortDef: '大企業、または大企業向けの製品・サービスのこと。',
    fdeTip:
      '大企業では関係部署・審査・承認の段数が多い。技術より「誰の承認が要るか」の地図づくりが先になることも。',
  },
  {
    id: 'dom_masking',
    term: 'マスキング',
    category: 'governance',
    shortDef:
      '個人名・社名・金額など、見せてはいけない情報を伏せ字や記号に置き換えて隠すこと。',
    fdeTip:
      'どの項目を隠すべきかは、契約や社内ルールで決まることが多い。担当者と一緒に実物を見て決めよう。',
  },
  {
    id: 'dom_file_server',
    term: 'ファイルサーバー',
    category: 'system',
    shortDef: '社内でファイルを共有・保管するためのサーバー（共有フォルダの置き場所）。',
    fdeTip:
      '「データはある」と言われたら、ファイルサーバーの実物を開いて形式・量・新しさを確かめるのが近道。',
  },
  {
    id: 'dom_vpn',
    term: 'VPN',
    reading: 'ブイピーエヌ',
    category: 'system',
    shortDef:
      'Virtual Private Network。社外から社内ネットワークへ、暗号化された安全な通り道を通って接続する仕組み。',
    fdeTip:
      '接続手順の問い合わせは定番。手順書があるのに問い合わせが来るなら、どこでつまずいているかを聞いてみよう。',
  },
  {
    id: 'dom_dm',
    term: 'DM',
    reading: 'ディーエム',
    category: 'system',
    shortDef: 'ダイレクトメッセージ。チャットツールなどで、特定の相手と1対1でやりとりするメッセージ。',
    fdeTip:
      'DMでのやりとりは他の人から見えないため、同じ質問が何度も繰り返されやすい。件数や傾向を聞いてみよう。',
  },
  {
    id: 'dom_acceptance_criteria',
    term: '受入条件',
    reading: 'うけいれじょうけん',
    category: 'fde',
    shortDef: '成果物を「これなら受け取ってよい（合格）」と判断するための条件。',
    fdeTip:
      '受入条件を作る前に握っておくと、完成間際の「思っていたのと違う」を防げる。誰が判定するかも決めよう。',
  },
  {
    id: 'dom_iot',
    term: 'IoT',
    reading: 'アイオーティー',
    category: 'system',
    shortDef:
      'Internet of Things（モノのインターネット）。機械やセンサーをネットワークにつなぎ、データを集めて活用する仕組み。',
    fdeTip:
      '「IoTを入れたい」と言われたら、何のデータを、どの機械から、どう取り出すのかまで具体的に分解しよう。',
  },
  {
    id: 'dom_cad',
    term: 'CAD',
    reading: 'キャド',
    category: 'system',
    shortDef: 'Computer Aided Design。コンピューターで図面を作成・編集するソフトや手法。',
    fdeTip:
      '図面づくりは手作業の割合が大きいことがある。誰がどれくらい時間をかけているかを聞くと負担が見えやすい。',
  },
  {
    id: 'dom_matching',
    term: '突合',
    reading: 'とつごう',
    category: 'business',
    shortDef:
      '2つ以上の書類やデータを照らし合わせて、内容が食い違っていないか確かめること。',
    fdeTip:
      '誰が、どの書類同士を、どれくらいの量で突き合わせているかを聞くと、手作業の重さが見える。',
  },

  // ============================================
  // CASE-01（case00_tutorial）社内FAQ・人事総務
  // ============================================
  {
    id: 'dom_c00_expense',
    term: '経費精算',
    reading: 'けいひせいさん',
    category: 'business',
    shortDef: '社員が立て替えた業務の費用を会社に申請し、払い戻してもらう手続き。',
    fdeTip:
      '社内問い合わせの定番ジャンル。申請と承認の担当が別々のことも多いので、誰が何をしているかを分けて聞こう。',
    caseIds: [C00],
  },
  {
    id: 'dom_c00_permission_separation',
    term: '権限分離',
    reading: 'けんげんぶんり',
    category: 'governance',
    shortDef:
      '情報や操作の権限を役割ごとに分け、必要な人だけに必要な範囲で与えること。',
    fdeTip:
      '権限の見直しには承認や作業の時間がかかる。誰が承認し、どれくらいかかるかを先に聞いておこう。',
    caseIds: [C00],
  },
  {
    id: 'dom_c00_routine_reply',
    term: '定型対応',
    reading: 'ていけいたいおう',
    category: 'business',
    shortDef: '毎回ほぼ同じ手順・同じ回答で済む、決まりきった対応のこと。',
    fdeTip:
      '定型と思われていても例外が混じることがある。件数だけでなく、例外がどれくらいあるかも聞こう。',
    caseIds: [C00],
  },
  {
    id: 'dom_c00_limited_release',
    term: '限定公開',
    reading: 'げんていこうかい',
    category: 'system',
    shortDef: '全員ではなく、一部の利用者や部署だけに先行して公開すること。',
    fdeTip:
      '小さく公開すると、問題が起きても影響を抑えながら反応を確かめられる。対象と期間を決めておこう。',
    caseIds: [C00],
  },

  // ============================================
  // CASE-02（case01）町工場の見積
  // ============================================
  {
    id: 'dom_c01_cost',
    term: '原価',
    reading: 'げんか',
    category: 'business',
    shortDef: '製品を作るのにかかった材料費・加工費などの費用。',
    fdeTip:
      '原価の情報は社外秘であることが多い。データの扱い方を決めてから中身に触れよう。',
    caseIds: [C01],
  },
  {
    id: 'dom_c01_unit_price_table',
    term: '単価表',
    reading: 'たんかひょう',
    category: 'business',
    shortDef: '材料や加工の種類ごとに、1単位あたりの価格をまとめた一覧表。',
    fdeTip:
      '金額計算のルールがどこまで表で決まっていて、どこから人の判断なのかを分けて聞くと整理しやすい。',
    caseIds: [C01],
  },
  {
    id: 'dom_c01_gross_profit',
    term: '粗利',
    reading: 'あらり',
    category: 'business',
    shortDef: '売上から原価を差し引いた利益（売上総利益）。',
    fdeTip:
      '効果を「売上」で言うか「粗利」で言うかで数字の大きさが変わる。どちらで話しているか確認しよう。',
    caseIds: [C01],
  },
  {
    id: 'dom_c01_lost_order',
    term: '失注',
    reading: 'しっちゅう',
    category: 'business',
    shortDef: '受注を逃すこと。見積を出したが他社に決まった、などのケース。',
    fdeTip:
      '失注の理由は一つとは限らない。価格・スピード・品質のどれが効いているかを数字で聞こう。',
    caseIds: [C01],
  },
  {
    id: 'dom_c01_aimitsumori',
    term: '相見積もり',
    aliases: ['相見積'],
    reading: 'あいみつもり',
    category: 'business',
    shortDef: '発注する側が複数の会社に同じ条件で見積を依頼し、比べて選ぶこと。',
    fdeTip:
      '相見積もりで何が比べられているか（価格・回答の早さなど）を知ると、改善すべき点が見えてくる。',
    caseIds: [C01],
  },
  {
    id: 'dom_c01_opt_out',
    term: 'オプトアウト',
    category: 'governance',
    shortDef:
      '利用者の申し出や設定によって、データ利用などの対象から外れること。AIサービスでは「入力データを学習に使わせない」設定を指すことが多い。',
    fdeTip:
      'サービスごとに条件や契約が違う。どの環境で、どんな約束になっているかを書面で確かめよう。',
    caseIds: [C01],
  },
  {
    id: 'dom_c01_closed_network',
    term: '閉域',
    reading: 'へいいき',
    category: 'system',
    shortDef:
      'インターネットから切り離された、限られた利用者だけが使えるネットワーク環境（閉域網）のこと。',
    fdeTip:
      '安全性は上がるが、費用や準備期間が増えることもある。何を守るために必要なのかを整理しよう。',
    caseIds: [C01],
  },

  // ============================================
  // CASE-03（case02）生命保険コールセンター
  // ============================================
  {
    id: 'dom_c02_operator',
    term: 'オペレーター',
    category: 'business',
    shortDef: 'コールセンターで電話やチャットの問い合わせに応対する担当者。',
    fdeTip:
      '1件の応対の中で、どの画面を何回見ているかを横で観察すると、時間を食っている所が具体的に分かる。',
    caseIds: [C02],
  },
  {
    id: 'dom_c02_financial_guideline',
    term: '金融ガイドライン',
    reading: 'きんゆうガイドライン',
    category: 'governance',
    shortDef: '金融庁や業界団体などが示す、金融機関が守るべき指針やルール。',
    fdeTip:
      '具体的にどの規程のどの条件が関係するかは、法務・監査の担当者に確認するのが確実。',
    caseIds: [C02],
  },
  {
    id: 'dom_c02_chukei',
    term: '中計',
    reading: 'ちゅうけい',
    category: 'business',
    shortDef: '「中期経営計画」の略。会社が3〜5年ほど先までの目標や重点施策をまとめた計画。',
    fdeTip:
      '中計の数字は経営の旗印であることが多い。現場で何をどう測ればその数字に届くのかまで決まっているかを確かめよう。',
    caseIds: [C02],
  },
  {
    id: 'dom_c02_kikan',
    term: '基幹CRM',
    reading: 'きかんシーアールエム',
    category: 'system',
    shortDef: '顧客情報や契約履歴を管理する、会社の業務の中核（基幹）となる顧客管理システム。',
    fdeTip:
      '基幹システムは止まると業務全体に響くため、守っている部署は改修に慎重。今どんな形でデータを外に出しているかから聞こう。',
    caseIds: [C02],
  },

  // ============================================
  // CASE-04（case03_retail_forecast）食品スーパー
  // ============================================
  {
    id: 'dom_c03_kikan_order',
    term: '基幹発注',
    reading: 'きかんはっちゅう',
    category: 'system',
    shortDef:
      '店舗の発注データを受け付け、取引先への発注処理を行う会社の中核（基幹）システムのこと。',
    fdeTip:
      '基幹システムは止まると全店に影響する。新しい仕組みをつなぐときは、入ってくるデータのチェック方法を聞こう。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_haiki_loss',
    term: '廃棄ロス',
    reading: 'はいきロス',
    category: 'business',
    shortDef: '売れ残って捨てることになった商品の損失。',
    fdeTip:
      '全商品で均等に出ているとは限らない。どの品目・時間帯に偏っているかを聞くと的が絞れる。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_keppin',
    term: '欠品',
    reading: 'けっぴん',
    category: 'business',
    shortDef: '商品が売り切れたり届かなかったりして、店頭にない状態。',
    fdeTip:
      '欠品は「売れなかった数」が記録に残りにくい。いつ・どれだけ欠品したかをどう把握しているか聞こう。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_nippai',
    term: '日配',
    reading: 'にっぱい',
    category: 'business',
    shortDef:
      '牛乳・豆腐・パンなど、日持ちが短く毎日のように店舗へ配送される食品のこと。',
    fdeTip:
      '日持ちの短い商品ほど、発注の外れがすぐ廃棄や欠品につながる。カテゴリ別に事情を聞こう。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_saiji',
    term: '催事',
    reading: 'さいじ',
    category: 'business',
    shortDef: '特売・季節の行事・地域のイベントなど、普段と違う売り出しや催しのこと。',
    fdeTip:
      '催事や天候で需要は大きく動く。その情報がどこに記録されているかを確かめよう。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_store_pl',
    term: '店舗損益',
    reading: 'てんぽそんえき',
    category: 'business',
    shortDef: '店舗ごとの売上から費用を差し引いた、利益または損失。',
    fdeTip:
      '店舗の数字が誰の評価につながるかで、新しい仕組みへの受け止め方が変わる。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_satei',
    term: '査定',
    reading: 'さてい',
    category: 'business',
    shortDef: '仕事ぶりや成果を評価し、昇給・賞与などに反映すること。',
    fdeTip:
      '評価の仕組みに関わる話はデリケート。信頼関係ができてから、丁寧に聞こう。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_auto_order',
    term: '自動発注',
    reading: 'じどうはっちゅう',
    category: 'system',
    shortDef: 'システムが発注数を決め、人の確認を挟まずに発注まで行う方式。',
    fdeTip:
      '「自動」がどこまでを指すのか（数を出すだけか、確定までするか）は人によって違う。言葉の範囲をそろえよう。',
    caseIds: [C03],
  },
  {
    id: 'dom_c03_recommended_order',
    term: '推奨発注',
    reading: 'すいしょうはっちゅう',
    category: 'system',
    shortDef: 'システムが「この数を発注すると良い」と推奨数を示し、最終的な確定は人が行う方式。',
    fdeTip:
      '推奨を出す仕組みでも、根拠が見えないと使われにくい。現場が何を見て判断しているか聞こう。',
    caseIds: [C03],
  },

  // ============================================
  // CASE-05（case04_buzzword_corp）バズワード企業
  // ============================================
  {
    id: 'dom_c04_buzzword',
    term: 'バズワード',
    category: 'business',
    shortDef: '中身や定義があいまいなまま、流行して使われている専門用語風の言葉。',
    fdeTip:
      'バズワードを否定せず、「それは具体的に何が・どう変わる状態ですか？」と日本語に言い換えてもらおう。',
    caseIds: [C04],
  },
  {
    id: 'dom_c04_definition_of_done',
    term: '完了条件',
    reading: 'かんりょうじょうけん',
    category: 'fde',
    shortDef: '作業やプロジェクトを「終わった」と言えるための基準（Definition of Done）。',
    fdeTip:
      '完了条件がないと、いつまでも終わらない・評価できない状態になりやすい。数字や状態で書けるか確かめよう。',
    caseIds: [C04],
  },
  {
    id: 'dom_c04_tenki',
    term: '転記',
    reading: 'てんき',
    category: 'business',
    shortDef: 'ある書類やツールに書かれた内容を、別の書類・ツールへ書き写すこと。',
    fdeTip:
      '転記は地味だが毎日積み重なる負担になりやすい。1回あたりの時間と回数を聞くと効果を数字にしやすい。',
    caseIds: [C04],
  },
  {
    id: 'dom_c04_knowledge',
    term: 'ナレッジ',
    category: 'business',
    shortDef: '業務を通じて蓄積された知識・ノウハウ・資料のこと。',
    fdeTip:
      '「ナレッジがある」と言われても、置き場所や最新版が分からないことは多い。実際の保管状況を一緒に見よう。',
    caseIds: [C04],
  },
  {
    id: 'dom_c04_sponsor',
    term: 'スポンサー',
    category: 'business',
    shortDef: 'プロジェクトの後ろ盾となり、予算の確保や最終的な判断に責任を持つ人（多くは経営層）。',
    fdeTip:
      '現場の賛同とスポンサーの承認は別物。誰が最終的に「やる」と決めるのかを早めに確認しよう。',
    caseIds: [C04],
  },
  {
    id: 'dom_c04_thread',
    term: 'スレッド',
    category: 'system',
    shortDef: 'チャットツールなどで、ある投稿にぶら下がる返信のまとまり。',
    fdeTip:
      'スレッドの中で訂正や追記が重なると、どれが確定情報か分かりにくくなる。運用ルールも聞いてみよう。',
    caseIds: [C04],
  },
  {
    id: 'dom_c04_master_copy',
    term: '正本',
    reading: 'せいほん',
    category: 'governance',
    shortDef: '複数ある写しの中で、正式なものとして扱う原本・確定版。',
    fdeTip:
      'データを自動で集めるなら、「どれを正とするか」のルールが先に必要になる。',
    caseIds: [C04, C08],
  },

  // ============================================
  // CASE-06（case05_land_infra）道路インフラ点検
  // ============================================
  {
    id: 'dom_c05_statutory_inspection',
    term: '法定点検',
    reading: 'ほうていてんけん',
    category: 'governance',
    shortDef:
      '法令で実施が義務づけられた点検。道路の橋やトンネルは、5年に1回の定期点検が定められている。',
    fdeTip:
      '法令や基準で決まっている部分は、技術だけでは変えられない。何が決まりで何が工夫の余地かを分けて聞こう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_close_visual',
    term: '近接目視',
    reading: 'きんせつもくし',
    category: 'governance',
    shortDef: '点検員が手の届く距離まで近づき、目で直接確認する点検方法。',
    fdeTip:
      '新しい技術をどう位置づけられるかは基準しだい。基準の解釈は安全・法務の担当者に確かめよう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_daon',
    term: '打音',
    reading: 'だおん',
    category: 'business',
    shortDef:
      'ハンマーでコンクリートなどをたたき、音の違いから内部の浮きやはがれを見つける点検方法（打音検査）。',
    fdeTip:
      '写真では分からない情報もある。現場で何を目・耳・手で確かめているのかを具体的に聞こう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_hakuri',
    term: '剥離',
    reading: 'はくり',
    category: 'business',
    shortDef: 'コンクリートの表面などが、本体からはがれること。',
    fdeTip:
      'どんな損傷がどの方法で見つかるのかを知ると、技術で置き換えられる範囲を話しやすくなる。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_kenzendo',
    term: '健全度',
    reading: 'けんぜんど',
    category: 'governance',
    shortDef:
      '点検結果をもとに、構造物の状態を段階で評価したもの。道路橋の定期点検では I〜IV の4段階で判定する。',
    fdeTip:
      '判定は誰が、どの根拠で下すのかが重要。判定そのものと、判定を助ける作業を分けて考えよう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_chosho',
    term: '調書',
    reading: 'ちょうしょ',
    category: 'business',
    shortDef: '点検の結果などを、決められた様式でまとめた記録書類。',
    fdeTip:
      '調書の作成に何日かかり、どの作業が重いのかを聞くと、時間を減らせる場所が見えてくる。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_naigyo',
    term: '内業',
    reading: 'ないぎょう',
    category: 'business',
    shortDef:
      '現場に出て行う作業（外業）に対し、事務所に戻ってから行う写真整理・図面作成・書類作成などの作業。',
    fdeTip:
      '派手な現場作業より、戻ってからの内業に時間がかかっていることも多い。1日の流れを順番に追ってみよう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_qualified',
    term: '有資格',
    reading: 'ゆうしかく',
    category: 'governance',
    shortDef: 'その業務を行うのに必要な資格や要件を満たしていること。',
    fdeTip:
      '資格が必要な判断は、誰が最終的に責任を持つのかと直結する。役割分担を確かめよう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_mlit',
    term: '国交省',
    reading: 'こっこうしょう',
    category: 'governance',
    shortDef: '国土交通省の略。道路・橋・河川・港湾などのインフラ行政を担当する国の役所。',
    fdeTip:
      '国の基準や様式に合わせる必要がある書類は、形式を勝手に変えられない。様式の実物を見せてもらおう。',
    caseIds: [C05],
  },
  {
    id: 'dom_c05_screening',
    term: 'スクリーニング',
    category: 'business',
    shortDef: 'たくさんの対象の中から、詳しく調べるべき候補を一次的にふるい分けること。',
    fdeTip:
      'ふるい分けと最終判断は別の仕事。どこまでを機械に任せ、どこから人が見るかを決めておこう。',
    caseIds: [C05],
  },

  // ============================================
  // CASE-07（case06_factory_ops）精密部品工場
  // ============================================
  {
    id: 'dom_c06_plc',
    term: 'PLC',
    reading: 'ピーエルシー',
    category: 'system',
    shortDef:
      'Programmable Logic Controller。工作機械や生産ラインの動きを制御する、工場向けの専用コンピューター。',
    fdeTip:
      '制御機器は止まると生産に直結する。つなぐ前に、誰が管理していて何が禁止されているかを確認しよう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_ot',
    term: 'OT',
    aliases: ['制御系'],
    reading: 'オーティー',
    category: 'system',
    shortDef:
      'Operational Technology。工場の設備や制御システムを動かす技術の領域。オフィスのIT（情報システム）と区別して呼ばれる。',
    fdeTip:
      'OTはITとは優先順位が違い、「止めないこと・安全」が最優先になりやすい。担当者の考え方を尊重しよう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_predictive_maintenance',
    term: '予知保全',
    reading: 'よちほぜん',
    category: 'system',
    shortDef:
      'センサーのデータなどから故障の兆しをとらえ、壊れる前に整備する保全の考え方。',
    fdeTip:
      '予知には故障の記録や兆候のデータが要る。過去にどんな故障がどれくらいあったかを聞こう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_choko_tei',
    term: 'チョコ停',
    reading: 'チョコてい',
    category: 'business',
    shortDef:
      '設備が短い時間だけ止まる小さな停止。一つひとつは短くても、積み重なると生産量を大きく下げる。',
    fdeTip:
      '「止まる」の中身を、大きな故障・チョコ停・切り替えなどに分けて聞くと、どこで時間を失っているかが見える。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_sudden_stop',
    term: '突発停止',
    reading: 'とっぱつていし',
    category: 'business',
    shortDef:
      '故障や異常などで、予定外に設備や生産ラインが急に止まってしまうこと。',
    fdeTip:
      '大きな故障による突発停止だけでなく、小さな停止（チョコ停）や切り替え時間と分けて実態を聞こう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_dandori',
    term: '段取り替え',
    aliases: ['段取り'],
    reading: 'だんどりがえ',
    category: 'business',
    shortDef:
      '作る製品を切り替えるときの、金型や工具の交換・機械の設定変更などの準備作業。その間ラインは止まる。',
    fdeTip:
      '段取り替えの順番や回数で、1日の生産量は大きく変わる。計画を誰がどう組んでいるかを聞こう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_operating_rate',
    term: '稼働率',
    reading: 'かどうりつ',
    category: 'business',
    shortDef:
      '設備が動いているべき時間のうち、実際に動いていた時間の割合。計算の仕方は会社によって異なる。',
    fdeTip:
      '同じ「稼働率」でも定義が違うことがある。分母と分子に何を入れているかを確認しよう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_gateway',
    term: 'ゲートウェイ',
    category: 'system',
    shortDef:
      'ネットワークとネットワークの間に置き、データを中継・変換する機器や仕組み。',
    fdeTip:
      'データがどちら向きに流れるのか（取り出すだけか、送り込むこともあるか）で、安全面の議論が変わる。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_machine_tool',
    term: '工作機械',
    reading: 'こうさくきかい',
    category: 'business',
    shortDef:
      '金属などを削る・穴をあけるなどして部品を加工する機械（旋盤やマシニングセンタなど）。',
    fdeTip:
      '機械ごとに年式やメーカーが違うと、取れるデータもつなぎ方も違う。台数と種類を聞いてみよう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_production_mgmt',
    term: '生産管理システム',
    reading: 'せいさんかんりシステム',
    category: 'system',
    shortDef: '受注・生産計画・在庫・進み具合などを管理する、工場の業務システム。',
    fdeTip:
      'システムに入っている情報と、現場が実際に見ている情報（紙・ホワイトボードなど）がずれていないか確かめよう。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_smart_factory',
    term: 'スマートファクトリー',
    category: 'business',
    shortDef:
      'IoTやAIで設備や生産のデータをつなぎ、工場の運営を高度化・自動化しようとする構想。',
    fdeTip:
      '構想が大きいほど、最初にどのラインの何の困りごとから始めるかを絞り込むことが大切。',
    caseIds: [C06],
  },
  {
    id: 'dom_c06_threshold',
    term: 'しきい値',
    reading: 'しきいち',
    category: 'system',
    shortDef: '「この値を超えたら知らせる・動かす」と決めておく境目の数値。',
    fdeTip:
      'しきい値が低すぎると誤報が増え、高すぎると見逃す。誰が決め、外れたときに誰が判断するかまで決めておこう。',
    caseIds: [C06],
  },

  // ============================================
  // CASE-08（case07_maritime_logistics）外航コンテナ海運
  // ============================================
  {
    id: 'dom_c07_red_sea_detour',
    term: '紅海迂回',
    reading: 'こうかいうかい',
    category: 'business',
    shortDef:
      '治安の悪化などを理由に、紅海・スエズ運河を通るルートを避け、アフリカ南端の喜望峰回りなどへ遠回りすること。航海日数が延びる。',
    fdeTip:
      '外部要因は自社では変えられない。変えられない事情と、自社で手を打てる部分を分けて聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_honsen',
    term: '本船',
    reading: 'ほんせん',
    category: 'business',
    shortDef: '貨物を実際に積んで運ぶ船そのもののこと（はしけなどの小舟と区別した呼び方）。',
    fdeTip:
      '海運では「本船」「代理店」「荷主」など関係者が多い。誰がどの情報を持っているかを整理しよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_forwarding',
    term: 'フォワーディング',
    category: 'business',
    shortDef:
      '荷主に代わって、船や飛行機の手配・書類作成・通関の手配などをまとめて請け負う国際物流の取次業務。担い手はフォワーダーと呼ばれる。',
    fdeTip:
      '取次の立場では、自社で決められることと他社しだいのことが混ざる。どこまでが自社の守備範囲かを確認しよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_demurrage',
    term: 'デマレージ',
    aliases: ['滞留料'],
    category: 'business',
    shortDef:
      'コンテナを港やターミナルに無料で置ける期間（フリータイム）を過ぎて留め置いたときにかかる超過料金。',
    fdeTip:
      '費用は「いつ気づいたか」で抑えられる場合がある。発生に気づくまでの流れと、かかっている日数を聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_port_delay',
    term: '港湾遅延',
    reading: 'こうわんちえん',
    category: 'business',
    shortDef:
      '港が混み合って、船の接岸や荷役（積み下ろし）が予定より遅れること。到着が遅れ、その後の輸送計画にも影響する。',
    fdeTip:
      '遅れの原因が自社の外（港・天候など）か内かで打てる手が変わる。何が遅れ、誰が困っているかを分けて聞こう。',
    aliases: ['港湾混雑'],
    caseIds: [C07],
  },
  {
    id: 'dom_c07_loading_plan',
    term: '積付',
    reading: 'つみつけ',
    category: 'business',
    shortDef:
      'どのコンテナを船のどこに、どんな順番で積むかを決めること。船の安全や、降ろす順番の効率に関わる。',
    fdeTip:
      '積み方は安全や規則とも絡む。AIに任せる範囲と、人が最終確認する範囲を分けて考えよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_customs_broker',
    term: '通関士',
    reading: 'つうかんし',
    category: 'governance',
    shortDef: '輸出入の申告書類の作成や審査など、通関の手続きを担う国家資格者。',
    fdeTip:
      '書類のチェックが誰の手でどの順番に行われているか、実際の流れを聞いてみよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_customs',
    term: '通関',
    reading: 'つうかん',
    category: 'governance',
    shortDef: '貨物を輸出入するときに税関へ申告し、審査を経て許可を受ける手続き。',
    fdeTip:
      '国ごとにルールや書式が違うことが多い。対象の国と書類の種類を具体的に絞って聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_bl',
    term: 'B/L',
    aliases: ['船荷証券'],
    reading: 'ビーエル（船荷証券）',
    category: 'business',
    shortDef:
      'Bill of Lading（船荷証券）。船会社が貨物を受け取ったことを証明し、貨物を引き取るときにも必要となる書類。',
    fdeTip:
      '同じ書類でも発行元によって書式が違うことがある。実物を何種類か見せてもらうと実態がつかめる。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_invoice',
    term: 'インボイス',
    category: 'business',
    shortDef:
      '貿易で使う商業送り状。品名・数量・単価・金額などを記した書類で、通関の申告の根拠にもなる。',
    fdeTip:
      '書類同士の記載が食い違うと手続きが止まることがある。どの項目を突き合わせているかを聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_ais',
    term: 'AIS',
    reading: 'エーアイエス',
    category: 'system',
    shortDef:
      'Automatic Identification System（船舶自動識別装置）。船の位置・針路・速力などを電波で発信する仕組み。',
    fdeTip:
      '外部の公開データで分かることと、社内でしか分からないことを分けると、使えるデータの範囲が見えてくる。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_bakko',
    term: '抜港',
    reading: 'ばっこう',
    category: 'business',
    shortDef: '予定していた港に寄らず、次の港へ進むこと（寄港スキップ）。',
    fdeTip:
      '航路や寄港の変更を誰がどんな条件で決めているのかを知ると、システムで扱える範囲がはっきりする。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_kiko',
    term: '寄港',
    reading: 'きこう',
    category: 'business',
    shortDef: '航海の途中で、船が港に立ち寄ること。',
    fdeTip:
      '寄港の順番や予定は変わることがある。変更がどう関係者に伝わっているかを聞いてみよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_ninushi',
    term: '荷主',
    reading: 'にぬし',
    category: 'business',
    shortDef: '貨物の持ち主で、輸送を依頼する側の会社や人。',
    fdeTip:
      '荷主への連絡が遅れると信頼に響く。誰が、いつ、何をきっかけに連絡しているかを聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_alliance',
    term: 'アライアンス',
    category: 'business',
    shortDef:
      '海運会社どうしが船や積載スペースを共同で運航・融通し合う提携グループ。',
    fdeTip:
      '他社との調整で決まることは、自社だけでは変えられない。決定に誰が関わっているかを確かめよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_haisen',
    term: '配船',
    reading: 'はいせん',
    category: 'business',
    shortDef: 'どの船をどの航路・日程に割り当てるかを決めること。',
    fdeTip:
      '配船の判断材料は多い。誰がどんな情報を見て決めているのかを順番に聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_local_agent',
    term: '現地代理店',
    aliases: ['代理店'],
    reading: 'げんちだいりてん',
    category: 'business',
    shortDef:
      '寄港地などで、船会社や荷主に代わって手続き・手配・書類のやりとりを担う現地の会社。',
    fdeTip:
      '代理店ごとにやり方や書式が違うことがある。やりとりの手段と頻度を聞いてみよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_unko',
    term: '運航',
    reading: 'うんこう',
    category: 'business',
    shortDef:
      '船（や航空機）を決まった航路・スケジュールで動かすこと。海運会社では、船の動きや寄港予定を管理する部門を指すことも多い。',
    fdeTip:
      '「運航」と「営業」「通関」では見ている情報も判断の権限も違う。誰が何を決める部門かを分けて聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_gaikosen',
    term: '外航船',
    reading: 'がいこうせん',
    category: 'business',
    shortDef: '国と国のあいだを行き来する、国際航路に就く船のこと。国内だけを走る船は内航船と呼ぶ。',
    fdeTip:
      '外洋を長く走る船は、陸上の職場とは前提が違う。船上で何ができて何ができないかは、思い込まずに確認しよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_zeikan',
    term: '税関',
    reading: 'ぜいかん',
    category: 'governance',
    shortDef:
      '輸出入される貨物を検査し、関税の徴収や輸出入の許可を行う国の機関。日本では財務省の管轄。',
    fdeTip:
      '税関とのやりとりは法令に基づくため、誤りの扱いや責任の所在が重い。誰が最終確認する決まりかを確かめよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_satellite',
    term: '衛星回線',
    reading: 'えいせいかいせん',
    category: 'system',
    shortDef:
      '通信衛星を経由してデータをやりとりする回線。地上の回線が届かない海上や山間部などで使われる。',
    fdeTip:
      '通信手段が違えば、送れる量や費用、つながり方も変わる。システムの前提にする前に、実際の通信環境を聞こう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_naccs',
    term: 'NACCS',
    reading: 'ナックス',
    category: 'system',
    shortDef:
      '日本の輸出入・港湾関連手続きをオンラインで処理する官民共通の通関システム。',
    fdeTip:
      '国ごとの公的システムは仕様や法的責任が厳格。自動連携を前提にする前に、誰が申告操作するルールか確認しよう。',
    caseIds: [C07],
  },
  {
    id: 'dom_c07_tradenet',
    term: 'TradeNet',
    reading: 'トレードネット',
    category: 'system',
    shortDef:
      'シンガポールで輸出入の許可申請や通関手続きを一元処理する電子貿易プラットフォーム。',
    fdeTip:
      '複数国にまたがる業務は、国ごとにシステムも書式も違う。まず1航路・1拠点に絞って検証するのが定石。',
    caseIds: [C07],
  },
  ...C08_GLOSSARY,
  ...C09_GLOSSARY,
  ...C10_GLOSSARY,
];
