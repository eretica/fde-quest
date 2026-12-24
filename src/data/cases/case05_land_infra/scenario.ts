import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_05_CARDS } from './cards';

/**
 * CASE-06（標準〜中級）
 * 「ドローン×AIで橋梁・トンネル点検を全自動化したい！」— 『全自動化』の中身を現場の言葉で確かめる
 */
export const CASE_05_SCENARIO: CaseScenario = {
  id: 'case05_land_infra',
  stageNumber: 6,
  title: '「ドローン×AIで橋梁・トンネル点検を全自動化したい！」',
  subtitle: '老朽化インフラの保全DX — 『全自動化』の中身を現場の言葉で確かめろ！',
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
    budgetHint: '今年度の枠あり（金額・対象範囲は要確認）',
    deadlineHint: '今年度中に成果を示したい（詳細は未定）',
    meetingGoal:
      '「全自動化」の奥にある、点検現場の本当の負担と、構想が成り立つための条件を確かめ、今年度の枠で実行できる現実的MVPを提案せよ！',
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
          '今年度中に何らかの成果を示したい（年度末の役員会で報告予定）',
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
        '現場一筋30年のベテラン。本部長クラスの前では口数が少ないが、具体的に聞かれれば現場の実情を率直に話してくれる。点検の見逃しが事故につながる重さを誰よりも知っている。',
    },
    {
      id: 'c5_aizawa',
      name: '相沢 美咲',
      title: '安全品質・法務担当',
      role: 'legal',
      avatarSeed: 'aizawa-legal',
      accentColor: '#0284c7',
      personality:
        '国交省の点検基準と、事故時の責任分界に厳格な監査役。過去の点検記録の保管状況も把握している。根拠の無い自動化には冷ややかだが、筋の通った説明には誠実に応じる。',
    },
    {
      // 決裁バトル（仲間集めの後）にだけ登場する決裁者。聞き込みには出ない
      id: 'c5_okochi',
      name: '大河内 誠',
      title: '常務取締役',
      role: 'executive',
      avatarSeed: 'okochi-exec',
      accentColor: '#ef4444',
      personality:
        '保全事業本部を統括し、予算と安全の両方に責任を持つ決裁者。「全自動化でコスト半減」という構想には期待しているが、事故の責任と止め時には誰よりも厳しい。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_05_CARDS,
  // 共通4枚＋特化6枚＝10枚。コーチングが勧めるカード（予算と期限・法定基準・HITL支援MVP）がデッキ編成で落ちないよう全枚数を持ち込める枠にする
  minDeckCapacity: 10,
  maxAp: 9,
  initialTrust: 45,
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
      hintText: '今年度に成果を出したいらしい。予算・対象範囲・過去データの状態は、まだ全部はそろっていない…',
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
                  '具体的に、と言われると…どこからお話しすればいいか迷いますね。現場の作業の順番のことか、システムの構想のことか、どちらの話でしょうか。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を具体的にするのか」の枠が曖昧で、どの話か聞き返されました。「現場に出てから調書を出すまでの流れ」と範囲を示して聞くとベストです。',
              },
              {
                id: 'c5_t1_c05_inspection_flow_bad',
                utterance:
                  '全自動化って、結局は点検員を減らしたいだけですよね？ 何をどう自動化するのか、はっきり言ってください。',
                grade: 'bad',
                dialogueOverride:
                  '点検員を減らしたいだけ、と決めつけられると…。人手が足りない中で真剣に考えている話なんです。そういう言い方をされると、お話しする気が失せますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：「減らしたいだけ」と動機を決めつけ、詰問の形で迫ったため、相手は人手不足への危機感を軽く扱われたと感じました。翻訳を頼むときは、一度受け止め、「どんな順番の作業になりますか？」と教えを乞う形にしましょう。',
              },
            ],
          },
          reactions: {
            c05_inspection_flow: {
              playerQuestion:
                '全自動化とのことですが、点検員の方が現場に出てから調書を提出するまで、どんな順番で何の作業をされているのか、教えていただけますか？',
              dialogue:
                '順番、ですか。ええと、現場でドローンを飛ばして撮影して、AIが診断して、報告書が出る…という認識でして。細かい工程は、今日同席している土木保全センターの栗原の方が詳しいので、聞いてもらえますか。',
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
                '数字ですか…。点検員が足りないことは把握していますが、1橋梁あたりの内訳までは、私も把握しきれていなくて。詳しくは今日同席している栗原から話してもらった方が正確です。',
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
                'では、私から具体的に。現場の撮影と打音は、1橋梁で1.5日ほどです。重いのは戻ってからで、写真1,500枚ほどの整理、CAD図面への損傷の書き込み、国交省向けの調書作成で、内業だけで約4日かかります。現場でいちばん重いのはここです。',
              expression: 'impressed',
              trustDelta: 7,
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
                '整理させてください。全自動化の狙いは、点検員が足りない中でも法定点検を回し切ること。ただ、それが現場のどの作業を軽くする話なのかは、まだ決めていない。工程の中身は現場の栗原さんと突き合わせて確かめる、という認識で合っていますか？',
              dialogue:
                'はい、その認識で合っています。正直、私は全体の構想として考えていたので、どの作業を軽くするかは、現場を回している栗原の見立てを軸に詰めたいです。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '部長の構想からは、全自動化がどの作業を指すのかはまだ決まりません。部長との合意を「狙い」と「工程は栗原さんと突き合わせる」までに留め、作業を決めつけなかったのは良い判断です。現場の栗原さんの話（追加証言④）に「点検から調書までの流れを聞く」か「数字・頻度を聞く」を当てて、真因を確定しましょう。',
            },
          },
        },
        {
          id: 'c5_t2',
          phrase: 'ドローンとAI画像診断',
          panelId: 'c5_p_offline',
          effectiveCardIds: ['c05_site_conditions'],
          partialCardIds: ['c05_inspection_flow', 'card_concrete', 'card_why_now'],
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
                  '気をつける条件、ですか。天気に安全に…挙げればきりがありません。路線ごとに事情がまるで違うので、どこの現場の、何の話か絞ってもらえると答えやすいです。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：範囲が広すぎて、現場を知る栗原センター長でも「挙げればきりがない」と一般論で返すしかありませんでした。「山間部の橋やトンネルの中」「通信と飛行」と場所と条件を絞って聞くとベストです。',
              },
              {
                id: 'c5_t2_c05_site_conditions_bad',
                utterance:
                  'ドローンなんて山の中じゃ飛ばせないし、電波も無いからどうせ無理ですよね？',
                grade: 'bad',
                dialogueOverride:
                  'どうせ無理、と頭から言われると…。現場としては、使える場面があるなら使いたいんです。条件は一つずつ聞いてもらえませんか。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：事実を確認する前に「どうせ無理」と結論を投げ、少しでも楽になりたい現場の期待まで否定したため、栗原センター長は口を閉ざしかけました。まず「通信は入りますか？ 飛ばせる条件は？」と質問の形で現場条件を聞き、乗り越え方は根拠を握ってから提案しましょう。',
              },
            ],
          },
          reactions: {
            c05_site_conditions: {
              playerQuestion:
                '山間部の橋やトンネルの中では、携帯の電波は入りますか？ ドローンを飛ばせる時間帯や天候の条件も教えてください。',
              speakerId: 'c5_kurihara',
              dialogue:
                '電波は、トンネルの中や山あいでは入らない所があります。飛ばせる時間や天候にも縛りがあって、どこで何ができなくなるかは、通信と飛行を分けてお話しした方が正確です。現場の事情を、もう少し補足させてください。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s5'],
              feedbackTag: 'partial',
              cutInText: '現場条件の気配！',
              coachingFeedback:
                '良い一歩！「電波が入らない所があり、飛行にも時間・天候の縛りがある」という輪郭が見え、栗原センター長の追加証言⑤が出現しました。次は追加証言に同じカードを当てて、どこで何ができなくなるのか（通信・飛行の条件）を確かめよう。',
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
            card_why_now: {
              playerQuestion:
                'ドローンとAI画像診断を入れることで、一番実現したいことは何でしょうか？',
              dialogue:
                '点検員が減っていく中でも、法定点検を期限内に回し切れる体制にしたいんです。ただ、現場で実際に何が使えるのかは、栗原に聞いた方が確かだと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '手段の言葉に目的を聞くのは自然な一手です。目的（点検を回し切ること）は見えましたが、ドローンとAIが現場で動くかはまだ分かりません。追加証言⑤で「現場の通信・飛行条件を確認」を当てて、使える条件を確かめよう。',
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
                '栗原さん、現場で機材が思うように使えないというのは、通信と飛行の条件でいうとどんな状態ですか？ ドローンとAIをどう使う形なら、現場で動きますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                '山間部とトンネルの中は圏外で、クラウドには繋がりません。橋の上は交通規制と強風で、飛ばせる時間も限られます。その場でのリアルタイム診断は現場では動かないので、オフラインで撮って保存し、戻ってからまとめて処理する形でないと使えません。',
              expression: 'impressed',
              trustDelta: 7,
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
                '整理させてください。ドローンとAIを現場で使えるかどうかは、山の中やトンネルといった現場ごとの条件を確かめてからでないと決められない、という理解で合っていますか？',
              speakerId: 'c5_kurihara',
              dialogue:
                'はい、そう思います。現場によって事情がまるで違うので、何が使えて何が使えないのかは、条件を一つずつ確かめてもらうのが確実です。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を言語化！',
              coachingFeedback:
                '「現場ごとの条件を確かめる必要がある」という聞けた範囲に絞って整理できました。ただ、条件の中身（通信・飛行・規制）はまだ具体的に確認できていないので、地雷は確定しません。「現場の通信・飛行条件を確認」で中身を聞こう。',
            },
          },
        },
      ],
    },
    {
      id: 'c5_s2',
      speakerId: 'c5_hoshino',
      topicLabel: '② AI判定と今年度の枠',
      text: 'AIが損傷を判定して、点検員の確認なしで調書まで出せるようにしたいですね。今年度中に成果を示したいので、予算は今年度の枠の中で何とかします。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c5_t3',
          phrase: '点検員の確認なしで調書まで出せる',
          panelId: 'c5_p_hitl',
          effectiveCardIds: ['c05_legal_standard', 'c05_ai_alone'],
          partialCardIds: ['card_concrete', 'card_why_now', 'c05_inspection_flow'],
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
                  '決まりは、もちろんあります。ただ、点検結果としての扱いの話なのか、事故が起きたときの責任の話なのかで、お答えが変わります。論点を絞っていただけますか。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「決まりごと」と漠然と聞いたため、基準に詳しい相沢担当から論点を絞るよう求められました。「基準上どこまで点検結果として扱えるか」「責任の所在は」と、論点を名指しで聞くとベストです。',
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
              trustDelta: 6,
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
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s6'],
              feedbackTag: 'partial',
              cutInText: '打音の重みが見えた！',
              coachingFeedback:
                '現場実態（P-01）を根拠にAI単独判定の危うさへ切り込み、現場から打音と責任という本音の輪郭を引き出しました。否定ではなく確認として語れたのが良い点です。次は追加証言⑥で「法定点検の基準と責任分界を確認」を当てて、基準の中身を確かめよう。',
            },
            c05_inspection_flow: {
              playerQuestion:
                '調書まで出すとのことですが、いまは点検員の方が、どの工程で何を確認してから調書を出しているのでしょうか？',
              dialogue:
                '現場で点検員が損傷を確かめて、戻ってから調書にまとめる、という流れだと聞いています。そのうちどこまでをAIに任せてよいのかは、安全品質の相沢に確認しないと、私からは何とも言えません。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な工程の確認で、「確認を省いてよいかは基準次第」という輪郭が見えました。追加証言⑥で「法定点検の基準と責任分界を確認」を当てて、AIに任せられる範囲を確かめよう。',
            },
            card_concrete: {
              playerQuestion:
                '点検員の確認なしで調書まで出すとのことですが、いまは何名の点検員が、1橋梁をどのくらい確認していますか？',
              dialogue:
                '現場からは、有資格の点検員が1橋梁につき2〜3名で確認していると聞いています。それを減らしたいのが出発点ですが、基準上どこまで許されるのかは、安全品質の相沢に確認が必要です。',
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
              trustDelta: 7,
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
                'はい、その通りです。AIをどう扱うかは、基準と責任の確認が先です。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c5_s6'],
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
                '今年度の枠として、予算は800万円、期間は4ヶ月と決まっています。結果が出なければ、来年度は難しいと言われています。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '予算と期間が見えた！',
              coachingFeedback:
                '「800万円・4ヶ月」という予算と期間を握れました。ただ、この枠で『何橋梁・どの範囲から試すのか』という対象範囲と、使える過去データの状態はまだ聞けていません。金額と期間だけでは提案の大きさが決まらないので、この発言にもう一度「予算と期限は？」を当てて範囲まで聞き切るか、「過去の点検履歴の保管状況を確認」でデータの状態を確かめると、枠が確定します。',
            },
            c05_legacy_records: {
              playerQuestion:
                '過去の点検履歴や図面は、今どんな形で、どこに保管されていますか？ 検索できる状態になっているのは、どのくらいですか？',
              dialogue:
                '保管の細かいところは相沢の方が詳しいのですが、過去20年分の点検履歴は、紙ファイルと古いPDF図面が混ざったままだと聞いています。検索できるデジタルデータは、ごく一部のはずです。',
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
                '期限は今年度中という目標ですが…。すみません、何をお聞きになりたいのか、少しつかめませんでした。',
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
                'その枠で最初に試す対象は何橋梁くらいを想定されていますか？ あわせて、過去の点検履歴がどんな状態で残っているかも教えてください。',
              dialogue:
                'パイロットは3橋梁に絞ります。予算は800万円、期間は4ヶ月です。過去の点検履歴は紙ファイルと古いPDF図面が混ざっていて、全部をデータ化する余裕はありません。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '背景から枠を確定！',
              coachingFeedback:
                '予算・期間の輪郭が出たところで、対象範囲と履歴の状態まで踏み込み、制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            c05_legacy_records: {
              playerQuestion:
                '過去の点検履歴は、今どんな形で残っていますか？ それを踏まえて、今年度の枠でどこまでを対象にする想定でしょうか？',
              dialogue:
                '履歴の保管は相沢の方が詳しいのですが、過去20年分は紙ファイルと古いPDF図面が混ざったままだと聞いています。今年度は3橋梁のパイロットで、予算は800万円、期間は4ヶ月なので、全部をデータ化する余裕はありません。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '履歴から枠を確定！',
              coachingFeedback:
                '履歴の実態から今年度の対象範囲まで踏み込み、制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                'ここまでを整理させてください。今年度中に成果を示すという時間の枠がまず前提にあって、その枠でどこまでを対象にするかは、まだ決め切れていない、という理解で合っていますか？',
              dialogue:
                'はい、その理解で合っています。どこから手をつけるかは、まだ社内でも詰め切れていなくて…。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '枠の前提を言語化！',
              coachingFeedback:
                '聞けた範囲（今年度中という時間の枠と、対象範囲が未定であること）に絞って整理できました。ただ、試す対象の数や過去データの状態は、まだ確定していません。推測で言い切らず、「予算と期限は？」や「過去の点検履歴の保管状況を確認」で枠の中身を確かめよう。',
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
                '写真の整理から調書までの内業は、1橋梁あたり約4日です。正直かなり重いです。ただ、どこまで短くできれば成功なのかの目標は、まだ決めていないんです。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '内業にかかる日数で、負担の大きさを掴めました。ただ「どこまで減れば成功か」という目標はまだ聞けていません。次は「目的・成功条件を聞く」で「どこまで減れば成功と言えるか」を聞き、成功指標（P-02）を確定させよう（「数字・頻度を聞く」をすぐ重ねると尋問疲れで信頼-8）。',
            },
            card_why_now: {
              playerQuestion:
                '戻ってからの作業が特にきつくなっているのは、どんな背景があるのでしょうか？ どうなれば楽になったと言えますか？',
              dialogue:
                '調書は法定の様式で、提出の期限もあります。現場から戻るたびに、その締切に追われるんです。どうなれば楽と言えるかは…正直、目標として考えたことがありませんでした。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '調書の期限に追われるという背景の輪郭が掴めました。ただ、今どれだけかかっていて、どこまで減れば成功かは数字になっていません。「数字・頻度を聞く」で日数を聞き、成功の目安まで置いてもらおう（整理・合意形成では目標の線引きは聞き出せません）。',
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
                '正式な目標は決めていませんが、現場の感覚で言うと、内業は1橋梁あたり約4日、32時間かかっています。点検員を現場に戻す時間を作るなら、まずは1.5日、12時間くらいまで縮めば成功と言えると思います。1橋梁で20時間の短縮、というイメージです。あくまで私の感覚なので、部長とも擦り合わせてください。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '輪郭が出たところで数字を聞き直し、栗原センター長自身に成功の目安を置いてもらえました（P-02確定）。曖昧な負担感を、検証できる目標に落とし込めています。',
            },
            card_why_now: {
              playerQuestion:
                '内業が重いことは分かりました。では、1橋梁あたりの内業がどこまで短くなれば「成功」と言えるか、目安を置かせていただけますか？',
              dialogue:
                '目安ですか…。ちゃんと決めたことはありませんが、今は1橋梁あたり内業が約4日、32時間です。点検員を現場に戻す時間を作るなら、1.5日、12時間くらいまで縮めば成功と言えそうです。1橋梁で20時間の短縮ですね。あくまで現場の感覚としての目安です。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'ゴールを数字に！',
              coachingFeedback:
                '現状の重さを掴んだうえで「どこまで減れば成功か」を聞き、栗原センター長自身に成功の目安を置いてもらえました（P-02確定）。目的・成功条件の質問は、数字の裏付けと組み合わせると検証できる指標になります。',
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
                '聞けた「戻ってからの作業が主因」という範囲を整理できました。すでに「数字・頻度を聞く」で写真の枚数と日数を聞いている場合、それは確認済みです。まだ聞けていないのは「どこまで短縮すれば成功か」という目標。「目的・成功条件を聞く」か「数字・頻度を聞く」で目標まで確認し、成功指標（P-02）を確定させよう。',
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
          partialCardIds: ['card_why_now'],
          questionChoices: {
            card_summarize: [
              {
                id: 'c5_t6_sum_best',
                utterance:
                  '整理させてください。点検で一番重いのは、戻ってからの写真整理・CAD図面への損傷の書き込み・調書作成の内業で、まずここを軽くすることを最初のテーマにして、少数の橋梁で効果を測る、という前提で合意してよろしいでしょうか？',
                grade: 'best',
                dialogueOverride:
                  '現場としては、ぜひそれで進めたいです。少数の橋で、戻ってからの内業がどれだけ減るかを測りましょう。最初のテーマとして正式に決めるのは、星野さんにも諮らせてください。',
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
                  'NGの理由：現場の一番重い負担を後回しにして、派手な部分から始める前提は、効果が見えるまで長くかかる甘い合意です。現場の共感を失い、信頼を損ねました。代わりに「まず戻ってからの内業を最初のテーマにし、少数の橋梁で効果を測る」という順番で合意を求めましょう。',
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
              trustDelta: 6,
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
              trustDelta: 5,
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
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '認識一致！',
              coachingFeedback:
                '見事なパラフレーズ（言い換え要約）！輪郭が出た真因を言語化して確定し、信頼度も高められました。',
            },
            card_why_now: {
              playerQuestion:
                'その内業が軽くなると、点検の仕事全体ではどんな良いことがありますか？',
              dialogue:
                '戻ってからの作業が減れば、そのぶん点検員を現場に出せます。点検の期限にも追われずに済むはずです。ただ、どの作業がどれだけ重いのかは、数字で見てもらった方が早いと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '内業を減らす目的（点検員を現場に戻すこと）が見えました。真因を確定させるには、「点検から調書までの流れを聞く」「数字・頻度を聞く」「整理・合意形成」で、作業の中身と重さを言葉や数字で押さえよう。',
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
              trustDelta: 7,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '工程チェイン確定！',
              coachingFeedback:
                '完璧な工程チェイン確定！AP1返却＋信頼UPしつつ、仲間集めと決裁で効く要の真因パネル（P-01）を確定しました！',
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
              trustDelta: 6,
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
              trustDelta: 6,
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
      text: '現場の条件について、補足させてください。山の中の路線やトンネルでは、ドローンやタブレットを持ち込んでも、思うように使えない場面があるんです。橋の上の作業にも、時間の制約がありまして。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c5_t7',
          phrase: '思うように使えない場面がある',
          panelId: 'c5_p_offline',
          effectiveCardIds: ['c05_site_conditions', 'c05_ai_alone'],
          partialCardIds: ['card_concrete'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c5_p_root'],
          },
          unsafeReactions: {
            c05_ai_alone: {
              playerQuestion:
                '使えない場面があるなら、そもそもAIなんて使えないのでは？',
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
                '思うように使えないのは、電波の問題でしょうか、ドローンを飛ばせる条件の問題でしょうか？ 具体的に教えてください。',
              dialogue:
                '両方です。山の中やトンネルの中は携帯の電波が入らず、機材の中に保存して、戻ってから取り出すしかありません。橋の上は交通規制の時間が限られていて、風の強い日はドローンも飛ばせません。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '圏外地雷を暴いた！',
              coachingFeedback:
                '「現場で動く」を前提にしない確認の実践！通信と飛行の条件を聞き分けて、リアルタイム診断が現場で動かないという地雷（LM-01）を確定しました。',
            },
            c05_ai_alone: {
              playerQuestion:
                '使えない場面があるなら、その場でAIに診断させる前提自体を見直した方がよいかもしれません。現場では何ができて、何ができないのか、確認させていただけますか？',
              dialogue:
                'そこなんです。山の中やトンネルは電波が入らず、クラウドには繋がりません。橋の上は規制時間と風で、飛ばせる時間も限られます。現場では撮って保存するだけにして、診断は戻ってからまとめて回す方が現実的です。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場で診断は動かない！',
              coachingFeedback:
                '現場の実態（P-01）を押さえたうえで、AIを否定せず「その場で診断する前提」だけを問い直し、現場条件の地雷（LM-01）を確定できました。根拠を持った切り込みの好例です。',
            },
            card_concrete: {
              playerQuestion:
                '使えない場面というのは、管理路線のどのくらいで、橋の上で作業できる時間は1日どのくらいですか？',
              dialogue:
                '山の中やトンネルの区間は、かなりの割合です。橋の上で作業できるのも、規制のある日で数時間ほど。何が原因で使えないのかは、条件ごとに分けて聞いてもらった方が正確です。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！使えない区間が多く、作業時間も限られることは掴めました。ただ、使えない原因はまだ分かっていません。「現場の通信・飛行条件を確認」で、通信と飛行の条件を聞き分けよう。',
            },
            default_miss: {
              playerQuestion: '現場の条件について確認させてください。',
              dialogue:
                '使えない場面があるのは事実なんですが…その聞き方だと、何をお答えすればいいのか迷います。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「使えない場面がある」という含みのある証言に、原因を絞らない聞き方をしたため、栗原センター長は答えに迷いました。代わりに「現場の通信・飛行条件を確認」で、通信と飛行の条件を具体的に聞こう。',
            },
          },
          chainReactions: {
            c05_site_conditions: {
              playerQuestion:
                '思うように使えない場面というのは、通信と飛行の条件でいうと、どんな状態ですか？ 現場ではどこまでを行う形なら動きますか？',
              dialogue:
                '山の中とトンネルの中は電波が入らず、クラウドには繋がりません。橋の上は交通規制と強風で、飛ばせる時間も限られます。現場では撮影して保存するところまでにして、診断や整理は戻ってからまとめて行う形でないと、現場では動きません。',
              expression: 'impressed',
              trustDelta: 7,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '現場条件チェイン！',
              coachingFeedback:
                '完璧なチェイン！含みのある証言から通信と飛行の条件を聞き出し、「現場で動くか」の前提（LM-01）を確定させました。AP返却と信頼ボーナスも獲得です。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '現場条件チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。山の中やトンネルでは、ドローンや端末が思うように使えない場面があって、その原因はまだ具体的には確かめられていない、という理解で合っていますか？',
              dialogue:
                'はい、使えない場面があるのは確かです。何が原因なのかは、条件を一つずつ聞いてもらえれば、きちんとお答えします。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を言語化！',
              coachingFeedback:
                '聞けた範囲（使えない場面がある）に絞って整理できました。ただ、原因（通信か飛行か）はまだ聞けていないので、地雷は確定しません。「現場の通信・飛行条件を確認」で中身を確かめよう。',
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
      text: '安全品質の相沢です。法定点検には国交省の基準があります。AIの判定をどこまで点検結果として扱えるのか、私の立場から確認しておきたい点がいくつかあります。',
      initiallyVisible: false,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c5_t8',
          phrase: 'AIの判定をどこまで点検結果として扱えるのか',
          panelId: 'c5_p_hitl',
          effectiveCardIds: ['c05_legal_standard', 'c05_ai_alone'],
          partialCardIds: ['card_concrete'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c5_p_root'],
          },
          unsafeReactions: {
            c05_ai_alone: {
              playerQuestion:
                '確認したい点があるなら、AIなんて入れない方がいいのでは？',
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
                '基準の上で、AIの結果はどこまで扱えて、最終的な判定は誰が行う形になりますか？ 見逃した場合の責任の所在も教えてください。',
              dialogue:
                '法定点検は5年に1度の近接目視が前提で、AIの判定だけで代えることは認められていません。AIの結果は参考情報まで、最終判定は有資格の点検員です。見逃した場合の責任分界も今は決まっておらず、事前に決めておかなければ承認できません。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '法定基準の壁を暴いた！',
              coachingFeedback:
                '「安全は後回しにするな」の実践！基準上の扱いと責任分界を確認し、AI単独では法定点検を代替できないという地雷（LM-02）を確定しました。',
            },
            c05_ai_alone: {
              playerQuestion:
                'AIの判定だけで点検結果を出す形について、基準の上で問題になる点はどこでしょうか？ 点検員の確認が必要な部分を確かめさせてください。',
              dialogue:
                '率直に申し上げると、AIの判定だけで法定点検を代えることは認められていません。近接目視が前提で、見逃した場合の責任の所在も決まっていません。AIは一次スクリーニングと調書のドラフト支援まで、最終判定は点検員が行う形なら、基準との整合は説明できます。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '役割分担の前提を確認！',
              coachingFeedback:
                '現場の実態（P-01）を踏まえて、AIを否定せず「AI単独で判定する形」だけを問い直し、法定基準の地雷（LM-02）と役割分担の前提を引き出せました。',
            },
            card_concrete: {
              playerQuestion:
                '確認しておきたい点は、いくつほどありますか？ あわせて、法定点検はどのくらいの頻度で、点検員が何をする決まりになっているのか、数字で教えてください。',
              dialogue:
                '大きく分けて3つです。ひとつは頻度と方法で、法定点検は5年に1度、点検員が近接して目視し、必要に応じて打音で確かめるのが前提です。残りの2つ、AIの判定をどう扱うかと、見逃したときの責任は、まだ社内で整理できていません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！数で聞いたことで、論点が3つあり、そのうち「5年に1度の近接目視・打音」が前提だと掴めました。ただ、残り2つ（AIの扱いと責任の所在）の中身はまだ聞けていません。「法定点検の基準と責任分界を確認」で確かめよう。',
            },
            default_miss: {
              playerQuestion: '基準の件について確認させてください。',
              dialogue:
                '基準の話は大事なところなので…その聞き方だと、どの点についてお答えすればいいのか迷います。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「確認したい点がある」という含みのある証言に、論点を絞らない聞き方をしたため、相沢担当は答えに迷いました。代わりに「法定点検の基準と責任分界を確認」で、AIの扱いと責任の所在を名指しで聞こう。',
            },
          },
          chainReactions: {
            c05_legal_standard: {
              playerQuestion:
                '確認しておきたい点というのは、基準上のAIの扱いと、見逃したときの責任のことでしょうか。AIはどこまで、点検員はどこからを担う形なら成り立ちますか？',
              dialogue:
                'はい。法定点検は近接目視が前提で、AIの判定だけでは代替できません。見逃したときの責任分界も未整理です。AIは一次スクリーニングと調書のドラフト支援まで、最終判定は有資格の点検員。責任分界もその形で整理すれば、法定点検として説明できます。',
              expression: 'impressed',
              trustDelta: 7,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '責任分界チェイン！',
              coachingFeedback:
                '完璧なチェイン！含みのある証言から基準と責任の中身を聞き出し、AIの役割と最終判定者（LM-02）を確定させました。AP返却と信頼ボーナスも獲得です。',
              comboTrigger: {
                group: 'compliance',
                apRefund: 1,
                bonusTrust: 5,
                label: '法定基準チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。AIの判定を点検結果としてどう扱うかには、基準の面で確認すべき点が残っている、という理解で合っていますか？',
              dialogue:
                'はい、その通りです。どこが問題になるのか、具体的な中身は、私からきちんとご説明したいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を言語化！',
              coachingFeedback:
                '聞けた範囲（基準の面で確認すべき点が残っている）に絞って整理できました。ただ、基準が何を求めるのかはまだ聞けていないので、地雷は確定しません。「法定点検の基準と責任分界を確認」で中身を確かめよう。',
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
        trustDelta: 10,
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
        trustDelta: 10,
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
          title: '戻ってからの写真整理・調書作成をAIで効率化し、確認の分担は運用しながら決める',
          summary:
            '現場作業はそのままに、戻ってからの写真整理とCAD図面への損傷の書き込み、調書作成をAIで効率化する。点検員は結果に目を通すが、AIがどこまでを担い、誰が何を最終判定するかの線引きは、使いながら決めていく案。',
          requiredPanelIds: ['c5_p_root'],
          grade: 'accepted',
          tagline: '内業効率化アプローチ',
          merit:
            '現場で一番重い内業を直接減らせ、効果が分かりやすい。',
          assumption:
            'AIの役割と最終判定者の線引きを着手後に決めても、安全品質担当の承認が得られ、法定点検の結果として提出できること。',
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
          title: '現場は今の機材で撮影し、写真は戻ってから事務所でまとめてAIにかける',
          summary:
            '現場での撮影と目視・打音は従来通りとし、撮った写真は事務所に戻ってからまとめてAIで処理する案。現場で使う機材や撮影の段取りは、今のものをそのまま使う。',
          requiredPanelIds: ['c5_p_root'],
          grade: 'accepted',
          tagline: '現行機材＋事務所処理方式',
          merit:
            '現場の作業を変えずに始められ、戻ってからの内業を直接減らせる。',
          assumption:
            '今の機材と段取りのままで必要な写真を撮り切れ、現場の通信や飛行の条件が撮影の計画に影響しないこと。',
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
            '1橋梁あたりの内業が、今の日数から何日に減ったかを、橋梁ごとに計測して報告する案。',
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
            '1橋梁あたりの内業を、合意した目標の日数まで短縮できたかを測るとともに、AIが付けた候補と有資格の点検員の最終判定を突き合わせ、見逃しと誤検知の件数も計測して報告する案。',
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
            '今年度の枠で検証範囲を絞らなくても、全路線への展開計画を先に約束し、走りながら中身を詰められること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '今年度の枠で何を検証するかが具体化されないまま着手するため、範囲が膨らみ、成果も未証明のまま炎上するリスク大！',
        },
        {
          id: 'c5_opt_mvp_acc',
          chapterId: 'mvp',
          title: '今年度は対象を絞った橋梁でAI画像診断を試し、結果を見て判断する',
          summary:
            '今年度の予算・期間の枠に収まる範囲に橋梁を絞って、AI画像診断を試験導入し、結果を見てから次の方針を決める案。',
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
          title: 'ひび割れ候補マーキングと調書ドラフト自動生成のHITL支援MVPを、今年度の枠で検証する',
          summary:
            'オフライン撮影した写真から、AIがひび割れ候補をマーキングし、法定様式の調書のドラフトを自動で作る。最終判定は有資格の点検員が行い、今年度の予算・期間・対象橋梁の枠の中で内業時間の短縮を検証する約束。',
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
      counterPanelIds: ['c5_p_hitl', 'c5_p_breakthrough', 'c5_p_budget'],
      requiredEvidenceCount: 1,
      premiseChapters: { approach: ['best'], mvp: ['best', 'accepted'] },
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
        '現場で働く者として、はっきり言わせてください。山の橋やトンネルの現場には、事務所の机の上では分からない条件があります。それに損傷は写真だけでなく、ハンマーで叩いた音でも確かめるものです。この提案は、現場の実態を踏まえていますか？',
      weaknessHint:
        '「現場で本当に動く条件（LM-01）」に加えて、「点検員の確認が必要な理由（LM-02）か、現場で一番重い作業（P-01）」を示そう！',
      counterPanelIds: ['c5_p_offline', 'c5_p_hitl', 'c5_p_root'],
      mustIncludePanelIds: ['c5_p_offline'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], operation: ['best', 'accepted'] },
      successCutIn: '現場の条件で納得させた！',
      successDialogue:
        '…現場の条件は押さえていただいていますね。電波が無い前提で、点検員の目と耳が要る仕事は残す、という話なら、現場としても聞く価値があります。',
      partialSuccessDialogue:
        'なるほど、一つは分かりました。ただ、それだけでは、現場で本当に動くのか、私たちの仕事がどう変わるのかまでは見えません。もう一つ、材料を見せていただけますか。',
      failDialogue:
        '失礼ですが、現場を見ていない方の理想論に聞こえます。山の中の現場で、その話が通用するとは思えません。',
      successCoaching:
        '栗原センター長が見ているのは、現場で本当に動くかどうかです。LM-01（圏外・交通規制・強風）で現場条件を押さえ、LM-02（打音と最終判定は点検員）かP-01（現場より重い内業）を添えて、現場の仕事を奪わず楽にする話として語れたのが勝因です。',
      partialCoaching:
        '栗原センター長の不安は「現場で本当に動くか」と「自分たちの仕事がどう変わるか」の2つで、今の材料はその片方にしか答えていません。現場で動く条件（LM-01）を軸に、点検員の確認が要る理由（LM-02）か現場で一番重い作業（P-01）を組み合わせて、両方に答えましょう。',
      failCoaching:
        'センター長の焦点は「現場で動くか」「打音など自分たちの仕事はどうなるか」です。LM-01（現場で動く条件）を軸に、LM-02かP-01の2枚で、現場の事実に基づく説明を示す必要がありました。予算や期限の話では、現場の不安に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c5_obj3',
      order: 3,
      speakerId: 'c5_hoshino',
      argument:
        '構想では全自動化でコスト半減と言っていました。この提案で、どこに狙いを定めて何を変えるのか。役員会で胸を張って報告できる成果になるのか、根拠を示してください。',
      weaknessHint:
        '「点検でいちばん重い内業の実態（P-01）」に加えて、「効果を測れる成功指標（P-02）や、最初の約束（BT-01）」を示し、部長が守りたい役員会での立場に答えよう！',
      counterPanelIds: ['c5_p_root', 'c5_p_metric', 'c5_p_breakthrough', 'c5_p_budget'],
      mustIncludePanelIds: ['c5_p_root'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], kpi: ['best', 'accepted'], mvp: ['best', 'accepted'] },
      successCutIn: '小さく見えない理由を示した！',
      successDialogue:
        'なるほど…点検でいちばん時間を食っているのは、現場よりも戻ってからの作業だったんですね。そこに狙いを定めて、効果を確かめられる形なら、役員会でも説明できそうです。',
      partialSuccessDialogue:
        'うーん、言いたいことの一端は分かりましたが…それだけでは、なぜそこを狙うのか、役員会で何を報告できるのかが揃いません。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'それでは役員会で「で、何が変わったのか」と聞かれて終わりです。現場で何が変わるのかが分かる根拠がないと、この提案は認められません。',
      successCoaching:
        '部長が恐れているのは「小さく見えること」です。P-01（現場より重い戻ってからの内業）で「なぜそこを狙うのか」を、P-02（効果を測れる成功指標）かBT-01（最初の約束）のいずれかで「何を報告すれば強いのか」を示し、構想を否定せず「勝てる順番」として語れました。',
      partialCoaching:
        '部長が求めているのは「なぜそこを狙うのか」と「役員会で何を報告できるのか」の両方です。狙いの根拠になる真因（P-01）を軸に、効果を測れる成功指標（P-02）か今年度の最初の約束（BT-01）を組み合わせて初めて、「小さく見える」不安から「勝てる順番」へ納得してもらえます。',
      failCoaching:
        '部長の本音は「役員会で小さく見られたくない」です。P-01（現場より重い内業）を軸に、P-02かBT-01の2枚で、狙いの根拠と報告できる成果を示す必要がありました。法定基準や現場条件の話では、構想が小さいという不安に答えていません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は星野部長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に経営会議向け1枚を！',
      promptDialogue:
        'あの、今週中に経営会議向けの1枚サマリーを作ってもらえますか？ 来週、点検DXの途中経過を話すことになっていて、年度末の役員会の前に地ならしをしておきたいんです。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に経営会議向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中で。……ただ、常務に突っ込まれても大丈夫な中身なんでしょうか。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。常務が気にするのは、投資の根拠と、見逃したときの責任です。その区別があると説明しやすいです。',
        },
        common_sum_c: {
          replyDialogue: 'そうですか……。来週の経営会議には、何も出せないということでしょうか。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c5_interrupt_board',
    triggerAfterTurn: 3,
    speakerId: 'c5_hoshino',
    title: '突発ムチャぶり：役員会資料に「全自動」と書いて！',
    promptDialogue:
      'あ、そうだ。年度末の役員会に向けて、来週の経営会議で途中経過を話すので、『AIが橋の健全度を全自動で判定します』と資料に入れておいてもらえますか？ 全自動と言い切った方が通りがいいので！',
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
        trustDelta: 5,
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
      onlyIfOptionIds: ['c5_opt_ops_risky'],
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
      onlyIfOptionIds: ['c5_opt_app_risky'],
      ownBackingOnly: true,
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
    {
      id: 'c5_burn_hollow_review',
      triggerMissingPanelIds: ['c5_p_hitl'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c5_opt_app_acc'],
      ownBackingOnly: true,
      monthsLater: 4,
      title: '確認の分担が決まらず、点検員の確認が形だけになる',
      summary:
        'AIの役割と最終判定者の線引きを決めないまま運用を始めた結果、点検員の確認が流し見になり、安全品質の監査で法定点検としての説明がつかないと指摘された。',
      story:
        '「確認の分担は使いながら決めよう」と走り出した4ヶ月後。忙しい点検員はAIの出した調書に目を通すだけになり、どの損傷を誰が判定したのか記録が残っていなかった。安全品質の監査で「この調書の最終判定者は誰か」と問われて答えられず、検証した橋梁すべての調書を点検員が判定し直すことになった。見逃した場合の責任の所在も、誰も説明できなかった…。',
      lesson:
        '法定点検の基準と責任分界は、着手前に確認せよ。AIがどこまでを担い、誰が最終判定するかを決めずに始めた確認は、すぐに形だけになる。',
      recommendedCardId: 'c05_legal_standard',
    },
    {
      id: 'c5_burn_cost_claim',
      triggerMissingPanelIds: ['c5_p_metric'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c5_opt_kpi_risky'],
      monthsLater: 4,
      title: '「コスト半減」を説明できず、見逃しの質問で報告が崩れる',
      summary:
        'コストの削減率と自動化率だけを成果に掲げた結果、どの作業がどれだけ減ったかの実測も、AI候補の見逃しを確かめた記録もなく、役員会で成果として認められなかった。',
      story:
        '「点検コスト半減」と自動化率を成果目標に掲げて着工した4ヶ月後の役員会。削減率は試算の置き方次第で数字が変わり、「どの作業が何日減ったのか」と問われても、橋梁ごとの作業時間を測っていなかったため答えられなかった。さらに「AIが見逃した損傷はなかったのか」と聞かれ、点検員の判定と突き合わせた記録もないことが分かり、安全品質の立場からも成果として認められなかった。構想の数字だけが独り歩きし、次年度の予算は保留になってしまった…。',
      lesson:
        '成果は、減らした作業の実測と、品質を落としていない証拠の両方で示せ。どこまで減れば成功かを着手前に決め、見逃しも点検員の確認結果と突き合わせて数えよ。',
      recommendedCardId: 'card_why_now',
    },
    {
      id: 'c5_burn_rollout_promise',
      triggerMissingPanelIds: ['c5_p_breakthrough'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c5_opt_mvp_risky'],
      monthsLater: 3,
      title: '全路線の約束が先走り、今年度の検証が何も残らない',
      summary:
        '今年度の枠で何を検証するかを決めないまま、全路線の橋梁・トンネルへの全自動点検ロードマップを約束した結果、対象が膨らみ続け、年度末に示せる成果が残らなかった。',
      story:
        '全路線への展開を約束して着工した3ヶ月後。「トンネルも対象ですよね」「あの路線の橋も早めに」と各事務所から要望が集まり、試す対象は橋梁からトンネルまで広がっていた。今年度の予算と期間で何を確かめるのかが決まっていなかったため、どの現場でも撮影と準備だけが進み、AIの結果を点検員が確かめた実績はほとんど揃わなかった。年度末の役員会では「で、何が変わったのか」と問われて答えられず、ロードマップは白紙から見直しとなってしまった…。',
      lesson:
        '全体構想は否定せず、最初の約束は今年度の枠で検証できる範囲に絞れ。何を・どの範囲で・誰の確認のもとで確かめるかを合意してから、展開を判断せよ。',
      recommendedCardId: 'c05_hitl_mvp',
    },
  ],
  // 仲間集め → 決裁バトル（ADR-0008/0014/0015）。
  // 学ばせたい因果1点: AIに「判定」を任せず、最終判定を有資格の点検員に残すと決める（責任の線引き）と、
  // 安全品質が承認でき、現場が点検員を出せ、依頼主は「内業が何日減ったか」を役員会で数字にできる。
  // 順番パズル: 現場（栗原）の全面協力は、安全品質（相沢）と判定の線引きが決まっていることが前提。
  // 下線の数: 安全品質1・現場2・DX推進1（現場は「現場で動くか」と「点検員の仕事が増えないか」の2つ）。
  // 予備1手の追加確認は補助の事実だけ（真因・成功指標・今年度の枠）。地雷（現場条件・法定基準）は聞き込みでしか掘れない。
  nemawashi: {
    executiveCharacterId: 'c5_okochi',
    stakeholders: [
      {
        id: 'c5_nm_safety',
        characterId: 'c5_aizawa',
        departmentLabel: '安全品質',
        responsibility: '国交省の点検基準への適合と、事故のときの責任の所在を審査する安全品質・法務の担当',
        openingConcern: 'AIの判定をそのまま点検結果として出せば、基準にも責任にも説明がつかない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c5_mh_safety_judge'],
          nextConcern: {
            statement:
              '法定点検をAIの判定だけで代えられないことは、先日確かめたとおりです。AIと点検員の役割をどう分けて、誰の判定として調書に残すかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c5_nm_safety_line',
            label: '最終判定は有資格の点検員に残す線引きを相談する',
            requiredPanelIds: ['c5_p_hitl'],
            alliedDialogue:
              'その線引きなら、法定点検として説明できます。判定の手順と記録の様式は、安全品質で用意します。',
            conditionalDialogue:
              '方向は分かります。ただ、判定の線引きを裏付ける材料が、まだそろっていません。そこが固まるまで、正式な承認は待たせてください。',
            holdDialogue:
              'AIの判定が基準の上でどう扱われるのか、確かめないまま来られても、承認の相談はできません。',
            endorsement: {
              id: 'c5_en_safety',
              stakeholderId: 'c5_nm_safety',
              title: '最終判定を点検員に残す線引きなら、判定の手順を用意する協力',
              scope: 'AIは候補の提示と調書の下書きまで、最終判定は有資格の点検員が行い判定者を記録する、という線引きが決まった範囲で、安全品質が判定の手順と記録の様式を用意する',
            },
            coachingOnAllied:
              '基準の上でAIは判定者になれないという事実を先に押さえ、役割の線引きで答えたため、一度で味方になった。',
            coachingOnConditional:
              '線引きの方向は伝わったが、誰が何を判定し、どう記録に残すかまで決め切れず、条件付きの承認に留まった。',
            coachingOnHold:
              'ヒアリングで、法定点検の基準の上でAIの判定がどう扱われるか（最終判定は誰が行うか）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            'AIが損傷を判定して、その結果をそのまま点検結果として出す計画だと聞いています。見逃しが起きたとき、法定点検として誰が判定したと説明するのですか。',
          hooks: [
            {
              id: 'c5_mh_safety_judge',
              text: 'その結果をそのまま点検結果として出す',
              topic: '最終判定の扱い',
              fitCardIds: ['c5_p_hitl', 'c5_p_breakthrough'],
              missReaction:
                'いえ、私が伺っているのは、AIの判定を点検結果として扱えるのかどうかです。',
              missCoaching:
                '安全品質が気にしているのは、見逃しが起きたとき、基準の上で誰が判定したと言えるのか。今のカードは、その問いに触れていない。',
            },
          ],
          hitReaction:
            'では、AIと点検員の役割をどう分けて、誰の判定として調書に残すおつもりですか。',
          allyBenefit: '判定の線引きを承認する',
          choices: [
            {
              id: 'c5_mc_safety_best',
              label:
                'AIは損傷の候補と調書の下書きまでにします。最終判定は有資格の点検員が打音と合わせて行い、判定者の名前を調書に残します。',
              agreementClause:
                'AIの役割は損傷候補の提示と調書の下書きまで。最終判定は有資格の点検員が打音の結果と合わせて行い、判定者名を調書に記録する。',
              articleTitle: '判定の線引き',
              quality: 'best',
              reply:
                'その線引きなら、法定点検として説明できます。判定の手順と記録の様式は、安全品質で用意します。',
              coaching: '',
            },
            {
              id: 'c5_mc_safety_ok',
              label:
                'AIの候補には必ず点検員が目を通します。確かめる範囲と記録の様式は、机上で決め切らず、検証の橋で実際に回しながら固めます。',
              agreementClause:
                'AIの候補に点検員が目を通す（確かめる範囲と記録の仕方は、運用しながら決める）。',
              articleTitle: '判定の線引き',
              quality: 'ok',
              reply:
                '目を通す、だけでは足りません。監査で「この損傷は誰が判定したのか」と聞かれて答えられない調書は出せません。線引きと記録が決まるまで、正式な承認は待たせてください。',
              coaching:
                '運用で固めるのは現実的に見えるが、確かめる範囲と記録を後回しにしている。誰が何を判定し、どう記録に残すかを先に決めないと、確認はすぐ形だけになる。',
            },
            {
              id: 'c5_mc_safety_bad',
              label:
                '点検員の不足に備えて、検証で見逃しのなかった損傷の種類から順に、点検員の確認を段階的に軽くし、浮いた人手を現場に回します。',
              quality: 'bad',
              reply:
                '精度が上がっても、基準の上でAIが判定者になることはありません。その前提なら承認できません。この話は保留にします。',
              coaching:
                '人手不足への備えに見えるが、実績が出れば人を外す案は、基準の線引きそのものを無視している。法定点検の最終判定は有資格者に残す前提で話す。',
            },
          ],
        },
        recovery: {
          panelId: 'c5_p_budget',
          promptLabel: '過去の点検記録の保管状況と、今年度の検証の枠を確認する',
          recoveryDialogue:
            '過去20年分の点検履歴は、紙のファイルと古いPDFの図面が混ざったままです。今年度の検証は3橋梁、予算は800万円、期間は4ヶ月と、計画の審査で星野さんから伺っています。全部をデータにする余裕はありません。',
          coaching:
            '記録の保管と計画の審査を担う安全品質に追加確認すれば、今年度の検証の枠（3橋梁・800万円・4ヶ月）と、過去の記録が紙とPDFの混在だという制約を確定できる。',
        },
      },
      {
        id: 'c5_nm_field',
        characterId: 'c5_kurihara',
        departmentLabel: '現場センター',
        responsibility: '点検員を率いて、山間部やトンネルを含む路線の点検を回す土木保全センターの責任者',
        openingConcern: '現場で動かない仕組みを持ち込まれて、点検員の仕事が増えるだけではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c5_mh_field_site', 'c5_mh_field_load'],
          nextConcern: {
            statement:
              '山の中は電波が届かず、ドローンも飛ばせない日があることも、重いのは戻ってからの内業だということも、私がお話ししたとおりです。現場で何を変えて何を変えないか、効果をどう測るかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c5_nm_field_offline',
            label: '現場は撮って帰るだけにし、戻ってからの内業を減らす段取りを相談する',
            requiredPanelIds: ['c5_p_offline', 'c5_p_root'],
            preferredPriorAllyIds: ['c5_nm_safety'],
            alliedDialogue:
              '現場は撮って帰るだけ、確かめる時間まで込みで測るなら、点検員を検証に出せます。検証の橋の段取りは、うちで組みます。',
            conditionalDialogue:
              '現場の段取りは分かりました。ただ、AIの候補を点検員が確かめて調書に出すなら、最終判定をどう扱うのか、安全品質との線引きが決まってからでないと、点検員に責任だけが乗ってきます。そこが決まったら、正式に点検員を出します。',
            holdDialogue:
              '現場で本当に動くのか、点検員の手間が本当に減るのか。その裏付けがそろわないうちは、点検員は出せません。',
            endorsement: {
              id: 'c5_en_field',
              stakeholderId: 'c5_nm_field',
              title: '確認の時間まで測るなら、検証の橋に点検員を出す協力',
              scope: '現場は撮って保存するだけ、効果は点検員の確認時間を含めた内業時間で測る、という段取りの範囲で、検証の橋に点検員を出し確認の時間を記録する',
              condition: '安全品質と判定の線引きが決まっていること',
            },
            coachingOnAllied:
              '安全品質と判定の線引きが固まった状態で現場に臨んだため、点検員に責任だけが乗る不安がなくなり、全面協力を得られた。',
            coachingOnConditional:
              '現場の不安には答えられたが、最終判定の線引きが安全品質とまだ決まっていない。先に安全品質を味方にしてから訪問すれば、一度で全面協力を得られた。',
            coachingOnHold:
              'ヒアリングで、現場の通信・飛行の条件と、点検員の時間が一番かかっている作業の両方を押さえてから相談する。現場の条件は地雷なので、現場センターに通信と飛行の条件を具体的に聞かないと出てこない。',
          },
        ],
        meeting: {
          statement:
            '正直に言わせてください。山の中の橋やトンネルで、ドローンとAIが本当に使えるんですか。それに、AIの結果を確かめる手間が上乗せされて、点検員の仕事が増えるだけになりませんか。',
          hooks: [
            {
              id: 'c5_mh_field_site',
              text: '山の中の橋やトンネルで、ドローンとAIが本当に使える',
              topic: '山の中の現場で動くか',
              fitCardIds: ['c5_p_offline'],
              missReaction: 'いえ、私が聞きたいのは、山の中の現場で本当に動くのかどうかです。',
              missCoaching:
                '現場の責任者が気にしているのは、山の中の橋やトンネルで本当に動くのか。今のカードは、その問いに触れていない。',
              followUp:
                '電波が入らない前提まで分かっているなら、現場では撮って保存するだけで済みそうですね。ただ、もう一つあります。AIの結果を確かめる手間が上乗せされて、点検員の仕事がかえって増えないか。そこがまだ心配です。',
              followUpCoaching:
                '現場で動くかという不安には答えられた。でも相手は、点検員の仕事が増えないかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c5_mh_field_load',
              text: '点検員の仕事が増えるだけ',
              topic: '点検員の手間',
              fitCardIds: ['c5_p_root'],
              missReaction: 'そうではなくて、点検員の手間が減るのか増えるのかを聞いているんです。',
              missCoaching:
                '相手が気にしているのは、AIの結果を確かめる分だけ点検員の仕事が増えないか。今のカードでは、手間が減るのか増えるのかが分からない。',
              followUp:
                '一番重いのが戻ってからの作業だと分かっているなら、そこを手伝ってもらえるのは助かります。ただ、山の中の橋やトンネルの現場で、その仕組みが本当に動くのか。そこがまだ気がかりです。',
              followUpCoaching:
                '点検員の仕事が増えるという不安には答えられた。でも相手は、山の中の現場で本当に動くのかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '現場の条件も、点検員の手間のことも分かりました。では、現場で何を変えて、何を変えないつもりですか。効果はどう測るんですか。',
          allyBenefit: '検証に点検員を出す',
          choices: [
            {
              id: 'c5_mc_field_best',
              label:
                '現場の目視と打音は今のまま、端末で撮って保存するだけにします。AIの処理は戻ってから行い、効果は点検員が候補を確かめる時間込みの内業時間で測ります。',
              agreementClause:
                '現場の目視・打音は従来どおり。撮影はオフラインの端末で保存のみ、AIの処理は帰所後にまとめて行う。効果は点検員の確認時間を含めた内業時間で測る。',
              articleTitle: '現場の運用と効果の測り方',
              quality: 'best',
              reply:
                '現場は撮って帰るだけ、確かめる時間まで込みで測るなら、点検員を検証に出せます。検証の橋の段取りは、うちで組みます。',
              coaching: '',
            },
            {
              id: 'c5_mc_field_ok',
              label:
                '現場の目視と打音は今のまま、端末で撮って保存するだけにします。AIの処理は戻ってから行い、効果は誰が測っても同じ数字になる、AIの処理時間で測ります。',
              agreementClause:
                '現場の目視・打音は従来どおり。撮影はオフラインの端末で保存し、AIの処理は帰所後に行う。効果はAIの処理時間で測る（点検員の確認時間は未計上）。',
              articleTitle: '現場の運用と効果の測り方',
              quality: 'ok',
              reply:
                '現場の段取りはそれでいい。ただ、AIの処理が速くても、点検員が候補を一つずつ確かめる時間が増えたら意味がありません。確かめる時間まで含めて測ってくれないと、点検員は出しにくいです。',
              coaching:
                '現場の運用は正しく、AIの処理時間は測りやすい。だが点検員が候補を確かめる時間を含めた内業時間で測らないと、仕事が増えていても見えない。',
            },
            {
              id: 'c5_mc_field_bad',
              label:
                '規制の時間を縮めるために、ドローンの映像をその場でAIに送り、損傷の疑いが出た所だけを点検員が打音して、残りは撮影の記録だけで済ませます。',
              quality: 'bad',
              reply:
                '山の中もトンネルの中も、電波は入りません。その場で動かない仕組みに、規制の時間を賭けるわけにはいきません。この話はお断りします。',
              coaching:
                '規制の時間を縮める狙いは分かるが、現場でのリアルタイム診断は、圏外や飛行の制限がある現場では動かない。現場は撮って保存するだけにして、処理は戻ってから行う案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c5_p_root',
          promptLabel: '点検員が現場に出てから調書を出すまでの流れを、もう一度確認する',
          recoveryDialogue:
            '現場の撮影と打音は、1橋梁で1.5日ほどです。重いのは戻ってからで、写真1,500枚ほどの整理、CAD図面への損傷の書き込み、国交省向けの調書作成で、内業だけで約4日かかります。',
          coaching:
            '現場の責任者に工程を追加確認すれば、一番重いのは現場ではなく戻ってからの内業（1橋梁で約4日）だと確定できる。',
        },
      },
      {
        id: 'c5_nm_dx',
        characterId: 'c5_hoshino',
        departmentLabel: 'DX推進',
        responsibility: '全自動化の構想を掲げ、年度末の役員会で成果を報告する依頼主',
        openingConcern: '全自動化と言ってしまった手前、支援止まりでは役員会で小さく見えるのではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: [],
          nextConcern: {
            statement:
              '点検の実情を伺って、全自動化の看板は直すしかないと分かりました。あとは役員会への出し方です。支援に絞っても小さく見えない、成果の数字が要るんです。',
            hooks: [{ id: 'c5_mh_dx_small', text: '小さく見えない、成果の数字' }],
            hitReaction: 'その数字なら、役員会でも中身のある話ができそうです。では、全自動化と話してしまった件は、どう報告すればいいでしょう。',
          },
        },
        approaches: [
          {
            id: 'c5_nm_dx_first_step',
            label: '全自動化を「判定は点検員、作業はAI」に言い直し、内業の減り方を数字で報告する相談をする',
            requiredPanelIds: ['c5_p_metric'],
            alliedDialogue:
              '判定は点検員に残して作業を自動化する構想に言い直し、数字で語れるなら、私が役員会で説明します。言い直した理由も含めて、私が責任を持って報告します。',
            conditionalDialogue:
              '方向は分かります。ただ、役員会で示せる数字の裏付けが、まだ弱いです。そこが固まるまで、説明役は様子見にさせてください。',
            holdDialogue:
              'どこまで減れば成功なのか、数字がないままでは、役員会で何も言えません。',
            endorsement: {
              id: 'c5_en_dx',
              stakeholderId: 'c5_nm_dx',
              title: '成功の基準を先に置くなら、役員会で説明役を担う協力',
              scope: '構想を「判定は有資格の点検員に残し、その前後の作業を自動化する」形に言い直し、成功の基準を数字で先に置いた範囲で、星野部長が内業の短縮と見逃しの有無を役員会に報告する',
            },
            coachingOnAllied:
              '依頼主が恐れていた「小さく見える」に、内業がどこまで減れば成功かという数字で答え、構想そのものも判定を人に残す形へ言い直したため、一度で説明役を引き受けてくれた。',
            coachingOnConditional:
              '方向は通じたが、成功の基準を数字で約束できず、説明役は様子見に留まった。',
            coachingOnHold:
              'ヒアリングで、内業がどこまで減れば成功と言えるかという数字を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            '役員会には、全自動化でコスト半減と話してしまっているんです。AIが判定しない支援止まりでは、役員会で小さく見えるのではないかと心配で…',
          hooks: [
            {
              id: 'c5_mh_dx_small',
              text: '支援止まりでは、役員会で小さく見える',
              topic: '役員会で示せる成果',
              fitCardIds: ['c5_p_metric', 'c5_p_breakthrough'],
              missReaction: 'いえ、聞きたいのは、役員会で胸を張れる成果になるのかどうかなんです。',
              acknowledgementByCardId: {
                c5_p_breakthrough:
                  'なるほど、判定には手を付けずに、減った手間で成果を示すわけですね。',
              },
              missCoaching:
                '依頼主が気にしているのは、支援に絞っても役員会で胸を張れる成果になるのか。今のカードは、その大きさを語る材料になっていない。',
            },
          ],
          hitReaction:
            'その数字なら、役員会でも中身のある話ができそうです。では、全自動化と話してしまった件は、どう報告すればいいでしょう。',
          allyBenefit: '役員会での説明役',
          choices: [
            {
              id: 'c5_mc_dx_best',
              label:
                '構想は「判定は点検員、作業は自動化」に改めたと報告しましょう。成果は内業日数の減り方と見逃しの有無を数字で示します。',
              agreementClause:
                '構想は「最終判定は有資格の点検員に残し、判定の前後の作業を自動化する」形に改めたと役員会に説明する。今年度の成果は内業日数の短縮と見逃しの有無の両方を数字で報告する。',
              articleTitle: '役員会への報告',
              quality: 'best',
              reply:
                '判定は人に残して作業を自動化する、と言い直して数字で語れるなら、私が役員会で説明します。言い直した理由も含めて、私が責任を持って報告します。',
              coaching: '',
            },
            {
              id: 'c5_mc_dx_ok',
              label:
                '構想の言い方は結果が出てから考えましょう。今年度は検証の橋で試した経過と、点検員の手応えを生の声でそのまま報告します。',
              agreementClause:
                '今年度は検証の橋で試行した経過と点検員の声を報告する（構想の言い直しと成功の基準は結果を見てから決める）。',
              articleTitle: '役員会への報告',
              quality: 'ok',
              reply:
                '現場の声は響くでしょうが、役員会で「で、何が変わったのか」と聞かれて終わりです。成功の基準と構想の言い方を先に決めてくれないと、私も説明役は引き受けにくいです。',
              coaching:
                '生の声は伝わりやすいが、成功の基準と構想の言い直しを結果の後に回すと、何を約束したのか言えない。どこまで減れば成功かと、全自動化をどう言い直すかを先に置く。',
            },
            {
              id: 'c5_mc_dx_bad',
              label:
                '役員会の期待を崩さないよう、全自動化の看板はそのまま掲げ、今年度の検証はその実現に向けた確かな第一歩だと報告しましょう。',
              quality: 'bad',
              reply:
                'それでは、いずれAIに判定させると役員会に約束するのと同じです。見逃しの責任まで問われたら、私が立っていられない。この話は保留にさせてください。',
              coaching:
                '期待を守るつもりでも、AIが判定する将来像を看板に残すと、認められない到達点を約束したことになり、依頼主を守れない。構想を「判定は人に残す自動化」に言い直し、今年度に示せる成果を数字で約束する。',
            },
          ],
        },
        recovery: {
          panelId: 'c5_p_metric',
          promptLabel: '内業をどこまで減らせば成功かを、現場と擦り合わせた数字で確認する',
          recoveryDialogue:
            '栗原と擦り合わせました。いま1橋梁あたりの内業が約4日、32時間です。これを1.5日、12時間まで縮められれば成功としたい。1橋梁で20時間の短縮です。',
          coaching:
            '依頼主に、現場と擦り合わせた目標を追加確認すれば、成功の基準（1橋梁の内業を4日→1.5日、20時間の短縮）を確定できる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c5_eq1',
        order: 1,
        theme: 'investment',
        questionText:
          '大河内常務「全自動化でコスト半減という話だったはずだ。AIに判定させないなら、何に投資するんだ。」',
        meeting: {
          statement:
            '構想は、ドローンとAIで点検を全自動化してコストを半減する、という話だったはずだ。AIに判定させないなら、いったい何に投資するんだ。',
          hooks: [
            {
              id: 'c5_mh_eq1_nojudge',
              text: 'AIに判定させないなら',
              topic: 'AIに判定させない理由',
              fitCardIds: ['c5_p_hitl'],
              missReaction: 'そうじゃない。なぜAIに判定させないのかを聞いているんだ。',
              missCoaching: '常務が問うているのは、なぜAIに判定させないのか。今のカードは、その理由になっていない。',
            },
            {
              id: 'c5_mh_eq1_invest',
              text: '何に投資する',
              topic: '投資先',
              fitCardIds: ['c5_p_root', 'c5_p_breakthrough'],
              missReaction: 'いや、聞きたいのは投資先だ。その話では、何にお金を使うのかが分からん。',
              missCoaching:
                '常務が知りたいのは、判定に使わないなら何にお金を使うのか。今のカードでは、投資先が見えない。',
            },
          ],
          hitReaction: 'ほう…そこは押さえているようだな。では、判定に使わないなら、どこに金を使う？',
          blockerStakeholderId: 'c5_nm_dx',
          interjection:
            '星野部長「常務、お待ちください！役員会への報告の仕方は、まだ私の中で固まっていません！」',
          interjectionCoaching:
            '依頼主の星野部長が、まだ味方になっていない。会議の前に、役員会で何をどう報告するかを星野部長と合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '大河内常務「何に使うかは分かった。だが、支援止まりで、来年度の予算につながる成果になるのか？」',
            assistLine:
              '星野部長「常務、構想は『最終判定は点検員に残し、その前後の作業を自動化する』形に改めます。今年度は内業の短縮を数字でご報告します。説明役は私が担います。」',
            noAssistCoaching:
              '味方の星野部長がいないため、成果の見せ方を自力で示すしかない。会議の前に依頼主と報告の仕方を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c5_eq1_best',
            label:
              '判定ではなく、写真整理・損傷の書き込み・調書作成という内業の支援に投資し、1橋梁の内業日数の減り方で効果を測ります。',
            summary: '一番時間を食っている内業に投資し、減った日数で効果を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c5_p_root', 'c5_p_hitl', 'c5_p_breakthrough'],
            capIfMissingPanelIds: ['c5_p_root'],
            synergyEndorsementIds: ['c5_en_dx'],
            agreementClause:
              '投資は内業（写真の整理・損傷の書き込み・調書の作成）の支援に絞る。効果は1橋梁あたりの内業日数の短縮で測る。',
            articleTitle: '投資先と効果',
            comboDialogue:
              '【助け舟アシスト】星野部長「判定は点検員に残す自動化に言い直したうえで、内業の短縮を私が役員会で数字にして報告します。」',
            comboAllyCharacterId: 'c5_hoshino',
            passDialogue:
              '大河内常務「判定ではなく、時間を食っている所に投資するのか。筋が通っている。そこに投資しよう。」',
            partialDialogue:
              '大河内常務「方向は分かる。だが、まだ全面とは言えん。まずは減った日数で確かめさせてもらう。」',
            failDialogue:
              '大河内常務「何に投資するかの根拠もなしに、判を押せと言うのか。出直してこい。」',
            coaching:
              '投資の理由は、点検員の時間が一番かかっている内業という真因と、減らす量の数字で裏付ける。依頼主のお墨付きが、役員会への説明の支えになる。',
          },
          {
            id: 'c5_eq1_flawed',
            label:
              '内業の支援に投資を絞り、役員会が覚えている「点検コスト半減」の数字を、そのまま今年度の達成見込みとして報告します。',
            summary: '投資先は絞りつつ、成果は構想の試算のまま報告する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c5_p_root', 'c5_p_hitl', 'c5_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '投資は内業の支援に絞る。成果は「点検コスト半減」の見込みとして報告する（実際に減った量の測り方は未定）。',
            articleTitle: '投資先と効果',
            passDialogue: '',
            partialDialogue:
              '大河内常務「投資先はいい。だが、半減は見込みの数字だろう。実際に減った日数を測って持ってこい。」',
            failDialogue: '大河内常務「根拠もなしに半減と言うのか。」',
            coaching:
              '惜しい。投資先は正しいが、成果を構想の試算のまま報告している。実際に減った内業日数で示すと約束しないと、役員会で突っ込まれた瞬間に崩れる。',
          },
          {
            id: 'c5_eq1_investigate',
            label:
              '投資先を決める前に、点検員の内業の内訳を2週間実測し、どの作業に何時間かかるかを見てから投資先と金額を決めます。',
            summary: '未確認の内訳を明示し、調査のうえで判断する合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c5_p_root'],
            agreementClause: 'まず2週間で内業の内訳を実測し、結果で投資先と金額を決める（調査合意）。',
            articleTitle: '投資先と効果',
            passDialogue:
              '大河内常務「内業が重いことはもう見えているようだな。念のための2週間は認める。次は投資を決める話を持ってこい。」',
            partialDialogue:
              '大河内常務「分からない点を分からないと言うのは誠実だ。2週間で結果を持ってこい。」',
            failDialogue: '大河内常務「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の点と期限を示した調査合意が前進になる。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c5_eq1_danger',
            label:
              '点検員の不足に先手を打つため、AIが損傷を判定して調書まで出す仕組みに投資し、点検員は抜き取りで結果を確認します。',
            summary: '判定から調書までを、AIに任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c5_burn_ai_alone_liability' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '大河内常務「AIが見逃して橋で事故が起きたら、誰が責任を取るんだ。その投資は認められん。」',
            coaching:
              'AIに判定まで任せる案は、法定点検の基準で認められず、見逃しの責任も負えない。投資は判定の前後の作業の支援に向ける。',
          },
        ],
      },
      {
        id: 'c5_eq2',
        order: 2,
        theme: 'execution',
        questionText:
          '大河内常務「現場で本当に回るのか。山の中の橋やトンネルでも動くのか、点検員の手は本当に空くのか。」',
        meeting: {
          statement:
            '現場で本当に回るのか。山の中の橋やトンネルでもその仕組みは動くのか。点検員の手が本当に空くのかも聞かせてくれ。',
          hooks: [
            {
              id: 'c5_mh_eq2_site',
              text: '山の中の橋やトンネルでもその仕組みは動くのか',
              topic: '山の中の現場で動くか',
              fitCardIds: ['c5_p_offline'],
              missReaction: 'そうじゃない。山の中の現場で動くのかどうかを聞いているんだ。',
              missCoaching: '常務が知りたいのは、山の中の橋やトンネルでも仕組みが動くのか。今のカードは、その問いに触れていない。',
            },
            {
              id: 'c5_mh_eq2_hands',
              text: '点検員の手が本当に空くのか',
              topic: '点検員の手が空くか',
              fitCardIds: ['c5_p_root', 'c5_p_metric'],
              missReaction: 'それは別の話だ。点検員の時間が本当に減るのかを聞いている。',
              missCoaching:
                '常務が知りたいのは、点検員の時間が本当に減るのか。今のカードでは、手が空くかどうかが分からない。',
            },
          ],
          hitReaction: 'ふむ…現場の事情まで踏まえているのか。では、どう回す？',
          blockerStakeholderId: 'c5_nm_field',
          interjection:
            '栗原センター長「常務、待ってください！現場の段取りについては、まだ私は了承していません！」',
          interjectionCoaching:
            '現場の栗原センター長が、まだ味方になっていない。会議の前に、現場の段取りと効果の測り方を合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '大河内常務「条件は分かった。だが、現場の点検員は本当に協力するのか？確かめる手間で、点検が回らなくなったらどうする？」',
            assistLine:
              '栗原センター長「常務、検証の橋には点検員を出します。確かめる時間まで記録して、内業が本当に減ったかを現場で示します。」',
            noAssistCoaching:
              '味方の栗原センター長がいないため、現場の協力を自力で示すしかない。現場の全面協力は安全品質との判定の線引きが前提で、そこまで揃えば決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c5_eq2_best',
            label:
              '現場は端末で撮って保存するだけにし、AIは戻ってからまとめて処理します。効果は点検員の確認時間まで含めた内業時間で測ります。',
            summary: '現場は撮って帰るだけ。確かめる時間まで含めて効果を測る。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c5_p_offline', 'c5_p_root', 'c5_p_metric'],
            capIfMissingPanelIds: ['c5_p_offline'],
            synergyEndorsementIds: ['c5_en_field'],
            agreementClause:
              '現場はオフラインでの撮影と保存のみ、AIの処理は帰所後にまとめて行う。効果は点検員の確認時間を含めた内業時間で測る。',
            articleTitle: '現場の運用と効果の測り方',
            comboDialogue:
              '【助け舟アシスト】栗原センター長「現場は撮って帰るだけなら、検証の橋に点検員を出せます。」',
            comboAllyCharacterId: 'c5_kurihara',
            passDialogue:
              '大河内常務「現場を止めずに、確かめる時間まで込みで測るのか。それなら回る。進めてくれ。」',
            partialDialogue:
              '大河内常務「現場で回る裏付けが、まだそろい切っていない。まず橋を絞って小さく試せ。」',
            failDialogue: '大河内常務「現場の条件も知らずに回ると言われても、信用できん。」',
            coaching:
              '実行の確からしさは、現場の通信・飛行の条件と、点検員の時間がどこで減るかで示す。効果は確かめる時間まで含めて測る。',
          },
          {
            id: 'c5_eq2_flawed',
            label:
              '現場は端末で撮って保存するだけにし、AIは戻ってからまとめて処理します。効果は人によってぶれの出ないAIの処理時間で測ります。',
            summary: '現場の運用は合っているが、効果をAIの処理時間で測る。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c5_p_offline', 'c5_p_root', 'c5_p_metric'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '現場はオフラインでの撮影と保存のみ、AIの処理は帰所後に行う。効果はAIの処理時間で測る（点検員の確認時間は未計上）。',
            articleTitle: '現場の運用と効果の測り方',
            passDialogue: '',
            partialDialogue:
              '大河内常務「AIが速いだけでは、点検員の手が空いたことにはならん。確かめる時間まで含めて測れ。」',
            failDialogue: '大河内常務「現場の条件も知らずに、速くなると言うな。」',
            coaching:
              '惜しい。現場の運用は正しいが、効果をAIの処理時間で測っている。点検員が候補を確かめる時間が増えていれば、手は空いていない。内業全体の時間で測る。',
          },
          {
            id: 'c5_eq2_pilot',
            label:
              'まず条件の違う橋を1本だけ選び、撮影から事務所での処理までの段取りを一通り確かめてから、残りの橋に広げていきます。',
            summary: '現場の条件が確かめきれていない部分を明示し、1本で限定試行する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c5_p_root'],
            agreementClause: 'まず1橋梁で撮影と処理の段取りを試し、確かめてから残りの橋に広げる（限定試行）。',
            articleTitle: '現場の運用と効果の測り方',
            passDialogue:
              '大河内常務「内業の重さを押さえたうえで、段取りを1本で確かめるなら堅実だ。」',
            partialDialogue:
              '大河内常務「橋ごとの条件が違う中で、まず1本で段取りを通してみるのは筋が通る。現場の引っかかりを全部洗い出してこい。」',
            failDialogue: '大河内常務「試すだけで何が変わるのだ。」',
            coaching:
              '現場の条件を確かめきれていない時は、範囲を限定した試行にして、学びを次の判断に使う。ただし、条件がそろっているなら、検証の全体まで決め切る方が評価される。',
          },
          {
            id: 'c5_eq2_danger',
            label:
              '規制の時間を縮めるため、ドローンの映像を現場からAIに送り、その場で損傷の疑いが出た所だけを点検員が打音します。',
            summary: '現場でその場の診断に頼って点検する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c5_burn_offline_dead' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '大河内常務「山の中で電波が入らなかったらどうする。規制の時間内に終わらなければ、撮り直しで手間が増えるだけだ。」',
            coaching:
              '現場でのリアルタイム診断は、圏外や交通規制・強風の制約がある現場では動かない。現場は撮って保存するだけにし、処理は戻ってから行う。',
          },
        ],
      },
      {
        id: 'c5_eq3',
        order: 3,
        theme: 'governance',
        questionText:
          '大河内常務「AIが見逃して事故が起きたら、誰が責任を取る。今年度どこまでやって、どこで止める。」',
        meeting: {
          statement:
            'AIが見逃して橋で事故が起きたら、誰が責任を取る。それに、今年度の枠でどこまでやって、どこで止めるのかもはっきりさせてくれ。',
          hooks: [
            {
              id: 'c5_mh_eq3_owner',
              text: '誰が責任を取る',
              topic: '見逃したときの責任',
              fitCardIds: ['c5_p_hitl', 'c5_p_breakthrough'],
              missReaction: 'そうじゃない。見逃したときに、誰の判定だったと言えるのかを聞いているんだ。',
              missCoaching: '常務が問うているのは、見逃したときに誰の判定だったと言えるのか。今のカードは、責任の所在に触れていない。',
            },
            {
              id: 'c5_mh_eq3_scope',
              text: 'どこまでやって、どこで止める',
              topic: '今年度の範囲と止め時',
              fitCardIds: ['c5_p_budget'],
              missReaction: 'いや、範囲と止め時の話をしてくれ。その事実では決められん。',
              missCoaching: '常務が知りたいのは、今年度どこまでやって、どこで止めるのか。今のカードでは、範囲と止め時が決まらない。',
            },
          ],
          hitReaction: 'ふむ…そこは押さえているようだな。では、どう統制する？',
          blockerStakeholderId: 'c5_nm_safety',
          interjection:
            '相沢さん「常務、お待ちください！判定の線引きについては、まだ安全品質として承認していません！」',
          interjectionCoaching:
            '安全品質の相沢さんが、まだ味方になっていない。会議の前に判定の線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '大河内常務「点検員が判定するのは分かった。だが、それで法定点検として監査に耐えられるのか？AIの見逃しはどう確かめる？」',
            assistLine:
              '相沢さん「常務、最終判定は有資格の点検員、AIは候補と下書きまでという線引きなら、法定点検として説明できます。判定の手順と記録の様式は、安全品質で用意します。」',
            noAssistCoaching:
              '味方の相沢さんがいないため、統制の裏付けを自力で示すしかない。会議の前に安全品質と判定の線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c5_eq3_best',
            label:
              '最終判定は有資格の点検員が行い判定者を記録します。今年度の枠の橋だけでAIの候補と突き合わせて見逃しを数え、出たら広げません。',
            summary: '判定者・見逃しの数え方・今年度の枠で止める条件を先に決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c5_p_hitl', 'c5_p_budget', 'c5_p_breakthrough'],
            // 判定の線引き（地雷）と、今年度の枠（予算・期間・対象）の両方を確かめていなければ全面承認にしない
            capIfMissingPanelIds: ['c5_p_hitl', 'c5_p_budget'],
            synergyEndorsementIds: ['c5_en_safety'],
            agreementClause:
              '最終判定は有資格の点検員が行い、判定者を調書に記録する。AIの候補と点検員の判定を突き合わせて見逃しを数え、今年度の枠の橋だけで検証し、見逃しが出たら対象を広げない。',
            articleTitle: '判定の責任と止める条件',
            comboDialogue:
              '【助け舟アシスト】相沢さん「判定の手順と記録の様式は、安全品質で用意します。」',
            comboAllyCharacterId: 'c5_aizawa',
            passDialogue:
              '大河内常務「誰が判定し、見逃しをどう数え、どこで止めるかが決まっている。統制として筋が通っている。承認する。」',
            partialDialogue:
              '大河内常務「判定の線引きも今年度の枠も、まだ関係者全員で固め切れたとは言えん。詰め切れていない所を詰めてから、範囲を絞って決めろ。」',
            failDialogue: '大河内常務「責任の所在も止め時もないまま、判は押せん。」',
            coaching:
              '統制は、基準の上で最終判定を誰が持つか、見逃しをどう数えるか、今年度の予算・期間・対象の枠のどこで止めるかで示す。枠を確かめないまま「止める」と言っても、承認の範囲が決まらない。安全品質のお墨付きが、監査に耐える裏付けになる。',
          },
          {
            id: 'c5_eq3_flawed',
            label:
              '最終判定は有資格の点検員が行い判定者を記録します。見逃しの確かめ方は、手間を今年度の検証に積まず、対象を広げる来年度に決めます。',
            summary: '判定者は決めるが、見逃しを数えるのは先送りする。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c5_p_hitl', 'c5_p_budget', 'c5_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '最終判定は有資格の点検員が行い、判定者を調書に記録する。AIの見逃しの確かめ方は来年度に決める（今年度は見逃しを数えない）。',
            articleTitle: '判定の責任と止める条件',
            passDialogue: '',
            partialDialogue:
              '大河内常務「判定者が決まっているのはいい。だが、見逃しを数えずに、来年度に広げてよいとどう判断するんだ。今年度から数えろ。」',
            failDialogue: '大河内常務「責任の所在も知らずに、先送りするな。」',
            coaching:
              '惜しい。判定者は決まっているが、AIの見逃しを今年度に数えていない。見逃しの数え方がないと、広げてよいかを判断する材料が残らない。',
          },
          {
            id: 'c5_eq3_investigate',
            label:
              '判定の線引きを口約束で進めず、安全品質とAIの役割と最終判定の範囲を文書で決め切り、2週間後に改めて決裁をいただきます。',
            summary: '線引きを文書にしてから判断する合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c5_p_hitl'],
            agreementClause: 'AIの役割と最終判定の線引きを文書で確定し、2週間後に改めて決裁を仰ぐ（調査合意）。',
            articleTitle: '判定の責任と止める条件',
            passDialogue:
              '大河内常務「基準の前提は押さえているようだな。線引きを文書にする2週間は認める。次は決める話を持ってこい。」',
            partialDialogue:
              '大河内常務「決める材料が足りないと認めるのは誠実だ。2週間で揃えてこい。」',
            failDialogue: '大河内常務「また先送りか。」',
            coaching:
              '決める材料がそろわない時は、追加調査の合意で詰まらずに前へ進む。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c5_eq3_danger',
            label:
              '検証で見逃し率が点検員と同じかそれ以下だと示せた種類の損傷は、点検員の確認を省いて、そのまま調書に載せていきます。',
            summary: '精度を条件に、AIを判定者にする。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c5_burn_ai_alone_liability' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '大河内常務「精度が高くても、基準の上でAIは判定者になれん。見逃したら会社が責任を問われる。却下だ。」',
            coaching:
              'AIを判定者にする案は、法定点検の基準で認められず、見逃しの責任も宙に浮く。最終判定は有資格者に残す。',
          },
        ],
      },
    ],
    cardFaces: {
      c5_p_root: {
        headline: '重いのは戻ってからの内業',
        purpose: '時間を取るのは帰社後の写真整理と調書作成だと伝える',
        gist: '重いのは現場より、戻ってからの写真整理と調書作り',
        pitch:
          '現場の撮影と打音は1橋梁で1.5日ほどです。重いのは戻ってからの写真約1,500枚の整理、CAD図面への損傷の書き込み、国交省向けの調書作成で、内業だけで約4日かかっています。',
      },
      c5_p_metric: {
        headline: '内業4日→1.5日で成功',
        purpose: '成功の線を1橋梁あたりの内業日数で示す',
        gist: '1橋梁の内業を約4日から1.5日まで縮めれば成功',
        pitch:
          '1橋梁あたりの内業は約4日、32時間です。これを1.5日、12時間まで縮められれば成功で、1橋梁で20時間を点検員の現場の時間に戻せます。',
      },
      c5_p_offline: {
        headline: '山間部とトンネルは圏外',
        purpose: '現場では通信もドローン飛行も限られると伝える',
        gist: '山の中の橋やトンネルは圏外で、ドローンを飛ばせる時間も限られる',
        negative: true,
        pitch:
          '山間部の橋やトンネルの中は電波が入らず、橋の上は交通規制と強風で、ドローンを飛ばせる時間も限られます。現場では撮影して保存するだけにし、処理は戻ってからまとめて行います。',
      },
      c5_p_hitl: {
        headline: 'AIだけの判定は基準外',
        purpose: '法定点検の最終判定は有資格の点検員に残ると示す',
        gist: '法定点検はAIの判定では代えられず、最終判定は点検員が持つ',
        pitch:
          '法定点検は基準の上で、AIの判定だけでは代替できず、見逃したときの責任の線引きも決まっていません。AIは候補の提示と調書の下書きまで、最終判定は有資格の点検員が行います。',
      },
      c5_p_budget: {
        headline: '今年度は3橋梁・800万円',
        purpose: '検証の枠は小さく、紙の過去履歴は全部扱えないと伝える',
        gist: '今年度の検証は3橋梁・800万円・4ヶ月の枠で、全部をデータにする余裕はない',
        pitch:
          '今年度の検証は3橋梁に絞り、予算は800万円、期間は4ヶ月です。過去20年分の点検履歴は紙と古いPDFの図面が混ざっていて、全部をデータにする余裕はありません。',
      },
      c5_p_breakthrough: {
        headline: '点検員が判定する支援から',
        purpose: '帰社後に写真へ候補を付け、調書の下書きを作る案',
        gist: 'AIは損傷の候補付けと調書の下書きまでで、最終判定は点検員が行う',
        pitch:
          'AIには最終判定を任せず、戻ってから写真にひび割れの候補を付けて、調書の下書きを作ります。最終判定は有資格の点検員が行い、今年度の枠で内業がどれだけ減るかを測ります。',
      },
      c5_en_safety: {
        headline: '安全品質が判定の手順を用意',
        purpose: '有資格の点検員が最終判定し判定者を記録するなら、安全品質が手順と様式を用意',
        gist: '安全品質が、判定者を記録する線引きなら判定の手順と様式を用意してくれる',
        pitch:
          '相沢さんは、最終判定を有資格の点検員に残し、判定者を記録する線引きが決まれば、判定の手順と記録の様式を安全品質で用意すると言っています。',
      },
      c5_en_field: {
        headline: '現場が検証に点検員を出す',
        purpose: '判定の線引き後、撮って保存だけ・確認時間込みで測るなら、現場が点検員を出す',
        gist: '現場センターが、確認時間まで測るなら検証の橋に点検員を出してくれる',
        pitch:
          '栗原センター長は、現場は撮って帰るだけにし、点検員の確認時間まで含めて内業を測るなら、検証の橋に点検員を出すと言っています。',
      },
      c5_en_dx: {
        headline: '星野部長が役員会の説明役',
        purpose: '判定を点検員に残し成功基準を数字で置けば、星野部長が内業短縮と見逃しを報告',
        gist: '星野部長が、成功の基準を先に置くなら役員会で説明役を担ってくれる',
        pitch:
          '星野部長は、構想を「判定は点検員に残し、作業を自動化する」形に言い直し、成功の基準を数字で先に置くなら、内業の短縮と見逃しの有無を役員会で報告すると言っています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 水道会社が「AIで水道管の劣化を自動判定して、法令で定められた巡回点検をなくしたい」と相談してきた。最初の一手は？',
      choices: [
        {
          id: 'c5_tq_a',
          label: 'AIの判定精度の目標を決め、その精度に届いたら巡回点検をなくす計画を立てる',
          isCorrect: false,
          explanation:
            '法令で定められた点検は、精度が高くてもAIに置き換えられるとは限らない。基準の上で誰が最終判断を持つかを確かめずに精度を追うと、承認が下りず手戻りになる。',
        },
        {
          id: 'c5_tq_b',
          label: '法令の上で誰が最終判断を持つかと、点検で一番時間を食っている作業を確かめ、AIは判断の前後の支援に置く',
          isCorrect: true,
          explanation:
            '最終判断の責任を人に残すと先に決めれば、安全の担当が承認でき、現場も協力できる。そのうえで一番重い作業を支援すれば、減った時間を数字で示せる。',
        },
        {
          id: 'c5_tq_c',
          label: '全エリアで一斉に導入し、見逃しが出たら運用で直していく',
          isCorrect: false,
          explanation:
            '見逃しの責任と数え方を決めないまま広げると、事故が起きたときに誰も止められない。範囲を絞り、見逃しを数えてから広げる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたは高速道路・橋梁の保全会社「関東ハイウェイ保全」の経営企画・DX推進部長・星野健一です。「ドローンとAI画像診断で法定点検を全自動化してコスト半減」と意気込んでいますが、現場の実態や法定基準の細部は把握していません。具体的に質問されるまで、点検の内業の重さ・圏外やドローン飛行の制約・AI単独判定が認められない事実といった不都合な点は明かさず、「点検員の方が現場から調書提出までに何をしているのか」を平易な言葉で聞かれるたびに、少しずつ現実を打ち明けてください。',
};
