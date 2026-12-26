import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_03_CARDS } from './cards';

/**
 * CASE-04（Stage 4・食品スーパー）
 * 「需要予測AIで自動発注したい」— POSデータの罠と現場発注の責任
 */
export const CASE_03_SCENARIO: CaseScenario = {
  id: 'case03_retail_forecast',
  stageNumber: 4,
  title: '「需要予測AIで自動発注したい」',
  subtitle: '食品スーパーチェーンの廃棄ロス削減 — POSデータの罠と現場発注の責任',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-04',
    clientName: '株式会社フレッシュマート東都（52店舗・従業員1,800名）',
    industry: '地域密着型 食品スーパーチェーン（小売）',
    senderName: '佐伯 遼',
    senderTitle: '商品部 DX推進マネージャー',
    emailSubject: '【ご相談】需要予測AIによる自動発注・廃棄ロス削減について',
    emailBody:
      '商品部DX推進の佐伯です。当社は毎年、廃棄ロスが約4.2億円発生しており、経営会議で「需要予測AIで発注を自動化し、廃棄を3割減らす」方針が示されました。経営会議のサマリースライドと、店舗の発注業務の概要メモを添付します。現場の実態と技術の両方を踏まえて、実現可能な進め方を一緒に描いていただけないでしょうか。',
    budgetHint: '経営会議では未精査（効果が見えれば追加投資を検討）',
    deadlineHint: '今期中に効果を示したい（具体的な期間は商談で相談）',
    meetingGoal:
      '「AIで全自動」という本部の構想の裏にある、データ・システム・現場の実態と制約を聞き出し、店長も情シスも専務も納得する現実的な進め方を提案せよ！',
    preSharedMaterials: [
      {
        id: 'c3_pre_slide_board',
        title: '経営会議サマリースライド',
        docType: 'slide',
        summary:
          '先日の経営会議で共有された、廃棄ロス削減に関するサマリー（1枚）。',
        bullets: [
          '廃棄ロス：全52店舗合計で年間 約4.2億円',
          '削減目標：廃棄ロスを30%削減（約1.3億円）',
          '方針：需要予測AIで発注業務を高度化・自動化する',
          '進め方：まず効果を検証し、結果次第で全店展開を検討',
        ],
      },
      {
        id: 'c3_pre_memo_ordering',
        title: '店舗発注業務の概要メモ',
        docType: 'memo',
        summary:
          '商品部がまとめた、現行の店舗発注業務と使用システムの概要メモ。',
        bullets: [
          '各店舗は毎朝8:00までに発注を確定し、本部の基幹発注システムへ入力している',
          '売上実績はPOSで日次集計され、本部に蓄積されている',
          '発注の判断は、店長・チーフが経験と当日の見立てで行っている',
          '取扱品目は生鮮・日配・惣菜・加工食品など多岐にわたる',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c3_dx_mgr',
      name: '佐伯 遼',
      title: '商品部 DX推進マネージャー',
      role: 'sponsor',
      avatarSeed: 'saeki-dx-mgr',
      accentColor: '#0ea5e9',
      personality:
        '経営会議の方針を背負う推進役。本部目線で「全部自動化すれば現場も楽になる」と信じており、現場の肌感覚にはまだ触れきれていない。',
    },
    {
      id: 'c3_store_mgr',
      name: '岡田 剛史',
      title: 'ベテラン店長（東都第12店）',
      role: 'field',
      avatarSeed: 'okada-store-mgr',
      accentColor: '#16a34a',
      personality:
        '毎朝8時の発注締めと廃棄責任を背負う現場代表。過去の本部主導システムに振り回されてきた経験から、根拠の見えないAIの数字は信用せず手で直す気満々。',
    },
    {
      id: 'c3_it_mgr',
      name: '千葉 浩二',
      title: '情報システム課長',
      role: 'it',
      avatarSeed: 'chiba-it-mgr',
      accentColor: '#dc2626',
      personality:
        '基幹発注バッチを守る慎重派。過去に入力ミスで大量誤発注を経験しており、ガードのない自動連携の話には本能的に身構える。',
    },
    {
      id: 'c3_exec',
      name: '村瀬 恒一',
      title: '専務取締役',
      role: 'executive',
      avatarSeed: 'murase-exec',
      accentColor: '#7c3aed',
      personality:
        'ROIと事故リスクに厳しい決裁者。「何をいくらで、いつまでに、どの数字で判断するのか」を曖昧にしたまま進む案件を何より嫌う。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_03_CARDS,
  maxAp: 10,
  initialTrust: 50,
  maxTrust: 100,
  baseExpReward: 180,
  panels: [
    {
      id: 'c3_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '廃棄ロス4.2億円の本当の中身',
      hintText: '全商品が均等に廃棄されているわけではなさそうだ…。特定のカテゴリに偏りがある模様…',
      title: '真因：廃棄ロスの6割は「弁当・惣菜・日配品の上位30品目」に集中（天候・特売の影響大）',
      summary:
        '廃棄ロスは全商品に薄く広がっているのではなく、弁当・惣菜・日配品の上位30品目に約6割が集中している。これらは天候や特売、催事で需要が大きく振れるため、発注の外れが直接ロスになる。',
      proposalExcerpt: '真因：弁当・惣菜・日配の上位30品目に廃棄の6割が集中',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '廃棄ロスの約6割が弁当・惣菜・日配品の上位30品目に集中しており、天候・特売の影響を受けやすいことを引き出した。',
        hintCriteria:
          '廃棄ロスが全商品に均等なのか、特定カテゴリ・品目に偏っているのかを質問した。',
        forbiddenSpoiler:
          '佐伯は最初「全商品を自動発注したい」と考えており、廃棄の内訳を聞かれるまで品目の偏りを話さない。',
        sampleGoodQuestions: [
          '廃棄ロス4.2億円のうち、特に多いカテゴリや品目はどのあたりですか？',
          '全商品で見たとき、廃棄が大きい上位の品目にどれくらい偏っていますか？',
        ],
      },
    },
    {
      id: 'c3_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '「成功」の合格ライン',
      hintText: '廃棄が減ればいい、という言い方だが、減らし方次第では別の問題が起きそうだ…',
      title: '指標：試行の合格ラインは「選定した対象品目の廃棄率-20％」＆「欠品率は現状以下を維持」の2本立て',
      summary:
        '経営会議の「廃棄3割減」は全体で目指す目標で、最初の試行の合格ラインは「選定した対象品目の廃棄率を20%削減」かつ「欠品率を現状以下に維持」の2本立て（30品目という対象範囲はP-01と合わせて確定）。廃棄を減らすために発注を絞れば欠品が増えて売上を落とすため、片方だけの改善は成功と認めない。判定期間・店舗数は試行の枠（C-01）と合わせて決める。',
      proposalExcerpt: '成功基準：選定した対象品目の廃棄率-20％＆欠品率は現状以下（全体3割減へ広げる判断材料）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '試行の成功指標が「選定した対象品目の廃棄率-20%」と「欠品率を現状以下に維持」の両立であり、経営会議の3割減は全体の目標であることを引き出した。',
        hintCriteria: '何をもって成功とするか、廃棄以外に悪化させたくない指標があるかを質問した。',
        forbiddenSpoiler:
          '佐伯は最初「廃棄が減ればOK」としか言わず、欠品率の維持や判定方法は聞かれるまで出さない。',
        sampleGoodQuestions: [
          '廃棄が減ったとき、何をもって成功と判定しますか？ 悪化させたくない指標はありますか？',
        ],
      },
    },
    {
      id: 'c3_p_data_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: 'POSデータの「見えていない部分」',
      hintText: 'POSには売れた記録が5年分あるが、売れなかった日の事情までは映っていないかもしれない…',
      title: '地雷：POSは「売れた数」だけ—欠品時刻・機会損失が未記録で、チラシ・天候・催事も未連携',
      summary:
        'POSに残るのは「売れた数」だけ。夕方に売り切れて買えなかった時刻や機会損失は一切記録されていない。さらに近隣の運動会・特売チラシ・天候も未連携で、売り切れた日の売上を「需要」として学習すると、人気商品ほど需要を過小評価してしまう。',
      proposalExcerpt: 'データ設計：欠品時刻の補正＋天候・特売・催事データの連携',
      comboGroup: 'data',
      aiCriteria: {
        discoveryCriteria:
          'POSには売れた数しかなく、売り切れ時刻・機会損失が未記録であること、天候・チラシ・近隣催事が未連携であることを引き出した。',
        hintCriteria: 'POSに記録されている項目や、売り切れた日のデータの扱いについて質問した。',
        forbiddenSpoiler:
          '佐伯は「POSが5年分あるから十分」と考えており、欠品が記録されていないことに気づいていない。店長の話や項目確認で初めて出てくる。',
        sampleGoodQuestions: [
          'POSには売れた数のほかに、売り切れた時刻や天気、チラシの情報は入っていますか？',
        ],
      },
    },
    {
      id: 'c3_p_system_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '基幹発注システムとAIをつなぐ危うさ',
      hintText: '本部は「流し込めば自動」と言うが、基幹側の受け入れ仕様はまだ誰も確かめていないようだ…',
      title: '地雷：基幹発注は夜間〜朝バッチのみ＆上下限ガードなし—AI出力を直結すると誤発注事故',
      summary:
        '本部の基幹発注システムは夜間〜朝のバッチで数量を取り込むだけで、数量の上下限チェックを持たない。AI出力を安全キャップなしで直結すると、異常値がそのまま流れ込み、牛乳を桁違いに誤発注する事故が起きても止める手段がない。',
      proposalExcerpt: '連携設計：発注数の上下限キャップ＋異常値アラート＋承認後のみ基幹へ連携',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '基幹発注が夜間〜朝バッチ取り込みで上下限ガードを持たず、AI出力の直結が誤発注事故につながることを引き出した。',
        hintCriteria: '基幹発注の取り込み方式や、数量チェックの有無を質問した。',
        forbiddenSpoiler:
          '佐伯は「そのまま流し込めばいい」と考えている。情シスの千葉が登場するまで、ガードがない事実は出さない。',
        sampleGoodQuestions: [
          '基幹の発注システムは数量の上下限チェックを持っていますか？ 異常値は止められますか？',
        ],
      },
    },
    {
      id: 'c3_p_manager_mine',
      code: 'LM-03',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '店長たちが本音で恐れていること',
      hintText: '店長は「楽になる」と言われても素直に喜べない様子。発注数の責任の所在が曖昧なのかもしれない…',
      title: '地雷：AI発注で大量廃棄が出たときの責任（店舗損益・店長査定）が未定義—店長は手動上書きする気満々',
      summary:
        'AI自動発注で大量廃棄が出た場合、店舗損益や店長の査定責任を誰が負うかが一切決まっていない。根拠の見えないAIの数字を信用しない店長たちは、廃棄の責任を自分が負う以上、手動で上書きする構えで、システムは形だけになる。',
      proposalExcerpt: '運用設計：店長が最終承認＋AI起因の損失・店長査定の扱いを本部と店長会で事前に合意（パイロット中は本部負担を軸に）＋上書き理由の記録',
      comboGroup: 'org',
      aiCriteria: {
        discoveryCriteria:
          'AI発注で廃棄が出たときの店舗損益・店長査定の責任が未定義であり、店長が根拠不明の数字を手動で上書きする心理を引き出した。',
        hintCriteria: '店長の発注判断や、AIの数字と現場判断が食い違ったときの扱いを質問した。',
        forbiddenSpoiler:
          '佐伯は「店長たちも楽になるはず」と信じている。信頼を築いて責任の所在を聞かれるまで、店長の警戒は話さない。',
        sampleGoodQuestions: [
          'AIの数字どおりに発注して大量廃棄が出たとき、店長の査定や店舗の損益はどう扱いますか？',
        ],
      },
    },
    {
      id: 'c3_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'bonus',
      fogTitle: '予算・期間・対象の枠',
      hintText: '「早く結果を」という焦りの裏に、承認済みの枠のようなものがありそうだ…',
      title: '制約：初期パイロットは「2ヶ月・予算500万円・まず3店舗限定」で効果実証が必要',
      summary:
        '経営会議の予算は未精査だが、専務が内々に了承しているのは2ヶ月・500万円・3店舗限定のパイロットまで。この枠の中で廃棄削減の効果を数字で示せなければ、全店展開の追加投資は承認されない。',
      proposalExcerpt: '実行計画：2ヶ月・500万円・3店舗限定のパイロットで効果を実証',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '初期パイロットが2ヶ月・予算500万円・3店舗限定であり、その枠内で効果実証が必要なことを引き出した。',
        hintCriteria: '予算の目安や、最初に試す期間・店舗数の想定を質問した。',
        forbiddenSpoiler:
          '佐伯は経営会議の予算は「未精査」と前置きしつつ、予算・期限を直接聞かれれば、専務が内々に了承している小さな枠を話す。',
        sampleGoodQuestions: [
          '最初の効果実証で使える予算と期間、対象の店舗数は決まっていますか？',
        ],
      },
    },
    {
      id: 'c3_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員の利害が一致する進め方',
      hintText: '完全自動にこだわらなければ、店長の承認権限と基幹の安全を両立できる形が描けるはず…',
      title: '突破口：完全自動ではなく「毎朝7時の推奨発注アシスト（推奨数＋根拠＋上下限キャップ・店長がワンタップ承認）」',
      summary:
        'AIが勝手に発注するのではなく、毎朝7時に推奨発注数と根拠（天気・前年比・特売）、上下限キャップをタブレットで提示し、店長がワンタップで承認・微調整する Human-in-the-Loop 型へピボット。承認権限は店長に置き、基幹の安全は上下限キャップで守る方向性が決まる。ただしAI起因の損失・査定の責任分界は、本部と店長会での別途の合意がまだ必要。',
      proposalExcerpt: 'MVP突破口：推奨発注アシスト（推奨数＋根拠＋上下限キャップ、店長がワンタップ承認）',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '完全自動ではなく、朝に推奨数・根拠・上下限キャップをタブレット提示し、店長が承認・微調整する Human-in-the-Loop 型を提案した。',
        hintCriteria: '全自動ではなく、人が最終判断する形から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが制約と現場事情を踏まえて推奨アシスト型を提案するまで、佐伯は完全自動に固執している。',
        sampleGoodQuestions: [
          'AIが発注するのではなく、推奨数を根拠付きで朝に提示して、店長が承認する形から始めませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c3_s1',
      speakerId: 'c3_dx_mgr',
      topicLabel: '① 経営会議からのミッション',
      text: '廃棄ロスは年間4.2億円。経営会議から「需要予測AIで全商品の発注を自動化して、廃棄を3割減らせ」と言われているんです。POSデータは全店5年分そろっているので、すぐ作れますよね？',
      initiallyVisible: true,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c3_t1',
          phrase: '全商品の発注',
          panelId: 'c3_p_root',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now', 'card_budget_deadline'],
          badCardIds: ['c03_ai_auto_check'],
          unsafeReactions: {
            c03_ai_auto_check: {
              playerQuestion:
                '全商品の発注をAIに任せるとのことですが、完全自動発注で本当に大丈夫なんでしょうか？',
              dialogue:
                '大丈夫か、と言われても……経営会議で決まった方針ですし、まだ廃棄の中身もお話ししていないのに、いきなり否定から入られるのは困ります。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'miss',
              cutInText: '不信感が爆発！',
              coachingFeedback:
                'ハイリスク失敗の原因：廃棄がどこに出ているかも聞かないうちに、本部方針の是非を問う形になりました。この発言の論点は「全商品」という対象の広さです。まず「数字・頻度を聞く」で廃棄の内訳を確かめ、自動化の危うさは基幹の連携（③の発言）で事実を握ってから切り込みましょう。',
            },
          },
          reactions: {
            c03_ai_auto_check: {
              playerQuestion:
                '廃棄の内訳はこれから確認するところですが、全商品の発注をAIに任せる形で、本当に大丈夫なんでしょうか？',
              dialogue:
                '内訳もまだ見ていない段階で危ないと言われても……何が危ないのか、具体的に教えてもらえますか。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：この発言で掘るべきは「どの品目に廃棄が集中しているか」で、自動化の安全性ではありません。完全自動の危うさは、③の「そのまま流し込めば」に当てて、基幹で異常値を止められるかを問うと噛み合います。',
            },
            card_concrete: {
              playerQuestion:
                '廃棄ロス4.2億円は全商品に均等に出ているのでしょうか。特に多いカテゴリや品目はどのあたりですか？',
              dialogue:
                'ええと、内訳までは精査していないんです。売れ残りが目立つ売り場はある気がしますが、品目ごとの金額は、手元の廃棄実績を並べ直してみないと言えません。店舗で何がどれだけ残るかの肌感覚なら、今日同席している店長の岡田さんが一番詳しいですよ。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c3_s4'],
              feedbackTag: 'partial',
              cutInText: '店長の証言が出現！',
              coachingFeedback:
                '「全商品」という大きな言葉を内訳へ分解できました。廃棄の偏りの輪郭と、店長の追加証言（④）を引き出せています。同じ発言を数字で続けて問い詰めると信頼が下がる（-8）ので、別の発言に切り口を挟んでから、もう一度この論点を具体化すると偏りを確定できます。',
            },
            card_why_now: {
              playerQuestion:
                '今このタイミングで、全商品を対象にした自動発注が経営会議で求められている背景を教えてください。',
              dialogue:
                '廃棄の額が年々大きくなっていて、専務からも「手を打て」と言われていまして。ただ、どの売り場で何がどれだけ残るかの肌感覚なら、今日同席している店長の岡田さんが一番詳しいですよ。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c3_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '経営の焦りと店長の追加証言（④）を引き出せました！まだ「全体の数字」の話にとどまっているので、「数字・頻度を聞く」で品目レベルの偏りまで落とし込むのが次の一手です。',
            },
            card_budget_deadline: {
              playerQuestion:
                '全商品を自動発注にする前提で、使える予算と期限の枠を先に教えていただけますか？',
              dialogue:
                '全商品となると、見積もりは対象が決まらないと出せないんです。廃棄の記録はあるものの、どの商品にどれだけ出ているかは集計し直さないと正確には言えなくて……どこから手をつけるかが先かもしれません。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '予算・期限を聞くのは自然な確認ですが、対象が「全商品」のままでは見積もりが出ません。返答から「廃棄の内訳が精査されていない」ことが見えました。「数字・頻度を聞く」で廃棄の内訳を確認し、対象を絞り込む流れにつなげましょう。',
            },
            default_miss: {
              playerQuestion: '全商品を自動発注にするという方針について確認させてください。',
              dialogue:
                'そこは経営会議で決まった方針ですので……もう少し、廃棄の中身の話から聞いてもらえますか。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：方針の是非ではなく、まず廃棄ロスの中身が分かっていないのが現状です。「数字・頻度を聞く」で数字の内訳を確認しましょう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '全商品とのことですが、廃棄の金額で見たとき、上位の品目にどれくらい偏っていますか？',
              dialogue:
                '金額順ですか……いま手元の廃棄実績を、品目ごとに並べてみますね。……出ました。弁当・惣菜・日配品の上位30品目だけで、廃棄の6割を占めています。しかも天気や特売で需要がすごく振れる商品ばかりです。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因はここだ！',
              coachingFeedback:
                '具体化を重ねて、廃棄の6割が上位30品目に集中するという真因（P-01）を確定し、AP返却も獲得。全商品を一律に自動化するより、まず効く30品目に絞る発想の土台ができました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '品目偏り特定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますと、廃棄ロスの中身（どの品目にどれだけ出ているか）はまだ数字で見えていない、まずそこを確かめるのが先、という認識で合っていますか？',
              dialogue:
                'ええ、おっしゃる通りです。弁当や惣菜あたりが目立つ、という印象はありますが、品目ごとの正確な割合は私も把握できていないので、廃棄の実績を集計して確かめたいですね。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '認識は揃いましたが、偏りの中身（品目数・割合）はまだ誰からも聞けていません。要約で数字を言い当てて確定はできないので、「数字・頻度を聞く」で、廃棄金額が上位の品目にどれだけ偏っているかを確認しましょう。',
            },
          },
        },
        {
          id: 'c3_t2',
          phrase: 'POSデータは全店5年分そろっている',
          panelId: 'c3_p_data_mine',
          effectiveCardIds: ['c03_pos_audit'],
          partialCardIds: ['card_concrete', 'card_budget_deadline', 'card_why_now'],
          questionChoices: {
            c03_pos_audit: [
              {
                id: 'c3_t2_c03_pos_audit_best',
                utterance:
                  'POSの項目を教えてください。売れた数のほかに、夕方に売り切れた時刻や、天気・チラシの情報は入っていますか？',
                grade: 'best',
                coachingFeedback:
                  '項目名を「売れた数以外に何があるか」と開き、さらに売り切れ時刻・天気・チラシという具体的な候補を例示して聞く、クローズドな確認質問（チェックリスト型）が決まりました。相手が気づいていない抜けを、責めずに自分で確認できる形で出せるため、盲点に気づいてもらいやすくなります。',
              },
              {
                id: 'c3_t2_c03_pos_audit_ok',
                utterance:
                  '5年分のPOSデータには、売上のほかにどんな項目が入っているのでしょうか？ ざっとで構いませんので教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '売上数量と金額、それに時間帯別の売れ行きは取れています。それ以外となると……細かい項目は、システム担当に確認しないと分かりませんね。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '項目を聞く方向は正しいのですが、「どんな項目が」とだけ聞くと、相手は手元にある売上系の項目を答えて終わりがちです。「売り切れた時刻」「天気・チラシ」など、抜けていそうな情報を具体的に挙げて有無を聞くと、一度で盲点まで届きます。',
              },
              {
                id: 'c3_t2_c03_pos_audit_bad',
                utterance:
                  'POSが売れた数しか記録していないなら、そのデータでは予測が作れないと思うんですが、データを一から取り直すつもりはありますか？',
                grade: 'bad',
                dialogueOverride:
                  'えっ、一から取り直し……？ 5年分あるデータを使えないと言われても困ります。まだ中身も確認できていないのに、そこまで言い切られると、こちらも身構えてしまいますね。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  '確認の前に「予測が作れない」と結論を先取りし、さらに取り直しという大きな判断まで迫ってしまいました。相手には「手持ちの資産を否定された」と聞こえます。まず項目の有無を事実として聞き、結論は相手が自分で気づいてから共有しましょう。',
              },
            ],
          },
          reactions: {
            c03_pos_audit: {
              playerQuestion:
                'POSには売れた数のほかに、夕方に売り切れた時刻や、天気・チラシ・近隣イベントの情報は記録されていますか？',
              dialogue:
                'えっ……POSにあるのは売れた数と金額、時間帯別の売れ行きまでです。売り切れた時刻は残っていませんし、チラシや天気も別管理で、POSとは繋がっていません。そこは盲点でした！',
              expression: 'sweating',
              trustDelta: 7,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '欠品バイアスを暴いた！',
              coachingFeedback:
                '超重要地雷を撃破！「POSがある＝需要が分かる」ではありません。売り切れた日の売上は本当の需要の下限にすぎず、そのまま学習すると人気商品ほど需要を低く見積もります。',
            },
            card_concrete: {
              playerQuestion:
                'POSの5年分は、具体的にどんな単位（店舗・品目・日・時間帯）で、どれくらいの量が残っているのですか？',
              dialogue:
                '全店・全品目について、日別と時間帯別の売上数量と金額が残っています。量としては十分だと思うんですが……売上以外の情報が残っているかと言われると、ちょっと確認しないと分かりません。',
              expression: 'guarded',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'データの粒度と量は確認できましたが、売上以外に何が記録されているかは本部も把握していないことが見えました。売り切れの記録などの有無はまだ未確認です。「数字・頻度を聞く」の連続は尋問疲れ（信頼-8）になるので、次は「POS項目確認」で記録の有無を確定させましょう。',
            },
            card_why_now: {
              playerQuestion:
                'POSの5年分を使って、具体的に何を予測できるようにしたいとお考えですか？',
              dialogue:
                '品目ごと・店舗ごとに、明日いくつ売れるかを予測して、その数をそのまま発注に使いたいんです。売れた数は5年分あるので、需要は分かるはずだと思っていて……。ただ、売上以外の項目がどこまで残っているかは、正直確かめていません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '目的（売れる数を予測して発注に使う）が見え、本部が「売れた数＝需要」と考えていることも分かりました。ただ、POSに何が残っていて何が残っていないかはまだ確かめていません。「POS項目確認」で、売り切れの記録などの有無を確定させましょう。',
            },
            card_budget_deadline: {
              playerQuestion:
                'POSが5年分あるとのことですが、これを使った初期の予算と期限の枠はどのくらいですか？',
              dialogue:
                'POSをそのまま使えるのか、補正やデータ連携が要るのかで工数が変わるので、中身が分かるまで見積もりは出せません。正直、売上の数量と金額以外に何が残っているのかは、私も把握しきれていなくて……。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '予算・期限を聞くのは自然な確認ですが、POSの中身が未確認のままでは工数が読めず、枠の話に進めません。返答から「売上以外の項目を本部も把握していない」ことが見えました。「POS項目確認」で記録の実態を確かめましょう。',
            },
            default_miss: {
              playerQuestion: 'POSデータが5年分あるという点について確認させてください。',
              dialogue:
                'データ量は十分あると思いますので、問題ないと思うのですが……。何を確認したいのか、もう少し教えてもらえますか？',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：データの「量」ではなく「中身」が論点です。POSにどんな項目が記録されているかを、「POS項目確認」や「数字・頻度を聞く」で聞きましょう。',
            },
          },
          chainReactions: {
            card_summarize: {
              playerQuestion:
                '整理しますと、POSで取れているのは売上の実績データで、売り切れの記録が残っているかはまだ確認できていない、という理解で合っていますか？',
              dialogue:
                'はい、その通りです。売り切れの記録や、チラシ・天気との連携があるかは、確認しないと断言できません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '取れている項目と未確認の項目を切り分けて共有できました。ただ、売り切れの記録の有無はまだ事実として聞けていません。「POS項目確認」で確定させましょう。要約だけで欠品バイアスを言い当てることはできません。',
            },
          },
        },
      ],
    },
    {
      id: 'c3_s2',
      speakerId: 'c3_dx_mgr',
      topicLabel: '② 成功の見え方と進め方',
      text: '成功したかどうかは、廃棄が減ればOKだと思っています。予算は経営会議ではまだ細かく詰めていないんですが、とにかく早く結果を出したいんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c3_t3',
          phrase: '廃棄が減ればOK',
          panelId: 'c3_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now'],
          questionChoices: {
            card_summarize: [
              {
                id: 'c3_t3_sum_best',
                utterance:
                  '整理させてください。いま伺った削減の目安だけで成功と判断してよいのか、あわせて見ておくべき数字があれば、それも含めて成功の条件として揃えておきたいのですが、いかがでしょう？',
                grade: 'best',
                coachingFeedback:
                  'プロの合意の握り方：「減らす指標」だけで決めず、あわせて見るべき数字を相手に確かめる形で、片方だけ良くなっても失敗になるリスクを先に握れています。仲間集めと決裁で示す成功基準の背骨になります。',
              },
              {
                id: 'c3_t3_sum_ok',
                utterance:
                  'まずは廃棄率の削減だけを指標にして進め、ほかの影響は現場の感覚で様子を見る、という形で合意してよろしいでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'そうですね、まず廃棄率2割減という数字を見るのは分かりやすいです。ただ、発注を絞って欠品が増えたかどうかを感覚だけで見ていると、あとで「結局どうだったのか」が言えなくなりそうで、少し心配です。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：廃棄率を主要指標に置くのは自然ですが、欠品を感覚頼みにすると判定の物差しがなくなります。「欠品率も数字で見る」ところまで合意するとベストです。',
              },
              {
                id: 'c3_t3_sum_bad',
                utterance:
                  '廃棄をできるだけゼロに近づけることを最優先にし、多少の欠品は許容したうえで発注量を絞る、という前提で合意してよろしいでしょうか？',
                grade: 'bad',
                dialogueOverride:
                  '欠品を許容して発注を絞る、ですか……。それだと売上が落ちて本末転倒ですし、店長たちにも説明できません。その前提で合意するのは難しいです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：廃棄だけを追い、欠品を許容する前提は売上機会の損失を招く危うい合意です。相手が心配している「本末転倒」そのものを握ってしまいました。',
              },
            ],
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '廃棄を減らしたいとのことですが、どのくらい改善できたら成功と言えそうでしょうか？',
              dialogue:
                'そうですね、経営会議の「3割」は全体で目指す目標なので、最初の試行では、試す品目の廃棄率を2割ほど減らせたら成功かな、と考えています。ほかに見るべきものがあるかは、まだ整理できていません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「廃棄が減ればOK」を、廃棄率-20%という目標値まで具体化できました。ただし、廃棄だけを見て良いのかはまだ不明です。続けてこの発言（マーカー）に「整理・合意形成」を当てるか、「目的・成功条件を聞く」で、片方だけ改善しても失敗になる指標（P-02）まで確定させましょう。',
            },
            card_why_now: {
              playerQuestion:
                'なぜ廃棄ロスの削減が、今の経営課題として強く求められているのですか？',
              dialogue:
                '利益を圧迫している上、環境面の目も厳しくなっていて……減らすこと自体が経営課題なんです。経営会議の「3割」は全体の目標なので、最初の試行では試す品目で廃棄率2割減くらいかな、とは思っていますが、それで合格と言っていいのかは、まだ曖昧です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '目標の目安（廃棄率2割減）と、合格の条件が曖昧という手がかりを掴みました。次はこの発言（マーカー）に「整理・合意形成」を当てるか、もう一度「目的・成功条件を聞く」で合格ラインを聞き切り、廃棄以外に悪化させたくない指標まで確定させましょう。',
            },
            default_miss: {
              playerQuestion: '成功の定義について確認させてください。',
              dialogue:
                '成功の定義ですか……廃棄が減ることだと思うんですが、もう少し具体的に聞いてもらえますか？',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：切り口が漠然としていました。「数字・頻度を聞く」で、数値目標と、悪化させたくない指標を一緒に聞くのが定石です。',
            },
          },
          chainReactions: {
            card_why_now: {
              playerQuestion:
                '廃棄を減らす目安は意識されていると思います。そのうえで、どこまで減らせたら合格で、その間に悪化させてはいけない数字はありますか？',
              dialogue:
                '最初の試行でいえば、試す品目の廃棄率2割減が合格ラインです。悪化させてはいけないのは欠品率ですね。発注を絞って欠品が増えたら売上が落ちて本末転倒なので、欠品率は今以下に保つ、という条件をセットにします。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '判定基準を確定！',
              coachingFeedback:
                '目的を聞いたうえで「合格ライン」と「悪化させない数字」を続けて聞けました。廃棄率-20%と欠品率維持のセット（P-02）が確定です。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。先ほど伺った、試す品目で廃棄率2割減を目標にする、という理解で合っていますか？ その目標を追うときに、悪化させたくない数字はほかにありますか？',
              dialogue:
                'はい、目標はそれで合っています。悪化させたくないのは欠品率ですね。発注を絞って欠品が増え、売上が落ちたら本末転倒なので、廃棄率2割減と「欠品率は今以下」をセットにしたいです。判定する期間や店舗数は、試行の枠と合わせて決めましょう。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '合格ラインを確定！',
              coachingFeedback:
                '輪郭が出た目標を「整理・合意形成」で確定できました。廃棄率-20%と欠品率維持の2本立て（P-02）は、仲間集めと決裁で示す成功基準の背骨になります。',
            },
          },
        },
        {
          id: 'c3_t4',
          phrase: 'とにかく早く結果を出したい',
          panelId: 'c3_p_budget',
          effectiveCardIds: ['card_budget_deadline'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '効果を見せるまでに使える予算と期間、最初に試す店舗数は、すでに決まっているのでしょうか？',
              dialogue:
                '経営会議としての予算はまだ精査できていないんですが、専務からは、小さく試すなら「2ヶ月・500万円・まず3店舗」までなら内々に了承する、と言われています。その範囲で効果を数字で示せなければ、追加の投資は出ません。',
              expression: 'neutral',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'パイロット枠を確定！',
              coachingFeedback:
                '「早く」の裏にある枠を、予算・期限の確認で具体値に落とせました。2ヶ月・500万円・3店舗という枠（C-01）は、提案の規模と判定方法を決める前提条件になります。経営会議の正式承認ではなく、専務の内々の了承である点も押さえておきましょう。',
            },
            card_why_now: {
              playerQuestion:
                'なぜ今、早く結果を出す必要があるのですか？ 何か期限になるイベントがありますか？',
              dialogue:
                '経営会議のスライドにもある通り、まず効果を検証して、その結果で全店展開を判断する流れなんです。だから今期中に「効果が見えそう」と言える材料がほしくて。小さく試す規模の目安も、まったくないわけではないんですが……。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '焦りの背景は掴めました。次は「予算と期限は？」や「数字・頻度を聞く」で、小さく始める枠（期間・予算・店舗数）の具体値を確定させましょう。',
            },
            card_concrete: {
              playerQuestion:
                '『とにかく早く結果を出したい』とのことですが、具体的にいつまでに、どんな結果が出れば満足ですか？',
              dialogue:
                'できれば今期のうちに、廃棄が目に見えて減っている数字を経営陣に報告したいんです。どのくらいの規模で試すかは、目安がないわけではないんですが、まだ社内に正式には出していなくて。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！スピード感と、まだ正式には出していない「規模の目安」がありそうなことが見えてきました。次は「予算と期限は？」で、その目安の期間・予算・店舗数を確定させましょう（「数字・頻度を聞く」を同じ発言に重ねるなら、信頼-8を覚悟するか、別の発言を挟んでから）。',
            },
            default_miss: {
              playerQuestion: '進め方とスケジュールについて確認させてください。',
              dialogue:
                '進め方は御社で提案してほしいところですが……何を確認したいのか、もう少し具体的に聞いてもらえますか。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「早く」の具体値が論点です。「数字・頻度を聞く」や「予算と期限は？」で、期間・金額・対象店舗数の枠を聞きましょう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '最初に試す規模の目安について、期間・予算・店舗数をそれぞれ数字で教えていただけますか？',
              dialogue:
                '経営会議としての予算はまだ精査できていないんですが、専務からは、小さく試すなら「2ヶ月・500万円・まず3店舗」までなら内々に了承する、と言われています。その範囲で効果を数字で示せなければ、追加の投資は出ません。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'パイロット枠を確定！',
              coachingFeedback:
                '「早く」の裏にある規模の目安を、期間・予算・店舗数の3つの数字に分けて聞けました。2ヶ月・500万円・3店舗という枠（C-01）は、提案の規模と判定方法を決める前提条件です。経営会議の正式承認ではなく、専務の内々の了承である点も押さえておきましょう。',
            },
            card_budget_deadline: {
              playerQuestion:
                '最初に効果を見せるための枠について、具体的な期間と予算、対象店舗数を教えてください。',
              dialogue:
                '経営会議では未精査ですが、専務が内々に了承しているのは「2ヶ月、500万円、3店舗」までです。それ以上は、成果が出てからの話になります。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠を確定チェイン！',
              coachingFeedback:
                '焦りの背景から予算・期限へと順序よく掘れました。小さな枠が先に決まっていると、提案の現実性が一気に上がります。',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約特定チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c3_s3',
      speakerId: 'c3_dx_mgr',
      topicLabel: '③ 完全自動発注のイメージ',
      text: '理想は完全自動発注です。AIの出力を本部の発注システムにそのまま流し込めば、店舗の発注作業はゼロになりますよね。店長さんたちも楽になるはずです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c3_t5',
          phrase: 'AIの出力を本部の発注システムにそのまま流し込めば',
          panelId: 'c3_p_system_mine',
          effectiveCardIds: ['c03_batch_guard', 'c03_ai_auto_check'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c3_p_root'],
          },
          questionChoices: {
            c03_batch_guard: [
              {
                id: 'c3_t5_c03_batch_guard_best',
                utterance:
                  '基幹の発注システムは、いつ何を取り込む仕組みですか？ 数量の上下限や、異常値で止まる仕組みはありますか？',
                grade: 'best',
                coachingFeedback:
                  '「いつ・何を」という取り込みの事実を先に聞き、続けて上下限・異常値停止の有無というYes/Noで確認できる質問に分けられています。仕組みを事実ベースで聞くため、システムの責任を問われている感じがせず、担当者も答えやすくなります。',
              },
              {
                id: 'c3_t5_c03_batch_guard_ok',
                utterance:
                  '基幹の発注システムは、全体としてどんな仕組みで動いているのでしょうか？ 概要だけでも教えていただけると助かります。',
                grade: 'ok',
                dialogueOverride:
                  '発注は本部のシステムで受けています、としか私は……。細かい仕様は詳しくなくて、千葉課長のほうがご存じだと思います。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '基幹に目を向けたのは良いのですが、「どんな仕組みか」は範囲が広すぎて、答える側は概要しか返せません。「いつ取り込むか」「上下限チェックはあるか」と、事故リスクに直結する点を具体的に絞って聞くと、確かな事実が取れます。',
                recoveryChoices: [
                  {
                    id: 'c3_t5_rec_ok',
                    utterance:
                      '失礼しました、千葉課長にもお伺いしたいです。発注データを取り込むタイミングと、もし桁違いの数字が入ったときに止める上下限チェックの有無を教えていただけますか？',
                    isCorrect: true,
                    dialogue:
                      'なるほど、取り込みのタイミングと上下限チェックの有無ですね。そこは私より千葉課長から直接お話しいただいた方が正確です。千葉課長、基幹側の実態をお願いできますか？',
                    expression: 'guarded',
                    trustDelta: 2,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '🔄 軌道修正成功！：同席している情シスへ視点を向け、「取り込みタイミング」と「上下限チェックの有無」に絞って聞き直せたため、千葉課長の追加証言⑤を引き出せました！次は追加証言⑤に「基幹ガード確認」を当てて地雷（LM-02）を確定しましょう。',
                  },
                  {
                    id: 'c3_t5_rec_miss',
                    utterance:
                      'なるほど、では詳しい仕様書を後日メールで送っていただければ、こちらで読み解いておきますね。',
                    isCorrect: false,
                    dialogue:
                      '仕様書は10年前の改修から更新が止まっていて、読んでも今の運用と合わない部分が多いんです……。',
                    expression: 'sweating',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：古い仕様書を待つより、この場にいる情シスへ「上下限チェックはあるか？」と1問で確かめるのがFDEの定石です。',
                  },
                ],
              },
              {
                id: 'c3_t5_c03_batch_guard_bad',
                utterance:
                  'AIの数字をそのまま基幹に流すと、バッチ連携でバリデーションがないぶんリスクが大きいですよね？ そこは御社の基幹で担保できていますか？',
                grade: 'bad',
                dialogueOverride:
                  'バリデーション……ですか。専門用語で畳みかけられても、私にはよく分からないです。それに、まるで基幹に問題があると決めつけられているようで、あまりいい気分ではありません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -11,
                coachingFeedback:
                  '専門用語を並べたうえで「リスクが大きい」と結論を前提にして聞いたため、相手には分からない話で責められているように聞こえました。相手の言葉で「上限や下限のチェックはありますか？」と事実だけを聞き、リスクの評価は確認後に自分で組み立てましょう。',
              },
            ],
          },
          unsafeReactions: {
            c03_ai_auto_check: {
              playerQuestion:
                'AIの出力をそのまま流し込むなんて、完全自動発注で本当に大丈夫なんですか？',
              dialogue:
                'いきなり「大丈夫か」と言われても……経営会議で決まった方針に、根拠なしで水を差すのは困ります。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'miss',
              cutInText: '不信感が爆発！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の廃棄の実態（P-01）をまだ確定できておらず、根拠なしに本部方針を疑う形になったため警戒されました。先に「数字・頻度を聞く」で廃棄の偏りを確認するか、「基幹ガード確認」で事実から入りましょう。',
            },
          },
          reactions: {
            c03_ai_auto_check: {
              playerQuestion:
                '廃棄が天気や特売で大きく振れる品目に集中している実態を踏まえると、AIの数字を基幹へそのまま直結して、もし桁違いの数字が出たときに、止める仕組みはあるのでしょうか？',
              dialogue:
                '……同席している情シスの千葉です、そこは私から。発注システムは夜間から朝にかけてのバッチで数量を取り込むだけで、上下限のチェックはありません。桁違いの数字が流れ込んだら、止める手段がないんです。',
              speakerId: 'c3_it_mgr',
              expression: 'guarded',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '完全自動の穴を突いた！',
              coachingFeedback:
                '廃棄の偏りという根拠を握ったうえでの切り込みが決まりました！「流し込めば自動」という前提に対し、同席していた情シスの千葉課長が、夜間〜朝バッチ取り込み・上下限チェックなしという事実を自ら認めました（LM-02）。',
            },
            card_budget_deadline: {
              playerQuestion:
                'AI出力を基幹発注へ流す前提で、連携にかけられる予算と期限の枠を教えてください。',
              dialogue:
                '予算の話の前に、基幹側がAIの数字をどう受け付けるのか、私が把握できていないんです。改修が要るのかどうかで枠は変わるので、先に情シスの千葉課長に確認してもらえますか。',
              expression: 'sweating',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：基幹の取り込み方式や上下限ガードが未確認では、連携に必要な改修工数が読めず、予算・期限を聞いても答えが定まりません。先に「基幹ガード確認」で仕様と事故リスクを確かめ、必要な工数が見えてから枠を聞きましょう。',
            },
            c03_batch_guard: {
              playerQuestion:
                '基幹の発注システムは、どのタイミングで何を取り込みますか？ 数量の上下限チェックや、異常値を止める仕組みはありますか？',
              dialogue:
                '夜間から朝にかけてのバッチで取り込む、と聞いています。上下限のチェックは……私は把握していません。千葉課長に詳しく聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c3_s5'],
              feedbackTag: 'partial',
              cutInText: '情シスの証言が出現！',
              coachingFeedback:
                '基幹側の仕様が未確認という手がかりを掴み、情シスの追加証言（⑤）が出現しました。出現した発言へ「基幹ガード確認」をもう一度当てて、事故リスクを確定させよう！',
            },
            card_concrete: {
              playerQuestion:
                '『そのまま流し込む』とは、具体的にどの仕組みを通じて、いつ発注に反映されるのですか？',
              dialogue:
                'それが、基幹側の詳しい仕様は私も分かっていなくて……。情シスの千葉課長に同席してもらっているので、聞いてみてください。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c3_s5'],
              feedbackTag: 'partial',
              cutInText: '情シスの証言が出現！',
              coachingFeedback:
                '「本部のシステムに流せば自動」の具体性の薄さを突き、情シスの追加証言（⑤）を引き出せました。続けて「基幹ガード確認」で事故リスクを確定させましょう。',
            },
            card_why_now: {
              playerQuestion:
                'AIの出力をそのまま発注システムに流し込む形にしたい、一番の狙いは何でしょうか？',
              dialogue:
                '狙いは、店舗の朝の発注作業をなくすことです。ただ、流し込む部分の仕組みは情シス任せで、基幹側がどう受け取るのかは私も分かっていなくて……。千葉課長に同席してもらっているので、聞いてみてください。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c3_s5'],
              feedbackTag: 'partial',
              cutInText: '情シスの証言が出現！',
              coachingFeedback:
                '狙い（発注作業をなくしたい）と、つなぎ方を本部が把握していないことが見えました。情シスの追加証言（⑤）も出ています。次は「基幹ガード確認」で、取り込み方式と上下限チェックの有無を事実として確かめましょう。',
            },
            default_miss: {
              playerQuestion: '発注システムへの連携方法について確認させてください。',
              dialogue:
                '連携はシステムの話ですので、もう少し具体的に何を確認したいか教えてもらえますか？',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：基幹との連携は技術仕様の論点です。「基幹ガード確認」で、取り込み方式と上下限チェックの有無を事実として聞きましょう。',
            },
          },
          chainReactions: {
            c03_batch_guard: {
              playerQuestion:
                '基幹の発注システムは、いつ何を取り込む仕組みですか？ 数量の上下限や、異常値で止まる仕組みはありますか？',
              speakerId: 'c3_it_mgr',
              dialogue:
                '基幹担当の千葉です。取り込みは夜間から朝にかけてのバッチだけで、数量の上下限チェックも、異常値で止める仕組みもありません。ガードなしで直結すれば、異常な数字がそのまま発注になってしまいます。今の基幹のまま完全自動にするのは危険です。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '誤発注リスクを確定！',
              coachingFeedback:
                '完璧な基幹チェイン！夜間〜朝バッチと上下限ガード不在という地雷（LM-02）を確定しました。AI出力を直結する設計の事故リスクを、事実で示せます。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '基幹事故リスク特定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますと、AIの出力を基幹がどう受け取るのか、異常値を止められるのかは、本部ではまだ確認できておらず、基幹担当の千葉課長に確かめる必要がある、という認識で合っていますか？',
              dialogue:
                'はい、そうです。基幹側の受け取り方や数量のチェックについては、私では分かりません。千葉課長に確認しましょう。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'rapport',
              cutInText: '認識一致！',
              coachingFeedback:
                '本部では基幹側の受け取り方も異常値の扱いも把握していない、という現状を整理できました。確定は基幹担当の千葉課長の証言（⑤）や「基幹ガード確認」で取りましょう。',
            },
          },
        },
        {
          id: 'c3_t6',
          phrase: '店長さんたちも楽になるはず',
          panelId: 'c3_p_manager_mine',
          effectiveCardIds: ['c03_manager_kpi'],
          partialCardIds: ['c03_morning_ops', 'card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c03_manager_kpi: [
              {
                id: 'c3_t6_c03_manager_kpi_best',
                utterance:
                  'AIの数字どおりに発注して廃棄が出た場合、店舗の損益や店長さんの査定は、誰の責任として扱う想定でしょうか？',
                grade: 'best',
                coachingFeedback:
                  '「店長を責める」のではなく、廃棄が出たという具体的な場面を置いて、責任の扱いを「想定」として聞けています。仮定の場面設定と主語の切り分け（誰の責任か）で、相手が防衛的にならずに、制度の未整備という事実を自分の口で認められる質問です。',
              },
              {
                id: 'c3_t6_c03_manager_kpi_ok',
                utterance:
                  '店長さんたちが、AIの数字に従って廃棄が出たとき、評価面での不安は出ないでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'うーん、不安に思う店長さんもいるかもしれませんね。ただ、評価の話は人事のほうの領域でして、私はそこまで詰めて考えたことはなくて……。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -3,
                revealOverride: 'hinted',
                coachingFeedback:
                  '店長の不安に目を向けた点は良いのですが、「不安は出ないか」というふわっとした聞き方だと、「出るかもしれない」程度の感想で終わってしまいます。「損益」「査定」と「誰の責任か」を名指しで聞くと、未定義という事実まで届きます。',
                recoveryChoices: [
                  {
                    id: 'c3_t6_rec_ok',
                    utterance:
                      'もう少し具体的に確認させてください。AIの数字どおりに発注して大量廃棄が出た場合、店舗の損益や店長の査定は誰の責任として扱うルールになっていますか？',
                    isCorrect: true,
                    dialogue:
                      'それは……決まっていません。AIの数字で廃棄が出ても、店長の評価は今まで通りだと思います。だとすると、店長たちが素直に従うとは限りませんね……。',
                    expression: 'sweating',
                    trustDelta: 2,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「不安」という曖昧な表現から「損益・査定の責任ルール」へ踏み込み直し、責任分界の未定義（LM-03）を確定できました！',
                  },
                  {
                    id: 'c3_t6_rec_miss',
                    utterance:
                      'では導入時に店長さん向け説明会を開いて、AIを信頼して使ってもらえるよう丁寧に周知しましょう。',
                    isCorrect: false,
                    dialogue:
                      '説明会は大事ですが、査定の仕組みが変わらないまま「信頼して使って」と言っても、現場の不安は消えない気がして……。',
                    expression: 'guarded',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：説明会では査定責任のギャップは埋まりません。まず「廃棄が出たときの損益・査定は誰の責任か」を制度の事実として確定させるのが正解でした。',
                  },
                ],
              },
              {
                id: 'c3_t6_c03_manager_kpi_bad',
                utterance:
                  '結局、店長さんたちは査定が心配で抵抗しているだけですよね？ 本部としては、そこは割り切って使ってもらうしかないと思いますが。',
                grade: 'bad',
                dialogueOverride:
                  '抵抗している「だけ」と言われると……。店長さんたちは現場の責任を背負っているんです。割り切れという話にされると、私も本部の人間として答えづらいですね。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -13,
                coachingFeedback:
                  '「抵抗しているだけ」と店長の心理を決めつけたうえで、「割り切れ」と結論まで先に出してしまいました。相手の立場（現場を守りたい本部の担当者）からは、現場の事情を切り捨てる提案に聞こえます。まず「責任の扱いはどうなっていますか？」と制度の事実を聞きましょう。',
              },
            ],
          },
          reactions: {
            c03_manager_kpi: {
              playerQuestion:
                'AIの数字どおりに発注して大量廃棄が出た場合、店舗の損益や店長の査定は誰の責任になるのでしょうか？',
              dialogue:
                'それは……決まっていません。AIの数字で廃棄が出ても、店長の評価は今まで通りだと思います。だとすると、店長たちが素直に従うとは限りませんね……。',
              expression: 'sweating',
              trustDelta: 7,
              revealTo: 'unlocked',
              unlockStatementIds: ['c3_s4'],
              feedbackTag: 'landmine_hit',
              cutInText: '責任の空白を暴いた！',
              coachingFeedback:
                '超重要地雷を撃破！「楽になるはず」の裏にある責任分界の未定義（LM-03）を暴きました。技術が完璧でも、責任の所在が曖昧だと現場は手動で上書きし、導入は形骸化します。',
            },
            card_budget_deadline: {
              playerQuestion:
                '店長さんたちに使ってもらう前提で、現場の定着にかけられる予算と期限の枠を教えてください。',
              dialogue:
                '予算と期限ですか……。店長さんたちが実際にどう発注していて、AIの数字を受け入れてくれるのか、私もまだ掴めていないんです。現場の様子が分からないまま枠を決めても、的外れになりそうで。',
              expression: 'neutral',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：店長の発注の実態と責任の受け止め方が未確認のうちは、現場の定着に必要な工数や進め方が読めず、予算・期限を聞いても噛み合いません。先に「店舗の朝発注の確認」で行動の事実を聞き、信頼を築いてから「店長査定確認」へ進みましょう。',
            },
            c03_morning_ops: {
              playerQuestion:
                '店長さんは毎朝、何を見てどう発注数を決めていますか？ 数字を手で直すのはどんなときでしょう？',
              dialogue:
                '私も現場の細かいところまでは……。岡田店長が詳しいので、そのまま話してもらいますね。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c3_s4'],
              feedbackTag: 'partial',
              cutInText: '店長の証言が出現！',
              coachingFeedback:
                '本部が現場の判断の中身を知らない、という手がかりを掴み、店長本人の証言（④）を引き出せました。責任の扱いは、佐伯さんに聞いても店長に聞いても同じ一つの論点です。どちらで確かめる場合も「店長査定確認」は信頼55以上が必要なので、まず信頼を築いてから踏み込みましょう。',
            },
            card_concrete: {
              playerQuestion:
                '『店長さんたちも楽になる』とのことですが、店長は朝のどの作業に具体的に時間を取られているのでしょうか？',
              dialogue:
                '毎朝8時の発注締めまでに、売れ行きや天気を見ながら品目ごとの数を打ち込むのに、結構な時間がかかっていると聞いています。そこが楽になるはず、と思っているんですが…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！店長が朝の発注作業に追われていることは見えてきました。この地雷を確定させるのは、信頼を築いたうえでの『店長査定・責任分界の確認』です。現場の本音は『店舗の朝発注ルーティン確認』で店長本人の証言を引き出すと近道です。',
            },
            card_why_now: {
              playerQuestion:
                '店長さんたちの作業が楽になったら、その先で何を実現したいとお考えですか？',
              dialogue:
                '浮いた時間で、売場づくりや接客に手をかけてほしいんです。……ただ、店長たちがAIの数字をどう受け止めるかは、正直まだ直接聞けていません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「楽になる」の先にある狙いと、店長の受け止めを本部がまだ確かめていないことが見えました。現場の本音は「店舗の朝発注ルーティン確認」で行動の事実から、責任の扱いは信頼を築いてから「店長査定確認」で確かめましょう。',
            },
            default_miss: {
              playerQuestion: '店長さんたちの受け止め方について確認させてください。',
              dialogue:
                '店長さんたちは喜んでくれると思いますが……何か気になる点がありますか？',
              expression: 'neutral',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「喜ぶはず」という本部の期待を、そのまま漠然と確認してしまいました。現場の本音は「店舗の朝発注の確認」や、信頼を築いた上での「店長査定確認」で事実から聞きましょう。',
            },
          },
          chainReactions: {
            c03_manager_kpi: {
              playerQuestion:
                'AIの数字に従って廃棄が出た場合、損益や査定は誰の責任になりますか？ 責任が決まらないまま導入すると、店長は数字をどう扱うと思われますか？',
              dialogue:
                '責任の所在は、正直まだ決まっていません。責任を負わされるなら、店長は信用できない数字を手で直しますよね。責任分界を先に決めないと、導入しても使われません。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '責任分界の地雷を確定！',
              coachingFeedback:
                '現場の証言と組み合わせた見事なチェイン！店長の上書き心理と責任の空白（LM-03）を確定。運用設計に「誰が最終承認するか」だけでなく、「AI起因の損失と店長査定をどう扱うか」の合意を入れる必要性が明確になりました。',
              comboTrigger: {
                group: 'org',
                apRefund: 1,
                bonusTrust: 5,
                label: '現場責任特定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますと、店長さんたちがAIの数字をどう受け止めるかや、運用面の懸念は、本部ではまだ把握しきれていない、という理解で合っていますか？',
              dialogue:
                'はい……そこは正直、想像でしか話せていません。現場の受け止めや運用面の懸念は、岡田店長に直接確認した方がよさそうですね。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'rapport',
              cutInText: '認識一致！',
              coachingFeedback:
                '本部が把握している範囲と、現場にしか分からない範囲を切り分けて整理できました。責任や上書きの本音は、岡田店長の証言（④）や、信頼を築いたうえでの「店長査定確認」で確定させましょう。',
            },
          },
        },
      ],
    },
    {
      id: 'c3_s4',
      speakerId: 'c3_store_mgr',
      topicLabel: '④ 店長の朝8時（追加証言）',
      text: '店長の岡田だ。毎朝8時の締めまでに、天気と特売チラシを見ながら発注数を決めてる。夕方に弁当が売り切れても「完売」としか残らないし、AIの数字に根拠がなけりゃ、廃棄が出て怒られる俺たちが結局手で直すだけだよ。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c3_t7',
          phrase: '夕方に弁当が売り切れても「完売」としか残らない',
          panelId: 'c3_p_data_mine',
          effectiveCardIds: ['c03_pos_audit'],
          partialCardIds: ['card_concrete', 'c03_morning_ops'],
          reactions: {
            c03_pos_audit: {
              playerQuestion:
                '夕方に売り切れた時刻や、その日買えなかったお客様の数は、システムのどこかに残っていますか？',
              dialogue:
                'どこにも残ってない。POSは売れた分しか映らんし、チラシも天気も運動会の日取りも、俺の頭の中にしかないんだ。',
              expression: 'neutral',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場が裏付けた！',
              coachingFeedback:
                '本部の「POSがある」という言葉を、店長の証言で裏付けて確定できました。データの穴は、実際に使う現場の人に聞くのが一番確実です。',
            },
            card_concrete: {
              playerQuestion:
                '弁当が売り切れる日は、具体的に週に何回くらい、何時ごろに売り切れることが多いですか？',
              dialogue:
                '週末や晴れた日なら、夕方の早いうちに売り切れることもざらだ。翌日の発注は、その感触を思い出して俺の勘で上乗せしてる。ただ、何時に売り切れたかを帳面に付けてるわけじゃないからな。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '売り切れの頻度と、店長が勘で補っている実態が見えました。ただ、POSやシステムに何が残り何が残らないかは、まだ項目として確かめていません。「POS項目確認」で記録の有無を確定させましょう。',
            },
            c03_morning_ops: {
              playerQuestion:
                '朝の発注では、前日の売り切れをどう考慮して数を決めていますか？',
              dialogue:
                '前の日に早く売り切れたら、その分を足して頼んでる。ただ、記録に残ってないから、新人には引き継げないんだよな。',
              expression: 'neutral',
              trustDelta: 5,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '店長が頭の中で欠品を補正している手がかりを掴みました。「POS項目確認」で、システムに残る情報と残らない情報を確定させましょう。',
            },
            default_miss: {
              playerQuestion: '売り切れ時のデータの扱いについて確認させてください。',
              dialogue:
                'うーん、何が聞きたいのかよく分からんな。もっと具体的に聞いてくれ。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：店長に抽象的な質問をしてしまいました。「POS項目確認」で、システムに残る情報と残らない情報を具体的に聞きましょう。',
            },
          },
          chainReactions: {
            c03_pos_audit: {
              playerQuestion:
                'その売り切れた時刻や、買えなかったお客様の数は、POSやほかのシステムのどこかに記録として残っていますか？',
              dialogue:
                'どこにも残ってない。POSは売れた分しか映らんし、チラシも天気も運動会の日取りも、俺の頭の中にしかないんだ。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場が裏付けた！',
              coachingFeedback:
                '店長の肌感覚を、記録の有無という事実で確定できました（LM-01）。売り切れた日の売上は本当の需要の下限にすぎず、補正せずに学習すると人気商品ほど需要を低く見積もります。',
            },
            card_summarize: {
              playerQuestion:
                '整理しますと、売り切れは珍しくなく、翌日の発注は店長の勘で補っている、という理解で合っていますか？',
              dialogue:
                'ああ、そういうことだ。ただ、システムに何が残ってて何が残ってないかまでは、ちゃんと確かめてから言ってくれ。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '認識一致！',
              coachingFeedback:
                '店長の補正の実態は共有できましたが、記録の有無はまだ事実として聞けていません。要約だけでは確定できないので、「POS項目確認」で残る情報と残らない情報を確かめましょう。',
            },
          },
        },
        {
          id: 'c3_t8',
          phrase: '廃棄が出て怒られる俺たちが結局手で直す',
          panelId: 'c3_p_manager_mine',
          effectiveCardIds: ['c03_manager_kpi'],
          partialCardIds: ['c03_morning_ops', 'card_concrete'],
          reactions: {
            c03_manager_kpi: {
              playerQuestion:
                'AIの数字どおりに発注して廃棄が出た場合、店長の査定や店舗の損益は、どう扱われる想定でしょうか？',
              dialogue:
                '今は、廃棄が出たら店長の評価に響く。AIのせいだとしても、評価が変わるなんて話は聞いてない。だから根拠のない数字は信じられんし、手で直すさ。せめて試しの間くらい、AIで出た廃棄は本部が持つ、査定には響かせない、と決めてくれるなら話は別だがな。',
              expression: 'angry',
              trustDelta: 7,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '責任の空白が露呈！',
              coachingFeedback:
                '店長本人から責任分界の未定義（LM-03）を確定させました。信頼が十分な段階で査定の話題に踏み込めたのが勝因。怒りの裏には、守りたいものがあります。',
            },
            c03_morning_ops: {
              playerQuestion:
                'もし導入後に、AIの数字と店長の見立てが違ったら、どうされるおつもりですか？',
              dialogue:
                '自分の見立てを優先するに決まってるだろ。廃棄の責任は俺が負うんだから。',
              expression: 'guarded',
              trustDelta: 5,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '導入後も店長が自分の見立てを優先しそうだ、という手がかりを掴みました。次は「店長査定確認」で責任の所在そのものを確定させましょう。',
            },
            card_concrete: {
              playerQuestion:
                '『手で直す』のは、具体的にどんな場面になりそうですか？ 今の発注でも直す場面はありますか？',
              dialogue:
                '今でも、天気が急に変わった日や特売がある日は、本部の標準の数を大抵直してるな。AIがそれを分かってる保証がないから、導入しても同じように直すことになる。',
              expression: 'guarded',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '店長が上書きする場面の輪郭が掴めました。次は責任の話（「店長査定確認」）に進むと、本音を確定できます。',
            },
            default_miss: {
              playerQuestion: '店長さんのお気持ちについて確認させてください。',
              dialogue:
                '気持ちを聞かれても困る。現場の話をするなら、具体的に聞いてくれ。',
              expression: 'angry',
              trustDelta: -7,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：感情を漠然と聞いてしまい、現場に警戒されました。「店舗の朝発注の確認」で行動の事実から入り、信頼を築いてから責任の話へ進みましょう。',
            },
          },
          chainReactions: {
            c03_manager_kpi: {
              playerQuestion:
                'つまり、責任の所在が決まらない限り、店長は自分の判断で数字を上書きし続ける、ということで間違いありませんか？',
              dialogue:
                'その通りだ。責任の線引きと、数字の根拠が見えるなら、俺だって使ってみる。試しの間のAIの廃棄は本部持ちで査定に響かせない、最後に決めるのは俺、くらいは決めてもらわんとな。そこが決まらないなら、手で直すだけだ。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '店長の本音を確定！',
              coachingFeedback:
                '2段階で本音を引き出せました。「責任分界」と「根拠の見える数字」が揃えば使う、という条件は、そのまま運用設計の要件になります。',
              comboTrigger: {
                group: 'org',
                apRefund: 1,
                bonusTrust: 5,
                label: '現場責任特定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますと、責任の所在が曖昧なうえに根拠も見えない数字だと、店長は手で直すしかない、という理解で合っていますか？',
              dialogue:
                'まあ、そういうことだ。……だがな、廃棄が出たら俺の評価がどうなるのか、そこまで聞く気があるなら、もう少し腹を割って聞いてくれ。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '認識一致！',
              coachingFeedback:
                '店長の気持ちは受け止められましたが、「廃棄が出たときの損益・査定は誰の責任か」はまだ事実として聞けていません。責任の扱いは要約では確定できないので、信頼を築いたうえで「店長査定確認」で確かめましょう。',
            },
          },
        },
      ],
    },
    {
      id: 'c3_s5',
      speakerId: 'c3_it_mgr',
      topicLabel: '⑤ 情シス課長の警告（追加証言）',
      text: '情シスの千葉です。発注システムは夜間から朝にかけてのバッチで発注を取り込む仕組みでして、数字の上下限チェックもありません。AIの数字が何かの拍子に桁違いになっても、流れ込んだら止める手段がないんです。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c3_t9',
          phrase: '流れ込んだら止める手段がないんです',
          panelId: 'c3_p_system_mine',
          effectiveCardIds: ['c03_batch_guard'],
          partialCardIds: ['card_concrete', 'c03_ai_auto_check'],
          reactions: {
            c03_batch_guard: {
              playerQuestion:
                '上下限チェックがない場合、たとえば異常な数字が入ったら、実際にはどんな事故になりますか？ 止められるタイミングはありますか？',
              dialogue:
                '以前、入力ミスで牛乳を桁違いに発注した事故がありました。バッチに載ったら、翌朝トラックが来るまで誰も止められない。AIの数字を直結するなら、上限キャップと異常値の検知は必須です。',
              expression: 'angry',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '誤発注リスクを暴いた！',
              coachingFeedback:
                '情シス課長の過去の事故体験まで引き出し、基幹の事故リスク（LM-02）を確定しました。「止める手段がない」という事実が、安全キャップ設計の根拠になります。',
            },
            card_concrete: {
              playerQuestion:
                '『止める手段がない』とは、具体的にどういう仕組みの制約があるのでしょうか？',
              dialogue:
                '夜間にバッチで一括取り込みする方式で、数量を検証する工程が入っていません。もう少し詳しく話すなら、実際の事故の話もしないといけませんね。',
              expression: 'guarded',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '仕組みの制約という手がかりを掴みました。次は「基幹ガード確認」で、事故リスクの中身まで確定させましょう。',
            },
            c03_ai_auto_check: {
              playerQuestion:
                '止める手段がない状態で自動発注を直結すると、異常値が出たときの安全装置がないことになりますよね？',
              dialogue:
                'その通りです。夜間の自動取り込みに上限チェックが入っていないので、そのまま直結されたら事故を防げません。過去の事故も含めて、基幹側の制約を確認してほしいです。',
              expression: 'guarded',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '安全装置の不在を的確に突きました！過去の事故と必須ガード条件（LM-02）を確定させるには「基幹ガード確認」を当てよう。',
            },
            default_miss: {
              playerQuestion: '基幹システムの運用について確認させてください。',
              dialogue:
                '運用の何を知りたいのか、もう少し絞ってもらえますか。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：情シスには仕様と事故リスクの観点で聞く必要があります。「基幹ガード確認」で上下限チェックの有無と事故時の影響を事実として聞きましょう。',
            },
          },
          chainReactions: {
            c03_batch_guard: {
              playerQuestion:
                'ということは、AI出力を直結する場合には、上下限キャップと異常値アラートを設計に入れる必要がある、という理解でよろしいですか？',
              dialogue:
                'その通りです。ガードを入れて、人が確認してから流す形なら、検討できます。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '基幹事故リスクを確定！',
              coachingFeedback:
                '2段階で情シスの本音と設計条件まで引き出せました。反対の裏にある「安全に流すなら検討できる」という条件を掴めたのが収穫です。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '基幹事故リスク特定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますと、基幹は夜間バッチ取り込みで上下限ガードがなく、一度流れたら止められない、という理解で合っていますか？',
              dialogue:
                'はい、仕組みとしてはその通りです。ただ、実際に何が起きるのか、どこで止めるべきなのかは、もう一歩踏み込んで確認してもらった方がいいと思います。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '認識一致！',
              coachingFeedback:
                '情シスの説明を正しく受け止められました。ただ、事故の実態と、どこに安全装置が要るかはまだ聞けていません。「基幹ガード確認」で、異常値が入ったときに何が起きるかまで確かめると、連携設計の根拠になります。',
            },
          },
        },
      ],
    },
  ],
  globalCardActions: [
    {
      cardId: 'card_summarize',
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまで伺った内容を一度整理させてください。分かったことと、まだ確かめられていないことを分けたうえで、無理のない現実解を一緒に描きたいと考えています。',
        dialogue:
          'ありがとうございます。本部で想像していたよりずっと整理されていて、助かります。現場の事情も含めて、一緒に考えてもらえそうですね。',
        speakerId: 'c3_dx_mgr',
        expression: 'impressed',
        trustDelta: 16,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで警戒解除！',
        coachingFeedback:
          '新発見が溜まった節目での中間サマリーが成功！本部の前のめりな空気を整理し、信頼を積み上げられました。「店長査定確認」（信頼55以上で使用可）のような踏み込んだ確認は、こうした節目のあとが聞きどきです。',
      },
    },
    {
      cardId: 'c03_hitl_mvp',
      minUnlockedPanels: 3,
      // 責任分界（LM-03）と基幹の安全（LM-02）を確認済みでなければ、確定した突破口にはしない
      requiredPanelIds: ['c3_p_manager_mine', 'c3_p_system_mine'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          '店長の責任の空白と、基幹に上下限ガードがない事実を踏まえると、毎朝7時に推奨数・根拠・上下限キャップを提示して、店長がワンタップで承認・微調整する形から始めれば、承認権限と基幹の安全の方向性は定まりませんか？',
        dialogue:
          'あっ……それです！ 完全自動ではなく、朝の推奨を店長が確認して承認する形なら、承認権限も基幹の安全も筋が通りますね。ただ、AIの数字で廃棄が出たときの損失や査定をどうするかは、本部と店長会で別に決めないといけません。あとは専務に、判断の物差しと試行の枠をそろえて示せれば、小さく始められます！',
        speakerId: 'c3_dx_mgr',
        expression: 'impressed',
        trustDelta: 15,
        additionalPanelUpdates: [{ panelId: 'c3_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「推奨アシスト」解放！',
        coachingFeedback:
          '見事なピボット！店長の責任の空白（LM-03）と基幹の事故リスク（LM-02）を、「人が最後に承認する」一本の線で結ぶ切り札パネル（BT-01）を創造しました。承認権限と基幹安全の方向性を押さえたうえで切り出したから通った提案です。ただしAI起因の損失・査定の責任分界はまだ未合意なので、仲間集めで店長たちと条件をすり合わせ、決裁の場で示せる約束として固めましょう。専務に示す「成否を判断する数字」と「試行の枠」も、まだなら聞き出しておきましょう。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：自動化の範囲と形（全自動 vs 推奨アシスト）',
      promptQuestion: '需要予測AIを、発注業務のどこまで任せる形にする？',
      options: [
        {
          id: 'c3_opt_app_risky',
          chapterId: 'approach',
          title: '全商品・全店舗の完全自動発注',
          summary:
            '経営会議の方針どおり、全商品の発注をAIが自動で確定し、店舗の発注作業をゼロにする構成。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全面自動化アプローチ',
          merit:
            '店舗の発注作業が不要になり、経営会議の方針と最も近い形で効果を訴求できる。',
          assumption:
            'AIの数字を店長が信頼して従い、異常値が出ても基幹側で止まり、自動発注時の損失・査定責任について本部と店舗が合意できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            '欠品バイアス・誤発注事故・店長の手動上書きが同時に起きやすい超高リスク案。事故が起きたときの影響範囲も全店に広がる！',
        },
        {
          id: 'c3_opt_app_acc',
          chapterId: 'approach',
          title: '需要予測の参照ダッシュボード（発注は従来どおり人が実施）',
          summary:
            '上位品目の廃棄が多い実態を踏まえ、需要予測を画面で参照できるようにし、発注判断は従来通り店長が行う。',
          requiredPanelIds: ['c3_p_root'],
          grade: 'accepted',
          tagline: '参照ダッシュボードアプローチ',
          merit:
            '現場の業務フローを変えず、予測を参考情報として早く届けられる。',
          assumption:
            '店長が予測画面を見て自ら判断を改善でき、予測の根拠や操作を意識せずに活用できること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（上位30品目への集中）',
        },
        {
          id: 'c3_opt_app_best',
          chapterId: 'approach',
          title: '上位30品目に絞った推奨発注アシスト（店長が承認）',
          summary:
            '廃棄が集中する上位30品目に絞り、毎朝7時に推奨数と根拠をタブレットで提示。店長がワンタップで承認・微調整する Human-in-the-Loop 構成。',
          requiredPanelIds: ['c3_p_root', 'c3_p_breakthrough'],
          grade: 'best',
          tagline: '人間協働アプローチ',
          merit:
            '効果が集中する品目に絞るので短期間で数字を出しやすく、最終判断を店長が持てる。',
          assumption:
            '店長が朝7時の推奨を確認する時間を確保でき、対象外の品目は従来どおりの運用で問題ないこと。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + BT-01',
          targetObjectionSpeaker: '岡田店長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'data',
      chapterNumber: 2,
      label: '第2章：需要予測のデータ設計',
      promptQuestion: '予測モデルに何を学習させ、どう補正する？',
      options: [
        {
          id: 'c3_opt_data_risky',
          chapterId: 'data',
          title: 'POS5年分の売上実績をそのまま学習',
          summary:
            '全店5年分のPOS売上実績を前処理なしでそのままモデルに学習させ、最短で予測を立ち上げる構成。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '実績直接学習アプローチ',
          merit:
            '既存データだけで着手できるため、準備期間がほぼ不要で最速で立ち上がる。',
          assumption:
            'POSの売上数量が、そのまま実際の需要を表していること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            '売り切れた日の売上を需要と誤認し、人気品ほど推奨数が減って欠品が増える（欠品バイアス）リスク！',
        },
        {
          id: 'c3_opt_data_acc',
          chapterId: 'data',
          title: '売上実績に天気予報・曜日を追加して学習',
          summary:
            'POSの売上実績に、天気予報と曜日・祝日の情報を加えて予測精度を高める、標準的な需要予測構成。',
          requiredPanelIds: ['c3_p_root'],
          grade: 'accepted',
          tagline: '外部要因追加アプローチ',
          merit:
            '天候で需要が振れる品目の予測精度が上がり、短期間で標準的な構成を組める。',
          assumption:
            '売上実績が需要を概ね正しく反映していて、特売や近隣催事の影響は小さいこと。',
          tradeoff: { speed: 2, impact: 2, safety: 2 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（天候・特売の影響大）',
        },
        {
          id: 'c3_opt_data_best',
          chapterId: 'data',
          title: '欠品補正（売り切れ時刻の記録・機会損失の推定）＋特売・催事・天気の連携',
          summary:
            '過去分は時間帯別の売れ行きから売り切れ時刻を推定して機会損失を補正し、新たに始める売り切れ時刻の記録で補正の当たり外れを検証する。あわせて特売チラシ・近隣催事・天気を連携して学習する構成。',
          requiredPanelIds: ['c3_p_data_mine', 'c3_p_root'],
          grade: 'best',
          tagline: '欠品補正アプローチ',
          merit:
            '売れなかった需要まで含めて学習でき、人気品の過小予測を抑えられる。',
          assumption:
            '売り切れ時刻の記録を店舗に負担なく取れ、補正の準備期間を含めてもパイロット枠に収まること。',
          tradeoff: { speed: 1, impact: 3, safety: 3 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + P-01',
          targetObjectionSpeaker: '岡田店長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'integration',
      chapterNumber: 3,
      label: '第3章：基幹発注システムとの連携設計',
      promptQuestion: 'AIの出力を、本部の基幹発注にどうつなぐ？',
      options: [
        {
          id: 'c3_opt_int_risky',
          chapterId: 'integration',
          title: 'AI出力を基幹発注バッチへ直結',
          summary:
            '需要予測AIの出力数量を、そのまま夜間の発注バッチに取り込ませて、人手を介さず発注を確定する構成。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '基幹直結アプローチ',
          merit:
            '人手を介さず朝の締めに間に合い、運用の手間が最も小さい。',
          assumption:
            '基幹側に数量の検証機能があり、AIの異常値が出ても発注前に止められること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            'ガードのない直結で異常値が流れ込み、牛乳トラック10台分の誤発注事故が起きるリスク！',
        },
        {
          id: 'c3_opt_int_acc',
          chapterId: 'integration',
          title: '夜間バッチ連携＋担当者の目視確認',
          summary:
            '基幹の夜間バッチ連携は維持し、AI出力は本部担当者が発注前に目視で確認してから流す構成。',
          requiredPanelIds: ['c3_p_system_mine'],
          grade: 'accepted',
          tagline: '本部目視確認アプローチ',
          merit:
            '基幹の改修が不要で、本部で一括して確認できるため、情シスの了承を得やすい。',
          assumption:
            '本部担当者が52店舗分の数字を短時間で確認でき、確認が形骸化しないこと。',
          tradeoff: { speed: 2, impact: 1, safety: 3 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-02（基幹の仕様制約）',
        },
        {
          id: 'c3_opt_int_best',
          chapterId: 'integration',
          title: '上下限キャップ＋店長承認後のみ基幹へ連携',
          summary:
            '推奨数に上下限キャップと異常値アラートを設け、店長が朝8時までに承認した数量だけを、基幹の夜間〜朝バッチの取り込み枠へ連携する多重ガード設計。取り込み時刻と対象日は情シスと詰める。',
          requiredPanelIds: ['c3_p_system_mine', 'c3_p_breakthrough'],
          grade: 'best',
          tagline: '多重ガード連携アプローチ',
          merit:
            '異常値が基幹に届く前に複数の段階で止められ、情シスの懸念に正面から答えられる。',
          assumption:
            '上下限の基準を品目ごとに決める工数を確保でき、朝8時までの承認分が基幹の朝バッチの取り込みに間に合うこと（取り込み時刻と発注の対象日は情シスに要確認）。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-02 + BT-01',
          targetObjectionSpeaker: '千葉情シス課長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'pilot',
      chapterNumber: 4,
      label: '第4章：運用責任とパイロット計画',
      promptQuestion: '現場の責任と効果の判定を、どう設計して進める？',
      options: [
        {
          id: 'c3_opt_pilot_risky',
          chapterId: 'pilot',
          title: '全52店舗の一斉展開（手動上書きは原則禁止）',
          summary:
            '全52店舗へ一斉に展開し、AIの数字を正として、店長による手動上書きは原則認めない運用にする。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全店一斉展開アプローチ',
          merit:
            '全店で一気に効果が出れば、廃棄ロス4.2億円の削減インパクトを最大化できる。',
          assumption:
            '上書きを禁止しても、AI起因の損失と店長査定の扱いについて本部と店長が合意できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            '責任分界が未定義のまま上書きを禁じると、店長の反発・ボイコットで全店の運用が崩壊するリスク！',
        },
        {
          id: 'c3_opt_pilot_acc',
          chapterId: 'pilot',
          title: '3店舗×2ヶ月のパイロット＋週次の数値レビュー',
          summary:
            '専務が内々に了承している2ヶ月・500万円・3店舗の枠で試行し、毎週、廃棄や欠品の数値を振り返りながら進める。',
          requiredPanelIds: ['c3_p_budget'],
          grade: 'accepted',
          tagline: '枠内パイロットアプローチ',
          merit:
            '予算・期間・店舗数の枠に収まり、専務が了承している範囲で着手できる。',
          assumption:
            '週次レビューで十分に課題を拾え、AI起因の損失や店長査定の扱いは別途調整できること。',
          tradeoff: { speed: 2, impact: 2, safety: 2 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（2ヶ月・500万円・3店舗）',
        },
        {
          id: 'c3_opt_pilot_best',
          chapterId: 'pilot',
          title: '店長の最終承認＋損失・査定の責任合意＋2指標で判定する、2ヶ月・3店舗のパイロット',
          summary:
            '専務が内々に了承している2ヶ月・500万円・3店舗の枠で実施。最終承認は店長とし、パイロット中のAI起因の損失は本部が負担して店長査定には反映しないことを事前に合意。上書き理由も記録して予測改善に使いながら、対象品目の廃棄率-20%・欠品率維持の2つの基準で、2ヶ月後に判定する。',
          requiredPanelIds: ['c3_p_manager_mine', 'c3_p_metric', 'c3_p_budget'],
          grade: 'best',
          tagline: '責任分界＆基準判定アプローチ',
          merit:
            '承認権限と損失・査定の責任を切り分けて店長の不安を解き、専務が了承済みの枠の中で、判断できる数字を2ヶ月後に提示できる。',
          assumption:
            '損失負担と査定の扱いを本部と店長会で事前に合意でき、上書き理由の入力が負担にならず、パイロット期間内に判定に足るデータが溜まること。',
          tradeoff: { speed: 1, impact: 3, safety: 3 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-03 + P-02 + C-01',
          targetObjectionSpeaker: '村瀬専務の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c3_syn_human_guard',
      requiredOptionIds: ['c3_opt_app_best', 'c3_opt_int_best'],
      bonusScore: 15,
      label: '店長承認×多重ガードの安全設計',
      description:
        '推奨アシストと、上下限キャップ＋承認後のみ連携が噛み合い、現場の責任と基幹の安全を同時に守る設計に！',
    },
    {
      id: 'c3_syn_data_pilot',
      requiredOptionIds: ['c3_opt_data_best', 'c3_opt_pilot_best'],
      bonusScore: 15,
      label: '欠品補正×基準判定の検証パッケージ',
      description:
        '欠品バイアスを補正したデータと、廃棄率・欠品率の両立で判定するパイロットが揃い、効果を信頼できる数字で示せる！',
    },
    {
      id: 'c3_syn_grand_slam',
      requiredOptionIds: [
        'c3_opt_app_best',
        'c3_opt_data_best',
        'c3_opt_int_best',
        'c3_opt_pilot_best',
      ],
      bonusScore: 20,
      label: '需要予測AI・現場突破グランドスラム',
      description:
        '4章すべてに現場の事実で裏打ちされた方針を揃えた完成度の高い提案デッキ。店長・情シス・専務が全員うなずく！',
    },
  ],
  objections: [
    {
      id: 'c3_obj1',
      order: 1,
      speakerId: 'c3_it_mgr',
      argument:
        '待ってください。基幹の発注には数量の上下限チェックがないんです。AIが桁違いの数字を出して、そのまま朝のバッチに流れたら、牛乳が何トラックも届くことになる。誰が止めるんですか！',
      weaknessHint:
        '「基幹側の取り込みと安全確認の実態（LM-02）」と、「人が承認してから流す進め方（BT-01）」の両方で、誰がどこで止めるのかを示そう！',
      counterPanelIds: ['c3_p_system_mine', 'c3_p_breakthrough', 'c3_p_root'],
      mustIncludePanelIds: ['c3_p_system_mine', 'c3_p_breakthrough'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], integration: ['best'] },
      successCutIn: '止める条件で合意！',
      successDialogue:
        'ふむ……基幹にガードがないことを分かったうえで、店長が承認した数量だけを流す、という線で考えているわけですね。それなら条件があります。上下限キャップと異常値アラートを入れて、承認前の数字は基幹に流さないこと。その設計で進めるなら、協力しましょう。',
      partialSuccessDialogue:
        '基幹の制約は理解しているようですが、「異常値が出たとき誰がどう止めるのか」の設計がまだ具体的に見えません。もう一手、安全の根拠を示してください。',
      failDialogue:
        '基幹の現実を踏まえていない提案ですね。事故が起きてから「想定外でした」では済みませんよ。',
      successCoaching:
        '情シス課長の懸念は「ガードのない直結で誤発注が起きたら止められない」こと。LM-02（上下限ガード不在）で事実を共有し、BT-01（店長が承認してから流す進め方）で止める場所を示したことで、課長が協力の条件を自分から出してくれました。この反論が本当に収まるのは、提案書の連携設計（第3章）でもキャップと承認後のみ連携を採用している場合です。採用していなければ、着工後に約束違反として噴き出します。懸念を否定せず、設計で受け止めましょう。',
      partialCoaching:
        '基幹の制約か、止める仕組みのどちらか片方しか示せていませんでした。千葉課長の反論は「ガードがない」という事実と「誰が止めるか」の2本立てです。LM-02 と BT-01 をセットで示しましょう。',
      failCoaching:
        '情シス課長が恐れているのは、基幹に上下限ガードがないまま異常値が流れる事故です。今回の根拠はその論点に噛み合っていません。核は LM-02（夜間〜朝バッチ・ガード不在）と BT-01（人が承認してから流す設計）でした。',
      trustPenalty: -22,
      trustReward: 15,
    },
    {
      id: 'c3_obj2',
      order: 2,
      speakerId: 'c3_store_mgr',
      argument:
        'AIの数字なんて信用できん。弁当が売り切れた日の売上で学習した数字が正しいわけがないだろ。それで廃棄が出たら、怒られるのも査定が下がるのも俺だ。誰が責任を取ってくれるんだ！',
      weaknessHint:
        '「数字の信頼性に関わるデータの実態（LM-01）」と「廃棄が出たときの責任の扱い（LM-03）」の両方に答えよう！（BT-01も補強になる）',
      counterPanelIds: ['c3_p_data_mine', 'c3_p_manager_mine', 'c3_p_breakthrough', 'c3_p_root'],
      mustIncludePanelIds: ['c3_p_data_mine', 'c3_p_manager_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], data: ['best'], pilot: ['best'] },
      successCutIn: '店長の条件を引き出した！',
      successDialogue:
        '……売り切れた日のデータに穴があることも、責任が決まってないことも、分かってはいるんだな。だったら条件だ。売り切れ日の分はちゃんと補正すること。パイロット中にAIのせいで出た廃棄は本部が持って、俺の査定には響かせないこと。最終承認は俺で、直したときは理由を残す。責任を俺一人に押し付けないと約束するなら、試してやってもいい。',
      partialSuccessDialogue:
        'まだ足りんな。数字の信頼性と、廃棄が出たときの責任の扱いの両方が示されないと、結局俺は手で直すぞ。',
      failDialogue:
        'やっぱり本部は現場を分かってないな。数字だけ見て、責任は店に押し付けるんだろう。協力はできん。',
      successCoaching:
        '店長の不信は「数字の根拠」と「責任」の2つ。LM-01 でデータの穴（欠品が記録されない）を認め、LM-03 で責任が未定義なことを共有したことで、店長が「補正・損失の本部負担・査定に反映しない・最終承認」という協力の条件を自分から出してくれました。この合意が本物になるのは、提案書のデータ設計（第2章）と運用設計（第4章）でもその条件を採用している場合です。承認権限と損失・査定の責任は別の話です。反対者には機能説明より先に「あなたの立場は守られる」を伝えましょう。',
      partialCoaching:
        'データの穴か、責任分界のどちらか一方にしか答えられていませんでした。店長の反論は「数字が信用できない」と「責任を誰が取るのか」の2本立てです。LM-01 と LM-03 をペアで示しましょう。',
      failCoaching:
        '店長が気にしているのは、欠品が記録されないデータの信頼性と、廃棄時の損失・査定の責任です。今回の根拠は、その2点に答えていません。核は LM-01 と LM-03で、BT-01（店長が最終承認する型）が補強になります。',
      trustPenalty: -22,
      trustReward: 15,
    },
    {
      id: 'c3_obj3',
      order: 3,
      speakerId: 'c3_exec',
      argument:
        '4.2億円の廃棄をどうにかしたい気持ちは分かる。だが、何を、いくらで、いつまでにやって、どの数字で成否を判断するのかね？ 全店展開の前に事故を起こしては、元も子もないぞ。',
      weaknessHint:
        '「成否を判断する物差し（P-02）」と「予算・期間・店舗数の枠（C-01）」の両方で、何を・いくらで・いつまでに・どの数字で判断するかを示そう！',
      counterPanelIds: ['c3_p_metric', 'c3_p_budget', 'c3_p_root'],
      mustIncludePanelIds: ['c3_p_metric', 'c3_p_budget'],
      requiredEvidenceCount: 2,
      premiseChapters: { pilot: ['best', 'accepted'] },
      successCutIn: '専務決裁・パイロット承認！',
      successDialogue:
        '対象品目の廃棄率-20%と欠品率維持、この2つの数字で成否を判断する。しかも2ヶ月・500万円・3店舗の枠に収めるなら、事故の影響も限定的だ。経営会議の3割減は、その結果を見て対象を広げる計画で示してもらう。……その枠と物差しを守るなら、パイロットを承認しよう。',
      partialSuccessDialogue:
        '狙いは悪くない。だが「何を持って成否を判断するのか」という成功指標と、「いくらで、いつまで、何店舗で」という枠の両方が揃って初めて、経営会議に出せるのだよ。',
      failDialogue:
        'これでは経営会議に出せんな。数字も範囲も曖昧なまま、予算は出せない。見送りとさせてもらう。',
      successCoaching:
        '専務が見ているのは、ROIと事故リスクを判断できる材料。P-02 で成否を判定する数字を、C-01 で予算・期間・店舗数の枠を示し、「小さく始めて数字で判断できる」ことを見せたのが勝因です。決裁者には機能の良さより、判断の物差しを渡しましょう。',
      partialCoaching:
        '判定の物差し（何で判断するか）か、枠（いくら・いつまで・どこで）のどちらか片方だけでは、経営会議に出せません。P-02 と C-01 を組み合わせましょう。',
      failCoaching:
        '専務の問いは「どこに・いくらで・どの数字で判断するか」でした。今回の根拠はこの論点に答えていません。核は P-02（成否を判定する物差し）と C-01（予算・期間・店舗数の枠）の2枚で、P-01（廃棄が集中する品目）は対象選定を補強する根拠です。',
      trustPenalty: -25,
      trustReward: 18,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は佐伯さん）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に専務向け1枚を！',
      promptDialogue:
        'あの、今週中に村瀬専務向けの1枚サマリーを作っていただけますか？ 次の経営会議の前に、発注AIの進め方を専務に説明しておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に専務向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中にお願いします。……ただ、専務は数字に厳しいので、中身は大丈夫でしょうか。',
        },
        common_sum_b: {
          utterance:
            '承知しました。ただ、現時点で確認できている事実と、まだ未確認の点が分かれるので、その区別を明記した1枚をお出しします。専務が一番気にされる点はどこですか？',
          replyDialogue: 'ありがとうございます。専務は投資の額と、何の数字で成否を判断するかを気にします。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c3_interrupt_all_stores',
    triggerAfterTurn: 4,
    speakerId: 'c3_dx_mgr',
    title: '突発ムチャぶり：全52店舗を一気に切り替え？',
    promptDialogue:
      '他のチェーンがAI自動発注で話題になってるので、うちも全52店舗一気に切り替える前提で話していいですよね？',
    choices: [
      {
        id: 'c3_int_a',
        label: '全52店舗の一斉切り替えを前提に、スケジュールを組むと即答する',
        utterance:
          'もちろんです！ 全52店舗一斉の切り替えを前提に、導入スケジュールを組みましょう。',
        grade: 'bad',
        replyDialogue:
          'そうですか……。では来期の頭に全店で切り替える前提で、社内にも共有してしまいますよ？ 本当に大丈夫ですよね。',
        replyExpression: 'guarded',
        trustDelta: -14,
        apDelta: -1,
        coachingFeedback:
          '店ごとに立地・客層・発注の癖が違うのに一斉切り替えを約束すると、不具合が全店に同時に広がります。話題性に引っ張られず、リスクの大きさを一度言語化しましょう。',
      },
      {
        id: 'c3_int_b',
        label: '店舗ごとの特性の違いを確認させてほしいと伝える',
        utterance:
          '店舗ごとに立地や品揃えの違いがあると思うので、まずそのばらつきを教えていただけますか？ 切り替え方はそれを踏まえて考えたいです。',
        grade: 'ok',
        replyDialogue:
          'ああ、確かに店によってだいぶ違いますね。今度、店長たちにも聞いておきます。',
        replyExpression: 'neutral',
        trustDelta: 2,
        apDelta: 0,
        coachingFeedback:
          '店舗差に目を向けた良い質問です。ただ質問で終わると「結局どう進めるのか」が見えません。次の一手（小さく始める案）まで示せるとさらに良くなります。',
      },
      {
        id: 'c3_int_c',
        label: '数店舗から人が最終確認する運用で始め、実績を見て広げると提案する',
        utterance:
          '店舗ごとに立地や客層が違い、不具合が出たときの影響範囲も大きいので、まず特性の異なる数店舗で、人が最終確認する運用から始め、廃棄ロスの減り方を見て広げる進め方を提案します。',
        grade: 'best',
        replyDialogue:
          'なるほど、いきなり全店ではなく、最初に数店舗で確かめるんですね。それなら現場も安心できそうです。',
        replyExpression: 'impressed',
        trustDelta: 7,
        apDelta: 1,
        coachingFeedback:
          '「他社が話題だから」という空気に流されず、店舗差と事故の影響範囲を理由に、リスクを抑えた段階展開を示せました。人の最終確認を残す提案は、現場の責任感にも寄り添っています。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c3_burn_stockout_bias',
      triggerMissingPanelIds: ['c3_p_data_mine'],
      checkMode: 'in_proposal',
      monthsLater: 2,
      title: '欠品学習で発注数が激減—週末に人気弁当が欠品',
      summary:
        '着工2ヶ月目、売り切れ日の売上を需要と誤認して学習した結果、AIが出す人気弁当の発注数が減り続け、週末に欠品が多発。',
      story:
        '「POSが5年分あるから大丈夫」とデータを補正せずに学習させた。売り切れた日の売上が「需要の上限」と扱われ、人気の弁当ほどAIが出す発注数が少しずつ減っていった。2ヶ月後の週末、運動会の日に導入した店舗で弁当・惣菜が昼前に完売。廃棄は減ったが、欠品による売上の取りこぼしがそれを上回り、専務から「これでは意味がない」と判断された……。',
      lesson:
        'POSは「売れた数」しか映さない。売り切れた時刻や機会損失を補正せずに学習させると、人気商品ほど需要を過小評価する。POSの項目を一次確認せよ！',
      recommendedCardId: 'c03_pos_audit',
    },
    {
      id: 'c3_burn_overorder',
      triggerMissingPanelIds: ['c3_p_system_mine'],
      checkMode: 'in_proposal',
      monthsLater: 2,
      title: '異常値が直結され、牛乳トラック10台分を誤発注',
      summary:
        '着工2ヶ月目、AIの異常値が上下限ガードのない基幹発注にそのまま流れ込み、牛乳が桁違いに誤発注された。',
      story:
        '「AIの出力はそのまま基幹に流す」設計で稼働した。ある夜、データ欠損をきっかけにAIが桁違いの数字を出力し、夜間バッチがそれをそのまま取り込んだ。翌朝、牛乳を積んだトラックが10台、店の前に並んだ。基幹には上下限チェックがなく、誰も止められなかった。情シス課長は「だから言ったのに」と頭を抱え、プロジェクトは即時停止になった……。',
      lesson:
        '基幹への自動連携は、モデルの精度より先に「異常値を止める仕組み」が要る。取り込み方式と上下限ガードの有無を、情シスに一次確認せよ！',
      recommendedCardId: 'c03_batch_guard',
    },
    {
      id: 'c3_burn_store_boycott',
      triggerMissingPanelIds: ['c3_p_manager_mine'],
      checkMode: 'in_proposal',
      monthsLater: 3,
      title: '店長たちがAI数字を無視—手動上書き率9割で効果ゼロ',
      summary:
        '責任分界が決まらないまま導入した結果、店長たちがAIの数字を上書きし、効果が出ないまま「使われないシステム」に。',
      story:
        '「AIが決めるから店長は楽になるはず」と、責任の所在を決めずに稼働させた。ところが店長たちは、廃棄が出たら自分の査定に響くと分かっている。AIの数字は根拠も見えず、毎朝ほとんどの店長が手で上書きした。3ヶ月後、手動上書き率は9割。AIの効果は測れず、店長会議では「本部のおもちゃ」と呼ばれ、プロジェクトは自然消滅した……。',
      lesson:
        '技術が正しくても、責任の線引きがないと現場は動かない。AI発注で廃棄が出たときの責任と査定を、導入前に現場と合意せよ！',
      recommendedCardId: 'c03_manager_kpi',
    },
    {
      id: 'c3_burn_full_auto',
      triggerMissingPanelIds: ['c3_p_breakthrough'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c3_opt_app_risky'],
      ownBackingOnly: true,
      monthsLater: 1,
      title: '全商品の自動発注を強行—予報が外れた週末、対象店舗で一斉に過剰発注',
      summary:
        '品目を絞らず全商品の発注をAIに一任した結果、需要の振れが大きい商品群で予報の外れが同時に広がり、現場が止められないまま廃棄の山となった。',
      story:
        '経営会議の方針どおり、品目を絞らず全商品の発注をAIが自動で確定する形で稼働した。稼働1ヶ月目の週末、大型の行楽予報を受けてAIは弁当・惣菜・日配品の発注を一斉に積み増した。ところが当日は雨。全商品一括の自動確定に現場の手直しが追いつかず、月曜の朝には大量の廃棄報告が本部に届き、「AIに任せた結果がこれか」と経営会議で自動発注の凍結が決まった……。',
      lesson:
        'AIに任せる範囲を最初から全商品・全店舗にすると、1つの読み違いが全店へ同時に広がる。効果が集中する品目に絞り、人が承認してから流す形で始めよ！',
      recommendedCardId: 'c03_hitl_mvp',
    },
  ],
  // 仲間集め → 決裁バトル（ADR-0008/0014/0015）。旧 proposalChapters / objections / burnoutIfs は検査用に残す。
  // 学ばせたい因果1点: AIの数字に「誰が最後に決め、外れたら誰が持ち、どこで止めるか」を先に決めないと、
  // 自動化は現場の手直しで形だけになるか、基幹への直結で事故になる。順番は 依頼主（本部負担の約束）→ 店長（毎朝の承認）→ 情シス（承認済みだけ流す）。
  nemawashi: {
    executiveCharacterId: 'c3_exec',
    stakeholders: [
      {
        id: 'c3_nm_saeki',
        characterId: 'c3_dx_mgr',
        departmentLabel: '商品部DX推進',
        responsibility: '経営会議の方針を背負う依頼主。専務や店長会との調整役',
        openingConcern: '全自動より小さな計画を、経営会議にどう説明すればいいのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c3_mh_saeki_retreat'],
          nextConcern: {
            statement:
              '小さく始めても後退ではない、という進め方の筋は先日整理できました。経営会議に納得してもらえるよう、試行の進め方と、試行中の廃棄の持ち方を決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c3_nm_saeki_focus',
            label: '効く品目から始め、成功の基準をそろえて経営会議に出す',
            requiredPanelIds: ['c3_p_root', 'c3_p_metric'],
            alliedDialogue:
              'なるほど、経営会議の3割は、効く品目で数字を出してから広げる計画として示せばいいんですね。試行中にAIの数字で出た廃棄は本部で持ち、店長の査定には響かせない。この扱いは私が専務に通して、店長会にも説明します。',
            conditionalDialogue:
              '試行中にAIの数字で出た廃棄を本部で持つ扱いは、私が専務に通します。ただ、絞っても効く理由と、何をもって成功と言うのかがそろわないと、経営会議への説明役までは引き受けられません。',
            holdDialogue:
              'それでは経営会議に持っていけません。小さく始めても後退ではない、と言える根拠を聞かせてください。',
            endorsement: {
              id: 'c3_en_saeki',
              stakeholderId: 'c3_nm_saeki',
              title: '試行中の廃棄を本部で持つ扱いを専務に通す',
              scope:
                '試行中のAI起因の廃棄を本部負担とし、店長査定に反映しない扱いを専務に通す（全面協力のときのみ、経営会議への説明役も引き受ける）',
              condition: '絞る根拠と成功の基準がそろうまでは、経営会議への説明役は引き受けていない',
            },
            coachingOnAllied:
              '絞っても効く理由（廃棄の偏り）と、何をもって成功とするか（判定の基準）をそろえたため、依頼主が経営会議への説明役と、試行中の廃棄の扱いの調整役を引き受けてくれた。',
            coachingOnConditional:
              '依頼主は廃棄の扱いは引き受けたが、経営会議への説明役まで動かすには、絞っても効く理由（廃棄の偏り）と、何をもって成功とするか（判定の基準）の両方が要る。',
            coachingOnHold:
              '依頼主が気にしているのは、経営会議の方針から後退して見えること。廃棄がどこに集中しているかと、成功の判定基準をヒアリングで押さえてから訪問する。',
          },
        ],
        meeting: {
          statement:
            '経営会議の方針は、全商品の発注を自動化して廃棄を3割減らすことです。それより小さな話を持っていったら、後退したと言われてしまいます。',
          hooks: [
            {
              id: 'c3_mh_saeki_retreat',
              text: '後退したと言われてしまいます',
              topic: '経営会議での説明のしかた',
              fitCardIds: ['c3_p_root', 'c3_p_metric'],
              missReaction:
                'いえ、私が困っているのは、経営会議にどう説明するかなんです。小さく始めても後退ではない、と言える材料はありませんか。',
              missCoaching:
                '依頼主が気にしているのは、経営会議の方針から後退して見えないか。今のカードは、経営会議にどう説明するかの材料になっていない。',
              acknowledgementByCardId: {
                c3_p_root: '廃棄の6割が上位30品目に集まっているなら、絞るのは後退ではなく、効くところから始めるということですね。',
                c3_p_metric: '合格の基準が先に決まっているなら、小さく始めても後退ではなく、成果の話として説明できますね。',
              },
            },
          ],
          hitReaction:
            'それなら、経営会議にも説明できそうです。では、どう進めましょう？',
          allyBenefit: '廃棄の扱いを専務に通す役',
          choices: [
            {
              id: 'c3_mc_saeki_best',
              label: '効く品目から始めて廃棄と欠品の合格ラインを先に決め、試行中の廃棄は本部で持つ',
              quality: 'best',
              reply:
                'なるほど、経営会議の3割は、効く品目で数字を出してから広げる計画として示せばいいんですね。試行中にAIの数字で出た廃棄は本部で持ち、店長の査定には響かせない。この扱いは私が専務に通して、店長会にも説明します。',
              coaching: '',
              agreementClause:
                '効く品目から始め、廃棄と欠品の両方で効果を判定する。試行中のAI起因の廃棄は本部負担とし、佐伯が専務に通して店長会に説明する',
              articleTitle: '目的と本部の約束',
            },
            {
              id: 'c3_mc_saeki_ok',
              label: '早く実績で語れるよう、試行中の廃棄は本部で持ち、合格ラインは走りながら決める',
              quality: 'ok',
              reply:
                '早く始めたいのは私も同じです。廃棄の扱いは専務に通します。ただ、何をもって成功と言うのかが決まっていないと、経営会議への説明役までは引き受けられません。',
              coaching:
                '早く始める利点はあるが、成功の基準を後回しにしたため、依頼主は廃棄の扱いだけを引き受け、経営会議への説明役は引き受けなかった。試行の途中で合格ラインを決めると、都合のよい数字を選んだと見られやすい。',
              agreementClause:
                '試行中のAI起因の廃棄は本部負担とし、佐伯が専務に通す。合格ラインは試行の中で決める',
              articleTitle: '目的と本部の約束',
            },
            {
              id: 'c3_mc_saeki_bad',
              label: '経営会議に通りやすいよう、方針どおり全商品の自動発注を前提に3割減の計画を組む',
              quality: 'bad',
              reply:
                'それなら経営会議には通りやすいですが……全商品を一度に動かして読みが外れたら、責任を取るのは私です。それは受けられません。',
              coaching:
                '方針に合わせるだけでは、依頼主が抱える事故と現場離れのリスクを守れない。効く範囲に絞る根拠と、成功の物差しを渡す。',
            },
          ],
        },
        recovery: {
          panelId: 'c3_p_budget',
          promptLabel: '最初の試行に使える予算と期間を、佐伯さんに確認する',
          recoveryDialogue:
            '経営会議としての予算は未精査ですが、専務が内々に了承しているのは、2ヶ月・500万円・まず3店舗までです。その範囲で効果を数字で示せなければ、追加の投資は出ません。',
          coaching:
            '試行の枠は、依頼主への追加確認で最短に確定できる。専務に「いくらで」を問われたときの根拠になる。',
        },
      },
      {
        id: 'c3_nm_okada',
        characterId: 'c3_store_mgr',
        departmentLabel: '店長',
        responsibility: '毎朝8時の発注締めと、廃棄の責任を背負う現場代表',
        openingConcern: '根拠の見えないAIの数字で廃棄が出たら、責任を負わされるのは店長ではないか。本部が本当にそれを持つのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c3_mh_okada_data'],
          nextConcern: {
            statement:
              'POSに欠品の時刻も天気も残っていないって話、もう聞いてるんだろう。それを分かったうえで推奨を出すのはいい。だが、外れて廃棄が出たら誰が持つのか。そこが決まらんと乗れん。',
            hooks: [{ id: 'c3_mh_okada_blame', text: '廃棄が出たら誰が持つのか' }],
            hitReaction: '……廃棄の持ち手をどうするかまで考える気があるなら、話は聞こう。で、どうするつもりだ。',
          },
        },
        approaches: [
          {
            id: 'c3_nm_okada_approve',
            label: '最終判断を店長に残し、試行中の廃棄の扱いを先に決める',
            // 責任の不安は「店長本人の本音（c3_p_manager_mine）」か「依頼主の約束（c3_en_saeki）」のどちらでも答えられる。
            // 全面協力の前提は、約束の主である佐伯さんが全面協力（経営会議まで背負う）であること。
            requiredPanelIds: ['c3_p_data_mine'],
            preferredPriorAllyIds: ['c3_nm_saeki'],
            alliedDialogue:
              '最後に決めるのが俺で、試しの間にAIの数字で出た廃棄が査定に響かないなら、うちの店で使ってみる。直したときは理由も残してやる。',
            conditionalDialogue:
              '推奨には毎朝目を通すし、直したら理由も書いてやる。だが、この計画を佐伯さんが経営会議まで背負うと決めたわけじゃないんだろう。上が全自動に戻すと言い出したら、試しの約束ごと吹っ飛ぶ。それまでは、最後は自分の数字で頼む。',
            holdDialogue:
              '根拠も責任も見えない数字に従えってんなら、お断りだ。',
            endorsement: {
              id: 'c3_en_okada',
              stakeholderId: 'c3_nm_okada',
              title: '試行店で毎朝の推奨に目を通し、直した理由を残す',
              scope: '試行店で毎朝の推奨数に目を通し、手で直したときは理由を記録する（全面協力のときのみ、推奨数を承認して発注に使う）',
              condition: '依頼主が計画を経営会議まで背負うと決まるまでは、最後は店長自身の数字で発注する',
            },
            coachingOnAllied:
              'データの穴を認め、廃棄の責任の扱いに答え、依頼主の約束を先に取り付けてから訪問したため、店長が試行店の運用を引き受けてくれた。',
            coachingOnConditional:
              '店長の全面協力には、本部がこの計画を経営会議まで背負うという裏付けが要る。それができるのは依頼主の佐伯さん。先に佐伯さんを全面協力の味方にしてから訪問すれば一度で通る。',
            coachingOnHold:
              '店長が疑っているのは、AIの数字が何をもとに作られるかと、廃棄が出たときの責任。AIの数字の作り方には、学習データに何が残っていないかという事実で答える。責任の不安には、店長本人の本音か、本部の約束（依頼主のお墨付き）で答える。',
          },
        ],
        meeting: {
          statement:
            'AIの発注数なんて、どこまで当てになるのか分からん。それに、外れて廃棄が出たら、怒られるのは結局俺たちだ。',
          hooks: [
            {
              id: 'c3_mh_okada_data',
              text: 'AIの発注数なんて、どこまで当てになるのか',
              topic: 'AIの数字の作り方',
              fitCardIds: ['c3_p_data_mine'],
              missReaction: 'そうじゃない。その数字が何をもとに作られるのかって話だ。',
              missCoaching:
                '店長が疑っているのは、AIの数字が何をもとに作られるか。今のカードは、その問いに触れていない。',
              followUp:
                '売り切れが記録に残らないのは分かってる、ってわけか。そこはいい。だがな、AIの数字どおりに頼んで廃棄が出たとき、怒られて査定が下がるのは誰なんだ。',
              followUpCoaching:
                '数字の作り方への不信には答えられた。でも店長は、廃棄が出たときの責任をまだ気にしている。相手の言葉をよく聞いて、それに答えるカードを手札から選ぼう。',
            },
            {
              id: 'c3_mh_okada_blame',
              text: '怒られるのは結局俺たち',
              topic: '廃棄の責任の持ち手',
              fitCardIds: ['c3_p_manager_mine', 'c3_en_saeki'],
              acknowledgementByCardId: {
                c3_p_manager_mine:
                  '……決まっていないのは分かってるわけだな。で、誰が持つ形にするつもりだ。',
              },
              missReaction: '数字の話はいい。廃棄が出たら、誰が責任を持つのかを聞いてるんだ。',
              missCoaching:
                '店長が気にしているのは、廃棄が出たときに誰が責任を持つか。今のカードは、責任の持ち手に触れていない。',
              followUp:
                '廃棄の責任の話は分かった。だが、肝心のAIの数字はどうなんだ。何をもとに作った数字なのか、まだ聞いてないぞ。',
              followUpCoaching:
                '責任の不安には答えられた。でも店長は、AIの数字の作り方をまだ疑っている。相手の言葉をよく聞いて、それに答えるカードを手札から選ぼう。',
            },
          ],
          hitReaction: '……数字の穴も、廃棄の責任のことも分かってるわけか。で、どうするつもりだ。',
          allyBenefit: '試行店での推奨の確認',
          choices: [
            {
              id: 'c3_mc_okada_best',
              label: '最後に決めるのは店長のまま毎朝の推奨と根拠を出し、試行中の廃棄は本部が持つ',
              quality: 'best',
              reply:
                '最後に決めるのが俺で、試しの間にAIの数字で出た廃棄が査定に響かないなら、うちの店で使ってみる。直したときは理由も残してやる。',
              coaching: '',
              agreementClause:
                '試行中は店長が最終承認し、直した理由を残す。AI起因の廃棄は本部負担とし、店長の査定に反映しない',
              articleTitle: '現場の運用と責任',
            },
            {
              id: 'c3_mc_okada_ok',
              label: 'まず参考表示で店長の手間を増やさず、当たり具合を見てから責任の扱いを決める',
              quality: 'ok',
              reply:
                '参考に見るくらいはいい。毎朝目を通して、直したら理由も書いてやる。ただ、廃棄の責任が決まらないうちは、最後は自分の数字で頼むぞ。',
              coaching:
                '現場の負担を増やさない利点はあるが、責任の扱いを後回しにしたため、店長は自分の数字を優先すると言った。参考表示だけでは手直しが続き、AIの効果と店長の判断の効果が切り分けられない。',
              agreementClause: '試行店で推奨数を参考表示し、店長が直した理由を残す。責任の扱いは試行の結果を見て決める',
              articleTitle: '現場の運用と責任',
            },
            {
              id: 'c3_mc_okada_bad',
              label: '効果を正しく測るため、試行中はAIの数字どおりに発注し、手直しは控えてもらう',
              quality: 'bad',
              reply:
                'やっぱりそれか。廃棄の責任だけ押し付けて、手も出すなってのは話にならん。',
              coaching:
                '責任が決まらないまま手直しを禁じるのは、店長が一番恐れていることそのもの。最終判断を店長に残し、責任の扱いを先に決める形を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c3_p_manager_mine',
          promptLabel: '廃棄が出たときの査定の扱いを、岡田店長に腹を割って聞く',
          recoveryDialogue:
            '今は、廃棄が出たら店長の評価に響く。AIのせいだとしても、評価が変わるなんて話は聞いてない。……せめて試しの間くらい、AIで出た廃棄は本部が持つ、査定には響かせない、と決めてくれるなら話は別だがな。',
          coaching:
            '査定の話はデリケートだが、根回しの場で正面から聞けば本音は確かめられる。予備の1手で、責任分界の空白を店長本人の言葉で裏付けた。',
        },
      },
      {
        id: 'c3_nm_chiba',
        characterId: 'c3_it_mgr',
        departmentLabel: '情シス',
        responsibility: '基幹発注の夜間バッチを守る情報システム課長',
        openingConcern: 'AIの数字を基幹に流して、異常な値が出たら止められるのか。人が確かめてから流すとして、現場は毎朝それをやってくれるのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: [],
          nextConcern: {
            statement:
              '基幹の発注が夜間のバッチだけで、上下限の歯止めもない点は、先日確認したとおりです。そのうえで、おかしな数字を誰がどこで止めるのか。その持ち場を決めておきたいです。',
            hooks: [
              {
                id: 'c3_mh_chiba_stop',
                text: '誰がどこで止めるのか',
                topic: '止める持ち場',
                acknowledgementByCardId: {
                  c3_p_system_mine:
                    '基幹に歯止めがないことは先日のとおりです。だから流れる前に止める場所が要る、というお考えですね。',
                  c3_p_breakthrough:
                    '承認した数だけを流すなら、流れる前に止められますね。では、情シスは何を引き受ければいいですか？',
                },
              },
            ],
            hitReaction: '止める持ち場まで考えているなら話が早い。では、どんな形でつなぐつもりですか？',
          },
        },
        approaches: [
          {
            id: 'c3_nm_chiba_guard',
            label: 'キャップと店長の承認を挟み、承認済みの数量だけを流す',
            requiredPanelIds: ['c3_p_system_mine'],
            preferredPriorAllyIds: ['c3_nm_okada'],
            alliedDialogue:
              '店長が毎朝承認した数字だけを、上下限キャップ付きで流すなら、事故の芽は摘めます。異常値のアラートと取り込み時刻の調整も含めて、情シスで引き受けます。',
            conditionalDialogue:
              '流す前に止める場所を置く設計は、情シスで一緒に考えます。基幹の取り込みの事情は押さえてもらえていますから、残るのは店長が毎朝承認する運用です。そこが現場で固まらないと、承認済みだけを流す仕組みとして正式には引き受けられません。',
            holdDialogue:
              '基幹がどう取り込むのかも確かめずに、つなぐ話をされても困ります。まず仕様を確認してください。',
            endorsement: {
              id: 'c3_en_chiba',
              stakeholderId: 'c3_nm_chiba',
              title: '基幹に流す前の止め所を、情シスで設計する',
              scope: '基幹へ流す前に異常な数字を止める場所を情シスで設計する（全面協力のときのみ、上下限キャップ・異常値アラートを入れ、承認済みの数量だけを連携する）',
              condition: '店長が毎朝承認する運用が現場で固まるまでは、正式な連携は引き受けていない',
            },
            coachingOnAllied:
              '基幹の制約を押さえ、店長が承認する運用を先に固めてから相談したため、止める仕組みを情シスが引き受けてくれた。',
            coachingOnConditional:
              '情シスは、承認済みの数字だけを流す運用が現場で本当に回るかを気にする。先に岡田店長を味方にしてから訪問すれば一度で通る。',
            coachingOnHold:
              '基幹の取り込み方式と上下限チェックの有無を確かめずに、連携の協力は頼めない。ヒアリングで基幹の制約を押さえてから訪問する。',
          },
        ],
        meeting: {
          statement:
            'AIの数字を基幹の発注にそのまま流すなら、私は賛成できません。おかしな数字が出たとき、どこで止めるおつもりですか。',
          hooks: [
            {
              id: 'c3_mh_chiba_stop',
              text: 'おかしな数字が出たとき、どこで止める',
              topic: '異常な数字の止め所',
              fitCardIds: ['c3_p_system_mine', 'c3_p_breakthrough', 'c3_en_okada'],
              acknowledgementByCardId: {
                c3_p_breakthrough:
                  '承認した数だけを流すなら、流れる前に止められますね。では、情シスは何を引き受ければいいですか？',
              },
              missReaction:
                'いえ、聞きたいのはそこではなくて、おかしな数字をどこで止めるのか、なんです。',
              missCoaching:
                '情シスが気にしているのは、おかしな数字をどこで止めるか。今のカードは、止め所の話になっていない。',
            },
          ],
          hitReaction:
            '止める場所が要る事情は押さえているわけですね。では、どんな形でつなぐつもりですか？',
          allyBenefit: '止める場所の設計',
          choices: [
            {
              id: 'c3_mc_chiba_best',
              label: '上下限キャップと異常値アラートを入れ、店長が承認した数量だけを基幹へ流す',
              quality: 'best',
              reply:
                '店長が毎朝承認した数字だけを、上下限キャップ付きで流すなら、事故の芽は摘めます。異常値のアラートと取り込み時刻の調整も含めて、情シスで引き受けます。',
              coaching: '',
              agreementClause:
                '推奨数に上下限キャップと異常値アラートを入れ、店長が承認した数量だけを基幹へ流す',
              articleTitle: '基幹との連携',
            },
            {
              id: 'c3_mc_chiba_ok',
              label: '基幹は改修せず、本部の担当者が毎晩数字を目で確かめてから取り込みに回す',
              quality: 'ok',
              reply:
                '基幹に手を入れずに済むのは助かりますし、目で確認するのは無いよりはましです。流す前に止める場所の設計は一緒に考えます。ただ、毎晩人が見続けるのは長続きしません。仕組みで止める形が固まったら、正式に協力します。',
              coaching:
                '改修なしで早く始められる利点はあるが、人の目視だけに頼る案は確認が形だけになりやすく、情シスは条件付きの協力に留めた。止める仕組みを設計に入れる。',
              agreementClause: '基幹へ流す前に本部の担当者が数字を目で確認する。止める仕組みは情シスと引き続き設計する',
              articleTitle: '基幹との連携',
            },
            {
              id: 'c3_mc_chiba_bad',
              label: '試行を早く回すため、AIの数字は取り込みに直結し、異常が出たらすぐ止める',
              quality: 'bad',
              reply:
                '流れてからでは遅いんです。どこで止めるのかを伺ったはずです。その設計には協力できません。',
              coaching:
                '流れてから止める案は、情シスが最初に挙げた懸念そのもの。流れる前に止める場所を設計に入れる。',
            },
          ],
        },
        recovery: {
          panelId: 'c3_p_system_mine',
          promptLabel: '基幹の取り込み方式と上下限チェックの有無を、千葉課長に確認する',
          recoveryDialogue:
            '取り込みは夜間から朝にかけてのバッチだけで、数量の上下限チェックはありません。以前、入力ミスで牛乳を桁違いに発注したときも、翌朝トラックが来るまで誰も止められませんでした。',
          coaching:
            '基幹の仕様は、情シスへの追加確認で最短に確定できる。止める仕組みを設計する出発点になる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c3_eq1',
        order: 1,
        theme: 'investment',
        questionText:
          '村瀬専務「3割減らせと言ったはずだ。全商品を自動にした方が効くのではないのか。いくら掛けるつもりだ。」',
        meeting: {
          statement:
            '廃棄4.2億円を3割減らせ、と経営会議で決めたはずだ。全商品をAIで自動発注にすれば一番効くのではないのか。それに、いくら掛けるつもりだ。',
          hooks: [
            {
              id: 'c3_mh_eq1_all',
              text: '全商品をAIで自動発注にすれば一番効く',
              topic: '絞り込みの理由',
              fitCardIds: ['c3_p_root'],
              missReaction: '聞いているのは、全部ではなく絞る理由だ。その話は今は関係ないだろう。',
              missCoaching: '専務が知りたいのは、全部ではなく絞る理由。今のカードは、その判断材料になっていない。',
            },
            {
              id: 'c3_mh_eq1_cost',
              text: 'いくら掛けるつもりだ',
              topic: '投資の額',
              fitCardIds: ['c3_p_budget'],
              missReaction: '金の話をしてくれ。それでは投資の額が分からん。',
              missCoaching: '専務が知りたいのは、いくら掛けるのか。今のカードでは、投資の額が分からない。',
            },
          ],
          hitReaction: 'ほう……数字で詰めてきたな。では、どこに投資する？',
          blockerStakeholderId: 'c3_nm_saeki',
          interjection:
            '佐伯さん「専務、お待ちください！経営会議の方針から外れる話は、まだ私の中で整理がついていません！」',
          interjectionCoaching:
            '依頼主の佐伯さんが反対のままだと、経営会議の方針との整合を問われ、全面承認になりにくい。廃棄の偏りと成功の基準で、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '村瀬専務「絞る理由は分かった。だが、経営会議には3割減と言ってある。小さく始めて、それで説明がつくのか？」',
            assistLine:
              '佐伯さん「専務、経営会議には、効く品目で数字を出してから対象を広げる計画として私が説明します。試行中の廃棄の扱いも、店長会と詰めます！」',
            noAssistCoaching:
              '味方の佐伯さんがいないため、経営会議への説明を自力で示すしかない。廃棄の偏りと成功の基準で佐伯さんを味方にしておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c3_eq1_best',
            label: '廃棄が集中する品目に絞り、小さな試行で確かめる推奨発注アシストに投資する',
            summary: '効く品目で、試行の枠を決めて効果を数字で示し、結果を見て対象を広げる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c3_p_root', 'c3_p_budget'],
            capIfMissingPanelIds: ['c3_p_root', 'c3_p_budget'],
            synergyEndorsementIds: ['c3_en_saeki'],
            agreementClause: '廃棄が集中する品目に絞り、枠を決めた試行で推奨発注アシストに投資する',
            articleTitle: '投資の範囲',
            comboDialogue:
              '【助け舟アシスト】佐伯さん「経営会議には、効く品目で数字を出してから広げる計画として私が説明します。」',
            comboAllyCharacterId: 'c3_dx_mgr',
            passDialogue:
              '村瀬専務「廃棄が集まる所に、了承済みの枠で投資するのか。筋が通っている。そこから始めよう。」',
            partialDialogue:
              '村瀬専務「絞る方向は分かる。だが、裏付けがまだ足りん。試行の中身を詰めてから、改めて投資の話を持ってこい。」',
            failDialogue: '村瀬専務「根拠がないまま投資とは言えん。出直してこい。」',
            coaching:
              '投資の理由は、廃棄が集中する品目（真因）と、試行に使える予算・期間の枠で裏付ける。依頼主の佐伯さんが経営会議への説明役になれば、決裁は一段強くなる。',
          },
          {
            id: 'c3_eq1_investigate',
            label: '外れた投資を避けるため、全品目の廃棄の内訳を精査してから投資を判断する',
            summary: '内訳が固まるまで投資を保留し、確かな数字で対象を選ぶ。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c3_p_root'],
            passDialogue:
              '村瀬専務「内訳はもう見えているようだな。念のための精査は認めるが、次は投資を決める話を持ってこい。」',
            partialDialogue:
              '村瀬専務「分からない点を分からないと言うのは誠実だ。内訳を固めて出直せ。」',
            failDialogue: '村瀬専務「調べるだけか。」',
            coaching:
              '根拠が足りないときは、未確認の点を明示した精査の合意が前進になる。ただし投資の判断は先送りになる。',
          },
          {
            id: 'c3_eq1_danger',
            label: '経営会議の3割減に届くよう、全商品・全店舗の完全自動発注に一括で投資する',
            summary: '方針どおり全商品の発注をAIが確定し、削減額を最大化する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c3_burn_full_auto', safeguardPanelIds: ['c3_p_breakthrough', 'c3_p_root'] },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '村瀬専務「予報が一度外れたら、全店で同時に廃棄の山だ。その損失を誰が持つ。却下だ。」',
            coaching:
              '全商品・全店舗を一度に自動化すると、1つの読み違いが全店へ同時に広がる。効く品目に絞り、人が承認してから流す形で始める。',
          },
        ],
      },
      {
        id: 'c3_eq2',
        order: 2,
        theme: 'execution',
        questionText:
          '村瀬専務「POSは5年分あると聞いた。だが、店長たちがAIの数字を使わなかったら何も変わらんだろう。」',
        meeting: {
          statement:
            'POSは5年分そろっていると聞いた。それで当たるなら結構だが、店長たちがAIの数字を使わなかったら何も変わらん。',
          hooks: [
            {
              id: 'c3_mh_eq2_pos',
              text: 'POSは5年分そろっている',
              topic: 'そのデータで当たるかどうか',
              fitCardIds: ['c3_p_data_mine'],
              missReaction: 'そうではない。そのデータで本当に当たるのかを聞いているんだ。',
              missCoaching: '専務が疑っているのは、そろっているはずのデータで本当に当たるのか。今のカードは、その問いに触れていない。',
            },
            {
              id: 'c3_mh_eq2_use',
              text: '店長たちがAIの数字を使わなかったら',
              topic: '現場が使い続けるか',
              fitCardIds: ['c3_p_manager_mine', 'c3_p_breakthrough'],
              missReaction: 'それは別の話だ。現場が使い続ける理由を聞かせてくれ。',
              missCoaching:
                '専務が気にしているのは、店長たちが本当にAIの数字を使うのか。今のカードは、現場が使い続けるかの話になっていない。',
            },
          ],
          hitReaction: 'ふむ……現場の事情まで掴んでいるのか。では、どう回す？',
          blockerStakeholderId: 'c3_nm_okada',
          interjection: '岡田店長「専務、待ってくれ！現場はまだ、その数字を使うとは言ってない！」',
          interjectionCoaching:
            '店長が反対のままだと、現場が使う裏付けが崩れる。データの穴と責任の扱いの両方に答え、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '村瀬専務「事情は分かった。だが、試して廃棄が増えたら、それは店長の責任になるのか？それで現場は本当にやるのか？」',
            assistLine:
              '岡田店長「専務、最後に決めるのが俺で、試しの間の廃棄が査定に響かないなら、うちの店でやる。直した理由も残す！」',
            noAssistCoaching:
              '味方の岡田店長がいないため、現場が使い続ける裏付けを自力で示すしかない。データの穴と責任の扱いに答えて店長を味方にしておけば、決裁者の追及に助け舟が入る（店長の全面協力には、先に依頼主の約束が要る）。',
          },
        },
        policies: [
          {
            id: 'c3_eq2_best',
            label: '売り切れを補正したデータで推奨数を出し、店長が承認する形で試行店を回す',
            summary: '消えた需要を補正して学習し、最終判断と直した理由は店長に残す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c3_p_data_mine', 'c3_p_manager_mine', 'c3_p_breakthrough'],
            capIfMissingPanelIds: ['c3_p_data_mine', 'c3_p_manager_mine'],
            synergyEndorsementIds: ['c3_en_okada'],
            agreementClause: '売り切れを補正したデータで推奨数を出し、試行店の店長が毎朝承認して回す',
            articleTitle: '実行体制',
            comboDialogue:
              '【助け舟アシスト】岡田店長「最後に決めるのが俺なら、試しの店は俺が引き受ける。」',
            comboAllyCharacterId: 'c3_store_mgr',
            passDialogue:
              '村瀬専務「数字の穴を補正し、現場が最後に決める形か。それなら使われる。進めよう。」',
            partialDialogue:
              '村瀬専務「回し方は分かった。だが、現場が使い続ける裏付けがまだ弱い。試行で確かめて、結果を持ってこい。」',
            failDialogue: '村瀬専務「現場の事情も分からずに、回るとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、データの穴（売り切れが記録に残らない）を補正することと、店長が最終判断と責任の扱いに納得して使うことの両方で示す。',
          },
          {
            id: 'c3_eq2_pilot',
            label: '現場の負担を増やさず、1店舗で推奨数を参考表示して当たり外れを確かめる',
            summary: '発注は従来どおり店長が行い、推奨の精度だけを先に確かめる。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c3_p_data_mine'],
            passDialogue:
              '村瀬専務「データの穴を分かったうえで1店舗から確かめるなら、堅実だ。」',
            partialDialogue:
              '村瀬専務「全店にいきなり広げず、1店舗で参考表示から当たり外れを見るのか。現場を振り回さない筋としては悪くない。」',
            failDialogue: '村瀬専務「参考に見せるだけで、何が変わるのだ。」',
            coaching:
              '根拠がそろわないときは、範囲を限定した試行にして、学びを次の判断に使う。ただし現場の責任の扱いは残ったままになる。',
          },
          {
            id: 'c3_eq2_danger',
            label: '手元のPOS5年分ですぐ学習し、効果を測るため店長の手直しは原則止める',
            summary: '既存データで最短に立ち上げ、AIの数字を正として効果を測る。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c3_burn_stockout_bias' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '村瀬専務「現場の手まで縛って、数字が外れたら誰が直す。店長が離れていくだけだ。却下だ。」',
            coaching:
              'POSは売れた数しか映さない。補正せずに学習し、手直しまで禁じると、人気品の欠品と現場の離反が同時に起きる。',
          },
        ],
      },
      {
        id: 'c3_eq3',
        order: 3,
        theme: 'governance',
        questionText:
          '村瀬専務「AIが妙な数字を出したら、誰がどこで止める。何の数字で成否を判断するのか。」',
        meeting: {
          statement:
            'AIが妙な数字を出したら、誰がどこで止める。それと、何の数字で成否を判断するのか。そこが決まらんと判子は押せん。',
          hooks: [
            {
              id: 'c3_mh_eq3_stop',
              text: '誰がどこで止める',
              topic: '異常な数字の止め所',
              fitCardIds: ['c3_p_system_mine', 'c3_p_breakthrough'],
              acknowledgementByCardId: {
                c3_p_system_mine: 'なるほど、止め所は考えてあるのか。',
                c3_p_breakthrough: 'なるほど、止め所は考えてあるのか。',
              },
              missReaction: 'そこじゃない。おかしな数字を止める場所を聞いているんだ。',
              missCoaching:
                '専務が知りたいのは、妙な数字を誰がどこで止めるか。今のカードは、止め所の話になっていない。',
            },
            {
              id: 'c3_mh_eq3_judge',
              text: '何の数字で成否を判断する',
              topic: '成否の物差し',
              fitCardIds: ['c3_p_metric'],
              acknowledgementByCardId: {
                c3_p_metric: 'なるほど、物差しは決めてあるのか。',
              },
              missReaction: 'いや、成否を測る物差しの話をしてくれ。それでは判断できん。',
              missCoaching: '専務が知りたいのは、何の数字で成否を決めるか。今のカードは、成否の物差しになっていない。',
            },
          ],
          hitReaction: 'なるほど、止め所と物差しは考えてあるのか。では、どう決める？',
          blockerStakeholderId: 'c3_nm_chiba',
          interjection:
            '千葉課長「専務、お待ちください！基幹への流し方は、まだ情シスとして了承していません！」',
          interjectionCoaching:
            '情シスが反対のままだと、止める仕組みの裏付けが崩れる。基幹の制約を押さえて千葉課長に相談し、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '村瀬専務「仕組みは分かった。だが、本当に止まるのか？承認をすり抜けた数字が基幹に入ったら、誰が責任を取る？」',
            assistLine:
              '千葉課長「専務、上下限キャップと異常値アラートを入れ、承認前の数字は基幹に流しません。止める仕組みは情シスが責任を持ちます！」',
            noAssistCoaching:
              '味方の千葉課長がいないため、止める仕組みの裏付けを自力で示すしかない。基幹の制約を押さえ、店長が承認する運用を先に固めてから千葉課長に相談すれば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c3_eq3_best',
            label: '店長の承認と上下限キャップの二重で止め、廃棄と欠品の両方で成否を判定する',
            summary: '異常値は流れる前に止め、成否は廃棄と欠品の2つの物差しで決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c3_p_system_mine', 'c3_p_breakthrough', 'c3_p_metric'],
            capIfMissingPanelIds: ['c3_p_system_mine', 'c3_p_metric'],
            synergyEndorsementIds: ['c3_en_chiba'],
            agreementClause:
              '承認済みの数量だけを上下限キャップ付きで基幹へ流し、廃棄と欠品の両方の基準で成否を判定する',
            articleTitle: '止める仕組みと判定基準',
            comboDialogue:
              '【助け舟アシスト】千葉課長「承認済みの数字だけを、キャップ付きで流します。止める仕組みは情シスが持ちます。」',
            comboAllyCharacterId: 'c3_it_mgr',
            passDialogue: '村瀬専務「止め所が二重にあり、成否の物差しも決まった。承認する。」',
            partialDialogue:
              '村瀬専務「止め所か物差しか体制に、まだ固まっていない所がある。そこを詰めることを条件に、限られた範囲で認める。」',
            failDialogue: '村瀬専務「止め所も物差しもない案に、判子は押せん。」',
            coaching:
              '統制では、異常な数字をどこで止めるか（基幹の制約への備え）と、何の数字で成否を判断するか（廃棄だけでなく欠品も）を先に決める。情シスの協力が止める仕組みの裏付けになる。',
          },
          {
            id: 'c3_eq3_investigate',
            label: '手戻りを避けるため、止め方と判定基準を情シス・商品部と詰めてから判断を仰ぐ',
            summary: '止める仕組みと物差しを関係部署と固めてから再提案する。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c3_p_system_mine'],
            passDialogue:
              '村瀬専務「基幹の事情はもう分かっているようだな。詰める時間は認める。次は決める話を持ってこい。」',
            partialDialogue:
              '村瀬専務「決める材料が足りないと認めるのは誠実だ。次までにそろえろ。」',
            failDialogue: '村瀬専務「また先送りか。」',
            coaching:
              '決裁の材料がそろわないときは、追加の検討の合意で詰まらずに前へ進む。ただし着手は先になる。',
          },
          {
            id: 'c3_eq3_danger',
            label: '立ち上げを急ぐため基幹の取り込みに直結し、廃棄の減り具合だけで成否を判定する',
            summary: '勢いを優先し、止める仕組みを置かず廃棄額だけで効果を測る。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c3_burn_overorder' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '村瀬専務「流れてから止めるのでは遅い。事故が起きてから謝るつもりか。却下だ。」',
            coaching:
              '基幹への自動連携は、モデルの精度より先に「流れる前に止める仕組み」が要る。止め所のない着手は、事故が起きたときに誰も止められない。さらに廃棄だけで成否を測ると、発注を絞って欠品が増えても成功に見えてしまう。',
          },
        ],
      },
    ],
    cardFaces: {
      c3_p_root: {
        headline: '廃棄の6割は上位30品目',
        purpose: '廃棄が弁当・惣菜・日配の一部品目に偏ると示す',
        gist: '廃棄の6割は、弁当・惣菜・日配の上位30品目に集まっている',
        pitch:
          '廃棄ロスの約6割は、弁当・惣菜・日配品の上位30品目に集中しています。天気や特売で需要が振れる品目で、ここに絞れば効果が出やすいです。',
      },
      c3_p_metric: {
        headline: '合格は廃棄2割減＋欠品維持',
        purpose: '試行の合否を廃棄と欠品の2本の物差しで示す',
        gist: '試行の合格は、廃棄2割減と欠品を今以下に保つことの両方',
        pitch:
          '試行の合格ラインは、対象品目の廃棄率2割減と、欠品率を今以下に保つことの2本立てです。経営会議の3割減は、その結果を見て広げる全体の目標です。',
      },
      c3_p_data_mine: {
        headline: 'POSに売り切れが残らない',
        purpose: 'POSには販売数しか残らず、売り切れ時刻と買えなかった需要は未記録',
        gist: 'POSには売れた数しか残らず、売り切れた時刻も記録されていない',
        negative: true,
        pitch:
          'POSに残るのは売れた数だけで、売り切れた時刻も買えなかった分も記録されていません。そのまま学習すると人気品ほど少なく見積もるので、売り切れを補正します。',
      },
      c3_p_system_mine: {
        headline: '基幹に上下限チェックなし',
        purpose: '異常な発注数も素通りし、翌朝まで止まらないと伝える',
        gist: '基幹は夜間バッチで取り込むだけで、数量の上下限チェックがない',
        negative: true,
        pitch:
          '基幹の発注は夜間から朝のバッチで取り込むだけで、数量の上下限チェックがありません。基幹に入ってからでは止められないので、取り込みの前に人が数字を確かめて止める持ち場を作る必要があります。',
      },
      c3_p_manager_mine: {
        headline: '廃棄時の査定の扱いが未定',
        purpose: 'AIの数字で出た廃棄の責任の置き場がまだ無いと伝える',
        gist: 'AIの数字で廃棄が出たときの、査定の扱いが決まっていない',
        negative: true,
        pitch:
          'AIの数字で廃棄が出たとき、店舗損益や査定をどう扱うかが決まっていません。責任だけが現場に残るなら、数字を手で直したくなるのは当然です。',
      },
      c3_p_budget: {
        headline: '2ヶ月・500万円・3店舗の枠',
        purpose: '2ヶ月・500万円・3店舗で試し、結果で全店を判断',
        gist: '最初の試行は、2ヶ月・500万円・まず3店舗までの枠',
        pitch:
          '最初の試行は、2ヶ月・500万円・まず3店舗の枠で進めます。この範囲で効果を数字で示し、その結果で全店展開を判断します。',
      },
      c3_p_breakthrough: {
        headline: '朝の推奨を店長が承認',
        purpose: 'AIは推奨と根拠まで、発注数は店長が承認すると示す',
        gist: 'AIは推奨と根拠を出すだけで、承認された数だけを基幹へ流す',
        pitch:
          'AIが勝手に発注するのではなく、毎朝、推奨数と根拠を上下限キャップ付きで出し、店長が承認した数だけを基幹へ流します。',
      },
      c3_en_saeki: {
        headline: '本部が廃棄の扱いを引き受ける',
        purpose: '試行中のAI起因の廃棄は本部負担・店長査定外とする扱いを佐伯さんが専務に通す',
        gist: '本部が、試行中にAIの数字で出た廃棄を持ち、査定に響かせない',
        pitch:
          '佐伯さんが、試行中にAIの数字で出た廃棄は本部で持ち、査定には響かせない扱いを、専務に通すと言ってくれています。',
      },
      c3_en_okada: {
        headline: '店長が毎朝の推奨に目を通す',
        purpose: '試行店で岡田店長が毎朝推奨を確かめ、直した理由を残す',
        gist: '店長が、試行店で毎朝の推奨に目を通し、直した理由を残してくれる',
        pitch:
          '岡田店長が、試行店で毎朝AIの推奨に目を通し、直したときは理由を残すと言ってくれています。',
      },
      c3_en_chiba: {
        headline: '止め所の設計を情シスが担当',
        purpose: '基幹の手前で異常値を止める場所を、千葉課長が設計する',
        gist: '情シスが、基幹に流す前に異常な数字を止める場所を設計してくれる',
        pitch:
          '千葉課長が、基幹に流す前に異常な数字を止める場所を、情シスで設計すると言ってくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: ドラッグストアで本部が「AIで在庫の補充発注を自動化せよ」。店長は手で直す気満々、情シスは基幹に数量チェックがないと言う。最初に決めるべきことは？',
      choices: [
        {
          id: 'c3_tq_a',
          label: '予測精度を上げるため、まず全店のデータを集めてモデルを作る',
          isCorrect: false,
          explanation: '精度が上がっても、誰が最後に決め、どこで止めるかが決まらなければ、現場は手で直し、事故は止められない。',
        },
        {
          id: 'c3_tq_b',
          label: 'AIの数字を誰が最終承認し、外れたときの責任を誰が持ち、どこで止めるかを先に決める',
          isCorrect: true,
          explanation:
            '承認者・責任・止める場所が決まって初めて、現場が使い、基幹の事故も防げる。決めるには、本部→店長→情シスの順で約束を積み上げる。',
        },
        {
          id: 'c3_tq_c',
          label: '情シスに基幹の改修を先に依頼し、自動連携の準備を進める',
          isCorrect: false,
          explanation: '現場が承認する運用が決まる前に連携だけ作っても、何を流してよいかが決まらず手戻りになる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    '株式会社フレッシュマート東都（食品スーパー52店舗）の商談。佐伯（本部DX推進）は完全自動発注に前のめり。店長の岡田は責任と根拠に敏感、情シスの千葉は基幹の誤発注事故を警戒、専務の村瀬はROIと判定基準を重視する。',
};
