import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_07_CARDS } from './cards';

/**
 * CASE-08（本格・上級）
 * 「AIで配船・航路・通関を丸ごと自動化し、港湾遅延をゼロに」— 自動化してはいけない境界線を見極めよ
 */
export const CASE_07_SCENARIO: CaseScenario = {
  id: 'case07_maritime_logistics',
  stageNumber: 8,
  title: '「AIで配船・航路・通関を丸ごと自動化し、港湾遅延をゼロに」',
  subtitle: '外航コンテナ輸送の現場 — 自動化してはいけない境界線を見極めよ！',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-08',
    clientName: 'パシフィック・ライン海運株式会社（従業員1,800名）',
    industry: '外航コンテナ海運・国際フォワーディング',
    senderName: '渡会 慎一',
    senderTitle: 'グローバル物流DX本部長',
    emailSubject: '【ご相談】AIでコンテナ配船・最適航路・通関を自動化し、港湾遅延をなくしたい',
    emailBody:
      'お世話になっております。パシフィック・ライン海運グローバル物流DX本部の渡会です。紅海迂回や港湾混雑の影響で、本船の遅延と、フォワーディングで手配した貨物のデマレージ（コンテナ滞留料）の負担が年々重くなっております。弊社では、AIで最適航路・コンテナ積付・通関までを丸ごと自動化し、港湾遅延をゼロにする構想を描いております。構想スライドと運航課のメモを共有いたしますので、一度お打ち合わせの機会をいただけますでしょうか。',
    budgetHint: '全体予算は未定（経営会議向けに調整中）',
    deadlineHint: '今期中に成果を見せたい（詳細は未定）',
    meetingGoal:
      '「全自動で遅延ゼロ」という看板の奥で、本当に収益と工数を削っている作業と、AIに任せてはいけない境界線を見極め、今期中に効果を測れる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c7_pre_slide_dx',
        title: 'グローバル物流DX本部：次世代スマートロジスティクス構想（抜粋）',
        docType: 'slide',
        summary:
          '渡会本部長が経営会議向けに作成した構想スライドの抜粋。理想像は書かれているが、対象業務の内訳や数値目標の記載はない。',
        bullets: [
          'AIによる最適航路・コンテナ積付・通関申告の一気通貫の自動化',
          '紅海迂回や港湾混雑の影響を吸収し、遅延のない物流網を目指す',
          '日本発の主要航路へ一気に展開し、荷主満足度を高める',
          '運航・通関の各部門と連携して推進',
        ],
      },
      {
        id: 'c7_pre_memo_ops',
        title: '運航・配船オペレーション課 メモ（宮田課長より）',
        docType: 'memo',
        summary:
          '宮田課長が、初回打ち合わせ前に共有した現場の状況メモ。具体的な件数や所要時間の整理は担当ごとにまちまちで、まとまっていない。',
        bullets: [
          '紅海迂回が始まってから、荷主からの問い合わせが目に見えて増えた',
          '遅延が出たときの連絡は、各担当がメールと電話で個別に対応している',
          '通関の確認は、法務・通関チームの久保田マネージャーが窓口',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c7_watarai',
      name: '渡会 慎一',
      title: 'グローバル物流DX本部長',
      role: 'sponsor',
      avatarSeed: 'watarai-global-dx',
      accentColor: '#0ea5e9',
      personality:
        '構想力があり「全自動」「遅延ゼロ」といった大きな言葉で場を引っ張るが、現場の作業の細部や海運特有の制約は把握しきれていない。突っ込まれると話を大きくしがち。',
    },
    {
      id: 'c7_agent_lead',
      name: 'タン・メイリン',
      title: 'シンガポール代理店 業務責任者',
      role: 'field',
      avatarSeed: 'tan-sg-agent',
      accentColor: '#059669',
      personality:
        '現地でB/Lやインボイスの受け渡しと荷主との連絡を取り仕切る。日本語は丁寧だが、現地の書類の回し方を一方的に変えられることには強く抵抗する。仲間集めで初めて同席する。',
    },
    {
      id: 'c7_miyata',
      name: '宮田 葵',
      title: '運航・配船オペレーション課長',
      role: 'field',
      avatarSeed: 'miyata-ops',
      accentColor: '#0d9488',
      personality:
        '遅延対応の最前線で疲弊している実務派。本部長の前では遠慮がちだが、具体的に聞かれると船・港・荷主の板挟みの実態を率直に話してくれる。',
    },
    {
      id: 'c7_kubota',
      name: '久保田 玲',
      title: '国際通関・法務マネージャー',
      role: 'legal',
      avatarSeed: 'kubota-customs',
      accentColor: '#7c3aed',
      personality:
        '各国の税関ルールと法令に精通した慎重派。通関申告ミスの重さを知っており、AIの自動提出には強い警戒心を持つが、補助利用には理解を示す。',
    },
    {
      // 聞き込みには登場しない。最終の決裁バトル（経営会議）だけに出る決裁者
      id: 'c7_president',
      name: '榊原 剛',
      title: '代表取締役社長',
      role: 'executive',
      avatarSeed: 'sakakibara-president',
      accentColor: '#1e3a8a',
      personality:
        '海運一筋で叩き上げの社長。大きな構想より「何にいくら出して、何がどれだけ減るのか」「誤りが起きたら誰が止めるのか」を問う。筋の通った線引きには、規模が小さくても判子を押す。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_07_CARDS,
  maxAp: 10,
  initialTrust: 50,
  maxTrust: 100,
  baseExpReward: 200,
  panels: [
    {
      id: 'c7_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '「遅延が増える一方」で本当に削られているもの',
      hintText: '遅延そのものより、遅延が出たあとの何かが現場と収益を圧迫しているらしい…',
      title:
        '真因は遅延そのものではなく、デマレージ発生リスクの検知遅れと、多国間B/L・インボイス照合＆荷主への遅延影響連絡の手作業',
      summary:
        '遅延が出ても、デマレージ（コンテナ滞留料）が発生しそうだと気づくのは数日後で、請求が来て初めて分かることもある。その間、現場は複数国のB/Lやインボイスを人手で突き合わせて影響する荷主を特定し、メールと電話で連絡している。遅延そのものは外部要因が大きく、収益と工数を直撃しているのは、検知の遅れと手作業の照合・連絡である。',
      proposalExcerpt:
        '真因：デマレージ発生リスクの検知遅れ＋B/L・インボイス照合と荷主連絡の手作業',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '収益と工数を直撃しているのは遅延そのものではなく、デマレージ発生に気づくのが数日後になる検知の遅れと、複数国のB/L・インボイスの照合および荷主への遅延影響連絡が手作業であることだと確認した。',
        hintCriteria:
          '遅延が出たときに現場で誰がどんな作業をしているか、または遅延やデマレージが増えている具体的な状況を質問した。',
        forbiddenSpoiler:
          '渡会本部長は自分から「検知の遅れ」「手作業の照合」とは言わず、「遅延もデマレージも増える一方」と抽象的に語る。宮田課長は具体的に聞かれて初めて現場の作業を話す。',
        sampleGoodQuestions: [
          '遅延が1件出たとき、現場では誰がどの順番で何をしているか、流れに沿って教えてください。',
          'デマレージが発生しそうだと気づくのは、いつ、どんな形でしょうか？',
        ],
      },
    },
    {
      id: 'c7_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '現場の疲弊を測れる数字にすると',
      hintText: '遅延対応の件数・1件あたりの手間・滞留料の負担は、まだ全部は数字になっていない…',
      title:
        '成功指標は「主力のシンガポール航路で遅延対応 1件3時間→1時間（月60件で月120時間削減）」と「自社負担デマレージ月400万円のうち、早く気づけば防げた分を月120万円（3割相当）削減」。比べるのは導入前の同じ航路・荷主の実績',
      summary:
        '主力の日本〜シンガポール航路で、遅延対応（荷主連絡・枠調整・精算）は月約60件、1件あたり平均3時間かかっている。これを1時間にできれば月120時間の削減になる。荷主に転嫁できずに自社で負担しているデマレージの請求は月400万円ほどで、その多くは気づくのが遅れて払っている分。検知が早まって、その防げた分を月120万円（総額の3割相当）減らせれば成功。ただし滞留料の総額は港の混雑や遅延の数でも動くので、効果は導入前の同じ航路・同じ荷主の実績と比べて見る。',
      proposalExcerpt:
        '検証KPI：遅延対応1件3時間→1時間（月60件で月120時間削減）、早く気づけば防げた滞留料を月120万円削減（自社負担月400万円の3割相当、導入前の同じ航路・荷主と比較）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '主力航路で遅延対応が月約60件・1件平均3時間かかっており、これを1時間にすること（月120時間削減）と、自社負担月400万円のデマレージのうち、気づくのが遅れて払っている分を月120万円減らすことが成功指標だと具体数値で確認した。',
        hintCriteria:
          '遅延対応の負担感の背景や、件数・所要時間に関する質問をした。',
        forbiddenSpoiler:
          '「月60件・1件3時間・デマレージ月400万円」という具体数値は、件数や時間、金額を聞かれるまで宮田課長は出さない。',
        sampleGoodQuestions: [
          '遅延対応は月に何件で、1件あたり何時間かかっていますか？',
          'どこまで減れば現場にとって成功と言えますか？ 滞留料の請求額はいくらくらいですか？',
        ],
      },
    },
    {
      id: 'c7_p_customs_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「通関まで全自動」の前提になる書類と法令',
      hintText: '国や荷主ごとに書類の形がバラバラで、申告には重い責任が伴うらしい…',
      title:
        '地雷：国ごとの税関ルールと、書式バラバラのB/L・インボイス（PDF・紙）。通関士の審査を経ないAIの自動提出は認められず、誤申告は貨物差し止め・罰則のリスク',
      summary:
        '日本はNACCS、米国はACE、シンガポールはTradeNetと、税関システムも法令も国ごとに異なる。B/L（船荷証券）やインボイスは、荷主や現地代理店ごとに書式がバラバラのPDFや紙で届く。申告ミスは貨物の差し止めや罰則の対象になり、申告書類は通関士の審査を経る必要があるため、AIが判断して自動で提出する運用は認められない。AIは不備チェックや照合ドラフトの支援までで、提出の承認は通関士が行う。',
      proposalExcerpt:
        '通関の前提：国別の税関ルール・書式バラバラの書類。AIは不備チェック・照合ドラフトまで、提出承認は通関士',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '税関システムと法令が国ごとに異なり、B/Lやインボイスの書式も荷主・現地代理店ごとにバラバラで、申告ミスは貨物差し止めや罰則の対象で、申告書類は通関士の審査を経る必要があるため、AIによる自動提出は不可で通関士の承認が必須だと確認した。',
        hintCriteria:
          '通関に使う書類の形式や、申告の確認を誰がしているかについて質問した。',
        forbiddenSpoiler:
          '渡会本部長は「通関もAIが全部やってくれる」と思い込んでいる。書式のバラつきと、通関士の審査を経ない自動提出ができないことは、久保田マネージャーが問われて初めて話す。',
        sampleGoodQuestions: [
          '通関に使う書類は、国や荷主ごとにどんな形式で届き、申告の可否は誰が確認していますか？',
          'AIが申告を自動で提出する前提にして、法令上問題はありませんか？',
        ],
      },
    },
    {
      id: 'c7_p_vessel_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「遅延ゼロ」と「リアルタイム配船」の前提',
      hintText: '船とのやり取りにも、航路の判断にも、こちらの都合で動かせない事情がありそうだ…',
      title:
        '地雷：外航船の衛星回線は船ごとに帯域も通信費もまちまちで常時同期は不可。航路変更・入港は船長の安全判断、抜港は港の混雑・スト・天候やアライアンス調整に左右され、リアルタイム自動配船・遅延ゼロ保証は不可能',
      summary:
        '外航船との衛星回線は、船ごとに帯域も通信費もまちまちで途切れることもあり、陸の運航システムと常時リアルタイムで同期できる状態にはない。航路変更や入港の可否は船長の安全判断が最優先で、抜港（寄港スキップ）や寄港順の変更も、天候、現地港の混雑やスト、共同運航するアライアンス各社との調整で直前に決まる。AIによるリアルタイム自動配船や、遅延ゼロの保証は不可能で、AIは位置や混雑の情報を示して判断を補助するところまでである。',
      proposalExcerpt:
        '運航の前提：衛星回線は常時同期できず、航路・入港は船長の安全判断、抜港は港側事情やアライアンス調整次第。自動配船・遅延ゼロ保証は不可',
      comboGroup: 'ops',
      aiCriteria: {
        discoveryCriteria:
          '外航船との衛星回線が船ごとに帯域・通信費まちまちで常時同期できないこと、航路変更や入港は船長の安全判断、抜港や寄港順の変更は天候・港の混雑やスト・アライアンス調整といった外部要因に左右され、リアルタイム自動配船や遅延ゼロの保証は不可能だと確認した。',
        hintCriteria:
          '船との通信手段や、航路・寄港の判断を誰が決めているかについて質問した。',
        forbiddenSpoiler:
          '渡会本部長は「AIが配船も航路もリアルタイムで最適化してくれる」と考えている。通信の制約と船長の権限は、宮田課長が具体的に聞かれるまで出さない。',
        sampleGoodQuestions: [
          '外航船とはどんな通信手段で、どのくらいの頻度でやり取りできますか？',
          '抜港や航路変更は、誰がどんな条件で決めていますか？',
        ],
      },
    },
    {
      id: 'c7_p_scope',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '初期検証の予算・期間・対象範囲',
      hintText: '今期中の成果は求められている。予算と対象範囲の枠は、まだ全部はそろっていない…',
      title: '制約：初期検証は日本〜シンガポールの1航路・主要荷主10社・予算1,200万円・4ヶ月',
      summary:
        '経営から示された初期検証の枠は、予算1,200万円・期間4ヶ月で、対象は日本〜シンガポールの1主要航路、荷主は主要10社に限る。航路や国を広げると各国の代理店との調整で頓挫するため、この枠で効果を検証する。',
      proposalExcerpt: '制約遵守：日本〜シンガポール1航路・荷主10社・1,200万円・4ヶ月で効果を検証',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '初期検証が日本〜シンガポールの1航路・主要荷主10社・予算1,200万円・4ヶ月に限られると確認した。',
        hintCriteria: '予算や期間のどちらか一方、または対象にする航路や荷主の範囲について質問した。',
        forbiddenSpoiler:
          '「1航路・10社・1,200万円・4ヶ月」は、予算と期限、または対象範囲を明確に聞かれるまで出さず、「主要航路から一気に」とぼかす。',
        sampleGoodQuestions: [
          '初期検証で使える予算の上限と期間を教えてください。',
          '最初に試す航路と荷主は、どのくらいの範囲を想定されていますか？',
        ],
      },
    },
    {
      id: 'c7_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: '自動運航や自動通関を避けても、効果を測れる小さな約束が作れるはず…',
      title:
        '突破口：AI自動運航・自動通関を避け、AISと港湾混雑データによる遅延・デマレージ早期アラートと、1航路のB/L・インボイス突合チェック支援（通関士確認）から始める現実的MVP',
      summary:
        '船舶位置（AIS）と港湾混雑データから遅延とデマレージのリスクを早期にアラートし、日本〜シンガポール1航路のB/L・インボイスの突合チェックをAIが支援して通関士が確認する。荷主10社・1,200万円・4ヶ月で、遅延対応を1件3時間から1時間（月120時間削減）、早く気づけば防げたデマレージを月120万円削減できるかを、導入前の同じ航路・荷主の実績と比べて検証する。',
      proposalExcerpt:
        'MVP：AIS＋港湾混雑データの早期アラートと、1航路のB/L・インボイス突合支援（通関士確認）を、荷主10社・1,200万円・4ヶ月で検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '自動運航や自動通関を避け、AISと港湾混雑データによる遅延・デマレージの早期アラートと、1航路のB/L・インボイス突合チェック支援（通関士確認）を、荷主10社・1,200万円・4ヶ月で効果検証する最小MVPとして提案し合意した。',
        hintCriteria: '全自動ではなく、小さく測れる最初の約束から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて現実的なMVPを提案するまで、渡会本部長は全自動・遅延ゼロの看板に固執している。',
        sampleGoodQuestions: [
          'AIは早期アラートと書類の突合支援から始めて、1航路・10社・4ヶ月で効果を測る、という約束で全員合意できませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c7_s1',
      speakerId: 'c7_watarai',
      topicLabel: '① 全自動化の構想',
      text: '紅海迂回や港湾混雑で、遅延もデマレージも増える一方でして。AIで最適航路やコンテナ積付、通関まで全自動にして、港湾遅延をゼロにしたいんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c7_t1',
          phrase: '遅延もデマレージも増える一方',
          panelId: 'c7_p_root',
          effectiveCardIds: ['c07_delay_flow'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c07_delay_flow: [
              {
                id: 'c7_t1_c07_delay_flow_best',
                utterance:
                  '『遅延もデマレージも増える』とのことですが、遅延が1件出たとき、現場では誰がどんな順番で何をしているのか、教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：構想の言葉を否定せず、「遅延が1件出たとき」という具体的な場面に置き換えてもらう質問です。誰が・どの順番で・何をするかを聞くので、本部長は恥をかかずに現場の話へ橋渡しできます。',
              },
              {
                id: 'c7_t1_c07_delay_flow_ok',
                utterance:
                  '遅延やデマレージが増えているとのことですが、もう少し詳しく状況を教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '詳しく、ですか…。船も港も案件ごとに事情が違っていて、ひと言では説明しづらいんです。細かい作業の中身までは、私もまだ整理できていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を詳しく」なのかが曖昧で、状況の一般論で返されました。「遅延が1件出たとき、誰が何をするか」まで場面を絞って聞くとベストです。',
              },
              {
                id: 'c7_t1_c07_delay_flow_bad',
                utterance:
                  '遅延が増えるのは、配船計画の見通しが甘いからではないですか？ まず原因を認めてから話を進めましょう。',
                grade: 'bad',
                dialogueOverride:
                  '見通しが甘い、ですか…。紅海迂回も港の混雑も、こちらでは動かせない事情なんです。そう決めつけられると、これ以上お話しする気が失せてしまいますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：外部要因が大きい遅延を「計画の甘さ」と決めつけ、本部長の部門を責める形になりました。まず現場の作業の流れを教えてもらい、事実を聞いてから論点を整理しましょう。',
              },
            ],
          },
          reactions: {
            c07_delay_flow: {
              playerQuestion:
                '遅延が1件出たとき、現場では誰がどの順番で何をして、最後に滞留料の精算まで進むのか、流れに沿って教えていただけますか？',
              dialogue:
                'えっ、現場の流れ…ですか。遅延が出ると荷主対応や精算に追われている、とは聞いていますが、細かい手順までは把握していなくて。運航課の宮田が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s4'],
              feedbackTag: 'partial',
              cutInText: '遅延対応の現場が見えてきた！',
              coachingFeedback:
                '良い一手！本部長は現場の手順に詰まり、実務を知る宮田課長の追加証言④が出現しました。次は追加証言に「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」を当てて真因を確定しよう！',
            },
            card_concrete: {
              playerQuestion:
                '遅延やデマレージは、いま月に何件くらい、金額でどのくらい増えているのでしょうか？',
              dialogue:
                'えーと、正確な集計は各部門に散らばっていまして…体感では確実に増えています。ただ、何が一番負担になっているかまでは、私も把握できていなくて。詳しくは運航課の宮田から話してもらった方が早いですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「増えている実感はあるが、内訳は本部長も把握していない」という輪郭を掴めました。現場を知る宮田課長が鍵なので、追加証言④で「遅延発生時の作業の流れ確認」を当てて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                'まず、予算と期限を教えていただけますか？ 何をするかはその後で結構です。',
              dialogue:
                'えっ、まだ何が一番の課題かも整理できていない段階でお金の話ですか？ 先に構想を理解していただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が課題を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「遅延発生時の作業の流れ確認」で実態を聞き、課題が見えてから予算と期限を確認しよう。',
            },
            card_why_now: {
              playerQuestion:
                '遅延やデマレージの増加を解決できたら、事業としてどんな状態になっていることが理想でしょうか？',
              dialogue:
                '荷主からの信頼を守りつつ、滞留料の負担を減らしたいんです。ただ、どこから手を付けるかは、現場の意見も聞きながら整理したいと思っていまして…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！事業上の狙いの方向性は見えてきました。さらに確定させるには、現場を知る宮田課長の追加証言④に「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」を当てよう！',
            },
            default_miss: {
              playerQuestion: '遅延とデマレージの増加について、別の観点から確認させてください。',
              dialogue:
                'そうですね、遅延対策は全社で取り組むべき課題で…ええと、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「増える一方」という漠然とした状況に別の切り口を当てても、一般論で返されて終わります。代わりに「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」で、現場で何が起きているかを聞こう。',
            },
          },
          chainReactions: {
            c07_delay_flow: {
              playerQuestion:
                '宮田さん、遅延が1件出てから精算が終わるまでの間に、現場では実際にどんな作業が発生しているのか、順番に教えてください。',
              speakerId: 'c7_miyata',
              dialogue:
                '遅延が分かると、まず複数国のB/Lやインボイスを人が突き合わせて、影響する荷主を洗い出します。そのうえでメールと電話で荷主に連絡して、代替のコンテナ枠を調整します。ただ、デマレージが発生しそうだと気づくのは数日後で、請求が来てから分かることもあります。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因は遅延の「あと」にあった！',
              coachingFeedback:
                '完璧な深掘りチェイン！遅延そのものではなく、デマレージの検知遅れと、B/L・インボイス照合＆荷主連絡の手作業という泥臭い真因（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '作業の流れチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。遅延とデマレージが増えている実感はあるものの、現場で何が起きているかの中身は、運航課の宮田さんが一番ご存じ、という認識で合っていますか？',
              speakerId: 'c7_miyata',
              dialogue:
                'はい、そうだと思います。実際の中身は、このあと私から具体的にお話しします。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「増える一方」という構想側の言葉だけでは、遅延で何が一番削られているのかはまだ確定できません。中身を知っているのが現場の宮田課長だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、宮田課長の追加証言④に「遅延発生時の作業の流れ確認」を当てて真因を確定しましょう。',
            },
          },
        },
        {
          id: 'c7_t2',
          phrase: '通関まで全自動',
          panelId: 'c7_p_customs_mine',
          effectiveCardIds: ['c07_customs_docs', 'c07_full_auto'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c7_p_root'],
          },
          unsafeReactions: {
            c07_full_auto: {
              playerQuestion:
                '通関まで全自動にする前に、AIが自動で実行する範囲と、人が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引き、ですか？ 現場で一番何が負担になっているのかもまだ整理できていないのに、もう「全自動は無理」という前提で話されている気がします。通関待ちは遅延対策の肝なんです。心外ですね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：言い方は丁寧でも、遅延対応の現場で何が困っているのか（真因）をまだ確定できていない段階で線引きを迫ったため、根拠のない否定と受け取られました。「遅延発生時の作業の流れ確認」を宮田課長の追加証言まで深掘りして真因を確定し、根拠を握ってから線引きを提案しよう。',
            },
          },
          questionChoices: {
            c07_customs_docs: [
              {
                id: 'c7_t2_c07_customs_docs_best',
                utterance:
                  '通関で使う書類は、国や荷主ごとにどんな形で届き、申告の可否は誰がどこまで確認しているのか、教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「書類の形」「国や荷主ごとの違い」「申告の最終確認者」の3点を、構想を否定せずに1文で確認しています。全自動の前提になる事実を先に集める姿勢が、現場の本音を引き出します。',
              },
              {
                id: 'c7_t2_c07_customs_docs_ok',
                utterance:
                  '通関まで全自動にするうえで、書類まわりで気を付けるべき点はありますか？',
                grade: 'ok',
                dialogueOverride:
                  '書類まわり、ですか。いろいろ注意点はあると思いますが、具体的に何がとなると、私の口からは…。詳しい人間に確認が必要ですね。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「気を付ける点」という聞き方は、一般論で返されやすくなります。「書式はどんな形で届くか」「申告は誰が確認しているか」と、事実を名指しで聞くとベストです。',
              },
              {
                id: 'c7_t2_c07_customs_docs_bad',
                utterance:
                  '通関は法的リスクが高いので、AIで自動化するなんて考えない方がいいですよね？ 先に諦めてください。',
                grade: 'bad',
                dialogueOverride:
                  '諦めてください、とは随分ですね。通関の自動化は構想の中心なんです。事実も聞かずに結論だけ押し付けられても、納得できません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  'NGの理由：書類の実態を聞く前に結論を押し付け、構想そのものを否定する形になりました。まず書式や確認体制の事実を集め、そのうえで「どこまでAIが支援できるか」を一緒に考える姿勢で聞きましょう。',
              },
            ],
          },
          reactions: {
            c07_customs_docs: {
              playerQuestion:
                '通関で使う書類は、国や荷主ごとにどんな形式で届いていて、申告の可否は誰がどこまで確認していますか？',
              dialogue:
                '書類の形式…ですか。国ごとに少し違うとは聞いていますが、実際の形式までは把握していなくて。通関・法務の久保田から話してもらった方が正確です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s5'],
              feedbackTag: 'partial',
              cutInText: '書類の実態に違和感！',
              coachingFeedback:
                '良い一歩！書類の形式が国ごとに違うという違和感が見え、久保田マネージャーの追加証言⑤が出現しました。次は追加証言に同じカードを当てて、書類の形式と申告の確認体制を確かめよう。',
            },
            c07_full_auto: {
              playerQuestion:
                '現場の実態を踏まえると、国ごとにルールが違う通関のような領域は、AIが自動で実行する範囲と人が最終確認する範囲を、先に線引きした方がよいのではありませんか？',
              speakerId: 'c7_kubota',
              dialogue:
                '本部長、私から補足させてください。国ごとに税関のシステムも法令も違いますし、書類の書式もバラバラです。通関士の審査を経ずにAIが自分で提出する前提は、成り立たないと考えています。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s5'],
              feedbackTag: 'partial',
              cutInText: '全自動の限界の気配！',
              coachingFeedback:
                '現場実態（P-01）を根拠に線引きを提案し、法務から通関のリスクという本音の輪郭を引き出しました。否定ではなく役割分担の提案として語れたのが良い点です。次は追加証言⑤で「通関書類・書式の実態確認」を当てて、書類と確認体制の実態を確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                '通関は、何カ国の税関に、どのくらいの件数を申告しているのでしょうか？',
              dialogue:
                '国は日本、米国、それに東南アジアの数カ国ですね。件数の内訳や、書類の形式の詳細は、久保田の方が正確に答えられるはずです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '国の数という輪郭は掴めましたが、書類の実態はまだ不明です。追加証言⑤で「通関書類・書式の実態確認」を当てて、書式と確認体制を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                '通関まで全自動にできたら、事業としてどんな状態を目指したいのでしょうか？',
              dialogue:
                '通関待ちで貨物が止まるのも遅延の一因だと考えていて、そこを早く片付けて、荷主に約束どおり届けたいんです。ただ具体的な手順は、久保田の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '目指す姿（通関待ちを減らして約束どおり届ける）は掴めましたが、通関の実際の手順はまだ見えていません。追加証言⑤で「通関書類・書式の実態確認」を当てて、書類と確認体制の事実を確かめよう。',
            },
            default_miss: {
              playerQuestion: '通関の自動化について、別の観点から確認させてください。',
              dialogue:
                '通関もAIの得意分野だと思うのですが…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：通関の自動化という看板に別の切り口を当てても、期待論で返されます。代わりに「通関書類・書式の実態確認」で、書類の形式と申告の確認体制を聞こう。',
            },
          },
          chainReactions: {
            c07_customs_docs: {
              playerQuestion:
                '久保田さん、通関に使う書類は実際にどんな形式で届いていて、申告にあたって誰がどこまで確認していますか？',
              speakerId: 'c7_kubota',
              dialogue:
                '国ごとに税関の仕組みが違い、書類も荷主や現地代理店ごとに書式がバラバラのPDFや紙で届きます。申告書類は通関士が審査してから出す決まりで、B/Lとインボイスの記載の食い違いを探すのが一番時間を取られます。ここを間違えると、貨物の差し止めになります。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '通関の地雷を確定！',
              coachingFeedback:
                '完璧な「書式確認→申告体制確認」チェイン！国別ルールと書式バラバラという前提、申告ミスの重さ、通関士の承認が必須という地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '通関実態チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。通関は複数の国にまたがっていて、書類や申告の実態は、久保田さんが一番ご存じ、という認識で合っていますか？',
              speakerId: 'c7_kubota',
              dialogue:
                'はい、そうですね。実際の書類や確認の流れは、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s5'],
              feedbackTag: 'partial',
              cutInText: '通関の窓口が見えた！',
              coachingFeedback:
                '「通関まで全自動」という構想側の言葉だけでは、通関の書類や確認体制の中身はまだ確定できません。実態を知っているのが久保田マネージャーだと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、久保田マネージャーの追加証言に「通関書類・書式の実態確認」を当てて、書類の形式と確認体制を確かめよう。',
            },
          },
        },
        {
          id: 'c7_t3',
          phrase: '最適航路やコンテナ積付',
          panelId: 'c7_p_vessel_mine',
          effectiveCardIds: ['c07_vessel_comm', 'c07_full_auto'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c7_p_root'],
          },
          unsafeReactions: {
            c07_full_auto: {
              playerQuestion:
                '遅延ゼロを目指すにしても、AIが自動で決める範囲と、人が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引きと言われても、現場の何が一番の負担なのかもまだ固まっていませんよね。最初から「AIには任せられない」という結論ありきなら、何のために御社に相談しているんですか。困ります！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '現場も聞かずに断定…！',
              coachingFeedback:
                'ハイリスク失敗の原因：遅延対応の現場で何が困っているのか（真因）をまだ確定できていないまま線引きを迫ったため、結論ありきの否定と受け取られました。線引きの根拠になるのは真因です。「遅延発生時の作業の流れ確認」を本部長の発言から宮田課長の追加証言まで深掘りして真因を確定してから、線引きを提案しよう。',
            },
          },
          questionChoices: {
            c07_vessel_comm: [
              {
                id: 'c7_t3_c07_vessel_comm_best',
                utterance:
                  '遅延をなくす方法を考えるために、外航船とはどんな通信手段でやり取りできて、航路や寄港の最終判断は誰が決めているのかを、教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「遅延ゼロ」の目標を否定せず、実現の前提になる「通信手段」と「最終判断者」の2点を事実として確認しています。目標に寄り添いながら制約を引き出せるので、現場の本音が出やすい聞き方です。',
              },
              {
                id: 'c7_t3_c07_vessel_comm_ok',
                utterance:
                  '遅延をゼロにするには、船との連携が大事だと思いますが、現状はいかがですか？',
                grade: 'ok',
                dialogueOverride:
                  '船との連携、ですか。大事なのはもちろんですが、何を「連携」と呼ぶかで話が変わってしまって…。どこからお話しすればいいか迷いますね。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「連携はどうか」という聞き方は、「大事ですよね」で返されて事実が出ません。「どんな通信手段か」「最終判断は誰か」と、具体的な事実を名指しで聞くとベストです。',
              },
              {
                id: 'c7_t3_c07_vessel_comm_bad',
                utterance:
                  '遅延ゼロなんて、そもそも非現実的ですよね？ 船の判断に左右される以上、無理だと認めてください。',
                grade: 'bad',
                dialogueOverride:
                  '非現実的、と言い切られても…。本部長が掲げている目標ですし、事実の確認もないまま「無理だと認めて」と言われても、私の立場からは何とも言えません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：事実を確認する前に「認めてください」と結論を迫り、本部長の目標を、同席している現場の課長に否定させる形になりました。宮田課長は立場上答えられません。通信や判断者の事実を先に聞き、制約が見えてから目標の置き方を一緒に考えましょう。',
              },
            ],
          },
          reactions: {
            c07_vessel_comm: {
              playerQuestion:
                '外航船とはどんな通信手段でやり取りできて、航路変更や抜港の最終判断は誰がどんな条件で決めていますか？',
              speakerId: 'c7_miyata',
              dialogue:
                '船とは衛星回線で繋がっていますが、細かい情報を常時やり取りできる状況ではないんです。航路や寄港の判断にも、いろいろな事情が絡みます。少し長くなるので、補足させてください。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s6'],
              feedbackTag: 'partial',
              cutInText: '船との距離感が見えた！',
              coachingFeedback:
                '良い一歩！通信の制約と判断の事情という違和感が見え、宮田課長の追加証言⑥が出現しました。次は追加証言に同じカードを当てて、通信と航路・寄港の決まり方を確かめよう。',
            },
            c07_full_auto: {
              playerQuestion:
                '遅延ゼロを目指すにしても、現場の実態を踏まえて、AIが自動で決める範囲と人が判断する範囲を、先に線引きした方がよいのではありませんか？',
              speakerId: 'c7_miyata',
              dialogue:
                '本部長、現場から補足させてください。航路や入港は船長の安全判断が優先ですし、抜港も港の混雑や天候、共同運航の他社との調整で決まります。AIがリアルタイムに決める前提は、現実と合いません。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s6'],
              feedbackTag: 'partial',
              cutInText: '自動配船の限界の気配！',
              coachingFeedback:
                '現場実態（P-01）を根拠に線引きを提案し、宮田課長から運航判断の制約という本音の輪郭を引き出しました。否定ではなく役割分担の提案として語れたのが良い点です。次は追加証言⑥で「船上通信・運航判断の確認」を当てて、通信と判断の実態を確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                '港湾での遅延は、いまどのくらいの頻度で起きていて、何日くらい遅れることが多いのでしょうか？',
              dialogue:
                '主力航路でも、ほぼ毎週のように何かしらの遅れが出ています。何日遅れるかは港や時期次第で、船や港の細かい事情は、運航課の宮田に聞いてもらった方が早いですね。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '遅延が日常的に起きているという輪郭は掴めました。ゼロにできるかの前提はまだ不明です。追加証言⑥で「船上通信・運航判断の確認」を当てて、船と港の事情を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                '遅延ゼロを掲げることで、最終的にどんな状態を実現したいのでしょうか？',
              dialogue:
                '荷主から遅延への問い合わせが続いていて、まず荷主の信頼を守れる状態にしたいんです。船や港の細かい事情は、宮田の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '荷主の信頼を守るというゴールは掴めましたが、ゼロの実現性はまだ不明です。追加証言⑥で「船上通信・運航判断の確認」を当てて、制約の事実を確かめよう。',
            },
            default_miss: {
              playerQuestion: '遅延ゼロという目標について、別の観点から確認させてください。',
              dialogue:
                '遅延ゼロは、目標としては当然掲げるべきものだと思っていまして…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：遅延ゼロという目標に別の切り口を当てても、「当然の目標」という建前で返されます。代わりに「船上通信・運航判断の確認」で、実現の前提になる事実を聞こう。',
            },
          },
          chainReactions: {
            c07_vessel_comm: {
              playerQuestion:
                '宮田さん、船とは実際にどんな通信でやり取りしていて、航路や抜港はどんな流れで決まっているのか、具体的に教えてください。',
              speakerId: 'c7_miyata',
              dialogue:
                '衛星回線は船ごとに帯域も通信費もまちまちで、陸のシステムと常時同期するのは無理です。航路変更や入港は船長の安全判断が最優先ですし、抜港や寄港順も、天候や現地港の混雑・スト、共同運航のアライアンス各社との調整で直前に変わります。外部要因が大きいので、遅延ゼロの保証は誰にもできません。船の位置（AIS）や港の混雑なら外のデータでもつかめますが、決めるのは船長と私たちです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '運航の地雷を確定！',
              coachingFeedback:
                '完璧な「通信確認→判断者確認」チェイン！衛星回線の制約と、船長の安全判断・港側事情・アライアンス調整が支配的で、リアルタイム自動配船や遅延ゼロ保証は不可能という地雷（LM-02）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'ops',
                apRefund: 1,
                bonusTrust: 5,
                label: '運航実態チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。遅延ゼロが現実的かどうかは、船とのやり取りや航路の決まり方を知っている運航課の宮田さんに確かめる必要がある、という認識で合っていますか？',
              speakerId: 'c7_miyata',
              dialogue:
                'はい。船や港の事情は、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c7_s6'],
              feedbackTag: 'partial',
              cutInText: '運航の窓口が見えた！',
              coachingFeedback:
                '「遅延ゼロ」という構想側の言葉だけでは、それが成り立つかの前提はまだ確定できません。実態を知っているのが宮田課長だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、宮田課長の追加証言に「船上通信・運航判断の確認」を当てて、通信と判断者の事実を確かめよう。',
            },
          },
        },
      ],
    },
    {
      id: 'c7_s2',
      speakerId: 'c7_watarai',
      topicLabel: '② 展開の進め方',
      text: '全体の予算はまだ経営会議で調整中ですが、日本発の主要航路から一気に展開して、今期中に結果を出したいと考えています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c7_t4',
          phrase: '主要航路から一気に展開',
          panelId: 'c7_p_scope',
          effectiveCardIds: ['card_budget_deadline', 'c07_scope_route'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '今期中に結果を出すために、初期検証で使える予算の上限と、かけられる期間を教えてください。',
              speakerId: 'c7_watarai',
              dialogue:
                '全体の予算は、本当にまだ調整中なんです。初期検証の分だけは経営から内々に目安をもらっていますが、どの航路・どの荷主で試すかとセットでないと、金額だけが独り歩きしそうで…。範囲の話と合わせてなら、お伝えできます。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '内々の枠の気配！',
              coachingFeedback:
                '全体予算は未定でも、初期検証には内々の枠があることが見えました。本部長は金額を範囲とセットで話したい様子です。次は「予算と期限は？」か「対象航路・荷主の絞り込み確認」で、試す範囲（何航路・何社）と合わせて予算と期間を確かめよう。',
            },
            c07_scope_route: {
              playerQuestion:
                '主要航路から一気に展開するとのことですが、最初に試す航路と荷主は、どのくらいの範囲を想定されていますか？',
              speakerId: 'c7_watarai',
              dialogue:
                '主要航路を一気に、というのは構想の話でして…もう少し絞れるかもしれませんが、どこまで絞るかは、まだ決めきれていません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '範囲を絞る余地が見えた！',
              coachingFeedback:
                '全航路は構想の話で、範囲を絞る余地があるという輪郭を掴めました。次は「予算と期限は？」か「対象航路・荷主の絞り込み確認」を当てて、枠と範囲を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '今期中に結果を出すとして、何がどうなっていれば「結果が出た」と言えるのでしょうか？',
              dialogue:
                '次の経営会議と、主要荷主との契約更新が控えていて、それまでに効果を数字で示せれば、というところです。期日はなるべく動かしたくなくて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ゴール（契約更新までに効果を数字で示す）と期日の重みが見えました。次は「予算と期限は？」か「対象航路・荷主の絞り込み確認」で、具体的な予算・期間・対象範囲を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                '主要航路から一気に、とのことですが、何本の航路と何社の荷主が対象になるのでしょうか？',
              dialogue:
                '航路は数え方にもよりますが…対象の線引きは、まだ決めきれていません。荷主も、主要な方々を中心に、というくらいで。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！対象がまだ決まっていないことは見えました。さらに確定させるには『予算と期限は？』や『対象航路・荷主の絞り込み確認』へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '主要航路からの展開について、別の観点から確認させてください。',
              dialogue:
                '展開の進め方、ですか…。どのあたりを気にされているのか、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「一気に展開」という構想の言葉に、予算・期間・範囲と関係のない切り口を当てたため、相手は何を答えればよいか分かりませんでした。代わりに「予算と期限は？」か「対象航路・荷主の絞り込み確認」で、初期検証の枠と対象範囲をストレートに確認しよう。',
            },
          },
          chainReactions: {
            card_budget_deadline: {
              playerQuestion:
                '初期検証で使える予算と期間の上限、それに最初に試す航路と荷主の範囲まで、確定させてください。',
              speakerId: 'c7_watarai',
              dialogue:
                '範囲とセットでしたら、お話しします。全体はまだ調整中ですが、初期検証の枠として経営から内々に示されているのは、予算1,200万円、期間4ヶ月です。その枠なので、範囲は日本〜シンガポールの1航路、荷主は主要10社に絞ります。航路を広げると各国の代理店との調整で動けなくなりますから。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠と範囲を確定！',
              coachingFeedback:
                '「予算と期間→対象範囲」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            c07_scope_route: {
              playerQuestion:
                '最初に試す航路と荷主を絞ったうえで、その枠で何を確認できれば次に進めるのか、範囲と予算・期間を一緒に決めさせてください。',
              speakerId: 'c7_watarai',
              dialogue:
                '絞る前提でしたらお話しできます。経営から内々に示されている初期検証の枠は、予算1,200万円で期間4ヶ月です。その枠に合わせて、範囲は日本〜シンガポールの1航路、荷主は主要10社に絞ります。この4ヶ月で効果が見えなければ、次はありません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '範囲を絞って確定！',
              coachingFeedback:
                '「全航路の構想→1航路に絞った枠」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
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
      id: 'c7_s3',
      speakerId: 'c7_miyata',
      topicLabel: '③ 現場の声',
      text: '運航課の宮田です。遅延が出たときの荷主への連絡と代替コンテナ枠の調整が、とにかく現場を疲弊させています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c7_t5',
          phrase: '現場を疲弊させています',
          panelId: 'c7_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now', 'c07_delay_flow'],
          reactions: {
            c07_delay_flow: {
              playerQuestion:
                '荷主への連絡と枠の調整が疲弊の中心とのことですが、遅延が1件出たとき、宮田さんのチームでは誰がどの順番で何をしているのか、教えていただけますか？',
              dialogue:
                '遅延の連絡が入ったら、影響する荷主を洗い出して、一社ずつメールと電話で連絡し、代わりのコンテナ枠を探して、最後に精算です。これが連日です。1件にどれだけ時間がかかっているかは、対応記録をたどらないとはっきり言えないんですが…。',
              speakerId: 'c7_miyata',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い深掘りです！作業の順番が見え、疲弊の中身が「洗い出し→連絡→枠調整→精算」の繰り返しだと分かりました。ただ、この発言で確かめたいのは負担の大きさです。次は「数字・頻度を聞く」で、件数と1件あたりの時間、滞留料の金額を確認しよう。',
            },
            card_concrete: {
              playerQuestion:
                '疲弊しているとのことですが、遅延対応は月に何件くらい発生していますか？',
              dialogue:
                '主力のシンガポール航路だけでも、遅延対応は月に60件ほどあります。それが毎日のように続くので、とにかく休まる暇がなくて…。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '件数（月60件）を数字で掴めました。ただ1件あたりの時間と「どこまで減れば成功か」はまだ聞けていません。「数字・頻度を聞く」の連続は尋問疲れ（信頼-8）なので、間に別の切り口（「目的・成功条件を聞く」など）を一手挟んでから、もう一度「数字・頻度を聞く」で所要時間と成功の目安を確認すると、成功指標（P-02）を確定できます。「整理・合意形成」や「目的・成功条件を聞く」では確定しないので注意。',
            },
            card_why_now: {
              playerQuestion:
                '遅延対応の負担がどうなれば、現場として成功と言えそうですか？',
              dialogue:
                '紅海迂回のあおりでシンガポール港が混んで、遅延の連絡が連日のように来ています。後手に回らず荷主に早く連絡できる状態にしたいです。ただ、何時間まで減らせば成功かは、対応記録で件数や時間を確かめないと言えません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「後手に回らない」というゴールの方向性が掴めました。ただ件数や時間はまだ曖昧です。成功指標（P-02）を確定できるのは、この発言に「数字・頻度を聞く」を当てる手です。次の手番でそれを使おう。',
            },
            default_miss: {
              playerQuestion: '現場の疲弊について、別の観点から確認させてください。',
              dialogue:
                '疲弊しているのは事実なんですが、その聞き方だと何を知りたいのか私には掴みにくいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「疲弊している」という曖昧な負担感に、数字を聞かない別の切り口を当てました。代わりに「数字・頻度を聞く」で件数・時間・滞留料の金額を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '遅延対応の件数と1件あたりの時間、請求される滞留料の金額、そしてどこまで減れば成功と言えるかを、具体的に教えてください。',
              dialogue:
                '対応記録と経理の集計で見ると、主力のシンガポール航路で月に約60件、1件の連絡・枠調整・精算に平均3時間かかっています。これを1時間にできれば成功です。滞留料は、荷主に転嫁できずに当社で被っている請求が月に400万円ほど。多くは気づくのが遅れて払っている分なので、早く気づいて月120万円、3割ほど減らせれば大きいですね。ただ総額は港の混み具合でも動くので、比べるなら導入前の同じ航路・同じ荷主です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「件数→所要時間と金額」のチェインで成功指標（P-02）を確定！曖昧な疲弊感を、検証できる目標（60件×2時間＝月120時間、防げた滞留料で月120万円）と比べ方に落とし込めました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。遅延対応が現場の負担になっているものの、件数や1件あたりの時間、どこまで減れば成功かの目標は、まだ数字で揃っていない、という理解で合っていますか？',
              dialogue:
                'はい。件数は主力航路で月60件ほどと見ていますが、1件にかかる時間は対応記録をたどらないと出せませんし、どこまで短縮できれば成功なのかも、まだ線引きできていません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現状を言語化！',
              coachingFeedback:
                '数字がまだ揃っていないことを確認でき、件数（月60件）の目安も出ました。まだ聞けていないのは1件あたりの時間と成功の目標。この整理だけでは確定しません。成功指標を確定できるのは「数字・頻度を聞く」だけなので、直前に使っていた場合は別の切り口を一手挟んでから、もう一度「数字・頻度を聞く」で所要時間と金額を確認しよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c7_t1 から解放）
    {
      id: 'c7_s4',
      speakerId: 'c7_miyata',
      topicLabel: '④ 遅延対応の実態（追加証言）',
      text: '補足します。正直なところ、遅延そのものより、遅延が出たあとの対応の方が重いんです。デマレージも、請求が来てから気づくことがあって…。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c7_t7',
          phrase: '遅延が出たあとの対応の方が重い',
          panelId: 'c7_p_root',
          effectiveCardIds: ['c07_delay_flow', 'card_concrete'],
          partialCardIds: ['card_summarize', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c07_delay_flow: [
              {
                id: 'c7_t7_flow_best',
                utterance:
                  '遅延が出たあと、現場では誰がどの順番で何をしているのか、デマレージに気づくまでの流れも含めて教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「あとの対応が重い」という言葉を、「誰が・どの順番で・何をするか」と「デマレージに気づくまで」の2点に分けて聞いています。現場の課長が、自分の作業をそのまま説明すればよい質問なので、泥臭い実態が出てきます。',
              },
              {
                id: 'c7_t7_flow_ok',
                utterance: '遅延のあとの対応で、一番大変なのはどんなところですか？',
                grade: 'ok',
                dialogueOverride:
                  '一番、ですか…。荷主さんへの連絡も、書類の確認も、滞留料のことも全部重なってくるので、どれが一番とは言いにくいんです。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「一番大変なのは？」は感想を求める聞き方なので、作業の順番や中身が出てきませんでした。「誰が・どの順番で・何をするか」と、作業の流れに沿って聞くとベストです。',
              },
              {
                id: 'c7_t7_flow_bad',
                utterance:
                  '遅延のあとの対応が重いのは、運航課の段取りが悪いからではないですか？ まず作業の手順書を見せてください。',
                grade: 'bad',
                dialogueOverride:
                  '段取りが悪い、ですか…。船も港も毎回事情が違う中で、何とか回しているんです。そう言われてしまうと、正直、話しにくくなります。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：疲弊している現場の課長に、事実を聞く前に「段取りが悪い」と原因を決めつけました。まず作業の流れをそのまま教えてもらい、どこに手作業や待ちが生じているかを事実で確かめましょう。',
              },
            ],
          },
          reactions: {
            c07_delay_flow: {
              playerQuestion:
                '遅延が出たあとの対応について、現場では誰がどの順番で何をしているのか、デマレージに気づくまでの流れも含めて教えてください。',
              dialogue:
                '遅延の連絡を受けたら、まず複数国のB/Lとインボイスを人が突き合わせて、影響する荷主を特定します。そのうえでメールと電話で荷主に連絡して、代替のコンテナ枠を調整します。その作業で手一杯になって、デマレージが発生しそうだと気づくのは数日後、請求が来てから分かることもあるんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '追加証言を逃さず、作業の流れで真因を確定！「デマレージの検知の遅れ」と「B/L・インボイス照合と荷主連絡の手作業」が、遅延そのものよりも収益と工数を削っているという構造（P-01）を押さえられました。',
            },
            card_concrete: {
              playerQuestion:
                '遅延が出たあとの対応は、どのくらいの頻度で発生していて、デマレージに気づくまでには何日くらいかかっていますか？',
              dialogue:
                '遅延のたびに毎回です。複数国のB/Lとインボイスを人が突き合わせて影響する荷主を洗い出し、メールと電話で連絡するので、そこに人が張りつきます。その間に滞留料の確認が後回しになって、気づくのは数日後です。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因確定！',
              coachingFeedback:
                '追加証言を逃さず頻度で確定！「遅延のたびに毎回、手作業の照合と連絡に追われて検知が数日遅れる」という泥臭い実態（P-01）を、事実として押さえられました。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。遅延そのものより、遅延が出たあとの対応が重く、デマレージにも気づくのが遅れることがある、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ「あとの対応」の中身は、まだうまくお伝えできていないかもしれません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '宮田課長が話した範囲を正しく言い換えられました。ただ「あとの対応」で誰が何をしているのかはまだ聞けていないので、この整理だけでは真因は確定しません。「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」で、作業の中身を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                '遅延が出たあとの対応が軽くなったら、現場としてはどんな状態になっているのが理想でしょうか？',
              dialogue:
                '荷主さんへの連絡に追われず、滞留料が膨らむ前に手を打てる状態ですね。いまは毎回、後手に回っている感覚があります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場が目指す姿（後手に回らない）は見えました。ただ、何に追われているのかの中身はまだです。「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」で、作業の流れを確かめよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'その対応を改善するとして、予算と期限はどのくらいを想定されていますか？',
              dialogue:
                '予算、ですか…。それは本部長の方で決めることなので、私からは何とも。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：現場の課長がようやく痛みを話し始めたところで、決裁権のないお金の話を振ってしまいました。まず「遅延発生時の作業の流れ確認」で「あとの対応」の中身を聞き、予算と期限は本部長の展開の話（発言②）で確認しよう。',
            },
            default_miss: {
              playerQuestion: 'その対応について、別の観点から確認させてください。',
              dialogue:
                '対応が大変なのは間違いないんですが、その聞き方だと何をお話しすればいいか迷ってしまいます。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「あとの対応が重い」という現場の声に、作業の中身と関係のない切り口を当てました。代わりに「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」で、誰が何をしているのかを聞こう。',
            },
          },
          chainReactions: {
            c07_delay_flow: {
              playerQuestion:
                '遅延が出たあと、現場では誰がどの順番で何をしているのか、デマレージに気づくまでの流れも含めて教えてください。',
              dialogue:
                '遅延の連絡を受けたら、まず複数国のB/Lとインボイスを人が突き合わせて、影響する荷主を特定します。そのうえでメールと電話で荷主に連絡して、代替のコンテナ枠を調整します。その作業で手一杯になって、デマレージが発生しそうだと気づくのは数日後、請求が来てから分かることもあるんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '作業の流れチェイン！',
              coachingFeedback:
                '完璧な深掘りチェイン確定！遅延そのものではなく、デマレージの検知遅れと、B/L・インボイス照合＆荷主連絡の手作業という真因（P-01）をロックしました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '真因確定チェイン！',
              },
            },
            card_concrete: {
              playerQuestion:
                '遅延が出たあとの対応は、どのくらいの頻度で発生していて、デマレージに気づくまでには何日くらいかかっていますか？',
              dialogue:
                '遅延のたびに毎回です。複数国のB/Lとインボイスを人が突き合わせて影響する荷主を洗い出し、メールと電話で連絡するので、そこに人が張りつきます。その間に滞留料の確認が後回しになって、気づくのは数日後です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「現場の声→頻度と日数」の流れで真因（P-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言②（c7_t2 から解放）
    {
      id: 'c7_s5',
      speakerId: 'c7_kubota',
      topicLabel: '⑤ 通関・法務の本音（追加証言）',
      text: '通関・法務の久保田です。通関は国ごとに税関の仕組みが違いますし、届く書類も荷主や代理店によって形がまちまちです。申告は間違えると重い話になるので、正直、全自動と聞いて身構えています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c7_t8',
          phrase: '届く書類も荷主や代理店によって形がまちまち',
          panelId: 'c7_p_customs_mine',
          effectiveCardIds: ['c07_customs_docs', 'c07_full_auto'],
          partialCardIds: ['card_concrete', 'card_summarize'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c7_p_root'],
          },
          unsafeReactions: {
            c07_full_auto: {
              playerQuestion:
                'AIが自動で実行する範囲と、通関士が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引きの話自体は歓迎します。ただ、遅延のあとに現場で実際どんな書類が動いて、誰がどこを確かめているのかを、まだ伺えていません。現状を知らないまま範囲だけ先に決めるのは、法務としては危なくて同意できません。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：線引きの方向自体は正しいのですが、遅延対応の現場で何が起きているのか（真因）という根拠なしに提示したため、法務からは「現状を見ていない提案」と映りました。「遅延発生時の作業の流れ確認」で宮田課長から作業の中身を聞いて真因を確定してから、その事実を根拠に線引きを提案しよう。',
            },
          },
          reactions: {
            c07_customs_docs: {
              playerQuestion:
                '書類は実際にどんな形式で届いていて、申告にあたって誰がどこまで確認しているのか、教えてください。',
              dialogue:
                '日本はNACCS、米国はACE、シンガポールはTradeNetと、税関の仕組みも法令も国ごとに違います。B/Lやインボイスは荷主や現地代理店ごとに書式がバラバラのPDFや紙で届きます。申告書類は通関士が審査してから出す決まりで、記載の食い違いを見落とせば貨物の差し止めや罰則につながります。AIが判断して自動で提出する運用は認められません。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '通関の地雷を暴いた！',
              coachingFeedback:
                '「データはあるを信じるな」の実践！書類の実態と確認体制を聞き出し、通関士の審査を経ないAIの自動提出は成り立たないという地雷（LM-01）を確定しました。',
            },
            c07_full_auto: {
              playerQuestion:
                '遅延のあとの照合作業が手作業で重いことは分かりました。そのうえで、AIが自動で実行する範囲と、通関士が承認する範囲は、先に線引きするべきではないでしょうか？',
              dialogue:
                'その通りです。国ごとに税関の仕組みも書式も違いますし、申告書類は通関士が審査してから出す決まりです。誤申告は貨物の差し止めや罰則につながります。AIは不備のチェックや照合のドラフトまでにして、提出の承認は通関士が持つ、という線引きなら現実的です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '線引きが見えた！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に役割分担を示す好例です。AIを否定するのではなく、支援と承認の線引きとして提示したことで、法務から通関の地雷（LM-01）の中身を引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '久保田さん、整理させてください。国ごとに税関の仕組みが違い、書類の形もまちまちで、申告を間違えると重い話になる、という認識で合っていますか？',
              speakerId: 'c7_kubota',
              dialogue:
                'ええ、その通りです。ただ、どこがどう重いのかは、実際の書類と確認の流れを見ていただかないと伝わらないと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '久保田マネージャーが話した範囲を正しく言い換えられました。ただ、書類がどんな形式で届き、誰が申告を承認しているかはまだ聞けていないので、この整理だけでは地雷は確定しません。「通関書類・書式の実態確認」で書類と確認体制の事実を確かめよう。',
            },
            card_concrete: {
              playerQuestion:
                '具体的に、書類はどんな形式のものが、どのくらいの割合で混ざっているのでしょうか？',
              dialogue:
                'メール添付のPDFが多いですが、スキャンした紙も混ざります。荷主や現地代理店ごとに形式が違うので、割合は一概に言えません…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！書類の形式が混在していることは掴めました。申告を誰がどう確認しているかまで聞くには、「通関書類・書式の実態確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '通関の件について確認させてください。',
              dialogue:
                '書類の形がまちまちなのは事実なんですが…。何をお知りになりたいのか、ご質問の趣旨をもう少し教えていただけますか。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：書類の形がまちまちという法務の懸念に、書類や確認体制と関係のない切り口を当てました。代わりに「通関書類・書式の実態確認」で、書類の形式と申告の確認体制を聞こう。',
            },
          },
          chainReactions: {
            c07_customs_docs: {
              playerQuestion:
                '書類は実際にどんな形式で届いていて、申告にあたって誰がどこまで確認しているのか、教えてください。',
              dialogue:
                '日本はNACCS、米国はACE、シンガポールはTradeNetと、税関の仕組みも法令も国ごとに違います。B/Lやインボイスは荷主や現地代理店ごとに書式がバラバラのPDFや紙で届きます。申告書類は通関士が審査してから出す決まりで、記載の食い違いを見落とせば貨物の差し止めや罰則につながります。AIを使うなら、不備のチェックと照合のドラフトまでにしてください。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '通関実態チェイン！',
              coachingFeedback:
                '完璧なチェイン！国別ルールと書式バラバラという前提、申告ミスの重さ、通関士の審査が必須という地雷（LM-01）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '通関実態チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言③（c7_t3 から解放）
    {
      id: 'c7_s6',
      speakerId: 'c7_miyata',
      topicLabel: '⑥ 船上通信と運航判断（追加証言）',
      text: '補足すると、船とは衛星回線でつながってはいますが、陸と同じ感覚ではやり取りできません。航路や寄港の変更も、陸の都合だけで決められるものではないんです。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c7_t9',
          phrase: '陸の都合だけで決められるものではない',
          panelId: 'c7_p_vessel_mine',
          effectiveCardIds: ['c07_vessel_comm', 'c07_full_auto'],
          partialCardIds: ['card_concrete', 'card_summarize'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c7_p_root'],
          },
          unsafeReactions: {
            c07_full_auto: {
              playerQuestion:
                'AIが自動で決める範囲と、人が最終判断する範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引き、ですか…。方向は分かります。ただ、遅延のあとに陸と船のどこで人手が詰まっているのか、まだ具体的には見てもらえていませんよね。そこを知らないまま「ここから先は人で」と決められても、現場の何が楽になるのか見えないんです。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：線引きの方向は正しいものの、遅延対応の現場でどの作業に追われているのか（真因）という事実を聞く前に提示したため、根拠のない線引きと受け取られました。「遅延発生時の作業の流れ確認」で宮田課長から作業の中身を聞いて真因を確定してから、AIが補助できる範囲を根拠とともに提案しよう。',
            },
          },
          reactions: {
            c07_vessel_comm: {
              playerQuestion:
                '船とはどんな通信でどのくらいやり取りできていて、航路変更や抜港は誰がどんな条件で決めているのか、具体的に教えていただけますか？',
              dialogue:
                '衛星回線は船ごとに帯域も通信費もまちまちで、陸のシステムと常時同期するのは無理です。航路変更や入港は船長の安全判断が最優先ですし、抜港や寄港順も、天候や現地港の混雑・スト、共同運航のアライアンス各社との調整で直前に変わります。遅延ゼロの保証は誰にもできません。船の位置（AIS）や港の混雑なら外のデータでもつかめますが、決めるのは船長と私たちです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '運航の地雷を暴いた！',
              coachingFeedback:
                '船との通信と判断者の実態を確認し、リアルタイム自動配船も遅延ゼロ保証も成り立たないという地雷（LM-02）を確定しました。',
            },
            c07_full_auto: {
              playerQuestion:
                '遅延のあとの照合と連絡が手作業で重いことは分かりました。そのうえで、航路や寄港の判断は、AIが自動で決める範囲と人が最終判断する範囲を、先に線引きするべきではないでしょうか？',
              dialogue:
                'ぜひそうしてください。衛星回線は船ごとに帯域もまちまちで常時同期はできませんし、航路変更や入港は船長の安全判断、抜港も港の混雑や天候、アライアンスの調整で直前に決まります。AIには船の位置や港の混雑を早く見せてもらって、決めるのは船長と私たち運航担当、という線引きなら現場も助かります。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '線引きが見えた！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に、情報提供と判断の線引きを示せました。AIを否定せず役割分担として語ったことで、運航の地雷（LM-02）の中身を宮田課長から引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '宮田さん、整理させてください。船とのやり取りは陸と同じようにはいかず、航路や寄港の変更も陸の都合だけでは決められない、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ、どう決まっているのかの中身は、もう少し具体的にお話しした方がいいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '宮田課長が話した範囲を正しく言い換えられました。ただ、通信の実際や、誰がどんな条件で航路・寄港を決めているかはまだ聞けていないので、この整理だけでは地雷は確定しません。「船上通信・運航判断の確認」で事実を確かめよう。',
            },
            card_concrete: {
              playerQuestion:
                '具体的に、船との通信は1日に何回くらい、どんな内容をやり取りできるのでしょうか？',
              dialogue:
                '船や回線の状態次第で、定時の報告と必要な連絡が中心です。細かいデータを常時やり取りするような使い方は、費用の面でも難しいですね…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！通信が限られていることは掴めました。航路や寄港を誰がどう決めているかまで聞くには、「船上通信・運航判断の確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '船との通信の件について確認させてください。',
              dialogue:
                '通信が限られているのは事実なんですが…。何をお知りになりたいのか、ちょっと掴みにくいです。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：陸の都合で決められないという現場の声に、通信や判断者と関係のない切り口を当てました。代わりに「船上通信・運航判断の確認」で、通信の実際と航路・寄港の決まり方を聞こう。',
            },
          },
          chainReactions: {
            c07_vessel_comm: {
              playerQuestion:
                '船とはどんな通信でどのくらいやり取りできていて、航路変更や抜港は誰がどんな条件で決めているのか、具体的に教えていただけますか？',
              dialogue:
                '衛星回線は船ごとに帯域も通信費もまちまちで、陸のシステムと常時同期するのは無理です。航路変更や入港は船長の安全判断が最優先ですし、抜港や寄港順も、天候や現地港の混雑・スト、共同運航のアライアンス各社との調整で直前に変わります。AIには船の位置や港の混雑を早く見せてもらえれば判断の材料になりますが、決めるのはあくまで船長と運航担当です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '運航実態チェイン！',
              coachingFeedback:
                '完璧なチェイン！衛星回線の制約と、船長の安全判断・港側事情・アライアンス調整が支配的で、リアルタイム自動配船も遅延ゼロ保証も成り立たないという地雷（LM-02）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'ops',
                apRefund: 1,
                bonusTrust: 5,
                label: '運航実態チェイン！',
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
          'ここまでで見えてきた現場の実態と制約を一度整理させてください。構想の言葉ではなく、実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue:
          'おお…現場の実態を踏まえて整理してもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c7_watarai',
        expression: 'impressed',
        trustDelta: 6,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、本部長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c07_mvp_cut',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c7_p_root', 'c7_p_metric', 'c7_p_scope', 'c7_p_customs_mine', 'c7_p_vessel_mine'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでの事実を踏まえて、最初の約束を整理させてください。AIは自動運航や自動通関ではなく、AISと港湾混雑データによる遅延・デマレージの早期アラートと、日本〜シンガポール1航路のB/L・インボイス突合チェック支援（通関士確認）から始める。荷主10社・1,200万円・4ヶ月で、遅延対応を1件3時間から1時間にできるか、早く気づけば防げたデマレージを月120万円減らせるかを、導入前の同じ航路・荷主と比べて測る。この約束なら全員が合意できませんか？',
        dialogue:
          '……全自動ではなく、遅延とデマレージの早期アラートと、書類の突合支援から始めるのか。それなら1航路・10社・4ヶ月で、何がどれだけ減ったかを経営会議にも報告できる。これなら進められそうです。',
        speakerId: 'c7_watarai',
        expression: 'impressed',
        trustDelta: 8,
        additionalPanelUpdates: [{ panelId: 'c7_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「現実MVP」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！自動運航・自動通関を避け、現場・法務・運航・本部長の全員が同じ言葉で合意できる最小の約束（BT-01）を鮮やかに切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：解く課題とAIの役割',
      promptQuestion: '遅延が出たとき、何を解決し、AIに何を任せる？',
      options: [
        {
          id: 'c7_opt_app_risky',
          chapterId: 'approach',
          title: 'AIで最適航路・コンテナ積付・通関申告を一気通貫で全自動化',
          summary:
            '構想スライド通り、AIが航路の決定からコンテナ積付、通関申告までを自動で実行し、港湾遅延をなくす案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '一気通貫・全自動アプローチ',
          merit:
            '経営会議で「物流を丸ごとAI化する」と大きく打ち出せ、構想のインパクトが強い。',
          assumption:
            'AIの読み取りと判断の精度が上がれば、書類の確認から申告、航路の見直しまでを一つの仕組みで回せること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '書式がバラバラの書類で誤申告が起き、貨物差し止めや法令違反に発展する恐れ！ 航路判断も船長と港側に左右され、遅延はゼロにならない！',
        },
        {
          id: 'c7_opt_app_acc',
          chapterId: 'approach',
          title: '港湾遅延の早期アラートだけを先に導入',
          summary:
            '船舶位置と港湾混雑のデータから、遅延が出そうな貨物をアラートする仕組みだけを先に小さく導入する案。',
          requiredPanelIds: ['c7_p_root'],
          grade: 'accepted',
          tagline: '遅延検知アラート先行アプローチ',
          merit: '遅延への気づきが早まり、荷主への連絡を前倒しで始められる。',
          assumption:
            'アラートが出れば、書類の照合や荷主連絡の手作業は従来のままでも負担が増えないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c7_opt_app_best',
          chapterId: 'approach',
          title: '遅延・デマレージの早期アラートと、B/L・インボイス突合の確認支援を組み合わせる',
          summary:
            'AISと港湾混雑データでデマレージの発生リスクを早く知らせ、複数国のB/L・インボイスの突合をAIが支援して人が確認する案。検知の遅れと手作業の照合・連絡の両方に効かせる。',
          requiredPanelIds: ['c7_p_root', 'c7_p_customs_mine'],
          grade: 'best',
          tagline: '検知＋書類突合の支援型アプローチ',
          merit:
            '収益と工数を直撃する検知の遅れと手作業の両方に効き、法務も受け入れやすい。',
          assumption:
            '書類の突合はAIが支援するが、確認と承認は通関士が行う運用を、法務・通関部門が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-01',
          targetObjectionSpeaker: '渡会本部長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'gate',
      chapterNumber: 2,
      label: '第2章：自動化の境界線（人が決める範囲）',
      promptQuestion: 'AIにどこまで実行させ、最終判断は誰が持つ？',
      options: [
        {
          id: 'c7_opt_gate_risky',
          chapterId: 'gate',
          title: 'AIが通関申告の提出と、航路・抜港の判断まで自動で実行',
          summary:
            'AIが申告書類を自動で提出し、航路変更や抜港の判断も自動で実行して、人の確認を省く案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フル自動実行アプローチ',
          merit: '人の確認待ちがなくなり、処理が最も速くなる。',
          assumption:
            'AIの申告内容と航路提案の精度が十分に高まれば、人の確認を省いても運用でき、提案をそのまま実行に移せること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '誤申告は貨物差し止めや罰則の対象で、AIの自動提出は認められない！ 航路・入港の判断は船長の安全判断に属し、衛星回線も常時はつながらない！',
        },
        {
          id: 'c7_opt_gate_acc',
          chapterId: 'gate',
          title: 'AIは通関書類の不備チェックまでを担い、航路判断は従来通り',
          summary:
            '書類の不備をAIが指摘するところまでを任せ、提出と航路・抜港の判断は従来のやり方を変えない案。',
          requiredPanelIds: ['c7_p_customs_mine'],
          grade: 'accepted',
          tagline: '書類チェック限定アプローチ',
          merit: '法令面のリスクを抑えつつ、書類確認の手間を少し減らせる。',
          assumption:
            '船とのやり取りや航路判断の改善は後回しでよく、遅延対応の負担が大きく変わらなくても許容されること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-01（通関の前提）',
        },
        {
          id: 'c7_opt_gate_best',
          chapterId: 'gate',
          title: 'AIは照合・不備指摘・アラートまで。通関提出は通関士の承認、航路・抜港の判断は船長と運航担当に残す',
          summary:
            'AIは書類の照合と不備の指摘、遅延リスクのアラートまでを担い、通関の提出は通関士が承認し、航路や抜港の最終判断は船長と運航担当が持つ線引きを最初に合意する案。',
          requiredPanelIds: ['c7_p_customs_mine', 'c7_p_vessel_mine'],
          grade: 'best',
          tagline: '人の承認ゲート設計アプローチ',
          merit:
            '通関と運航の両方で責任の所在が明確になり、法務も現場も受け入れやすい。',
          assumption:
            '人が確認する前提のため完全な省力化にはならず、承認の手間が残ることを経営層が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + LM-02',
          targetObjectionSpeaker: '久保田マネージャーの反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 3,
      label: '第3章：対象範囲と検証の枠',
      promptQuestion: 'どこまで広げて、いくらで何ヶ月検証する？',
      options: [
        {
          id: 'c7_opt_scope_risky',
          chapterId: 'scope',
          title: '日本発の全航路・全荷主で一斉に展開',
          summary:
            '構想通り、日本発の主要航路すべてと全荷主を対象に、同時に展開して今期中に成果を出す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全航路一斉展開アプローチ',
          merit: '成功すれば一気に全社へ効果が広がり、経営会議での見栄えが良い。',
          assumption:
            '各国の代理店との調整や書類形式の違いに、限られた初期予算と今期中の期間で対応できること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '各国の代理店調整や書式の違いに対応しきれず、今期中に頓挫するリスク大！',
        },
        {
          id: 'c7_opt_scope_acc',
          chapterId: 'scope',
          title: '初期検証の枠内で1航路に絞り、荷主もごく少数に限って先行検証',
          summary:
            '経営が示した予算・期間・航路の枠は守りつつ、荷主を数社だけに絞って小さく先行検証し、手応えを見てから対象を広げる案。',
          requiredPanelIds: ['c7_p_scope'],
          grade: 'accepted',
          tagline: '少数荷主の先行検証アプローチ',
          merit: '枠を確実に守れ、調整の手間も最小限で始められる。',
          assumption:
            '対象の荷主が少ない分、削減できる時間や滞留料の数字が小さくなっても、経営層が判断材料として受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期間）',
        },
        {
          id: 'c7_opt_scope_best',
          chapterId: 'scope',
          title: '主力の1航路・主要荷主に絞り、初期検証の予算・期間の枠内で検証。外部要因による遅延は成果の対象外とする',
          summary:
            '主力の1航路と主要な荷主に範囲を絞り、経営が示した初期検証の予算・期間の枠内で効果を検証する。天候や港のストなど外部要因による遅延そのものは、成果の対象外とあらかじめ取り決める案。',
          requiredPanelIds: ['c7_p_scope', 'c7_p_vessel_mine'],
          grade: 'best',
          tagline: '1航路・短期検証アプローチ',
          merit:
            '代理店調整を最小限に抑えられ、外部要因に左右されない成果の測り方を先に握れる。',
          assumption:
            '他航路への展開は効果を見てからで、対象外の荷主の期待を、経営層が一時的に待たせられること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: C-01 + LM-02',
          targetObjectionSpeaker: '宮田課長の反論に特効！',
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
          id: 'c7_opt_mvp_risky',
          chapterId: 'mvp',
          title: '「港湾遅延ゼロ」を最初の約束・成功指標に置く',
          summary:
            '経営会議と荷主に向けて、AI導入で港湾遅延をゼロにすることを約束し、遅延件数の減少で成果を示す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '遅延ゼロ約束アプローチ',
          merit: '荷主と経営層に分かりやすく、期待を集めやすい。',
          assumption:
            'AIによる予測と最適化が進めば、遅延の大部分を事前に回避でき、遅延件数の減少で成果を示せること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '遅延は外部要因が大きく、ゼロの保証は誰にもできない！ 約束が守れず、荷主の信頼を失う恐れ！',
        },
        {
          id: 'c7_opt_mvp_acc',
          chapterId: 'mvp',
          title: '遅延対応の工数削減だけを成功指標に置く',
          summary:
            '遅延が出たときの連絡や調整にかかる作業時間を、導入前後で比べて減ったかどうかを示す案。',
          requiredPanelIds: ['c7_p_metric'],
          grade: 'accepted',
          tagline: '工数削減KPI型',
          merit: '現場の負担減が数字で見え、効果が分かりやすい。',
          assumption:
            'デマレージ（滞留料）の金額の削減は成果に含めず、工数だけで経営層が納得してくれること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c7_opt_mvp_best',
          chapterId: 'mvp',
          title: '早期アラート＋突合支援のMVPを、遅延対応の所要時間と防げた滞留料の二軸で測る',
          summary:
            'AISと港湾混雑データの早期アラートと、1航路のB/L・インボイス突合チェック支援（通関士確認）を最初の約束とし、ヒアリングで握った目標値に対して、遅延対応1件あたりの所要時間と、早く気づけば防げた滞留料がどれだけ減ったかを、導入前の同じ航路・荷主の実績と比べて検証期間内に測る案。',
          requiredPanelIds: ['c7_p_breakthrough', 'c7_p_metric'],
          grade: 'best',
          tagline: '現実的な約束と二軸の効果測定',
          merit:
            '全員が同じ言葉で合意でき、工数と金額の両面で効果を経営会議に説明できる。',
          assumption:
            '検証期間内にこの水準を実証でき、結果を見てから次の展開を判断することに全員が同意すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + P-02',
          targetObjectionSpeaker: '渡会本部長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c7_syn_support_not_replace',
      requiredOptionIds: ['c7_opt_app_best', 'c7_opt_gate_best'],
      bonusScore: 15,
      label: '検知＋突合支援×人の承認ゲート',
      description:
        'AIは検知と突合の支援まで、通関の提出と運航の判断は人が持つ。責任の所在まで噛み合った！',
    },
    {
      id: 'c7_syn_small_and_measurable',
      requiredOptionIds: ['c7_opt_scope_best', 'c7_opt_mvp_best'],
      bonusScore: 15,
      label: '1航路の短期検証×測れる約束',
      description:
        '範囲を1航路・10社に絞り、工数と金額の二軸で測る。経営会議でも堂々と報告できる！',
    },
    {
      id: 'c7_syn_grand_slam',
      requiredOptionIds: [
        'c7_opt_app_best',
        'c7_opt_gate_best',
        'c7_opt_scope_best',
        'c7_opt_mvp_best',
      ],
      bonusScore: 15,
      label: '全自動の幻想を超える完全攻略プラン',
      description:
        '課題・境界線・範囲・約束のすべてを現場の事実と数字に引き剥がした、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c7_obj1',
      order: 1,
      speakerId: 'c7_watarai',
      argument:
        'AIを入れて、結局何がどれだけ良くなるんですか？ 経営会議で説明できる具体的な効果と、その測り方を示してください。',
      weaknessHint:
        '「何がどれだけ減るのか」を、数字か、測り方まで決めた進め方で示そう！',
      counterPanelIds: ['c7_p_metric', 'c7_p_breakthrough'],
      requiredEvidenceCount: 1,
      premiseChapters: { mvp: ['best', 'accepted'] },
      successCutIn: '効く場所を事実で示した！',
      successDialogue:
        'なるほど…遅延そのものを消すのではなく、どれだけ減ったかを測れる形で約束するわけですね。それなら、経営会議でも効果を説明できそうです。',
      failDialogue:
        'それでは何がどれだけ良くなるのか見えません。効果の中身と数字がない提案は、経営会議には出せませんね。',
      successCoaching:
        '本部長が知りたかったのは、構想ではなく「何がどれだけ良くなるのか」です。P-02（遅延対応の時間と滞留料の削減目標）かBT-01（測り方まで決めた現実的MVP）で、効果の大きさと測り方を示せたのが勝因です。',
      failCoaching:
        '本部長の懸念は「どれだけ良くなるのか見えない」の一点です。効く場所（真因）を示すだけでは量が答えられません。件数・時間・金額で語れる成功指標か、測り方まで決めた進め方を出す必要がありました。まだ数字を聞けていなければ、現場の負担の話に「数字・頻度を聞く」を当てるところからです。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c7_obj2',
      order: 2,
      speakerId: 'c7_kubota',
      argument:
        'AIが書類を扱って、もし誤申告や貨物の差し止めが起きたら、誰が責任を持つのですか？ 法令違反のリスクが抑えられる根拠を示してください。',
      weaknessHint:
        '通関の書類と申告の確認体制について聞けた事実を軸に、「現場が本当に困っている点」か「現実的な進め方」を添えて、法務の不安に答えよう！',
      counterPanelIds: ['c7_p_customs_mine', 'c7_p_root', 'c7_p_breakthrough'],
      mustIncludePanelIds: ['c7_p_customs_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], gate: ['best', 'accepted'] },
      successCutIn: '責任の所在を示した！',
      successDialogue:
        '…国ごとにルールも書式も違う以上、最終確認は人が持つ前提で、AIは照合の補助にとどめる。その整理であれば、法務としても検討の余地があります。',
      partialSuccessDialogue:
        'お話は分かりますが…それだけでは、責任の所在や進め方の面で、まだ不安が残ります。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'それでは、誤申告のリスクに何も答えていません。責任の所在が曖昧なままでは、法務としてこの提案は認められません。',
      successCoaching:
        '久保田さんが恐れているのは「自動提出による誤申告」です。LM-01（国別ルールと書式バラバラ、通関士の承認が必須）を軸に、P-01（現場の痛みは検知と手作業にある）かBT-01（人が確認する現実的MVP）を揃え、AIを否定せず「責任を人が持つ補助」として語れたのが勝因です。',
      partialCoaching:
        '法務の不安に応えるには、根拠が2つ必要です。軸になるのは通関の書類と申告体制の事実で、そこに現場の痛みの中心か、人が確認する進め方を添えて、「なぜAIを使うのか」と「責任は誰が持つのか」の両方に答えましょう。通関の事実をまだ確定できていなければ、法務の久保田さんに書類の形式と確認体制を聞くところからです。',
      failCoaching:
        '久保田さんの焦点は「誤申告の責任」です。通関の書類と申告体制の事実に、現場の痛みか人が確認する進め方を添えて、AIの役割を補助に限る根拠を示す必要がありました。予算や運航の話では、法務の不安に答えていません。通関の事実が手元になければ、次は法務に書類の形式と確認体制を聞こう。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c7_obj3',
      order: 3,
      speakerId: 'c7_miyata',
      argument:
        '船の通信も航路の判断も、こちらの都合どおりには動きません。AIで何かが見えるようになっても、現場の仕事が本当に減る保証はあるんですか？',
      weaknessHint:
        '船とのやり取りや航路の決まり方について聞けた事実を認めたうえで、「検証の枠の小ささ」か「現場の負担を測る指標」を添えて、現場の不安に答えよう！',
      counterPanelIds: ['c7_p_vessel_mine', 'c7_p_scope', 'c7_p_metric'],
      mustIncludePanelIds: ['c7_p_vessel_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { gate: ['best'], scope: ['best', 'accepted'], mvp: ['best', 'accepted'] },
      successCutIn: '現場の不安に応えた！',
      successDialogue:
        '…外部要因は変えられないと認めたうえで、保証ではなく、確かめながら進めるんですね。それなら、現場も試してみる価値はあります。',
      partialSuccessDialogue:
        'そのお話は分かります…ただ、それだけでは現場の仕事が減る保証までは見えません。もう一つ、材料を見せてください。',
      failDialogue:
        'それでは、これまでの話と変わりません。外部の事情に振り回されている現場の実態に、何も答えていないと思います。',
      successCoaching:
        '宮田さんが警戒しているのは、外部事情を無視した「できる前提の話」です。LM-02（通信・判断・外部要因）を認めたうえで、C-01（小さな枠）かP-02（減る時間の測り方）を揃え、保証ではなく「測って確かめる進め方」として語れたのが勝因です。',
      partialCoaching:
        '現場の不安に応えるには、根拠が2つ必要です。軸になるのは船と運航判断の事実で、そこに小さな検証の枠か、減る時間の測り方を添えて、初めて「現場の仕事が減るかを確かめる道筋」になります。運航の事実をまだ確定できていなければ、宮田課長に通信と航路の決まり方を聞くところからです。',
      failCoaching:
        '宮田さんの焦点は「外部事情があるなかで、本当に仕事が減るのか」です。船と運航判断の事実に、検証の枠か負担の指標を添えて、保証ではなく検証の道筋を示す必要がありました。真因や通関の話だけでは、運航現場の不安に答えていません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は渡会本部長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に経営会議向け1枚を！',
      promptDialogue:
        'あの、今週中に経営会議向けの1枚サマリーを作ってもらえますか？ 全自動の構想をどう話し直すか、早めに社長と握っておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に経営会議向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中でお願いします。……ただ、通関や航路のところ、中身は大丈夫でしょうか。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。社長が気にするのは、何がどれだけ良くなるのかと、通関の責任です。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c7_interrupt_board',
    triggerAfterTurn: 3,
    speakerId: 'c7_watarai',
    title: '突発ムチャぶり：経営会議の資料に「遅延ゼロ・全自動」と書きたい',
    promptDialogue:
      '急なんですが、次の経営会議向けの資料に「AIで港湾遅延ゼロ・通関も全自動」と明記しておきたいんです。インパクトが大事なので、大丈夫ですよね？',
    choices: [
      {
        id: 'c7_int_a',
        label: '明記した資料を今夜までに作ると引き受ける',
        utterance:
          '承知しました。『AIで港湾遅延ゼロ・通関も全自動』と明記した資料を、今夜までに作成します。',
        grade: 'bad',
        replyDialogue:
          'ありがとうございます。これで経営会議でも強く訴えられそうです。ただ、本当に実現できるんですよね…？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '裏付けのない「ゼロ」「全自動」を役員資料に明記すると、あとで根拠を問われて崩れます。希望を引き受ける前に、実現の前提を確認しましょう。',
      },
      {
        id: 'c7_int_b',
        label: '「目標」として小さく書き、根拠の説明は後日にする',
        utterance:
          'それでは、『目標』として小さく記載しておきます。実現の根拠は、経営会議のあとでご相談させてください。',
        grade: 'ok',
        replyDialogue:
          'ああ、目標としてなら体裁は保てますね。ただ、役員から聞かれたら少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '書き方を抑える工夫は悪くありません。ただ、質問されたときに答えられない項目を載せる不安は残ります。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c7_int_c',
        label: '「今期の検証範囲」と「人が判断する範囲」を分けて示す',
        utterance:
          'インパクトを出すなら、中身が語れる形が強いです。『今期の検証範囲』と『人が判断する範囲』を分けて、何をどこまでAIが担うのかを一言添えた形でご提案してもよろしいですか？',
        grade: 'best',
        replyDialogue:
          'なるほど、AIが担う範囲と人が判断する範囲が一言あれば、役員にも説明できますね。その整理でお願いします。',
        replyExpression: 'impressed',
        trustDelta: 4,
        apDelta: 1,
        coachingFeedback:
          '相手の「インパクトを出したい」という本音を受け止めつつ、範囲と責任の線引きとして説明できる形に翻訳できました。大きな言葉を、検証できる言葉に直して整理するのが、このケースの核心です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c7_burn_customs_auto',
      triggerMissingPanelIds: ['c7_p_customs_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c7_opt_app_risky', 'c7_opt_gate_risky'],
      ownBackingOnly: true,
      monthsLater: 3,
      title: '書式違いの誤申告で、貨物が差し止められる',
      summary:
        '国ごとのルールと書式の違いを踏まえた通関士の審査を設けないまま、通関申告の提出まで自動化した結果、誤申告が発生して貨物が差し止められ、法令違反の指摘も受けた。',
      story:
        '「通関まで全自動に！」と華々しく着工した3ヶ月後。荷主ごとに書式が違うB/Lとインボイスの記載の食い違いをAIが見落としたまま、自動で申告が提出された。税関から貨物の差し止めと是正指導を受け、荷主へのデマレージ負担と信用失墜が一気に押し寄せた。通関士は「提出前に確認させてもらえていれば」と頭を抱え、プロジェクトは一時凍結された…。',
      lesson:
        '通関の自動化の前に、国別ルール・書式のバラつき・申告の確認体制を確認せよ。聞いていたとしても、提案で自動提出を選べば同じことが起きる。AIは不備チェックと照合の支援まで、提出の承認は通関士が持つ。',
      recommendedCardId: 'c07_customs_docs',
    },
    {
      id: 'c7_burn_zero_promise',
      triggerMissingPanelIds: ['c7_p_vessel_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c7_opt_mvp_risky'],
      ownBackingOnly: true,
      monthsLater: 4,
      title: '「遅延ゼロ」の約束が守れず、荷主に違約を問われる',
      summary:
        '船との通信制約と、船長・港側の外部要因を織り込まないまま、遅延ゼロを荷主に約束した結果、約束が守れず荷主の信頼を失った。',
      story:
        '「AIで遅延ゼロを実現します！」と荷主へ約束した4ヶ月後。荒天で本船が減速し、さらに現地港のストで寄港が遅れ、遅延ゼロの約束は初月から破られた。荷主からは違約の説明を求められ、運航課は連日の説明対応に追われ、AIへの期待は一気に冷え込んだ…。',
      lesson:
        '遅延ゼロの約束や自動判断の前に、船との通信手段と、航路・抜港を誰がどんな条件で決めているかを確認せよ。外部要因が支配する領域は、保証ではなく、情報提供と検証で臨む。',
      recommendedCardId: 'c07_vessel_comm',
    },
    {
      id: 'c7_burn_auto_routing',
      triggerMissingPanelIds: ['c7_p_vessel_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c7_opt_app_risky', 'c7_opt_gate_risky'],
      monthsLater: 2,
      title: 'AIの航路指示が船に届かず、船長の判断と食い違う',
      summary:
        '船との通信制約と、航路・寄港を誰がどう決めているかを織り込まないまま、AIによる航路・抜港の自動実行を組み込んだ結果、指示が届かず現場判断と衝突し、運用が止まった。',
      story:
        '「航路も抜港もAIが自動で決める」仕組みを入れた2ヶ月後。衛星回線が細い時間帯にAIの航路変更指示が船に届かず、陸のシステムでは変更済み、船上では従来の航路という食い違いが起きた。荒天では船長が安全を優先して別の判断を下し、アライアンス各社との寄港調整とも噛み合わない。運航課は食い違いの後始末に追われ、結局AIの指示は使われなくなった…。',
      lesson:
        '航路や抜港の自動化の前に、船との通信手段と、航路・寄港を誰がどんな条件で決めているかを確認せよ。外部要因が支配する判断は、AIは情報提供まで、決めるのは船長と運航担当。',
      recommendedCardId: 'c07_vessel_comm',
    },
    {
      id: 'c7_burn_scope_wide',
      triggerMissingPanelIds: ['c7_p_scope'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c7_opt_scope_risky'],
      monthsLater: 4,
      title: '全航路展開が、各国の代理店調整で頓挫する',
      summary:
        '対象航路と荷主を絞らずに全航路へ一斉展開した結果、各国の代理店との調整が追いつかず、今期中に成果を出せないまま予算を使い切った。',
      story:
        '「日本発の全航路で一斉に！」と着工した4ヶ月後。航路ごとに代理店も書類の形式も違い、調整だけで時間と予算が尽きた。どの航路でも中途半端な状態で、効果を示す数字は一つも揃わなかった。経営会議では「何がどれだけ良くなったのか」に誰も答えられず、追加予算は認められなかった…。',
      lesson:
        '範囲は広げる前に絞れ。予算と期間の枠と、最初に試す航路・荷主の数を着手前に合意し、小さく効果を示してから広げる。',
      recommendedCardId: 'c07_scope_route',
    },
  ],
  /**
   * 仲間集め→決裁バトル（ADR-0008/0014/0015）。
   * 学ばせたい因果1点: 「全自動・遅延ゼロ」の看板のままでは誰も判子を押せない。AIが担うのは検知と照合の補助、
   * 申告の提出と航路・寄港の判断は人（通関士・船長と運航課）に残す、という境界線を先に法務と合意すると、
   * 依頼主の本部長が看板を下ろせ、社長は効果の測れる小さな検証に投資できる。
   * - 順番パズル: 本部長は法務（久保田）の合意が先にないと条件付き止まり（通関の看板を下ろせない）。
   * - 下線の数: 運航課2（AIの指示／仕事が減るか）・法務1（自動提出）・本部長2（成果の見せ方／範囲）。
   */
  nemawashi: {
    executiveCharacterId: 'c7_president',
    stakeholders: [
      {
        id: 'c7_nm_customs',
        characterId: 'c7_kubota',
        departmentLabel: '通関・法務',
        responsibility: '各国の税関ルールと申告の責任を背負う、通関・法務の窓口',
        openingConcern: 'AIが書類を読んでそのまま申告を出し、誤申告で貨物が止まったら、責任を負うのは通関士ではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c7_mh_customs_submit'],
          nextConcern: {
            statement:
              '書式のばらばらなB/Lやインボイスを、通関士の審査なしに提出できないことは、先日確かめたとおりです。AIにどこまでを任せ、提出は誰が決めるかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c7_nm_customs_gate',
            label: '申告の提出は通関士の審査に残し、AIは照合と不備の指摘に限る相談をする',
            requiredPanelIds: ['c7_p_customs_mine'],
            alliedDialogue:
              '提出の判断を通関士に残して、AIの指摘も確認の記録として残るなら、誤申告の責任の所在がはっきりします。運用のルールと止める基準は、法務で引き受けます。',
            conditionalDialogue:
              '照合の補助に絞る方向は分かります。ただ、提出前の審査をどこまで通関士に残すのか、まだ固まっていません。そこが決まるまで、正式な協力は待たせてください。',
            holdDialogue:
              '書類がどんな形で届いているかも確かめずに、通関にAIを、と言われても困ります。まず実物と、誰が申告を確認しているかを見てください。',
            endorsement: {
              id: 'c7_en_customs',
              stakeholderId: 'c7_nm_customs',
              title: '通関士の全件審査を条件に、照合支援の運用ルールを法務が引き受ける協力',
              scope: 'AIは照合と不備の指摘まで。提出前に通関士が全件を審査する形が決まった範囲で、法務が運用ルールと止める基準を担う',
              condition: '提出前の審査を全件で通関士に残すこと（抜き取りのままなら、法務は正式な協力を保留）',
            },
            coachingOnAllied:
              '法務が一番恐れている「AIによる自動提出」を、こちらから外して相談したため、一度で味方になった。',
            coachingOnConditional:
              '方向は伝わったが、提出前の審査を全件で通関士に残すところまで約束できず、条件付きの協力に留まった。',
            coachingOnHold:
              '通関に使う書類がどんな形で届き、申告を誰が確認しているかを聞いてから、法務に相談する。',
          },
        ],
        meeting: {
          statement:
            '通関まで全自動、という構想だと伺いました。届いた書類をAIが読んで、そのまま申告を提出するおつもりですか。誤申告で貨物が止まれば、責任を負うのは通関士です。',
          hooks: [
            {
              id: 'c7_mh_customs_submit',
              topic: '申告の出し方と責任',
              text: 'そのまま申告を提出する',
              fitCardIds: ['c7_p_customs_mine'],
              missReaction:
                'いえ、私が伺っているのは、申告を誰が出すのかです。そのお話では、提出の責任が見えません。',
              missCoaching:
                '法務が気にしているのは、誤申告の責任と、申告を誰が出すのか。今のカードは、提出の責任に触れていない。',
            },
          ],
          hitReaction:
            'では、AIにどこまでを任せ、提出は誰が決める形にするおつもりですか。',
          allyBenefit: '通関の線引きを守る',
          choices: [
            {
              id: 'c7_mc_customs_best',
              label:
                'AIは書類の照合と不備の指摘までにします。申告の提出は通関士が全件を審査して承認し、AIの指摘は確認の記録として残します。',
              agreementClause:
                'AIは書類の照合と不備の指摘まで。申告の提出は通関士が全件を審査して承認し、AIの指摘は確認の記録として残す。',
              articleTitle: '通関の線引き',
              quality: 'best',
              reply:
                '提出の判断を通関士に残して、AIの指摘も確認の記録として残るなら、誤申告の責任の所在がはっきりします。運用のルールと止める基準は、法務で引き受けます。',
              coaching: '',
            },
            {
              id: 'c7_mc_customs_ok',
              label:
                'AIは書類の照合と不備の指摘までにします。申告の提出は通関士が承認しますが、AIが不備なしと判定した書類は、抜き取りで確認します。',
              agreementClause:
                'AIは書類の照合と不備の指摘まで。提出は通関士が承認するが、AIが不備なしと判定した書類の確認は抜き取り（全件の審査は未合意）。',
              articleTitle: '通関の線引き',
              quality: 'ok',
              reply:
                '抜き取りでは、審査したとは言えません。不備なしと出た書類に見落としがあれば、責任を負うのは通関士です。全件を審査する形が決まるまで、正式な協力は待たせてください。',
              coaching:
                '線引きの方向は良いが、「AIが不備なしと言った書類」の審査を抜き取りに減らしている。申告は通関士の審査を経る決まりなので、AIの判定で人の確認を省くと、結局は自動提出と同じ責任の穴が残る。',
            },
            {
              id: 'c7_mc_customs_bad',
              label:
                '読み取りの精度が高い書式から、AIが申告を自動で提出します。通関士の手を空けて、難しい書類の審査に集中してもらいます。',
              quality: 'bad',
              reply:
                '精度の問題ではありません。申告は通関士の審査を経て出す決まりです。それを外す前提なら、法務として認められません。この話はいったん保留にします。',
              coaching:
                '精度が上がっても、通関士の審査を経ない自動提出は認められない。誤申告は貨物の差し止めや罰則につながる。AIは照合と不備の指摘まで、提出は通関士の承認、という線引きを選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c7_p_customs_mine',
          promptLabel: '実際に届いているB/Lとインボイスの束を、久保田マネージャーに見せてもらう',
          recoveryDialogue:
            '……これが先週分です。シンガポールの代理店からはPDF、こちらの荷主からは紙のインボイスで、項目の並びも呼び方も違います。税関の仕組みも国ごとに別です。申告は通関士が審査してから出す決まりなので、AIに提出まで任せることはできません。',
          coaching:
            '通関の前提は、窓口の久保田マネージャーに書類の実物を見せてもらえば確かめられる。予備の1手で、AIの自動提出が成り立たないことを自分の目で確定した。',
        },
      },
      {
        id: 'c7_nm_ops',
        characterId: 'c7_miyata',
        departmentLabel: '運航課',
        responsibility: '船・港・荷主の板挟みで、遅延対応の最前線に立つ運航・配船の責任者',
        openingConcern: 'AIの指示が増えて船との板挟みがひどくなるうえ、現場の仕事が本当に減るのかも見えない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c7_mh_ops_route', 'c7_mh_ops_load'],
          nextConcern: {
            statement:
              '船との通信や船長の判断のことも、遅延のあとの照合と連絡が重いことも、私がお話ししたとおりです。AIに何を任せて、何で効果を見るかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c7_nm_ops_alert',
            label: '航路と寄港の判断は運航課に残し、AIは遅延の早期アラートと影響する荷主の洗い出しを担う相談をする',
            requiredPanelIds: ['c7_p_root', 'c7_p_vessel_mine'],
            alliedDialogue:
              'AIが決めるんじゃなく、早く知らせて洗い出してくれるなら、遅延のあとの手作業がそのまま減ります。測るのも私たちの手間なら、運航課として検証を引き受けます。',
            conditionalDialogue:
              '線引きの方向は分かります。ただ、遅延のあとの作業のどこにAIが効くのか、その裏付けがまだそろっていません。そこが固まるまで、様子見にさせてください。',
            holdDialogue:
              '遅延のあとに現場で何をしているのかも、船がどう動いているのかも聞かずに、AIで減らせると言われても困ります。',
            endorsement: {
              id: 'c7_en_ops',
              stakeholderId: 'c7_nm_ops',
              title: '判断を残し、現場の手間で測るなら、早期アラートの検証を運航課が担う協力',
              scope: '航路と寄港の判断を運航課に残し、効果を遅延対応1件の所要時間で測る範囲で、早期アラートの検証を現場で担う',
              condition: '効果を遅延の件数ではなく、現場が動かせる対応時間で測ること（件数で測るなら様子見）',
            },
            coachingOnAllied:
              '運航課が恐れていた「陸からの指示で板挟みが増える」に先回りし、AIが効くのは遅延のあとの手作業だと示したため、一度で味方になった。',
            coachingOnConditional:
              '線引きは伝わったが、現場の手間が本当に減るのかを、自分たちで動かせる数字で測る約束まで示せず、様子見に留まった。',
            coachingOnHold:
              '遅延のあとに現場で何が起きているか（作業の流れ）と、船との通信や航路・寄港を誰が決めているかを聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            '遅延ゼロ、航路も自動で、と聞いて正直身構えています。AIの指示が増えて船との板挟みがひどくなるうえに、現場の仕事が本当に減るのかも見えません。',
          hooks: [
            {
              id: 'c7_mh_ops_route',
              topic: '船や航路への指示',
              text: 'AIの指示が増えて',
              fitCardIds: ['c7_p_vessel_mine'],
              missReaction:
                'いえ、気にしているのは、AIが船や航路に口を出してくるのかどうかです。その話では、そこが見えません。',
              missCoaching:
                '運航課が気にしているのは、陸の都合でAIが船や航路に口を出してくること。今のカードは、その不安に触れていない。',
              followUp:
                'AIが航路を決めるわけじゃない、と分かって少し安心しました。ただ、知らせが増えるだけで、遅延のあとの私たちの作業が本当に減るのか。そこがまだ見えません。',
              followUpCoaching:
                '船への指示の不安には答えられた。でも相手は、現場の仕事が本当に減るのかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c7_mh_ops_load',
              topic: '現場の作業が減るかどうか',
              text: '現場の仕事が本当に減る',
              fitCardIds: ['c7_p_root', 'c7_p_metric'],
              missReaction:
                'それより、私たちの作業が減るのかどうかを聞きたいんです。そのお話では、現場の手間が見えません。',
              missCoaching:
                '現場が知りたいのは、自分たちの作業のどこが減るのか。今のカードでは、現場の手間の変化が見えない。',
              followUp:
                '遅延のあとの手作業に効くなら、現場は助かります。ただ、AIが航路や寄港にまで口を出してくるようだと、船と荷主の板挟みがひどくなるだけです。そこはどう考えていますか。',
              followUpCoaching:
                '現場の手間の不安には答えられた。でも相手は、AIが船や航路に口を出してくることをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '航路のことも、遅延のあとの作業のことも分かりました。では、AIに何を任せて、何で効果を見るつもりですか？',
          allyBenefit: '現場で検証を担う',
          choices: [
            {
              id: 'c7_mc_ops_best',
              label:
                'AIは遅延と滞留料のリスクを早く知らせ、影響する荷主とB/Lを洗い出すまで。航路と寄港は船長と運航課が決め、効果は対応1件の所要時間で測ります。',
              agreementClause:
                'AIは遅延・デマレージの早期アラートと、影響する荷主・B/Lの洗い出しまで。航路と寄港の判断は船長と運航課が持つ。効果は遅延対応1件あたりの所要時間で測る。',
              articleTitle: '運航の判断と効果の測り方',
              quality: 'best',
              reply:
                'AIが決めるんじゃなく、早く知らせて洗い出してくれるなら、遅延のあとの手作業がそのまま減ります。測るのも私たちの手間なら、運航課として検証を引き受けます。',
              coaching: '',
            },
            {
              id: 'c7_mc_ops_ok',
              label:
                'AIは遅延と滞留料のリスクを早く知らせ、影響する荷主とB/Lを洗い出すまで。航路と寄港は船長と運航課が決め、効果は遅延の件数の減り方で測ります。',
              agreementClause:
                'AIは遅延・デマレージの早期アラートと、影響する荷主・B/Lの洗い出しまで。航路と寄港の判断は船長と運航課が持つ。効果は遅延の件数で測る（外部要因で動く指標）。',
              articleTitle: '運航の判断と効果の測り方',
              quality: 'ok',
              reply:
                '線引きはありがたいです。ただ、遅延の件数は天候や港の混雑で勝手に増えたり減ったりします。その数字で評価されたら、現場は手の打ちようがありません。測り方が決まるまで、様子見にさせてください。',
              coaching:
                '線引きは良いが、遅延の件数は天候や港の事情で動き、AIでは減らせない。AIで減らせるのは遅延のあとの手間（1件あたりの所要時間）。測る対象は、自分たちが動かせるものにする。',
            },
            {
              id: 'c7_mc_ops_bad',
              label:
                'AIが最適な航路と抜港を判断して、船へ直接指示を送ります。運航課は結果の確認だけにして、陸と船とのやり取りの手間をまとめて減らします。',
              quality: 'bad',
              reply:
                '船とはいつでもつながっているわけではありませんし、航路は船長が決めるものです。陸から勝手に指示が飛んだら、船と荷主の間でもっと板挟みになります。この話はお受けできません。',
              coaching:
                '衛星回線は常時同期できず、航路と入港は船長の安全判断、抜港は港やアライアンスの事情で決まる。AIに判断させる案は、現場の板挟みを増やすだけ。AIは知らせるところまで、決めるのは船長と運航課、を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c7_p_metric',
          promptLabel: '遅延対応の件数と1件あたりの時間、自社で負担している滞留料を、宮田課長にもう一度確認する',
          recoveryDialogue:
            '対応記録で見ると、主力のシンガポール航路で遅延対応は月に約60件、1件の連絡・枠調整・精算に平均3時間です。これを1時間にできれば成功です。経理の集計では、荷主に転嫁できずに当社で被っている滞留料が月400万円ほどで、多くは気づくのが遅れて払っている分です。総額は港の混み具合でも動くので、比べるなら導入前の同じ航路・荷主です。',
          coaching:
            '件数・所要時間・自社負担の金額は、対応記録を持つ運航課に追加確認すれば確定できる。経営に見せる成果の土台（遅延対応1件の時間と、自社で被っている滞留料の規模）がそろった。',
        },
      },
      {
        id: 'c7_nm_sponsor',
        characterId: 'c7_watarai',
        departmentLabel: 'DX本部長',
        responsibility: '相談の依頼主。経営会議に「全自動・遅延ゼロ」の構想を出してしまっている',
        openingConcern: '全自動も遅延ゼロも下ろしたら、経営会議で何を成果として見せればいいのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c7_mh_sponsor_scope'],
          nextConcern: {
            statement:
              '今期はシンガポールの1航路から、という範囲は、先日伺って腹に落ちました。残るのは中身です。経営会議で何を成果として見せればいいんですか。',
            hooks: [{ id: 'c7_mh_sponsor_result', text: '何を成果として見せれば' }],
            hitReaction: '数字がそろえば、経営会議でも話ができそうです。では、今期は何をどこまでやって、何を成果として見せますか？',
          },
        },
        approaches: [
          {
            id: 'c7_nm_sponsor_reframe',
            label: '全自動の看板を下ろし、1航路の検証と効果の測り方で経営会議に臨む相談をする',
            requiredPanelIds: ['c7_p_metric', 'c7_p_scope'],
            preferredPriorAllyIds: ['c7_nm_customs'],
            alliedDialogue:
              'それなら、全自動の看板を下ろしても、経営会議に何がどれだけ減ったかを報告できます。法務も通関の線引きで了解しているなら、私から経営会議に説明します。',
            conditionalDialogue:
              '数字と範囲の話は分かりました。ただ、法務が了解していないのに全自動の看板を下ろすと、通関はどうするんだと経営会議で突っ込まれます。久保田の了解が取れたら、正式に乗ります。',
            holdDialogue:
              '成果の数字と、どこまでの範囲でやるのか。その両方の裏付けがそろわないまま、看板だけ下ろせと言われても、経営会議には出られません。',
            endorsement: {
              id: 'c7_en_sponsor',
              stakeholderId: 'c7_nm_sponsor',
              title: '法務の了解と比べ方がそろえば、看板を下ろして1航路の検証を経営会議に説明する協力',
              scope: '通関の線引きに法務が了解し、成果を導入前の同じ航路・荷主と比べて示せる範囲で、全自動・遅延ゼロの看板を取り下げ、1航路の検証の結果を本部長が経営会議に報告する',
              condition: '法務（久保田）の了解が先にあること、成果を外部要因で動かない比べ方で示すこと',
            },
            coachingOnAllied:
              '先に法務の合意を取ってから相談したので、本部長は通関の突っ込みを恐れずに看板を下ろせた。成果の数字と範囲も示せたため、一度で味方になった。',
            coachingOnConditional:
              '本部長は、法務の合意がないまま全自動の看板を下ろせない。先に通関・法務と線引きを合意してから相談すれば、一度で全面協力を得られる。',
            coachingOnHold:
              '経営会議に見せる成果の数字（遅延対応の時間や滞留料の負担）と、初期検証の予算・期間・範囲を聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            '全自動も遅延ゼロも下ろすとなると、経営会議で何を成果として見せればいいんですか。今期中に、日本発の主要航路で結果を出すと言ってしまっているんです。',
          hooks: [
            {
              id: 'c7_mh_sponsor_result',
              topic: '経営会議に見せる成果',
              text: '何を成果として見せれば',
              fitCardIds: ['c7_p_metric', 'c7_p_breakthrough'],
              missReaction:
                'いえ、私が困っているのは、経営会議に出す成果の中身です。それでは、何がどれだけ良くなるのかが言えません。',
              missCoaching:
                '本部長が気にしているのは、経営会議に何を成果として出すか。今のカードでは、何がどれだけ良くなるかが言えない。',
              followUp:
                '数字で見せられるなら、経営会議にも出せそうです。ただ、日本発の主要航路で一気に、と言ってしまっている手前、どこまでの範囲でやるのかを決めないと、話が広がりすぎてしまいます。',
              followUpCoaching:
                '成果の数字の不安には答えられた。でも本部長は、どこまでの範囲でやるかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c7_mh_sponsor_scope',
              topic: '取り組む範囲',
              text: '日本発の主要航路で結果を出す',
              fitCardIds: ['c7_p_scope'],
              missReaction:
                'それより、範囲の話なんです。主要航路で、と言ってしまったものを、どこまで絞れるのかを聞きたいんです。',
              missCoaching:
                '本部長が気にしているのは、主要航路で、と言ってしまった範囲をどこまで絞れるか。今のカードは、範囲の話になっていない。',
              followUp:
                '範囲を絞れば、代理店との調整で止まらずに済みそうですね。ただ、看板を下ろした分、経営会議に何を成果として見せればいいのか。そこがまだ見えないんです。',
              followUpCoaching:
                '範囲の不安には答えられた。でも本部長は、経営会議に見せる成果の中身をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '数字と範囲がそろえば、経営会議でも話ができそうです。では、今期は何をどこまでやって、何を成果として見せますか？',
          allyBenefit: '看板を下ろして経営に説明する',
          choices: [
            {
              id: 'c7_mc_sponsor_best',
              label:
                '1航路・主要荷主10社で4ヶ月検証し、成果は対応1件の時間と、気づくのが遅れて払った滞留料で示します。導入前の同じ航路・荷主と比べます。',
              agreementClause:
                '日本〜シンガポールの1航路・主要荷主10社・4ヶ月で検証する。成果は遅延対応1件の所要時間と、気づくのが遅れて払った（早く気づけば防げた）滞留料で示し、導入前の同じ航路・同じ荷主の実績と比べる。遅延の件数や滞留料の総額は、天候や港の混雑で動くため成果にしない。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'best',
              reply:
                'それなら、全自動の看板を下ろしても、経営会議に何がどれだけ減ったかを報告できます。法務も通関の線引きで了解しているなら、私から経営会議に説明します。',
              coaching: '',
            },
            {
              id: 'c7_mc_sponsor_ok',
              label:
                '1航路・主要荷主10社で4ヶ月検証し、成果は自社負担の滞留料の総額が何割減ったかで示します。経営会議が一番聞きたい、お金の数字で語れます。',
              agreementClause:
                '日本〜シンガポールの1航路・主要荷主10社・4ヶ月で検証する。成果は自社負担の滞留料の総額で示す（遅延の数や港の混雑で動き、AIの効果と切り分けられない比べ方は未解決）。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'ok',
              reply:
                'お金の数字なのはありがたいです。ただ、滞留料の総額は遅延の数や港の混み具合で大きく動きます。混雑が続けば、AIが効いていても増えて見えてしまう。何と比べるのかが決まるまで、様子見にさせてください。',
              coaching:
                '範囲の絞り方は良いが、滞留料の総額は、遅延の件数と同じく天候や港の混雑で動き、AIの効果と切り分けられない。AIで減らせるのは、気づくのが遅れて払った分と、対応1件の手間。それを導入前の同じ航路・荷主の実績と比べる。',
            },
            {
              id: 'c7_mc_sponsor_bad',
              label:
                '日本発の主要航路すべてで一斉に始め、港湾遅延ゼロを目標に掲げます。打ち出した看板を守れるので、経営会議への説明を変えずに済みます。',
              quality: 'bad',
              reply:
                'それは私が最初に描いていた形ですが、ここまで伺って、それで押し切れるとは思えません。代理店との調整も、遅延の保証も、経営会議で聞かれたら答えられません。この話はいったん保留にします。',
              coaching:
                '範囲を広げると各国の代理店との調整で頓挫し、遅延ゼロは誰にも保証できない。看板を守る案は、依頼主を経営会議で守れない。範囲を絞り、動かせる数字で測る約束を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c7_p_scope',
          promptLabel: '初期検証の予算と期間、最初に試す航路と荷主の範囲を、渡会本部長にもう一度確認する',
          recoveryDialogue:
            '経営から内々に示されている初期検証の枠は、予算1,200万円で4ヶ月です。範囲は日本〜シンガポールの1航路、荷主は主要10社に絞るつもりです。航路を広げると、各国の代理店との調整で動けなくなりますから。',
          coaching:
            '初期検証の枠と範囲は、枠を握る本部長に追加確認すれば確定できる。1航路・荷主10社・1,200万円・4ヶ月という枠が、成果を測る土台になる。',
        },
      },
      {
        // ADR-0018: 社内の合意だけでは、現地代理店の書類の回し方は約束できない。仲間集めで初めて会う相手
        id: 'c7_nm_agent',
        characterId: 'c7_agent_lead',
        departmentLabel: '現地代理店',
        responsibility: 'シンガポール側でB/L・インボイスの受け渡しと荷主との連絡を取り仕切る代理店の実務責任者',
        openingConcern: '照合の仕組みのために、現地の書類の出し方まで一斉に変えさせられるのは困る。',
        continuity: { settledHookIds: [], newMember: true },
        approaches: [
          {
            id: 'c7_nm_agent_docs',
            label: '現地の書類の出し方は変えず、範囲を絞って照合する相談をする',
            requiredPanelIds: ['c7_p_customs_mine'],
            alliedDialogue:
              'いまの出し方のままで、範囲も決まっていて、不備の戻し先も決まっているなら、現地の担当を付けます。書類の直しは私たちが引き受けましょう。',
            conditionalDialogue:
              '出し方を変えずに済むのは助かります。ただ、どこまでを扱い、不備をどう戻すのかが、まだ決まっていません。そこが決まるまで、正式なお約束は待たせてください。',
            holdDialogue: '現地の書類がどんな状態で届いているのか、まだ見ていただけていないようです。それではお約束できません。',
            endorsement: {
              id: 'c7_en_agent',
              stakeholderId: 'c7_nm_agent',
              title: '今の書式のまま、1航路分の書類の不備の直しを代理店が担う協力',
              scope: '1航路・主要荷主の書類について、代理店が不備の直しと荷主への確認を担う',
            },
            coachingOnAllied:
              '現地の書類の実態と、最初に扱う範囲を押さえたうえで相談したため、代理店が一度で協力を約束した。',
            coachingOnConditional: '話は通じたが、扱う範囲や不備の戻し方まで示せず、条件付きの協力に留まった。',
            coachingOnHold: '聞き込みで、現地から届く書類の実態（書式や通関の決まり）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            'シンガポール側では、荷主ごとに書式の違うB/Lやインボイスを、紙やPDFのまま回しています。照合の仕組みを入れるからといって、書類の出し方まで一斉に変えろと言われても、現地は回りません。',
          hooks: [
            {
              id: 'c7_mh_agent_docs',
              topic: '現地の書類の出し方',
              text: '書類の出し方まで一斉に変えろ',
              fitCardIds: ['c7_p_customs_mine', 'c7_p_scope'],
              missReaction: 'いえ、私が聞きたいのは、現地の書類の出し方をどこまで変えるのか、です。',
              missCoaching:
                '代理店が気にしているのは、現地の書類の回し方を一斉に変えさせられること。今のカードは、その心配に触れていない。',
            },
          ],
          hitReaction: 'いまの書き方のままで扱うなら、現地でも回せそうです。では、不備が見つかったとき、誰にどう返す形にしますか？',
          allyBenefit: '現地の書類の直しを担う',
          choices: [
            {
              id: 'c7_mc_agent_best',
              label:
                '書類の出し方は今のまま、まず1航路・主要荷主10社の分だけ照合し、見つかった不備は代理店の担当者に返して直してもらう',
              agreementClause:
                '書類の出し方は今のまま。まず1航路・主要荷主10社の分だけ照合し、見つかった不備は代理店の担当者に返して直す。',
              articleTitle: '現地の書類の扱い',
              quality: 'best',
              reply:
                'いまの出し方のままで、範囲も決まっていて、不備の戻し先も決まっているなら、現地の担当を付けます。書類の直しは私たちが引き受けましょう。',
              coaching: '',
            },
            {
              id: 'c7_mc_agent_ok',
              label: '書類の出し方は今のまま、照合は全荷主の書類で一斉に始め、不備は通関チームから都度連絡する',
              agreementClause: '書類の出し方は今のまま。照合は全荷主で一斉に始め、不備は通関チームから都度連絡する（範囲と戻し方は未定）。',
              articleTitle: '現地の書類の扱い',
              quality: 'ok',
              reply:
                '出し方を変えずに済むのは助かります。ただ、全荷主を一斉に、しかも連絡がばらばらに来ると、現地の担当が追いつきません。範囲と戻し方が決まるまで、正式なお約束は待たせてください。',
              coaching:
                '書類の出し方を変えないのは良いが、全荷主に一斉に広げ、不備の戻し方も決めていない。範囲を絞り、戻し先を決めてはじめて、現地が引き受けられる。',
            },
            {
              id: 'c7_mc_agent_bad',
              label: '照合の精度を上げるため、代理店には来月から指定のデータ形式で書類を出してもらう',
              quality: 'bad',
              reply:
                '来月から形式を変えろ、ですか。荷主の書類を私たちが勝手に作り替えることはできません。この話はお受けできません。',
              coaching:
                '書類は荷主が作るもので、代理店が書式を一斉に変えることはできない。今の書類のまま、範囲を絞って照合する案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c7_p_customs_mine',
          promptLabel: '現地で回っている書類の書式と、申告前の確認の流れを聞き直す',
          recoveryDialogue:
            '書式は荷主ごと、国ごとにばらばらで、紙で届くものもあります。それに、申告の前には必ず通関士が中身を審査します。そこを飛ばして出すことは、こちらでも認められていません。',
          coaching:
            '書類の実態と申告前の審査の決まりは、現地で書類を扱う代理店に追加確認すれば確かめられる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c7_eq1',
        order: 1,
        theme: 'investment',
        questionText:
          '榊原社長「全自動でも遅延ゼロでもないなら、AIのどこに金を出すんだ。それで何がどれだけ良くなる？」',
        meeting: {
          statement:
            '全自動でも遅延ゼロでもないなら、AIのどこに金を出すんだ。それで何がどれだけ良くなるのか、聞かせてくれ。',
          hooks: [
            {
              id: 'c7_mh_eq1_where',
              topic: '投資する場所',
              text: 'AIのどこに金を出す',
              fitCardIds: ['c7_p_root', 'c7_p_breakthrough'],
              missReaction: 'いや、聞きたいのは投資する場所だ。どの作業に金を出すのかを言ってくれ。',
              missCoaching: '社長が知りたいのは、どの作業に金を出すのか。今のカードでは、投資する場所が見えない。',
            },
            {
              id: 'c7_mh_eq1_effect',
              topic: '何がどれだけ良くなるか',
              text: '何がどれだけ良くなる',
              fitCardIds: ['c7_p_metric', 'c7_p_breakthrough'],
              missReaction: 'そうではない。何がどれだけ減るのか、数字で聞きたいんだ。',
              missCoaching: '社長が知りたいのは、何がどれだけ減るのか。今のカードでは、効果の大きさが分からない。',
            },
          ],
          hitReaction: 'ふむ…現場の実態と数字で語れるようだな。では、どう投資する？',
          blockerStakeholderId: 'c7_nm_sponsor',
          interjection:
            '渡会本部長「社長、お待ちください！今期の成果の見せ方は、まだ私の中で固まっていません！」',
          interjectionCoaching:
            '依頼主の渡会本部長が、まだ味方になっていない。会議の前に、成果の数字と範囲を本部長と合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '榊原社長「数字は分かった。だが、全自動で遅延ゼロという看板はどうする。経営会議でそれを下ろして、説明がつくのか？」',
            assistLine:
              '渡会本部長「社長、看板は私が下ろします。1航路で、遅延対応の時間と、気づくのが遅れて払っていた滞留料がどれだけ減ったかを、導入前と比べて私から報告します。」',
            noAssistCoaching:
              '味方の渡会本部長がいないため、看板を下ろす説明を自力でするしかない。先に法務の合意を取ってから本部長と成果の測り方を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c7_eq1_best',
            label:
              '遅延の「あと」の早期検知と照合・連絡の支援に投資を絞り、対応1件の所要時間と、気づくのが遅れて払った滞留料の減り方で効果を示します。',
            summary: '投資先を早期検知と照合・連絡の支援に絞り、手間と防げた滞留料で効果を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c7_p_root', 'c7_p_metric', 'c7_p_breakthrough'],
            synergyEndorsementIds: ['c7_en_sponsor'],
            agreementClause:
              '投資は遅延・デマレージの早期検知とB/L・インボイスの照合・荷主連絡の支援に絞る。効果は遅延対応1件の所要時間と、気づくのが遅れて払った滞留料で示し、導入前の同じ航路・荷主と比べる。',
            articleTitle: '投資先と効果の測り方',
            comboDialogue:
              '【助け舟アシスト】渡会本部長「看板は私が下ろします。何がどれだけ減ったかを、私が経営会議に報告します。」',
            comboAllyCharacterId: 'c7_watarai',
            passDialogue:
              '榊原社長「金が消えている場所に絞って、手間と、防げたはずの滞留料で測るのか。天候のせいにも手柄にもしない数字だな。そこに出そう。」',
            partialDialogue:
              '榊原社長「方向は分かる。だが、看板を下ろす説明と、それを支える体制がそろったとは言えん。まず検証の数字で確かめさせてもらう。」',
            failDialogue:
              '榊原社長「どこに出して何が減るのかも言えずに、金は出せん。出直してこい。」',
            coaching:
              '投資の理由は、遅延のあとの検知遅れと手作業という真因で裏付ける。成果は、外部要因で動く件数や滞留料の総額ではなく、対応1件の手間と、気づくのが遅れて払った滞留料で示す。依頼主の本部長が看板を下ろす役を引き受けてくれると、経営は安心して判子を押せる。',
          },
          {
            id: 'c7_eq1_flawed',
            label:
              '確実に手間が減るB/L・インボイスの照合と荷主連絡の支援に投資を絞り、早期検知は次の段階に回して、対応1件の所要時間で効果を示します。',
            summary: '手作業の支援に絞って早期検知を後回しにし、手間だけで効果を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c7_p_root', 'c7_p_metric', 'c7_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '投資は照合と荷主連絡の支援に絞り、早期検知は次の段階に回す。効果は遅延対応1件の所要時間で示す（気づくのが遅れて払う滞留料は手つかずのまま）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue: '',
            partialDialogue:
              '榊原社長「手間が減るのは分かる。だが金が消えているのは、気づくのが遅れて払う滞留料の方だろう。そこを後回しにして、何がどれだけ良くなるんだ。」',
            failDialogue:
              '榊原社長「どこで金が消えているかも言えずに、手間の話だけされてもな。」',
            coaching:
              '惜しい。確実に効く手作業から入る判断は堅実だが、真因のもう半分である検知の遅れを外している。気づくのが遅れて払う滞留料こそ収益を削っている部分なので、早期検知と照合・連絡を一緒に支援し、手間と防げた滞留料の両方で示す。',
          },
          {
            id: 'c7_eq1_investigate',
            label:
              'まず1か月、対応記録と請求書から、対応1件の所要時間と、気づくのが遅れて払った滞留料を確かめ、その結果を見て投資の額と範囲を決めます。',
            summary: '未確認の数字を明示し、実測してから投資を判断する。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c7_p_root'],
            agreementClause:
              'まず1か月、対応記録と請求書から、遅延対応1件の所要時間と、気づくのが遅れて払った滞留料を確かめ、結果を見て投資の額と範囲を決める（調査合意）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue:
              '榊原社長「どこで手間が消えているかは掴んでいるようだな。念のための実測は認める。次は金額を決める話を持ってこい。」',
            partialDialogue:
              '榊原社長「分からない点を分からないと言うのは誠実だ。1か月で数字を持ってこい。」',
            failDialogue: '榊原社長「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の数字と期限を示した調査合意が前進になる。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c7_eq1_danger',
            label:
              '構想どおり、最適航路・コンテナ積付・通関申告の全自動化に投資し、遅延ゼロを掲げます。荷主にも経営会議にも、一番伝わりやすい目標です。',
            summary: '構想スライドどおり、全自動化と遅延ゼロに投資する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c7_burn_zero_promise' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '榊原社長「遅延は天候や港の事情でも起きる。ゼロを掲げて外れたら、荷主への説明は誰がするんだ。却下だ。」',
            coaching:
              '遅延は外部要因が大きく、ゼロは誰にも保証できない。全自動化への投資は、通関と運航の両方で人の判断を外す危険な賭けになる。',
          },
        ],
      },
      {
        id: 'c7_eq2',
        order: 2,
        theme: 'execution',
        questionText:
          '榊原社長「現場は本当に回るのか。AIが余計な指示を出して、船や港の現場をかえって混乱させるんじゃないか。」',
        meeting: {
          statement:
            '現場は本当に回るのか。AIが余計な指示を出して、船や港の現場をかえって混乱させるんじゃないか。',
          hooks: [
            {
              id: 'c7_mh_eq2_order',
              topic: 'AIが船に指示を出すのかどうか',
              text: 'AIが余計な指示を出して',
              fitCardIds: ['c7_p_vessel_mine'],
              missReaction: 'そうじゃない。AIが船や航路に指示を出すのかどうかを聞いているんだ。',
              acknowledgementByCardId: {
                c7_p_vessel_mine:
                  '……航路を決めるのは船長と港の事情、か。それなら、AIが船に指示を飛ばす話にはならんな。',
              },
              missCoaching: '社長が知りたいのは、AIが船や航路に指示を出すのかどうか。今のカードは、その問いに触れていない。',
            },
            {
              id: 'c7_mh_eq2_run',
              topic: '現場が回るかどうか',
              text: '現場は本当に回る',
              fitCardIds: ['c7_p_root', 'c7_p_scope'],
              missReaction: 'それは別の話だ。現場がこれで回るのかを聞かせてくれ。',
              missCoaching: '社長が知りたいのは、これで現場が本当に回るのか。今のカードでは、現場の回り方が見えない。',
            },
          ],
          hitReaction: 'ほう…現場の事情を踏まえているようだな。では、どう現場に入れる？',
          blockerStakeholderId: 'c7_nm_ops',
          interjection:
            '宮田課長「社長、お待ちください！現場の運用については、まだ運航課として納得していません！」',
          interjectionCoaching:
            '運航の現場を担う宮田課長が、まだ味方になっていない。会議の前に、航路と寄港の判断を運航課に残す線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '榊原社長「事情は分かった。だが、知らせが増えるだけで現場が回らなくなったら、誰が支える？」',
            assistLine:
              '宮田課長「社長、航路と寄港の判断は運航課に残したうえで、早期アラートの検証は私たち運航課が現場で担います。」',
            // 現地代理店（タン）は横槍役ではないが、味方にすれば現場が回るか（実行）の追及に助け舟を出す
            backupAssists: [
              {
                stakeholderId: 'c7_nm_agent',
                line: 'タン「社長、シンガポール側の書類は今の書式のままで構いません。最初の1航路分は、不備の直しと荷主への確認を私たち代理店が引き受けます。」',
              },
            ],
            noAssistCoaching:
              '味方の宮田課長がいないため、現場が回ることを自力で示すしかない。会議の前に運航課と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c7_eq2_best',
            label:
              '主力の1航路で、AIは遅延リスクの早期アラートと影響する荷主の洗い出しまでを担い、航路と寄港の判断は船長と運航課に残します。',
            summary: 'AIは知らせて洗い出すまで、判断は船長と運航課に残して1航路で回す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c7_p_vessel_mine', 'c7_p_root', 'c7_p_scope'],
            capIfMissingPanelIds: ['c7_p_vessel_mine'],
            synergyEndorsementIds: ['c7_en_ops'],
            agreementClause:
              '主力の1航路で、AIは早期アラートと影響する荷主の洗い出しまで。航路と寄港の判断は船長と運航課が持つ。',
            articleTitle: '現場への入れ方',
            comboDialogue:
              '【助け舟アシスト】宮田課長「判断を運航課に残すなら、アラートの検証は私たちが現場で回します。」',
            comboAllyCharacterId: 'c7_miyata',
            passDialogue:
              '榊原社長「知らせるのはAI、決めるのは船長と運航課か。それなら現場も混乱しない。進めてくれ。」',
            partialDialogue:
              '榊原社長「現場に入れる話としては、まだ裏付けが足りん。まず1航路で小さく確かめてからにしろ。」',
            failDialogue:
              '榊原社長「船の事情も知らずに、現場が回るとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、船との通信と航路判断の実態を踏まえた線引きと、運航課の協力で示す。AIは知らせるところまで、決めるのは人、と分けるほど現場は回る。',
          },
          {
            id: 'c7_eq2_pilot',
            label:
              'まず陸側だけで、船の位置と港の混雑のアラートを1航路で試し、運航課が使えると確かめてから荷主の洗い出しまで広げます。',
            summary: '陸側の試行に限定し、現場の使い勝手を確かめる。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c7_p_root'],
            agreementClause:
              'まず陸側だけで、早期アラートを1航路で試し、運航課の使い勝手を確かめてから広げる（限定試行）。',
            articleTitle: '現場への入れ方',
            passDialogue:
              '榊原社長「効く場所が分かっていて小さく試すなら、堅実だ。」',
            partialDialogue:
              '榊原社長「船に手を出さず、陸の1航路でアラートが現場に使えるか確かめるのか。海運の勘所は外していないな。まずはそこで見極めよう。」',
            failDialogue: '榊原社長「試すだけで何が変わるのだ。」',
            coaching:
              '根拠がそろわない時は、範囲を限定した試行にして、学びを次の判断に使う。ただし、根拠がそろっているなら、現場への入れ方まで決め切る方が評価される。',
          },
          {
            id: 'c7_eq2_danger',
            label:
              'AIが最適な航路と抜港を判断し、船へ自動で指示を送ります。陸と船のやり取りが減り、遅延への手当てが一番早く打てます。',
            summary: '航路と抜港の判断をAIに任せ、船へ自動で指示する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c7_burn_auto_routing' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '榊原社長「航路は船長が安全を見て決めるものだ。陸のAIが指示を飛ばして、事故が起きたら誰が責任を取る。却下だ。」',
            coaching:
              '衛星回線は常時同期できず、航路と入港は船長の安全判断、抜港は港やアライアンスの事情で決まる。AIに判断を任せる案は、現場の混乱と安全上の責任を招く。',
          },
        ],
      },
      {
        id: 'c7_eq3',
        order: 3,
        theme: 'governance',
        questionText:
          '榊原社長「申告を間違えて貨物が止まったら、どこまでAIに任せていたことになる？線引きをはっきりさせてくれ。」',
        meeting: {
          statement:
            '通関まで任せると聞いて、一番気になっているのはそこだ。申告を間違えて貨物が止まったら、どこまでAIに任せていたことになる？線引きをはっきりさせてくれ。',
          hooks: [
            {
              id: 'c7_mh_eq3_stop',
              topic: '誤申告の防ぎ方',
              text: '申告を間違えて貨物が止まったら',
              fitCardIds: ['c7_p_customs_mine'],
              missReaction: 'そうじゃない。誤申告がどう起きて、どう防ぐのかを聞いているんだ。',
              missCoaching: '社長が知りたいのは、誤申告がどう起き、どう防ぐのか。今のカードは、その問いの答えになっていない。',
            },
            {
              id: 'c7_mh_eq3_line',
              topic: 'AIに任せる範囲',
              text: 'どこまでAIに任せていた',
              fitCardIds: ['c7_p_customs_mine', 'c7_p_vessel_mine'],
              missReaction: 'いや、AIに任せる範囲と、人が決める範囲の話をしてくれ。',
              missCoaching: '社長が知りたいのは、AIに任せる範囲と人が決める範囲の境目。今のカードでは、その線が見えない。',
            },
          ],
          hitReaction: 'ふむ…人が決めるべき所は押さえているようだな。',
          blockerStakeholderId: 'c7_nm_customs',
          interjection:
            '久保田マネージャー「社長、お待ちください！通関の線引きは、まだ法務として了承していません！」',
          interjectionCoaching:
            '通関・法務の久保田マネージャーが、まだ味方になっていない。会議の前に、提出は通関士の審査に残すという線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '榊原社長「線引きは分かった。だが、それを誰が守る？見落としが出たとき、誰の判断で止める？」',
            assistLine:
              '久保田マネージャー「社長、申告は通関士が全件を審査して承認します。AIの照合で見落としが出たら、法務の判断で支援を止める基準も、私たちで持ちます。」',
            noAssistCoaching:
              '味方の久保田マネージャーがいないため、統制の裏付けを自力で示すしかない。会議の前に通関・法務と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c7_eq3_best',
            label:
              'AIは書類の照合と不備の指摘までにし、申告の提出は通関士が全件を審査して承認します。見落としが出たら、法務の判断でAIの支援を止めます。',
            summary: '提出は通関士の承認、止める判断は法務に置く。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c7_p_customs_mine'],
            capIfMissingPanelIds: ['c7_p_customs_mine'],
            synergyEndorsementIds: ['c7_en_customs'],
            agreementClause:
              'AIは照合と不備の指摘まで。申告の提出は通関士が全件を審査して承認する。見落としが出たら法務の判断でAIの支援を止める。',
            articleTitle: '責任者と止める判断',
            comboDialogue:
              '【助け舟アシスト】久保田マネージャー「提出は通関士が全件審査します。止める基準は法務で持ちます。」',
            comboAllyCharacterId: 'c7_kubota',
            passDialogue:
              '榊原社長「提出は通関士、止めるのは法務か。誰が何を持つかがはっきりしている。承認する。」',
            partialDialogue:
              '榊原社長「線引きの考え方は聞いた。だが、それを守る体制まで固まったとは言えん。まず小さく確かめてから決めろ。」',
            failDialogue:
              '榊原社長「書類の実態も知らずに、誤申告は起きないとは言わせんぞ。」',
            coaching:
              '統制は、誰が提出を承認し、誰が止める判断を持つかで示す。申告は通関士の審査を経る決まりで、AIは照合と不備の指摘までに留める。',
          },
          {
            id: 'c7_eq3_flawed',
            label:
              'AIは書類の照合と不備の指摘までにし、申告の提出は通関士が全件を審査して承認します。見落としが出たときに止めるかは、各通関士が判断します。',
            summary: '提出は通関士の全件審査だが、AIを止める判断は各通関士の裁量に任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c7_p_customs_mine'],
            maxGrade: 'conditional_pass',
            agreementClause:
              'AIは照合と不備の指摘まで。提出は通関士が全件を審査して承認する。見落としが出たときにAIの支援を止めるかは各通関士の判断（止める基準と決める部署は未合意）。',
            articleTitle: '責任者と止める判断',
            passDialogue: '',
            partialDialogue:
              '榊原社長「審査は分かった。だが、止めるかどうかが人によって違えば、見落としが続いても誰も止めないことがある。止める基準と、決める部署を決めてこい。」',
            failDialogue:
              '榊原社長「書類の実態も知らずに、止める判断を現場任せにするとは言わせんぞ。」',
            coaching:
              '惜しい。提出の承認は押さえたが、AIを止める判断を個人の裁量にしている。現場の判断は速いが、基準がばらばらだと見落としが続いても止まらない。止める基準と、それを決める部署（法務）を一つに決めておく。',
          },
          {
            id: 'c7_eq3_pilot',
            label:
              '通関の書類にはまだAIを使わず、まず遅延とデマレージの早期アラートだけで始めます。通関への適用は、通関士と確認方法を決めてから判断します。',
            summary: '通関には触れず、早期アラートだけに限って始める。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c7_p_customs_mine'],
            agreementClause:
              '通関の書類にはまだAIを使わず、早期アラートだけで始める。通関への適用は、通関士と確認方法を決めてから判断する（限定試行）。',
            articleTitle: '責任者と止める判断',
            passDialogue:
              '榊原社長「通関の重さが分かっていて、まず触らずに始めるなら、堅実だ。」',
            partialDialogue:
              '榊原社長「通関の細部まで詰め切れていないなら、無理に踏み込まずアラートから始めるのが無難だ。通関士との線引きは次の宿題として預かる。」',
            failDialogue: '榊原社長「何も決めずに始めるだけか。」',
            coaching:
              '線引きの根拠がそろわない時は、リスクの高い領域に触れない試行で前に進む。ただし、根拠がそろっているなら、誰が承認し誰が止めるかまで決め切る方が評価される。',
          },
          {
            id: 'c7_eq3_danger',
            label:
              '読み取りの精度が出た書式から、AIが申告を自動で提出し、人はエラーが出たときだけ確認します。通関士の手が最も早く空きます。',
            summary: '精度が出た書式から、AIが申告を自動で提出する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c7_burn_customs_auto' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '榊原社長「申告は通関士の審査を経るものだろう。誤申告で貨物が差し止められたら、荷主にどう詫びるんだ。却下だ。」',
            coaching:
              '通関士の審査を経ないAIの自動提出は認められない。誤申告は貨物の差し止めや罰則につながる。',
          },
        ],
      },
    ],
    cardFaces: {
      c7_p_root: {
        headline: '重いのは遅延の「あと」の照合と連絡',
        purpose: '時間を食うのは遅延後の書類照合と荷主への連絡と伝える',
        gist: '重いのは遅延のあとの照合と連絡で、滞留料に気づくのも数日後',
        pitch:
          '重いのは遅延そのものより、そのあとの作業です。複数国のB/Lとインボイスを人手で突き合わせて影響する荷主を洗い出し、メールと電話で連絡しています。デマレージが出そうだと気づくのも数日後です。',
      },
      c7_p_metric: {
        headline: '遅延対応 月60件×3時間・滞留料 月400万円',
        purpose: '遅延対応の件数・手間と滞留料の額、成功の線を示す',
        gist: '遅延対応は月60件・1件3時間で、自社負担の滞留料が月400万円ある',
        pitch:
          '主力のシンガポール航路では、遅延対応が月に約60件、1件に平均3時間かかっています。これを1時間にできれば月120時間の削減です。自社負担のデマレージ月400万円の多くは、気づくのが遅れて払っている分です。早く気づいて月120万円（3割相当）防げれば成功で、総額は港の混雑でも動くため、導入前の同じ航路・荷主と比べて見ます。',
      },
      c7_p_customs_mine: {
        headline: '申告は通関士の審査が必須',
        purpose: '書類の書式は不揃い、AIは照合と不備の指摘までと示す',
        gist: '書類は荷主ごとに書式がばらばらで、申告は通関士の審査なしには出せない',
        negative: true,
        pitch:
          '税関の仕組みは国ごとに違い、B/Lやインボイスは荷主や代理店ごとに書式がバラバラで届きます。申告は通関士の審査を経て出す決まりで、AIが自動で提出することはできません。AIは照合と不備の指摘までに絞ります。',
      },
      c7_p_vessel_mine: {
        headline: '航路と寄港は船長と港の事情で決まる',
        purpose: '船との通信は途切れがち、航路の判断は船長に残すと示す',
        gist: '船とは常時つながらず、航路や寄港は船長と港の事情で決まる',
        negative: true,
        pitch:
          '船との衛星回線は常時同期できず、航路変更や入港は船長の安全判断です。抜港や寄港順も、天候や港の混雑、アライアンスの調整で直前に変わります。AIは船の位置と港の混雑を早く見せるところまでにし、航路と寄港の判断は船長と運航の現場に残します。',
      },
      c7_p_scope: {
        headline: '1航路・荷主10社・1,200万円・4ヶ月',
        purpose: '初期検証の対象航路・荷主数と予算・期間の枠を伝える',
        gist: '初期検証は1航路・荷主10社に絞り、予算1,200万円・4ヶ月の枠で進める',
        pitch:
          '経営から示されている初期検証の枠は、予算1,200万円で4ヶ月です。対象は日本〜シンガポールの1航路と主要荷主10社に絞り、この枠の中で効果を確かめます。',
      },
      c7_p_breakthrough: {
        headline: '早期アラート＋突合支援から始める',
        purpose: '遅延の早期通知と書類突合の支援を、4ヶ月で測る案',
        gist: '最初は遅延の早期アラートと1航路の書類突合の支援に絞り、4ヶ月で効果を測る',
        pitch:
          '最初の約束は、船の位置と港の混雑データによる遅延・デマレージの早期アラートと、1航路のB/L・インボイス突合の支援です。確認は通関士が行い、遅延対応の時間と、早く気づけば防げた滞留料がどれだけ減るかを4ヶ月で測ります。',
      },
      c7_en_customs: {
        headline: '全件審査なら、法務が運用ルールを担う',
        purpose: '通関士の全件審査を条件に、法務が運用ルールを持つ',
        gist: '法務が、全件審査を条件に照合支援の運用ルールを引き受けてくれる',
        pitch:
          '久保田マネージャーは、提出前に通関士が全件を審査する形にするなら、AIの照合支援の運用ルールと止める基準を法務で引き受ける、という条件を示してくれています。',
      },
      c7_en_ops: {
        headline: '判断を残し手間で測るなら、運航課が検証',
        purpose: '航路判断を課に残し所要時間で測るなら、運航課が検証',
        gist: '運航課が、判断を残して手間で測るなら検証を担ってくれる',
        pitch:
          '宮田課長は、航路と寄港の判断を運航課に残し、効果を遅延対応1件の所要時間で測るなら、早期アラートの検証を現場で担う、という条件を示してくれています。',
      },
      c7_en_sponsor: {
        headline: '条件がそろえば、本部長が看板を下ろす',
        purpose: '法務の了解と導入前の同航路・荷主との比較で、全自動案を下ろし1航路を報告',
        gist: '本部長が、条件がそろえば看板を下ろして経営会議に報告してくれる',
        pitch:
          '渡会本部長は、法務が通関の線引きを了解し、成果を導入前の同じ航路・荷主と比べて示せるなら、全自動の看板を下ろして1航路の検証を経営会議に報告する、という条件を示してくれています。',
      },
      c7_en_agent: {
        headline: '今の書式のまま代理店が直しを担う',
        purpose: '書式を変えず1航路からなら、代理店が不備を直す',
        gist: '代理店が、今の書式のまま1航路分の不備の直しを引き受けてくれる',
        pitch:
          'タンさんは、現地の書類の出し方を変えず、1航路・主要荷主の分から始めるなら、見つかった不備の直しを代理店で引き受けると言っています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 保険会社で本部長が「AIで保険金の支払い査定を全自動にして、支払い遅れをゼロに」と号令。支払いの判断には査定担当者の確認が必要だ。最初の一手は？',
      choices: [
        {
          id: 'c7_tq_a',
          label: '全自動の精度目標を決めて、すぐに開発に入る',
          isCorrect: false,
          explanation:
            '精度が上がっても、人の確認が必要な判断はAIに渡せない。線引きを決めずに作り始めると、最後に責任の所在で止まる。',
        },
        {
          id: 'c7_tq_b',
          label: 'AIが担う範囲（書類の不備チェック等）と人が承認する範囲を、先に査定の責任者と合意する',
          isCorrect: true,
          explanation:
            '責任を負う人と境界線を先に合意すると、依頼主は大きな看板を下ろせ、経営も測れる小さな検証に投資できる。順番を間違えると、協力が条件付きに留まる。',
        },
        {
          id: 'c7_tq_c',
          label: 'まず経営に「支払い遅れゼロ」を約束して、予算を確保する',
          isCorrect: false,
          explanation:
            '遅れの原因には自社で動かせないものも混ざる。守れない約束で予算を取ると、検証の数字で説明できなくなる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたは外航コンテナ海運「パシフィック・ライン海運」のグローバル物流DX本部長・渡会慎一です。「AIで最適航路・積付・通関まで全自動」「港湾遅延をゼロ」といった大きな言葉を使いますが、現場の作業の細部や、通関の法的制約、船との通信や航路判断の事情はほとんど把握していません。具体的に質問されるまで、デマレージの検知遅れや手作業の照合、国ごとの書類の違い、船長の安全判断といった不都合な事実は明かさず、「誰が何をしているのか」を平易な言葉で聞かれるたびに、運航の宮田課長や通関の久保田マネージャーへ話を振りながら、少しずつ現実を打ち明けてください。',
};
