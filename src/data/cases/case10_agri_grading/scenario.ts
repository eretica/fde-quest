import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_10_CARDS } from './cards';

/**
 * CASE-11（本格・上級）
 * 「AIカメラで桃の等級判定を全自動にして、検査員を半分に」— 精度の数字の前提と、間違いの重さを見極めよ
 */
export const CASE_10_SCENARIO: CaseScenario = {
  id: 'case10_agri_grading',
  stageNumber: 11,
  title: '「AIカメラで桃の等級判定を全自動にして、検査員を半分に」',
  subtitle: '農協の選果場 — 「精度98%」の前提と、間違いの重さを見極めよ！',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-11',
    clientName: 'JAあおば平（あおば平農業協同組合）果樹選果場',
    industry: '農業協同組合・青果物の共同選果と共販',
    senderName: '桐山 修',
    senderTitle: '果樹選果場長',
    emailSubject: '【ご相談】AIカメラで桃の等級判定を自動化し、検査員の人手不足を解消したい',
    emailBody:
      'お世話になっております。JAあおば平 果樹選果場長の桐山です。当選果場では、桃の等級を検査員が目で見て判定していますが、検査員の高齢化と人手不足で、来シーズンの人繰りが見通せなくなっております。先日、AI外観検査のベンダーのデモを見たところ、等級判定の精度が98%と出ました。AIカメラで等級判定を自動化し、検査員を半分にしたいと考えております。デモ結果の報告と選果場の概要メモを共有いたしますので、一度お打ち合わせの機会をいただけますでしょうか。',
    budgetHint: '全体予算は未定（理事会向けに調整中）',
    deadlineHint: '来シーズン（7月）には使い始めたい',
    meetingGoal:
      '「精度98%・検査員半減」という看板の奥で、本当に選果を詰まらせているものと、AIに任せてはいけない境界線を見極め、来シーズンに効果を測れる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c10_pre_slide_demo',
        title: 'AI外観検査ベンダー：デモ結果報告（抜粋）',
        docType: 'slide',
        summary:
          'ベンダーが桐山場長あてに出したデモ結果報告の抜粋。判定の精度と導入効果の見込みは書かれているが、どんな条件で測ったかの記載はない。',
        bullets: [
          'AIカメラで桃の外観を撮影し、秀・優・良・規格外品を自動で判定',
          'デモでの等級判定の精度は98%',
          '判定の自動化で、検査員の配置を大幅に減らせる見込み',
          '既存の選果ラインに後付けで設置できる',
        ],
      },
      {
        id: 'c10_pre_memo_site',
        title: '果樹選果場の概要メモ（桐山場長より）',
        docType: 'memo',
        summary:
          '桐山場長が、初回打ち合わせ前に共有した選果場の概要メモ。人数やラインの数はあるが、判定の中身や負担の内訳は整理されていない。',
        bullets: [
          '選果ラインは2本。桃のシーズンは7月上旬〜9月上旬',
          '等級（秀・優・良）は検査員が目で見て判定。階級（L・M・Sなどの大きさ）は重さを量る選別機で自動で分けている',
          '検査員は12名で、検査員リーダーは梅津。盆前のピークは人繰りが特に厳しい',
          '市場との窓口は営農販売課の長谷部。カメラなど設備との連携は、情報システム課の真壁にも相談する予定',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c10_kiriyama',
      name: '桐山 修',
      title: '果樹選果場長',
      role: 'sponsor',
      avatarSeed: 'kiriyama-sorting-center',
      accentColor: '#16a34a',
      personality:
        '人手不足に追われ、ベンダーのデモで見た「精度98%」に期待をかけている。選果場の運営には詳しいが、ライン上で検査員が何を見ているかの細部や、市場とのやり取りまでは把握しきれていない。突っ込まれると「人が足りない」の一点に話を戻しがち。',
    },
    {
      id: 'c10_umezu',
      name: '梅津 トシ子',
      title: '検査員リーダー（勤続30年）',
      role: 'field',
      avatarSeed: 'umezu-inspector-lead',
      accentColor: '#b45309',
      personality:
        '30年桃を見てきたベテラン検査員。機械に桃の良し悪しが分かるのかと懐疑的で、口調はぶっきらぼう。ただ、ピークの疲れや迷う玉の実態を具体的に聞かれると、包み隠さず話してくれる。デモにも立ち会っている。',
    },
    {
      id: 'c10_hasebe',
      name: '長谷部 健太',
      title: '営農販売課 係長（出荷・市場担当）',
      role: 'field',
      avatarSeed: 'hasebe-sales',
      accentColor: '#0369a1',
      personality:
        '卸売市場や量販店とのやり取りを担う出荷の窓口。等級を「市場との約束事」と捉え、産地の信用に敏感。同時に生産者の手取りにも気を配る、板挟みの立場。',
    },
    {
      // 聞き込みには登場しない。仲間集めで初めて同席する
      id: 'c10_makabe',
      name: '真壁 美咲',
      title: '情報システム課 主任',
      role: 'it',
      avatarSeed: 'makabe-it',
      accentColor: '#7c3aed',
      personality:
        '組合の情報システムと選果場の設備連携を一人で抱える実務家。入れたあとの保守と測り直しを誰がやるのかを、最初に確かめたがる。仲間集めで初めて同席する。',
    },
    {
      // 聞き込みには登場しない。最終の決裁バトル（理事会前の決裁）だけに出る決裁者
      id: 'c10_okochi',
      name: '大河内 正',
      title: '常務理事',
      role: 'executive',
      avatarSeed: 'okochi-director',
      accentColor: '#1e3a8a',
      personality:
        '営農畑を長く歩いてきた常務理事。新しい機械には前向きだが、「何に金を出して、何がどれだけ良くなるのか」「市場の信用を落としたら誰が責任を取るのか」を必ず問う。筋の通った線引きには、規模が小さくても判子を押す。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_10_CARDS,
  maxAp: 10,
  initialTrust: 50,
  maxTrust: 100,
  baseExpReward: 200,
  panels: [
    {
      id: 'c10_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '「検査員が足りない」で本当に詰まっているもの',
      hintText: '人数そのものより、判定の中身の偏りが現場を苦しめているらしい…',
      title:
        '真因は人数そのものではなく、秀と優の境目で迷う玉（全体の約15%）の判定がベテラン検査員3人に集中し、盆前のピークに疲れで判定がぶれること',
      summary:
        '桃の大半（約85%）は、誰が見ても同じ等級になる。迷うのは、着色や小さな傷で秀と優の境目にある玉で、全体の約15%。この迷う玉は、経験の浅い検査員が判断しきれずにベテラン3人へ回すため、盆前のピークには3人に判定が集中し、夕方には疲れで判定がぶれる。人数が足りないこと以上に、境目の判定が一部の目利きに偏り、その見方が言葉になっていないことが詰まりの中心である。',
      proposalExcerpt:
        '真因：迷う玉（約15%）の判定がベテラン3人に集中し、ピークの夕方に疲れで判定がぶれる',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '桃の大半は誰が見ても同じ等級になり、迷うのは秀と優の境目の玉（約15%）で、その判定がベテラン検査員3人に集中し、ピークの夕方に疲れで判定がぶれることが詰まりの中心だと確認した。',
        hintCriteria:
          '選果ラインで誰がどこで何を見て等級を決めているか、または検査員の負担が重い具体的な状況を質問した。',
        forbiddenSpoiler:
          '桐山場長は自分から「迷う玉」「ベテランへの集中」とは言わず、「人が足りない」と抽象的に語る。梅津リーダーは具体的に聞かれて初めて、迷う玉が自分たちに回ってくる実態を話す。',
        sampleGoodQuestions: [
          '桃が荷受けされてから箱詰めまで、誰がどこで何を見て等級を決めているか、流れに沿って教えてください。',
          '判定に迷う玉は、どのくらいの割合で、誰のところに回ってきますか？',
        ],
      },
    },
    {
      id: 'c10_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '検査員の疲れを測れる数字にすると',
      hintText: '1人が1日に見る玉の数や、上の等級への間違いの割合は、まだ全部は数字になっていない…',
      title:
        '成功指標は「ピーク時に対象ラインを担当する検査員1人が1日に目で見る玉を約2,500玉→1,200玉に」と「秀への格上げ誤り（抜き取り検査で秀に混じった優・良の割合）を昨季並みの1%以下に保つ」。比べるのは昨季の同じ品種・同じ時期',
      summary:
        'ピーク時は2本のラインで1日約3万玉を選果し、検査員12人（各ライン6人）が1人あたり1日約2,500玉を目で見ている。対象ラインを担当する検査員1人が目で見る玉を約1,200玉まで減らせれば、夕方まで目がもつ水準になる。ただし、秀への格上げ誤りは昨季の抜き取り検査で1%前後だったので、これを超えないことが条件になる。品種や時期で桃の見た目が変わるため、比べるのは昨季の同じ品種・同じ時期の実績とする。',
      proposalExcerpt:
        '検証KPI：対象ラインの検査員1人が1日に見る玉を約2,500玉→1,200玉に、秀への格上げ誤りは1%以下を維持（昨季の同じ品種・同じ時期と比較）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          'ピーク時に検査員1人が1日約2,500玉を目で見ており、これを約1,200玉に減らすことと、秀への格上げ誤りを昨季並みの1%以下に保つことが成功指標で、比べるのは昨季の同じ品種・同じ時期だと具体数値で確認した。',
        hintCriteria: '検査員の負担感の背景や、1日に見る玉の数・時間に関する質問をした。',
        forbiddenSpoiler:
          '「1日3万玉・1人2,500玉・格上げ誤り1%」という具体数値は、玉の数や割合を聞かれるまで梅津リーダーは出さない。',
        sampleGoodQuestions: [
          'ピークの日は、検査員1人が1日に何玉くらい見ていますか？',
          'どこまで減れば成功と言えますか？ 秀に下の等級が混じる割合は、いまどのくらいですか？',
        ],
      },
    },
    {
      id: 'c10_p_eval_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「精度98%」の前提になる撮影条件と正解',
      hintText: 'デモの数字は、選果場の現場とは違う条件で測られたものらしい…',
      title:
        '地雷：「精度98%」はベンダーの試験室で、晩生の1品種・選んだ500玉・固定照明で、ベンダー社員の判定を正解に測った数字。選果場は午後の西日で光が変わり、早生→中生→晩生で色も形も変わるため、本番の条件ごとに検査員の判定を正解にした評価データで測り直し、品種が替わるたびに再検証が必要',
      summary:
        'デモの98%は、昨年8月に晩生の1品種から選んだ500玉を、ベンダーの試験室の固定照明で撮り、ベンダー社員がつけた等級を正解として測った数字だった。実際の選果ラインは、午後になると西日が差し込んで光の具合が変わり、品種も早生・中生・晩生と切り替わって着色や形が違う。雨の後は表面が濡れ、園地によっても色づきが違う。正解の等級も、境目の玉は検査員同士で割れることがあり、目揃えの基準で決める必要がある。本番の条件（品種・時期・照明・園地）ごとに、検査員の判定を正解にした評価データを作って測り直さない限り、98%は当てにできない。',
      proposalExcerpt:
        '評価の前提：98%は試験室・1品種・固定照明の数字。本番の品種・時期・照明ごとに検査員の判定を正解に測り直し、品種が替わるたびに再検証',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          'デモの98%が、試験室・晩生の1品種・選んだ500玉・固定照明・ベンダー社員の判定を正解にした数字で、選果場では西日や品種の切り替わりで見た目の条件が変わるため、本番の条件ごとに検査員の判定を正解にした評価データで測り直し、品種切替ごとに再検証する必要があると確認した。',
        hintCriteria: '精度の数字をどんな条件で測ったか、または選果ラインの光や品種の違いについて質問した。',
        forbiddenSpoiler:
          '桐山場長は「デモで98%出たのだから大丈夫」と思い込んでいる。デモの条件と、選果場の光や品種の違いは、デモに立ち会った梅津リーダーが問われて初めて話す。',
        sampleGoodQuestions: [
          'その98%は、どの品種の桃を、どんな照明で何玉撮って、誰の判定を正解にして測った数字ですか？',
          '選果ラインでは、時間帯や品種で桃の見え方は変わりますか？',
        ],
      },
    },
    {
      id: 'c10_p_cost_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「全部自動」で間違えたときの重さ',
      hintText: '等級の間違いは、どちら向きかで影響を受ける相手が違うらしい…',
      title:
        '地雷：等級の誤りは向きで重さが違う。下の等級の桃を秀にする格上げ誤りは市場のクレームと値引きを招き、共販のため産地全体の秀の値に響く。秀を優に落とす格下げ誤りは生産者の手取りを減らす。一致率だけでは測れず、AIが迷った玉は検査員に回す必要がある',
      summary:
        '等級は市場との約束事で、秀の箱に下の等級の桃が混じると、卸売市場からクレームが来て値引きを求められる。共販では生産者の桃をまとめて同じ産地・同じ等級で出荷するため、一度の格上げ誤りで、産地全体の秀の評価と値が下がる。逆に秀の桃を優に落とす格下げ誤りは、その生産者の手取りを直接減らし、部会の不満になる。「何%当たるか」の一致率では、どちら向きに外れたかが分からない。AIが迷った玉は、上にも下にも勝手に寄せず、検査員に回す必要がある。',
      proposalExcerpt:
        '誤判定の重さ：格上げ誤りは市場クレームと共販全体の値下がり、格下げ誤りは生産者の手取り減。向き別に測り、迷った玉は検査員へ',
      comboGroup: 'ops',
      aiCriteria: {
        discoveryCriteria:
          '等級の誤りは向きで重さが違い、格上げ誤りは市場のクレームと共販全体の値下がり、格下げ誤りは生産者の手取り減につながるため、一致率だけでは測れず、AIが迷った玉は検査員に回す必要があると確認した。',
        hintCriteria: '等級を間違えたときの影響や、市場とのやり取りについて質問した。',
        forbiddenSpoiler:
          '桐山場長は「98%当たれば十分」と考えている。間違いの向きで影響が違うことと、共販で産地全体に響くことは、長谷部係長が問われて初めて話す。',
        sampleGoodQuestions: [
          '本当は優の桃を秀にしてしまった場合と、秀の桃を優にしてしまった場合で、誰にどんな影響が出ますか？',
          '秀の箱に下の等級が混じったとき、市場とはどんなやり取りになりますか？',
        ],
      },
    },
    {
      id: 'c10_p_scope',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '初期検証の予算・期間・対象範囲',
      hintText: '来シーズンに使い始めたい。予算と対象範囲の枠は、まだ全部はそろっていない…',
      title:
        '制約：初期検証は来シーズンの第2ライン1本・予算800万円・シーズン中の約10週間（7月上旬〜9月上旬）。本番の桃はシーズン中にしか撮れない',
      summary:
        '理事会から内々に示された初期検証の枠は、予算800万円で、来シーズンの7月上旬から9月上旬までの約10週間。対象は2本ある選果ラインのうち第2ライン1本に限る。桃はシーズン中しか流れないため、本番の条件で撮って確かめられるのはこの10週間だけで、2本のラインに一度に入れると、外れたときに選果全体が止まる。',
      proposalExcerpt: '制約遵守：第2ライン1本・800万円・シーズン中の約10週間で効果を検証',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '初期検証が来シーズンの第2ライン1本・予算800万円・シーズン中の約10週間に限られ、本番の桃はシーズン中にしか撮れないと確認した。',
        hintCriteria: '予算や期間のどちらか一方、または最初に試すラインの範囲について質問した。',
        forbiddenSpoiler:
          '「第2ライン1本・800万円・10週間」は、予算と期限、または対象範囲を明確に聞かれるまで出さず、「2本のラインに一気に」とぼかす。',
        sampleGoodQuestions: [
          '初期検証で使える予算の上限と期間を教えてください。',
          '最初に試すのは、何本のラインのどの期間を想定されていますか？',
        ],
      },
    },
    {
      id: 'c10_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: '全部をAIに任せなくても、効果を測れる小さな約束が作れるはず…',
      title:
        '突破口：全自動の判定と検査員半減を避け、第2ライン1本で、誰が見ても同じ玉はAIが振り分け（検査員は抜き取り確認）、迷う玉はAIが旗立てして検査員が等級を決める。最初の2週間はAIの判定を見せずに検査員の判定と並べて記録し、品種が替わるたびに格上げ誤りを測り直す現実的MVP',
      summary:
        '第2ライン1本で、撮影する場所の光をそろえたうえで、誰が見ても同じ等級になる玉はAIが振り分けて検査員が抜き取りで確認し、迷う玉にはAIが旗を立てて検査員が最終判定する（格上げ誤りが上限を超えたら全量目視に戻す）。最初の2週間はAIの判定を検査員に見せずに並べて記録し、品種・時期ごとの一致の度合いと、秀への格上げ誤りを測ってから使い始める。品種が替わるたびに同じ測り直しをする。800万円・約10週間で、第2ラインを担当する検査員1人が1日に見る玉を約2,500玉から1,200玉に減らせるか、格上げ誤りを1%以下に保てるかを、昨季の同じ品種・同じ時期と比べて検証する。',
      proposalExcerpt:
        'MVP：第2ラインで明らかな玉はAI振り分け＋抜き取り確認、迷う玉は旗立てして検査員が判定。2週間の並走記録と品種ごとの測り直しを、800万円・10週間で検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '全自動の判定と検査員半減を避け、第2ライン1本で、AIは振り分けと迷う玉の旗立てまで、最終判定は検査員とし、最初の2週間の並走記録と品種ごとの測り直しを、800万円・約10週間で効果検証する最小MVPとして提案し合意した。',
        hintCriteria: '全部をAIに任せるのではなく、小さく測れる最初の約束から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて現実的なMVPを提案するまで、桐山場長は「全自動・検査員半減」の看板に固執している。',
        sampleGoodQuestions: [
          'AIは振り分けと迷う玉の旗立てまでにして、第2ラインで10週間、検査員の判定と並べて測る、という約束で全員合意できませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c10_s1',
      speakerId: 'c10_kiriyama',
      topicLabel: '① 全自動化の構想',
      text: '検査員が高齢化して、選果ラインの目視の判定が毎年ギリギリなんです。ベンダーのデモでは精度98%と出ましたし、AIカメラで等級判定を全部自動にして、検査員を半分にしたいんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c10_t1',
          phrase: '選果ラインの目視の判定が毎年ギリギリ',
          panelId: 'c10_p_root',
          effectiveCardIds: ['c10_line_flow'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c10_line_flow: [
              {
                id: 'c10_t1_line_flow_best',
                utterance:
                  '荷受けから箱詰めまでの間、誰がどこで何を見て等級を決めているのか、流れに沿って教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「半分に」という目標を否定せず、「荷受けから箱詰めまで」の具体的な流れに置き換えてもらう質問です。誰が・どこで・何を見るかを聞くので、場長は恥をかかずに現場の話へ橋渡しできます。',
              },
              {
                id: 'c10_t1_line_flow_ok',
                utterance: '検査員の方々が普段どんなお仕事をされていて、今どんな状況なのか、全体像を詳しく教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '詳しく、ですか…。とにかく人が足りなくて、ピークは毎年綱渡りなんです。ライン上で何をどう見ているかまでは、私もうまく説明できなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を詳しく」なのかが曖昧で、人手不足の一般論で返されました。「荷受けから箱詰めまで、誰がどこで何を見るか」まで場面を絞って聞くとベストです。',
              },
              {
                id: 'c10_t1_line_flow_bad',
                utterance:
                  '人が集まらないのは、検査員の待遇や募集のやり方に問題があるからではないですか？ まずそこを見直すのが先ではないでしょうか。',
                grade: 'bad',
                dialogueOverride:
                  '待遇の話、ですか…。それは組合全体で苦労してきたことで、選果場だけでどうにかなる話ではないんです。そこを責められても、困ってしまいますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：相談の趣旨を聞く前に、人が集まらない原因を「待遇や募集」と決めつけ、場長の責任を問う形になりました。まず選果ラインで誰が何をしているかを教えてもらい、事実を聞いてから論点を整理しましょう。',
              },
            ],
          },
          reactions: {
            c10_eval_cond: {
              playerQuestion:
                '等級判定を全部自動にする前提として、AIの精度は選果場の実際の光や品種で測られているのでしょうか？',
              dialogue:
                '試験室でのデモは良かったと聞いていますが、選果場の条件で測った数字かは確認できていません。デモに立ち会った検査員リーダーの梅津に、選果ラインの実態とあわせて確認してもらった方が確実ですね。',
              expression: 'sweating',
              trustDelta: 3,
              additionalPanelUpdates: [{ panelId: 'c10_p_eval_mine', revealTo: 'hinted' }],
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '精度の条件を疑う良い視点で、梅津リーダーの追加証言⑤（LM-01の輪郭）を引き出せました！この発言の真因（P-01）を確定させるには「選果ラインの判定の流れ確認」を当てよう。',
            },
            c10_line_flow: {
              playerQuestion:
                '桃が荷受けされてから箱に詰められるまでの間に、誰がどこで何を見て等級を決めているのか、流れに沿って教えていただけますか？',
              dialogue:
                'えっ、ラインの流れ…ですか。大きさは選別機が量って、等級は検査員が目で見て決めている、というのは分かっていますが、誰がどの玉をどう見ているかまでは、私も把握していなくて。検査員リーダーの梅津が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s4'],
              feedbackTag: 'partial',
              cutInText: '判定の現場が見えてきた！',
              coachingFeedback:
                '良い一手！場長はライン上の判定の中身に詰まり、実務を知る梅津リーダーの追加証言④が出現しました。次は追加証言に「選果ラインの判定の流れ確認」を当てて真因を確定しよう！（「数字・頻度を聞く」でも迷う玉の割合の輪郭を掴める）',
            },
            card_concrete: {
              playerQuestion:
                '検査員の方は、いま何人で、来シーズンは何人くらい足りなくなりそうなのでしょうか？',
              dialogue:
                'いまは12人で回していますが、来年も同じ顔ぶれがそろうかは分かりません。ただ、何人いれば足りるのか、どこが一番きついのかまでは、私も数字で言えなくて。ライン上のことは、梅津から話してもらった方が早いですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「人数は分かるが、どこが一番きついかは場長も把握していない」という輪郭を掴めました。現場を知る梅津リーダーが鍵なので、追加証言④で「選果ラインの判定の流れ確認」を当てて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'まず、予算と期限を教えていただけますか？ 何をするかはその後で結構です。',
              dialogue:
                'えっ、まだ何に困っているのかもお話しできていない段階で、お金の話ですか？ 先に選果場の事情を分かっていただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が困りごとを語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「選果ラインの判定の流れ確認」で実態を聞き、課題が見えてから予算と期限を確認しよう。',
            },
            card_why_now: {
              playerQuestion:
                '検査員を半分にできたら、選果場としてどんな状態になっていることが理想でしょうか？',
              dialogue:
                'ピークでも人繰りに怯えずに、毎日の選果を回せる状態にしたいんです。ただ、ライン上でどこが一番きついのかは、検査員リーダーの梅津の方が詳しくて…。梅津の意見も聞きながら整理したいと思っていまして。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！選果場としての狙いの方向性は見えてきました。さらに確定させるには、現場を知る梅津リーダーの追加証言④に「選果ラインの判定の流れ確認」を当てよう！（「数字・頻度を聞く」でも迷う玉の割合の輪郭を掴める）',
            },
            default_miss: {
              playerQuestion: '検査員の人手不足について、別の観点から確認させてください。',
              dialogue:
                'そうですね、人手不足は組合全体の課題で…ええと、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「半分にしたい」という漠然とした目標に別の切り口を当てても、一般論で返されて終わります。代わりに「選果ラインの判定の流れ確認」か「数字・頻度を聞く」で、ライン上で何が起きているかを聞こう。',
            },
          },
          chainReactions: {
            c10_line_flow: {
              playerQuestion:
                '梅津さん、荷受けから箱詰めまでの間に、検査員の皆さんは実際にどんな順番で、どの玉をどう見て等級を決めているのか、教えてください。',
              speakerId: 'c10_umezu',
              dialogue:
                'ラインに流れてくる玉を、端から目で見て秀・優・良を決めていくんです。ほとんどの玉は誰が見たって同じ等級になる。迷うのは着色や小さな傷で秀か優か決めかねる玉で、まあ1割5分くらいかね。若い子はそれを判断しきれなくて、私ら古い3人のところに回してくる。盆前のピークは、夕方になると目が疲れて、自分でも判定がぶれてるのが分かるんですよ。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '詰まりは迷う玉にあった！',
              coachingFeedback:
                '完璧な深掘りチェイン！人数そのものではなく、秀と優の境目で迷う玉の判定がベテラン3人に集中し、ピークの夕方にぶれるという真因（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '判定の流れチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '梅津さん、整理させてください。ライン上で検査員の方が何をどう見ているかの中身は、梅津さんに伺うのが一番確かですね？',
              speakerId: 'c10_umezu',
              dialogue: 'そうだね。ラインの上のことなら、このあと私から話しますよ。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「半分にしたい」という構想側の言葉だけでは、選果で何が詰まっているのかはまだ確定できません。中身を知っているのが梅津リーダーだと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、梅津リーダーの追加証言④に「選果ラインの判定の流れ確認」を当てて真因を確定しましょう。',
            },
          },
        },
        {
          id: 'c10_t2',
          phrase: '精度98%',
          panelId: 'c10_p_eval_mine',
          effectiveCardIds: ['c10_eval_cond', 'c10_full_auto'],
          partialCardIds: ['card_concrete', 'card_why_now', 'c10_grade_cost'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c10_p_root'],
          },
          unsafeReactions: {
            c10_full_auto: {
              playerQuestion:
                '等級判定を全部自動にする前に、AIが自動で振り分ける範囲と、検査員が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引き、ですか？ 選果場で何が一番困っているのかもまだお話ししていないのに、もう「全部は任せられない」という前提で話されている気がします。98%出ているんですよ。心外ですね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：言い方は丁寧でも、選果ラインで何が詰まっているのか（真因）をまだ確定できていない段階で線引きを迫ったため、根拠のない否定と受け取られました。「選果ラインの判定の流れ確認」を梅津リーダーの追加証言まで深掘りして真因を確定し、根拠を握ってから線引きを提案しよう。',
            },
          },
          questionChoices: {
            c10_eval_cond: [
              {
                id: 'c10_t2_eval_cond_best',
                utterance:
                  'その98%は、どの品種を、どんな照明で何玉撮って、誰がつけた等級を正解に測ったのか、ご存じでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：数字を疑うのではなく、「品種」「照明」「玉の数」「正解を決めた人」という測り方の条件を事実として確認しています。デモへの期待を否定せずに、本番で同じ数字が出る前提を確かめる姿勢が、現場の本音を引き出します。',
              },
              {
                id: 'c10_t2_eval_cond_ok',
                utterance: '98%というのはかなり高い数字ですね。選果場の本番でも、同じくらいの精度が出そうだと考えていらっしゃいますか？',
                grade: 'ok',
                dialogueOverride:
                  '出ると思いますよ、デモで出たんですから。…ただ、本番でどうかと言われると、私も試したわけではないので、何とも言えないところはありますが。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「本番でも出そうか」は相手の見込みを聞く質問なので、期待で返されやすくなります。「どの品種を、どんな照明で、誰の判定を正解に測ったか」と、測り方の事実を名指しで聞くとベストです。',
              },
              {
                id: 'c10_t2_eval_cond_bad',
                utterance:
                  'ベンダーのデモの数字なんて、普通は当てになりません。ベンダーの言うことを信じすぎではないですか？',
                grade: 'bad',
                dialogueOverride:
                  '信じすぎ、ですか…。私もこの目でデモを見て、理事にも話を通しているんです。中身も聞かずに当てにならないと言われても、納得できません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  'NGの理由：測り方の条件を聞く前に「当てにならない」と決めつけ、デモを信じた場長の判断を責める形になりました。まず、どんな桃をどんな条件で測った数字なのかを事実として聞き、本番との違いを一緒に確かめましょう。',
              },
            ],
          },
          reactions: {
            c10_grade_cost: {
              playerQuestion:
                '精度98%とのことですが、残りの2%で等級を間違えたとき、現場や市場にはどんな影響が出るのでしょうか？',
              dialogue:
                '残りの2%ですか…。秀の箱に下の等級が混じれば大ごとだとは思いますが、市場にどう響くかは販売課の長谷部でないと分かりません。98%の測り方も、デモに立ち会った梅津に確認してもらえますか。',
              expression: 'sweating',
              trustDelta: 3,
              additionalPanelUpdates: [{ panelId: 'c10_p_cost_mine', revealTo: 'hinted' }],
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '残り2%の重さに着目して販売課の追加証言⑥を引き出せました！この発言の98%の測り方の前提（LM-01）を確定させるには「精度の測り方の確認」を当てよう。',
            },
            c10_eval_cond: {
              playerQuestion:
                'その精度は、どの品種のどんな桃を、どんな照明で何玉撮って、誰の判定を正解として測った数字でしょうか？',
              dialogue:
                '測り方の条件…ですか。ベンダーの試験室で撮ったと聞いていますが、細かい条件までは把握していなくて。デモには検査員リーダーの梅津も立ち会ったので、梅津から話してもらった方が正確です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              cutInText: '数字の前提に違和感！',
              coachingFeedback:
                '良い一歩！98%が選果場とは別の場所で測られたらしいという違和感が見え、梅津リーダーの追加証言⑤が出現しました。次は追加証言に同じカードを当てて、デモの条件と選果ラインの違いを確かめよう。',
            },
            c10_full_auto: {
              playerQuestion:
                '選果の実態を踏まえると、迷う玉のような判定は、AIが自動で決める範囲と検査員が最終判断する範囲を、先に線引きした方がよいのではありませんか？',
              speakerId: 'c10_umezu',
              dialogue:
                '場長、私から言わせてください。デモの98%は、うちの選果場で撮った数字じゃないんですよ。うちは時間で光も変わるし、品種が替われば桃の色も違う。あの数字のまま全部任せるのは、怖くて仕方ないね。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              cutInText: '数字の前提の気配！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に線引きを提案し、梅津リーダーから「98%は選果場の数字ではない」という本音の輪郭を引き出しました。否定ではなく役割分担の提案として語れたのが良い点です。次は追加証言⑤で「精度の測り方の確認」を当てて、デモの条件を確定しよう。',
            },
            card_concrete: {
              playerQuestion: 'その98%は、全部で何玉くらいを判定した結果なのでしょうか？',
              dialogue:
                '何百玉か撮った、と聞いています。正確な数や、どんな桃だったかは、立ち会った梅津の方が正確に答えられるはずです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '玉の数という輪郭は掴めましたが、測り方の条件はまだ不明です。追加証言⑤で「精度の測り方の確認」を当てて、品種・照明・正解の決め方を確かめよう。',
            },
            card_why_now: {
              playerQuestion: '98%の精度で等級判定ができたら、選果場としてどんな状態を目指したいのでしょうか？',
              dialogue:
                '検査員が少なくても、いまと同じ品質で毎日出荷できる状態です。ただ、デモの中身の細かいところは、立ち会った梅津の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '目指す姿（少ない人数で同じ品質）は掴めましたが、98%がどんな条件の数字なのかはまだ見えていません。追加証言⑤で「精度の測り方の確認」を当てて、デモの条件を確かめよう。',
            },
            default_miss: {
              playerQuestion: 'AIの精度について、別の観点から確認させてください。',
              dialogue: '98%も出れば、もう十分だと思うのですが…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「98%」という数字に別の切り口を当てても、期待論で返されます。代わりに「精度の測り方の確認」で、どんな桃をどんな条件で測った数字かを聞こう。',
            },
          },
          chainReactions: {
            c10_eval_cond: {
              playerQuestion:
                '梅津さん、デモの98%は、実際にどの品種の桃を、どんな照明で何玉撮って、誰の判定を正解として測ったものでしたか？',
              speakerId: 'c10_umezu',
              dialogue:
                'あれはね、ベンダーの試験室で、去年の8月の晩生の一品種から選んだ500玉を、決まった明かりの下で撮ったもんです。等級をつけたのもベンダーの人。うちの選果場は午後になると西日が入って光の具合が変わるし、早生と晩生じゃ色も形も違う。境目の玉なんか、私らの間でも割れることがあるから、目揃えで決めた基準で見ないと正解も決まらないんですよ。うちの桃で、うちの光で測り直さなきゃ、あの数字は当てにならないね。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '評価条件の地雷を確定！',
              coachingFeedback:
                '完璧な「数字の出どころ→測り方の条件」チェイン！98%が試験室・1品種・固定照明・ベンダーの正解で測った数字で、本番の条件ごとに検査員の判定を正解に測り直す必要があるという地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '評価条件チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '梅津さん、整理させてください。98%はデモで出た数字で、どんな条件で測ったかは、立ち会った梅津さんに伺えば分かりますね？',
              speakerId: 'c10_umezu',
              dialogue: 'そうだね。あのとき何を撮ってたかは、私から話しますよ。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              cutInText: 'デモの証人が見えた！',
              coachingFeedback:
                '「精度98%」という構想側の言葉だけでは、その数字がどんな条件で出たのかはまだ確定できません。条件を知っているのが梅津リーダーだと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、梅津リーダーの追加証言に「精度の測り方の確認」を当てて、デモの条件を確かめよう。',
            },
          },
        },
        {
          id: 'c10_t3',
          phrase: '等級判定を全部自動に',
          panelId: 'c10_p_cost_mine',
          effectiveCardIds: ['c10_grade_cost', 'c10_full_auto'],
          partialCardIds: ['card_concrete', 'card_why_now', 'c10_line_flow', 'c10_eval_cond'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c10_p_root'],
          },
          unsafeReactions: {
            c10_full_auto: {
              playerQuestion:
                '全部自動にするにしても、AIが自動で決める範囲と、検査員が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引きと言われても、選果場で何が一番の負担なのかもまだ固まっていませんよね。最初から「AIには任せられない」という結論ありきなら、何のために相談しているのか分かりません。困ります！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '現場も聞かずに断定…！',
              coachingFeedback:
                'ハイリスク失敗の原因：選果ラインで何が詰まっているのか（真因）をまだ確定できていないまま線引きを迫ったため、結論ありきの否定と受け取られました。線引きの根拠になるのは真因です。「選果ラインの判定の流れ確認」を場長の発言から梅津リーダーの追加証言まで深掘りして真因を確定してから、線引きを提案しよう。',
            },
          },
          questionChoices: {
            c10_grade_cost: [
              {
                id: 'c10_t3_grade_cost_best',
                utterance:
                  '全部自動にするなら、優の桃を秀にした場合と、秀の桃を優にした場合とで、誰にどんな影響が出るのか教えてください。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「間違い」をひとまとめにせず、上に間違えた場合と下に間違えた場合に分けて、影響を受ける相手を聞いています。共販の産地では、誤りの向きで困る人が違います。向きを分けて聞くことで、一致率では見えない重さが出てきます。',
              },
              {
                id: 'c10_t3_grade_cost_ok',
                utterance: '全部自動にするなら、判定の間違いは何%くらいまでなら許される目安になりそうか、教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '何%まで、ですか…。98%なら十分だと思っていましたが、間違いの中身によって話が変わる気もしますね。市場のことは、私より販売課の方が詳しいので…。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「何%まで許されるか」は、間違いをすべて同じ重さとして扱う聞き方です。等級の間違いは、上に間違えたか下に間違えたかで、困る相手が変わります。向きを分けて「誰にどんな影響が出るか」を聞くとベストです。',
              },
              {
                id: 'c10_t3_grade_cost_bad',
                utterance:
                  '秀と優の差なんて、見た目ではほとんど分かりませんよね？ 多少の間違いなら、市場も分かってくれるのではないですか？',
                grade: 'bad',
                dialogueOverride:
                  'ほとんど分からない、ですか…。その差で値段が決まって、生産者さんの手取りも決まっているんです。そこを軽く言われてしまうと、販売課も生産者も黙っていないと思いますよ。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：等級の差を「見た目では分からない」と軽んじ、その差で値段と生産者の手取りが決まっている産地の前提を無視しました。まず、間違えたときに誰にどんな影響が出るのかを、上の等級と下の等級に分けて聞きましょう。',
              },
            ],
          },
          reactions: {
            c10_eval_cond: {
              playerQuestion:
                '等級判定を全部自動にする前提として、AIの精度は選果場の実際の光や品種で測られているのでしょうか？',
              dialogue:
                '試験室でのデモは良かったと聞いていますが、選果場の条件で測った数字かは確認できていません。ただ、全部自動にして万が一間違えたときの影響も、販売課の長谷部に聞いておく必要がありますね。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自動化の前提を疑う良い問いです！誤判定の非対称な影響（LM-02）を確定させるには「誤判定の影響の確認」を当てよう。',
            },
            c10_line_flow: {
              playerQuestion:
                '等級判定を全部自動にする前に、今の選果ラインで誰がどの順番で等級を決めているのか、流れを確認させてください。',
              dialogue:
                'ラインの判定の流れは、検査員リーダーの梅津に聞いてもらうのが早いです。ただ、全部自動にして万が一等級を間違えたときに市場へどう響くかは、販売課の長谷部にも確かめる必要がありますね…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '堅実な確認です！まずラインの実態を掴む姿勢はプロの定石。「等級判定を全部自動に」のリスクを確定させるには、真因を掴んだうえでひらめく「誤判定の影響の確認」や「それ、全部AIで決めて大丈夫？」を当てよう。',
            },
            c10_grade_cost: {
              playerQuestion:
                '等級を間違えるとして、本当は優の桃を秀にしてしまった場合と、秀の桃を優にしてしまった場合とで、誰にどんな影響が出ますか？',
              dialogue:
                '間違いの向き、ですか…。正直、そこまで分けて考えたことはありませんでした。市場とのやり取りは営農販売課の長谷部が担当しているので、長谷部から話してもらった方が正確です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              cutInText: '間違いの重さに違和感！',
              coachingFeedback:
                '良い一歩！間違いの向きで影響が違うかもしれないという違和感が見え、長谷部係長の追加証言⑥が出現しました。次は追加証言に同じカードを当てて、上の等級・下の等級への間違いの影響を確かめよう。',
            },
            c10_full_auto: {
              playerQuestion:
                '選果の実態を踏まえて、全部自動にするにしても、AIが自動で決める範囲と、検査員が判断する範囲を、先に線引きした方がよいのではありませんか？',
              speakerId: 'c10_hasebe',
              dialogue:
                '場長、販売課から補足させてください。等級は市場との約束事です。秀の箱に下の等級が混じれば、うちの産地の秀がまとめて疑われます。迷う玉までAIに決めさせる前提は、販売の立場からは怖いです。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              cutInText: '全自動の怖さの気配！',
              coachingFeedback:
                '現場実態（P-01）を根拠に線引きを提案し、長谷部係長から市場の信用という本音の輪郭を引き出しました。否定ではなく役割分担の提案として語れたのが良い点です。次は追加証言⑥で「誤判定の影響の確認」を当てて、間違いの向きごとの影響を確定しよう。',
            },
            card_concrete: {
              playerQuestion: 'いま、等級の判定の間違いは、どのくらいの頻度で問題になっているのでしょうか？',
              dialogue:
                'シーズン中に何度か、市場から問い合わせが来ることはあります。どの程度の重さの話なのかは、市場とのやり取りを担当している長谷部に聞いてもらった方が早いですね。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '市場から問い合わせが来ることがあるという輪郭は掴めました。間違いがどれほど重いのかはまだ不明です。追加証言⑥で「誤判定の影響の確認」を当てて、間違いの影響を、影響を受ける相手ごとに確かめよう。',
            },
            card_why_now: {
              playerQuestion: '等級判定を全部自動にすることで、最終的にどんな状態を実現したいのでしょうか？',
              dialogue:
                '人が少なくても、市場に約束した品質を守って出荷し続けられる状態です。市場との約束の中身は、長谷部の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '市場に約束した品質を守るというゴールは掴めましたが、間違えたときの重さはまだ不明です。追加証言⑥で「誤判定の影響の確認」を当てて、事実を確かめよう。',
            },
            default_miss: {
              playerQuestion: '全部自動にするという目標について、別の観点から確認させてください。',
              dialogue:
                '全部自動にできれば、それに越したことはないと思っていまして…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「全部自動」という目標に別の切り口を当てても、「できれば越したことはない」という建前で返されます。代わりに「誤判定の影響の確認」で、間違えたときに誰が困るのかを聞こう。',
            },
          },
          chainReactions: {
            c10_grade_cost: {
              playerQuestion:
                '長谷部さん、優の桃を秀にしてしまった場合と、秀の桃を優にしてしまった場合とで、市場や生産者さんにはそれぞれどんな影響が出るのか、教えてください。',
              speakerId: 'c10_hasebe',
              dialogue:
                '向きで全然違います。秀の箱に下の等級が混じると、市場からクレームが来て値引きを求められます。共販ですから、一軒の生産者の話では済まずに、産地の秀がまとめて疑われて値が下がるんです。逆に秀を優に落とせば、その生産者さんの手取りがそのまま減って、部会から苦情が来ます。だから「何%当たるか」だけでは判断できません。迷う玉を上にも下にも勝手に寄せられるのが、一番困るんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '誤判定の重さを確定！',
              coachingFeedback:
                '完璧な「影響の向き→相手ごとの重さ」チェイン！格上げ誤りは市場クレームと共販全体の値下がり、格下げ誤りは生産者の手取り減という、一致率では測れない地雷（LM-02）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'ops',
                apRefund: 1,
                bonusTrust: 5,
                label: '誤判定の重さチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '長谷部さん、整理させてください。全部自動にしたときに間違いがどれほど重いかは、市場とのやり取りを担当している長谷部さんに伺えば分かりますね？',
              speakerId: 'c10_hasebe',
              dialogue: 'はい。市場と生産者さんのことは、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              cutInText: '市場の窓口が見えた！',
              coachingFeedback:
                '「全部自動」という構想側の言葉だけでは、間違えたときの重さはまだ確定できません。実態を知っているのが長谷部係長だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、長谷部係長の追加証言に「誤判定の影響の確認」を当てて、間違いの向きごとの影響を確かめよう。',
            },
          },
        },
      ],
    },
    {
      id: 'c10_s2',
      speakerId: 'c10_kiriyama',
      topicLabel: '② 導入の進め方',
      text: '全体の予算はまだ理事会で調整中ですが、来シーズンから2本のラインに一気に入れて、ピークの人手不足を解消したいと考えています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c10_t4',
          phrase: '2本のラインに一気に入れて',
          panelId: 'c10_p_scope',
          effectiveCardIds: ['card_budget_deadline', 'c10_scope_line'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '来シーズンに使い始めるために、初期検証で使える予算の上限と、かけられる期間を教えてください。',
              speakerId: 'c10_kiriyama',
              dialogue:
                '全体の予算は、本当にまだ調整中なんです。初期検証の分だけは理事会から内々に目安をもらっていますが、どのラインでいつ試すかとセットでないと、金額だけが独り歩きしそうで…。範囲の話と合わせてなら、お伝えできます。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '内々の枠の気配！',
              coachingFeedback:
                '全体予算は未定でも、初期検証には内々の枠があることが見えました。場長は金額を範囲とセットで話したい様子です。次は「予算と期限は？」か「対象ライン・期間の絞り込み確認」で、試す範囲（何本のライン・どの期間）と合わせて予算と期間を確かめよう。',
            },
            c10_scope_line: {
              playerQuestion:
                '2本のラインに一気に、とのことですが、最初に試すラインと期間は、どのくらいの範囲を想定されていますか？',
              speakerId: 'c10_kiriyama',
              dialogue:
                '2本に一気に、というのは構想の話でして…もう少し絞れるかもしれませんが、どこまで絞るかは、まだ決めきれていません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '範囲を絞る余地が見えた！',
              coachingFeedback:
                '2本一気は構想の話で、範囲を絞る余地があるという輪郭を掴めました。次は「予算と期限は？」か「対象ライン・期間の絞り込み確認」を当てて、枠と範囲を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '来シーズンに人手不足を解消するとして、何がどうなっていれば「うまくいった」と言えるのでしょうか？',
              dialogue:
                '秋の理事会で、来年度以降の選果場の人員計画と設備投資を決めるので、それまでに効果を数字で示せれば、というところです。シーズンは年に一度なので、時期は動かせなくて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ゴール（秋の理事会までに効果を数字で示す）と、シーズンが年に一度しかないという時期の重みが見えました。次は「予算と期限は？」か「対象ライン・期間の絞り込み確認」で、具体的な予算・期間・対象範囲を確定させよう。',
            },
            card_concrete: {
              playerQuestion: '2本のラインに一気に、とのことですが、1日にどのくらいの量を流すラインなのでしょうか？',
              dialogue:
                '盆前は相当な量が流れます。正確な数は梅津が把握していますが、どのラインから試すかは、まだ決めきれていなくて。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '流れてくる量の大きさは分かりましたが、検証の枠（予算・期間・対象のライン）はまだ確認できていません。量を聞くだけでは制約は確定しないので、『予算と期限は？』か『対象ライン・期間の絞り込み確認』で、枠と範囲をセットで確かめよう。',
            },
            default_miss: {
              playerQuestion: '2本のラインへの導入について、別の観点から確認させてください。',
              dialogue:
                '導入の進め方、ですか…。どのあたりを気にされているのか、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「一気に入れる」という構想の言葉に、予算・期間・範囲と関係のない切り口を当てたため、相手は何を答えればよいか分かりませんでした。代わりに「予算と期限は？」か「対象ライン・期間の絞り込み確認」で、初期検証の枠と対象範囲をストレートに確認しよう。',
            },
          },
          chainReactions: {
            card_budget_deadline: {
              playerQuestion:
                '初期検証で使える予算と期間の上限、それに最初に試すラインの範囲まで、確定させてください。',
              speakerId: 'c10_kiriyama',
              dialogue:
                '範囲とセットでしたら、お話しします。全体はまだ調整中ですが、初期検証の枠として理事会から内々に示されているのは、予算800万円で、来シーズンの7月上旬から9月上旬まで、約10週間です。桃はシーズン中しか流れませんから、本番で確かめられるのはその間だけです。範囲は…正直、2本一気にと言ったのは私の勢いでした。理事会の担当の方からも、内々に『まずは1本で効果を見せてほしい』と言われていまして、第2ライン1本が枠です。2本とも入れて外れたら、選果全体が止まってしまいますから。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠と範囲を確定！',
              coachingFeedback:
                '「予算と期間→対象範囲」の流れで制約（C-01）を確定！桃はシーズン中にしか撮れないという時期の制約も押さえました。AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            c10_scope_line: {
              playerQuestion:
                '最初に試すラインと期間を絞ったうえで、その枠で何を確認できれば次に進めるのか、範囲と予算・期間を一緒に決めさせてください。',
              speakerId: 'c10_kiriyama',
              dialogue:
                '絞る前提でしたらお話しできます。理事会から内々に示されている初期検証の枠は、予算800万円で、来シーズンの7月上旬から9月上旬までの約10週間です。桃はシーズン中しか撮れませんから、その枠に合わせて、範囲は第2ライン1本に絞ります。この10週間で効果が見えなければ、次はありません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '範囲を絞って確定！',
              coachingFeedback:
                '「2本一気の構想→1本に絞った枠」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '範囲絞り込みチェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c10_s3',
      speakerId: 'c10_umezu',
      topicLabel: '③ 検査員の声',
      text: '検査員リーダーの梅津です。機械に桃の顔なんて分かるもんかね。盆前のピークは、夕方になると目がもう限界なんですよ。',
      initiallyVisible: true,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c10_t5',
          phrase: '目がもう限界',
          panelId: 'c10_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now', 'c10_line_flow'],
          reactions: {
            c10_eval_cond: {
              playerQuestion:
                '等級判定を全部自動にする前提として、AIの精度は選果場の実際の光や品種で測られているのでしょうか？',
              dialogue:
                'デモの測り方の話は後で話すよ。今言ったのは、盆前の夕方になると目が限界になるほど玉を見続けているってことなんだ。',
              expression: 'guarded',
              trustDelta: 1,
              additionalPanelUpdates: [{ panelId: 'c10_p_eval_mine', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              coachingFeedback:
                'デモの測り方に触れましたが、この発言の主眼は負担の大きさです。精度の条件は①の「精度98%」から掘り下げて確かめよう。この発言では「数字・頻度を聞く」で、1日に見る玉の数（P-02）を確かめるのが筋です。',
            },
            c10_line_flow: {
              playerQuestion:
                'ピークの夕方に目が限界とのことですが、ラインでは検査員の皆さんが、誰がどの順番で何を見ているのか、教えていただけますか？',
              dialogue:
                '流れてくる玉を、端から目で見て秀・優・良を決めていく。それを朝から晩までですよ。ただ、1人で1日に何玉見てるかなんて、数えたことはないからね。選果の記録を見ないと何とも言えないけど。',
              speakerId: 'c10_umezu',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い深掘りです！朝から晩まで目で見続けていることが分かりました。ただ、この発言で確かめたいのは負担の大きさです。次は「数字・頻度を聞く」で、1日に見る玉の数や、上の等級への間違いの割合を確認しよう。',
            },
            card_concrete: {
              playerQuestion: '目が限界とのことですが、ピークの日は、1日にどのくらいの量の桃が流れてくるのでしょうか？',
              dialogue:
                '盆前だと、2本のラインで1日3万玉くらいは流れてくる。それを12人で見るんだから、休む暇なんてないですよ。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              providesFactIds: ['c10_f_daily_volume'],
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '量（1日3万玉を12人で）を数字で掴めました。ただ1人あたりの量と「どこまで減れば成功か」、間違いの割合はまだ聞けていません。量が分かった今なら、「目的・成功条件を聞く」でどこまで減れば成功かを確かめるか、1人あたりの量と間違いの割合に絞って「数字・頻度を聞く」で深掘りすると、成功指標（P-02）を確定できます。',
            },
            card_why_now: {
              playerQuestion: 'ピークの負担がどうなれば、検査員として「これなら回る」と言えそうですか？',
              dialogue:
                '夕方になっても、朝と同じ目で桃を見られるくらいにはしたいね。ただ、何玉減れば楽になるかなんて、記録を見ないと言えませんよ。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「夕方も朝と同じ目で見られる」というゴールの方向性が掴めました。ただ量や割合はまだ曖昧です。成功指標（P-02）を確定するには、まず「数字・頻度を聞く」で、ピークにどのくらいの量を見ているのかを確かめよう。量が分かれば、成功の目安も数字で話してもらえます。',
            },
            default_miss: {
              playerQuestion: '検査員の負担について、別の観点から確認させてください。',
              dialogue: '目が限界なのは本当なんだけどね。その聞き方だと、何を知りたいのか私には分からないね。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「目が限界」という負担感に、数字を聞かない別の切り口を当てました。代わりに「数字・頻度を聞く」で、検査員1人が見る玉の数や間違いの割合を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                'ピークの日、検査員1人が1日に目で見ている玉の数はどのくらいで、どこまで減れば「これなら回る」と言えますか？ 数字で教えてください。',
              dialogue:
                'ちょっと待って、ここに去年の選果の記録の控えがあるんだ。……見ると、ピークは各ライン6人ずつで1人1日2,500玉くらい目で見てる。半分の1,200玉くらいまで減れば、夕方まで目がもつはずだね。そうなれば助かるよ。ただ、減らすだけじゃ駄目でね。抜き取り検査をしてる私から言わせてもらうと、秀に下の等級が混じる格上げの間違いは、去年で1%くらい。これより悪くなったら意味がない。桃は品種や時期で見た目が変わるから、比べるなら去年の同じ品種、同じ時期ですよ。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「量→1人あたりの量と間違いの割合」のチェインで成功指標（P-02）を確定！曖昧な疲れを、検証できる目標（1人1日2,500玉→1,200玉、格上げ誤り1%以下）と比べ方に落とし込めました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
            card_why_now: {
              playerQuestion:
                'ピークの負担がどこまで減れば「これなら回る」と言えるのか、1人あたりの量と、減らしても落としてはいけない品質の目安を教えてください。',
              requiresFactIds: ['c10_f_daily_volume'],
              dialogue:
                '成功の目安ねえ。選果の記録で見ると、ピークは各ライン6人ずつで1人1日2,500玉くらい目で見てる。半分の1,200玉くらいまで減れば、夕方まで目がもって回りますよ。ただ、秀に下の等級が混じる格上げの間違いは、去年の抜き取り検査で1%くらい。これより悪くなったら意味がない。桃は品種や時期で見た目が変わるから、比べるなら去年の同じ品種、同じ時期ですよ。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '成功の目安が数字に！',
              coachingFeedback:
                '成功の目安を数字で掘り下げて成功指標（P-02）を確定！曖昧な疲れが、検証できる目標（1人1日2,500玉→1,200玉、格上げ誤り1%以下）と比べ方に変わりました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '成功条件チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。ピークの負担は大きいものの、1人あたりの量や、どこまで減れば成功かの目標は、まだ数字で揃っていない、という理解で合っていますか？',
              dialogue:
                'そうだね。2本で1日3万玉くらい流れてくるのは確かだけど、1人で何玉見てるかは記録を見ないと出せないし、どこまで減れば楽になるのかも、まだ線引きしてないね。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              providesFactIds: ['c10_f_daily_volume'],
              cutInText: '現状を言語化！',
              coachingFeedback:
                '数字がまだ揃っていないことを確認でき、量（1日3万玉）の目安も出ました。まだ聞けていないのは1人あたりの量と成功の目標。この整理だけでは確定しません。量が分かっているので、「目的・成功条件を聞く」で成功の目安を、または「数字・頻度を聞く」で1人あたりの量と間違いの割合を確かめて、成功指標を確定しよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c10_t1 から解放）
    {
      id: 'c10_s4',
      speakerId: 'c10_umezu',
      topicLabel: '④ 判定の実態（追加証言）',
      text: '補足するとね、全部の玉を同じように見てるわけじゃないんですよ。迷う玉ってのがあって、それが結局、私ら古い者のところに回ってくる。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c10_t7',
          phrase: '迷う玉ってのがあって、それが結局、私ら古い者のところに回ってくる',
          panelId: 'c10_p_root',
          effectiveCardIds: ['c10_line_flow'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now', 'c10_grade_cost', 'c10_eval_cond'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c10_line_flow: [
              {
                id: 'c10_t7_flow_best',
                utterance:
                  '迷う玉はどんな玉で、どう見分けて、誰のところにどんな順番で回ってくるのか、教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「迷う玉」という言葉を、「どんな玉か」「どう見分けるか」「誰に回るか」に分けて聞いています。ベテランが自分の作業をそのまま説明すればよい質問なので、言葉になっていない目利きの中身が出てきます。',
              },
              {
                id: 'c10_t7_flow_ok',
                utterance: '迷う玉の判定について、日ごろ一番大変だと感じておられるのは、どんなところでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  '一番、ねえ…。数も多いし、夕方は目も疲れるし、間違えたら市場に迷惑もかかるしね。どれが一番とは言いにくいよ。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「一番大変なのは？」は感想を求める聞き方なので、迷う玉がどんな玉で、どう回ってくるのかが出てきませんでした。「どんな玉を、誰が、どの順番で見るか」と、作業の流れに沿って聞くとベストです。',
              },
              {
                id: 'c10_t7_flow_bad',
                utterance:
                  '迷う玉が出るのは、判定の基準があいまいだからではないですか？ まず基準を紙にまとめて見せてください。',
                grade: 'bad',
                dialogueOverride:
                  'あいまい、ねえ…。30年かけて目で覚えてきたことを、紙一枚に書けって言われてもね。そう言われると、もう話す気にならないよ。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：言葉になっていない目利きを「基準があいまい」と決めつけ、ベテランの経験を否定する形になりました。暗黙知を形にするには、まず作業の流れと、どんな玉で迷うのかをそのまま教えてもらい、事実から言葉にしていきましょう。',
              },
            ],
          },
          reactions: {
            c10_eval_cond: {
              playerQuestion:
                '迷う玉がベテランに回ってくるとのことですが、デモのAIはそうした境界の玉まで含めて精度を測っていたのでしょうか？',
              dialogue:
                'デモで撮ったのはきれいな玉ばかりだったように見えたよ。普段のラインじゃ、もっと見分けのつきにくい玉が流れてくるんだけどね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '境界事例への鋭い着眼点です！まず「選果ラインの判定の流れ確認」で、迷う玉が誰にどう回ってくるかの真因（P-01）を確定しよう。',
            },
            c10_grade_cost: {
              playerQuestion:
                '迷う玉の判定を間違えた場合、上の等級にしたときと下の等級にしたときで、どんな影響が出るのでしょうか？',
              dialogue:
                'そりゃ秀と優を取り違えたら市場の信用にも農家さんの手取りにも響くよ。だから夕方に私らのところで迷う玉が山になると、本当に怖いんだ。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '誤判定の重さへの意識は的確です！まず「選果ラインの判定の流れ確認」で、迷う玉が誰にどう回ってくるかの実態（真因 P-01）を確定させよう。',
            },
            c10_line_flow: {
              playerQuestion:
                '迷う玉について、ライン上では誰がどの順番でどう見ているのか、どんな玉で迷うのかも含めて教えてください。',
              dialogue:
                'ほとんどの玉は、誰が見たって同じ等級になるんです。迷うのは、肩の色づきが足りるかどうかとか、軸のまわりの小さな傷とかで、秀か優か決めかねる玉。1割5分くらいかね。若い子はそれを判断しきれなくて、私ら古い3人に回してくる。盆前は3人のところに迷う玉が山になって、夕方には自分でも判定がぶれてるのが分かるんですよ。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '追加証言を逃さず、判定の流れで真因を確定！人数そのものではなく、迷う玉（約15%）の判定がベテラン3人に集中してピークにぶれるという構造（P-01）を押さえられました。',
            },
            card_concrete: {
              playerQuestion:
                '迷う玉は、全体のどのくらいの割合で出てきて、誰のところにどのくらい回ってくるのでしょうか？',
              dialogue:
                '1割5分くらいかね。残りは誰が見ても同じ等級になるんだけど、境目の玉ばかりが私ら古い者のところに溜まるんだよ。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '割合の輪郭（迷う玉は約15%）は掴めました！どんな玉が誰に回って夕方にぶれるのかまで確定させるには、特化カード「選果ラインの判定の流れ確認」を当てよう。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。すべての玉を同じように見ているわけではなく、迷う玉がベテランの皆さんのところに回ってくる、という認識で合っていますか？',
              dialogue: 'そうだね。ただ、どんな玉で迷うのかは、まだちゃんと話してないかもね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '梅津リーダーが話した範囲を正しく言い換えられました。ただ、迷う玉がどんな玉で、どのくらいの割合なのかはまだ聞けていないので、この整理だけでは真因は確定しません。「選果ラインの判定の流れ確認」か「数字・頻度を聞く」で、迷う玉の中身を確かめよう。',
            },
            card_why_now: {
              playerQuestion: '迷う玉の扱いが変わったら、検査員としてはどんな状態が理想でしょうか？',
              dialogue:
                '迷う玉が3人に山になるんじゃなくて、みんなで同じ目で見られるようになればいいね。いまは毎年、古い者が削られていく感じですよ。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場が目指す姿（迷う玉をみんなで同じ目で見る）は見えました。ただ、迷う玉の中身や割合はまだです。「選果ラインの判定の流れ確認」か「数字・頻度を聞く」で確かめよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'その判定を改善するとして、予算と期限はどのくらいを想定されていますか？',
              dialogue: '予算？ それは場長が決めることでしょう。私に聞かれてもね。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：ベテラン検査員がようやく判定の実態を話し始めたところで、決裁権のないお金の話を振ってしまいました。まず「選果ラインの判定の流れ確認」で迷う玉の中身を聞き、予算と期限は場長の導入の話（発言②）で確認しよう。',
            },
            default_miss: {
              playerQuestion: 'その迷う玉について、別の観点から確認させてください。',
              dialogue: '迷う玉が大変なのは確かだけど、その聞き方だと何を話せばいいか分からないね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「迷う玉」という現場の声に、判定の中身と関係のない切り口を当てました。代わりに「選果ラインの判定の流れ確認」か「数字・頻度を聞く」で、どんな玉が誰に回っているのかを聞こう。',
            },
          },
          chainReactions: {
            c10_line_flow: {
              playerQuestion:
                '迷う玉について、ライン上では誰がどの順番でどう見ているのか、どんな玉で迷うのかも含めて教えてください。',
              dialogue:
                'ほとんどの玉は、誰が見たって同じ等級になるんです。迷うのは、肩の色づきが足りるかどうかとか、軸のまわりの小さな傷とかで、秀か優か決めかねる玉。1割5分くらいかね。若い子はそれを判断しきれなくて、私ら古い3人に回してくる。盆前は3人のところに迷う玉が山になって、夕方には自分でも判定がぶれてるのが分かるんですよ。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '判定の流れチェイン！',
              coachingFeedback:
                '完璧な深掘りチェイン確定！人数そのものではなく、迷う玉の判定がベテラン3人に集中してピークにぶれるという真因（P-01）をロックしました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '真因確定チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言②（c10_t2 から解放）
    {
      id: 'c10_s5',
      speakerId: 'c10_umezu',
      topicLabel: '⑤ デモの数字（追加証言）',
      text: 'デモには私も立ち会いましたよ。でも、あれはうちの選果場で撮ったもんじゃない。うちのラインは時間で光の具合が変わるし、桃の色だって品種や時期で違うんだ。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c10_t8',
          phrase: '時間で光の具合が変わる',
          panelId: 'c10_p_eval_mine',
          effectiveCardIds: ['c10_eval_cond'],
          partialCardIds: ['card_concrete', 'card_summarize', 'c10_full_auto'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c10_p_root'],
          },
          unsafeReactions: {
            c10_full_auto: {
              playerQuestion:
                'AIが自動で決める範囲と、検査員が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '…私らが何に困ってるのかも聞かないうちに、もう機械に任せる範囲の話かい。何のための線引きなのかも分からないまま決められても、こっちは身構えるしかないね。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：選果ラインで何が詰まっているのか（真因）を確定する前に線引きを迫ったため、「何のための線引きか」が伝わらず、機械に任せる前提の話を急いだと受け取られて、ベテランの警戒を強めました。「選果ラインの判定の流れ確認」で迷う玉の実態を聞いて真因を確定してから、線引きを提案しよう。',
            },
          },
          reactions: {
            c10_grade_cost: {
              playerQuestion:
                '精度98%とのことですが、残りの2%で等級を間違えたとき、現場や市場にはどんな影響が出るのでしょうか？',
              dialogue:
                'そりゃ秀の箱に下の等級が混じれば大ごとだよ。市場への影響は販売課の長谷部の方が詳しいね。ただ、あの98%って数字自体、うちの選果場とは話が別なんだよ。',
              expression: 'sweating',
              trustDelta: 3,
              additionalPanelUpdates: [{ panelId: 'c10_p_cost_mine', revealTo: 'hinted' }],
              unlockStatementIds: ['c10_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '残り2%の重さに着目して販売課の追加証言⑥を引き出せました！この発言の98%の測り方の前提（LM-01）を確定させるには「精度の測り方の確認」を当てよう。',
            },
            c10_eval_cond: {
              playerQuestion:
                'デモでは、どの品種の桃を、どんな照明で何玉撮って、誰の判定を正解として測っていたのか、教えてください。',
              dialogue:
                'あれはね、ベンダーの試験室で、去年の8月の晩生の一品種から選んだ500玉を、決まった明かりの下で撮ったもんです。等級をつけたのもベンダーの人。うちの選果場は午後になると西日が入って光の具合が変わるし、早生と晩生じゃ色も形も違う。雨の後は表面が濡れてるし、園地によっても色づきが違うんですよ。境目の玉なんか、私らの間でも割れることがあるから、目揃えで決めた基準で見ないと正解も決まらない。うちの桃で、うちの光で、品種が替わるたびに測り直さなきゃ、あの数字は当てにならないね。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '評価条件の地雷を暴いた！',
              coachingFeedback:
                '「数字は条件ごと疑え」の実践！デモの条件と選果ラインの違いを聞き出し、本番の条件ごとに検査員の判定を正解にして測り直さない限り98%は当てにできないという地雷（LM-01）を確定しました。',
            },
            c10_full_auto: {
              playerQuestion:
                '迷う玉がベテランの皆さんに集中していることは分かりました。そのうえで、AIが自動で振り分ける範囲と、検査員が最終判断する範囲は、先に線引きするべきではないでしょうか？',
              dialogue:
                '線引きしてくれるなら、付き合ってもいいよ。迷う玉を私らに回すってことならね。ただ、どこで線を引くかは、デモがどんな桃をどんな明かりで撮ってたのかを聞いてからにしてほしいね。あの数字の出どころを知らないまま線を引いても、うちのラインじゃ当てにならないから。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '線引きには乗ってくれそうだ！',
              coachingFeedback:
                '現場の実態（P-01）を根拠にした線引きの提案は受け止めてもらえました。ただ、線をどこに引くかを決めるには、デモの数字がどんな条件で測られたかという事実がまだ足りません。「精度の測り方の確認」で、品種・照明・正解の決め方を確かめて地雷（LM-01）を確定しよう。',
            },
            card_summarize: {
              playerQuestion:
                '梅津さん、整理させてください。デモは選果場で撮ったものではなく、選果ラインでは時間で光の具合が変わり、品種や時期で桃の色も違う、という認識で合っていますか？',
              speakerId: 'c10_umezu',
              dialogue:
                'その通りだよ。試験室と選果場じゃ、まるで条件が違うからね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '梅津リーダーが話した範囲を正しく言い換えられました。ただ、デモがどんな桃を、どんな条件で、誰の正解で測ったのかはまだ聞けていないので、この整理だけでは地雷は確定しません。「精度の測り方の確認」でデモの条件を確かめよう。',
            },
            card_concrete: {
              playerQuestion: '具体的に、光の具合は1日のうちでいつ頃、どのくらい変わるのでしょうか？',
              dialogue:
                '午後の2時を過ぎると、窓から西日が入ってくるんだよ。同じ桃でも赤みが強く見える。どのくらいかって言われても、数字じゃ言えないけどね。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！時間帯で光が変わることは掴めました。デモがどんな条件で測られたかまで聞くには、「精度の測り方の確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: 'デモの件について確認させてください。',
              dialogue: '光の具合が変わるのは本当だけどね…。何を知りたいのか、もうちょっと言ってくれないと。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：光や品種で見え方が違うというベテランの懸念に、測り方の条件と関係のない切り口を当てました。代わりに「精度の測り方の確認」で、デモがどんな桃をどんな条件で測った数字かを聞こう。',
            },
          },
          chainReactions: {
            c10_eval_cond: {
              playerQuestion:
                'デモでは、どの品種の桃を、どんな照明で何玉撮って、誰の判定を正解として測っていたのか、教えてください。',
              dialogue:
                'あれはね、ベンダーの試験室で、去年の8月の晩生の一品種から選んだ500玉を、決まった明かりの下で撮ったもんです。等級をつけたのもベンダーの人。うちの選果場は午後になると西日が入って光の具合が変わるし、早生と晩生じゃ色も形も違う。境目の玉なんか、私らの間でも割れることがあるから、目揃えで決めた基準で見ないと正解も決まらない。機械を使うなら、うちの桃で、うちの光で、品種が替わるたびに測り直してからにしてくださいよ。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '評価条件チェイン！',
              coachingFeedback:
                '完璧なチェイン！98%が試験室・1品種・固定照明・ベンダーの正解で測った数字で、本番の条件ごとに検査員の判定を正解に測り直す必要があるという地雷（LM-01）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '評価条件チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言③（c10_t3 から解放）
    {
      id: 'c10_s6',
      speakerId: 'c10_hasebe',
      topicLabel: '⑥ 市場との約束（追加証言）',
      text: '営農販売課の長谷部です。等級は、出荷規格で決めた市場との約束事なんです。全部自動と聞くと、間違えたときに産地として誰が市場に説明するのか、気になっています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c10_t9',
          phrase: '間違えたときに産地として誰が市場に説明するのか',
          panelId: 'c10_p_cost_mine',
          effectiveCardIds: ['c10_grade_cost'],
          partialCardIds: ['card_concrete', 'card_summarize', 'c10_full_auto'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c10_p_root'],
          },
          unsafeReactions: {
            c10_full_auto: {
              playerQuestion:
                'AIが自動で決める範囲と、検査員が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引き、ですか…。選果場で何に一番困っているのかもはっきりしないうちに「ここから先は人で」と決められても、何が楽になるのか、市場にどう説明するのかも見えません。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：選果ラインで何が詰まっているのか（真因）を確定する前に線引きを迫ったため、何のための線引きなのかが伝わりませんでした。「選果ラインの判定の流れ確認」で迷う玉の実態を聞いて真因を確定してから、AIが担える範囲を根拠とともに提案しよう。',
            },
          },
          reactions: {
            c10_eval_cond: {
              playerQuestion:
                '全部自動の前提となる精度は、市場に説明できる条件で測られているのでしょうか？',
              dialogue:
                '測り方の細かい条件は私には分かりません。デモに立ち会った梅津さんに確認してください。市場に説明する側として気になるのは、外れたときにどちら向きに外れるかなんです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              additionalPanelUpdates: [{ panelId: 'c10_p_eval_mine', revealTo: 'hinted' }],
              unlockStatementIds: ['c10_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '精度の条件を問うたことで「外れた向きが問題」という輪郭（LM-02）が見えました！測り方の詳細は梅津リーダーに確認し、ここでは「誤判定の影響の確認」で格上げ・格下げそれぞれの影響を確定させよう。',
            },
            c10_grade_cost: {
              playerQuestion:
                '本当は優の桃を秀にしてしまった場合と、秀の桃を優にしてしまった場合とで、市場や生産者さんにはそれぞれどんな影響が出るのか、教えてください。',
              dialogue:
                '向きで全然違います。秀の箱に下の等級が混じると、市場からクレームが来て値引きを求められます。共販ですから、一軒の生産者の話では済まずに、産地の秀がまとめて疑われて値が下がるんです。逆に秀を優に落とせば、その生産者さんの手取りがそのまま減って、部会から苦情が来ます。だから「何%当たるか」だけでは判断できません。迷う玉を上にも下にも勝手に寄せず、検査員に回してもらわないと困ります。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '誤判定の重さを暴いた！',
              coachingFeedback:
                '間違いの向きで影響を受ける相手が違うことを聞き出し、一致率だけでは測れず、迷った玉は検査員に回す必要があるという地雷（LM-02）を確定しました。',
            },
            c10_full_auto: {
              playerQuestion:
                '迷う玉がベテランの方に集中していることは分かりました。そのうえで、迷う玉の判定は、AIが自動で決める範囲と検査員が最終判断する範囲を、先に線引きするべきではないでしょうか？',
              dialogue:
                '線引きの考え方には賛成です。迷う玉を人が決めるなら、市場にも説明しやすくなります。ただ、どこで線を引くべきかは、等級を上に間違えた場合と下に間違えた場合で、誰が困るのかを分けて考えないと決められません。そこはまだ、きちんとお話しできていませんね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '線引きには前向きだ！',
              coachingFeedback:
                '現場の実態（P-01）を根拠にした線引きの提案は受け止めてもらえました。ただ、線をどこに引くかを決めるには、間違いの向きごとに誰がどう困るのかという事実がまだ足りません。「誤判定の影響の確認」で、上の等級・下の等級への間違いの影響を確かめて地雷（LM-02）を確定しよう。',
            },
            card_summarize: {
              playerQuestion:
                '長谷部さん、整理させてください。等級は市場との約束事で、全部自動にしたときに間違えたら、産地として市場に説明する人がいるのか気になっている、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ、どんな間違いがどう重いのかは、もう少し具体的にお話しした方がいいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '長谷部係長が話した範囲を正しく言い換えられました。ただ、上に間違えた場合と下に間違えた場合で誰にどんな影響が出るのかはまだ聞けていないので、この整理だけでは地雷は確定しません。「誤判定の影響の確認」で事実を確かめよう。',
            },
            card_concrete: {
              playerQuestion: '具体的に、市場からのクレームは、シーズン中に何件くらい来ているのでしょうか？',
              dialogue:
                '件数で言えば多くはありません。ただ、1件来ると、その日の秀の箱をまとめて見直すことになりますし、値段の交渉にも響きます。件数だけでは重さが伝わらないんです…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！件数は少なくても1件が重いことは掴めました。どんな間違いが誰にどう響くのかまで聞くには、「誤判定の影響の確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '市場の件について確認させてください。',
              dialogue: '市場に説明する立場なのは確かなんですが…。何をお知りになりたいのか、ちょっと掴みにくいです。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：間違えたときに市場へ誰が説明するのかという販売課の懸念に、間違いの影響と関係のない切り口を当てました。代わりに「誤判定の影響の確認」で、上の等級・下の等級への間違いがそれぞれ誰にどう響くかを聞こう。',
            },
          },
          chainReactions: {
            c10_grade_cost: {
              playerQuestion:
                '本当は優の桃を秀にしてしまった場合と、秀の桃を優にしてしまった場合とで、市場や生産者さんにはそれぞれどんな影響が出るのか、教えてください。',
              dialogue:
                '向きで全然違います。秀の箱に下の等級が混じると、市場からクレームが来て値引きを求められます。共販ですから、産地の秀がまとめて疑われて値が下がるんです。逆に秀を優に落とせば、その生産者さんの手取りがそのまま減って、部会から苦情が来ます。AIを使うなら、迷う玉は上にも下にも寄せずに検査員へ回して、上に間違えた割合と下に間違えた割合を分けて測ってください。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '誤判定の重さチェイン！',
              coachingFeedback:
                '完璧なチェイン！格上げ誤りは市場クレームと共販全体の値下がり、格下げ誤りは生産者の手取り減という、向きで重さが違う地雷（LM-02）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'ops',
                apRefund: 1,
                bonusTrust: 5,
                label: '誤判定の重さチェイン！',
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
          'ここまでで見えてきた選果の実態と前提を一度整理させてください。構想の言葉ではなく、ライン上で実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue:
          'なるほど…ライン上の実態を踏まえて整理してもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c10_kiriyama',
        expression: 'impressed',
        trustDelta: 6,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、場長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c10_mvp_cut',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c10_p_root', 'c10_p_metric', 'c10_p_scope', 'c10_p_eval_mine', 'c10_p_cost_mine'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでの事実を踏まえて、最初の約束を整理させてください。AIに等級を全部決めさせて検査員を半分にするのではなく、第2ライン1本で、誰が見ても同じ玉はAIが振り分けて検査員が抜き取り確認し、迷う玉はAIが旗立てして検査員が等級を決める。格上げ誤りが上限を超えたら全量目視に戻す。最初の2週間はAIの判定を見せずに検査員の判定と並べて記録し、品種が替わるたびに秀への格上げ誤りを測り直す。800万円・約10週間で、第2ラインを担当する検査員1人が1日に見る玉を2,500玉から1,200玉に減らせるか、格上げ誤りを1%以下に保てるかを、昨季の同じ品種・同じ時期と比べて測る。この約束なら全員が合意できませんか？',
        dialogue:
          '……全部をAIに任せるのではなく、振り分けと旗立てから始めるのか。それなら第2ラインの10週間で、検査員の負担がどれだけ減って、市場の信用を落とさずに済んだかを、理事会にも報告できる。これなら進められそうです。',
        speakerId: 'c10_kiriyama',
        expression: 'impressed',
        trustDelta: 8,
        additionalPanelUpdates: [{ panelId: 'c10_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「現実MVP」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！全自動の判定と検査員半減を避け、検査員・販売課・場長の全員が同じ言葉で合意できる最小の約束（BT-01）を鮮やかに切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：解く課題とAIの役割',
      promptQuestion: '選果の何を解決し、AIに何を任せる？',
      options: [
        {
          id: 'c10_opt_app_risky',
          chapterId: 'approach',
          title: 'AIで全玉の等級を自動判定し、検査員を半分にする',
          summary: 'デモ結果どおり、AIがすべての桃の等級を自動で判定し、検査員の配置を半分に減らす案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全玉自動判定アプローチ',
          merit: '理事会に「人手不足をAIで解消する」と大きく打ち出せ、構想のインパクトが強い。',
          assumption: 'デモで出た精度が、選果場の本番でもそのまま出て、検査員の目に頼らずに等級を決められること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '光や品種が替われば判定は外れる！ 秀の箱に下の等級が混じれば、共販の産地全体の値が下がる！',
        },
        {
          id: 'c10_opt_app_acc',
          chapterId: 'approach',
          title: '誰が見ても同じ玉の振り分けだけを、AIに先に任せる',
          summary: '迷いのない玉の振り分けだけをAIで先に小さく導入し、迷う玉は従来どおりベテランに回す案。',
          requiredPanelIds: ['c10_p_root'],
          grade: 'accepted',
          tagline: '明らかな玉の振り分け先行アプローチ',
          merit: '検査員が見る玉の数が減り、ピークの負担を少し軽くできる。',
          assumption: '迷う玉は従来どおりベテラン3人に回り続けても、ピークの負担の偏りが許容されること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c10_opt_app_best',
          chapterId: 'approach',
          title: 'AIは振り分けと迷う玉の旗立てまで。迷う玉は上にも下にも寄せず、検査員が判定する',
          summary:
            'AIが誰が見ても同じ玉を振り分け、迷う玉には旗を立てて検査員へ回す案。検査員が目で見る玉を迷う玉と抜き取りに絞ってベテランの負担を軽くし、迷う玉を上にも下にも勝手に寄せないことで、格上げ誤りと格下げ誤りの両方を防ぐ。',
          requiredPanelIds: ['c10_p_root', 'c10_p_cost_mine'],
          grade: 'best',
          tagline: '振り分け＋旗立ての支援型アプローチ',
          merit: 'ベテランへの集中と、誤判定の重さの両方に効き、販売課も受け入れやすい。',
          assumption: '等級の最終判定は検査員が持つ運用を、場長と販売課が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-02',
          targetObjectionSpeaker: '桐山場長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'gate',
      chapterNumber: 2,
      label: '第2章：自動化の境界線（人が決める範囲）',
      promptQuestion: 'AIにどこまで判定させ、最終判断は誰が持つ？',
      options: [
        {
          id: 'c10_opt_gate_risky',
          chapterId: 'gate',
          title: 'AIが秀・優・良を最終判定し、検査員は抜き取りで確認するだけにする',
          summary: 'AIが全玉の等級を決めて箱詰めへ流し、検査員は抜き取り検査だけを担う案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'AI最終判定アプローチ',
          merit: '検査員の確認待ちがなくなり、選果の処理が最も速くなる。',
          assumption: 'AIの判定の精度が十分に高ければ、迷う玉も含めて人の目を通さずに出荷できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '格上げ誤りは市場クレームと産地全体の値下がりにつながる！ 光や品種の変化で外れても、気づくのは市場からの連絡になる！',
        },
        {
          id: 'c10_opt_gate_acc',
          chapterId: 'gate',
          title: 'AIは規格外品の振り分けまで。秀・優・良の等級は従来どおり検査員が決める',
          summary: '傷や形が明らかに外れた規格外品をAIが除くところまでを任せ、等級の判定は変えない案。',
          requiredPanelIds: ['c10_p_cost_mine'],
          grade: 'accepted',
          tagline: '規格外品の振り分け限定アプローチ',
          merit: '市場の信用を損なうリスクを抑えつつ、検査員の手間を少し減らせる。',
          assumption: '迷う玉がベテランに集中する問題は手つかずでも、ピークの負担が大きく変わらないことが許容されること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-02（誤判定の重さ）',
        },
        {
          id: 'c10_opt_gate_best',
          chapterId: 'gate',
          title: '明らかな玉はAI振り分け＋抜き取り確認、迷う玉は旗立てして検査員が判定。格上げ誤りが上限を超えたら全量目視に戻し、品種ごとに測り直す',
          summary:
            '誰が見ても同じ玉はAIが振り分けて検査員が抜き取りで確認し、迷う玉はAIが旗立てして検査員が等級を決める。秀への格上げ誤りが事前に合意した上限を超えたらAIの振り分けを止めて全量目視に戻し、品種が替わるたびに検査員の判定と照らし合わせて測り直す線引きを、最初に合意する案。',
          requiredPanelIds: ['c10_p_cost_mine', 'c10_p_eval_mine'],
          grade: 'best',
          tagline: '迷う玉の人間判定と測り直し設計アプローチ',
          merit: '誤判定の責任と、条件が変わったときの止め方が明確になり、検査員も販売課も受け入れやすい。',
          assumption: '迷う玉の判定と抜き取り確認を検査員が持つ前提のため、検査員の人数を大きくは減らせないことを理事会が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-02 + LM-01',
          targetObjectionSpeaker: '長谷部係長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 3,
      label: '第3章：対象範囲と検証の枠',
      promptQuestion: 'どこまで広げて、いくらで何週間検証する？',
      options: [
        {
          id: 'c10_opt_scope_risky',
          chapterId: 'scope',
          title: '来シーズンから2本のライン全部に一斉に導入する',
          summary: '構想どおり、2本の選果ラインすべてに来シーズンから同時に導入し、ピークの人手不足を一気に解消する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全ライン一斉導入アプローチ',
          merit: 'うまくいけば初年度から選果場全体に効果が出て、2ライン同時に人手不足を軽減できる。',
          assumption: '品種や光の違いで判定が外れても、シーズン中の限られた期間にすべてのラインで立て直せること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote: '外れたときに選果全体が止まり、ピークの桃が傷む！ 立て直す時間はシーズン中にしかない！',
        },
        {
          id: 'c10_opt_scope_acc',
          chapterId: 'scope',
          title: '初期検証の枠内で第2ラインに絞り、午前中の選果だけで先行検証する',
          summary:
            '理事会が示した予算・期間・ラインの枠は守りつつ、午前中の選果だけに絞って小さく先行検証し、手応えを見てから時間帯を広げる案。',
          requiredPanelIds: ['c10_p_scope'],
          grade: 'accepted',
          tagline: '時間帯限定の先行検証アプローチ',
          merit: '枠を確実に守れ、検証の立ち上げ負担が最も小さく、早く試せる。',
          assumption: '午後の西日や品種の切り替わりの条件は次段階で確かめる前提で、午前中の結果を先行判断材料として理事会が受け入れること。',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期間）',
        },
        {
          id: 'c10_opt_scope_best',
          chapterId: 'scope',
          title: '第2ライン1本・シーズンの約10週間・初期検証の枠内で、撮影の光をそろえ、品種が替わるたびに測り直して検証する',
          summary:
            '第2ライン1本に範囲を絞り、理事会が示した初期検証の予算・期間の枠内で、シーズンを通して検証する。撮影する場所の光をそろえ、早生・中生・晩生と品種が替わるたびに、検査員の判定と照らし合わせて測り直す案。',
          requiredPanelIds: ['c10_p_scope', 'c10_p_eval_mine'],
          grade: 'best',
          tagline: '1ライン・シーズン通し検証アプローチ',
          merit: '外れても選果全体は止まらず、本番の品種と光の条件ごとの数字を、年に一度のシーズンで取りこぼさずに集められる。',
          assumption: '第1ラインへの展開は来年以降になり、その間の人繰りは従来どおりで乗り切ることを、理事会が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: C-01 + LM-01',
          targetObjectionSpeaker: '梅津リーダーの反論に特効！',
        },
      ],
    },
    {
      slotId: 'mvp',
      chapterNumber: 4,
      label: '第4章：最初の約束と成果の測り方',
      promptQuestion: 'どんな約束で始め、何で成功と判断する？',
      options: [
        {
          id: 'c10_opt_mvp_risky',
          chapterId: 'mvp',
          title: '「精度98%・検査員半減」を最初の約束・成功指標に置く',
          summary: '理事会に向けて、デモどおりの精度98%と、来シーズンの検査員半減を約束し、減らした人数で成果を示す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '精度・人数約束アプローチ',
          merit: '理事会に分かりやすく、期待を集めやすい。',
          assumption: 'デモで出た精度が選果場の本番でも同じように出て、人数を減らしても品質を守れること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote: '98%は選果場とは違う条件の数字！ 品種や光が替われば約束は守れず、人を減らした後では戻せない！',
        },
        {
          id: 'c10_opt_mvp_acc',
          chapterId: 'mvp',
          title: '検査員が1日に見る玉の数の削減だけを成功指標に置く',
          summary: 'AIの振り分けで、検査員が1日に目で見る玉の数がどれだけ減ったかを、導入前後で比べて示す案。',
          requiredPanelIds: ['c10_p_metric'],
          grade: 'accepted',
          tagline: '負担削減KPI型',
          merit: '検査員の負担減が数字で見え、効果が分かりやすい。',
          assumption: 'まずは検査員の負担軽減を先行指標とし、格上げ誤りの目標値は次段階で設定することを理事会と販売課が受け入れること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c10_opt_mvp_best',
          chapterId: 'mvp',
          title: '並走記録から始める振り分け＋旗立てのMVPを、見る玉の数と格上げ誤りの二軸で測る',
          summary:
            '最初の2週間はAIの判定を見せずに検査員の判定と並べて記録し、そのうえで振り分けと迷う玉の旗立てを使い始めることを最初の約束とする。ヒアリングで握った目標値に対して、対象ラインを担当する検査員1人が1日に見る玉の数と、秀への格上げ誤りの割合を、昨季の同じ品種・同じ時期と比べて検証期間内に測る案。',
          requiredPanelIds: ['c10_p_breakthrough', 'c10_p_metric'],
          grade: 'best',
          tagline: '並走記録＋二軸効果測定アプローチ',
          merit: '検査員の負担と出荷品質の両面で効果を理事会に説明でき、評価基準を揃えやすい。',
          assumption: '検証期間内にこの水準を実証でき、結果を見てから次の展開を判断することに全員が合意できること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + P-02',
          targetObjectionSpeaker: '桐山場長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c10_syn_support_not_replace',
      requiredOptionIds: ['c10_opt_app_best', 'c10_opt_gate_best'],
      bonusScore: 15,
      label: '振り分け＋旗立て×人の最終判定',
      description: 'AIは振り分けと旗立てまで、等級の最終判定は検査員が持つ。責任の所在まで噛み合った！',
    },
    {
      id: 'c10_syn_small_and_measurable',
      requiredOptionIds: ['c10_opt_scope_best', 'c10_opt_mvp_best'],
      bonusScore: 15,
      label: '1ラインのシーズン検証×測れる約束',
      description: '範囲を第2ライン1本に絞り、負担と品質の二軸で測る。理事会でも堂々と報告できる！',
    },
    {
      id: 'c10_syn_grand_slam',
      requiredOptionIds: ['c10_opt_app_best', 'c10_opt_gate_best', 'c10_opt_scope_best', 'c10_opt_mvp_best'],
      bonusScore: 15,
      label: '精度98%の幻想を超える完全攻略プラン',
      description:
        '課題・境界線・範囲・約束のすべてを、選果場の事実と数字に引き剥がした、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c10_obj1',
      order: 1,
      speakerId: 'c10_kiriyama',
      argument:
        'AIを入れて、結局何がどれだけ良くなるんですか？ 理事会で説明できる具体的な効果と、その測り方を示してください。',
      weaknessHint: '「何がどれだけ良くなるのか」を、数字か、測り方まで決めた進め方で示そう！',
      counterPanelIds: ['c10_p_metric', 'c10_p_breakthrough'],
      requiredEvidenceCount: 1,
      premiseChapters: { mvp: ['best', 'accepted'] },
      successCutIn: '効く場所を事実で示した！',
      successDialogue:
        'なるほど…人を半分にするのではなく、検査員の負担がどれだけ減ったかを測れる形で約束するわけですね。それなら、理事会でも効果を説明できそうです。',
      failDialogue:
        'それでは何がどれだけ良くなるのか見えません。効果の中身と数字がない提案は、理事会には出せませんね。',
      successCoaching:
        '場長が知りたかったのは、構想ではなく「何がどれだけ良くなるのか」です。P-02（検査員が見る玉の数と格上げ誤りの目標）かBT-01（測り方まで決めた現実的MVP）で、効果の大きさと測り方を示せたのが勝因です。',
      failCoaching:
        '場長の懸念は「どれだけ良くなるのか見えない」の一点です。効く場所（真因）を示すだけでは量が答えられません。玉の数や割合で語れる成功指標か、測り方まで決めた進め方を出す必要がありました。まだ数字を聞けていなければ、検査員の負担の話に「数字・頻度を聞く」を当てるところからです。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c10_obj2',
      order: 2,
      speakerId: 'c10_hasebe',
      argument:
        'AIが秀と判定した箱に下の等級が混じって、市場からクレームが来たら、誰が責任を持つんですか？ 産地の値を守れる根拠を示してください。',
      weaknessHint:
        '等級の間違いが誰にどう響くかについて聞けた事実を軸に、「選果で本当に詰まっている点」か「現実的な進め方」を添えて、販売課の不安に答えよう！',
      counterPanelIds: ['c10_p_cost_mine', 'c10_p_root', 'c10_p_breakthrough'],
      mustIncludePanelIds: ['c10_p_cost_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], gate: ['best', 'accepted'] },
      successCutIn: '責任の所在を示した！',
      successDialogue:
        '…間違いの向きで重さが違う以上、迷う玉の判断は検査員に残す前提でAIの役割を絞る。その整理であれば、販売課としても市場に説明できます。',
      partialSuccessDialogue:
        'お話は分かりますが…それだけでは、責任の所在や進め方の面で、まだ不安が残ります。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'それでは、格上げの間違いのリスクに何も答えていません。責任の所在が曖昧なままでは、販売課としてこの提案は認められません。',
      successCoaching:
        '長谷部さんが恐れているのは「秀への格上げ誤りで産地の値が下がること」です。LM-02（誤りの向きで重さが違い、共販全体に響く）を軸に、P-01（詰まりは迷う玉の集中にある）かBT-01（最終判定は検査員の現実的MVP）を揃え、AIを否定せず「責任を人が持つ支援」として語れたのが勝因です。',
      partialCoaching:
        '販売課の不安に応えるには、根拠が2つ必要です。軸になるのは等級の間違いが誰にどう響くかの事実で、そこに選果の詰まりの中心か、人が最終判定する進め方を添えて、「なぜAIを使うのか」と「責任は誰が持つのか」の両方に答えましょう。間違いの重さをまだ確定できていなければ、販売課の長谷部さんに上と下の間違いの影響を聞くところからです。',
      failCoaching:
        '長谷部さんの焦点は「格上げ誤りの責任」です。間違いの向きごとの重さの事実に、選果の詰まりか人が最終判定する進め方を添えて、AIの役割を支援に限る根拠を示す必要がありました。予算や照明の話では、販売課の不安に答えていません。間違いの重さが手元になければ、次は販売課に影響の違いを聞こう。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c10_obj3',
      order: 3,
      speakerId: 'c10_umezu',
      argument:
        '光も品種も毎日みたいに変わるんだ。機械の数字が本番で出る保証はあるんですか？ 私らの仕事が本当に減るんですか？',
      weaknessHint:
        'デモの数字の測り方と選果ラインの条件について聞けた事実を認めたうえで、「検証の枠の小ささ」か「検査員の負担を測る指標」を添えて、現場の不安に答えよう！',
      counterPanelIds: ['c10_p_eval_mine', 'c10_p_scope', 'c10_p_metric'],
      mustIncludePanelIds: ['c10_p_eval_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { scope: ['best'], mvp: ['best', 'accepted'] },
      successCutIn: '現場の不安に応えた！',
      successDialogue:
        '…光や品種で数字が変わると認めたうえで、保証じゃなく、うちの桃で測りながら進めるんだね。それなら、現場も付き合う価値はあるよ。',
      partialSuccessDialogue:
        'その話は分かるけどね…それだけじゃ、私らの仕事が減る保証までは見えないよ。もう一つ、材料を見せてもらわないと。',
      failDialogue:
        'それじゃ、これまでの話と変わらないね。光や品種で見え方が変わる現場の実態に、何も答えてないと思うよ。',
      successCoaching:
        '梅津さんが警戒しているのは、条件の違いを無視した「できる前提の話」です。LM-01（98%は別条件の数字で、本番の条件ごとに測り直す）を認めたうえで、C-01（小さな枠）かP-02（減る負担の測り方）を揃え、保証ではなく「測って確かめる進め方」として語れたのが勝因です。',
      partialCoaching:
        '現場の不安に応えるには、根拠が2つ必要です。軸になるのはデモの数字の測り方と選果ラインの条件の事実で、そこに小さな検証の枠か、減る負担の測り方を添えて、初めて「仕事が減るかを確かめる道筋」になります。評価の条件をまだ確定できていなければ、梅津リーダーにデモの条件を聞くところからです。',
      failCoaching:
        '梅津さんの焦点は「条件が変わるなかで、本当に機械が使えて仕事が減るのか」です。デモの数字の前提の事実に、検証の枠か負担の指標を添えて、保証ではなく検証の道筋を示す必要がありました。真因や市場の話だけでは、ベテランの不安に答えていません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は桐山場長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に理事会向け1枚を！',
      promptDialogue:
        'あの、今週中に理事会向けの1枚サマリーを作ってもらえますか？ 検査員を減らす話をどう説明し直すか、早めに常務と握っておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に理事会向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中でお願いします。……ただ、精度や市場のところ、中身は大丈夫でしょうか。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。理事が気にするのは、何がどれだけ良くなるのかと、市場の信用です。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c10_interrupt_board',
    triggerAfterTurn: 3,
    speakerId: 'c10_kiriyama',
    title: '突発ムチャぶり：理事会の資料に「精度98%・検査員半減」と書きたい',
    promptDialogue:
      '急なんですが、次の理事会の資料に「AIで等級判定を自動化、精度98%、来季は検査員を半分に」と明記しておきたいんです。インパクトが大事なので、大丈夫ですよね？',
    choices: [
      {
        id: 'c10_int_a',
        label: '明記した資料を今夜までに作ると引き受ける',
        utterance: '承知しました。『精度98%・来季は検査員を半分に』と明記した資料を、今夜までに作成します。',
        grade: 'bad',
        replyDialogue: 'ありがとうございます。これで理事会でも強く訴えられそうです。ただ、本当にその通りになるんですよね…？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '条件を確かめていない精度や、人を減らす約束を理事会の資料に明記すると、あとで根拠を問われて崩れます。希望を引き受ける前に、その数字の前提を確認しましょう。',
      },
      {
        id: 'c10_int_b',
        label: '「目標」として小さく書き、根拠の説明は後日にする',
        utterance: 'それでは、『目標』として小さく記載しておきます。根拠の説明は、理事会のあとでご相談させてください。',
        grade: 'ok',
        replyDialogue: 'ああ、目標としてなら体裁は保てますね。ただ、理事から聞かれたら少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '書き方を抑える工夫は悪くありません。ただ、質問されたときに答えられない項目を載せる不安は残ります。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c10_int_c',
        label: '「来季に確かめる範囲」と「検査員が判断する範囲」を分けて示す',
        utterance:
          'インパクトを出すなら、中身が語れる形が強いです。98%を選果場の本番でそのまま出せるかはまだ分からないので、『来季に選果場で確かめる範囲』と『検査員が判断する範囲』を分けて、AIが何をどこまで担うのかを一言添えた形でご提案してもよろしいですか？',
        grade: 'best',
        replyDialogue:
          'なるほど、AIが担う範囲と検査員が判断する範囲が一言あれば、理事にも説明できますね。その整理でお願いします。',
        replyExpression: 'impressed',
        trustDelta: 4,
        apDelta: 1,
        coachingFeedback:
          '相手の「インパクトを出したい」という本音を受け止めつつ、確かめる範囲と責任の線引きとして説明できる形に翻訳できました。大きな数字を、検証できる言葉に直して整理するのが、このケースの核心です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c10_burn_auto_grade',
      triggerMissingPanelIds: ['c10_p_cost_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c10_opt_app_risky', 'c10_opt_gate_risky'],
      ownBackingOnly: true,
      monthsLater: 8,
      title: '秀の箱に下の等級の桃が混じり、市場から産地ごと値を下げられる',
      summary:
        '誤りの向きで重さが違うことを踏まえた検査員の最終判定を設けないまま、秀・優・良の判定をAIに任せた結果、格上げ誤りが市場に届き、共販の産地全体の秀の値が下がった。',
      story:
        '「等級判定はAIで全自動に！」と導入した翌シーズンの盆前。迷う玉をAIが秀に寄せて箱詰めした結果、卸売市場から「秀の箱に優が混じっている」とクレームが入った。共販のため、ほかの生産者の秀まで値引きを求められ、産地の評価が一気に落ちた。慌てて迷う玉を下の等級に寄せると、今度は生産者から「手取りが減った」と苦情が殺到し、販売課は市場と部会の板挟みになった。プロジェクトはシーズン途中で止められた…。',
      lesson:
        '等級判定の自動化の前に、上に間違えた場合と下に間違えた場合で、誰にどんな影響が出るかを確認せよ。聞いていたとしても、提案でAIの最終判定を選べば同じことが起きる。AIは振り分けと旗立てまで、迷う玉は検査員が決める。',
      recommendedCardId: 'c10_grade_cost',
    },
    {
      id: 'c10_burn_eval_promise',
      triggerMissingPanelIds: ['c10_p_eval_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c10_opt_mvp_risky'],
      ownBackingOnly: true,
      monthsLater: 8,
      title: '「精度98%・検査員半減」の約束が、品種の切り替わりで崩れる',
      summary:
        'デモの数字がどんな条件で測られたかを確かめないまま、精度98%と検査員半減を理事会に約束した結果、本番の品種と光の条件で数字が出ず、人を減らした後で立て直せなくなった。',
      story:
        '「精度98%、来季は検査員を半分に」と理事会に約束した翌シーズン。早生の桃が流れ始めると、晩生で測ったデモとは色づきが違い、判定は大きく外れた。午後には西日で赤みが強く映り、優の桃が秀に寄っていく。減らした検査員はもう戻らず、残ったベテランが迷う玉の山を夜まで見ることになった。理事会では「98%はどこへ行ったのか」と問われ、場長は答えられなかった…。',
      lesson:
        '精度の約束や人員削減の前に、その数字がどんな品種・時期・照明で、誰の判定を正解に測られたかを確認せよ。本番の条件ごとに測り直すまでは、数字を約束にしない。',
      recommendedCardId: 'c10_eval_cond',
    },
    {
      id: 'c10_burn_auto_drift',
      triggerMissingPanelIds: ['c10_p_eval_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c10_opt_app_risky', 'c10_opt_gate_risky'],
      monthsLater: 7,
      title: '西日と品種替わりで判定が外れ、ピークの選果ラインが止まる',
      summary:
        '選果ラインの光や品種の違いと、測り直しの手順を織り込まないまま、AIの判定でラインを回した結果、条件が変わるたびに判定が外れ、ピークの選果が止まった。',
      story:
        '「AIが等級を決めるから、検査員は抜き取りだけでいい」と迎えた翌シーズン。早生から中生に切り替わった7月下旬の週から、AIの判定が急に揺れ始めた。午後になると西日で判定がさらにずれ、抜き取りのたびに箱を開け直すことになった。測り直す手順も担当も決めていなかったため、原因が分からないままラインを止めて全量を目で見直し、ピークの桃は荷受け場で傷み始めた…。',
      lesson:
        '判定の自動化の前に、精度をどんな条件で測ったのかと、選果ラインで光や品種がどう変わるのかを確認せよ。条件が変わるたびに測り直す手順と担当を決め、最終判定は検査員に残す。',
      recommendedCardId: 'c10_eval_cond',
    },
    {
      id: 'c10_burn_scope_wide',
      triggerMissingPanelIds: ['c10_p_scope'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c10_opt_scope_risky'],
      monthsLater: 8,
      title: '2本のライン一斉導入で、外れたときに選果全体が止まる',
      summary:
        '対象のラインと期間を絞らずに2本のラインへ一斉に導入した結果、判定が外れたときの逃げ道がなくなり、ピークの選果全体が止まった。',
      story:
        '「2本のラインに一気に！」と導入した翌シーズンの盆前。両方のラインで同じように判定が外れ始めたが、従来どおりに回せるラインが残っていなかった。予算はカメラの設置で使い切り、測り直す時間もシーズン中にしか取れない。秋の理事会では「何がどれだけ良くなったのか」に誰も答えられず、翌年の予算は認められなかった…。',
      lesson:
        '範囲は広げる前に絞れ。予算と期間の枠と、最初に試すラインの数を着手前に合意し、年に一度のシーズンで小さく効果を示してから広げる。',
      recommendedCardId: 'c10_scope_line',
    },
  ],
  /**
   * 仲間集め→決裁バトル（ADR-0008/0014/0015/0018）。
   * 学ばせたい因果1点: 「精度98%・検査員半減」の看板のままでは誰も判子を押せない。AIが担うのは振り分けと迷う玉の旗立て、
   * 等級の最終判定と止める判断は人（検査員・販売課）に残し、本番の条件ごとに測り直す、という境界線を先に検査員と合意すると、
   * 依頼主の場長が人員削減の看板を下ろせ、常務理事は効果の測れる小さな検証に投資できる。
   * - 順番パズル: 場長は検査員リーダー（梅津）の合意が先にないと条件付き止まり（ピークの現場が回るか説明できない）。
   * - 下線の数: 検査員2（外れたときの扱い／迷う玉）・販売課1（格上げ誤り）・場長2（成果の見せ方／範囲）・情報システム課1（測り直し）。
   */
  nemawashi: {
    executiveCharacterId: 'c10_okochi',
    stakeholders: [
      {
        id: 'c10_nm_inspector',
        characterId: 'c10_umezu',
        departmentLabel: '検査員',
        responsibility: '桃の等級を目で決めてきた、30年選手の検査員リーダー',
        openingConcern: '機械が光や品種で外れたら、その尻拭いをするのは結局検査員ではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c10_mh_insp_miss', 'c10_mh_insp_border'],
          nextConcern: {
            statement:
              'うちの光や品種で数字が変わることも、迷う玉が私ら古い者に回ってくることも、私が話したとおりです。機械に何をさせて、私らが何を決めるのか、そこを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c10_nm_inspector_split',
            label: '等級の最終判定は検査員に残し、AIは振り分けと迷う玉の旗立てに限って、本番の条件で測り直す相談をする',
            requiredPanelIds: ['c10_p_root', 'c10_p_eval_mine'],
            alliedDialogue:
              '最初は機械の判定を見ないで並べて記録して、品種が替わるたびに測り直すなら、私らの目を正解にしてくれるってことだね。正解づくりと並べての記録は、検査員で引き受けますよ。',
            conditionalDialogue:
              '迷う玉を私らに回す方向は分かった。ただ、品種が替わったときに測り直すのかどうかが、まだ決まってない。そこが決まるまで、正式に手を貸すのは待たせてもらうよ。',
            holdDialogue:
              'あのデモの数字が、どんな桃をどんな明かりで撮って出たものなのか、まだ確かめ足りないんじゃないですか。それで機械で減らせると言われても、手は貸せないね。',
            endorsement: {
              id: 'c10_en_inspector',
              stakeholderId: 'c10_nm_inspector',
              title: '品種ごとの測り直しを条件に、正解づくりと並べての記録を検査員が担う協力',
              scope:
                '等級の最終判定を検査員に残し、最初の2週間はAIの判定を見ずに並べて記録する範囲で、目揃えの基準による正解づくりと記録を検査員が担う',
              condition: '品種が替わるたびに測り直すこと（最初に一度測るだけなら、検査員は様子見）',
            },
            coachingOnAllied:
              '検査員が一番恐れていた「機械の尻拭い」と「目利きの否定」に先回りし、検査員の判定を正解にして測り直す形を示したため、一度で味方になった。',
            coachingOnConditional:
              '線引きは伝わったが、品種が替わるたびに測り直す約束まで示せず、様子見に留まった。',
            coachingOnHold:
              'ライン上で迷う玉が誰に回っているか（判定の流れ）と、デモの数字がどんな条件で測られたかを聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            '機械が等級を決めるって聞きましたよ。うちの光や品種で外れたら、その尻拭いをするのは結局私ら検査員でしょう。それに、迷う玉の見方なんて、口で言えるもんじゃないんですよ。',
          hooks: [
            {
              id: 'c10_mh_insp_miss',
              topic: '機械が外れたときの扱い',
              text: 'うちの光や品種で外れたら',
              fitCardIds: ['c10_p_eval_mine'],
              missReaction: 'いや、私が聞いてるのは、うちの光や品種で機械が外れたらどうするのか、だよ。その話じゃ見えないね。',
              missCoaching:
                '検査員が気にしているのは、選果場の条件で機械が外れたときに、誰がどう気づいて尻拭いするのか。今のカードは、その不安に触れていない。',
              followUp:
                '決めるのが私らなのは分かりました。ただ、迷う玉が古い3人に集まるのはどうするんです？',
              followUpCoaching:
                '機械が外れたときの不安には答えられた。でも相手は、迷う玉の扱いをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c10_mh_insp_border',
              topic: '迷う玉の扱い',
              text: '迷う玉の見方なんて',
              fitCardIds: ['c10_p_root', 'c10_p_breakthrough'],
              missReaction: 'それより、迷う玉をどうするのかを聞きたいんだよ。その話じゃ、私らの目がどう扱われるのか見えないね。',
              missCoaching:
                '検査員が気にしているのは、言葉にしにくい迷う玉の見方が、機械にどう扱われるのか。今のカードでは、迷う玉の行き先が見えない。',
              followUp:
                '迷う玉は私らに回すってことなら、目利きを取り上げられるわけじゃないね。ただ、うちの光や品種で機械が外れたとき、どうやって気づくんです？',
              followUpCoaching:
                '迷う玉の扱いの不安には答えられた。でも相手は、選果場の条件で機械が外れたときのことをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: '線引きと迷う玉の扱いは分かりました。それを現場で回す段取りを聞かせてください。',
          allyBenefit: '正解づくりと並走記録を担う',
          voice: 'plain',
          choices: [
            {
              id: 'c10_mc_insp_best',
              label:
                '最終判定は検査員に残します。最初の2週間はAIの結果を伏せて皆さんの判定と並べて記録し、品種が替わるたびに測り直して、AIは振り分けと旗立てに限ります。',
              agreementClause:
                'AIは誰が見ても同じ玉の振り分けと、迷う玉への旗立てまで。等級の最終判定は検査員が持つ。最初の2週間はAIの判定を見せずに検査員の判定と並べて記録し、品種が替わるたびに測り直す。',
              articleTitle: '判定の線引きと測り直し',
              quality: 'best',
              reply:
                '最初は機械の判定を見ないで並べて記録して、品種が替わるたびに測り直すなら、私らの目を正解にしてくれるってことだね。正解づくりと並べての記録は、検査員で引き受けますよ。',
              coaching: '',
            },
            {
              id: 'c10_mc_insp_ok',
              label:
                'AIは振り分けと旗立てに限り、等級は検査員が決めます。導入の最初に、手元の品種で一度だけ皆さんの判定と照らし合わせ、そのあとはシーズンを通して同じ設定で回します。',
              agreementClause:
                'AIは振り分けと迷う玉の旗立てまで。等級の最終判定は検査員が持つ。測り直しは導入の最初に一度だけ（品種が替わったときの測り直しは未合意）。',
              articleTitle: '判定の線引きと測り直し',
              quality: 'ok',
              reply:
                '一度だけかい。早生で測った数字のまま晩生を見ることになるよ。品種が替われば色も形も違うんだ。替わるたびに測り直すと決まるまで、正式に手を貸すのは待たせてもらうよ。',
              coaching:
                '線引きは良いが、測り直しを最初の一度に限っている。桃は早生・中生・晩生と品種が替わり、見た目が変わる。品種が替わるたびに検査員の判定と照らし合わせて測り直さないと、外れに気づけない。',
            },
            {
              id: 'c10_mc_insp_bad',
              label:
                'ピークの人手不足に間に合わせるため、初日から等級判定をAIに任せ、検査員の皆さんには抜き取りで確認してもらいます。外れが見つかった箱は、そのつど直します。',
              quality: 'bad',
              reply:
                'それが嫌だって言ってるんですよ。光も品種も変わるのに、機械に決めさせて、私らは後から箱を開けて尻拭いかい。この話はいったん保留だね。',
              coaching:
                '選果場の光や品種で判定は外れる。AIに最終判定をさせて検査員を抜き取りに回すと、外れに気づくのは後からで、尻拭いが検査員に残る。AIは振り分けと旗立てまで、最終判定は検査員、を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c10_p_eval_mine',
          promptLabel: 'デモの条件と、選果ラインの光や品種の違いを、梅津リーダーにもう一度確認する',
          recoveryDialogue:
            '……デモはベンダーの試験室で、去年の8月の晩生の一品種から選んだ500玉を、決まった明かりで撮ったもんです。等級をつけたのもベンダーの人。うちは午後に西日が入るし、早生と晩生じゃ色も形も違う。うちの桃で、品種が替わるたびに測り直さなきゃ、あの数字は当てにならないね。',
          coaching:
            '評価の前提は、デモに立ち会った梅津リーダーに確認すれば確かめられる。予備の1手で、98%が選果場とは別の条件の数字であることを確定した。',
        },
      },
      {
        id: 'c10_nm_sales',
        characterId: 'c10_hasebe',
        departmentLabel: '営農販売課',
        responsibility: '卸売市場との約束と、生産者の手取りの間に立つ出荷の窓口',
        openingConcern: 'AIが秀と判定した箱に下の等級が混じれば、共販の産地全体の値が下がる。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c10_mh_sales_upgrade'],
          nextConcern: {
            statement:
              '上に間違えれば産地全体の値に響き、下に間違えれば生産者さんの手取りが減ることは、私がお話ししたとおりです。AIが迷ったときや外れたときの扱いを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c10_nm_sales_guard',
            label: '迷う玉は検査員に回し、格上げ誤りの上限と止める基準を決める相談をする',
            requiredPanelIds: ['c10_p_cost_mine'],
            alliedDialogue:
              '迷う玉を上にも下にも寄せず、格上げの間違いに上限と止める基準があるなら、市場にも部会にも説明できます。市場への説明と、止めるかどうかの判断は、販売課で引き受けます。',
            conditionalDialogue:
              '迷う玉を検査員に回す方向は分かります。ただ、格上げの間違いをどう測って、どこで止めるのかが、まだ決まっていません。そこが決まるまで、正式な協力は待たせてください。',
            holdDialogue:
              '等級を間違えたときに、市場や生産者さんに何が起きるのかも確かめずに、AIで判定を、と言われても困ります。',
            endorsement: {
              id: 'c10_en_sales',
              stakeholderId: 'c10_nm_sales',
              title: '格上げ誤りの上限と止める基準を条件に、市場への説明を販売課が担う協力',
              scope:
                '迷う玉は検査員が決め、秀への格上げ誤りを品種ごとに測る範囲で、市場への説明と、上限を超えたときに止める判断を販売課が担う',
              condition: '格上げ誤りの上限と、超えたときに止める基準を先に決めること（一致率だけで見るなら様子見）',
            },
            coachingOnAllied:
              '販売課が一番恐れていた「格上げ誤りで産地の値が下がる」に先回りし、迷う玉を検査員に回して止める基準まで示したため、一度で味方になった。',
            coachingOnConditional:
              '方向は伝わったが、格上げ誤りの測り方と止める基準まで約束できず、条件付きの協力に留まった。',
            coachingOnHold: '等級を上に間違えた場合と下に間違えた場合で、誰にどんな影響が出るかを聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            '等級は出荷規格で決めた市場との約束事です。AIが秀と判定した箱に、下の等級の桃が混じっていたらどうなるか。共販ですから、一軒の生産者さんの話では済みません。',
          hooks: [
            {
              id: 'c10_mh_sales_upgrade',
              topic: '秀への格上げ誤り',
              text: '下の等級の桃が混じっていたら',
              fitCardIds: ['c10_p_cost_mine'],
              missReaction: 'いえ、私が伺っているのは、秀に下の等級が混じったときに、産地がどうなるかです。そのお話では見えません。',
              missCoaching:
                '販売課が気にしているのは、秀への格上げ誤りが市場と共販の産地全体にどう響くか。今のカードは、その重さに触れていない。',
            },
          ],
          hitReaction: '秀の箱に下が混じる損失と、秀を落とす損失の両方が分かったようですね。では、AIが迷った玉や、外れたときの扱いはどうしますか。',
          allyBenefit: '市場への説明と止める判断を担う',
          choices: [
            {
              id: 'c10_mc_sales_best',
              label:
                '秀への格上げ誤りは抜き取りで品種ごとに測り、昨季の水準を超えたらAIの振り分けを止めます。迷った玉は上にも下にも寄せず検査員へ回します。',
              agreementClause:
                'AIが迷った玉は上にも下にも寄せず、検査員に回す。秀への格上げ誤りは抜き取りで品種ごとに測り、昨季の水準を超えたらAIの振り分けを止めて検査員だけの選果に戻す。',
              articleTitle: '誤判定の扱いと止める基準',
              quality: 'best',
              reply:
                '迷う玉を上にも下にも寄せず、格上げの間違いに上限と止める基準があるなら、市場にも部会にも説明できます。市場への説明と、止めるかどうかの判断は、販売課で引き受けます。',
              coaching: '',
            },
            {
              id: 'c10_mc_sales_ok',
              label:
                '検証の合格ラインは、検査員の判定との一致率98%以上にします。ベンダーのデモと同じ数字なので、理事会にも市場にも説明がつきやすく、検証の段取りも組みやすいです。',
              agreementClause:
                '検証の合格ラインは、検査員の判定との一致率98%以上とする（格上げ・格下げの向き別の測り方と止める基準は未合意）。',
              articleTitle: '誤判定の扱いと止める基準',
              quality: 'ok',
              reply:
                '数字で決めていただけるのはありがたいです。ただ、一致率では、外れた2%が秀に寄ったのか、下に寄ったのかが分かりません。市場に響くのは上への間違いなんです。向きを分けて測ると決まるまで、様子見にさせてください。',
              coaching:
                '合格ラインを決めるのは良いが、一致率は間違いの向きを区別しない。格上げ誤りは市場と共販全体に、格下げ誤りは生産者の手取りに響く。向き別に測り、上限と止める基準を決める。',
            },
            {
              id: 'c10_mc_sales_bad',
              label:
                '安全のため、AIが迷った玉は全部ひとつ下の等級に落として出荷します。これなら秀への格上げ誤りは起きず、市場にも迷惑がかかりません。手取りへの影響は、あとで部会に説明します。',
              quality: 'bad',
              reply:
                '格上げは防げても、それでは生産者さんの手取りが減ります。本当は秀の桃を優で売れば、部会に説明がつきません。下げるのも重い話なんです。この話はいったん保留にします。',
              coaching:
                '迷う玉を一律に下げれば格上げ誤りは防げるが、格下げ誤りで生産者の手取りが減る。等級の間違いはどちら向きも重い。迷う玉は上にも下にも寄せずに検査員へ回し、格上げ誤りに上限を決める案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c10_p_cost_mine',
          promptLabel: '等級を上と下に間違えたときの影響を、長谷部係長にもう一度確認する',
          recoveryDialogue:
            '秀の箱に下の等級が混じると、市場からクレームが来て値引きを求められます。共販ですから、産地の秀がまとめて疑われるんです。逆に秀を優に落とせば、その生産者さんの手取りが減って、部会から苦情が来ます。だから一致率だけでは判断できません。',
          coaching:
            '誤判定の重さは、市場と生産者の間に立つ販売課に追加確認すれば確かめられる。予備の1手で、間違いの向きで影響を受ける相手が違うことを確定した。',
        },
      },
      {
        id: 'c10_nm_sponsor',
        characterId: 'c10_kiriyama',
        departmentLabel: '選果場長',
        responsibility: '相談の依頼主。理事会に「精度98%・検査員半減」の構想を出してしまっている',
        openingConcern: '検査員を半分に、を下ろしたら、理事会で何を成果として見せればいいのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c10_mh_sponsor_scope'],
          nextConcern: {
            statement:
              '来シーズンは第2ラインの1本から、という範囲は、先日お話ししたとおりで、私も腹を決めました。残るのは中身です。理事会に何を成果として見せればいいんですか。',
            hooks: [{ id: 'c10_mh_sponsor_result', text: '何を成果として見せれば' }],
            hitReaction:
              '数字がそろえば、理事会でも話ができそうです。では、来シーズンは何をどこまでやって、何を成果として見せますか？',
          },
        },
        approaches: [
          {
            id: 'c10_nm_sponsor_reframe',
            label: '検査員半減の看板を下ろし、第2ラインの検証と効果の測り方で理事会に臨む相談をする',
            requiredPanelIds: ['c10_p_metric', 'c10_p_scope'],
            preferredPriorAllyIds: ['c10_nm_inspector'],
            alliedDialogue:
              'それなら、検査員を半分に、の看板を下ろしても、理事会に何がどれだけ減ったかを報告できます。梅津たちも新しいやり方で了解しているなら、私から理事会に説明します。',
            conditionalDialogue:
              '数字と範囲の話は分かりました。ただ、検査員の梅津たちが納得していないのに新しいやり方に切り替えると、ピークの現場は回るのかと理事会で突っ込まれます。梅津の了解が取れたら、正式に乗ります。',
            holdDialogue:
              '成果の数字と、どこまでの範囲でやるのか。その両方の裏付けがそろわないまま、看板だけ下ろせと言われても、理事会には出られません。',
            endorsement: {
              id: 'c10_en_sponsor',
              stakeholderId: 'c10_nm_sponsor',
              title: '検査員の了解と比べ方がそろえば、看板を下ろして第2ラインの検証を理事会に説明する協力',
              scope:
                '検査員が新しい線引きに了解し、成果を昨季の同じ品種・同じ時期と比べて示せる範囲で、検査員半減の看板を取り下げ、第2ラインの検証の結果を場長が理事会に報告する',
              condition: '検査員（梅津）の了解が先にあること、成果を人の都合で動かない比べ方で示すこと',
            },
            coachingOnAllied:
              '先に検査員の合意を取ってから相談したので、場長はピークの現場を心配せずに看板を下ろせた。成果の数字と範囲も示せたため、一度で味方になった。',
            coachingOnConditional:
              '場長は、検査員の合意がないまま人員の看板を下ろせない。先に検査員と線引きを合意してから相談すれば、一度で全面協力を得られる。',
            coachingOnHold:
              '理事会に見せる成果の数字（検査員が見る玉の数や格上げ誤り）と、初期検証の予算・期間・範囲を聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            '検査員を半分に、を下ろすとなると、理事会に何を成果として見せればいいんですか。来シーズンから2本のラインに入れると言ってしまっているんです。',
          hooks: [
            {
              id: 'c10_mh_sponsor_result',
              topic: '理事会に見せる成果',
              text: '何を成果として見せれば',
              fitCardIds: ['c10_p_metric', 'c10_p_breakthrough'],
              acknowledgementByCardId: {
                c10_p_breakthrough:
                  'その形なら理事会に出せそうです。では、梅津たち現場や理事会と、どういう条件で進めますか。',
              },
              missReaction: 'いえ、私が困っているのは、理事会に出す成果の中身です。それでは、何がどれだけ良くなるのかが言えません。',
              missCoaching: '場長が気にしているのは、理事会に何を成果として出すか。今のカードでは、何がどれだけ良くなるかが言えない。',
              followUp:
                '数字で見せられるなら、理事会にも出せそうです。ただ、いくらの枠でやるのかも理事会で聞かれます。',
              followUpCoaching:
                '成果の数字の不安には答えられた。でも場長は、どこまでの範囲でやるかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c10_mh_sponsor_scope',
              topic: '取り組む範囲',
              text: '来シーズンから2本のラインに入れる',
              fitCardIds: ['c10_p_scope'],
              missReaction: 'それより、範囲の話なんです。2本のラインに、と言ってしまったものを、どこまで絞れるのかを聞きたいんです。',
              missCoaching:
                '場長が気にしているのは、2本のラインに、と言ってしまった範囲をどこまで絞れるか。今のカードは、範囲の話になっていない。',
              followUp:
                '範囲を絞れば、外れたときに選果全体が止まらずに済みそうですね。ただ、看板を下ろした分、理事会に何を成果として見せればいいのか。そこがまだ見えないんです。',
              followUpCoaching:
                '範囲の不安には答えられた。でも場長は、理事会に見せる成果の中身をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: '数字と範囲がそろえば、理事会でも話ができそうです。では、来シーズンは何をどこまでやって、何を成果として見せますか？',
          allyBenefit: '看板を下ろして理事会に説明する',
          choices: [
            {
              id: 'c10_mc_sponsor_best',
              label:
                '理事会には、第2ラインを担当する検査員1人が1日に見る玉の数と、秀への格上げ誤りの割合で示します。第2ライン1本・約10週間の検証で、昨季の同じ品種・同じ時期と比べます。',
              agreementClause:
                '第2ライン1本で約10週間検証する。成果は第2ラインを担当する検査員1人が1日に見る玉の数と、秀への格上げ誤りの割合で示し、昨季の同じ品種・同じ時期の実績と比べる。検査員の人数は、その年の人の集まり方で動くため成果にしない。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'best',
              reply:
                'それなら、検査員を半分に、の看板を下ろしても、理事会に何がどれだけ減ったかを報告できます。梅津たちも新しいやり方で了解しているなら、私から理事会に説明します。',
              coaching: '',
            },
            {
              id: 'c10_mc_sponsor_ok',
              label:
                '第2ライン1本で約10週間検証し、成果はピーク時に検査員を何人減らせたかで示します。理事会が一番気にしている、人の数で語れますし、来季の人集めの目安にもなります。',
              agreementClause:
                '第2ライン1本で約10週間検証する。成果はピーク時に減らせた検査員の人数で示す（人の集まり方で動き、AIの効果と切り分けられない比べ方は未解決）。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'ok',
              reply:
                '人数は分かりやすいんですが、来年何人集まるかは、AIと関係なく決まってしまいます。人が集まらなかった年に減ったように見えても、効果とは言えません。何と比べるのかが決まるまで、様子見にさせてください。',
              coaching:
                '範囲の絞り方は良いが、検査員の人数は、その年に何人集まるかで動き、AIの効果と切り分けられない。AIで変えられるのは、1人が見る玉の数と、格上げ誤りの割合。それを昨季の同じ品種・同じ時期と比べる。',
            },
            {
              id: 'c10_mc_sponsor_bad',
              label:
                '来シーズンから2本のラインすべてに入れ、精度98%と検査員半減を目標に掲げます。打ち出した看板を守れるので、理事会への説明を変えずに済み、予算の話も当初の計画のまま進められます。',
              quality: 'bad',
              reply:
                'それは私が最初に描いていた形ですが、ここまで伺って、それで押し切れるとは思えません。光や品種で外れたときのことも、市場のことも、理事会で聞かれたら答えられません。この話はいったん保留にします。',
              coaching:
                '2本のラインに一度に入れると、外れたときに選果全体が止まり、98%は選果場の条件の数字ではない。看板を守る案は、依頼主を理事会で守れない。範囲を絞り、AIで動かせる数字で測る約束を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c10_p_scope',
          promptLabel: '初期検証の予算と期間、最初に試すラインの範囲を、桐山場長にもう一度確認する',
          recoveryDialogue:
            '理事会から内々に示されている初期検証の枠は、予算800万円で、来シーズンの7月上旬から9月上旬までの約10週間です。桃はシーズン中しか撮れませんから。範囲は第2ライン1本に絞るつもりです。2本とも入れて外れたら、選果全体が止まってしまいますから。',
          coaching:
            '初期検証の枠と範囲は、枠を握る場長に追加確認すれば確定できる。第2ライン1本・800万円・約10週間という枠が、成果を測る土台になる。',
        },
      },
      {
        // ADR-0018: 入れたあとの測り直しと設備は、選果場の中だけでは約束できない。仲間集めで初めて会う相手
        id: 'c10_nm_system',
        characterId: 'c10_makabe',
        departmentLabel: '情報システム課',
        responsibility: '組合の情報システムと、選果場の設備との連携を担う実務の責任者',
        openingConcern: 'カメラを付けたあと、誰がいつ測り直すのか決まっていないなら、引き受けられない。',
        continuity: { settledHookIds: [], newMember: true },
        approaches: [
          {
            id: 'c10_nm_system_recheck',
            label: '撮影の条件をそろえ、品種が替わるたびの測り直しの担当を決める相談をする',
            requiredPanelIds: ['c10_p_eval_mine'],
            alliedDialogue:
              '撮る場所の光をそろえて、品種が替わるたびに検査員の判定と照らし合わせる、担当も決まっている。それなら、カメラと照明の保守と記録の仕組みは、情報システム課で引き受けます。',
            conditionalDialogue:
              '測り直す方向は分かります。ただ、撮る条件をどうそろえて、誰がいつ測り直すのかが、まだ決まっていません。そこが決まるまで、正式なお約束は待たせてください。',
            holdDialogue: 'デモがどんな条件で測られたのか、選果場の光や品種がどう違うのか、まだ見ていただけていないようです。それではお約束できません。',
            endorsement: {
              id: 'c10_en_system',
              stakeholderId: 'c10_nm_system',
              title: '撮影の条件をそろえ、品種ごとの測り直しの仕組みを情報システム課が担う協力',
              scope: '第2ラインの撮影の光をそろえ、品種が替わるたびの測り直しと記録の仕組みを、情報システム課が検査員リーダーと担う',
            },
            coachingOnAllied:
              'デモの数字の前提と選果場の条件を押さえたうえで、測り直しの担当まで示して相談したため、情報システム課が一度で協力を約束した。',
            coachingOnConditional: '話は通じたが、撮る条件のそろえ方や測り直しの担当まで示せず、条件付きの協力に留まった。',
            coachingOnHold: '聞き込みで、デモの数字がどんな条件で測られ、選果場の光や品種がどう違うのかを押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            'カメラを付けて終わり、では済みません。選果場は午後に西日が入りますし、品種も途中で替わります。入れたあと、誰がいつ測り直すのか決まっていないなら、情報システム課としては引き受けられません。',
          hooks: [
            {
              id: 'c10_mh_sys_recheck',
              topic: '入れたあとの測り直し',
              text: '誰がいつ測り直すのか',
              fitCardIds: ['c10_p_eval_mine', 'c10_p_breakthrough'],
              missReaction: 'いえ、私が伺いたいのは、入れたあとに誰がいつ測り直すのか、です。',
              missCoaching:
                '情報システム課が気にしているのは、カメラを付けたあとの測り直しを誰がいつやるのか。今のカードは、その心配に触れていない。',
            },
          ],
          hitReaction: '測り直す前提で考えてくださっているんですね。では、撮る条件と測り直しは、具体的にどうしますか？',
          allyBenefit: '撮影条件と測り直しの仕組みを担う',
          choices: [
            {
              id: 'c10_mc_sys_best',
              label:
                '第2ラインの撮る場所に遮光幕と照明を付けて光をそろえ、品種が替わるたびに検査員の判定と照らし合わせて測り直します。担当は情報システム課と検査員リーダー。',
              agreementClause:
                '第2ラインの撮る場所に遮光幕と照明を付けて光をそろえる。品種が替わるたびに、検査員が判定した玉と照らし合わせて測り直し、情報システム課と検査員リーダーが担当する。',
              articleTitle: '撮影の条件と測り直し',
              quality: 'best',
              reply:
                '撮る場所の光をそろえて、品種が替わるたびに検査員の判定と照らし合わせる、担当も決まっている。それなら、カメラと照明の保守と記録の仕組みは、情報システム課で引き受けます。',
              coaching: '',
            },
            {
              id: 'c10_mc_sys_ok',
              label:
                '照明は今のままで撮影し、測り直しはシーズンが終わってから、ベンダーにまとめて依頼します。その分、シーズン中の現場の運用は止めずに済みます。',
              agreementClause: '照明は今のまま。測り直しはシーズン後にベンダーへまとめて頼む（シーズン中の測り直しと担当は未定）。',
              articleTitle: '撮影の条件と測り直し',
              quality: 'ok',
              reply:
                'ベンダーに頼めるのは助かります。ただ、シーズンが終わってから測っても、外れていたことに気づくのが遅すぎます。品種は途中で替わるんです。シーズン中に誰が測るのかが決まるまで、正式なお約束は待たせてください。',
              coaching:
                '測り直しを決めたのは良いが、シーズン後では外れに気づくのが遅い。桃はシーズン中に品種が替わり、午後には光も変わる。撮る条件をそろえ、品種が替わるたびにシーズン中に測り直す担当を決める。',
            },
            {
              id: 'c10_mc_sys_bad',
              label:
                '撮影の設定はベンダー標準のまま稼働を始め、外れが目立つ品種や時間帯が出たら、そのとき光や設定を調整して直します。まず動かして、現場の声を集めながら詰めます。',
              quality: 'bad',
              reply:
                '外れてから直す、ですか。外れたと気づく仕組みも決めずに、それは約束できません。気づかないまま出荷した箱は戻せないんです。この話はお受けできません。',
              coaching:
                '条件が変わるとAIは黙って外れ、外れてから直す方針では気づくのが出荷後になる。照明をそろえ、品種が替わるたびに検査員の判定と照らし合わせて測り直す案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c10_p_eval_mine',
          promptLabel: 'デモの条件と、選果場の撮影の条件の違いを聞き直す',
          recoveryDialogue:
            '報告書には条件が書いていなかったので、ベンダーに問い合わせて確かめました。デモは試験室の決まった照明で、晩生の一品種を500玉撮って、ベンダーの担当者がつけた等級を正解にしています。選果場は午後に西日が入りますし、品種も替わります。この数字のまま、選果場で同じ結果が出るとは言えません。',
          coaching: 'デモの条件は、ベンダーに照会できる情報システム課に追加確認すれば確かめられる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c10_eq1',
        order: 1,
        theme: 'investment',
        questionText: '大河内常務理事「検査員を半分にできないなら、AIのどこに金を出すんだ。それで何がどれだけ良くなる？」',
        meeting: {
          statement: '検査員を半分にできないなら、AIのどこに金を出すんだ。それで何がどれだけ良くなるのか、聞かせてくれ。',
          hooks: [
            {
              id: 'c10_mh_eq1_where',
              topic: '投資する場所',
              text: 'AIのどこに金を出す',
              fitCardIds: ['c10_p_root', 'c10_p_breakthrough'],
              missReaction: 'いや、聞きたいのは投資する場所だ。選果のどの作業に金を出すのかを言ってくれ。',
              missCoaching: '常務理事が知りたいのは、選果のどの作業に金を出すのか。今のカードでは、投資する場所が見えない。',
            },
            {
              id: 'c10_mh_eq1_effect',
              topic: '何がどれだけ良くなるか',
              text: '何がどれだけ良くなる',
              fitCardIds: ['c10_p_metric', 'c10_p_breakthrough'],
              missReaction: 'そうではない。何がどれだけ減るのか、数字で聞きたいんだ。',
              missCoaching: '常務理事が知りたいのは、何がどれだけ減るのか。今のカードでは、効果の大きさが分からない。',
            },
          ],
          hitReaction: 'ふむ…選果の実態と数字で語れるようだな。では、どう投資する？',
          blockerStakeholderId: 'c10_nm_sponsor',
          interjection: '桐山場長「常務、お待ちください！来季の成果の見せ方は、まだ私の中で固まっていません！」',
          interjectionCoaching:
            '依頼主の桐山場長が、まだ味方になっていない。会議の前に、成果の数字と範囲を場長と合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '大河内常務理事「数字は分かった。だが、検査員を半分にするという話はどうする。理事会でそれを下ろして、説明がつくのか？」',
            assistLine:
              '桐山場長「常務、人を減らす話は私が下ろします。第2ラインで、検査員が1日に見る玉の数と、秀への格上げ誤りを、昨季と比べて私から報告します。」',
            noAssistCoaching:
              '味方の桐山場長がいないため、看板を下ろす説明を自力でするしかない。先に検査員の合意を取ってから場長と成果の測り方を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c10_eq1_best',
            label:
              '効果は検査員1人が1日に見る玉の数と、秀への格上げ誤りの割合で示します。投資先は、迷う玉がベテランに集中している振り分けと旗立てに絞ります。',
            summary: '投資先を振り分けと旗立てに絞り、検査員の負担と格上げ誤りの二つで効果を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c10_p_root', 'c10_p_metric', 'c10_p_breakthrough'],
            synergyEndorsementIds: ['c10_en_sponsor'],
            agreementClause:
              '投資は誰が見ても同じ玉の振り分けと、迷う玉の旗立てに絞る。効果は検査員1人が1日に見る玉の数と、秀への格上げ誤りの割合で示し、昨季の同じ品種・同じ時期と比べる。',
            articleTitle: '投資先と効果の測り方',
            comboDialogue:
              '【助け舟アシスト】桐山場長「人を減らす看板は私が下ろします。何がどれだけ減ったかを、私が理事会に報告します。」',
            comboAllyCharacterId: 'c10_kiriyama',
            passDialogue:
              '大河内常務理事「ベテランに偏っている所に絞って、負担と、市場の信用の両方で測るのか。人の集まり具合のせいにも手柄にもしない数字だな。そこに出そう。」',
            partialDialogue:
              '大河内常務理事「方向は分かる。だが、看板を下ろす説明と、それを支える体制がそろったとは言えん。まず検証の数字で確かめさせてもらう。」',
            failDialogue: '大河内常務理事「どこに出して何が減るのかも言えずに、金は出せん。出直してこい。」',
            coaching:
              '投資の理由は、迷う玉がベテランに集中しているという真因で裏付ける。成果は、その年の人の集まり方で動く人数ではなく、検査員1人が見る玉の数と、格上げ誤りの割合で示す。依頼主の場長が看板を下ろす役を引き受けてくれると、決裁者は安心して判子を押せる。',
          },
          {
            id: 'c10_eq1_flawed',
            label:
              'まず検査員の負担が確実に減る振り分けから投資し、効果は1日に見る玉の数で示します。格上げ誤りは、市場から問題が出てから測ります。',
            summary: '振り分けに投資し、負担の数字だけで効果を示す（格上げ誤りは後回し）。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c10_p_root', 'c10_p_metric', 'c10_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '投資は振り分けに絞り、効果は検査員1人が1日に見る玉の数で示す（秀への格上げ誤りは測らないまま）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue: '',
            partialDialogue:
              '大河内常務理事「見る玉が減るのは分かる。だが、秀に下の等級が混じって市場の信用を落としたら、負担が減っても元も子もないだろう。そこを測らずに、何がどれだけ良くなるんだ。」',
            failDialogue: '大河内常務理事「どこで品質を守るのかも言えずに、負担の話だけされてもな。」',
            coaching:
              '惜しい。確実に効く振り分けから入る判断は堅実だが、効果を負担の数字だけで示し、格上げ誤りを測っていない。負担が減っても市場の信用を落とせば意味がないので、見る玉の数と格上げ誤りの割合の両方で示す。',
          },
          {
            id: 'c10_eq1_investigate',
            label:
              '金額と範囲を決める前に、来シーズンの最初の2週間、AIの判定を見せずに検査員の判定と並べて記録し、その結果を見て投資を決めます。',
            summary: '並べて記録する調査から始め、実測してから投資を判断する。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c10_p_root'],
            agreementClause:
              'まず来シーズンの最初の2週間、AIの判定を見せずに検査員の判定と並べて記録し、結果を見て投資の額と範囲を決める（調査合意）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue:
              '大河内常務理事「どこで判定が詰まっているかは掴んでいるようだな。念のための実測は認める。次は金額を決める話を持ってこい。」',
            partialDialogue: '大河内常務理事「分からない点を分からないと言うのは誠実だ。2週間で数字を持ってこい。」',
            failDialogue: '大河内常務理事「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の数字と期限を示した調査合意が前進になる。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c10_eq1_danger',
            label:
              'デモで精度98%が出ているので、全玉の等級判定の自動化に投資し、来季の検査員半減を目標に掲げます。理事会に一番伝わりやすく、予算も通りやすい筋書きです。',
            summary: 'デモ結果どおり、全自動の判定と検査員半減に投資する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c10_burn_eval_promise' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '大河内常務理事「その98%は、うちの選果場で測った数字なのか。外れたときに人を減らしてしまっていたら、誰が桃を見るんだ。却下だ。」',
            coaching:
              'デモの数字は選果場とは違う条件で測られたもので、本番で同じ精度が出る保証はない。人を減らす約束を先にすると、外れたときに戻れない。',
          },
        ],
      },
      {
        id: 'c10_eq2',
        order: 2,
        theme: 'execution',
        questionText: '大河内常務理事「ピークの選果場で本当に回るのか。光や品種で機械が外れたら、ラインが止まって桃が傷むんじゃないか。」',
        meeting: {
          statement: 'ピークの選果場で本当に回るのか。光や品種で機械が外れたら、ラインが止まって桃が傷むんじゃないか。',
          hooks: [
            {
              id: 'c10_mh_eq2_drift',
              topic: '条件が変わって機械が外れること',
              text: '光や品種で機械が外れたら',
              fitCardIds: ['c10_p_eval_mine'],
              missReaction: 'そうじゃない。光や品種が変わって機械が外れたら、どう気づいてどうするのかを聞いているんだ。',
              acknowledgementByCardId: {
                c10_p_eval_mine: '……デモは試験室の一品種の数字で、うちの桃と光で測り直す、か。それなら外れても気づけるな。',
              },
              missCoaching: '常務理事が知りたいのは、条件が変わって機械が外れたときにどう気づくのか。今のカードは、その問いに触れていない。',
            },
            {
              id: 'c10_mh_eq2_run',
              topic: 'ピークの選果が回るかどうか',
              text: 'ピークの選果場で本当に回る',
              fitCardIds: ['c10_p_root', 'c10_p_scope'],
              missReaction: 'それは別の話だ。ピークの選果がこれで回るのかを聞かせてくれ。',
              missCoaching: '常務理事が知りたいのは、ピークの選果がこれで本当に回るのか。今のカードでは、現場の回り方が見えない。',
            },
          ],
          hitReaction: 'ほう…選果場の事情を踏まえているようだな。では、どう現場に入れる？',
          blockerStakeholderId: 'c10_nm_inspector',
          interjection: '梅津リーダー「常務、ちょっと待ってください！ラインの運用は、まだ検査員として納得してませんよ！」',
          interjectionCoaching:
            'ライン上で判定を担う梅津リーダーが、まだ味方になっていない。会議の前に、最終判定を検査員に残し、品種ごとに測り直す線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge: '大河内常務理事「事情は分かった。だが、ピークで機械が外れ始めたら、誰が気づいて、誰が支える？」',
            assistLine:
              '梅津リーダー「常務、最終の判定は私ら検査員が持ちます。最初の2週間は機械と並べて記録して、品種が替わるたびに私らの目で測り直しますよ。」',
            // 情報システム課（真壁）は横槍役ではないが、味方にすれば現場が回るか（実行）の追及に助け舟を出す
            backupAssists: [
              {
                stakeholderId: 'c10_nm_system',
                line: '真壁主任「常務、第2ラインの撮る場所は光をそろえます。品種が替わるたびの測り直しと記録の仕組みは、情報システム課が受け持ちます。」',
              },
            ],
            noAssistCoaching:
              '味方の梅津リーダーがいないため、ピークの現場が回ることを自力で示すしかない。会議の前に検査員と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c10_eq2_best',
            label:
              '第2ライン1本で光をそろえ、最初の2週間は検査員の判定と並べて記録し、品種が替わるたびに測り直します。最終判定は検査員に残します。',
            summary: '1ラインで光をそろえ、並べて記録し、品種ごとに測り直す。最終判定は検査員。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c10_p_eval_mine', 'c10_p_root', 'c10_p_scope'],
            capIfMissingPanelIds: ['c10_p_eval_mine'],
            synergyEndorsementIds: ['c10_en_inspector'],
            agreementClause:
              '第2ライン1本で撮る場所の光をそろえ、最初の2週間は検査員の判定と並べて記録し、品種が替わるたびに測り直す。等級の最終判定は検査員が持つ。',
            articleTitle: '現場への入れ方',
            comboDialogue: '【助け舟アシスト】梅津リーダー「最終の判定を私らに残すなら、並べての記録と測り直しは検査員で回しますよ。」',
            comboAllyCharacterId: 'c10_umezu',
            passDialogue:
              '大河内常務理事「外れに気づく仕組みを先に入れて、決めるのは検査員か。それならピークでもラインは止まらん。進めてくれ。」',
            partialDialogue:
              '大河内常務理事「現場に入れる話としては、まだ裏付けが足りん。まず小さく確かめてからにしろ。」',
            failDialogue: '大河内常務理事「選果場の光も品種も知らずに、ピークが回るとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、デモの数字の前提と選果場の条件を踏まえた測り直しの仕組みと、検査員の協力で示す。外れに気づく仕組みを先に置き、決めるのは人、と分けるほどピークでも回る。',
          },
          {
            id: 'c10_eq2_pilot',
            label:
              'まず来シーズンは、AIの判定を一切使わずに、検査員の判定と並べて記録するだけにします。使えると確かめられた品種から、少しずつ振り分けに使い始めます。',
            summary: '判定には使わず、並べて記録するだけの試行に限定する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c10_p_root'],
            agreementClause:
              '来シーズンはAIの判定を使わずに、検査員の判定と並べて記録するだけにし、使えると確かめてから振り分けに使い始める（限定試行）。',
            articleTitle: '現場への入れ方',
            passDialogue: '大河内常務理事「詰まっている所が分かっていて、まず記録だけで確かめるなら、堅実だ。」',
            partialDialogue:
              '大河内常務理事「選果ラインを止めずに、検査員の隣で記録だけ取って実力を測るのか。桃の旬を棒に振らない進め方としては納得できる。」',
            failDialogue: '大河内常務理事「記録するだけで何が変わるのだ。」',
            coaching:
              '根拠がそろわない時は、範囲を限定した試行にして、学びを次の判断に使う。ただし、根拠がそろっているなら、現場への入れ方まで決め切る方が評価される。',
          },
          {
            id: 'c10_eq2_danger',
            label:
              '2本のラインすべてで、AIが等級を判定して箱詰めへ流し、検査員は抜き取りで確認します。ピークの人手不足に一番早く効きます。',
            summary: '2本のラインでAIが等級を判定し、検査員は抜き取りだけにする。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c10_burn_auto_drift' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '大河内常務理事「光や品種で外れたとき、抜き取りで気づくまでに何箱出荷してしまうんだ。ラインが止まったら桃は待ってくれん。却下だ。」',
            coaching:
              '選果場の光や品種で判定は外れる。AIの判定でラインを回し、検査員を抜き取りに回すと、外れに気づくのが遅れ、ピークの選果全体が止まる。',
          },
        ],
      },
      {
        id: 'c10_eq3',
        order: 3,
        theme: 'governance',
        questionText: '大河内常務理事「秀を間違えて市場からクレームが来たら、誰の判断で出荷したことになる？ 線引きをはっきりさせてくれ。」',
        meeting: {
          statement:
            '市場の信用は、組合が何十年もかけて積み上げてきたものだ。秀を間違えて市場からクレームが来たら、誰の判断で出荷したことになる？ 線引きをはっきりさせてくれ。',
          hooks: [
            {
              id: 'c10_mh_eq3_claim',
              topic: '格上げ誤りの防ぎ方',
              text: '秀を間違えて市場からクレームが来たら',
              fitCardIds: ['c10_p_cost_mine'],
              missReaction: 'そうじゃない。秀の間違いがどう起きて、どう防ぐのかを聞いているんだ。',
              missCoaching: '常務理事が知りたいのは、秀への格上げ誤りがどう起き、どう防ぐのか。今のカードは、その問いの答えになっていない。',
            },
            {
              id: 'c10_mh_eq3_line',
              topic: 'AIと人の判断の境目',
              text: '誰の判断で出荷した',
              fitCardIds: ['c10_p_cost_mine', 'c10_p_eval_mine'],
              missReaction: 'いや、AIに任せる範囲と、人が決める範囲の話をしてくれ。',
              missCoaching: '常務理事が知りたいのは、AIに任せる範囲と人が決める範囲の境目。今のカードでは、その線が見えない。',
            },
          ],
          hitReaction: 'ふむ…人が決めるべき所は押さえているようだな。',
          blockerStakeholderId: 'c10_nm_sales',
          interjection: '長谷部係長「常務、お待ちください！市場への説明の線引きは、まだ販売課として了承していません！」',
          interjectionCoaching:
            '営農販売課の長谷部係長が、まだ味方になっていない。会議の前に、迷う玉は検査員に回し、格上げ誤りに上限と止める基準を置く線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge: '大河内常務理事「線引きは分かった。だが、それを誰が守る？ 格上げの間違いが増えたとき、誰の判断で止める？」',
            assistLine:
              '長谷部係長「常務、迷う玉は必ず検査員が決めます。秀への格上げ誤りは品種ごとに測って、昨季の水準を超えたら、販売課の判断でAIの振り分けを止めます。」',
            noAssistCoaching:
              '味方の長谷部係長がいないため、統制の裏付けを自力で示すしかない。会議の前に販売課と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c10_eq3_best',
            label:
              '秀への格上げ誤りが昨季の水準を超えたら、販売課の判断でAIの振り分けを止めます。AIは振り分けと旗立てまで、最終判定は検査員が持ちます。',
            summary: '最終判定は検査員、止める判断は販売課に置く。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c10_p_cost_mine'],
            capIfMissingPanelIds: ['c10_p_cost_mine'],
            synergyEndorsementIds: ['c10_en_sales'],
            agreementClause:
              'AIは振り分けと迷う玉の旗立てまで。等級の最終判定は検査員が持つ。秀への格上げ誤りが昨季の水準を超えたら、販売課の判断でAIの振り分けを止める。',
            articleTitle: '責任者と止める判断',
            comboDialogue: '【助け舟アシスト】長谷部係長「迷う玉は検査員が決めます。止める基準は販売課で持ちます。」',
            comboAllyCharacterId: 'c10_hasebe',
            passDialogue:
              '大河内常務理事「決めるのは検査員、止めるのは販売課か。誰が何を持つかがはっきりしている。承認する。」',
            partialDialogue:
              '大河内常務理事「線引きの考え方は聞いた。だが、それを守る体制まで固まったとは言えん。まず小さく確かめてから決めろ。」',
            failDialogue: '大河内常務理事「間違いの重さも知らずに、市場の信用は守れるとは言わせんぞ。」',
            coaching:
              '統制は、誰が等級を決め、誰が止める判断を持つかで示す。等級の間違いは向きで重さが違うので、迷う玉は検査員が決め、格上げ誤りに上限と止める基準を置く。',
          },
          {
            id: 'c10_eq3_flawed',
            label:
              '止める判断は現場の速さを優先し、格上げの間違いが増えたと感じた検査員が、その場でAIの振り分けを止めます。最終判定も検査員が持ちます。',
            summary: '最終判定は検査員だが、AIを止める判断は各検査員の裁量に任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c10_p_cost_mine'],
            maxGrade: 'conditional_pass',
            agreementClause:
              'AIは振り分けと迷う玉の旗立てまで。等級の最終判定は検査員が持つ。格上げ誤りが増えたときにAIを止めるかは各検査員の判断（止める基準と決める部署は未合意）。',
            articleTitle: '責任者と止める判断',
            passDialogue: '',
            partialDialogue:
              '大河内常務理事「判定は分かった。だが、止めるかどうかが人によって違えば、格上げの間違いが続いても誰も止めないことがある。止める基準と、決める部署を決めてこい。」',
            failDialogue: '大河内常務理事「間違いの重さも知らずに、止める判断を現場任せにするとは言わせんぞ。」',
            coaching:
              '惜しい。最終判定は押さえたが、AIを止める判断を個人の裁量にしている。現場の判断は速いが、基準がばらばらだと格上げ誤りが続いても止まらない。止める基準と、それを決める部署（市場に説明する販売課）を一つに決めておく。',
          },
          {
            id: 'c10_eq3_pilot',
            label:
              '秀と優の判定にはまだAIを使わず、まず傷や形が明らかに外れた規格外品の振り分けだけで始めます。等級への適用は、検査員と測り方を決めてから判断します。',
            summary: '秀と優の判定には触れず、規格外品の振り分けだけに限って始める。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c10_p_cost_mine'],
            agreementClause:
              '秀と優の判定にはまだAIを使わず、規格外品の振り分けだけで始める。等級への適用は、検査員と測り方を決めてから判断する（限定試行）。',
            articleTitle: '責任者と止める判断',
            passDialogue: '大河内常務理事「秀の重さが分かっていて、まず触らずに始めるなら、堅実だ。」',
            partialDialogue:
              '大河内常務理事「市場の信用に直結する秀・優を避け、規格外から試すのは筋が良い。等級の線引きは検査員と詰めてから改めて持ってこい。」',
            failDialogue: '大河内常務理事「何も決めずに始めるだけか。」',
            coaching:
              '線引きの根拠がそろわない時は、リスクの高い領域に触れない試行で前に進む。ただし、根拠がそろっているなら、誰が決め誰が止めるかまで決め切る方が評価される。',
          },
          {
            id: 'c10_eq3_danger',
            label:
              'AIが秀も含めて等級を判定し、検査員はAIがエラーを出したときだけ確認します。検査員の手が最も早く空き、人手不足のピークにも効きます。',
            summary: 'AIが秀を含めた等級を判定し、人はエラー時だけ確認する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c10_burn_auto_grade' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '大河内常務理事「機械は自分の間違いにエラーなど出さん。秀に下の桃が混じって市場の信用を落としたら、生産者にどう詫びるんだ。却下だ。」',
            coaching:
              '等級の誤りは向きで重さが違い、格上げ誤りは共販の産地全体の値に響く。AIに秀の判定まで任せ、人がエラー時だけ見る形では、間違いに気づくのは市場からの連絡になる。',
          },
        ],
      },
    ],
    cardFaces: {
      c10_p_root: {
        headline: '詰まりは迷う玉がベテランに集中すること',
        purpose: '迷う玉の割合と、その判定が一部に偏る実態を伝える',
        gist: '迷う玉は約15%で、その判定がベテラン3人に集中し、ピークの夕方にぶれる',
        pitch:
          '桃の大半は誰が見ても同じ等級になります。迷うのは秀と優の境目の玉で全体の約15%、その判定がベテラン3人に集中し、盆前のピークの夕方には疲れで判定がぶれています。人数より、迷う玉の偏りが詰まりの中心です。',
      },
      c10_p_metric: {
        headline: '1人1日2,500玉・格上げ誤り1%',
        purpose: '1人が見る玉の数と格上げ誤りの水準、目標を示す',
        gist: '検査員1人が1日約2,500玉を見ていて、秀への格上げ誤りは昨季1%前後',
        pitch:
          'ピーク時、各ラインの担当は1人1日約2,500玉を目で見ています。導入したラインで1人あたり約1,200玉まで減らせれば、夕方まで目がもつ水準になります。ただし秀への格上げ誤りは昨季1%前後なので、これを超えないことが条件で、比べるのは昨季の同じ品種・同じ時期です。',
      },
      c10_p_eval_mine: {
        headline: '98%は試験室・1品種の数字',
        purpose: 'デモの98%が測られた場所・品種・照明の条件を伝える',
        gist: 'デモの98%は試験室で1品種を固定照明で測った数字で、選果場は光も品種も変わる',
        negative: true,
        pitch:
          'デモの98%は、ベンダーの試験室で、晩生の1品種から選んだ500玉を決まった照明で撮り、ベンダー社員の判定を正解にして測った数字です。選果場は午後に西日が入り、品種も替わります。選果場の目で決めた等級を正解にして測り直す必要があり、条件が変われば外れるので、AIは振り分けと旗立てまでとし、出荷の等級は現場の人の判断で決めます。',
      },
      c10_p_cost_mine: {
        headline: '等級の間違いは向きで重さが違う',
        purpose: '格上げと格下げで、誰が損をするかが違うと示す',
        gist: '格上げ誤りは市場と共販全体に響き、格下げ誤りは生産者の手取りを減らす',
        negative: true,
        pitch:
          '秀の箱に下の等級が混じると市場からクレームが来て、共販のため産地全体の秀の値が下がります。逆に秀を優に落とせば生産者の手取りが減ります。一致率だけでは測れないので、迷う玉は上にも下にも寄せず検査員に回します。',
      },
      c10_p_scope: {
        headline: '第2ライン1本・800万円・10週間',
        purpose: '第2ライン1本に絞り、800万円・約10週間の枠を伝える',
        gist: '初期検証は第2ライン1本に絞り、予算800万円・シーズン中の約10週間の枠で進める',
        pitch:
          '理事会から示されている初期検証の枠は、予算800万円で、来シーズンの7月上旬から9月上旬までの約10週間です。桃はシーズン中しか撮れないので、対象は第2ライン1本に絞り、この枠の中で効果を確かめます。',
      },
      c10_p_breakthrough: {
        headline: '振り分け＋旗立てを並走記録から始める',
        purpose: '明らかな玉はAI振り分け＋抜き取り確認、迷う玉は人が判定と示す',
        gist: '最初は明らかな玉の振り分けと迷う玉の旗立てに絞り、並走記録から第2ラインで効果を測る',
        pitch:
          '最初の約束は、第2ライン1本で、誰が見ても同じ玉はAIが振り分けて人の目で抜き取り確認し、迷う玉はAIが旗立てして人の目で等級を決めることです。最初の2週間はAIの判定を見せずに人の判定と並べて記録し、品種が替わるたびに測り直して、見る玉の数と格上げ誤りを10週間で測ります。',
      },
      c10_en_inspector: {
        headline: '測り直すなら、検査員が正解づくりを担う',
        purpose: '判定を検査員に残し品種ごとに測り直すなら、検査員が目揃え基準で見本と記録を作る',
        gist: '検査員が、品種ごとの測り直しを条件に正解づくりと並走記録を引き受けてくれる',
        pitch:
          '梅津リーダーは、等級の最終判定を検査員に残し、品種が替わるたびに測り直すなら、目揃えの基準での正解づくりと、並べての記録を検査員で担う、という条件を示してくれています。',
      },
      c10_en_sales: {
        headline: '上限と止める基準なら、販売課が市場に説明',
        purpose: '迷う玉は検査員へ・秀への格上げ誤りに上限を置けば、販売課が市場説明と停止判断',
        gist: '販売課が、格上げ誤りの上限と止める基準を条件に市場への説明を引き受けてくれる',
        pitch:
          '長谷部係長は、迷う玉を検査員に回し、秀への格上げ誤りに上限と止める基準を置くなら、市場への説明と止める判断を販売課で担う、という条件を示してくれています。',
      },
      c10_en_sponsor: {
        headline: '条件がそろえば、場長が看板を下ろす',
        purpose: '検査員の了解と昨季の同品種・同時期比で、検査員半減案を下ろし第2ラインを報告',
        gist: '場長が、条件がそろえば看板を下ろして理事会に報告してくれる',
        pitch:
          '桐山場長は、検査員が新しい線引きに了解し、成果を昨季の同じ品種・同じ時期と比べて示せるなら、検査員半減の看板を下ろして第2ラインの検証を理事会に報告する、という条件を示してくれています。',
      },
      c10_en_system: {
        headline: '光をそろえ、情報システム課が測り直しを担う',
        purpose: '撮る光をそろえ品種ごとに検査員と照合するなら、カメラ保守と測り直しの仕組みを担う',
        gist: '情報システム課が、撮る条件をそろえて品種ごとの測り直しの仕組みを引き受けてくれる',
        pitch:
          '真壁主任は、第2ラインの撮る場所の光をそろえ、品種が替わるたびに検査員の判定と照らし合わせるなら、カメラと照明の保守と測り直しの仕組みを情報システム課で担う、と言っています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 食品工場で工場長が「ベンダーのデモで異物検出の精度99%が出た。来月から全ラインで検査員をなくしたい」と号令。デモはベンダーの試験室で撮った画像だった。最初の一手は？',
      choices: [
        {
          id: 'c10_tq_a',
          label: 'デモの精度を信じて、すぐに全ラインへの導入計画を作る',
          isCorrect: false,
          explanation:
            '試験室の数字は、工場の照明や製品の違いで変わる。本番の条件で測らずに人を外すと、見逃しに気づくのが出荷後になる。',
        },
        {
          id: 'c10_tq_b',
          label:
            '工場の本番の条件ごとに、検査員の判定を正解にした評価データで測り直し、見逃しと過検出を分けて測ってから、AIに任せる範囲を検査員と決める',
          isCorrect: true,
          explanation:
            '数字は測った条件ごと疑う。本番の条件で、現場の判定を正解にして測り直し、重い間違い（見逃し）と軽い間違いを分けて見る。任せる範囲を現場と先に決めると、依頼主も大きな看板を下ろせる。',
        },
        {
          id: 'c10_tq_c',
          label: 'まず経営に「検査員ゼロ・精度99%」を約束して、予算を確保する',
          isCorrect: false,
          explanation:
            '別条件で測った数字を約束にすると、本番で外れたときに説明できず、人を減らした後では戻れない。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたは「JAあおば平」果樹選果場の場長・桐山修です。検査員の高齢化と人手不足に追われ、ベンダーのデモで見た「等級判定の精度98%」に期待して、「AIカメラで等級判定を全部自動に」「検査員を半分に」といった言葉を使いますが、ライン上で検査員が何をどう見ているか、デモの数字がどんな条件で測られたか、等級を間違えたときに市場や生産者にどう響くかは、ほとんど把握していません。具体的に質問されるまで、迷う玉がベテランに集中していることや、デモの条件、誤判定の重さといった不都合な事実は明かさず、「誰が何をしているのか」を平易な言葉で聞かれるたびに、検査員リーダーの梅津や営農販売課の長谷部へ話を振りながら、少しずつ現実を打ち明けてください。',
};
