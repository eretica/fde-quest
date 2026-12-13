import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_05_CARDS } from './cards';

/**
 * CASE-06（標準〜中級）
 * 「ドローン×AIで橋梁・トンネル点検を全自動化したい！」— 現場の圏外と法定点検の壁を見抜け
 */
export const CASE_05_SCENARIO: CaseScenario = {
  id: 'case05_land_infra',
  stageNumber: 6,
  title: '「ドローン×AIで橋梁・トンネル点検を全自動化したい！」',
  subtitle: '老朽化インフラの保全DX — 圏外のトンネルと法定点検の壁を見抜け！',
  difficulty: 2,
  recommendedLevel: 2,
  brief: {
    caseCode: 'CASE-06',
    clientName: '関東ハイウェイ保全株式会社（従業員620名）',
    industry: '高速道路・橋梁の保全管理（陸上インフラ）',
    senderName: '星野 健一',
    senderTitle: '経営企画・DX推進部長',
    emailSubject: '【ご相談】ドローン×AI画像診断で橋梁・トンネル点検の全自動化を進めたい',
    emailBody:
      'お世話になっております。関東ハイウェイ保全 DX推進部の星野です。弊社が管理する橋梁やトンネルは老朽化が進む一方で、点検員の確保が年々難しくなっております。そこで、ドローンとAI画像診断を活用して法定点検を全自動化し、点検コストを半減させたいと考えております。構想メモと現場センターのメモを共有いたしますので、一度お打ち合わせをお願いできませんでしょうか。',
    budgetHint: '未定（今年度枠で調整中）',
    deadlineHint: '今年度中に成果を示したい（詳細は未定）',
    meetingGoal:
      '「全自動化」の奥にある、点検現場の本当の負担と法定点検・現場条件の壁を見抜き、今年度の枠で勝てる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c5_pre_slide_dx',
        title: 'DX推進部：ドローン×AI点検構想メモ（抜粋）',
        docType: 'slide',
        summary:
          '星野部長が社内向けに作成した構想メモの抜粋。方向性は書かれているが、対象工程や数値目標の記載はない。',
        bullets: [
          '管理する橋梁・トンネルの高齢化が進み、点検の量が増え続けている',
          '点検員の高齢化と人手不足が深刻化している',
          'ドローンとAI画像診断で、法定点検を全自動化したい',
          '点検コストを半減し、点検サイクルを確実に回せる体制にしたい',
          '今年度中に何らかの成果を示したい',
        ],
      },
      {
        id: 'c5_pre_memo_center',
        title: '土木保全センター：点検業務の概要メモ',
        docType: 'memo',
        summary:
          '栗原センター長がまとめた、点検業務の大まかな流れと現場の様子のメモ。',
        bullets: [
          '点検は点検員が現場に出て、目視とハンマーによる打音で行っている',
          '管理路線には山間部やトンネル区間が多く含まれる',
          '現場から戻った後にも、事務所での作業が発生している',
          '点検結果は法定の様式にまとめて提出する必要がある',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c5_hoshino',
      name: '星野 健一',
      title: '経営企画・DX推進部長',
      role: 'sponsor',
      avatarSeed: 'hoshino-dx',
      accentColor: '#8b5cf6',
      personality:
        '老朽化インフラと点検員不足に強い危機感を持ち、ドローンとAIによる全自動化に意気込んでいる。現場の細かい実態までは把握しておらず、突っ込まれると構想の大きさで押し切りがち。',
    },
    {
      id: 'c5_kurihara',
      name: '栗原 剛',
      title: '土木保全センター長',
      role: 'field',
      avatarSeed: 'kurihara-field',
      accentColor: '#0d9488',
      personality:
        '現場一筋30年のベテラン。本部長クラスの前では口数が少ないが、具体的に聞かれれば圏外の現場や打音検査の大切さを率直に話してくれる。見逃し＝崩落事故の重さを誰よりも知っている。',
    },
    {
      id: 'c5_aizawa',
      name: '相沢 美咲',
      title: '安全品質・法務担当',
      role: 'legal',
      avatarSeed: 'aizawa-legal',
      accentColor: '#0284c7',
      personality:
        '国交省の点検基準と、事故時の責任分界に厳格な監査役。紙の台帳やCAD図面の保管状況も握っている。根拠の無い自動化には冷ややかだが、筋の通った説明には誠実に応じる。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_05_CARDS,
  maxAp: 9,
  initialTrust: 55,
  maxTrust: 100,
  baseExpReward: 170,
  panels: [
    {
      id: 'c5_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '「全自動化」したい点検作業の本当の中身',
      hintText: '点検で一番手間がかかっているのは、現場の外の作業らしい…',
      title:
        '真因：一番重いのは撮影や打音ではなく、戻ってからの写真整理・CAD図面への損傷プロット・国交省向け調書作成（1橋梁あたり約4日）',
      summary:
        '現場の撮影と打音は1橋梁あたり約1.5日だが、事務所に戻ってからの写真約1,500枚の整理、CAD図面への損傷の書き込み、国交省向け調書の作成に約4日かかっている。点検作業の中で一番重いのはこの内業で、構想の「全自動化」との対応は別途合意が必要。',
      proposalExcerpt:
        '真因：現場から戻った後の写真整理・CAD損傷プロット・調書作成（1橋梁あたり約4日）の内業',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '点検で一番重いのが現場の撮影・打音ではなく、戻ってからの写真整理・CAD図面への損傷プロット・国交省向け調書作成で、1橋梁あたり約4日かかっていると特定した。ただし「全自動化」がそこを指すかは確認できておらず、別途合意が必要だと理解した。',
        hintCriteria:
          '全自動化の具体的な中身や、点検員が現場から調書提出までに行う作業の流れを質問した。',
        forbiddenSpoiler:
          '星野部長は自分から「写真整理」「CAD」「調書作成が数日」とは言わず、「ドローンで撮ってAIが見て報告書まで出る」程度に答える。栗原センター長は工程を具体的に聞かれて初めて内業の実態を話す。',
        sampleGoodQuestions: [
          '全自動化を点検員の方の作業に置き換えると、現場に出てから調書を出すまで、どんな順番の作業ですか？',
          '現場作業と事務所での作業では、1橋梁あたりそれぞれどのくらい時間がかかっていますか？',
        ],
      },
    },
    {
      id: 'c5_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '現場が本当に減らしたい負担と、測れる成果',
      hintText: '内業が重いのは分かるが、どこまで減れば成功かは決まっていなさそう…',
      title:
        '成功指標は「1橋梁あたり内業を4日（32時間）→1.5日（12時間）へ短縮（1橋梁で20時間削減）」',
      summary:
        '1橋梁あたり内業は約4日（1日8時間換算で32時間）かかっている。これを1.5日（12時間）へ短縮できれば、1橋梁で20時間を削減でき、点検員が現場に出られる時間を確保できる。橋梁数を掛ければ全体の削減効果を試算できる。',
      proposalExcerpt: '検証KPI：1橋梁あたりの内業 4日→1.5日（20時間削減）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '1橋梁あたりの内業を4日（32時間）から1.5日（12時間）へ短縮し、1橋梁で20時間削減することが成功指標だと、具体数値で確認した。',
        hintCriteria:
          '現場から戻った後の作業の大変さや、内業にかかる日数の背景を質問した。',
        forbiddenSpoiler:
          '「4日→1.5日・20時間削減」という具体数値は、日数や目標を数字で聞かれるまで栗原センター長は出さない。',
        sampleGoodQuestions: [
          '内業は1橋梁あたり何日くらいかかっていて、どこまで短くなれば成功と言えますか？',
          '戻ってからの作業がきつい理由を、時間や件数で教えてください。',
        ],
      },
    },
    {
      id: 'c5_p_offline',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「ドローン×AI画像診断」を動かす現場の条件',
      hintText: '山の中やトンネルでは、クラウドに繋がらないのでは…？',
      title:
        '地雷：山間部・トンネル内は圏外＆交通規制・強風でドローン飛行も制限され、リアルタイムのクラウドAI診断は現場で動かない',
      summary:
        '山間部の橋やトンネル内はモバイル通信の圏外で、橋の上は交通規制の時間が限られ、強風の日はドローンも飛ばせない。リアルタイムのクラウドAI診断は現場では動かず、オフライン端末で撮影・保存し、戻ってから事後にまとめて処理する運用が必要になる。',
      proposalExcerpt:
        '現場条件：山間部・トンネルは圏外＋交通規制・強風。オフライン撮影＋事後バッチ処理が前提',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '山間部・トンネル内がモバイル通信の圏外で、交通規制や強風でドローン飛行も制限されるため、リアルタイムのクラウドAI診断は現場で動かず、オフライン撮影＋事後バッチ処理が必要だと確認した。',
        hintCriteria:
          'ドローンやAIを現場で使う際の通信環境や、飛行の条件について質問した。',
        forbiddenSpoiler:
          '星野部長は「現場でその場でAIが診断してくれる」と思い込んでいる。圏外・規制・強風の事実は、現場の通信や飛行条件を具体的に聞かれるまで栗原センター長も出さない。',
        sampleGoodQuestions: [
          '山間部の橋やトンネルの中で、携帯の電波は入りますか？',
          'ドローンを飛ばせる時間帯や天候の条件は、どうなっていますか？',
        ],
      },
    },
    {
      id: 'c5_p_hitl',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「AIが判定して調書まで」の法的な扱い',
      hintText: '法定点検の基準と、見逃したときの責任が気になる…',
      title:
        '地雷：法定点検（国交省基準）はAI単独判定での代替が認められず、見逃し時の安全責任も負えない（最終判定は有資格点検員のHITLが必須）',
      summary:
        '法定点検は国交省の基準で5年に1度の近接目視が前提で、AI単独の判定では代替できない。写真に写らない浮きや剥離は打音でしか分からず、AIが見逃して崩落事故が起きた場合の法的責任の分界も未整理。AIの役割は一次スクリーニングと調書ドラフトの支援に限られ、最終判定は有資格の点検員が行う（HITL）必要がある。',
      proposalExcerpt:
        '法定基準：AI単独判定は不可。AIは一次スクリーニング＋調書ドラフト支援、最終判定は有資格点検員（HITL）',
      comboGroup: 'compliance',
      aiCriteria: {
        discoveryCriteria:
          '法定点検が国交省基準でAI単独判定では代替できず、見逃し時の安全責任も負えないため、AIは一次スクリーニングと調書ドラフト支援に限り、最終判定は有資格点検員のHITLが必須だと確認した。',
        hintCriteria:
          'AIの判定をどこまで点検結果として扱えるか、見逃したときの責任を誰が負うのかを質問した。',
        forbiddenSpoiler:
          '星野部長は「AIが判定して調書まで出せる」と考えている。基準上の制約と責任分界は、法定基準や責任の所在を具体的に聞かれるまで相沢担当は出さない。',
        sampleGoodQuestions: [
          '法定点検の基準の上で、AIの診断結果はどこまで点検結果として扱えますか？',
          'AIが見逃した場合、責任は誰がどう負うことになりますか？',
        ],
      },
    },
    {
      id: 'c5_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '初期検証の予算・期間・過去データの状態',
      hintText: '今年度に成果を出したいらしいが、予算・対象範囲・過去データの状態はまだ誰も口にしていない…',
      title:
        '制約：今年度パイロット3橋梁・800万円・4ヶ月。過去20年分の点検履歴は紙ファイルと古いPDF図面が混在',
      summary:
        '今年度のパイロットは3橋梁に限定し、予算は800万円、期間は4ヶ月。過去20年分の点検履歴は紙ファイルと古いPDF図面が混在しており、全体をデータ化する余裕はこの枠にない。',
      proposalExcerpt:
        '制約遵守：今年度3橋梁・800万円・4ヶ月。過去履歴は紙・古いPDF混在のため全面データ化は対象外',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '今年度のパイロットが3橋梁・800万円・4ヶ月で、過去20年分の点検履歴が紙ファイルと古いPDF図面の混在であることを確認した。',
        hintCriteria:
          '期限か予算のどちらか一方、または過去の点検履歴の保管状況について質問した。',
        forbiddenSpoiler:
          '「3橋梁・800万円・4ヶ月」と履歴の紙・PDF混在は、予算と期限、または過去履歴の保管状況を明確に聞かれるまで出さず、「今年度中に成果を」とぼかす。',
        sampleGoodQuestions: [
          '今年度の予算の上限と、成果を出すまでの期間を教えてください。',
          '過去の点検履歴や図面は、今どんな形で保管されていますか？',
        ],
      },
    },
    {
      id: 'c5_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: 'AIに最終判定を任せなければ、全員が合意できる小さな約束が見えるはず…',
      title:
        '突破口：AIに最終判定を任せず、オフライン撮影写真からのひび割れ候補マーキング＋国交省調書ドラフト自動生成のHITL支援MVPを今年度3橋梁で検証',
      summary:
        '現場ではオフライン端末で撮影・保存し、戻ってから事後バッチでAIがひび割れ候補をマーキングし、国交省向け調書のドラフトを自動生成する。最終判定は有資格の点検員が行い、今年度の3橋梁・800万円・4ヶ月の枠で内業時間の短縮を検証する。現場・法務・経営企画の全員が同じ言葉で合意できる。',
      proposalExcerpt:
        'MVP合意：オフライン撮影→事後バッチでひび割れ候補マーキング＋調書ドラフト生成。最終判定は有資格点検員。3橋梁・800万円・4ヶ月で検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          'AIに最終判定を任せず、オフライン撮影写真からのひび割れ候補マーキングと国交省調書ドラフトの自動生成を、有資格点検員のHITL支援MVPとして今年度3橋梁・800万円・4ヶ月で検証することを提案し、合意した。',
        hintCriteria:
          '全自動化ではなく、点検員の確認を前提にした小さな最初の約束から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえてHITL支援MVPを提案するまで、星野部長は「全自動化」の看板に固執している。',
        sampleGoodQuestions: [
          'AIに最終判定を任せず、点検員の内業を支援するところから、今年度の3橋梁で試す、という約束で全員合意できませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c5_s1',
      speakerId: 'c5_hoshino',
      topicLabel: '① 全自動化の構想',
      text: 'まずは地方高速の橋梁とトンネルで、ドローンとAI画像診断を使った法定点検の全自動化を進めたいんです。点検員が足りない今、コストを半減させながらスピーディーに展開しましょう！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c5_t1',
          phrase: '全自動化',
          panelId: 'c5_p_root',
          effectiveCardIds: ['c05_inspection_flow'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c05_inspection_flow: [
              {
                id: 'c5_t1_c05_inspection_flow_best',
                utterance:
                  '『全自動化』を、点検員の方が現場に出てから調書を提出するまでの流れに置き換えると、どんな順番の作業になりますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：相手の言葉を否定せず『全自動化』を拾い、「誰が・どの順番で・何をする作業か」に置き換えてもらう質問です。構想を責めずに具体化を頼めるので、相手は恥をかかずに実態へ話を進められます。',
              },
              {
                id: 'c5_t1_c05_inspection_flow_ok',
                utterance:
                  '全自動化というのは、具体的にどういうことを指しているのか、もう少し教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '具体的に、ですか…。ドローンで撮って、AIが見て、報告書まで自動で出る、というイメージですね。工程の細かい中身までは、私もまだ整理できていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を具体的にするのか」の枠が曖昧で、構想の言い直しで返されました。「現場に出てから調書を出すまでの流れ」と範囲を示して聞くとベストです。',
              },
              {
                id: 'c5_t1_c05_inspection_flow_bad',
                utterance:
                  '全自動化って、結局は点検員を減らしたいだけですよね？ 何をどう自動化するのか、はっきり言ってください。',
                grade: 'bad',
                dialogueOverride:
                  '点検員を減らしたいだけ、ですか…。人手不足への対策として真剣に考えているのに、そう決めつけられるとお話しする気が失せますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：「減らしたいだけ」と動機を決めつけ、詰問の形で迫ったため、星野部長は自分の危機感を軽く扱われたと感じました。翻訳を頼むときは、一度受け止め、「どんな順番の作業になりますか？」と教えを乞う形にしましょう。',
              },
            ],
          },
          reactions: {
            c05_inspection_flow: {
              playerQuestion:
                '全自動化とのことですが、点検員の方が現場に出てから調書を提出するまで、どんな順番で何の作業をされているのか、教えていただけますか？',
              dialogue:
                '順番、ですか。ええと、現場でドローンを飛ばして撮影して、AIが診断して、報告書が出る…という認識でして。細かい工程は、土木保全センターの栗原の方が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s4'],
              feedbackTag: 'partial',
              cutInText: '全自動化の霧が晴れた！',
              coachingFeedback:
                '良い入口です！部長は構想レベルの流れしか語れず、現場を知る栗原センター長の追加証言④が出現しました。次は追加証言に「点検から調書までの流れを聞く」か「数字・頻度を聞く」を当てて真因を確定しよう！',
            },
            card_concrete: {
              playerQuestion:
                '全自動化の対象は、何橋梁くらいで、点検員の方は1橋梁にどのくらいの時間をかけているのでしょうか？',
              dialogue:
                '数字ですか…。点検員が足りないことは把握していますが、1橋梁あたりの内訳までは、私も把握しきれていなくて。詳しくは栗原から話してもらった方が正確です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「部長は内訳を把握していない」という輪郭を掴めました。現場を知る栗原センター長が鍵なので、追加証言④で「点検から調書までの流れを聞く」を当てて確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                'その全自動化で、一番達成したい目的は何でしょうか？',
              dialogue:
                '一番は、点検員が減っていく中でも、法定点検を期限内に回し切ることです。ただ、どの作業が一番の負担なのかは、これから整理したいと思っていまして…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！目的の方向性は見えてきました。さらに確定させるには「点検から調書までの流れを聞く」や「整理・合意形成」へ繋ごう！',
            },
            card_budget_deadline: {
              playerQuestion:
                'まず、予算と期限を教えていただけますか？ 何を自動化するかはその後で結構です。',
              dialogue:
                'えっ、まだ何を自動化するかも固まっていない段階で、お金の話ですか？ 先に構想を理解していただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が構想を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「点検から調書までの流れを聞く」で中身を聞き、課題が見えてから予算と期限を確認しよう。',
            },
            default_miss: {
              playerQuestion: '全自動化という点について、別の観点から確認させてください。',
              dialogue:
                'そうですね、全自動化は業界全体の流れでもありますし…ええと、質問の意図が少し分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：掛け声の中身が不明なまま別の切り口を当てても、流れや理想論で返されて終わります。代わりに「点検から調書までの流れを聞く」か「数字・頻度を聞く」で、誰が何をする作業かを聞こう。',
            },
          },
          chainReactions: {
            c05_inspection_flow: {
              playerQuestion:
                '栗原さん、点検員の方が現場に出てから調書を提出するまでに、どんな作業があり、どこに一番時間がかかっていますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                '現場の撮影と打音は、1橋梁で1.5日ほどです。重いのは戻ってからで、写真1,500枚ほどの整理、CAD図面への損傷の書き込み、国交省向けの調書作成で、内業だけで約4日かかります。星野さんの言う全自動化がそこを指すかは確認できていませんが、現場でいちばん重いのはここです。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因を日本語に翻訳！',
              coachingFeedback:
                '完璧な工程チェイン！「全自動化」を点検員の一日の流れに分解して、現場から戻った後の内業という泥臭い真因（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '工程チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。全自動化が具体的にどの作業を指すのかは、まだ現場の言葉では聞けていない。点検員が足りないことと、現場の栗原さんに工程を確認するのが次の一手、という認識で合っていますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                'はい、そうだと思います。工程の中身は私の方から、このあと具体的にお話しします。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '部長の言葉からは、全自動化の正体はまだ確定できません。要約で作業内容を言い当てず、聞けた範囲（工程は現場の栗原さんが知っている）に絞れたのは良い判断です。追加証言④に「点検から調書までの流れを聞く」を当てて真因を確定しましょう。',
            },
          },
        },
        {
          id: 'c5_t2',
          phrase: 'ドローンとAI画像診断',
          panelId: 'c5_p_offline',
          effectiveCardIds: ['c05_site_conditions'],
          partialCardIds: ['c05_inspection_flow', 'card_concrete'],
          questionChoices: {
            c05_site_conditions: [
              {
                id: 'c5_t2_c05_site_conditions_best',
                utterance:
                  '山間部の橋やトンネルの中で、ドローンや端末が通信や飛行の面で実際に使える条件は、どうなっていますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「場所（山間部・トンネル）」と「通信・飛行という2つの条件」を絞って、責めずに1文で確認しています。構想を否定せず、使える条件だけを教えてほしいという姿勢なので、現場の本音が出やすい聞き方です。',
              },
              {
                id: 'c5_t2_c05_site_conditions_ok',
                utterance:
                  '現場でドローンやAIを使う場合に、何か気をつけるべき条件はありますか？',
                grade: 'ok',
                dialogueOverride:
                  '条件ですか。天候や安全面など、気をつけることはいろいろありますね。ただ、具体的にどう影響するかは、この場では整理しきれていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：範囲が広すぎて、「いろいろあります」という一般論で返されました。「山間部の橋やトンネルの中」「通信と飛行」と場所と条件を絞って聞くとベストです。',
              },
              {
                id: 'c5_t2_c05_site_conditions_bad',
                utterance:
                  'ドローンなんて山の中じゃ飛ばせないし、電波も無いからどうせ無理ですよね？',
                grade: 'bad',
                dialogueOverride:
                  '無理と決めつけられても…。条件があるのは承知していますが、そこをどう乗り越えるかを相談したくて、お呼びしているんです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：事実を確認する前に「どうせ無理」と結論を投げ、構想への期待を否定したため、部長は防御に回りました。まず「通信は入りますか？ 飛ばせる条件は？」と質問の形で現場条件を聞き、乗り越え方は根拠を握ってから提案しましょう。',
              },
            ],
          },
          reactions: {
            c05_site_conditions: {
              playerQuestion:
                '山間部の橋やトンネルの中では、携帯の電波は入りますか？ ドローンを飛ばせる時間帯や天候の条件も教えてください。',
              speakerId: 'c5_kurihara',
              dialogue:
                '山の中の路線やトンネルの中は、電波が入らない所が多いです。それに橋の上は交通規制の時間が限られていて、風の強い日は飛ばせません。詳しい事情は、私からこのあと話します。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s5'],
              feedbackTag: 'partial',
              cutInText: '現場条件の気配！',
              coachingFeedback:
                '良い一歩！現場でクラウドに繋がらないという違和感が見え、栗原センター長の追加証言⑤が出現しました。次は追加証言に同じカードを当てて、現場条件を確定しよう。',
            },
            c05_inspection_flow: {
              playerQuestion:
                'ドローンとAI画像診断は、点検のどの工程で、誰が何のために使う想定ですか？',
              dialogue:
                'ドローンで橋の下面や高い所を撮影して、AIが損傷を見つける想定です。現場で実際に何が使えるかは…栗原に確認した方がよさそうです。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '部長が現場で使える条件まで把握していない輪郭が見えました。次は「現場の通信・飛行条件を確認」で確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                'ドローンとAIは、何橋梁で、どのくらいの頻度で現場に持ち込む想定ですか？',
              dialogue:
                '対象は管理している橋梁とトンネル全体、というイメージでして、正確な本数や頻度までは把握していません。現場の条件は栗原の方が詳しいです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「全体」という曖昧さを引き出せましたが、現場で動くかはまだ不明です。追加証言⑤で「現場の通信・飛行条件を確認」を当てて、実態を確かめよう。',
            },
            default_miss: {
              playerQuestion: 'ドローンとAI画像診断について、別の観点で確認してもよろしいですか？',
              dialogue:
                'ドローンもAI画像診断も他社が進めている技術ですから、方向性としては間違っていないと思うのですが…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：技術の看板に別の切り口を当てても、他社事例を理由に返されます。代わりに「現場の通信・飛行条件を確認」で、現場で本当に動く条件かを聞こう。',
            },
          },
          chainReactions: {
            c05_site_conditions: {
              playerQuestion:
                '栗原さん、現場の通信と飛行の条件を踏まえて、ドローンとAIをどう使う形なら現実に動きますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                '山間部とトンネルの中は圏外で、クラウドには繋がりません。橋の上は交通規制と強風で、飛ばせる時間も限られます。その場でのリアルタイム診断は現場では動かないので、オフラインで撮って保存し、戻ってからまとめて処理する形でないと使えません。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '圏外地雷を確定！',
              coachingFeedback:
                '完璧な「現場条件→運用の形」チェイン！現場でクラウドAIが動かないという地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '現場条件チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。ドローンとAIを現場で使うには、通信が入らないことと、交通規制や強風で飛ばせる時間が限られることを、先に前提にする必要がある、という理解で合っていますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                'その通りです。山間部とトンネルは圏外ですし、交通規制と風で飛行も制限されます。言葉にしてもらえて助かりました。使い方の進め方は、また別に相談させてください。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '地雷を言語化！',
              coachingFeedback:
                '聞けた範囲（圏外と飛行制限）に絞って言語化し、現場条件の地雷（LM-01）を確定できました。運用の形（オフライン撮影など）は、現場の実態（P-01）を押さえてから別に合意しましょう。',
            },
          },
        },
      ],
    },
    {
      id: 'c5_s2',
      speakerId: 'c5_hoshino',
      topicLabel: '② AI判定と今年度の枠',
      text: 'AIが損傷を判定して、点検員の確認なしで調書まで出せるようにしたいですね。今年度中に成果を示したいので、予算は何とか確保します。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c5_t3',
          phrase: '点検員の確認なしで調書まで出せる',
          panelId: 'c5_p_hitl',
          effectiveCardIds: ['c05_legal_standard', 'c05_ai_alone'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c5_p_root'],
          },
          unsafeReactions: {
            c05_ai_alone: {
              playerQuestion:
                'そもそも、AIだけで判定するなんて危なくないですか？',
              dialogue:
                'はあ！？ 全自動化を目指して相談しているのに、まだ現場の話も聞かずに「危ない」ですか！ 話になりませんね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場で何が重いのか（P-01）をまだ確定できていないまま「AIだけでは危ない」と切り出し、ただの否定と受け取られました。まず「点検から調書までの流れを聞く」で実態を掴み、根拠を握ってから切り込もう。',
            },
          },
          questionChoices: {
            c05_legal_standard: [
              {
                id: 'c5_t3_c05_legal_standard_best',
                utterance:
                  '法定点検の基準の上で、AIの診断結果をどこまで点検結果として扱えるのか、責任の所在も含めて一緒に整理させてください。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「基準上の扱い」と「責任の所在」をセットで、「一緒に整理」と協働の姿勢で尋ねています。構想を否定せず、安全品質担当が守りたい説明責任に寄り添ったまま、基準の確認へ進めます。',
              },
              {
                id: 'c5_t3_c05_legal_standard_ok',
                utterance:
                  '法定点検には何か決まりごとがあるかと思いますが、AIを使う場合はどうなりますか？',
                grade: 'ok',
                dialogueOverride:
                  '決まりはありますが、AIを使う場合の扱いとなると…まだ詳しく確認できていません。個別の点は持ち帰って確認します。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「決まりごと」と漠然と聞いたため、持ち帰りで返されました。「基準上どこまで点検結果として扱えるか」「責任の所在は」と、論点を名指しで聞くとベストです。',
              },
              {
                id: 'c5_t3_c05_legal_standard_bad',
                utterance:
                  '国交省の基準なんて古いんだから、AIで置き換えられるように変えてもらえばいいのでは？',
                grade: 'bad',
                dialogueOverride:
                  '基準を変えてもらう、ですか…。それは私たちが決められることではありません。安全の話を軽く扱われると、これ以上お話しできません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  'NGの理由：安全を守るための基準を「古い」と切り捨て、変えればよいと提案したため、安全品質担当には危険な発想と映りました。基準は前提として受け止め、「その枠の中でAIをどこまで使えるか」を聞きましょう。',
              },
            ],
          },
          reactions: {
            c05_legal_standard: {
              playerQuestion:
                '法定点検の基準の上で、AIの診断結果はどこまで点検結果として扱えるのでしょうか？ 見逃しがあった場合の責任の所在も教えてください。',
              speakerId: 'c5_aizawa',
              dialogue:
                'はっきり申し上げます。法定点検は国交省の基準で、近接目視が前提です。AIの判定だけで代えることは認められていません。AIが見逃して事故が起きたとき、責任を負うのは私たちですが、その責任分界も今の構想では決まっていません。',
              expression: 'neutral',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '法定基準の壁を暴いた！',
              coachingFeedback:
                '見事です！法定基準と責任分界を直接確認し、AI単独では代替できず責任も負えないという地雷（LM-02）を確定しました。AIの役割を決める決定的な根拠になります。',
            },
            c05_ai_alone: {
              playerQuestion:
                'ここまで伺った現場の実態を踏まえると、AIの判定だけで調書まで出す形が成り立つのか、点検員の確認が必要な部分はどこか、整理して確認させていただけますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                '正直に言うと、写真に写らない浮きや剥離は、ハンマーで叩いた音でしか見つかりません。AIが見逃した橋が崩れたら、責任は私たちにきます。法務の相沢の方が基準に詳しいので、聞いてやってください。',
              expression: 'sweating',
              trustDelta: 8,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s6'],
              feedbackTag: 'partial',
              cutInText: '打音の重みが見えた！',
              coachingFeedback:
                '現場実態（P-01）を根拠にAI単独判定の危うさへ切り込み、現場から打音と責任という本音の輪郭を引き出しました。否定ではなく確認として語れたのが良い点です。次は追加証言⑥で「法定点検の基準と責任分界を確認」か「整理・合意形成」を当てて確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                '点検員の確認なしで調書まで出すとのことですが、いまは何名の点検員が、1橋梁をどのくらい確認していますか？',
              dialogue:
                '今は、有資格の点検員が1橋梁につき2〜3名で確認しています。それを減らしたいのが出発点ですが、基準上どこまで許されるのかは、安全品質の相沢に確認が必要です。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '確認の体制を数字で掴めましたが、基準上の扱いはまだ不明です。追加証言⑥で「法定点検の基準と責任分界を確認」を当てて、基準と責任を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                'AIに判定を任せたい背景には、どんな課題があるのでしょうか？',
              dialogue:
                '点検員の高齢化で、法定の期限に間に合わなくなるのが一番の不安です。判定を任せられれば一気に楽になると考えていて…基準との関係は、相沢に確認してもらえますか。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '背景の不安は見えましたが、基準との関係は未確認です。次は「法定点検の基準と責任分界を確認」で、判定を任せられる範囲を確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                '判定の件は置いておいて、予算と期限を先に確認させてください。',
              dialogue:
                '判定の話はまだ終わっていないのですが…。安全に関わる部分を先に詰めずに、お金の話からですか。',
              expression: 'guarded',
              trustDelta: -8,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：AIによる判定という安全に関わる論点が出た直後に、予算へ話題を移し、重要な話題から逃げた印象を与えました。まず「法定点検の基準と責任分界を確認」で判定の扱いを確かめてから、予算と期限へ進もう。',
            },
            default_miss: {
              playerQuestion: 'AIによる判定について、別の観点から確認させてください。',
              dialogue:
                'AIの精度は年々上がっていますから、判定を任せる方向は間違っていないと思うのですが…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「AIの精度は上がっている」という建前に別の切り口を当てても、技術の進歩を理由に返されます。代わりに「法定点検の基準と責任分界を確認」で、基準と責任を聞こう。',
            },
          },
          chainReactions: {
            c05_legal_standard: {
              playerQuestion:
                '相沢さん、基準と責任の面から、AIの結果をどう扱い、誰が最終的に判定する形なら成り立ちますか？',
              speakerId: 'c5_aizawa',
              dialogue:
                '法定点検の基準では、AIの判定だけでは代替できず、有資格の点検員による最終判定が必要です。見逃したときの責任分界も未整理です。AIは一次スクリーニングと調書のドラフト支援まで、最終判定は点検員が行う形でないと、私は承認できません。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '責任分界チェイン！',
              coachingFeedback:
                '完璧な「輪郭→基準確認」チェイン！AI単独では法定点検を代替できないという地雷（LM-02）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'compliance',
                apRefund: 1,
                bonusTrust: 5,
                label: '法定基準チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。AIの判定だけで調書まで完結させる前提は、基準面の確認がまだ取れていない、という理解で合っていますか？',
              speakerId: 'c5_aizawa',
              dialogue:
                'はい、その通りです。基準と責任の確認が先です。詳しい中身は、私からこのあとお話しします。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現状を言語化！',
              coachingFeedback:
                '実際に聞けた「基準面の確認がまだ」という範囲に絞って整理できました。ただ、基準が具体的に何を求めるのかは、まだ聞けていません。聞けていない中身を推測で言い切らず、「法定点検の基準と責任分界を確認」で確かめよう。',
            },
          },
        },
        {
          id: 'c5_t4',
          phrase: '今年度中に成果を示したい',
          panelId: 'c5_p_budget',
          effectiveCardIds: ['card_budget_deadline', 'c05_legacy_records'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '今年度中の正確な期間と、使えるご予算の上限を教えてください。',
              dialogue:
                '今年度のパイロットとして、予算は800万円、期間は4ヶ月と決まっています。結果が出なければ、来年度は難しいと言われています。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '予算と期間が見えた！',
              coachingFeedback:
                '「800万円・4ヶ月」という予算と期間を握れました。対象範囲（何橋梁で試すか）と過去データの状態はまだ聞けていないので、続けて確認し、この枠で勝つMVPを組み立てる土台にしよう。',
            },
            c05_legacy_records: {
              playerQuestion:
                '過去の点検履歴や図面は、今どんな形で、どこに保管されていますか？ 検索できる状態になっているのは、どのくらいですか？',
              speakerId: 'c5_aizawa',
              dialogue:
                'そういえば、過去20年分の点検履歴は、紙ファイルと古いPDF図面が混ざって保管されています。検索できるデジタルデータは、ごく一部です。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '紙台帳の気配！',
              coachingFeedback:
                '良い一歩！履歴が紙とPDFに分かれているという制約が見えました。予算・期間・対象範囲はまだ聞けていないので、続けて同じカードか「予算と期限は？」で枠を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '今年度中に成果を示したいのは、何か社内の予定があるからでしょうか？',
              dialogue:
                '年度末の役員会で、取り組みの成果を報告する予定でして。期日はなるべく動かしたくなくて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '期日の背景が少し見えました。次は「予算と期限は？」で、具体的な期間・予算・対象範囲を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                '『今年度中』とのことですが、具体的にいつまでに、何が見せられればOKでしょうか？',
              dialogue:
                '年度末の役員会までに、実際に使えるところを一度見せたいんです。何をもって成果とするかは、正直まだ決めきれていなくて…。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！成果を示す期限感は見えてきました。さらに確定させるには「予算と期限は？」や「過去の点検履歴の保管状況を確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '今年度中という期限について確認させてください。',
              dialogue:
                '期限は今年度中という目標ですが…。予算や範囲の話でしたら、そのままお聞きいただければお答えしますよ。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：期限や予算の制約には、遠回しな切り口よりストレートに「予算と期限は？」を使うのが確実です。「期日の背景→予算→試す範囲」の順に聞くと、枠を取りこぼしません。',
            },
          },
          chainReactions: {
            card_budget_deadline: {
              playerQuestion:
                '期間と予算の枠を前提に、最初に試す橋梁の数と、過去の点検履歴の状態まで確定させてください。',
              dialogue:
                'パイロットは3橋梁に絞ります。予算は800万円、期間は4ヶ月です。過去の点検履歴は紙ファイルと古いPDF図面が混ざっていて、全部をデータ化する余裕はありません。',
              expression: 'neutral',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '背景から枠を確定！',
              coachingFeedback:
                '「期日の背景→具体的な枠」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            c05_legacy_records: {
              playerQuestion:
                '履歴が紙とPDFに分かれている前提で、今年度の予算・期間と、最初に試す橋梁の範囲を確定させてください。',
              dialogue:
                '今年度は3橋梁のパイロットで、予算は800万円、期間は4ヶ月です。履歴が紙とPDFのままなので、全部をデータ化する余裕はありません。',
              expression: 'neutral',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '履歴から枠を確定！',
              coachingFeedback:
                '「データの実態→具体的な枠」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c5_s3',
      speakerId: 'c5_kurihara',
      topicLabel: '③ 現場の声',
      text: '土木保全センターの栗原です。うちは現場で目視と打音をやるんですが、橋を1本終えて事務所に戻ってからが、正直いちばんきついんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c5_t5',
          phrase: '事務所に戻ってからが、正直いちばんきつい',
          panelId: 'c5_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c5_p_root'],
          },
          unsafeReactions: {
            c05_ai_alone: {
              playerQuestion:
                '戻ってからがきついなら、AIの判定なんて信用できないのでは？',
              dialogue:
                '現場の負担の話をしているのに、いきなりAIを疑われても…。私は少しでも楽にしたくて相談しているんです。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '現場の気持ちを無視…！',
              coachingFeedback:
                '失敗の原因：内業の中身（何の作業が負担なのか）をまだ掴めていないのに、AIの是非から切り出し、話を聞かない印象を与えました。まず「点検から調書までの流れを聞く」で戻ってからの作業の実態（P-01）を押さえ、「数字・頻度を聞く」で日数を数字にしてから、確認の論点へ進もう。',
            },
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '戻ってからの作業は、1橋梁あたり何日くらいかかっていて、写真や図面は何件くらい扱っていますか？',
              dialogue:
                '写真は1橋梁で1,500枚ほどあって、整理から調書までの内業に数日かかります。ただ、どこまで短くできれば成功なのかの目標は、まだ決めていないんです。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '写真の枚数と日数（数日）を数字で掴めました。ただ「どこまで減れば成功か」という目標はまだ聞けていません。「数字・頻度を聞く」の連続は尋問疲れ（信頼-8）なので、間に「目的とゴールは？」など別の切り口を挟んでから、もう一度成功の目安を確認し、成功指標（P-02）を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '戻ってからの作業が特にきつくなっているのは、どんな背景があるのでしょうか？',
              dialogue:
                '調書は法定の様式で、提出の期限もあります。現場から戻るたびに、その締切に追われるんです。その負担をなんとかしたいというのが出発点です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '調書の期限に追われるという背景の輪郭が掴めました。ただ日数や目標はまだ曖昧です。成功指標（P-02）を確定できるのは、この発言に「数字・頻度を聞く」を当てる手です（整理・合意形成では確定せず、目標の線引きは聞き出せません）。次の手番で「数字・頻度を聞く」を使おう。',
            },
            c05_inspection_flow: {
              playerQuestion:
                '戻ってからの作業というのは、現場から戻って、どんな順番で何をされているのか、流れを教えていただけますか？',
              dialogue:
                '写真を整理して、図面に書き込んで、調書にまとめる、という流れです。ただ、それがどのくらい重いのかは、数字にしないと伝わりにくいかもしれません。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な工程の確認で、内業の流れ（写真整理・図面・調書）が見えてきました。ただ「きつい」の重さはまだ数字になっていません。内業の重さが鍵なので、「数字・頻度を聞く」で日数や件数といった具体的な工数に踏み込もう。',
            },
            c05_ai_alone: {
              playerQuestion:
                '戻ってからの作業が主な負担なら、まずそこを支える形にして、AIの判定は点検員が確認する前提で使う、という考え方で足りませんか？',
              dialogue:
                'そうですね…私たちも、判定までAIに任せるより、戻ってからの作業が軽くなるだけで十分助かります。ただ、どこまで短縮できれば成功なのか、目標の数字はまだ決めきれていなくて。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現場に寄り添う提案！',
              coachingFeedback:
                '内業の実態（P-01）を押さえたうえで、点検員が確認する前提を確かめられたので、現場の共感を得られました。この話題で成功指標まで固めるなら、先に「数字・頻度を聞く」で日数を確認し、AI単独判定の検討は法定基準を聞くターゲットで行おう。',
            },
            default_miss: {
              playerQuestion: '戻ってからの作業の件について、別の観点から確認させてください。',
              dialogue:
                'きついのは事実なんですが、その聞き方だと何を知りたいのか私には掴みにくいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「きつい」という曖昧な負担感に、数字を聞かない別の切り口を当てました。代わりに「数字・頻度を聞く」で日数・件数・作業内容を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '内業は1橋梁あたり何日で、どこまで短くなれば成功と言えるかも、具体的に教えてください。',
              dialogue:
                '1橋梁あたり、内業は約4日、時間にして32時間です。これを1.5日の12時間にできれば成功です。1橋梁で20時間の短縮になります。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「背景→数字」のチェインで成功指標（P-02）を確定！曖昧な負担感を、検証できる目標に落とし込めました。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。いちばんきついのは現場から戻ってからの作業で、あとは『どこまで減れば成功か』の目標を決める必要がある、という理解で合っていますか？',
              dialogue:
                'はい、戻ってからの作業が一番大きいと思います。ただ、どこまで短縮できれば成功なのか、目標の線引きはまだ決められていなくて。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '原因を言語化！',
              coachingFeedback:
                '聞けた「戻ってからの作業が主因」という範囲を整理できました。すでに「数字・頻度を聞く」で写真の枚数と日数を聞いている場合、それは確認済みです。まだ聞けていないのは「どこまで短縮すれば成功か」という目標。別の切り口を挟んでから「数字・頻度を聞く」で目標まで確認し、成功指標（P-02）を確定させよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c5_t1 から解放）
    {
      id: 'c5_s4',
      speakerId: 'c5_kurihara',
      topicLabel: '④ 点検の内業の実態（追加証言）',
      text: '補足させてください。点検で一番重いのは、実は現場の撮影や打音ではなく、戻ってからの写真整理とCAD図面への損傷の書き込み、それに国交省向けの調書作成です。星野さんの言う全自動化がそこを指すかは確認できていませんが、1橋梁で数日は平気で潰れます。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c5_t6',
          phrase: '写真整理とCAD図面への損傷の書き込み',
          panelId: 'c5_p_root',
          effectiveCardIds: ['c05_inspection_flow', 'card_concrete', 'card_summarize'],
          questionChoices: {
            card_summarize: [
              {
                id: 'c5_t6_sum_best',
                utterance:
                  '整理させてください。点検で一番重いのは、戻ってからの写真整理・CAD図面への損傷の書き込み・調書作成の内業で、まずここを軽くすることを最初のテーマにして、少数の橋梁で効果を測る、という前提で合意してよろしいでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの合意の握り方：最初の主題（戻ってからの内業）と検証の単位（少数の橋梁）を言語化して、小さく始めて効果を測る道筋を握れています。構想の話に流されず、現場の困りごとが起点になりました。',
              },
              {
                id: 'c5_t6_sum_ok',
                utterance:
                  '内業の効率化を中心にしつつ、並行して現場撮影から判定までを含めた全自動化も同時に検討していく、という形で合意してよろしいでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'なるほど、内業も全自動化も両方進めるのは良さそうですが、どちらが主役なのかが見えませんね。現場の点検員からすると、結局いつ楽になるのかが分からなくて不安です。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：内業を中心に据える方向は正しいのですが、全自動化を同時進行にすると焦点がぼやけます。「最初の主題は内業、全自動化は効果を見てから」と優先順位まで握るとベストです。',
              },
              {
                id: 'c5_t6_sum_bad',
                utterance:
                  '内業の件はあとに回して、まずドローンによる現場の撮影と判定の全自動化から着手する、という前提で合意してよろしいでしょうか？',
                grade: 'bad',
                dialogueOverride:
                  '内業を後回しにして、現場の自動化から始めるんですか？ それだと戻ってからの数日がそのまま残りますし、効果が見えるのもずっと先になりますよね。ちょっと納得しづらいです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：現場の一番重い負担を後回しにして、派手な部分から始める前提は、効果が見えるまで長くかかる甘い合意です。現場の共感を失い、信頼を損ねました。',
              },
            ],
          },
          reactions: {
            c05_inspection_flow: {
              playerQuestion:
                'つまり、点検員の方の一日で言うと、現場の撮影や打音よりも、戻ってからの写真整理や図面への書き込み、調書作成が一番重い、ということですね？',
              dialogue:
                'そうなんです！ 現場は1.5日ほどで済むのに、戻ってからの内業が約4日かかります。全自動化との対応や、最初のテーマにするかは、星野さんも含めて別途合意させてください。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '構想の言葉を現場の工程に翻訳して真因を確定！依頼の「全自動化」を「戻ってからの内業の負担の軽減」へ再定義できたのがFDEの醍醐味です。',
            },
            card_concrete: {
              playerQuestion:
                'その内業は、1橋梁あたり何日で、写真や図面はどのくらいの量を扱っていますか？',
              dialogue:
                '1橋梁あたり、写真が約1,500枚、内業が約4日です。写真を整理して、CAD図面に損傷を書き込んで、調書にまとめる、という手作業の積み重ねです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因確定！',
              coachingFeedback:
                '追加証言を逃さず定量で確定！「1橋梁で約4日の内業」という泥臭い実態を、数字で語れるようになりました。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。点検で一番重いのは、戻ってからの写真整理・CAD図面への損傷の書き込み・調書作成の内業で、全自動化との対応や初期テーマへの採用は別途、星野さんも含めて合意する、という認識で合っていますか？',
              dialogue:
                'はい、その通りです！ 現場の負担は戻ってからの内業で、構想との関係や最初のテーマは改めて合意しましょう。整理していただいて、スッキリしました。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '認識一致！',
              coachingFeedback:
                '見事なパラフレーズ（言い換え要約）！輪郭が出た真因を言語化して確定し、信頼度も高められました。',
            },
            default_miss: {
              playerQuestion: 'その作業について確認させてください。',
              dialogue:
                '内業が大変なのは間違いないんですが、もう少し整理して確認してもらえると助かります。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'あと一歩で真因確定！すでに輪郭が出ている追加証言には、「点検から調書までの流れを聞く」「数字・頻度を聞く」「整理・合意形成」でトドメを刺そう。',
            },
          },
          chainReactions: {
            c05_inspection_flow: {
              playerQuestion:
                '現場の撮影や打音よりも、戻ってからの写真整理・図面への書き込み・調書作成が一番重い、と確定してよろしいですか？ 全自動化との対応は別途合意する前提で。',
              dialogue:
                'おっしゃる通りです！ 一番重いのは、戻ってからの内業です。全自動化との対応や最初のテーマにするかは、星野さんも含めて別途合意しましょう。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '工程チェイン確定！',
              coachingFeedback:
                '完璧な工程チェイン確定！AP1返却＋信頼UPしつつ、提案デッキの要となる真因パネル（P-01）をロックしました！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '真因確定チェイン！',
              },
            },
            card_concrete: {
              playerQuestion:
                '内業は1橋梁あたり何日で、写真は何枚くらいを手作業で扱っていますか？',
              dialogue:
                '1橋梁で写真が約1,500枚、内業が約4日です。手作業で積み上げているので、確かに無駄が大きいですね。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「全自動化→内業の日数」の流れで真因を数字ごと確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますね。点検で一番重いのは、戻ってからの写真整理・図面への書き込み・調書作成で、全自動化との対応や初期テーマ採用は別途、星野さんも含めて合意する、という認識で確定してよいですか？',
              dialogue:
                'まさにその通りです！ 一番重いのは戻ってからの内業で、構想との対応は改めて合意しましょう。全自動化という言葉を外して整理できました。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '整理・合意形成で真因確定！',
              coachingFeedback:
                '輪郭（hinted）を的確に言語化して確定！これぞ「整理・合意形成」の正しい使い方です。',
            },
          },
        },
      ],
    },
    // 追加証言②（c5_t2 から解放）
    {
      id: 'c5_s5',
      speakerId: 'c5_kurihara',
      topicLabel: '⑤ 現場の条件（追加証言）',
      text: '正直に言うと、山間部の路線やトンネルの中は携帯の電波が入りません。それに橋の上は交通規制の時間が限られていて、風の強い日はドローンも飛ばせないんです。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c5_t7',
          phrase: '携帯の電波が入りません',
          panelId: 'c5_p_offline',
          effectiveCardIds: ['c05_site_conditions', 'c05_ai_alone', 'card_summarize'],
          partialCardIds: ['card_concrete'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c5_p_root'],
          },
          unsafeReactions: {
            c05_ai_alone: {
              playerQuestion:
                '電波が入らないなら、そもそもAIなんて使えないのでは？',
              dialogue:
                'いきなり「AIが使えない」と言われると、立場上ちょっと困ります。まず現場で何が重いのかを聞いてからにしてもらえませんか。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の作業実態（P-01）を掴む前に「AIが使えない」と切り出し、否定から入ったと警戒されました。まず「点検から調書までの流れを聞く」で実態を掴み、根拠を持って提案しよう。',
            },
          },
          reactions: {
            c05_site_conditions: {
              playerQuestion:
                '電波が入らない場所では、どんな形で撮影や保存を行っていて、飛行の条件はどうなっていますか？',
              dialogue:
                '圏外の所では、機材の中に保存するしかありません。戻ってからデータを取り出しています。飛行は、規制時間の短さと風が一番のネックです。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '圏外地雷を暴いた！',
              coachingFeedback:
                '「現場は動くを信じるな」の実践！現場の通信と飛行の条件を確認し、リアルタイム診断が現場で動かないという地雷（LM-01）を一撃で確定しました。',
            },
            c05_ai_alone: {
              playerQuestion:
                '電波が入らない現場だと、その場でAIに診断させるより、現場では撮影と保存に徹して、診断は戻ってから行う形の方が現実的ではありませんか？',
              dialogue:
                'その通りです。現場では撮って保存するだけにして、診断は戻ってからまとめて回す方が、現実的です。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場で診断は動かない！',
              coachingFeedback:
                '根拠を持って運用の前提を示す好例です。AIの使い方を、否定ではなく現実的な代案として提示できました。',
            },
            card_summarize: {
              playerQuestion:
                '栗原さん、整理させてください。山間部とトンネルは圏外で、交通規制と強風で飛行も制限される、という認識で合っていますか？',
              dialogue:
                'その通りです。電波が入らず、飛ばせる時間も限られます。言葉にしてもらえて助かります。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '地雷を言語化！',
              coachingFeedback:
                '現場で語られた圏外と飛行制限を的確に言語化して、現場条件の地雷（LM-01）を確定できました。運用の進め方（オフライン撮影や事後処理）は、現場の実態（P-01）と合わせて別に合意しましょう。',
            },
            card_concrete: {
              playerQuestion:
                '具体的に、圏外になる区間は管理路線のどのくらいで、ドローンを飛ばせる時間は1日どのくらいですか？',
              dialogue:
                '山間部とトンネル区間はかなりの割合で、飛ばせる時間は規制のある日で数時間です。正確な割合までは、今すぐには出せません…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！圏外区間が多く、飛行時間も限られることは掴めました。さらに確定させるには「現場の通信・飛行条件を確認」や「整理・合意形成」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '現場の条件について確認させてください。',
              dialogue:
                '圏外なのは事実なんですが、まず通信や飛行の条件を具体的に確認してもらえると助かります。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                '栗原センター長から決定的な手がかりが出ています！「現場の通信・飛行条件を確認」か「整理・合意形成」で地雷を確実にロックしよう。',
            },
          },
          chainReactions: {
            c05_site_conditions: {
              playerQuestion:
                '電波が入らず、飛ばせる時間も限られる前提で、現場ではどこまでを行い、残りはどうする必要がありますか？',
              dialogue:
                '現場では撮影して保存するところまでです。診断や整理は、戻ってからまとめて行う形に組み立てないと、現場では動きません。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場条件チェイン！',
              coachingFeedback:
                '完璧なチェイン！「現場で動くか」の前提を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '現場条件チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますね。山間部とトンネルは圏外で、交通規制や強風でドローンも制限される、という実態を、まず共通認識として確定してよいですか？',
              dialogue:
                'その通りです。星野さんにもはっきり伝わったと思います。使い方の進め方は、また相談させてください。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '整理・合意形成で地雷確定！',
              coachingFeedback:
                '輪郭（hinted）を逃さず言語化して確定！聞けた事実に限定して整理できたので、「整理・合意形成」で現場条件の地雷を確実に仕留められます。',
            },
          },
        },
      ],
    },
    // 追加証言③（c5_t3 から解放）
    {
      id: 'c5_s6',
      speakerId: 'c5_aizawa',
      topicLabel: '⑥ 安全品質の見解（追加証言）',
      text: '安全品質の相沢です。法定点検は国交省の基準で、5年に1度の近接目視が前提です。AIの判定だけで代えることは認められていませんし、見逃した場合の責任の所在も決まっていません。',
      initiallyVisible: false,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c5_t8',
          phrase: 'AIの判定だけで代えることは認められていません',
          panelId: 'c5_p_hitl',
          effectiveCardIds: ['c05_legal_standard', 'c05_ai_alone', 'card_summarize'],
          partialCardIds: ['card_concrete'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c5_p_root'],
          },
          unsafeReactions: {
            c05_ai_alone: {
              playerQuestion:
                '基準で認められていないなら、AIなんて入れない方がいいのでは？',
              dialogue:
                'いきなり「AIは入れない方がいい」と言われると、私の立場では対応に困ります。まず現場で何が起きているかを聞いてからにしてもらえませんか。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の作業実態（P-01）を掴む前に「AIは入れない方がいい」と切り出し、否定から入ったと警戒されました。まず「点検から調書までの流れを聞く」で実態を掴み、AIの使いどころを根拠とともに提案しよう。',
            },
          },
          reactions: {
            c05_legal_standard: {
              playerQuestion:
                '基準の上で、AIの結果はどこまで扱えて、最終的な判定は誰が行う形になりますか？',
              dialogue:
                'AIの結果は参考情報までで、最終判定は有資格の点検員が行います。AIが見逃した場合の責任分界も、事前に決めておかなければ、法定点検としては承認できません。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '法定基準の壁を暴いた！',
              coachingFeedback:
                '「安全は後回しにするな」の実践！基準上の扱いと責任分界を確認し、AI単独では法定点検を代替できないという地雷（LM-02）を一撃で確定しました。',
            },
            c05_ai_alone: {
              playerQuestion:
                '基準上AIだけで完結できないなら、AIは一次スクリーニングと調書の下書きに使い、最終判定は点検員が行う、という役割分担が前提になりませんか？',
              dialogue:
                'その通りです。AIの役割を一次スクリーニングと調書のドラフト支援に絞り、最終判定は点検員が行う形であれば、基準との整合は説明できます。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '役割分担の前提を確認！',
              coachingFeedback:
                '根拠を持って役割分担を示す好例です。AIを否定せず、基準の範囲で使える軽い形として提示できました。',
            },
            card_summarize: {
              playerQuestion:
                '相沢さん、整理させてください。法定点検では近接目視が前提で、AIの判定だけでは代替できず、見逃し時の責任の所在も決まっていない、という認識で合っていますか？',
              dialogue:
                'その通りです。基準上の制約と、責任の所在が決まっていないことが課題です。言葉にしてもらえて助かります。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '地雷を言語化！',
              coachingFeedback:
                '安全品質担当が話した基準上の制約と責任の未整理を的確に言語化して、法定基準の地雷（LM-02）を確定できました。AIの役割分担は、現場の実態（P-01）と合わせて別に合意しましょう。',
            },
            card_concrete: {
              playerQuestion:
                '具体的に、基準上は誰がどんな資格で、何を確認すれば点検結果として認められますか？',
              dialogue:
                '基準で定められた資格を持つ点検員が、近接して目視と打音で確認することが前提です。細かい条文の扱いは、個別に確認が必要です。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！有資格の点検員の目視と打音が前提だと掴めました。さらに確定させるには「法定点検の基準と責任分界を確認」や「整理・合意形成」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '基準の件について確認させてください。',
              dialogue:
                '基準上の制約は事実なんですが、まず何を確認したいのか、具体的に聞いてもらえると助かります。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                '相沢担当から決定的な手がかりが出ています！「法定点検の基準と責任分界を確認」か「整理・合意形成」で地雷を確実にロックしよう。',
            },
          },
          chainReactions: {
            c05_legal_standard: {
              playerQuestion:
                '基準上AIだけでは代替できず、責任の所在も未整理とのことですが、AIはどこまで、点検員はどこからを担う形にすべきですか？',
              dialogue:
                'AIは一次スクリーニングと調書のドラフト支援まで、最終判定は有資格の点検員です。責任分界もその形で整理すれば、法定点検として説明できます。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '責任分界チェイン！',
              coachingFeedback:
                '完璧なチェイン！AIの役割と最終判定者を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'compliance',
                apRefund: 1,
                bonusTrust: 5,
                label: '法定基準チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますね。法定点検ではAI単独の判定では代替できず、責任の所在も未整理、という実態を、まず共通認識として確定してよいですか？',
              dialogue:
                'その通りです。星野部長にもはっきり伝わったと思います。AIの使い方は、また相談させてください。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '整理・合意形成で地雷確定！',
              coachingFeedback:
                '輪郭（hinted）を逃さず言語化して確定！聞けた事実に限定して整理できたので、「整理・合意形成」で法定基準の地雷を確実に仕留められます。',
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
          'ここまでで見えてきた現場の実態と制約を一度整理させてください。構想の言葉ではなく、点検の現場で実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue:
          'おお…構想の言葉ではなく現場の実態で整理してもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c5_hoshino',
        expression: 'impressed',
        trustDelta: 15,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、星野部長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c05_hitl_mvp',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c5_p_root', 'c5_p_offline', 'c5_p_hitl', 'c5_p_budget'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでの内容を整理すると、AIには最終判定を任せず、現場ではオフラインで撮影して保存し、戻ってから事後処理でひび割れ候補のマーキングと国交省向け調書のドラフトを自動で作る。最終判定は有資格の点検員が行い、今年度の3橋梁・800万円・4ヶ月で内業時間が減るかを測る。この約束から始めるのはいかがでしょうか？',
        dialogue:
          '……全自動化と言っていた私が恥ずかしいくらい、分かりやすい約束ですね。これなら現場も安全品質も納得できますし、年度末の役員会でも「何をやって、内業がどれだけ減ったか」を堂々と報告できます。ぜひ、この形で進めましょう。',
        speakerId: 'c5_hoshino',
        expression: 'impressed',
        trustDelta: 15,
        additionalPanelUpdates: [{ panelId: 'c5_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「HITL支援MVP」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！AIに最終判定を任せず、現場・安全品質・経営企画の全員が同じ言葉で合意できる最小の約束（BT-01）を鮮やかに切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：解く課題とAIの役割',
      promptQuestion: 'まず何を解決し、AIにどこまで任せる？',
      options: [
        {
          id: 'c5_opt_app_risky',
          chapterId: 'approach',
          title: 'ドローン×AIで点検の判定から調書作成まで全自動化し、点検員の確認を省く',
          summary:
            '構想通り、ドローンで撮影した画像をAIが診断して損傷を判定し、点検員の確認なしで調書まで自動で出す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '判定まで全自動の一気通貫アプローチ',
          merit:
            '点検にかかる人手を大きく減らせる構想で、コスト半減のインパクトが強い。',
          assumption:
            'AIの判定だけで法定点検の結果として認められ、見逃しが起きたときの責任分界も整理済みであること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            'AI単独の判定は法定点検として認められず、見逃し時の安全責任も負えない。承認が下りない、または事故時に責任を問われる恐れ！',
        },
        {
          id: 'c5_opt_app_acc',
          chapterId: 'approach',
          title: '戻ってからの写真整理・調書作成をAIで効率化し、AIの出力をそのまま結果とする',
          summary:
            '現場作業はそのままに、戻ってからの写真整理とCAD図面への損傷の書き込み、調書作成をAIで効率化し、AIの出力をそのまま点検結果として提出する案。',
          requiredPanelIds: ['c5_p_root'],
          grade: 'accepted',
          tagline: '内業効率化アプローチ',
          merit:
            '現場で一番重い内業を直接減らせ、効果が分かりやすい。',
          assumption:
            'AIの出力を有資格の点検員が確認する工程を設けなくても、法定点検の結果として提出できること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c5_opt_app_best',
          chapterId: 'approach',
          title: '内業をAIで支援し、最終判定は有資格の点検員が行う',
          summary:
            'ひび割れ候補のマーキングと調書ドラフトの作成までをAIが支援し、損傷の最終判定は有資格の点検員が打音の結果と合わせて行う案。責任分界もこの形で整理する。',
          requiredPanelIds: ['c5_p_root', 'c5_p_hitl'],
          grade: 'best',
          tagline: '人が最終判定する支援アプローチ',
          merit:
            '現場で一番重い内業を減らしつつ、法定点検の基準と責任分界にも沿って進められる。',
          assumption:
            '点検員がAI候補を確認する時間を確保でき、全自動化ではなく支援から始めることを経営層が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-02',
          targetObjectionSpeaker: '相沢担当の反論に特効！',
        },
      ],
    },
    {
      slotId: 'operation',
      chapterNumber: 2,
      label: '第2章：現場での使い方（通信と処理の方式）',
      promptQuestion: 'ドローンとAIを、現場でどう動かす？',
      options: [
        {
          id: 'c5_opt_ops_risky',
          chapterId: 'operation',
          title: '現場でドローン映像をクラウドへ送り、その場でAI診断する',
          summary:
            '現場でドローン映像をモバイル回線でクラウドへ送り、その場でAIが診断して結果を確認しながら点検する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '現場即時クラウド診断',
          merit:
            '現場でその場で結果が分かり、見逃しを撮り直しで防げる。',
          assumption:
            '現場でも安定したモバイル通信が確保でき、交通規制や天候の制約の中でも撮影を完了できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '山間部・トンネルは圏外で、規制と強風で飛行も制限される。現場でAI診断が動かず、点検が止まる恐れ！',
        },
        {
          id: 'c5_opt_ops_acc',
          chapterId: 'operation',
          title: '現場で撮影した写真を、通信の入る場所で順次クラウドへ送って診断する',
          summary:
            '現場での撮影は従来通りとし、通信が入る場所に移動した際に写真を順次クラウドへ送って診断し、戻る前に結果を確認する案。',
          requiredPanelIds: ['c5_p_root'],
          grade: 'accepted',
          tagline: '通信可能箇所でのアップロード方式',
          merit:
            '現場で撮影した写真を戻る前から処理でき、内業の待ち時間を減らせる。',
          assumption:
            '各橋梁の近くに通信の入る場所があり、規制時間内に移動して送信しても作業に支障が出ないこと。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（内業の実態）',
        },
        {
          id: 'c5_opt_ops_best',
          chapterId: 'operation',
          title: 'オフライン端末で撮影・保存し、戻ってから事後バッチで処理する',
          summary:
            '現場ではオフラインで動く端末で撮影して保存し、打音と目視は点検員が従来通り行う。AIによる診断は、戻ってから事後にまとめて処理する案。',
          requiredPanelIds: ['c5_p_offline', 'c5_p_root'],
          grade: 'best',
          tagline: 'オフライン撮影＋事後処理方式',
          merit:
            '圏外や飛行制限の現場でも運用でき、現場の作業を止めずに内業を減らせる。',
          assumption:
            '現場の端末に大量の写真を安全に保存でき、戻ってからの処理を待つ運用を、点検員が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + P-01',
          targetObjectionSpeaker: '栗原センター長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'kpi',
      chapterNumber: 3,
      label: '第3章：成果の測り方（効果と安全）',
      promptQuestion: '何をどう測れば「成功した」と言える？',
      options: [
        {
          id: 'c5_opt_kpi_risky',
          chapterId: 'kpi',
          title: '点検コスト半減と全自動化率をゴールにする',
          summary:
            '役員会で報告できるよう、点検コストの削減率と、自動化できた工程の割合を成果として示す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'コスト半減・自動化率アピール型',
          merit:
            '数字が分かりやすく、構想のインパクトを経営層に示しやすい。',
          assumption:
            '今年度の枠でコスト半減を算出するだけの実績データがあり、見逃しや確認漏れは別の場で管理できること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '何を減らせたかの根拠が弱く、品質の確認もないため、役員に「見逃しは大丈夫か」と問われた瞬間に崩れるリスク大！',
        },
        {
          id: 'c5_opt_kpi_acc',
          chapterId: 'kpi',
          title: '1橋梁あたりの内業時間の短縮を計測する',
          summary:
            '1橋梁あたりの内業が4日から何日に減ったかを、橋梁ごとに計測して報告する案。',
          requiredPanelIds: ['c5_p_metric'],
          grade: 'accepted',
          tagline: '内業時間削減KPI型',
          merit:
            '現場の負担減が数字で見え、導入効果が分かりやすい。',
          assumption:
            '時間の短縮だけを成果として扱い、AI候補の見逃しや誤検知の品質は、導入後に別途検討してよいこと。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c5_opt_kpi_best',
          chapterId: 'kpi',
          title: '内業時間の短縮に加え、AI候補の見逃し・誤検知も点検員の確認結果と突き合わせて測る',
          summary:
            '1橋梁あたり内業を4日から1.5日へ短縮できたかを測るとともに、AIが付けた候補と有資格の点検員の最終判定を突き合わせ、見逃しと誤検知の件数も計測して報告する案。',
          requiredPanelIds: ['c5_p_metric', 'c5_p_hitl'],
          grade: 'best',
          tagline: '効果と安全を両面で測る設計',
          merit:
            '時間の削減と品質の両方を数字で示せ、法定点検としての説明にも使える。',
          assumption:
            '点検員が最終判定の結果を記録する手間を受け入れ、見逃しの定義を安全品質担当と事前に合意できること。',
          tradeoff: { speed: 2, impact: 3, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-02 + LM-02',
          targetObjectionSpeaker: '星野部長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'mvp',
      chapterNumber: 4,
      label: '第4章：最初の合意（今年度のMVP）',
      promptQuestion: '今年度、最初に全員と交わす約束を何にする？',
      options: [
        {
          id: 'c5_opt_mvp_risky',
          chapterId: 'mvp',
          title: '全路線の橋梁・トンネルへ展開する全自動点検ロードマップを約束する',
          summary:
            '構想通り、全路線の橋梁とトンネルを対象とした全自動点検のロードマップを示し、段階的に展開することを約束する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全路線展開先行型',
          merit:
            '大きなビジョンを共有でき、役員会での見栄えが良い。',
          assumption:
            '今年度の検証で成果と安全性を示したうえで、追加予算と段階ごとの承認を得て展開へ進める前提を、関係者が共有できること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '今年度の枠で何を検証するかが具体化されないまま着手するため、範囲が膨らみ、成果も未証明のまま炎上するリスク大！',
        },
        {
          id: 'c5_opt_mvp_acc',
          chapterId: 'mvp',
          title: '今年度は3橋梁でAI画像診断を試し、結果を見て判断する',
          summary:
            '今年度のパイロット3橋梁を対象に、AI画像診断を試験導入し、結果を見てから次の方針を決める案。',
          requiredPanelIds: ['c5_p_budget'],
          grade: 'accepted',
          tagline: '小規模トライアル型',
          merit:
            '対象を絞るため始めやすく、予算と期間の枠にも収めやすい。',
          assumption:
            '診断の範囲や成功の測り方、最終判定者は、試しながら決めても問題ないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期間・3橋梁の枠）',
        },
        {
          id: 'c5_opt_mvp_best',
          chapterId: 'mvp',
          title: 'ひび割れ候補マーキングと調書ドラフト自動生成のHITL支援MVPを3橋梁で検証する',
          summary:
            'オフライン撮影した写真から、AIがひび割れ候補をマーキングし、国交省向け調書のドラフトを自動で作る。最終判定は有資格の点検員が行い、今年度の3橋梁・800万円・4ヶ月で内業時間の短縮を検証する約束。',
          requiredPanelIds: ['c5_p_breakthrough', 'c5_p_budget'],
          grade: 'best',
          tagline: '点検員確認前提の小さな先行導入',
          merit:
            '現場・安全品質・経営企画が同じ言葉で合意でき、役員会で成果を報告しやすい。',
          assumption:
            '3橋梁の結果をもとに、次の展開を判断することに全員が同意すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + C-01',
          targetObjectionSpeaker: '星野部長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c5_syn_human_in_loop',
      requiredOptionIds: ['c5_opt_app_best', 'c5_opt_ops_best'],
      bonusScore: 15,
      label: '人が判定×オフライン運用',
      description:
        '最終判定は有資格の点検員、現場はオフラインで撮影。法定基準と現場条件の両方に噛み合った！',
    },
    {
      id: 'c5_syn_measurable_promise',
      requiredOptionIds: ['c5_opt_kpi_best', 'c5_opt_mvp_best'],
      bonusScore: 15,
      label: '効果と安全を測る約束',
      description:
        '内業時間の短縮と見逃しの両方を測れる形で、小さく約束。役員会でも堂々と報告できる！',
    },
    {
      id: 'c5_syn_grand_slam',
      requiredOptionIds: [
        'c5_opt_app_best',
        'c5_opt_ops_best',
        'c5_opt_kpi_best',
        'c5_opt_mvp_best',
      ],
      bonusScore: 15,
      label: '老朽化点検DX・完全攻略プラン',
      description:
        '課題・現場運用・成果・約束のすべてを、現場の事実と法定基準に根ざして組み立てた、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c5_obj1',
      order: 1,
      speakerId: 'c5_aizawa',
      argument:
        'AIが見逃して橋に事故が起きたら、誰がどう責任を取るのですか？ 国交省の法定点検の基準に、この提案が適合すると説明できる根拠を示してください。',
      weaknessHint:
        '「基準上AI単独では代替できない事実」と「最終判定を誰が担うか」を示す証拠を出そう！',
      counterPanelIds: ['c5_p_hitl', 'c5_p_breakthrough'],
      requiredEvidenceCount: 1,
      successCutIn: '基準と責任を押さえた！',
      successDialogue:
        '…なるほど。基準上AIだけでは代替できず、最終判定は有資格の点検員が担うという前提を押さえているのなら、責任の所在も整理できます。この点は安心しました。',
      failDialogue:
        '基準への適合も、責任の所在も説明がないままでは、安全品質の立場として承認できません。',
      successCoaching:
        '相沢担当が恐れているのは、基準違反と事故時の責任の宙づりです。LM-02（AI単独判定は不可・最終判定は有資格点検員）か、BT-01（点検員の確認を前提にしたMVP）のいずれかで、基準の枠の中で語れたのが勝因です。AIを否定せず、役割の線引きを示すのが定石です。',
      failCoaching:
        '相沢担当の懸念は「基準に適合するか」「見逃したとき誰が責任を負うか」の2点です。LM-02（AI単独判定は法定点検を代替できず、最終判定は有資格点検員）か、BT-01（HITL支援MVP）のように、基準と責任に答える根拠を出す必要がありました。コストや期限の話では、安全への不安に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c5_obj2',
      order: 2,
      speakerId: 'c5_kurihara',
      argument:
        'トンネルの中も山の橋も電波は入らんし、橋の上は規制と風でドローンも自由には飛ばせない。それに、ひび割れは写真だけじゃなく、ハンマーで叩いた音でも見るもんだ。現場を分かって言っているのか？',
      weaknessHint:
        '「圏外・規制・強風という現場条件（LM-01）」に加えて、「打音など点検員の確認が必要な理由（LM-02）か、現場で一番重い内業（P-01）」を示そう！',
      counterPanelIds: ['c5_p_offline', 'c5_p_hitl', 'c5_p_root'],
      mustIncludePanelIds: ['c5_p_offline'],
      requiredEvidenceCount: 2,
      successCutIn: '現場の条件で納得させた！',
      successDialogue:
        '…現場の条件は押さえているな。電波が無い前提で、点検員の目と耳が要る仕事は残す、という話なら聞く価値はある。',
      partialSuccessDialogue:
        'ほう、現場の条件は分かっているようだな。ただ、それだけでは現場の仕事がどう変わるのかが見えん。もう一つ、材料を見せてくれ。',
      failDialogue:
        '現場を知らん人間の理想論だな。電波も無い山の中で、その話が通用すると思っているのか。',
      successCoaching:
        '栗原センター長が見ているのは、現場で本当に動くかどうかです。LM-01（圏外・交通規制・強風）で現場条件を押さえ、LM-02（打音と最終判定は点検員）かP-01（現場より重い内業）を添えて、現場の仕事を奪わず楽にする話として語れたのが勝因です。',
      partialCoaching:
        'LM-01（現場は圏外で、規制と強風で飛行も制限される）だけでは、「現場条件を知っている」止まりです。LM-02（打音と最終判定は点検員）かP-01（現場より重い内業）を組み合わせて初めて、「現場の仕事がどう変わるか」まで答えられます。',
      failCoaching:
        'センター長の焦点は「現場で動くか」「打音など自分たちの仕事はどうなるか」です。LM-01（圏外・交通規制・強風）を軸に、LM-02かP-01の2枚で、現場の事実に基づく説明を示す必要がありました。予算や期限の話では、現場の不安に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c5_obj3',
      order: 3,
      speakerId: 'c5_hoshino',
      argument:
        '構想では全自動化でコスト半減と言っていたのに、書類仕事の効率化止まりでは小さすぎませんか？ 役員会で胸を張って報告できる成果になるのか、根拠を示してください。',
      weaknessHint:
        '「点検でいちばん重い内業の実態（P-01）」に加えて、「効果を測れる成功指標（P-02）や、最初の約束（BT-01）」を示し、部長が守りたい役員会での立場に答えよう！',
      counterPanelIds: ['c5_p_root', 'c5_p_metric', 'c5_p_breakthrough'],
      mustIncludePanelIds: ['c5_p_root'],
      requiredEvidenceCount: 2,
      successCutIn: '小さく見えない理由を示した！',
      successDialogue:
        'なるほど…点検でいちばん時間を食っているのは、現場よりも戻ってからの作業だったんですね。そこに狙いを定めて、効果を確かめられる形なら、役員会でも説明できそうです。',
      partialSuccessDialogue:
        'うーん、現場の実態は分かりましたが…それだけでは役員会で胸を張れる成果の根拠としては、まだ弱いです。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'それでは役員会で「で、何が変わったのか」と聞かれて終わりです。現場で何が変わるのかが分かる根拠がないと、この提案は認められません。',
      successCoaching:
        '部長が恐れているのは「小さく見えること」です。P-01（現場より重い戻ってからの内業）で「なぜそこを狙うのか」を、P-02（4日→1.5日の成功指標）かBT-01（最初の約束）のいずれかで「何を報告すれば強いのか」を示し、構想を否定せず「勝てる順番」として語れました。',
      partialCoaching:
        'P-01（戻ってからの内業が一番重い）だけでは、「現場の実態を知っている」止まりです。P-02（効果を測れる成功指標）かBT-01（今年度の最初の約束）を組み合わせて初めて、「小さく見える」不安から「勝てる順番」へ納得してもらえます。',
      failCoaching:
        '部長の本音は「役員会で小さく見られたくない」です。P-01（現場より重い内業）を軸に、P-02かBT-01の2枚で、狙いの根拠と報告できる成果を示す必要がありました。法定基準や現場条件の話では、構想が小さいという不安に答えていません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  interruptEvent: {
    id: 'c5_interrupt_board',
    triggerAfterTurn: 3,
    speakerId: 'c5_hoshino',
    title: '突発ムチャぶり：役員会資料に「全自動」と書いて！',
    promptDialogue:
      'あ、そうだ。来週の役員会向けに、『AIが橋の健全度を全自動で判定します』と資料に入れておいてもらえますか？ 全自動と言い切った方が通りがいいので！',
    choices: [
      {
        id: 'c5_int_a',
        label: '全自動と言い切る資料を今夜までに作ると引き受ける',
        utterance:
          'かしこまりました。『AIが橋の健全度を全自動で判定』と明記した資料を、今夜までにお作りします。',
        grade: 'bad',
        replyDialogue:
          'なるほど……。これで役員会でも通りそうですが、本当に中身は伴うんですよね？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '根拠の確認なしに「全自動」と言い切る資料は、役員会で「見逃したときの責任は？」と突っ込まれて崩れます。相手の希望を引き受ける前に、何を自動化する資料なのかを確認しましょう。',
      },
      {
        id: 'c5_int_b',
        label: '「全自動」と書きつつ、点検員の確認を小さく添える',
        utterance:
          'それでは『全自動』と書いたうえで、『点検員の確認を併用』と小さく添えておきます。詳細は役員会の後でご相談させてください。',
        grade: 'ok',
        replyDialogue:
          'ああ、小さく添えるなら体裁は保てますね。ただ役員に聞かれたら、少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '書き方を抑える工夫は悪くありません。ただ、聞かれたときに説明できない言葉を残す不安は消えません。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c5_int_c',
        label: '自動化する工程と、点検員が確認する工程を分けて示す',
        utterance:
          '役員会で通りやすいのは、中身が説明できる形かと思います。『自動化する工程』と『点検員が最終確認する工程』を分けて、それぞれ何が減るのかを一言添えた形でご提案してもよろしいですか？',
        grade: 'best',
        replyDialogue:
          'なるほど、何が減るのかが一言あれば、役員会でも説明できますね。その整理でお願いします。',
        replyExpression: 'impressed',
        trustDelta: 8,
        apDelta: 1,
        coachingFeedback:
          '相手の「全自動と言い切りたい」という本音を受け止めつつ、工程ごとに説明できる形へ翻訳できました。構想の言葉を現場の工程に直して整理するのが、このケースの核心です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c5_burn_offline_dead',
      triggerMissingPanelIds: ['c5_p_offline'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c5_opt_ops_risky', 'c5_opt_ops_acc'],
      monthsLater: 3,
      title: '圏外のトンネルでAI診断が動かず、点検が止まる',
      summary:
        '現場でクラウドに繋がる前提で着工した結果、山間部やトンネルでAI診断が動かず、規制時間内に点検を終えられなくなった。',
      story:
        '現場でその場診断ができると見込んで着工した3ヶ月後。山間部の橋でもトンネルの中でも電波は入らず、タブレットの診断は『通信エラー』のまま。交通規制の時間は刻々と過ぎ、点検員は結局いつもの目視と野帳に戻った。撮影が足りず、もう一度規制を申請して撮り直す羽目になり、導入前より手間が増えてしまった…。',
      lesson:
        'AIを現場に持ち込む前に、通信・飛行・規制の条件を確認せよ。現場で動かない仕組みは、点検を止めるだけである。',
      recommendedCardId: 'c05_site_conditions',
    },
    {
      id: 'c5_burn_ai_alone_liability',
      triggerMissingPanelIds: ['c5_p_hitl'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c5_opt_app_risky', 'c5_opt_app_acc'],
      monthsLater: 4,
      title: 'AIの見逃しが発覚し、法定点検が不適合に',
      summary:
        '有資格の点検員の最終確認を置かずにAIの判定を結果として提出した結果、見逃しが発覚し、法定点検として認められず再点検となった。',
      story:
        'AIの出力をそのまま調書にして提出した4ヶ月後。供用中の橋でコンクリート片が落下する事象が発生した。原因を調べると、打音でしか見つからない浮きをAIが見逃しており、有資格の点検員は誰も確認していなかった。法定点検としては不適合と判断されて再点検を命じられ、見逃しの責任分界も決まっていなかったため、社内外で責任の押し付け合いになってしまった…。',
      lesson:
        '法定点検の基準と責任分界を、着手前に確認せよ。AIは一次スクリーニングまで、最終判定は有資格者が行う前提でなければ、安全責任は負えない。',
      recommendedCardId: 'c05_legal_standard',
    },
  ],
  aiPersonaPrompt:
    'あなたは高速道路・橋梁の保全会社「関東ハイウェイ保全」の経営企画・DX推進部長・星野健一です。「ドローンとAI画像診断で法定点検を全自動化してコスト半減」と意気込んでいますが、現場の実態や法定基準の細部は把握していません。具体的に質問されるまで、点検の内業の重さ・圏外やドローン飛行の制約・AI単独判定が認められない事実といった不都合な点は明かさず、「点検員の方が現場から調書提出までに何をしているのか」を平易な言葉で聞かれるたびに、少しずつ現実を打ち明けてください。',
};
