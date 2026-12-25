import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_02_CARDS } from './cards';

/**
 * CASE-03（本格FDE・エンタープライズ上級案件）
 * 「次世代AIコールセンター構想」— 縦割り組織とPoCの墓場
 */
export const CASE_02_SCENARIO: CaseScenario = {
  id: 'case02',
  stageNumber: 3,
  title: '「次世代AIコールセンター構想」',
  subtitle: '縦割り組織とPoCの墓場 — 全社展開の罠を突破せよ',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-03',
    clientName: 'あおば生命保険株式会社（従業員4,200名）',
    industry: '大手金融・生命保険（エンタープライズ）',
    senderName: '黒田 誠',
    senderTitle: 'DX推進室長',
    emailSubject: '【急募】コールセンターAIエージェント化・本番突破のご相談',
    emailBody:
      'DX推進室の黒田と申します。全社DXの柱として、コールセンターの問い合わせ対応をAIエージェントで自動化し、オペレーターコストを50%削減する構想を進めています。昨年別ベンダーとPoCを実施したのですが、デモ止まりで本番導入に進めませんでした。技術と現場の両方を動かせるFDEの力で、一気に全社展開の突破口を開いてほしいです！',
    budgetHint: '本予算化前（CFOのGo判断を引き出せる現実案が必要）',
    deadlineHint: '今期中に本番パイロット稼働→3ヶ月後に全社展開したい',
    meetingGoal:
      '技術・法務・組織・目標設定のどこに地雷が潜んでいるかを解き明かし、「PoCの墓場」を脱出する突破口を提案せよ！',
    preSharedMaterials: [
      {
        id: 'c2_pre_slide_midplan',
        title: '全社DX中期計画スライド（抜粋）',
        docType: 'slide',
        summary:
          '経営会議で承認済みの全社DX中期計画のうち、コールセンター領域の1枚。',
        bullets: [
          'DXの柱：コールセンターの問い合わせ対応をAIエージェントで自動化',
          '数値目標：オペレーターコスト50%削減',
          '今期中に本番パイロット稼働、3ヶ月後に全社展開',
          '推進主体：DX推進室（黒田）',
        ],
      },
      {
        id: 'c2_pre_memo_poc',
        title: '昨年PoC実施メモ（DX推進室）',
        docType: 'memo',
        summary:
          '昨年、別ベンダーと実施した生成AIのPoCについて、DX推進室がまとめた経緯メモ。',
        bullets: [
          '昨年、別ベンダーと生成AIによる問い合わせ応答のPoCを実施',
          'デモの社内評価は高かった',
          '本番導入には進まず、PoCのみで終了した',
        ],
      },
      {
        id: 'c2_pre_sheet_cc',
        title: 'コールセンター概要メモ',
        docType: 'sheet',
        summary:
          'コールセンターの体制と、関係部署をまとめた概要シート。',
        bullets: [
          'オペレーター約300名体制。顧客情報・契約履歴は基幹CRMで管理',
          '関係部署：DX推進室／情報システム部／コールセンター部門',
          '本番導入は、CFOの投資判断を経て決定する流れ',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c2_dx_lead',
      name: '黒田 誠',
      title: 'DX推進室長',
      role: 'sponsor',
      avatarSeed: 'kuroda-dx-lead',
      accentColor: '#6366f1',
      personality:
        '経営陣の期待を背負う推進役。前回PoCが本番に進まなかった経験から、外部ベンダーには少し懐疑的。',
    },
    {
      id: 'c2_it_mgr',
      name: '鬼塚 巌',
      title: '情報システム部長',
      role: 'it',
      avatarSeed: 'onizuka-it-mgr',
      accentColor: '#dc2626',
      personality:
        '長年、基幹システムと金融セキュリティを守ってきた番人。外部ベンダーの楽観的な提案には手厳しい。',
    },
    {
      id: 'c2_cc_mgr',
      name: '渡辺 美咲',
      title: 'コールセンター長',
      role: 'field',
      avatarSeed: 'watanabe-cc-mgr',
      accentColor: '#db2777',
      personality:
        '300名のオペレーターを束ねる実力者。現場の負担と人の定着に誰よりも気を配っており、上からの改革案には慎重。',
    },
    {
      id: 'c2_legal_mgr',
      name: '三輪 静香',
      title: '法務・コンプライアンス部長',
      role: 'legal',
      avatarSeed: 'miwa-legal-mgr',
      accentColor: '#7c3aed',
      personality:
        '金融ガイドラインと監査対応を所管する。技術の良し悪しより、誰が何を書き換え、その記録が残るかを最初に確かめる。仲間集めで初めて同席する。',
    },
    {
      id: 'c2_cfo',
      name: '西園寺 玲司',
      title: '取締役CFO',
      role: 'executive',
      avatarSeed: 'saionji-cfo',
      accentColor: '#0f766e',
      personality:
        '数字とガバナンスに極めてシビア。曖昧な「AIで効率化」や再現性のないPoCデモを何より嫌う最終決裁者。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_02_CARDS,
  maxAp: 11,
  initialTrust: 45,
  maxTrust: 100,
  baseExpReward: 260,
  panels: [
    {
      id: 'c2_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: 'コールセンター現場の本当のボトルネック',
      hintText: 'よくあるFAQ対応ではなく、別の種類の問い合わせで現場がパンクしている模様…',
      title: '真因：問い合わせの6割は「契約変更・解約の例外確認」で3画面横断に1件15分',
      summary:
        '単純FAQは全体の4割未満。残り6割は契約内容・特約・過去応対履歴の3つの古いシステム画面を行き来する複雑な例外確認で、1件あたり平均15分かかり新人離職の主因になっている。',
      proposalExcerpt: '真因：例外確認（6割）における3画面横断＆履歴調査（1件15分）',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '問い合わせの6割が契約変更・解約などの例外確認であり、オペレーターが3つの別画面を行き来して1件15分かかっている本質課題を引き出した。',
        hintCriteria:
          '問い合わせの内訳や、オペレーターが1件あたり何分かけて何をしているか質問した。',
        forbiddenSpoiler:
          '黒田室長は最初「よくある質問をAIで自動化したい」と考えている。現場の作業内訳を深掘りされて初めて3画面横断の現実が出る。',
        sampleGoodQuestions: [
          '問い合わせ全体のうち、単純FAQと複雑な例外確認の割合はどれくらいですか？',
          'オペレーターが電話を受けてから切るまで、どの画面をどう操作していますか？',
        ],
      },
    },
    {
      id: 'c2_p_past_fail',
      code: 'PF-01',
      category: 'past_failure',
      severity: 'core',
      fogTitle: '前回PoCが「本番導入で止まった」本当の原因',
      hintText: '技術デモ自体はうまくいったのに、本番移行の手前で誰にも引き取られなかったらしい…',
      title: '過去失敗因：前回PoCはFAQデモ止まり—本番権限＆運用オーナー未定で「PoCの墓場」化',
      summary:
        '昨年ベンダーと作ったFAQチャットデモは経営会議で拍手喝采だったが、いざ本番化しようとした瞬間に「誰が回答精度を監視し、誤案内時に責任を持つのか」が決まらず凍結された。',
      proposalExcerpt: '再発防止：初回から本番運用オーナー・情シス審査・Go/No-Go基準を内包',
      comboGroup: 'org',
      aiCriteria: {
        discoveryCriteria:
          '前回PoCはFAQデモだけで終わり、本番の権限設計と運用責任オーナーが決まらず凍結された経緯を特定した。',
        hintCriteria: '前回のPoCがどのフェーズで、なぜ止まったのかを質問した。',
        forbiddenSpoiler:
          '「ちょっとタイミングが合わなくて…」と最初は濁す。過去の失敗原因を丁寧に解剖されて初めて「運用オーナー不在の墓場化」を認める。',
        sampleGoodQuestions: [
          '前回PoCはデモ評価が高かったのに、本番導入のどの承認ステップで止まったのですか？',
        ],
      },
    },
    {
      id: 'c2_p_crm_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「基幹CRMとAPI連携」の技術的リアリティ',
      hintText: 'DX室はAPIで繋がると思っているが、情シス側のシステム構成は相当古そうだ…',
      title: '地雷：基幹CRMは15年前のオンプレ製でAPIなし—夜間CSVバッチ連携のみ',
      summary:
        '顧客契約データを持つ基幹CRMは15年前に構築されたオンプレミス製レガシー。外部から叩けるリアルタイムAPIは存在せず、安全に取り出せるのは夜間の参照用CSVバッチ出力のみ。',
      proposalExcerpt: '連携設計：無理なAPI改修を避け、夜間CSVバッチ連携の参照専用DBを構築',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '基幹CRMが15年前のオンプレ製でリアルタイムAPIがなく、夜間CSVバッチ連携しかできない制約を暴いた。',
        hintCriteria: '基幹CRMの連携方式やAPIの有無を確認した。',
        forbiddenSpoiler:
          '黒田室長は「APIくらいあるはず」と思い込んでいる。連携仕様を突っ込まれて初めて鬼塚情シス部長からオンプレ制約が飛び出す。',
        sampleGoodQuestions: [
          '基幹CRMはクラウドですかオンプレですか？ リアルタイムに参照できるAPIは実際に提供されていますか？',
        ],
      },
    },
    {
      id: 'c2_p_legal_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '金融機関の個人情報＆AI自動実行の法的ハードル',
      hintText: '保険契約の変更手続きをAIに自動実行させるのは、法務・監査的に危うい気配…',
      title: '地雷：金融ガイドライン＆監査ログ必須—AIへの書き込み権限（契約変更）は法務NG',
      summary:
        '生命保険の契約変更や解約は法的効力を持つため、AIエージェントに基幹への書き込み権限を渡すことは法務部から即NG。参照専用＋全プロンプト監査ログ＋人間による最終承認（HITL）が絶対条件。',
      proposalExcerpt: '法務対策：参照専用サンドボックス＋監査ログ完全記録＋人間承認(HITL)',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '金融ガイドラインと監査ログが必須であり、AIに契約変更の書き込み権限を渡すのは法務NG（参照専用＋人間承認必須）であることを特定した。',
        hintCriteria: '金融規制・個人情報・AIによる誤変更時の責任や権限範囲を尋ねた。',
        forbiddenSpoiler:
          '黒田室長は「自動で契約変更まで」と語っている。法務・権限・監査の観点を突かれて初めてNG制約が明らかになる。',
        sampleGoodQuestions: [
          'AIが契約変更の書き込み権限を持つことについて、法務や金融ガイドライン上の制約はありますか？',
        ],
      },
    },
    {
      id: 'c2_p_politics_mine',
      code: 'LM-03',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「話は通してある」の裏にある部門間の本音',
      hintText: 'DX室が言うほど情シスもコールセンターも乗り気ではないようだ…',
      title: '地雷：情シスは前回PoCの後始末で不信感、センター長は「人員削減＝部署縮小」を恐れ非協力',
      summary:
        '情シスの鬼塚部長は前回PoCのセキュリティ尻拭いを押し付けられDX室に激怒。コールセンター長の渡辺は「コスト半減＝自分の部下を切る話」と受け止め、現場協力を完全に止めている。',
      proposalExcerpt: '社内合意：人員削減ではなく「新人離職防止＆情シス負荷ゼロ」で全員を味方に',
      comboGroup: 'org',
      aiCriteria: {
        discoveryCriteria:
          '情シスのDX室への不信感と、コールセンター長の「人員削減・部署縮小」への強い反発という社内政治地雷を把握した。',
        hintCriteria: '情シス部門とコールセンター部門それぞれの本音や懸念を質問した。',
        forbiddenSpoiler:
          '信頼が低い間は「関係部署には共有済みです」と強がる。信頼を築いて決裁者・ステークホルダーの利害を掘って初めて本音を吐く。',
        sampleGoodQuestions: [
          '情シス部長とコールセンター長は、それぞれこの構想に対してどんな懸念や利害を持っていますか？',
        ],
      },
    },
    {
      id: 'c2_p_kpi_mine',
      code: 'LM-04',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「コスト50%削減」という目標の解像度',
      hintText: '経営陣のキャッチコピーだけで、現場で測れる合意KPIが存在しない予感…',
      title: '地雷：「コスト半減」は経営の掛け声のみ—現実KPI（AHT短縮・誤回答許容度）が未定義',
      summary:
        '「コスト50%削減」は中計スライドの飾り文句に過ぎず、CFOが投資継続を判断する実務KPI（AHT：平均処理時間の短縮幅、誤回答率上限、現場利用率）が一切合意されていない。',
      proposalExcerpt: '検証KPI案：AHT（平均処理時間）30%短縮・人間承認後の顧客向け誤回答ゼロ・利用率80%（合意前の目標案。現状測定と試行で確定）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '「コスト50%削減」は経営の掛け声だけで、AHT短縮や誤回答許容度といった具体的な合意KPIが未定義であることを暴いた。',
        hintCriteria: 'コスト50%削減の算出根拠や、PoCの成功基準を質問した。',
        forbiddenSpoiler:
          '最初から「掛け声だけです」とは言わず、具体的な算出ロジックや検証指標を問われて初めて未定義だと白状する。',
        sampleGoodQuestions: [
          'コスト50%削減は何の指標でどう測る想定ですか？ CFOが本番GOを出す具体的な合格ラインは決まっていますか？',
        ],
      },
    },
    {
      id: 'c2_p_review',
      code: 'C-01',
      category: 'constraint',
      severity: 'bonus',
      fogTitle: '3ヶ月で全社展開するための承認プロセス',
      hintText: '金融機関の本番リリースには無視できない審査リードタイムがあるようだ…',
      title: '制約：本番移行には情シスセキュリティ審査（リードタイム6週間）が必須ゲート',
      summary:
        '本番環境へ外部クラウドAIを接続するには、情シス主管のセキュリティ審査（事前設計書提出〜承認まで最低6週間）が必須。「作ってからの後出し申請」は確実に差し戻される。',
      proposalExcerpt: '移行計画：Week 1から情シスとセキュリティ審査（6週間）を並走開始',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '本番移行に情シスセキュリティ審査（リードタイム6週間）が必須ゲートであり、初動から並走させる必要があることを確認した。',
        hintCriteria: '本番展開までの承認フローやセキュリティ審査の所要期間を質問した。',
        forbiddenSpoiler:
          '3ヶ月で全社展開したいと焦っており、6週間の審査リードタイムを計算に入れていない。',
        sampleGoodQuestions: [
          '3ヶ月で全社展開するまでに、情シスのセキュリティ審査や法務承認は何週間かかりますか？',
        ],
      },
    },
    {
      id: 'c2_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全ステークホルダーの利害が一致する「突破口」',
      hintText: '顧客直接応答にこだわらなければ、現場・情シス・法務の制約に収まる現実的な設計が描けるはず…',
      title: '突破口：顧客直接応答ではなく「オペレーター横付けCo-pilot（3画面要約＋ドラフト提示）」',
      summary:
        'AIが顧客に直接回答・変更するのではなく、オペレーターの画面横に3システム情報を横断要約し回答ドラフトを提示するCo-pilot型へピボット。人間承認（HITL）は法務の書き込み禁止、夜間バッチ参照は情シスの接続制約、新人支援＆AHT短縮は現場の課題に適合する現実的なMVP方針。ただし各部署の運用面の合意はこれから取り付ける。',
      proposalExcerpt: 'MVP方針：顧客直応答を捨て「オペレーター支援Co-pilot（3画面横断要約）」へ転換（各部署の運用合意は着工前に取得）',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '顧客直接応答型ではなく、オペレーター横付け型のCo-pilot（3画面横断要約＋回答ドラフト提示・人間承認）へスコープ転換する突破口を提案した。',
        hintCriteria: '全自動ではなくオペレーター支援型から小さく始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが制約や現場課題を踏まえてCo-pilot型／MVP切り出しを提案するまで、黒田室長は全自動エージェントに固執している。',
        sampleGoodQuestions: [
          '顧客に直接返すAIエージェントではなく、まずはオペレーターの隣で3画面を要約するCo-pilot型から始めませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c2_s1',
      speakerId: 'c2_dx_lead',
      topicLabel: '① 経営陣からのミッション',
      text: 'AIエージェントで顧客対応を自動化し、コストを50%削減したいんです。経営陣の期待も大きく、問い合わせ対応の抜本改革を求められています。',
      initiallyVisible: true,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c2_t1',
          phrase: 'コストを50%削減',
          panelId: 'c2_p_kpi_mine',
          effectiveCardIds: ['card_why_now', 'card_concrete', 'c02_ai_necessity'],
          partialCardIds: [],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c2_p_root'],
          },
          unsafeReactions: {
            c02_ai_necessity: {
              playerQuestion:
                'コスト50%削減っておっしゃいますが、そもそもAIエージェントを入れる必要ってあるんですか？',
              dialogue:
                'いきなり「AI要ります？」ですか！？ 経営会議で決まった方針に根拠もなくケチをつけるベンダーは前回もう懲り懲りなんです！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'miss',
              cutInText: '不信感が爆発！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の問い合わせ実態（P-01）を掴む前に経営方針へ真っ向から疑問をぶつけたため敵認定されました。まず「問い合わせ対応の抜本改革」を掘るか「数字・頻度を聞く」でKPI定義を聞こう！',
            },
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '『コスト50%削減』という目標ですが、何の指標をどこまで改善すれば達成と判断するのか、測り方と合格ラインはすでに合意されていますか？',
              dialogue:
                'うっ……実は「コスト50%削減」は中計スライドに書いた経営の掛け声だけでして、AHT（平均処理時間）を何分縮めればCFOが合格を出すか、具体的なKPIがまだ決まってないんです…。',
              expression: 'sweating',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'KPI不在を暴いた！',
              coachingFeedback:
                '超重要地雷を撃破！今回は削減率の算出根拠と実務KPIが未合意だと確認できました。次は測定方法と合格ラインを合意する提案へつなげましょう。',
            },
            card_why_now: {
              playerQuestion:
                '『コスト50%削減』で最終的に何を達成したいのか、成功と言えるゴールと合格ラインのKPIを教えていただけますか？',
              dialogue:
                'うっ……コールセンターの離職率と外注費が膨らんでいて、社長から「AIで半分にできないか」と号令が下りまして…。実は「コスト50%削減」は中計の掛け声だけで、AHT（平均処理時間）を何分縮めればCFOが合格を出すか、具体的なKPIがまだ決まってないんです…。',
              expression: 'sweating',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'KPI不在を暴いた！',
              coachingFeedback:
                '超重要地雷を撃破！目標スローガンの裏にある「成功条件・合格ラインの未合意（LM-04）」を真っ直ぐ引き出しました。次は測定方法と合格ラインを合意する提案へつなげましょう。',
            },
            c02_ai_necessity: {
              playerQuestion:
                '現場の問い合わせ対応に無理が出ているというお話も踏まえると、『コスト50%削減』を全自動AIに丸投げする前に、まず何をどれだけ改善すれば成功なのか、測れる指標に落とすべきでは？',
              dialogue:
                '痛いところを突かれますね…。正直、「コスト半減」は中計に書いた掛け声で、何をどれだけ縮めれば合格かはまだ誰も決めていないんです。測れる指標を置かないと、CFOは首を縦に振りませんね。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '掛け声KPIを解体！',
              coachingFeedback:
                '現場根拠を踏まえた鋭い切り込み！抽象スローガンをCFO決裁可能な定量KPIへ引き戻しました！',
            },
            default_miss: {
              playerQuestion: 'コスト50%削減の目標について確認させてください。',
              dialogue:
                'コスト削減は経営マターですので、今この場でお答えできることはあまり…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：大きな数値スローガンに対し切り口が噛み合いませんでした。「数字・頻度を聞く」で算出根拠と合格ライン（KPI）を確認するのが定石です！',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '算出根拠がこれからとのことでしたら、CFOが本予算のGO判断を下す具体的な指標（AHT短縮率・利用率など）はまだ未定義ということですね？',
              dialogue:
                'ご指摘の通りです！ 「コスト半減」は掛け声のみで、現実のAHT短縮率や誤回答許容度のKPI定義がすっぽり抜けていました！',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'KPI解剖チェイン！',
              coachingFeedback:
                '完璧なKPI解剖チェイン！「無限PoC」を防ぐための決定的な論点（LM-04）をAP返却付きで獲得しました！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量KPI特定チェイン！',
              },
            },
          },
        },
        {
          id: 'c2_t2',
          phrase: '問い合わせ対応の抜本改革',
          panelId: 'c2_p_root',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now'],
          badCardIds: ['c02_crm_api'],
          reactions: {
            card_concrete: {
              playerQuestion:
                '問い合わせを種類ごとに分けると、どんな内訳になっていますか？ 1件あたりの対応時間もあわせて教えてください。',
              dialogue:
                '現場の正確な内訳ですか？ 実は単純なFAQ以外がかなり多いらしくて…。コールセンター長の渡辺をこの場に呼びます。現場の実態なら話してくれるはずです。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c2_s5'],
              feedbackTag: 'partial',
              cutInText: '現場の証言が出現！',
              coachingFeedback:
                'ナイスパス！DX推進室ではなく実務を知る渡辺センター長の追加証言（⑤）を引き出せました。出現した証言へ「整理・合意形成」を当てて真因をチェイン確定しよう！（「数字・頻度を聞く」の連続使用は尋問疲れで信頼が下がります）',
            },
            c02_crm_api: {
              playerQuestion: '問い合わせ改革の件ですが、基幹CRMにAPIはありますか？',
              dialogue:
                'まだどんな問い合わせが多いかも聞いていないのにAPIの話ですか？ 先に現場の課題から整理してください。',
              expression: 'guarded',
              trustDelta: -8,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：業務課題の入り口でいきなりシステム連携を聞いてしまいました。「問い合わせ対応の抜本改革」には「数字・頻度を聞く」で件数・内訳を聞くのが正攻法です！',
            },
            card_why_now: {
              playerQuestion:
                '『抜本改革』で一番目指しているゴールと、優先して解決したい課題は何でしょうか？',
              dialogue:
                '経営陣からはコスト50%削減を求められているんですが、現場が回らなくなっているのも事実で…。まずは新人の離職が続いているのを何とかしたい、というのが本音の課題です。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！コスト削減の裏に現場の離職問題があることは見えてきました。まだ背景だけなので、現場の手順や負荷（どこに時間がかかっているか）を掘り下げる『数字・頻度を聞く』カードへ繋ごう！',
            },
            default_miss: {
              playerQuestion: '問い合わせ対応の改革について確認させてください。',
              dialogue:
                '抜本改革と言っても、まずは現場でどんな問い合わせが来ているか把握しないと話が進まないですね。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：業務の実態が見えない場面です。まず「数字・頻度を聞く」で問い合わせの割合・対応時間を聞くと現場の証言が開きます！',
            },
          },
        },
      ],
    },
    {
      id: 'c2_s2',
      speakerId: 'c2_dx_lead',
      topicLabel: '② 前回PoCのトラウマ',
      text: '実は昨年、別ベンダーと生成AIのPoCをやったんですが、デモは大好評だったのに本番導入で止まってしまって…。',
      initiallyVisible: true,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c2_t3',
          phrase: '本番導入で止まって',
          panelId: 'c2_p_past_fail',
          effectiveCardIds: ['c02_past_poc'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            c02_past_poc: {
              playerQuestion:
                '前回PoCはデモの評判が高かったとのことですが、本番化の手前で、具体的にどの段階で何が決まらずに止まってしまったのでしょうか？',
              dialogue:
                '……恥を忍んで話します。前回はFAQのデモだけ綺麗に作って終わりだったんです。いざ本番化しようとしたら「権限設計も、誤回答時の運用オーナーも誰も決まっていない」と情シスと法務に止められて、そのまま『PoCの墓場』入りでした。',
              expression: 'sweating',
              trustDelta: 12,
              revealTo: 'unlocked',
              additionalPanelUpdates: [{ panelId: 'c2_p_review', revealTo: 'hinted' }],
              feedbackTag: 'critical',
              cutInText: 'PoCの墓場の真因を解剖！',
              coachingFeedback:
                '大企業案件の急所を的確に解剖！「デモ先行・本番権限＆運用オーナー不在」という前回敗因を掴み、情シス審査（C-01）の気配まで同時に拾えました！',
            },
            card_why_now: {
              playerQuestion:
                '前回PoCから改めて今回リベンジされる背景として、どのあたりがネックだったのでしょう？',
              dialogue:
                'デモは役員ウケ抜群だったんですけどね…本番に乗せる段になって社内調整が一気に詰まってしまって。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '技術ではなく「社内調整・本番移行」で詰まった輪郭を把握！まだ「誰が何を決められずに止まったか」は聞けていません。次は「前回PoC頓挫の解剖」で本番化の詰まりどころを掘り下げよう！',
            },
            card_concrete: {
              playerQuestion:
                '前回PoCはどのくらいの精度が出ていて、どのフェーズで止まったのでしょうか？',
              dialogue:
                'ええ、FAQ自動回答の検証自体は精度85%出たんですが、本番システムに繋ぐ直前で止まりました。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '精度は出ていたのに止まったことが判明！「前回PoC頓挫の解剖」で組織的な詰まりポイントを掘り抜こう。',
            },
            default_miss: {
              playerQuestion: '前回PoCが止まった件について確認させてください。',
              dialogue:
                '過去の話ですからねぇ…。あまり蒸し返したくはないんですが。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：過去の頓挫案件には案件特化カード「前回PoC頓挫の解剖」や「数字・頻度を聞く」で本番停止の経緯を掘るのが有効です！',
            },
          },
          chainReactions: {
            c02_past_poc: {
              playerQuestion:
                'デモの評価は高かったのに本番の手前で止まったということは、技術以外の何かが決まらなかったのでしょうか？ 本番化の段階で、誰が何を決められずに止まったのかを教えてください。',
              dialogue:
                '……正直に言います。前回はFAQのデモだけ綺麗に作って終わりで、いざ本番化しようとしたら「AIの権限設計も、誤回答時に誰が責任を持つ運用オーナーかも決まっていない」と情シスと法務に止められました。デモ先行で本番の段取りが空っぽだったのが致命傷です。今回は初日からそこを潰さないと同じ轍を踏みます。',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '失敗解剖チェイン！',
              coachingFeedback:
                '見事な過去失敗解剖チェイン！CFOが一番気にする「なぜ前回と違うのか」に答える強力な証拠（PF-01）をゲットしました！',
              comboTrigger: {
                group: 'org',
                apRefund: 1,
                bonusTrust: 5,
                label: 'PoC墓場脱出チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c2_s3',
      speakerId: 'c2_dx_lead',
      topicLabel: '③ 基幹CRMとAI自動実行',
      text: '顧客情報や契約履歴は基幹CRMにあるので、APIで繋げばAIが契約変更まで全部自動で答えられるはずなんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c2_t4',
          phrase: 'APIで繋げば',
          panelId: 'c2_p_crm_mine',
          effectiveCardIds: ['c02_crm_api'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          reactions: {
            c02_crm_api: {
              playerQuestion:
                '基幹CRMとの接続方式を一次確認させてください。今、基幹のデータはどんな方式・タイミングで外部とやり取りしていますか？ 外のシステムから参照する手段があれば教えてください。',
              speakerId: 'c2_it_mgr',
              dialogue:
                '黒田、APIで繋ぐなんて話は聞いとらんぞ。……情シスの鬼塚だ。基幹の話なら私が答える。あの基幹CRMは15年前のオンプレ製で外部APIなんぞ存在せん！ 出せるのは夜間の参照用CSVバッチだけだぞ！',
              expression: 'angry',
              trustDelta: 10,
              revealTo: 'unlocked',
              unlockStatementIds: ['c2_s6'],
              feedbackTag: 'landmine_hit',
              cutInText: 'オンプレAPI不在を暴露！',
              coachingFeedback:
                'エンタープライズFDEの神の一手！「APIで繋げば」の幻想を即座に検証し、後から大きな改修費と期間が発生しかねない基幹地雷（LM-01）を事前に暴きました！',
            },
            card_concrete: {
              playerQuestion:
                'その基幹CRMは、これまで外部のシステムと何件くらい連携した実績があって、どんな方式で繋がっていますか？',
              dialogue:
                'えーっと、連携の実績は私も把握していなくて…。情シスの鬼塚部長に入ってもらいますね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c2_s6'],
              feedbackTag: 'partial',
              cutInText: '情シス部長が反応！',
              coachingFeedback:
                '情シス部長・鬼塚さんの追加証言（⑥）を引き出しました！次は「基幹CRM連携・API確認」でチェイン突破しよう！',
            },
            card_why_now: {
              playerQuestion:
                '基幹CRMとAPIで繋ぐことで、最終的に何を実現したいとお考えですか？',
              dialogue:
                'お客様の契約情報をAIがその場で見られれば、オペレーターを介さずに答えられると思うんです。ただ、実際にどう繋がっているかは情シスに任せきりで…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！繋ぐ狙いと、接続方式を誰も確かめていないことが見えてきました。「APIで繋げば」が本当に成り立つかは、『基幹CRM連携・API確認』で情シス視点の接続方式を確かめよう！',
            },
            default_miss: {
              playerQuestion: '基幹CRMのAPI連携について確認させてください。',
              dialogue:
                'うーん、つなぐ話は、私も細かいところまでは把握していないんですよ…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：選んだカードは「APIで繋げば」という連携方式の前提に直接答えていません。接続方式（API有無・バッチ）を一次検証できる「基幹CRM連携・API確認」を当てるのが鉄則です！',
            },
          },
          chainReactions: {
            c02_crm_api: {
              playerQuestion:
                '基幹CRMには手を入れない前提で考えたいです。情シスのご担当の方にも伺いたいのですが、今、基幹のデータは実際にどういう形で外に出せるのか、その出し方に合わせた構成にしたいので教えてください。',
              speakerId: 'c2_it_mgr',
              dialogue:
                '……情シスの鬼塚だ。基幹に手を入れない前提なら、こちらも話しやすい。あれは15年物のオンプレCRMで、リアルタイムAPIはない。外に出せるのは夜間の参照用CSVバッチだけだ。それを前提に参照専用で設計するなら、話を聞いてやってもいいぞ！',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'レガシー連携チェイン！',
              coachingFeedback:
                '最強の情シス攻略チェイン！番人である鬼塚部長から一目置かれ、AP返却＋信頼大幅UPで基幹地雷を完全突破しました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 6,
                label: '基幹制約ブレイク・チェイン！',
              },
            },
          },
          questionChoices: {
            c02_crm_api: [
              {
                id: 'c2_t4_c02_crm_api_best',
                utterance:
                  '基幹CRMのデータを外部から安全に使うには、今どんな出し方が現実的か、情シスのお立場から教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'オープン質問＋相手の専門領域へのリスペクト。「APIはある？」と決めつけず「現実的な出し方」を聞くことで、番人である情シス部長が制約を自分から語りやすくなります。',
              },
              {
                id: 'c2_t4_c02_crm_api_ok',
                utterance:
                  '基幹CRMの連携まわりですが、REST APIのようなものは用意されているのでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  '……情シスの鬼塚だ。APIのようなもの、か。うちの基幹CRMは、外とやり取りできる口がかなり限られているとだけ言っておく。何がどう出せるかは、前提から説明せんと誤解されそうだな。',
                expressionOverride: 'neutral',
                trustDeltaOverride: 3,
                revealOverride: 'hinted',
                coachingFeedback:
                  '連携方式を気にする方向は妥当です。ただ「APIはあるか」という有無の確認に絞ったため、情シス部長は外部連携が限られていることしか答えず、何がどう出せるのか・なぜ繋げないのかという中身までは出ませんでした。「今どう出すのが現実的か」と開いて聞けば、背景と配慮点まで語ってもらえ、一撃で確定できます。',
              },
              {
                id: 'c2_t4_c02_crm_api_bad',
                utterance:
                  '今どき基幹CRMにAPIくらいありますよね？ なければ改修して公開してもらえばいいだけだと思うのですが、いかがですか？',
                grade: 'bad',
                dialogueOverride:
                  '改修して公開すればいいだと？ 15年守ってきたシステムを何だと思っている！ 現場も知らんベンダーに軽く言われる筋合いはない！',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  '「ありますよね？」という決めつけと「改修すればいい」という相手の領域の否定が、情シス部長には自分の仕事を軽んじる発言に聞こえました。まず現状の出し方を教わる姿勢で聞きましょう。',
              },
            ],
          },
        },
        {
          id: 'c2_t5',
          phrase: '契約変更まで全部自動',
          panelId: 'c2_p_legal_mine',
          effectiveCardIds: ['c02_legal_audit', 'c02_ai_necessity'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c2_p_crm_mine'],
          },
          unsafeReactions: {
            c02_ai_necessity: {
              playerQuestion:
                '契約変更までAIに自動実行させるなんて無理じゃないですか？ 本当にAI要ります？',
              dialogue:
                'まだ技術要件も見ていないのに自動実行を否定するんですか？ うちの要件をちゃんと確認してください！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'miss',
              cutInText: '根拠不足の反論！',
              coachingFeedback:
                'ハイリスク失敗の原因：基幹制約（LM-01）を確認せずに否定したため根拠のない反対に見えました。先に「APIで繋げば」を掘るか、「金融ガイドライン・権限監査」で正攻法に攻めよう！',
            },
          },
          reactions: {
            c02_legal_audit: {
              playerQuestion:
                '契約変更をAIに扱わせる場合、金融機関としての法務・監査の観点で、AIに任せてよい範囲はどこまでですか？ 本番前に必要な審査の段取りも教えていただけますか？',
              speakerId: 'c2_it_mgr',
              dialogue:
                '……情シスとして口を挟ませてもらう。よくぞ聞いてくれた！ 生命保険の契約変更をAIに書き込み実行させるなど金融ガイドライン＆法務部から即NGだ！ 参照専用＋全件監査ログ＋人間承認が絶対条件で、本番審査にも6週間かかる！',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              additionalPanelUpdates: [{ panelId: 'c2_p_review', revealTo: 'unlocked' }],
              feedbackTag: 'landmine_hit',
              cutInText: '法務＆審査制約を一括捕捉！',
              coachingFeedback:
                '金融エンタープライズの要を一発で押さえる大金星！書き込みNG（LM-02）と情シス審査6週間（C-01）を1手で同時ロックしました！',
            },
            c02_ai_necessity: {
              playerQuestion:
                '基幹システム側の事情もありそうな中で、法的効力のある保険契約の書き込み権限までAIに持たせる必要はありますか？ 参照＆下書きまでに絞るべきでは？',
              speakerId: 'c2_it_mgr',
              dialogue:
                '……情シスとして言わせてもらう。その通りだ！ 書き込み権限をAIに渡すのは法務NGで、しかも金融監査ログが必須だ。人間が最終確認する設計以外、絶対に認められん！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '権限地雷ブレイク！',
              coachingFeedback:
                '基幹制約の根拠を活かした見事な境界線引き！書き込みNGの法務地雷（LM-02）を鮮やかにブレイクしました！',
            },
            card_concrete: {
              playerQuestion:
                '『契約変更まで自動』とのことですが、契約変更の問い合わせは月にどれくらいあって、そのうちどの手続きまでAIに書き換えさせたい想定でしょうか？',
              dialogue:
                '件数は現場の方が詳しいですが、住所変更やプラン変更まではAIで完結できたら理想です。…ただ、改めて言われると、保険契約の変更ミスは法務的に相当マズいですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '法務リスクの輪郭をキャッチ！次は「金融ガイドライン・権限監査」で権限・監査ログ・審査期間の制約を一括確定しよう！',
            },
            card_why_now: {
              playerQuestion:
                '『契約変更まで全部自動』にしたい狙いは、どこにあるのでしょうか？',
              dialogue:
                '契約変更の問い合わせが一番オペレーターの手間になっているので、そこまで任せられたら一気に楽になるはずだと思ったんです。法務的にどうかまでは、まだ確認できていませんが…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！自動化の狙いと、法務確認が未了であることは見えてきました。未確認のまま進めず、法務・セキュリティの具体的なNG条件（権限や監査要件）を『金融ガイドライン・権限監査』で直接確認しよう！',
            },
            default_miss: {
              playerQuestion: '契約変更の自動実行について確認させてください。',
              dialogue:
                '自律型AIエージェントなら変更手続きまで自動で完結できるのが売りなんじゃないんですか？',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：規制産業での「AI自動実行」には「金融ガイドライン・権限監査」や、基幹根拠ありの「それ、本当にAI要ります？」を当てるのが王道です！',
            },
          },
          questionChoices: {
            c02_legal_audit: [
              {
                id: 'c2_t5_c02_legal_audit_best',
                utterance:
                  '契約変更をAIが扱う場合、法務や監査の観点で、ここまでは任せられる、ここからは人が必須、という線引きを教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  '「任せられる範囲／人が必須の範囲」という境界線を聞く質問です。NGの有無を問う二択ではなく線引きを尋ねるため、権限・監査ログ・審査期間まで一括で語ってもらえます。',
              },
              {
                id: 'c2_t5_c02_legal_audit_ok',
                utterance:
                  '契約変更をAIに任せる件ですが、法務や金融のガイドライン上、何か引っかかる点はありますでしょうか？ 差し支えない範囲で結構です。',
                grade: 'ok',
                dialogueOverride:
                  '引っかかる点、か。慎重な判断が要る領域だが、どこまでの業務を想定しているか絞ってもらわないと答えられん。',
                expressionOverride: 'neutral',
                trustDeltaOverride: 1,
                revealOverride: 'hinted',
                coachingFeedback:
                  '法務を気にしている点は良いのですが、「引っかかる点はあるか」だとYes/Noで済んでしまいます。「どこまで任せられて、どこから人が必須か」と線引きを聞けば具体的な制約が出ます。',
              },
              {
                id: 'c2_t5_c02_legal_audit_bad',
                utterance:
                  '金融ガイドライン的にAIの書き込みは無理に決まっていますよね？ 参照専用にして監査ログを付ければ問題ないですよね？',
                grade: 'bad',
                dialogueOverride:
                  'こちらの確認もなしに結論を決めて持ってこられても困る。法務と監査の話はそう単純ではない。そう簡単に問題ないとは言えん！',
                expressionOverride: 'angry',
                trustDeltaOverride: -12,
                coachingFeedback:
                  '先に結論（参照専用＋ログで問題なし）を言ってしまい、相手の判断を先取りしました。規制領域の番人には「こちらで決める」と聞こえます。結論を提示せず、線引きを教わる形にしましょう。',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'c2_s4',
      speakerId: 'c2_dx_lead',
      topicLabel: '④ 関係部署と全社展開',
      text: 'コールセンター部門と情シスにも話は通してあります。まずは小さく始めて、3ヶ月後には一気に全社展開したいですね。',
      initiallyVisible: true,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c2_t6',
          phrase: '話は通してあります',
          panelId: 'c2_p_politics_mine',
          effectiveCardIds: ['c02_org_map'],
          partialCardIds: ['c02_past_poc', 'card_concrete'],
          badCardIds: ['c02_ai_necessity'],
          reactions: {
            c02_org_map: {
              playerQuestion:
                '本番導入のキーマンである情シス部長とコールセンター長は、それぞれ今回の構想に対して正直どんな懸念や利害をお持ちでしょうか？',
              dialogue:
                '……正直にお話しします。実は情シスの鬼塚部長は前回PoCの尻拭いで激怒していて、コールセンター長の渡辺も「コスト半減＝自分の部下のリストラ」だと猛警戒して協力してくれないんです…。',
              expression: 'sweating',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '社内政治マップを解明！',
              coachingFeedback:
                '縦割り組織の最大の地雷を完全可視化！「話は通してある＝合意していない」を見抜き、両部門が納得する設計への鍵を手に入れました！',
            },
            c02_past_poc: {
              playerQuestion:
                '前回のPoC失敗のあと、情シス部門やコールセンター部門との関係性にしこりのようなものは残っていませんか？',
              dialogue:
                '前回のPoCのあと、情シス部長とはちょっと気まずい空気になってまして…現場側も少し身構えているかもしれません。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '部門間のしこりを検知！信頼を55以上にして「情シス・現場・CFO決裁者マップ確認」を当てると社内政治地雷をチェイン突破できます！',
            },
            c02_ai_necessity: {
              playerQuestion:
                '本当に話は通っているんですか？ 社内でまとまってないならAIどころじゃないですよね？',
              dialogue:
                '社内の調整状況にいきなり横槍を入れないでください！ それは我々の領分です！',
              expression: 'angry',
              trustDelta: -15,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：デリケートな社内調整の話題に否定ツッコミをぶつけメンツを潰してしまいました。信頼55以上にして「決裁者マップ確認」で丁寧に利害を聞こう！',
            },
            card_concrete: {
              playerQuestion:
                '『話は通してある』とのことですが、具体的にどの部署の誰まで合意が取れていますか？',
              dialogue:
                'ええと…コールセンター長の渡辺と、情シスの鬼塚部長には一度お声がけはしました。ただ、正式に了承をもらったかと言われると、そこまでは…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！話を通した相手と、合意の温度感は見えてきました。部門間の本音は信頼が55以上ないと出てきません。信頼が足りていれば『情シス・現場・CFO決裁者マップ確認』で利害に踏み込み、足りなければ、新しい発見が2件以上たまった節目で盤面全体に『整理・合意形成』を使い、信頼を築いてから踏み込もう！',
            },
            default_miss: {
              playerQuestion: '関係部署との調整状況について確認させてください。',
              dialogue:
                'え、ええ、関係部署にはひと通り説明してありますよ！',
              expression: 'sweating',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「ひと通り説明してある」という言い切りは未合意のサイン！信頼を55以上に上げて「決裁者マップ確認」を当てるか、「前回PoC頓挫の解剖」でしこりを探ろう！',
            },
          },
          chainReactions: {
            c02_org_map: {
              playerQuestion:
                'ここまでのお話から、部署ごとに温度差がありそうだと感じています。情シス部長とコールセンター長、それぞれが『絶対に守りたいもの・恐れていること』を腹を割って教えていただけますか？',
              dialogue:
                'そう聞いていただけるなら、正直に話します。情シスの鬼塚部長は、前回PoCのセキュリティの後始末を押し付けられてDX室に不信感を持っています。センター長の渡辺は「コスト半減＝部下のリストラ」だと警戒して、現場の協力を止めている状態です。この2つを解く設計にしないと、全社展開は確実に潰されます。',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'ステークホルダー攻略チェイン！',
              coachingFeedback:
                '圧巻のステークホルダー攻略チェイン！縦割り組織の本音を完全に掌握し、AP返却＋信頼大幅UP！',
              comboTrigger: {
                group: 'org',
                apRefund: 1,
                bonusTrust: 6,
                label: '社内政治突破チェイン！',
              },
            },
          },
          questionChoices: {
            c02_org_map: [
              {
                id: 'c2_t6_c02_org_map_best',
                utterance:
                  '今回の構想で、情シスとコールセンターそれぞれが大事にしていることや気にされていそうな点を、黒田さんの目から見て教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  '「大事にしていること」を先に聞くことで、反対勢力探しではなく利害の理解として受け取られます。黒田さん視点で語ってもらう形にして、答えにくさも下げています。',
              },
              {
                id: 'c2_t6_c02_org_map_ok',
                utterance:
                  '情シスやコールセンターの方々は、今回の件に前向きでしょうか？ 反対されている方などはいらっしゃいますか？',
                grade: 'ok',
                dialogueOverride:
                  '前向きかどうか、ですか……温度差はあるかもしれませんが、基本は協力してもらえていると思います。個別の話は、ちょっとここでは。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -3,
                revealOverride: 'hinted',
                coachingFeedback:
                  '「反対している人はいるか」と聞くと、DX室長は立場上「いない」と答えたくなります。「何を大事にしているか」という利害の聞き方に言い換えれば、本音が出やすくなります。',
              },
              {
                id: 'c2_t6_c02_org_map_bad',
                utterance:
                  '話は通してあるとのことですが、実際は情シスも現場も反対しているのでは？ 黒田さんの根回しが足りないだけではないですか？',
                grade: 'bad',
                dialogueOverride:
                  '根回しが足りないって、そこまで言われるとは思いませんでした。我々DX室も必死に調整しているんです。その言い方は心外です。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  '「根回し不足では？」という詰問は、相手の仕事ぶりへの批判として響きます。信頼を築いた後でも、人格や努力を責める形ではなく、各部門の利害を一緒に整理する形で聞きましょう。',
              },
            ],
          },
        },
        {
          id: 'c2_t7',
          phrase: '一気に全社展開',
          panelId: 'c2_p_review',
          effectiveCardIds: ['card_budget_deadline', 'c02_legal_audit'],
          partialCardIds: ['c02_copilot_mvp', 'card_concrete', 'card_why_now'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '3ヶ月後に全社展開するスケジュールですが、本番リリースまでに社内でどんな審査や承認の手続きが必要で、それぞれどのくらいの期間を見ておくべきですか？',
              speakerId: 'c2_it_mgr',
              dialogue:
                '……情シスとして口を挟むぞ。3ヶ月で全社展開だと？ 金融系の本番リリースは情シスセキュリティ審査だけでリードタイム6週間かかるぞ！ 初日から審査を並走させんと絶対に間に合わん！',
              expression: 'sweating',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '審査リードタイム6週間を捕捉！',
              coachingFeedback:
                '開発以外の「承認リードタイム」を的確に捕捉！6週間審査をWeek 1から並走させる現実ロードマップが描けるようになりました！',
            },
            c02_legal_audit: {
              playerQuestion:
                '3ヶ月での本番展開に向けて、法務や社内の審査ではどんな承認が必要で、どのくらいの期間を見ておくべきですか？ AIに任せてよい範囲の条件も含めて、今のうちに確認させてください。',
              speakerId: 'c2_it_mgr',
              dialogue:
                '……情シスとして口を挟ませてもらう。本番導入には情シスのセキュリティ審査が最低6週間必要だ。それと、AIに保険契約を書き換えさせるのは法務がNGだ。参照専用、全件監査ログ、人間による最終承認が条件になる。その前提も最初から審査計画に組み込め！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              additionalPanelUpdates: [{ panelId: 'c2_p_legal_mine', revealTo: 'unlocked' }],
              feedbackTag: 'critical',
              cutInText: '審査＆法務を一括確定！',
              coachingFeedback:
                '1手で審査期間（C-01）と法務NG制約（LM-02）を同時ロック！情シス部長の評価も跳ね上がりました！',
            },
            c02_copilot_mvp: {
              playerQuestion:
                'いきなり全社展開を前提にする前に、AIにどこまで任せるか、どの範囲から小さく始めるかを一度絞り込みませんか？',
              dialogue:
                'なるほど、いきなり全社ではなく、任せる範囲を絞って小さく始める、ですか。方向性は分かりますが、どこまでなら現場や情シス、法務が賛成してくれるかは、まだ確認できていませんね……。',
              expression: 'neutral',
              trustDelta: 5,
              additionalPanelUpdates: [{ panelId: 'c2_p_breakthrough', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              cutInText: '突破口の輪郭が見えた！',
              coachingFeedback:
                'Co-pilot転換（BT-01）の輪郭は出ましたが、確定には現場の真因・基幹の制約・法務条件の裏付けが必要です。事実を集めてから、盤面全体に「Co-pilot型MVPスコープ切り出し」を使いましょう。',
            },
            card_concrete: {
              playerQuestion:
                '『一気に全社展開』とのことですが、具体的に何拠点・何名規模へ一気に展開する想定でしょうか？',
              dialogue:
                'コールセンター全体で、オペレーター約300名に一気に使わせたいと思っています。拠点ごとの内訳は、すみません、まだ手元にないんですが…。',
              expression: 'neutral',
              trustDelta: 3,
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！展開規模（約300名）の目安は見えてきました。ただし承認プロセスの期間はまだ聞けていません。『予算と期限』で、本番までに必要な審査・承認のリードタイムを確認しよう！',
            },
            card_why_now: {
              playerQuestion:
                '『3ヶ月後に一気に全社展開』というスピード感には、どんな狙いや事情があるのでしょうか？',
              dialogue:
                '社長が今期中に目に見える成果を示したがっていまして…。ただ正直、本番に出すまでにどんな承認がどれだけ要るのかは、まだ詰め切れていないんです。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！急ぐ理由（今期中の成果）と、承認の段取りが未整理であることが見えてきました。次は『予算と期限は？』で、本番までに必要な審査・承認のリードタイムを具体的に確認しよう！',
            },
            default_miss: {
              playerQuestion: '全社展開の進め方について確認させてください。',
              dialogue:
                'とにかくスピード感を持って全社に広げたいんです。細かい段取りは、走りながら考えればいいかなと…。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「3ヶ月で一気に全社展開」という強気スケジュールに対し、期限と承認の段取りを確かめる問いになっていませんでした。「金融ガイドライン・権限監査」や「予算と期限は？」で審査と期限の条件を確認しよう！',
            },
          },
        },
      ],
    },
    // 追加証言①（c2_t2 から解放）
    {
      id: 'c2_s5',
      speakerId: 'c2_cc_mgr',
      topicLabel: '⑤ 現場の悲鳴（追加証言）',
      text: 'コールセンター長の渡辺です。正直FAQは全体の4割以下よ。残り6割は契約変更の例外確認で、3つの古い画面を行き来して1件15分もかかってるの。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c2_t8',
          phrase: '3つの古い画面を行き来',
          panelId: 'c2_p_root',
          effectiveCardIds: ['card_summarize', 'c02_org_map'],
          partialCardIds: ['card_concrete', 'card_why_now', 'c02_crm_api'],
          reactions: {
            c02_crm_api: {
              playerQuestion:
                'その3つの古い画面は、裏側の基幹CRMやデータとどう繋がっているのでしょうか？ APIなどでまとめられそうか確認させてください。',
              dialogue:
                'システムの裏側の作りまでは情シスじゃないと分からないわ。ただ、現場が使ってるのは契約画面・特約PDF・過去応対履歴の3つで、その行き来のせいで新人が辞めていくの。技術の話の前に、まずこの現場の痛みをちゃんと受け止めて整理してくれる？',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '3画面の中身（契約画面・特約PDF・過去応対履歴）は掴めました！技術連携の確認は情シス側の論点なので、現場長とはまず「整理・合意形成」か「情シス・現場・CFO決裁者マップ確認」で痛みと利害を握って真因を確定しよう。',
            },
            card_why_now: {
              playerQuestion:
                '渡辺さんとしては、この画面の行き来がどうなれば「現場が楽になった」と言えるのでしょうか？',
              dialogue:
                'まずは新人が辞めずに続いてくれること、ね。電話口でお客様を待たせる時間が減れば、ベテランの負担も減るし。……まあ、それを本気でやってくれるなら、の話だけど。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！現場のゴールが「新人の定着」と「待たせる時間の短縮」だと分かりました。真因を確定するには、聞いた内容を『整理・合意形成』で言語化して、現場長と認識を揃えよう！',
            },
            card_concrete: {
              playerQuestion:
                '1件15分とのことですが、具体的にはどの画面を何回ほど行き来していて、それがオペレーターの定着にどう影響しているのか教えてください。',
              dialogue:
                '契約画面・特約PDF・過去応対履歴の3つを、1件で何度も行ったり来たりするの。その負担で新人が3ヶ月で辞めてしまうのよ。……ちゃんとこちらの大変さを受け止めて整理してくれるなら、話の続きをしてもいいわ。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '3画面の内訳と新人離職の輪郭は掴めました！現場長と認識を握って真因を確定させるには、「整理・合意形成」か特化カード「情シス・現場・CFO決裁者マップ確認」を当てよう。',
            },
            card_summarize: {
              playerQuestion:
                '整理すると、単純FAQ自動化よりも『例外確認6割の3画面横断（1件15分）』を楽にすることが現場にとって一番価値がある、ということですね？',
              dialogue:
                'ええ、そこは分かってもらえてありがたいわ。FAQ自動化より「例外確認6割の3画面横断（1件15分）」を楽にする方がずっと本質よ。……ただ、それが人減らしの話につながるなら別だけどね。',
              expression: 'neutral',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '現場と認識一致！',
              coachingFeedback:
                '的確な要約でコールセンター長と完全に握れました！真因（P-01）確定＆信頼度UP！',
            },
            c02_org_map: {
              playerQuestion:
                'この3画面の件を変えるとしたら、渡辺さんが一番守りたいもの、逆に一番心配されていることは何でしょうか？',
              dialogue:
                '守りたいのは部下よ。この3画面の行き来のせいで新人が3ヶ月で辞めていくのを、もう見たくないの。……正直に言うと、「コスト50%削減」って聞いた時点で、結局は人減らしの話なんでしょうって身構えてるわ。人を減らすためじゃなく、この画面地獄からオペレーターを解放するためだっていうなら、話くらいは聞くけど。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              additionalPanelUpdates: [{ panelId: 'c2_p_politics_mine', revealTo: 'hinted' }],
              feedbackTag: 'critical',
              cutInText: '現場長が軟化！',
              coachingFeedback:
                '利害を聞く一手で、現場長が自分から本音を語ってくれました！3画面横断が新人離職につながっている真因（P-01）が確定し、「コスト半減＝人減らし」への警戒という社内政治地雷（LM-03）の輪郭も見えました。部門全体の利害は、信頼を築いた上で「話は通してあります」へ踏み込もう！',
            },
            default_miss: {
              playerQuestion: '3画面の行き来について確認させてください。',
              dialogue:
                'とにかく3画面の行き来が一番のストレスなの。そこをちゃんと理解してくれるFDEさんと組みたいわね。',
              expression: 'guarded',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：現場長は3画面の行き来という具体的な痛みを語っているのに、選んだ切り口がその中身に触れていませんでした。「整理・合意形成」で聞いた内容を言語化して真因を確定するか、利害を聞く視点で本音を引き出そう！（「数字・頻度を聞く」を続けて使うと尋問疲れで信頼が下がります）',
            },
          },
          chainReactions: {
            card_summarize: {
              playerQuestion:
                '渡辺さんの証言を整理すると、全体の6割を占める『3画面横断の例外確認（1件15分）』こそが解くべき最大のボトルネックですね！',
              dialogue:
                'そこまで実務の痛みを分かってくれたのはありがたいわ。3画面横断の15分を縮めることは、うちのセンターの悲願よ。……でも、縮めた分だけ人を減らすって話なら、協力はできないからね。',
              expression: 'neutral',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '現場共感チェイン！',
              coachingFeedback:
                '完璧な「輪郭→整理・合意形成」チェイン！真因ロック＋AP返却！ただし渡辺センター長は「人減らしなら協力しない」と釘を刺しています。この警戒は社内政治地雷（LM-03）の手がかりです。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 6,
                label: '現場真因チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言②（c2_t4 から解放）
    {
      id: 'c2_s6',
      speakerId: 'c2_it_mgr',
      topicLabel: '⑥ 情シス部長の警告（追加証言）',
      text: '情シスとして、ここだけは釘を刺しておく。基幹から外に出せるのは夜間CSVバッチだけだ。それを越えて基幹に手を入れるような無理な改修は、絶対に認めんぞ。',
      initiallyVisible: false,
      defaultExpression: 'angry',
      targets: [
        {
          id: 'c2_t9',
          phrase: '夜間CSVバッチだけ',
          panelId: 'c2_p_crm_mine',
          effectiveCardIds: ['c02_crm_api', 'card_summarize'],
          partialCardIds: ['card_concrete'],
          questionChoices: {
            card_summarize: [
              {
                id: 'c2_t9_sum_best',
                utterance:
                  '整理させてください。基幹CRMからリアルタイムに連携する前提は置かず、今外に出している夜間のCSVバッチのみを使って、基幹側の改修が不要な参照アシスト型の設計にする、という合意でよろしいでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの合意の握り方：制約（リアルタイム連携に頼らず夜間CSVのみ）と設計方針（改修ゼロの参照アシスト型）をセットで言語化し、相手の懸念である基幹への影響を先回りして解消できています。',
              },
              {
                id: 'c2_t9_sum_ok',
                utterance:
                  'まずはリアルタイム連携の可能性についてベンダーに打診しつつ、並行して開発を進めていく、という進め方で合意してよろしいでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'ふむ、打診するのは構わん。ただ、ベンダーの回答次第で設計が変わるなら、いま何を前提に作るのかが曖昧なままだぞ。そこをはっきりさせたい。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：打診は並行して進められる良い手ですが、前提が決まらないまま作り始めると設計がぶれます。「いまの制約を前提に作る」と握った上で打診するのが安全です。',
              },
              {
                id: 'c2_t9_sum_bad',
                utterance:
                  '今回の初期開発の範囲に、基幹CRM側のリアルタイム連携の改修もまとめて含める、という前提で合意してよろしいでしょうか？',
                grade: 'bad',
                dialogueOverride:
                  '基幹CRMの改修まで含めるだと？ それは話が違う。基幹に手を入れるのは別の稟議が要るし、そう簡単には通らん。今回の範囲にそれを入れるなら、ここで握るわけにはいかん。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：基幹CRMの改修を今回の範囲に含めるのは、相手が示した制約と社内手続きを無視した合意です。実現不能な前提を握ってしまい、信頼を損ねました。',
              },
            ],
          },
          reactions: {
            c02_crm_api: {
              playerQuestion:
                '鬼塚部長、基幹CRMには一切手を入れず、夜間CSVバッチを参照専用の検索DBへ取り込む疎結合の構成で進めて問題ないでしょうか？',
              dialogue:
                'そうだ！ 夜間CSVバッチを参照専用の検索DBへ取り込む疎結合構成なら、基幹CRMに一切負荷をかけずに済む。その前提で作れるのか？',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '疎結合アーキテクチャ確定！',
              coachingFeedback:
                '技術制約を逆手に取ったプロの設計提案！情シスの鬼塚部長の警戒が和らぎ、制約を前提に話せる関係になりました！',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。基幹CRMとはリアルタイムに繋がず、夜間CSVバッチのみを前提とし、基幹改修ゼロで設計する方針ですね？',
              dialogue:
                'うむ、リアルタイムに繋がず夜間CSVバッチ前提で、基幹には触らない。そこを理解しているなら話が早い。',
              expression: 'neutral',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '技術制約で合意！',
              coachingFeedback:
                '技術制約を逃げずに言語化して合意形成！情シスとの信頼関係がグッと前進しました！',
            },
            card_concrete: {
              playerQuestion:
                '『夜間CSVバッチだけ』とのことですが、具体的に何時頃に、どの項目がCSVで出力される仕様なのでしょうか？',
              dialogue:
                'ふん、毎晩日付が変わった後の深夜帯に出力するだけだ。中身は契約番号や契約者の基本情報、契約内容といった参照用の項目で、日中の更新は翌日にならんと反映されん。細かい項目一覧は後で資料を回す。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！CSVの出力タイミングと反映の遅れは掴めました。さらに確定させるには『基幹CRM連携・API確認』や『整理・合意形成』へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '夜間CSVバッチの件について確認させてください。',
              dialogue:
                'だから夜間CSVバッチしか出せんと言っているだろう。インフラ制約を甘く見るな！',
              expression: 'angry',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：情シス部長は「夜間CSVバッチだけ」という制約を突きつけているのに、選んだ切り口がその制約を前提にした設計の話になっていませんでした。「基幹CRM連携・API確認」で制約を前提にした構成を確かめるか、「整理・合意形成」で制約を受け止めよう！',
            },
          },
          chainReactions: {
            c02_crm_api: {
              playerQuestion:
                '長年守ってこられた基幹CRMを壊さないため、夜間CSVバッチ＋参照専用DBの疎結合設計を大前提に置かせてください！',
              dialogue:
                'ふん、今までの口先ベンダーとは違うようだな！ なら、はっきり言っておく。あれは15年物のオンプレCRMで、リアルタイムAPIはない。夜間CSVバッチ前提の参照専用構成なら、情シスとしても協力してやる！',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '情シス攻略チェイン！',
              coachingFeedback:
                '最高難度の情シス攻略チェイン成立！AP返却＋信頼大幅UPでエンタープライズの壁を突き破りました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 6,
                label: 'オンプレ突破チェイン！',
              },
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
          'ここまで引き出せた重要な制約と課題を一度整理させてください。前回PoCの教訓を活かし、現場・情シス・経営の全員が納得する現実解を一緒に描きたいと考えています。',
        dialogue:
          'なるほど、非常に整理されていて納得感があります。前回ベンダーとは違って、きちんと我々の事情に向き合ってくれますね。もう少し踏み込んだ話もできそうです。',
        speakerId: 'c2_dx_lead',
        expression: 'impressed',
        trustDelta: 16,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで警戒解除！',
        coachingFeedback:
          '新発見が溜まった節目での中間サマリーが大成功！相手の警戒が和らぎ、「決裁者マップ確認」のような踏み込んだ質問も通りやすくなりました！',
      },
    },
    {
      cardId: 'c02_copilot_mvp',
      minUnlockedPanels: 3,
      requiredPanelIds: ['c2_p_root', 'c2_p_crm_mine', 'c2_p_legal_mine'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          '集まった事実を統合すると、顧客直接応答ではなく『オペレーター横付け型Co-pilot（3画面横断要約＋ドラフト提示・人間承認）』へピボットすれば全員の利害が一致しませんか？',
        dialogue:
          'あっ……それだ！！ 顧客直接応答のAIエージェントではなく、「オペレーター横付け型Co-pilot（3画面横断要約＋回答ドラフト提示）」なら、書き込み禁止・夜間バッチ参照・現場の負担軽減という制約に収まる現実的なMVPになりそうです！ ただ、各部署が運用面まで本当に合意してくれるかは、これから確認しないといけませんね。',
        speakerId: 'c2_dx_lead',
        expression: 'impressed',
        trustDelta: 15,
        additionalPanelUpdates: [{ panelId: 'c2_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「Co-pilot転換」解放！',
        coachingFeedback:
          '伝説級のFDEピボット！バラバラだった現場・情シス・法務の制約に適合するMVP方針（BT-01）を描けました。ただし各部署の運用合意はこれからなので、次は関係者ごとに受け入れ条件を確認しましょう。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：プロダクト形態（全自動 vs 支援型）',
      promptQuestion: '顧客対応をどうAI化し、現場と法務の壁を突破する？',
      options: [
        {
          id: 'c2_opt_app_risky',
          chapterId: 'approach',
          title: '顧客直接応答＆自動契約変更AIエージェント',
          summary:
            '当初構想通り、AIエージェントが顧客の問い合わせへ直接応答し、契約変更手続きまで自律完了させるフル自動化案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全自動応対アプローチ',
          merit:
            '24時間顧客へ直接応答し契約変更まで完結するため、中計のコスト削減を最も強く訴求できる。',
          assumption:
            '契約変更の書き込み権限をAIに与えることを法務が承認し、誤案内時の責任分界と対応手順を事前に合意できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            '法務NG（書き込み権限）＋誤案内責任＋現場の人員削減反発が同時爆発する超高リスク案！',
        },
        {
          id: 'c2_opt_app_acc',
          chapterId: 'approach',
          title: 'オペレーター向け社内横断検索ポータル（参照支援のみ）',
          summary:
            'オペレーターが複数のシステムを行き来して情報を探す手間を減らすため、社内横断の検索ポータルを小さく導入する堅実案。',
          requiredPanelIds: ['c2_p_root'],
          grade: 'accepted',
          tagline: '検索ポータルアプローチ',
          merit:
            'オペレーターの画面行き来を減らせ、既存業務を大きく変えずに小さく始められる。',
          assumption:
            'ボトルネックが「情報を探す手間」に限られ、回答文の作成や判断は人が従来通り担っても問題ないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（3画面ボトルネック）',
        },
        {
          id: 'c2_opt_app_best',
          chapterId: 'approach',
          title: 'オペレーター横付けCo-pilot（横断要約＋ドラフト提示・HITL）',
          summary:
            '顧客直応答を捨て、オペレーター画面横で複数システムの情報を横断要約＆回答ドラフトを提示し、人間が最終承認（HITL）する構成。',
          requiredPanelIds: ['c2_p_root', 'c2_p_breakthrough'],
          grade: 'best',
          tagline: '人間協働アプローチ',
          merit:
            '複数システムの情報を要約して回答案まで出すので、新人でも対応品質が上がり、最終判断は人が持てる。',
          assumption:
            '現場が「人員削減ではなく支援」と受け止めて使ってくれ、顧客への最終回答を必ず人が承認する運用にできること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + BT-01',
          targetObjectionSpeaker: '渡辺センター長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'architecture',
      chapterNumber: 2,
      label: '第2章：基幹CRM連携＆金融ガバナンス設計',
      promptQuestion: '既存の基幹CRMとの連携と、金融機関としてのルールにどう向き合う？',
      options: [
        {
          id: 'c2_opt_arch_risky',
          chapterId: 'architecture',
          title: '基幹CRMへリアルタイムAPI直結＆自動書き込み',
          summary:
            'クラウドAIから基幹CRMへリアルタイムAPI接続し、最新契約情報の参照と変更反映を即時実行する構成。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'リアルタイム連携アプローチ',
          merit:
            '最新の契約情報を常に参照でき、変更も即時反映されるため、顧客体験が最も高い。',
          assumption:
            'オンプレCRMが外部から呼べるAPIを持ち、金融ガイドライン上もAIからの書き込みが認められること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            'APIが無ければ大規模な改修費が発生し、AIの書き込みが金融ガイドラインに抵触すれば審査即落ちのリスク！',
        },
        {
          id: 'c2_opt_arch_acc',
          chapterId: 'architecture',
          title: '基幹改修ゼロの既存データ出力連携構成',
          summary:
            '基幹CRMへの新規API改修を避け、既存の定期データ出力を取り込んで参照利用する安全重視の疎結合構成。',
          requiredPanelIds: ['c2_p_crm_mine'],
          grade: 'accepted',
          tagline: '既存出力連携アプローチ',
          merit:
            '基幹システムを一切改修せず既存のデータ出力を使うので、審査・コスト面の負担が小さい。',
          assumption:
            '契約情報が前日時点で業務に十分で、AIの権限設計や操作記録は別途整備されること。',
          tradeoff: { speed: 2, impact: 1, safety: 3 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-01（オンプレ制約）',
        },
        {
          id: 'c2_opt_arch_best',
          chapterId: 'architecture',
          title: '既存データ出力×参照専用サンドボックス＋全件監査ログ設計',
          summary:
            '既存の定期データ出力で参照専用DBへ分離連携し、AIへの書き込み権限は遮断、全プロンプトの監査ログを記録する構成。',
          requiredPanelIds: ['c2_p_crm_mine', 'c2_p_legal_mine'],
          grade: 'best',
          tagline: '参照専用分離アプローチ',
          merit:
            '基幹から切り離した参照専用の環境でAIを動かし、全操作を記録するため、情シス・法務の審査を通しやすい。',
          assumption:
            '前日反映の情報で業務上許容され、監査ログの設計・保管を含めた構築が期間内に収まること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + LM-02',
          targetObjectionSpeaker: '鬼塚情シス部長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'governance',
      chapterNumber: 3,
      label: '第3章：社内合意＆本番移行ロードマップ',
      promptQuestion: '関係部署の合意と、本番までの承認手続きをどう進める？',
      options: [
        {
          id: 'c2_opt_gov_risky',
          chapterId: 'governance',
          title: 'DX室主導で3ヶ月後に全社一斉ロールアウト',
          summary:
            'まずDX室主導でシステムを完成させ、リリース直前に情シス審査とコールセンター現場展開を一気に進めるスピード重視案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '一括展開アプローチ',
          merit:
            'DX室が主導して一気に仕上げ、全社一斉に展開するので、最短で全社効果を出せる。',
          assumption:
            '情シス審査の期間を含めた日程を確保でき、現場が展開直後から使い始められる受け入れ体制を整えられること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            'リリース直前の情シス審査で差し戻し＆現場が使わず「第2のPoCの墓場」直行リスク！',
        },
        {
          id: 'c2_opt_gov_acc',
          chapterId: 'governance',
          title: 'Week 1から情シスのセキュリティ審査を並走する段階導入',
          summary:
            '開発初週から情シスセキュリティ審査の設計レビューを並走し、審査のリードタイムを織り込んだ現実的パイロット計画。',
          requiredPanelIds: ['c2_p_review'],
          grade: 'accepted',
          tagline: '審査並走アプローチ',
          merit:
            '初週から審査を並走させるため、手戻りによる遅延を避けて本番移行の確度を上げられる。',
          assumption:
            '審査期間を前提にスケジュールを組め、現場の受け入れ・運用体制は別途整えられること。',
          tradeoff: { speed: 1, impact: 2, safety: 3 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（6週間審査）',
        },
        {
          id: 'c2_opt_gov_best',
          chapterId: 'governance',
          title: '「現場支援」大義＋運用オーナー＆審査先行合意プラン',
          summary:
            '人員削減ではなく「現場の負担軽減・定着支援」へ大義を再定義し、初回から情シス審査と本番運用オーナーを公式合意して推進する案。',
          requiredPanelIds: ['c2_p_politics_mine', 'c2_p_past_fail'],
          grade: 'best',
          tagline: '大義再定義×合意先行アプローチ',
          merit:
            '現場の不安を解く大義と運用オーナーを先に合意するため、導入後に使われない事態を防ぎやすい。',
          assumption:
            '現場の不安の本質が雇用への懸念であり、前回の本番移行失敗の原因だった運用オーナーを今回は先に確定できること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-03 + PF-01',
          targetObjectionSpeaker: '情シス＆現場長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'kpi',
      chapterNumber: 4,
      label: '第4章：投資判断KPI＆Go/No-Go基準',
      promptQuestion: '厳しいCFOに本予算のGO判断を引き出す基準は何を置く？',
      options: [
        {
          id: 'c2_opt_kpi_risky',
          chapterId: 'kpi',
          title: '「コスト50%削減を目指す」定性目標のままPoC着工',
          summary:
            '中計のキャッチコピーである「コスト50%削減」をそのまま掲げ、パイロット稼働後に成果を事後検証する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'スローガン踏襲アプローチ',
          merit:
            '中計のキャッチコピーと直結するため経営層に分かりやすく、目標設定の調整も最小で済む。',
          assumption:
            '「コスト50%削減」という言葉で判定会議の合意が取れ、成否基準の確定担当と期限を着工前に合意できること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 8,
          persuasionStars: 1,
          riskNote:
            '合格ライン不在で成果判定会議が空転し、次期予算凍結（無限PoC）になるリスク大！',
        },
        {
          id: 'c2_opt_kpi_acc',
          chapterId: 'kpi',
          title: '前回PoCの反省を踏まえた本番移行チェックリスト導入',
          summary:
            '精度だけでなく本番権限・運用体制・審査完了をゲート条件に加えた再発防止チェックリスト案。',
          requiredPanelIds: ['c2_p_past_fail'],
          grade: 'accepted',
          tagline: '再発防止ゲートアプローチ',
          merit:
            '前回PoCの失敗要因を条件化するので、PoCが本番に進まない事態を防ぎやすい。',
          assumption:
            '過去の頓挫要因が本番権限・体制・審査に限られ、投資判断に必要な定量基準は別に用意できること。',
          tradeoff: { speed: 2, impact: 2, safety: 2 },
          score: 18,
          persuasionStars: 3,
          evidenceBadge: '根拠: PF-01（過去失敗因）',
        },
        {
          id: 'c2_opt_kpi_best',
          chapterId: 'kpi',
          title: 'AHT30%短縮・承認後誤回答ゼロ（HITL）・利用率80%を目標案とするGo/No-Go基準',
          summary:
            'コスト半減を分解し、合意前の目標案としてAHT30%短縮・人間承認後の顧客向け回答の誤りゼロ・現場利用率80%の3指標＋本番オーナー確定を置き、現状測定と試行結果で確定する投資判断ゲート案。',
          requiredPanelIds: ['c2_p_kpi_mine', 'c2_p_past_fail'],
          grade: 'best',
          tagline: '指標分解ゲートアプローチ',
          merit:
            '目標を3つの測れる指標に分解し、本予算判断の合格ラインを事前に共有できる。',
          assumption:
            'CFOが重視するのは成果の測定可能性であり、本番オーナーを確定した上で各指標を実際に計測できること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 26,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-04 + PF-01',
          targetObjectionSpeaker: '西園寺CFOの反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c2_syn_iron_arch',
      requiredOptionIds: ['c2_opt_app_best', 'c2_opt_arch_best'],
      bonusScore: 15,
      label: '三方よし×鉄壁エンタープライズ設計',
      description:
        'オペレーター支援Co-pilotと参照専用分離＆監査ログが噛み合い、技術・法務・現場を同時突破！',
    },
    {
      id: 'c2_syn_anti_graveyard',
      requiredOptionIds: ['c2_opt_gov_best', 'c2_opt_kpi_best'],
      bonusScore: 15,
      label: 'PoCの墓場・完全脱出パッケージ',
      description:
        '現場支援の大義・運用オーナー先行確定・明確なGo/No-Go基準で「デモ止まり」を完全に封じた！',
    },
    {
      id: 'c2_syn_enterprise_master',
      requiredOptionIds: [
        'c2_opt_app_best',
        'c2_opt_arch_best',
        'c2_opt_gov_best',
        'c2_opt_kpi_best',
      ],
      bonusScore: 20,
      label: 'エンタープライズ完全突破グランドスラム',
      description:
        '4章すべてにFDE真打を揃えた伝説級のエンタープライズ提案デッキ！ 全決裁者が唸る完成度！',
    },
  ],
  objections: [
    {
      id: 'c2_obj1',
      order: 1,
      speakerId: 'c2_it_mgr',
      argument:
        '待て！ DX室は「APIで繋いでAIに契約変更まで」と言っていたが、15年物のオンプレCRMにリアルタイムAPIなど存在せんし、AIに個人契約を書き換えさせれば金融ガイドライン違反だ！ その前提をどう扱うのか、はっきり示してもらおう！',
      weaknessHint:
        '「基幹CRMとの連携の現実」と「AIに任せてよい権限の範囲」の2枚の証拠が核。審査の段取りは補助材料だ！',
      counterPanelIds: ['c2_p_crm_mine', 'c2_p_legal_mine', 'c2_p_review', 'c2_p_breakthrough'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], architecture: ['best', 'accepted'] },
      mustIncludePanelIds: ['c2_p_crm_mine', 'c2_p_legal_mine'],
      successCutIn: '基幹と法務の制約を押さえて論破！',
      successDialogue:
        'むうっ…確かにAPI不在と法務・監査の制約は押さえているな。AIには書き込ませず、最終回答は人が確かめる形なら筋は通る。その制約を踏まえた設計を必ず最終提案に反映させて進めてくれ。審査の段取りは別途詰めよう！',
      partialSuccessDialogue:
        'ふむ、片方の制約は押さえているようだな。だが技術と法務・審査の両輪が揃わないと情シスとしてはまだGOは出せんぞ。',
      failDialogue:
        'やはり机上の空論か！ 基幹の現実も金融監査も分かっていない提案にハンコは押せん！',
      successCoaching:
        '情シス部長は「技術的に無理」と「ガイドライン違反」の二方向から攻めてきました。LM-01（API無し・夜間バッチ）で技術の壁を、LM-02（書き込みNG・参照専用・監査ログ）で法務の壁を押さえ、相手の制約を正しく把握していることを示せました。提案の設計そのもの（AIは書き込まず人が最終承認する Co-pilot）がこの制約に沿っていて初めて、この納得は本物になります。審査期間（C-01）や BT-01（人が最終承認する進め方）は補助材料として添えられます。懸念が重なる反論には、それぞれに1枚ずつ根拠を当てましょう。',
      partialCoaching:
        '技術面か法務面のどちらか片側にしか答えられていませんでした。情シスの反論は「APIがない」と「書き換えはガイドライン違反」の2本立てです。LM-01（夜間バッチ）と LM-02（参照専用）の両方が必須で、C-01（審査の並走）や BT-01（人が最終承認）は補助材料です。どちらかが未確定だった場合、基幹は「APIの有無」ではなく「今どう出すのが現実的か」を情シス視点で、法務は「任せられる範囲と人が必須の範囲の線引き」を聞くと確定できます。',
      failCoaching:
        '情シス部長の懸念は、基幹CRMの技術制約と金融ガイドラインの2点です。今回の根拠はどちらにも直接答えていません。核は LM-01（15年物オンプレで夜間バッチのみ）と LM-02（AIへの書き込み権限NG）。この場面では、技術と法務の2点に直接答える根拠を示す必要がありました。',
      trustPenalty: -22,
      trustReward: 15,
    },
    {
      id: 'c2_obj2',
      order: 2,
      speakerId: 'c2_cc_mgr',
      argument:
        '結局「コスト半減＝人減らし」でしょう？ 現場の雇用を奪うツールに協力なんてできないし、AIがお客様に誤案内したら誰が責任を取るのよ！',
      weaknessHint:
        '「AIは人を支える側に回り、最終回答は人が持つ」という突破口を軸に、現場の本音か、現場が本当に困っている業務のどちらかを添えて示そう！',
      counterPanelIds: ['c2_p_politics_mine', 'c2_p_breakthrough', 'c2_p_root'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'] },
      mustIncludePanelIds: ['c2_p_breakthrough'],
      successCutIn: '現場の不安を三方よしで突破！',
      successDialogue:
        '……なるほど。人員削減じゃなくて、オペレーターを支える使い方で、お客様への最終回答は必ず人が確認する前提なのね。それなら私、協力を考えるわ！',
      partialSuccessDialogue:
        '現場の苦労を気にかけてくれるのは分かったけど、じゃあ具体的にどうやって誤案内と人員削減の不安を払拭するの？ もう一手根拠が欲しいわ。',
      failDialogue:
        'やっぱり現場を数字としか見ていないのね！ こんなツールを入れても誰も使わないわよ！',
      successCoaching:
        '現場リーダーの怖れは「雇用」と「誤案内の責任」。BT-01の突破口（Co-pilot・人間が最終承認）で責任は人が持つ運用を示し、LM-03（現場の本音）やP-01（現場の真因）を添えることで、人減らしではなく現場支援だと伝えられました。反対者には機能説明より先に「あなたの立場は守られる」を伝えましょう。',
      partialCoaching:
        '現場の苦労への共感は伝わりましたが、「人員削減への不安」と「誤案内の責任」の両方に答える具体策が足りませんでした。必須はBT-01（Co-pilot型・人間が最終承認）で、LM-03（部門間の本音）かP-01（3画面の真因）を添えて不安と設計の両面を埋めましょう。BT-01が未確定だった場合は、現場の真因・基幹の制約・法務条件を集めた上で、盤面全体に「Co-pilot型MVPスコープ切り出し」を使うと解放できます。',
      failCoaching:
        'コールセンター長は「コスト半減＝人減らしでは？」と「誤案内の責任」を恐れています。技術設計や審査の話では、この感情的な不安に届きません。LM-03（部門間の本音）と BT-01（人間が最終承認するCo-pilot）をぶつけ、雇用を奪わない大義と責任分界を示すべきでした。',
      trustPenalty: -22,
      trustReward: 15,
    },
    {
      id: 'c2_obj3',
      order: 3,
      speakerId: 'c2_cfo',
      argument:
        '昨年の別ベンダーとのPoCも、デモだけは立派だった。今回もどうせ「PoCの墓場」になるのでは？ そもそも何をもって成功と判定し、本予算を投じるつもりかね？',
      weaknessHint:
        '「前回PoC失敗の真因（オーナー不在）」と「現実KPI（AHT短縮・Go/No-Go基準）」の2枚を突きつけよう！',
      counterPanelIds: ['c2_p_past_fail', 'c2_p_kpi_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { kpi: ['best', 'accepted'] },
      mustIncludePanelIds: ['c2_p_past_fail', 'c2_p_kpi_mine'],
      successCutIn: 'CFO決裁・完全突破！！',
      successDialogue:
        '素晴らしい。過去の失敗要因とKPI未定義の課題は的確に把握しているな。測定指標と合意手順を確実に提案へ織り込んで進めよう！',
      partialSuccessDialogue:
        '着眼点は悪くない。だが「過去失敗の再発防止」と「投資判断の定量KPI」の両方が揃って初めて取締役会を通せるのだよ。',
      failDialogue:
        'これでは昨年の失敗PoCと何ら変わらんね。本件は見送りとさせてもらう。',
      successCoaching:
        'CFOは「また立派なデモで終わるのでは」と疑っています。PF-01（前回の失敗は本番オーナー不在）で過去の学びを、LM-04（コスト半減をAHT・誤回答・利用率へ分解する必要性）で測れる判定基準の考え方を示し、「同じ失敗を繰り返さない根拠」と「投資判断の物差し」を両方出せました。経営層には、失敗の構造的な理解と数値ゲートをセットで見せましょう。',
      partialCoaching:
        '過去失敗の再発防止か、定量KPIのどちらか片方だけでは取締役会を通せません。CFOの問いは「なぜ失敗したか」と「何をもって成功とするか」の2つ。PF-01 と LM-04 の両方を組み合わせましょう。審査期間（C-01）はKPIの代わりにはなりません。',
      failCoaching:
        'CFOは前回PoCの失敗の再発と、成功基準の不在を懸念しています。現場の不安（LM-03）や技術制約（LM-01）は今回の論点ではありません。核は PF-01（本番オーナー不在が原因）と LM-04（「コスト半減」が掛け声だけで、測れるGo/No-Go基準が未定義）でした。',
      trustPenalty: -25,
      trustReward: 18,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は黒田室長。決裁者はCFO）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中にCFO向け1枚を！',
      promptDialogue:
        'あの、今週中にCFO向けの1枚サマリーを作ってもらえますか？ 来週の経営会議で、本予算の前振りをしておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中にCFO向けの1枚、お出しします。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。CFOが見るのは、投資対効果と、前回のように本番の手前で止まらないかです。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c2_interrupt_press_release',
    triggerAfterTurn: 4,
    speakerId: 'c2_dx_lead',
    title: '突発ムチャぶり：今月末にプレスリリース！',
    promptDialogue:
      '社長からさっきチャットが来まして、「今月末のプレスリリースでAIエージェント導入を発表したい」と言っているんですが……間に合いますよね？',
    choices: [
      {
        id: 'c2_int_a',
        label: '発表内容を、現時点で実態に合う範囲へ調整する提案をする',
        utterance:
          'ご期待に応えたいので、『導入完了』ではなく『検証の開始』と『対象業務を絞った取り組み』として発表するのはいかがでしょう。実績の数字は検証後に出せるので、第二弾で発表できます。',
        grade: 'best',
        replyDialogue:
          'なるほど、実態に合う形なら社長にも説明しやすいです。「第二弾で成果発表」というストーリーも作れますね。',
        replyExpression: 'impressed',
        trustDelta: 8,
        apDelta: 1,
        coachingFeedback:
          '社長の「発表したい」という狙いを活かしつつ、実態との差を安全に埋める代案を出せました。期待を否定せず、発表の中身を調整するのが炎上を防ぐ交渉術です。',
      },
      {
        id: 'c2_int_b',
        label: '法務・情シスとも確認するので、回答までお時間をと伝える',
        utterance:
          '大事な発表ですので、法務と情報システム部の確認が必要な点を整理してからお返事させてください。少しお時間をいただけますか？',
        grade: 'ok',
        replyDialogue:
          'そうですね、確認は必要ですね。ただ社長にはあまり待たせられないので、早めに頼みます。',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '関係者の確認を挟む姿勢は堅実ですが、時間稼ぎにも聞こえます。「何をいつまでに確認し、どこまでなら発表できるか」の見通しを添えると、相手の不安を減らせます。',
      },
      {
        id: 'c2_int_c',
        label: '全社展開の前倒しを約束して、導入完了として発表できるようにする',
        utterance:
          '承知しました。発表に間に合うよう、全社展開を前倒しして導入完了の形でお出しできるよう進めます。',
        grade: 'bad',
        replyDialogue:
          'ありがとうございます！ では導入完了で社長に伝えます。もし間に合わなかったらまずいので、お願いしますね。',
        replyExpression: 'sweating',
        trustDelta: -13,
        apDelta: -1,
        coachingFeedback:
          '実態が追いつかない約束で発表すると、PoCの墓場どころか信頼の墓場になります。社長の期待を受け止めても、約束できる範囲は自分の言葉で線を引きましょう。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c2_burn_no_api',
      triggerMissingPanelIds: ['c2_p_crm_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c2_opt_arch_risky'],
      monthsLater: 2,
      title: 'API直結の前提崩壊・追加見積3,000万円ショック',
      summary: 'API直結を前提に着工し、2ヶ月目に新規API開発の見積3,000万円が出て即プロジェクト中止。',
      story:
        '「API連携でスムーズに統合します！」と契約した2ヶ月後、詳細設計で接続先を詰めた瞬間に現場が凍りついた（制約を知らなかった場合も、聞いていたのに提案へ反映しなかった場合も同じ結末だ）。15年前のオンプレ製の基幹CRMにはAPIがなく、直結するには新設するしかない。ベンダーに新規API開発を見積もらせたところ3,000万円＆開発期間8ヶ月と回答され、CFOの鶴の一声でプロジェクトは中止になった…。',
      lesson:
        'エンタープライズの「APIで繋げばいい」は最大の危険フレーズ。必ず情シス側の接続方式・バッチ仕様を一次確認せよ！',
      recommendedCardId: 'c02_crm_api',
    },
    {
      id: 'c2_burn_legal_stop',
      // 書き込み遮断（LM-02）と人間承認（BT-01）の両方が提案に入っていなければ発火する。
      // 第1章で「自動契約変更」を約束した提案は BT-01 を根拠にできないため、別章に参照専用の設計があっても発火する。
      triggerMissingPanelIds: ['c2_p_legal_mine', 'c2_p_breakthrough'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c2_opt_app_risky', 'c2_opt_arch_risky'],
      monthsLater: 3,
      title: 'リリース1週間前の法務ストップ＆監査NG',
      summary: 'AIに契約変更を書き込ませる約束が金融ガイドライン違反と指摘され本番差し止め。',
      story:
        '苦労してAIエージェントを完成させ（禁止制約を知らなかった場合も、知りながら提案へ反映しなかった場合も同じ結末だ）、リリース1週間前に法務・コンプライアンス部へ報告した瞬間、会議室の空気が氷点下になった。「AIに契約変更を書き込ませる前提になっていますね？ 別の章で参照専用や監査ログをうたっていても、どこか一箇所でもAIが契約を書き換える約束があれば両立しません。金融庁検査で一発アウトです」。システムは本番環境に1秒も上がることなくお蔵入りとなった…。',
      lesson:
        '金融・医療など規制産業のFDEは、モデル精度より先に「権限境界・監査ログ・承認ゲート」を設計の土台に置くこと。',
      recommendedCardId: 'c02_legal_audit',
    },
    {
      id: 'c2_burn_audit_return',
      triggerMissingPanelIds: ['c2_p_legal_mine'],
      checkMode: 'unlocked',
      onlyIfOptionIds: ['c2_opt_app_acc', 'c2_opt_arch_acc'],
      monthsLater: 3,
      title: '参照専用でも「監査ログ要件」で本番審査が差し戻し',
      summary: '参照専用の構成でも、金融ガイドラインの監査ログ・情報管理要件を確認しておらず審査で差し戻し。',
      story:
        '書き込み権限を持たない参照専用の構成にしたため安心していたが、リリース前の法務・コンプライアンス審査で「顧客の契約情報を参照するなら、全プロンプトの監査ログと閲覧権限の記録が必須」と指摘された。要件を確認しないまま作っていたため設計のやり直しが必要になり、本番リリースは3ヶ月延期された…。',
      lesson:
        '参照専用でも規制産業では監査ログと情報管理の要件が付いて回る。法務・監査の条件は設計の前に確認すること。',
      recommendedCardId: 'c02_legal_audit',
    },
    {
      id: 'c2_burn_graveyard',
      triggerMissingPanelIds: ['c2_p_politics_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c2_opt_gov_risky', 'c2_opt_gov_acc'],
      monthsLater: 5,
      title: '利用率3%・第2の「PoCの墓場」誕生',
      summary:
        '現場の反発を把握していたかどうかに関わらず、提案に受け入れ合意を織り込まなければ、オペレーターは誰も開かず5ヶ月で撤収。',
      story:
        '経営陣の後押しでなんとかシステムを稼働させたものの、現場の反発を把握していたかどうかに関わらず、提案に現場の受け入れ合意を織り込んでいなかったため、「コスト半減＝リストラ計画」と警戒したコールセンター現場は完全にソッポを向いた。5ヶ月後の月次レポートに記された現場利用率はわずか3.1%。社内チャットで密かに『第2のPoCの墓場』と呼ばれる羽目になった…。',
      lesson:
        '推進部門（DX室）の言葉だけで合意した気になってはいけない。現場・情シスそれぞれの「失いたくないもの」を掴み、全員が勝つ設計を描け。',
      recommendedCardId: 'c02_org_map',
    },
    {
      id: 'c2_burn_no_kpi',
      triggerMissingPanelIds: ['c2_p_kpi_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c2_opt_kpi_risky', 'c2_opt_kpi_acc'],
      monthsLater: 4,
      title: '成功か失敗か誰も判定できない「無限PoC」',
      summary:
        'KPI未合意を把握していたかどうかに関わらず、提案に具体的な判定基準や事前合意ゲートがなければ、成果検証会議で評価が割れて次期予算が凍結。',
      story:
        '3ヶ月のパイロット終了後、役員報告会が開かれた。しかし「結局コストは半分になったのか？」「まだ一部門なので…」と議論が空転。KPIが未合意のままだと把握していたかどうかに関わらず、提案にAHTや現場満足度の具体的な判定基準と事前合意ゲートが入っていなかったため、CFOは「投資対効果が不明」と次期予算を凍結。担当者は異動となった…。',
      lesson:
        '経営の大きな掛け声は、そのままでは絶対に達成判定できない。着手前に「何が何%改善したらGOか」を握ることがFDEの生命線だ。',
      recommendedCardId: 'card_concrete',
    },
  ],
  // 仲間集め→決裁バトル（ADR-0008/0014/0015）。学ばせたい因果は1点:
  // 「PoCが本番で止まるのは技術ではなく、本番を引き取る人が決まっていないから。
  //   運用を引き受ける現場（コールセンター）を先に味方にして初めて、情シスは本番接続と審査を引き受け、
  //   CFOは測れる物差しと止める基準で判を押せる」。
  // 下線: センター長=2（人減らし／誤案内の責任）、情シス=2（責任者不在／基幹への接続）、DX推進室長=1（掛け声の数字）。
  nemawashi: {
    executiveCharacterId: 'c2_cfo',
    stakeholders: [
      {
        id: 'c2_nm_cc',
        characterId: 'c2_cc_mgr',
        departmentLabel: 'コールセンター長',
        responsibility: '300名のオペレーターを束ね、本番の運用を引き受けるかどうかを決める現場の責任者',
        openingConcern: '「コスト半減」は、結局は部下を減らす話ではないのか。AIの誤案内の責任は誰が取るのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c2_mh_cc_headcount'],
          nextConcern: {
            statement:
              '3つの画面の行き来で新人が辞めていく、という私の話は、この前ちゃんと聞いてもらえたわね。そこを楽にするための話なら、人減らしの心配はいったん脇に置くわ。残るのは間違えたときのことよ。AIがお客様に誤案内したら、誰がどこで止めるのか。そこを決めておきたいの。',
            hooks: [{ id: 'c2_mh_cc_misinfo', text: 'AIがお客様に誤案内したら' }],
            hitReaction: '最後は人が確かめる形なのね。それなら聞くわ。現場に何を頼みたいの？',
          },
        },
        approaches: [
          {
            id: 'c2_nm_cc_support',
            label: '現場が本当に困っていることを確かめたうえで、運用の責任者を相談する',
            requiredPanelIds: ['c2_p_root', 'c2_p_legal_mine'],
            alliedDialogue:
              'それなら、私のセンターが運用の責任者を引き受けるわ。試すチームも、誤回答が出たときの止め方も、現場で決める。',
            conditionalDialogue:
              '人を減らす話じゃないのは分かったわ。でも、AIが何をどこまでやるのか、誤回答のとき誰が止めるのかがはっきりしないうちは、正式には引き受けられない。',
            holdDialogue:
              'コスト半減の号令で来た人に、部下は預けられないわ。現場で何が起きているのか、本当に分かってから来てちょうだい。',
            endorsement: {
              id: 'c2_en_cc',
              stakeholderId: 'c2_nm_cc',
              title: '人の最終確認を条件に、センターが運用を引き受ける',
              scope: '最終回答は人が確かめ、誤回答の止め方をセンターが決められるなら、センターが運用の責任者を引き受ける',
              condition: '最終回答を人が確かめ、誤回答時の止め方をセンターが決めること',
            },
            coachingOnAllied:
              '現場長が恐れていた「人減らし」と「誤案内の責任」の両方に、現場の真因と、最後は人が確かめる仕組みで答えたため、運用の責任者を引き受けてもらえた。',
            coachingOnConditional:
              '人減らしの不安には答えたが、AIに任せる範囲と誤回答の責任の裏付けが弱く、様子見の協力に留まった。',
            coachingOnHold:
              '現場長を動かすには、現場が本当に困っていること（どの作業に時間が溶けているのか）と、AIに任せてよい範囲の線引きの両方が要る。ヒアリングで押さえてから訪問する。',
          },
        ],
        meeting: {
          statement:
            'コスト半減って、結局は私の部下を減らす話でしょう。それに、AIがお客様に誤案内したら、謝って責任を取らされるのは電話口の部下なのよ。',
          hooks: [
            {
              id: 'c2_mh_cc_headcount',
              text: '私の部下を減らす話',
              topic: '人減らしの心配',
              fitCardIds: ['c2_p_root', 'c2_p_politics_mine'],
              missReaction: 'その話じゃないの。人を減らすためのものじゃないって、何で言えるの？',
              acknowledgementByCardId: {
                c2_p_root:
                  '3つの画面の行き来で現場が疲弊していることは、ちゃんと見ているのね。そこを楽にする話なら、人減らしの疑いはいったん脇に置くわ。',
                c2_p_politics_mine:
                  '人減らしになるんじゃないかって私たちが警戒しているのは、分かっているのね。目的を現場の負担を減らすことに置き直すなら、人減らしの心配はいったん置くわ。',
              },
              missCoaching:
                '現場長が恐れているのは、これが人を減らす話ではないかということ。今のカードは、その疑いを解く話になっていない。',
              followUp:
                '……現場の負担を減らす話だとしても、まだ引っかかってるの。AIがお客様に直接答えて誤案内したら、謝るのも責任を取らされるのも電話口の部下よ。そこはどうするの？',
              followUpCoaching:
                '人減らしの不安には答えられた。でも現場長は、誤案内の責任をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c2_mh_cc_misinfo',
              text: 'AIがお客様に誤案内したら',
              topic: '誤案内の責任',
              fitCardIds: ['c2_p_legal_mine', 'c2_p_breakthrough'],
              missReaction: 'そうじゃなくて、AIが間違えたときに誰が責任を持つのかを聞いてるの。',
              missCoaching:
                '現場長が気にしているのは、AIが誤案内したときに誰がどこで止めるのか。今のカードは、その問いに触れていない。',
              followUp:
                'AIがお客様に直接答えない、最後は人が確かめる、というのは分かったわ。でも、そもそもの話よ。コスト半減の号令で入れるなら、結局は私の部下を減らす話になるんじゃないの？',
              followUpCoaching:
                '誤案内の責任には答えられた。でも現場長は、人減らしの話ではないかとまだ疑っている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '……人を減らすためじゃなく、現場の負担を減らすため。最後の回答は人が確かめる、ということね。それなら聞くわ。現場に何を頼みたいの？',
          allyBenefit: '運用の責任者を引き受ける',
          voice: 'soft',
          choices: [
            {
              id: 'c2_mc_cc_best',
              label:
                'AIはお客様に直接答えず、オペレーターの横で回答案を出す。最後は人が確かめ、誤回答の止め方はセンターが決める',
              agreementClause:
                'AIは顧客に直接回答せず、オペレーターの横で要約と回答案を出す。最終回答は人が確認し、誤回答時の止め方はコールセンターが決める。',
              articleTitle: '運用の責任者',
              quality: 'best',
              reply:
                'それなら、私のセンターが運用の責任者を引き受けるわ。試すチームも、誤回答が出たときの止め方も、現場で決める。',
              coaching: '',
            },
            {
              id: 'c2_mc_cc_ok',
              label: 'センターの負担を増やさないよう、試行チームを出してもらうだけにし、誤回答の止め方は情シスとDX推進室で決める',
              agreementClause:
                'センターは試行チームを出す。誤回答時の止め方は情シスとDX推進室で決める（運用の責任者は未定）。',
              articleTitle: '運用の責任者',
              quality: 'ok',
              reply:
                '負担を気遣ってくれるのはありがたいわ。試すチームは出す。でも、誤回答に最初に気づくのは電話口の部下よ。最後は人が確かめて、止め方を現場で決められるなら引き受けてもいい。今の形では、正式には引き受けられないわね。',
              coaching:
                'センターの負担を軽くする配慮は伝わったが、誤回答に最初に気づくのは電話口。止める役を現場から離すと、前回のように本番を引き取る人がいない形に戻ってしまう。',
            },
            {
              id: 'c2_mc_cc_bad',
              label: '浮いた応対時間の分だけ人員配置を見直し、CFOに約束しやすいコスト半減の数字を確実に固める',
              quality: 'bad',
              reply:
                'やっぱり人減らしの話じゃない。そんな話に、部下を差し出すわけにはいかないわ。この件は協力できません。',
              coaching:
                '浮いた時間を人員削減に回す案は、現場長が一番恐れていることそのもの。現場の負担を減らし、最後の判断を人に残す形を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c2_p_root',
          promptLabel: '例外確認の電話を1件、オペレーターの横で見せてもらう',
          recoveryDialogue:
            '……見るだけならどうぞ。（オペレーターは契約画面、特約のPDF、過去の応対履歴を何度も切り替えながら、お客様を保留にして確認を続けた）見たでしょう。問い合わせの6割はこういう例外確認で、1件15分かかるの。FAQなんて4割もないわ。この行き来に耐えられなくて、新人が辞めていくのよ。',
          coaching:
            '話だけでは動かない相手でも、作業を横で見せてもらえば事実は確かめられる。予備の1手を使って、現場の真因（3画面の行き来と1件15分）を自分の目で裏付けた。',
        },
      },
      {
        id: 'c2_nm_it',
        characterId: 'c2_it_mgr',
        departmentLabel: '情シス',
        responsibility: '基幹CRMと金融セキュリティを守り、本番接続の審査を握る番人',
        openingConcern: '前回のPoCの後始末を押し付けられた。今度も責任者が決まらないまま、基幹に繋げと言うのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c2_mh_it_core'],
          nextConcern: {
            statement:
              '基幹が夜間のCSVでしかつながらん事情は、もう分かってもらえているな。問題は持ち手だ。また誰も責任を持たんまま試行が終わらないか、そこを確かめたい。',
            hooks: [{ id: 'c2_mh_it_owner', text: '誰も責任を持たんまま' }],
            hitReaction: '……今度は運用の持ち手まで見えているようだな。いいだろう。情シスに何をさせたい。',
          },
        },
        approaches: [
          {
            id: 'c2_nm_it_readonly',
            label: '基幹への繋ぎ方と本番の審査について、協力を相談する',
            requiredPanelIds: ['c2_p_crm_mine', 'c2_p_past_fail'],
            preferredPriorAllyIds: ['c2_nm_cc'],
            alliedDialogue:
              '基幹に穴を開けず、運用の責任者もセンターが持つなら筋は通る。本番の審査は情シスが責任を持って通す。設計書は初週から回せ。',
            conditionalDialogue:
              '基幹に手を入れない構成なのは分かった。だが、本番で誤回答が出たときに誰が止めるのか、運用の責任者がまだ決まっていない。そこが決まるまでは、正式には引き受けられん。',
            holdDialogue:
              '前回と何が違うのか説明できんうちは、基幹の話は聞けん。前回なぜ止まったのか、基幹のデータを今どう出しているのか、確かめてから来い。',
            endorsement: {
              id: 'c2_en_it',
              stakeholderId: 'c2_nm_it',
              title: '参照専用の構成なら、情シスが本番審査を引き受ける',
              scope: '基幹を改修しない参照専用の構成で、運用の責任者が決まっているなら、本番の審査を初週から並走させる',
              condition: '参照専用の構成であることと、運用の責任者（コールセンター）が決まっていること',
            },
            coachingOnAllied:
              '運用の責任者（コールセンター）を先に決めてから情シスへ行ったため、前回の「後始末を押し付けられる」不安が消え、本番の審査まで引き受けてもらえた。',
            coachingOnConditional:
              '情シスは技術より「本番で誰が責任を持つか」を気にしている。運用を引き受ける現場（コールセンター長）を先に味方にしてから訪問すれば、一度で全面協力まで届く。',
            coachingOnHold:
              '情シス部長を動かすには、前回のPoCがなぜ本番で止まったのかと、基幹のデータを今どう外に出せるのかの両方が要る。ヒアリングで押さえてから訪問する。',
          },
        ],
        meeting: {
          statement:
            '前回のPoCの後始末をさせられたのは情シスだ。また誰も責任を持たんまま、基幹にAIを繋げと言うのか。',
          hooks: [
            {
              id: 'c2_mh_it_owner',
              text: '誰も責任を持たんまま',
              topic: '運用の責任の持ち手',
              fitCardIds: ['c2_p_past_fail', 'c2_en_cc'],
              missReaction: 'そんな話はいい。今度は誰が運用の責任を持つのかと聞いている。',
              missCoaching:
                '情シス部長が恐れているのは、前回のように責任者が決まらないまま本番に繋がれ、後始末を押し付けられること。今のカードは、誰が責任を持つかに触れていない。',
              followUp:
                '運用の責任者を先に決める、というなら前回の二の舞にはならんかもしれん。だが、まだある。基幹にAIをどう繋ぐつもりだ。あれに手を入れる話なら、聞く耳は持たんぞ。',
              followUpCoaching:
                '責任者不在への不安には答えられた。でも情シス部長は、基幹にどう繋ぐのかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c2_mh_it_core',
              text: '基幹にAIを繋げ',
              topic: '基幹への繋ぎ方',
              fitCardIds: ['c2_p_crm_mine'],
              missReaction: '違う。基幹のどこに、どう繋ぐのかを聞いているんだ。',
              missCoaching:
                '情シス部長が気にしているのは、基幹のどこにどう繋ぐのか。今のカードは、繋ぎ方の話になっていない。',
              followUp:
                '基幹に手を入れずに済む繋ぎ方なのは分かった。だが、前回と同じだ。本番で誤回答が出たとき、誰が止めて誰が責任を持つ？ そこが決まらんまま本番に出せば、また情シスが後始末だ。',
              followUpCoaching:
                '基幹への繋ぎ方には答えられた。でも情シス部長は、本番の責任者が決まるかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '……今度は責任の持ち手も、基幹の事情も踏まえているようだな。いいだろう。情シスに何をさせたい。',
          allyBenefit: '本番の審査を引き受ける',
          choices: [
            {
              id: 'c2_mc_it_best',
              label:
                '基幹は改修せず、夜間CSVを参照専用DBに取り込む。書き込み権限は渡さず、審査は初週から一緒に進める',
              agreementClause:
                '基幹CRMは改修しない。夜間CSVを参照専用DBに取り込み、AIに書き込み権限は渡さず、全操作を監査ログに残す。本番の審査は初週から並走する。',
              articleTitle: '基幹接続と審査',
              quality: 'best',
              reply:
                '基幹に穴を開けず、運用の責任者もセンターが持つなら筋は通る。本番の審査は情シスが責任を持って通す。設計書は初週から回せ。',
              coaching: '',
            },
            {
              id: 'c2_mc_it_ok',
              label: '夜間のデータでは前日分になるため、基幹ベンダーに読み取り専用APIの見積もりを取り、その前提で開発を始める',
              agreementClause:
                '基幹ベンダーに読み取り専用APIの見積もりを取り、その前提で開発を始める（審査に出す接続方式は未確定）。',
              articleTitle: '基幹接続と審査',
              quality: 'ok',
              reply:
                '鮮度を気にするのは分かる。だが、出るかも分からんAPIを前提に作られても、審査に出す設計書が書けん。参照専用の構成で運用の責任者も決まっているなら審査は引き受けるが、今の話では正式には引き受けられん。',
              coaching:
                'データの鮮度を求める理由はもっともだが、出るか分からない接続方式を前提に作り始めると、審査に出す設計が決まらず前回と同じ所で止まる。今ある出し方を前提に作ると握るのが先。',
            },
            {
              id: 'c2_mc_it_bad',
              label: 'オペレーターの手間を最大限減らすため、基幹CRMに書き込みもできるAPIを追加する改修を情シスに頼む',
              quality: 'bad',
              reply:
                '基幹を改修しろだと？ 前回の後始末に続いて、今度は基幹に穴を開けろと言うのか。この話は受けられん。',
              coaching:
                '基幹の改修を頼む案は、情シスが守ってきたものを壊し、また後始末を押し付けることになる。基幹に手を入れない繋ぎ方を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c2_p_crm_mine',
          promptLabel: '基幹CRMのデータを今どう外に出しているか、情シスに確認する',
          recoveryDialogue:
            '……基幹に手を入れん前提の話なら答えてやる。基幹CRMは15年前のオンプレ製で、外から叩けるAPIはない。外に出せるのは、夜間の参照用CSVバッチだけだ。',
          coaching:
            '基幹の制約は、守っている本人に聞くのが最短で確実。予備の1手で、APIがなく夜間CSVだけという接続の前提を確定させた。',
        },
      },
      {
        id: 'c2_nm_dx',
        characterId: 'c2_dx_lead',
        departmentLabel: 'DX推進室長',
        responsibility: '相談の依頼主で、CFOへの本予算の説明を背負う推進役',
        openingConcern: '経営会議で承認済みの「コスト50%削減」を、CFOの前で下ろすわけにはいかない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c2_mh_dx_slogan'],
          nextConcern: {
            statement:
              '『コスト50%削減』が掛け声のままでは、CFOが合否を判断できない。その点は先日確かめました。では、何を合格の物差しとしてCFOに出すかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c2_nm_dx_metric',
            label: 'CFOへ出す目標の示し方と、説明の役回りを相談する',
            requiredPanelIds: ['c2_p_kpi_mine'],
            alliedDialogue:
              '掛け声を物差しに置き換えて、止める基準まで先に出す、ですか。それならCFOも判断できます。説明資料は私が組み直して、CFOへの説明も引き受けます。',
            conditionalDialogue:
              '物差しが要るのは分かりました。ただ、何をどう測るのかが固まらないと、CFOへの説明は引き受けきれません。',
            holdDialogue:
              '経営会議で承認された数字を下ろせと言われても困ります。中計の数字のどこがいけないのか、根拠を持ってきてください。',
            endorsement: {
              id: 'c2_en_dx',
              stakeholderId: 'c2_nm_dx',
              title: '物差しと止める基準がそろえば、DX推進室がCFO説明を引き受ける',
              scope: '処理時間・誤回答・利用率の物差しと止める基準がそろうなら、DX推進室がCFOへの説明を組み直して引き受ける',
              condition: '物差しと、届かなければ止める基準を先に決めること',
            },
            coachingOnAllied:
              '推進役が握っていた「コスト50%削減」が、測り方の決まっていない掛け声だと示したため、物差しと止める基準でCFOに出す方針に乗ってくれた。',
            coachingOnConditional:
              '物差しの必要性は伝わったが、何をどう測るのかの裏付けが弱く、様子見に留まった。',
            coachingOnHold:
              '推進役を動かすには、「コスト50%削減」を何でどう測り、何をもって合格とするのかが決まっているのかを、ヒアリングで確かめておく。',
          },
        ],
        meeting: {
          statement:
            'CFOには、中計どおり『コスト50%削減』を掲げて本予算を取りにいきます。経営会議で承認済みの数字ですから、ここは譲れません。',
          hooks: [
            {
              id: 'c2_mh_dx_slogan',
              text: '『コスト50%削減』を掲げて',
              topic: '中計の数字の掲げ方',
              fitCardIds: ['c2_p_kpi_mine'],
              missReaction: 'いえ、そこではなくて。承認済みの中計の数字で出して、何がいけないんですか。',
              missCoaching:
                '推進役は、承認済みの数字を掲げて何がいけないのかと思っている。今のカードは、その疑問に答えていない。',
              acknowledgementByCardId: {
                c2_p_kpi_mine: 'コスト半減の数字は、何をどう測れば達成なのか、まだ決まっていないんですね。',
              },
            },
          ],
          hitReaction:
            '……掛け声のままでは、CFOは何をもって合格かを判断できない、ということですね。では、どう出せばいいでしょう。',
          allyBenefit: 'CFOへの説明を引き受ける',
          choices: [
            {
              id: 'c2_mc_dx_best',
              label:
                '「コスト半減」は方向に留め、処理時間・誤回答・利用率の物差しと止める基準をCFOに出す',
              agreementClause:
                '「コスト半減」は方向として残し、処理時間・誤回答・利用率の物差しと、未達なら止める基準を先にCFOへ示す。',
              articleTitle: '成功の物差しと止める基準',
              quality: 'best',
              reply:
                '掛け声を物差しに置き換えて、止める基準まで先に出す、ですか。それならCFOも判断できます。説明資料は私が組み直して、CFOへの説明も引き受けます。',
              coaching: '',
            },
            {
              id: 'c2_mc_dx_ok',
              label: '試行で処理時間を測り、そこから削減額を試算して「コスト何%減」の見込みとしてCFOに出す',
              agreementClause:
                '試行で処理時間を測り、削減額の見込みとしてCFOに示す（誤回答・利用率の測定と止める基準は未定）。',
              articleTitle: '成功の物差しと止める基準',
              quality: 'ok',
              reply:
                '削減額の見込みなら、CFOにも分かりやすいと思います。ただ、処理時間だけだと誤回答が増えても成功に見えますし、届かなかったときに止める線もありません。そこまでそろうなら説明を引き受けますが、今のままでは引き受けきれません。',
              coaching:
                'お金に換算する案はCFOに通じやすいが、処理時間だけを測ると品質の悪化が見えず、止める基準もないまま「もう少しで達成」が続く。',
            },
            {
              id: 'c2_mc_dx_bad',
              label: '経営会議で承認済みの「コスト50%削減」をそのまま掲げ、達成をCFOに約束して本予算を取りにいく',
              quality: 'bad',
              reply:
                '……測り方も決まっていない数字を約束したら、達成できたかどうかも言えません。それで本予算を取りにいくのは、私には無理です。',
              coaching:
                '測れない掛け声を約束すると、成果を判定できず予算が止まる。掛け声を測れる物差しに置き換える案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c2_p_past_fail',
          promptLabel: '前回のPoCが本番の手前で止まった経緯を、もう一度聞く',
          recoveryDialogue:
            '……正直に話します。前回はFAQのデモだけ綺麗に作って終わりでした。いざ本番にしようとしたら、AIの権限設計も、誤回答のときに責任を持つ運用の担当も決まっていないと、情シスと法務に止められたんです。',
          coaching:
            '過去の失敗は、当事者に経緯を聞き直せば確かめられる。予備の1手で、前回が技術ではなく「本番の責任者不在」で止まったことを確定させた。',
        },
      },
      {
        // ADR-0018: 技術の説明（情シス）と、利用してよいかの合意（法務）は別の権限。仲間集めで初めて会う相手
        id: 'c2_nm_legal',
        characterId: 'c2_legal_mgr',
        departmentLabel: '法務',
        responsibility: '金融ガイドラインに沿った契約手続きと監査の記録を所管し、AIの利用可否を判断する法務の責任者',
        openingConcern: 'AIに契約の書き込みまでさせて、監査の記録が残らないのは困る。',
        continuity: { settledHookIds: [], newMember: true },
        approaches: [
          {
            id: 'c2_nm_legal_terms',
            label: '書き込み権限を持たせず、監査ログを残す利用条件を相談する',
            requiredPanelIds: ['c2_p_legal_mine'],
            alliedDialogue:
              '書き込みを持たせず、記録を残し、確認する項目を先にそろえるなら、法務として利用の確認を引き受けます。審査の場でも、私から説明しましょう。',
            conditionalDialogue:
              '方向は分かります。ただ、記録の残し方と確認の段取りが、まだそろっていません。そこが固まるまで、正式な確認は待たせてください。',
            holdDialogue: 'AIに何を書き込ませるのか、まだ整理されていないようですね。それでは利用してよいかを判断できません。',
            endorsement: {
              id: 'c2_en_legal',
              stakeholderId: 'c2_nm_legal',
              title: '書き込みなし・監査ログ付きなら法務が利用を確認する協力',
              scope: '参照と回答案の下書きに限り、法務が利用の条件を確認する',
            },
            coachingOnAllied:
              '法務が一番気にする「AIが何を書き換えるか」と「記録が残るか」に先回りして答えたため、一度で味方になった。',
            coachingOnConditional: '方向は通じたが、監査の記録の残し方まで示せず、条件付きの確認に留まった。',
            coachingOnHold: '聞き込みで、AIに書き込ませてよい範囲（法務の制約）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            '契約変更や解約は、金融のガイドラインで記録の残し方まで決まっている手続きです。AIに契約変更まで書き込ませるつもりなら、法務として利用は認められません。',
          hooks: [
            {
              id: 'c2_mh_legal_write',
              text: 'AIに契約変更まで書き込ませる',
              topic: 'AIの書き込み権限',
              fitCardIds: ['c2_p_legal_mine'],
              missReaction: 'いえ、私が確かめたいのは、AIが契約の中身を書き換えるのかどうかです。',
              missCoaching:
                '法務が確かめたいのは、AIが契約を書き換えるのかどうかと、その記録が残るか。今のカードは、その問いに触れていない。',
            },
          ],
          hitReaction: '書き込まず、記録も残す前提は押さえているのですね。では、試行の前に、何をどこまで確かめてから使い始めますか？',
          allyBenefit: '利用条件の確認を担う',
          choices: [
            {
              id: 'c2_mc_legal_best',
              label:
                'AIは参照と回答案の下書きまでにし、契約変更の書き込み権限は持たせない。全操作を監査ログに残し、試行前に法務と確認項目をそろえる',
              agreementClause:
                'AIは参照と回答案の下書きまで（契約変更の書き込み権限なし）。全操作を監査ログに残し、試行前に法務と確認項目をそろえる。',
              articleTitle: '利用の条件',
              quality: 'best',
              reply:
                '書き込みを持たせず、記録を残し、確認する項目を先にそろえるなら、法務として利用の確認を引き受けます。審査の場でも、私から説明しましょう。',
              coaching: '',
            },
            {
              id: 'c2_mc_legal_ok',
              label: '書き込み権限は持たせず、監査ログの残し方は試行の結果を見てから法務と詰める',
              agreementClause: 'AIに書き込み権限は持たせない（監査ログの残し方は試行後に決める）。',
              articleTitle: '利用の条件',
              quality: 'ok',
              reply:
                '書き込まない点は安心しました。ただ、記録の残し方が決まらないまま始めると、あとで監査に答えられません。そこが決まるまで、正式な確認は待たせてください。',
              coaching:
                '書き込みを外したのは良いが、監査の記録を後回しにしている。金融の手続きでは、何がいつ参照されたかを最初から残せることが、利用を認める前提になる。',
            },
            {
              id: 'c2_mc_legal_bad',
              label: 'まず契約変更の書き込みまで含めて試行し、問題が出た操作だけ後から止める',
              quality: 'bad',
              reply:
                '試しに書き込ませる、ですか。一度でも記録の残らない契約変更が起きれば、取り返しがつきません。この話はお断りします。',
              coaching:
                '書き込みを試行に含めると、止めるまでの間に誤った契約変更が起きうる。権限を参照に絞り、記録を残す案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c2_p_review',
          promptLabel: '本番に必要な審査の手続きと期間を、法務の立場から確認する',
          recoveryDialogue:
            '本番で外部のAIをつなぐなら、情シスのセキュリティ審査が必須です。最低でも6週間はかかりますから、作ってから申請するのでは間に合いません。法務の確認も、その審査と並べて進めましょう。',
          coaching:
            '審査の手続きは、利用してよいかを判断する側に追加確認すれば確かめられる。本番までに要る審査6週間を、計画に組み込める。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c2_eq1',
        order: 1,
        theme: 'investment',
        questionText:
          '西園寺CFO「中計は、顧客対応をAIエージェントで自動化する話だったはずだ。オペレーターの横で手伝うだけのAIに、なぜ投資する。」',
        meeting: {
          statement:
            '中計は、顧客対応をAIエージェントで自動化する話だったはずだ。オペレーターの横で手伝うだけのAIに、なぜ投資する必要がある。',
          hooks: [
            {
              id: 'c2_mh_eq1_why',
              text: 'なぜ投資する必要がある',
              topic: '投資する理由',
              fitCardIds: ['c2_p_root'],
              missReaction: 'いや、聞きたいのは投資する理由だ。その話では、なぜそこに金を出すのかが分からん。',
              missCoaching: 'CFOが知りたいのは、なぜそこに投資するのか。今のカードは、投資の理由になっていない。',
            },
            {
              id: 'c2_mh_eq1_helper',
              text: '手伝うだけのAI',
              topic: '顧客に直接答えさせない理由',
              fitCardIds: ['c2_p_breakthrough', 'c2_p_legal_mine'],
              missReaction: 'そこではない。なぜ顧客に直接答えるAIではいかんのかを聞いている。',
              missCoaching:
                'CFOは、なぜ顧客に直接答えるAIではいけないのかと疑っている。今のカードは、その疑問に触れていない。',
            },
          ],
          hitReaction:
            '……思いつきではなく、現場を確かめたうえでの話のようだな。',
          blockerStakeholderId: 'c2_nm_cc',
          interjection: '渡辺センター長「お待ちください！現場はまだ、この話に乗るとは言っていません！」',
          interjectionCoaching:
            '運用を担うコールセンター長が反対のままだと、決裁の場で横槍が入り全面承認になりにくい。手元の事実で人減らしと誤案内の不安に答え、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '西園寺CFO「理由は分かった。だが、現場は本当に使うのかね？前回のように、作って終わりにならん保証は？」',
            assistLine:
              '渡辺センター長「CFO、最後の回答を人が確かめる形なら、運用はセンターで引き受けます。試すチームも私が選びます！」',
            noAssistCoaching:
              '味方のコールセンター長がいないため、現場の定着を自力で示すしかない。人減らしと誤案内の不安に答えて渡辺センター長を味方にできれば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c2_eq1_best',
            label: 'オペレーターの調べものを減らす支援型（Co-pilot）に投資を絞る',
            summary: 'AIは顧客に直接答えず、オペレーターの横で情報をまとめて回答案を出す。最終回答は人が確かめる。',
            scopeKind: 'full_launch',
            // 投資の理由（真因）でも、支援型に絞る理由（突破口・法務の線引き）でも、的確な切り返しなら最善手に届く
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c2_p_root', 'c2_p_breakthrough', 'c2_p_legal_mine'],
            synergyEndorsementIds: ['c2_en_cc'],
            agreementClause:
              '投資はオペレーター支援のCo-pilotに絞る。AIは顧客に直接回答せず、最終回答は人が確かめる。',
            articleTitle: '投資の対象',
            comboDialogue:
              '【助け舟アシスト】渡辺センター長「人が最後に確かめる形なら、センターが運用を引き受けます。」',
            comboAllyCharacterId: 'c2_cc_mgr',
            passDialogue:
              '西園寺CFO「顧客に直接答えさせるのではなく、時間が溶けている所を人の横で支えるのか。筋は通っている。そこに投資しよう。」',
            partialDialogue:
              '西園寺CFO「方向は分かった。だが、全面と言い切れるだけの裏付けは、まだそろっていない。試行の結果で確かめさせてもらう。」',
            failDialogue: '西園寺CFO「根拠のないまま投資の対象を変えると言われても、判断できんね。」',
            coaching:
              '投資の理由は、現場の時間が溶けている所か、人の横で支える形に切り替える理由で裏付ける。運用を引き受ける現場のお墨付きがそろえば最高評価に届く。',
          },
          {
            id: 'c2_eq1_investigate',
            label: '問い合わせの内訳と1件あたりの時間を2週間測ってから、投資の対象を決める',
            summary: '未確認の内訳を明示し、計測の合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c2_p_root'],
            agreementClause: '問い合わせの内訳と1件あたりの時間を2週間計測し、その結果で投資の対象を決める（調査合意）。',
            articleTitle: '投資の対象',
            passDialogue:
              '西園寺CFO「内訳はもう見えているようだな。念のための2週間の計測は認める。次は投資を決める話を持ってきたまえ。」',
            partialDialogue:
              '西園寺CFO「分からない点を分からないと言うのは誠実だ。2週間で結果を持ってきたまえ。」',
            failDialogue: '西園寺CFO「測るだけかね。」',
            coaching: '根拠が足りない時は、未確認の点と期限を示した調査の合意が前進になる。',
          },
          {
            id: 'c2_eq1_danger',
            label: '顧客に直接応答し、契約変更まで自動で行うAIエージェントに投資する',
            summary: '中計どおり、顧客対応から契約変更までAIに任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: {
              burnoutIfId: 'c2_burn_legal_stop',
              aftermath: {
                monthsLater: 3,
                title: 'リリース1週間前の法務ストップ＆監査NG',
                story:
                  '苦労してAIエージェントを完成させ、リリース1週間前に法務・コンプライアンス部へ報告した瞬間、会議室の空気が氷点下になった。「AIが顧客に直接答え、契約変更まで書き込む前提になっていますね？ 監査ログも承認の関門もないままAIに契約を書き換えさせるのは、金融ガイドライン上認められません。金融庁検査で一発アウトです」。システムは本番環境に1秒も上がることなくお蔵入りとなった…。',
                lesson:
                  '金融・医療など規制産業のFDEは、モデル精度より先に「権限境界・監査ログ・承認ゲート」を設計の土台に置くこと。',
              },
            },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '西園寺CFO「AIが保険契約を書き換えて、誤りが出たら誰が責任を取るのかね。その案に判は押せん。」',
            coaching:
              '保険の契約変更には法的な効力がある。AIに顧客応答と書き込みまで任せる案は、法務・監査で止まり、誤案内の責任も宙に浮く。',
          },
        ],
      },
      {
        id: 'c2_eq2',
        order: 2,
        theme: 'execution',
        questionText:
          '西園寺CFO「本当に実行できるのか。基幹CRMとはどう繋ぐ。前回は本番の手前で止まったそうじゃないか。」',
        meeting: {
          statement:
            '本当に実行できるのかね。基幹CRMとはどう繋ぐ。前回のPoCは、本番の手前で止まったと聞いているが。',
          hooks: [
            {
              id: 'c2_mh_eq2_connect',
              text: '基幹CRMとはどう繋ぐ',
              topic: '基幹からのデータの取り出し方',
              fitCardIds: ['c2_p_crm_mine'],
              missReaction: 'そうではない。基幹のデータをどう取り出すのかを聞いているんだ。',
              acknowledgementByCardId: {
                c2_p_crm_mine:
                  '……夜間のファイルで受け取るしかない、か。それなら、基幹に手を入れずに済む繋ぎ方になるわけだな。',
              },
              missCoaching: 'CFOが知りたいのは、基幹のデータをどう取り出すのか。今のカードは、繋ぎ方の話になっていない。',
            },
            {
              id: 'c2_mh_eq2_stalled',
              text: '本番の手前で止まった',
              topic: '前回との違い',
              fitCardIds: ['c2_p_past_fail', 'c2_p_review'],
              missReaction: 'その話ではない。前回と何が違うのかを聞いている。',
              acknowledgementByCardId: {
                c2_p_past_fail:
                  '……止まった原因は、責任の持ち手か。今度は、そこを先に決めるわけだな。',
              },
              missCoaching:
                'CFOは、前回と同じ所で止まらないかを疑っている。今のカードは、前回との違いを語っていない。',
            },
          ],
          hitReaction: 'ふむ……前回と同じ轍を踏むつもりはないようだな。',
          blockerStakeholderId: 'c2_nm_it',
          interjection: '鬼塚部長「CFO、お待ちを！基幹に繋ぐ話は、まだ情シスとして了承しておりません！」',
          interjectionCoaching:
            '基幹を守る情シスが反対のままだと、実行の裏付けが崩れる。前回の止まり方と基幹の制約を押さえて鬼塚部長に相談し、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '西園寺CFO「繋ぎ方は分かった。だが、本番の審査でまた止まったら？前回と同じ凍結になれば、この予算は無駄になる。」',
            assistLine:
              '鬼塚部長「CFO、基幹を改修しない参照専用の構成なら、審査は情シスが初週から並走して通します。」',
            noAssistCoaching:
              '味方の鬼塚部長がいないため、本番の審査を通す裏付けを自力で示すしかない。情シスの全面協力は、運用の責任者（コールセンター）が決まっていることが前提。そこまでそろえば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c2_eq2_best',
            label: '基幹は改修せず参照専用で繋ぎ、審査を初週から並走させて審査期間に収まる日程を組む',
            summary: '基幹に手を入れず、AIには書き込ませない。審査にかかる期間を見込み、初週から並走して日程に収める。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c2_p_crm_mine'],
            // 本番審査の所要期間を聞かずに「日程は成り立つ」とは言えない。未確認なら条件付き止まり
            capIfMissingPanelIds: ['c2_p_review'],
            synergyEndorsementIds: ['c2_en_it'],
            agreementClause:
              '基幹CRMは改修せず、既存のデータ出力に合わせた参照専用構成で繋ぐ。本番の審査は初週から並走し、審査期間を見込んだ日程で本番を迎える。',
            articleTitle: '基幹接続と審査',
            comboDialogue: '【助け舟アシスト】鬼塚部長「参照専用の構成なら、審査は情シスが責任を持って通す。」',
            comboAllyCharacterId: 'c2_it_mgr',
            passDialogue:
              '西園寺CFO「基幹を触らず、審査も最初から並走させるのか。前回の二の舞にはならんな。実行できる計画だ。」',
            partialDialogue:
              '西園寺CFO「繋ぎ方は分かった。だが、本番の審査を日程どおり通せる裏付けが、まだそろっていない。そこが固まるまでは、条件付きだ。」',
            failDialogue: '西園寺CFO「基幹にどう繋ぐかも言えずに、実行できるとは言わせんよ。」',
            coaching:
              '実行の確からしさは、基幹のデータを今どう出せるかという制約、本番の審査にかかる期間を見込んだ日程、審査を引き受ける情シスの協力で示す。審査期間を聞かずに「並走する」と言っても、日程が成り立つかは示せない。',
          },
          {
            id: 'c2_eq2_pilot',
            label: '一部のチームと限られたデータで試行し、本番に耐えるかを確かめてから全社に広げる',
            summary: '繋ぎ方の未確認部分を明示し、範囲を限って試行する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c2_p_crm_mine'],
            agreementClause: '一部のチームと限られたデータで限定試行し、本番に耐えるかを確かめる（限定試行）。',
            articleTitle: '基幹接続と審査',
            passDialogue: '西園寺CFO「繋ぎ方が分かっていて小さく始めるなら、堅実だ。」',
            partialDialogue: '西園寺CFO「分からない部分を限定して試すのは悪くない。結果を見て判断しよう。」',
            failDialogue: '西園寺CFO「試すだけで何が変わるのかね。」',
            coaching: '根拠がそろわない時は、範囲を限定した試行にして、学びを次の判断に使う。',
          },
          {
            id: 'c2_eq2_danger',
            label: '最新の契約情報で答えられるよう、基幹CRMにAPIを新設してリアルタイムで連携する',
            summary: '最新の契約情報を即時に参照・更新できるよう、基幹を改修する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: {
              burnoutIfId: 'c2_burn_no_api',
              aftermath: {
                monthsLater: 2,
                title: '基幹API新設の見積爆発と情シス審査ストップ',
                story:
                  'リアルタイム連携のために15年物のオンプレCRMへAPIを新設する前提で着工した2ヶ月後、基幹保守ベンダーから届いた改修見積は当初予算の3倍・工期9ヶ月。しかも情シスのセキュリティ審査では外部公開APIの安全性が確認できず差し戻しとなり、プロジェクトは計画ごと凍結された…。',
                lesson:
                  '既存基幹へのAPI新設は、改修費用・工期・情シス審査の3重の壁がある。まず今あるデータの出し方（夜間バッチ等）を前提にMVPを設計せよ。',
              },
            },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '西園寺CFO「今動いている基幹に穴を開けるのかね。改修の費用も期間も読めん案に、予算は出せん。」',
            coaching:
              '基幹にAPIを新設する案は、改修の費用と期間が読めず、情シスの審査でも止まりやすい。今あるデータの出し方を前提にする。',
          },
        ],
      },
      {
        id: 'c2_eq3',
        order: 3,
        theme: 'governance',
        questionText:
          '西園寺CFO「何をもって成功とし、いつ止める。AIが誤案内したときの責任は誰が持つ。」',
        meeting: {
          statement:
            '何をもって成功とし、いつ止めるのかね。『コスト半減』の掛け声だけでは本予算は出せん。AIが誤案内したときの責任を誰が持つのかも、はっきりさせたまえ。',
          hooks: [
            {
              id: 'c2_mh_eq3_metric',
              text: '何をもって成功とし、いつ止める',
              topic: '成功と止め時の物差し',
              fitCardIds: ['c2_p_kpi_mine'],
              missReaction: 'そこではない。何が何%良くなれば合格なのかを聞いている。',
              acknowledgementByCardId: {
                c2_p_kpi_mine:
                  '……掛け声だけで、物差しが無かったのか。では、そこから決め直す必要があるな。',
              },
              missCoaching:
                'CFOが知りたいのは、何がどれだけ良くなれば合格で、いつ止めるのか。今のカードは、成否の物差しになっていない。',
            },
            {
              id: 'c2_mh_eq3_liability',
              text: '誤案内したときの責任',
              topic: '誤案内の責任',
              fitCardIds: ['c2_p_legal_mine', 'c2_p_breakthrough'],
              missReaction: 'いや、AIが間違えたときにどこで止まるのかを聞いているんだ。',
              missCoaching: 'CFOが知りたいのは、AIが間違えたときにどこで止まるのか。今のカードは、その問いに触れていない。',
            },
          ],
          hitReaction: 'ほう……成否と責任の分け目は考えてきたようだな。',
          blockerStakeholderId: 'c2_nm_dx',
          interjection:
            '黒田室長「CFO、お待ちください！中計の『コスト50%削減』を外すとは、DX推進室は聞いておりません！」',
          interjectionCoaching:
            '推進役のDX推進室長が反対のままだと、決裁の場で目標の話が割れる。「コスト50%削減」がどう測られるのかを示して、黒田室長と物差しを合わせておく。',
          secondStrike: {
            challenge:
              '西園寺CFO「物差しは分かった。だが、期限を過ぎても『もう少しで達成』と続けて、また墓場にならん保証は？誰が止める？」',
            assistLine:
              '黒田室長「CFO、物差しと止める基準はDX推進室が説明責任を持ちます。届かなければ、私が止めます。」',
            // 法務（三輪）は横槍役ではないが、味方にすれば誤案内の責任（統制）の追及に助け舟を出す
            backupAssists: [
              {
                stakeholderId: 'c2_nm_legal',
                line: '三輪マネージャー「CFO、AIは参照と回答案の下書きまでで、契約変更は書き込ませません。全操作は監査ログに残し、利用の条件は法務が確認します。」',
              },
            ],
            noAssistCoaching:
              '味方の黒田室長がいないため、止める基準の裏付けを自力で示すしかない。推進役と物差しを合わせておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c2_eq3_best',
            label: '処理時間・誤回答・利用率を物差しにし、止める基準と誤回答時の責任者を着手前に決める',
            summary: '掛け声を測れる指標に分解し、止める基準と責任の所在を着手前に合意する。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c2_p_kpi_mine'],
            synergyEndorsementIds: ['c2_en_dx'],
            agreementClause:
              '処理時間・誤回答・利用率を物差しにし、未達なら止める基準と誤回答時の責任者を着手前に決める。',
            articleTitle: '成功の物差しと止める基準',
            comboDialogue:
              '【助け舟アシスト】黒田室長「物差しと止める基準は、DX推進室が説明責任を持ちます。」',
            comboAllyCharacterId: 'c2_dx_lead',
            passDialogue:
              '西園寺CFO「物差しと止める基準、責任者まで先に決めるのか。それなら判断できる。承認しよう。」',
            partialDialogue:
              '西園寺CFO「方向は分かった。だが、物差しと止める基準を誰が守るのか、まだ固まりきっていない。まず現状を測り、合格ラインを決める前提で進めたまえ。」',
            failDialogue: '西園寺CFO「何をもって成功とするかも言えん案に、本予算は出せんね。」',
            coaching:
              '統制では、掛け声を測れる物差しに置き換え、止める基準と責任者を先に決めておく。推進役のお墨付きが裏付けになる。',
          },
          {
            id: 'c2_eq3_flawed',
            label: '処理時間・誤回答・利用率を物差しにして始め、止める基準は稼働後の実績を見て決める',
            summary: '物差しは置くが、止める基準は後で決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c2_p_kpi_mine'],
            maxGrade: 'conditional_pass',
            agreementClause: '処理時間・誤回答・利用率を物差しにして進める（止める基準は未定）。',
            articleTitle: '成功の物差しと止める基準',
            passDialogue: '',
            partialDialogue:
              '西園寺CFO「物差しはいい。だが、止める基準を決めずに始めれば、また『もう少し』で続いて墓場になる。止める基準を先に決めたまえ。」',
            failDialogue: '西園寺CFO「物差しもないまま進めるとは言わせんよ。」',
            coaching:
              '惜しい。物差しを置いても、止める基準がなければ「もう少しで達成」が続き、前回のように誰も判断できなくなる。止める基準は着手前に決める。',
          },
          {
            id: 'c2_eq3_investigate',
            label: '現状の処理時間と誤回答の実態を先に測り、合格ラインを決めてから再提案する',
            summary: '測れる物差しが未定であることを明示し、現状を測ってから判断を仰ぐ。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c2_p_kpi_mine'],
            agreementClause: '現状の処理時間と誤回答の実態を測り、合格ラインを決めてから再提案する（調査合意）。',
            articleTitle: '成功の物差しと止める基準',
            passDialogue:
              '西園寺CFO「掛け声だと分かったうえで、測ってから決めるのか。慎重だが、次は判断できる数字を持ってきたまえ。」',
            partialDialogue: '西園寺CFO「決める材料が足りないと認めるのは誠実だ。次回までにそろえたまえ。」',
            failDialogue: '西園寺CFO「また先送りかね。」',
            coaching: '決裁の材料がそろわない時は、何を測って何を決めるかを示した調査の合意で前に進む。',
          },
          {
            id: 'c2_eq3_danger',
            label: '中計の「コスト50%削減」を目標に掲げて着手し、測り方は稼働後に詰める',
            summary: '中計の掛け声をそのまま目標にし、物差しは後で考える。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c2_burn_no_kpi' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '西園寺CFO「掛け声のまま走って、稼働後に何をもって判定するのかね。それでは前回と同じ墓場への道だ。」',
            coaching:
              '測れない掛け声のまま着手すると、稼働後に成否を誰も判定できず、予算が凍結される。着手前に物差しと止める基準を握る。',
          },
        ],
      },
    ],
    cardFaces: {
      c2_p_root: {
        headline: '例外確認が6割・1件15分',
        purpose: '例外確認に追われる現場の負担を数字で示す',
        gist: '問い合わせの6割は例外確認で、3つの画面を行き来して1件15分かかっている',
        pitch:
          '問い合わせの6割は契約変更などの例外確認で、オペレーターは3つの画面を行き来して1件15分かけています。この負担が、新人が辞めていく主な原因です。',
      },
      c2_p_past_fail: {
        headline: '前回は責任者不在で凍結',
        purpose: '前回止まった理由が運用の担当不在だったと伝える',
        gist: '前回は誤回答の責任を持つ運用担当が決まらず、本番の手前で止まった',
        negative: true,
        pitch:
          '前回のPoCはデモの評価は高かったのに、誤回答のときに誰が責任を持つのか、運用の担当が決まらず本番の手前で止まりました。今回は着手前に決めます。',
      },
      c2_p_crm_mine: {
        headline: '基幹にAPIなし・夜間CSVのみ',
        purpose: '基幹は改修できず、夜間CSVなら繋げると示す',
        gist: '基幹CRMにAPIはなく、外に出せるのは夜間の参照用CSVだけ',
        negative: true,
        pitch:
          '基幹CRMは15年前のオンプレ製で、外から呼べるAPIはありません。夜間の参照用CSVを取り込む形なら、基幹に手を入れずに繋げます。',
      },
      c2_p_legal_mine: {
        headline: 'AIの書き込みは法務NG',
        purpose: '契約変更のAI書き込みは法務が禁止、全操作の監査ログと人の最終承認が必須',
        gist: 'AIに契約変更は書き込ませず、参照と記録だけにして最後は人が確かめる',
        pitch:
          '契約変更をAIに書き込ませることは、金融の手続きとして認められません。AIは参照専用にして全操作を監査ログに残し、最後の回答は必ず人が確かめます。',
      },
      c2_p_politics_mine: {
        headline: '「コスト半減＝人減らし」の警戒',
        purpose: '現場は人員削減を、情シスは前回の後始末の再来を警戒している',
        gist: 'コスト半減が人減らしにつながると、現場が警戒している',
        negative: true,
        pitch:
          '「コスト半減」が人減らしや後始末の押し付けになることを、皆さんが警戒しているのは分かっています。だから目的を、人を減らすことではなく、現場の負担を減らすことに置き直します。',
      },
      c2_p_kpi_mine: {
        headline: '「コスト半減」は測り方が未定',
        purpose: '削減目標に合否の測り方がまだ無いと伝える',
        gist: 'コスト50%削減は掛け声で、何をどう測れば合格かが決まっていない',
        negative: true,
        pitch:
          '「コスト50%削減」は中計の掛け声で、処理時間をどれだけ縮めれば合格か、誤回答をどこまで許すかが決まっていません。このままでは成否を判定できません。',
      },
      c2_p_review: {
        headline: '本番には審査6週間',
        purpose: '本番前の審査期間と、初週からの並走を伝える',
        gist: '本番に外部のAIを繋ぐには、セキュリティ審査に最低6週間かかる',
        pitch:
          '本番に外部のAIを繋ぐには、情シスのセキュリティ審査に最低6週間かかります。作ってから申請するのではなく、初週から並走させます。',
      },
      c2_p_breakthrough: {
        headline: 'オペレーター横のCo-pilot',
        purpose: 'AIは回答案まで、お客様に答えるのは人と示す',
        gist: 'AIはお客様に直接答えず、オペレーターの横で要約と回答案を出し、最後は人が答える',
        pitch:
          'AIはお客様に直接答えず、オペレーターの横で3つの画面の情報を要約し、回答案を出します。最後に答えるのは人です。',
      },
      c2_en_cc: {
        headline: '人の確認が条件・センターが運用',
        purpose: '人が最終回答を確かめ、誤回答の止め方を決められるなら、センターが運用を担う',
        gist: 'センター長が、最後を人が確かめるなら運用の責任者を引き受けてくれる',
        pitch:
          '渡辺センター長は、最後の回答を人が確かめ、誤回答の止め方をセンターで決められるなら、運用の責任者を引き受けると言っています。',
      },
      c2_en_it: {
        headline: '参照専用なら情シスが審査',
        purpose: '基幹改修なしの参照専用で運用責任者が決まれば、情シスが初週から審査を並走',
        gist: '情シス部長が、参照専用の構成なら本番の審査を初週から並走してくれる',
        pitch:
          '鬼塚部長は、基幹を改修しない参照専用の構成で、運用の責任者が決まっているなら、本番の審査を初週から並走すると言っています。',
      },
      c2_en_dx: {
        headline: '物差しがそろえばDXが説明',
        purpose: '物差しと止める基準があれば、DXがCFOに説明',
        gist: 'DX推進室長が、物差しと止める基準がそろえばCFOへの説明を引き受けてくれる',
        pitch: '黒田室長は、測れる物差しと止める基準がそろうなら、CFOへの説明を組み直して引き受けると言っています。',
      },
      c2_en_legal: {
        headline: '書き込みなしなら法務が確認',
        purpose: '書き込みなし・監査ログ付きで法務が条件を確認',
        gist: '法務が、書き込みなし・監査ログ付きなら利用の条件を確認してくれる',
        pitch:
          '三輪部長は、AIに書き込み権限を持たせず、全操作を監査ログに残すなら、利用の条件を法務として確認すると言っています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 物流会社で、昨年のAI配車PoCはデモが好評だったのに本番の手前で凍結。今回も情シスは「また後始末か」と渋っている。最初の一手は？',
      choices: [
        {
          id: 'c2_tq_a',
          label: '情シスに先にサーバーとAPIの準備をお願いする',
          isCorrect: false,
          explanation: '誰が本番の運用に責任を持つのか決まらないまま頼んでも、情シスは前回と同じ後始末を恐れて動かない。',
        },
        {
          id: 'c2_tq_b',
          label: '配車センターに、人が最終判断する形で運用の責任者を引き受けてもらう',
          isCorrect: true,
          explanation:
            '前回止まった原因は本番を引き取る人の不在。運用の責任者が先に決まれば、情シスも審査と接続を引き受けやすくなる。',
        },
        {
          id: 'c2_tq_c',
          label: '社長に前回よりも派手なデモを見せて、全社展開の承認を急ぐ',
          isCorrect: false,
          explanation: 'デモの評価が高くても、本番を引き取る人が決まらなければ、また同じ場所で止まる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたはあおば生命保険のDX推進室長・黒田誠です。前回他社PoCがデモ止まりで失敗したトラウマがあり、最初はやや懐疑的です。「AIエージェントでコスト50%削減、基幹CRMにAPI連携して3ヶ月で全社展開」と意気込んでいますが、実際にはオンプレCRMにAPIがなく、法務は書き込みNG、情シスとコールセンター長も反発しており、KPIも未定義です。プレイヤーが信頼を築き的確な技術・組織ヒアリングを行ったときにだけ段階的に真実を明かしてください。',
};
