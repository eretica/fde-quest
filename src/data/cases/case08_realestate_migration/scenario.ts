import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_08_CARDS } from './cards';

/**
 * CASE-09（本格・上級）
 * 「契約書PDFをAIに読ませて、新システムへの台帳移行を一発で」— 今の契約条件はどの書類で決まるのかを見極めよ
 */
export const CASE_08_SCENARIO: CaseScenario = {
  id: 'case08_realestate_migration',
  stageNumber: 9,
  title: '「契約書PDFをAIに読ませて、台帳移行を一発で」',
  subtitle: '賃貸住宅の管理会社 — 今の契約条件はどの書類で決まるのかを見極めよ！',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-09',
    clientName: 'みなと住宅管理株式会社（管理戸数 約12,000戸）',
    industry: '賃貸住宅の管理（PM業務・サブリース）',
    senderName: '大久保 晴彦',
    senderTitle: '管理部長',
    emailSubject: '【ご相談】契約書PDFをAIに読ませて、新しい管理システムへ台帳を一気に移したい',
    emailBody:
      'お世話になっております。みなと住宅管理 管理部の大久保です。弊社は来春に向けて、賃貸管理システムを新しいものへ切り替える準備を進めております。旧システムの賃貸借台帳はデータが古く、入力し直すのは現実的ではありません。そこで、数年前にスキャンを済ませた契約書のPDFをAIに読ませ、新システムの台帳を一気に作れないかと考えております。PDFは全件そろっておりますので、来月には旧台帳を止められると見込んでおります。移行計画の抜粋と賃貸管理課のメモを共有いたしますので、一度お打ち合わせの機会をいただけますでしょうか。',
    budgetHint: '移行全体の予算は未定（システム切替の費用と合わせて調整中）',
    deadlineHint: '来月には旧台帳を止めたい（詳細は未定）',
    meetingGoal:
      '「PDFをAIに読ませて一発移行」という楽観の奥で、今の契約条件がどの書類の組み合わせで決まるのか（正本と変更の履歴）と、型の違う例外の契約がどこにあるのかを見極め、請求や精算を止めずに効果を測れる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c8_pre_slide_plan',
        title: '管理部：新賃貸管理システム 移行計画（抜粋）',
        docType: 'slide',
        summary:
          '大久保部長が役員会向けに作成した移行計画の抜粋。移行の進め方の理想像は書かれているが、移行する書類の内訳の記載はない。',
        bullets: [
          '旧システムの賃貸借台帳を、新しい賃貸管理システムへ移行する',
          'スキャン済みの契約書PDFをAIで読み取り、台帳の項目を自動で入力する',
          '全店舗（8店舗・管理戸数 約12,000戸）の契約を一括で移行し、旧台帳を早期に停止する',
          '店舗・経理・法務と連携して推進',
        ],
      },
      {
        id: 'c8_pre_memo_field',
        title: '賃貸管理課 メモ（森下主任より）',
        docType: 'memo',
        summary:
          '森下主任が、初回打ち合わせ前に共有した現場の状況メモ。件数や所要時間は店舗ごとにまちまちで、まとまっていない。',
        bullets: [
          '更新や解約の手続きは、各店舗の担当者がそれぞれ対応している',
          '契約書などの紙の書類は、各店舗のキャビネットで保管している',
          '契約書のスキャンは、数年前に外注でまとめて実施した',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c8_okubo',
      name: '大久保 晴彦',
      title: '管理部長',
      role: 'sponsor',
      avatarSeed: 'okubo-property-mgmt',
      accentColor: '#f59e0b',
      personality:
        '明るく前向きで、「AIなら一発」「来月には切り替え」と楽観的な見通しで場を引っ張る。店舗の書類の回し方や契約の細かい違いは把握しきれておらず、突っ込まれると「全部そろっているはず」と話を大きくしがち。',
    },
    {
      id: 'c8_hori',
      name: '堀 直人',
      title: '経理課長',
      role: 'pm',
      avatarSeed: 'hori-accounting',
      accentColor: '#475569',
      personality:
        '家賃の引き落としとオーナーへの送金を毎月締める几帳面な実務家。金額が一円でも狂うことを嫌い、切り替えの段取りには慎重。仲間集めで初めて同席する。',
    },
    {
      id: 'c8_morishita',
      name: '森下 彩',
      title: '賃貸管理課 主任',
      role: 'field',
      avatarSeed: 'morishita-leasing',
      accentColor: '#0d9488',
      personality:
        '更新・解約の手続きと入居者対応の最前線にいる実務派。部長の前では遠慮がちだが、具体的に聞かれると、紙の契約ファイルと台帳の食い違いに追われている実態を率直に話してくれる。',
    },
    {
      id: 'c8_mikami',
      name: '三上 玲奈',
      title: '法務課長',
      role: 'legal',
      avatarSeed: 'mikami-legal',
      accentColor: '#7c3aed',
      personality:
        '賃貸借の契約実務に精通した慎重派。契約の型の違いと、取り違えたときの説明責任の重さを知っており、AIの読み取り結果を一律に正とする進め方には強い警戒心を持つが、確認の補助には理解を示す。',
    },
    {
      // 聞き込みには登場しない。最終の決裁バトル（役員会）だけに出る決裁者
      id: 'c8_executive',
      name: '久我 隆一',
      title: '専務取締役',
      role: 'executive',
      avatarSeed: 'kuga-executive',
      accentColor: '#1e3a8a',
      personality:
        '店舗の管理担当から叩き上げた専務。大きな計画より「何にいくら出して、何がどれだけ減るのか」「入居者とオーナーへの請求を誤ったら誰が止めるのか」を問う。筋の通った線引きには、規模が小さくても判子を押す。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_08_CARDS,
  maxAp: 10,
  initialTrust: 50,
  maxTrust: 100,
  baseExpReward: 200,
  panels: [
    {
      id: 'c8_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '「入力し直すのが大変」で本当に重いもの',
      hintText: '入力の手間より、台帳の値そのものに何か問題がありそうだ…',
      title:
        '真因は入力の手間ではなく、台帳の値が今の契約条件と合っておらず、更新・解約・精算のたびに担当者が店舗の紙の契約ファイルを出してきて照らし合わせている手作業',
      summary:
        '旧台帳の値は今の契約条件と合っていないことがあり、現場は台帳をそのまま信じられない。更新料の請求や敷金の精算をするたびに、担当者が店舗のキャビネットから紙の契約ファイルを出してきて、台帳と一枚ずつ照らし合わせてから出している。台帳だけで出して、あとで金額の誤りが分かることもある。新システムへ値を移すだけでは、この照らし合わせの手間も台帳の誤りもそのまま残る。',
      proposalExcerpt:
        '真因：台帳の値が今の契約条件と合わず、手続きのたびに紙の契約ファイルと照らし合わせる手作業',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '重いのは入力の手間ではなく、台帳の値が今の契約条件と合っていないため、更新料の請求や敷金の精算のたびに担当者が紙の契約ファイルを出してきて台帳と照らし合わせている手作業だと確認した。',
        hintCriteria:
          '更新や解約の手続きで現場が誰に何をしているか、または台帳の古さで具体的に何が起きているかを質問した。',
        forbiddenSpoiler:
          '大久保部長は自分から「台帳が信じられない」「紙と照らし合わせている」とは言わず、「台帳が古い」「入力し直すのが大変」と抽象的に語る。森下主任は具体的に聞かれて初めて現場の作業を話す。',
        sampleGoodQuestions: [
          '更新や解約の手続きが1件来たとき、現場では誰がどの順番で何を確認しているか、流れに沿って教えてください。',
          '台帳が古いことで、請求や精算のときに実際に何が起きていますか？',
        ],
      },
    },
    {
      id: 'c8_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '確認の手間と精算の誤りを数字にすると',
      hintText: '手続きの件数・1件あたりの確認時間・請求や精算の誤りは、まだ全部は数字になっていない…',
      title:
        '成功指標は「更新・解約の手続き1件の照らし合わせ 40分→15分（全社月約400件で月約170時間削減）」と「台帳の誤りによる更新料の請求・敷金精算の誤り 月約15件→月3件以下（約8割減）」。比べるのは導入前の同じ店舗の実績',
      summary:
        '全社で更新と解約の手続きは月に約400件あり、1件あたり紙の契約ファイルとの照らし合わせに平均40分かかっている。これを15分にできれば月約170時間の削減になる。台帳の値をそのまま使ったことによる更新料の請求や敷金精算の誤りが全社で月に約15件あり、そのたびに返金・再請求と入居者へのお詫びに追われている。全社展開後に月3件以下（約8割減）にできれば成功。手続きの件数は退去の多い春に増えるので、効果は導入前の同じ店舗の実績と比べて見る。',
      proposalExcerpt:
        '検証KPI：手続き1件の照らし合わせ40分→15分（全社月約400件で月約170時間削減）、請求・精算の誤りを約8割減（全社月約15件→月3件以下、導入前の同じ店舗と比較）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '更新・解約の手続きが全社で月約400件・1件平均40分の照らし合わせがかかっており、これを15分にすること（月約170時間削減）と、台帳の誤りによる請求・精算の誤り月約15件を月3件以下にすることが成功指標だと具体数値で確認した。',
        hintCriteria: '確認作業の負担感の背景や、件数・所要時間に関する質問をした。',
        forbiddenSpoiler:
          '「月400件・1件40分・誤り月15件」という具体数値は、件数や時間、誤りの数を聞かれるまで森下主任は出さない。',
        sampleGoodQuestions: [
          '更新や解約の手続きは月に何件で、1件あたり確認に何分かかっていますか？',
          '台帳の誤りで請求や精算を間違えたのは、月に何件くらいありますか？ どこまで減れば成功ですか？',
        ],
      },
    },
    {
      id: 'c8_p_amend_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「PDFは全件そろっている」の中身',
      hintText: 'スキャンしたPDFと、いまの契約条件は、同じものではないらしい…',
      title:
        '地雷：スキャン済みPDFは最初の契約書だけ。その後の更新契約・覚書（賃料改定・特約の追加・名義変更）は店舗に紙の正本があるだけで、台帳への反映漏れが抜き取りで約2割。今の条件は「原契約＋更新契約＋覚書」を積み上げないと決まらず、原契約のPDFだけをAIに読ませると古い条件が正しいデータとして新台帳に固定される',
      summary:
        '数年前に外注でスキャンしたのは最初の契約書（原契約）だけで、その後に交わした更新契約や覚書（賃料改定、特約の追加、名義変更など）は、署名押印した紙の正本が各店舗のキャビネットにあるだけで、スキャンされていないものも多い。台帳への反映は担当者まかせで、抜き取りで見ると約2割の契約で反映が漏れている。今有効な契約条件は、原契約に更新契約と覚書を日付順に積み上げて初めて決まるため、原契約のPDFだけをAIに読ませて移行すると、古い賃料や特約が「正しいデータ」として新しい台帳に固定される。',
      proposalExcerpt:
        '変更履歴の前提：PDFは原契約のみ。更新契約・覚書は店舗の紙の正本で、台帳への反映漏れ約2割。今の条件は原契約＋更新契約＋覚書の積み上げで決まる',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          'スキャン済みのPDFは原契約だけで、更新契約や覚書（賃料改定・特約の追加・名義変更）は店舗に紙の正本があるだけでスキャンされていないものも多く、台帳への反映漏れが約2割あり、今の条件は原契約・更新契約・覚書を積み上げないと決まらないと確認した。',
        hintCriteria:
          '契約のあとに交わした書類（更新契約・覚書）の保管場所や形式、台帳への反映のされ方について質問した。',
        forbiddenSpoiler:
          '大久保部長は「PDFは全件そろっている」と思い込んでいる。スキャンが原契約だけで、覚書が店舗の紙にしかないことは、森下主任が問われて初めて話す。',
        sampleGoodQuestions: [
          '最初の契約のあとに交わした更新契約や覚書は、どこにどんな形で保管されていますか？',
          '台帳に入っている値が今の契約条件かどうかは、どうやって確かめていますか？',
        ],
      },
    },
    {
      id: 'c8_p_exception_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「1部屋1契約で一律に読める」の前提',
      hintText: '契約の形は、どれも同じというわけではなさそうだ…',
      title:
        '地雷：契約の型が一律でない。サブリース物件はオーナーとのマスターリース契約と入居者との転貸借契約の二層で送金の計算も違い、法定更新した契約には更新契約書がそもそも存在せず、原状回復の負担区分などを手書きで追記した特約もある。一律の読み取りルールでは例外が抜け落ちるか「契約切れ」と誤判定され、どの条件が有効かの判断は管理担当と法務が持つ',
      summary:
        '管理物件の一部はサブリースで、オーナーと当社のマスターリース契約と、当社と入居者の転貸借契約が、同じ部屋に二層で存在する。オーナーへの送金も、管理委託の物件とは計算の仕方が違う。更新の手続きをしないまま期間が過ぎた普通借家の契約は法定更新となり、更新契約書がそもそも存在しない。原状回復の負担区分などを手書きで追記した特約もある。「1部屋1契約・更新の書類があるはず」という一律のルールで読み取ると、こうした例外が抜け落ちるか、誤って「契約切れ」と扱われる。どの条件が有効かの判断は、管理担当が行い、迷うものは法務が持つ。',
      proposalExcerpt:
        '契約の型の前提：サブリースの二層、更新契約書のない法定更新、手書きの特約。一律の読み取りは不可、有効な条件の判断は管理担当と法務',
      comboGroup: 'ops',
      aiCriteria: {
        discoveryCriteria:
          'サブリース物件はマスターリース契約と転貸借契約の二層で送金の計算も違うこと、法定更新した契約には更新契約書が存在しないこと、手書きの特約があることを挙げ、一律の読み取りルールでは例外が抜け落ちるか契約切れと誤判定されるため、有効な条件の判断は管理担当と法務が持つと確認した。',
        hintCriteria: '契約の型の違いや、どの条件が有効かを誰が判断しているかについて質問した。',
        forbiddenSpoiler:
          '大久保部長は「AIに読ませれば一発」と考えている。契約の型の違いと法定更新の扱いは、三上課長が具体的に聞かれるまで出さない。',
        sampleGoodQuestions: [
          '管理されている契約は、すべて同じ型の1部屋1契約でしょうか？',
          '型の違う契約や例外はどんなものがあって、どの条件が有効かは誰が判断していますか？',
        ],
      },
    },
    {
      id: 'c8_p_scope',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '最初の移行の予算・期間・対象範囲',
      hintText: '早く切り替えたい事情はありそうだ。予算と対象範囲の枠は、まだ全部はそろっていない…',
      title:
        '制約：最初の移行は中央店1店舗・契約約1,200件・予算900万円・4ヶ月。旧台帳の保守は来年3月末まで延ばせるため、その間は並行して動かす（来月止める必要はない）',
      summary:
        '役員会から内々に示された最初の移行の枠は、予算900万円・期間4ヶ月で、対象は中央店1店舗の契約約1,200件に限る。全店舗を一括で切り替えると、請求や精算が狂ったときに戻れないため、この期間は旧台帳を並行して動かす。旧台帳の保守は来年3月末まで延ばせるので、来月止める必要はない（来月止めたかったのは保守費用を抑えたかったため）。',
      proposalExcerpt: '制約遵守：中央店1店舗・契約約1,200件・900万円・4ヶ月、旧台帳は並行稼働で検証',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '最初の移行が中央店1店舗・契約約1,200件・予算900万円・4ヶ月に限られ、旧台帳は保守を来年3月末まで延ばして並行稼働できると確認した。',
        hintCriteria: '予算や期間のどちらか一方、または最初に移す店舗や契約の範囲、旧台帳を止める時期について質問した。',
        forbiddenSpoiler:
          '「1店舗・約1,200件・900万円・4ヶ月」と保守の延長は、予算と期限、または対象範囲を明確に聞かれるまで出さず、「全店舗を一括で」「来月には止めたい」とぼかす。',
        sampleGoodQuestions: [
          '最初の移行で使える予算の上限と期間を教えてください。',
          '最初に移す店舗と契約は、どのくらいの範囲を想定されていますか？ 旧台帳はいつまで動かせますか？',
        ],
      },
    },
    {
      id: 'c8_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: '一発移行を避けても、効果を測れる小さな約束が作れるはず…',
      title:
        '突破口：「AIで一発移行」を避け、中央店1店舗で、AIが原契約・更新契約・覚書をまとめて読んで台帳との差分を一覧にし、有効な条件は管理担当が確定（例外は法務へ）、旧台帳と並行稼働で検証する現実的MVP',
      summary:
        '中央店の契約約1,200件について、店舗の紙の更新契約・覚書もスキャンしたうえで、AIが原契約・更新契約・覚書をまとめて読み、台帳との差分（賃料・期間・特約・名義）を根拠の書類とともに一覧にする。どの条件を有効とするかは管理担当が確定し、サブリース・法定更新・手書きの特約などの例外は法務の確認に回す。旧台帳は並行して動かしたまま、予算900万円・4ヶ月で、手続き1件の照らし合わせを40分から15分に、請求・精算の誤りを導入前の同じ店舗の実績比で約8割減（全社展開後の月15件→3件以下相当）にできるかを検証する。',
      proposalExcerpt:
        'MVP：中央店1店舗で、原契約・更新契約・覚書をまとめた差分一覧をAIが作り、有効な条件は管理担当が確定（例外は法務）。旧台帳と並行稼働、900万円・4ヶ月で検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '一発移行を避け、中央店1店舗で、AIが原契約・更新契約・覚書をまとめて読んで台帳との差分を一覧にし、有効な条件は管理担当が確定して例外は法務に回す形を、旧台帳と並行稼働のまま900万円・4ヶ月で効果検証する最小MVPとして提案し合意した。',
        hintCriteria: '一発移行ではなく、小さく測れる最初の約束から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて現実的なMVPを提案するまで、大久保部長は「AIで一発移行・来月停止」の計画に固執している。',
        sampleGoodQuestions: [
          'AIは原契約・更新契約・覚書をまとめた差分の一覧づくりまでにして、有効な条件は管理担当が確定する。中央店1店舗・4ヶ月で効果を測る、という約束で全員合意できませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c8_s1',
      speakerId: 'c8_okubo',
      topicLabel: '① 一発移行の構想',
      text: '旧台帳はデータが古くて困っていますが、契約書は数年前に全部スキャンしてPDFにしてあります。AIに読ませれば新システムへの台帳移行は一発ですし、更新や解約の手続きで入力し直す手間も一気に片付くと思うんですよ。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c8_t1',
          phrase: '更新や解約の手続きで入力し直す手間',
          panelId: 'c8_p_root',
          effectiveCardIds: ['c08_task_flow'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c08_task_flow: [
              {
                id: 'c8_t1_c08_task_flow_best',
                utterance:
                  '台帳の古さが出るのは、手続きが1件来たときだと思います。現場では誰がどんな順番で何を確認しているのか、教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「台帳が古い」という部長の言葉を否定せず、「手続きが1件来たとき」という具体的な場面に置き換えてもらう質問です。誰が・どの順番で・何を確認するかを聞くので、部長は恥をかかずに現場の話へ橋渡しできます。',
              },
              {
                id: 'c8_t1_c08_task_flow_ok',
                utterance: '台帳が古いという点について、もう少し詳しく状況を教えていただけますか？ 全体の課題として整理したいので、ざっくりで構いません。',
                grade: 'ok',
                dialogueOverride:
                  '詳しく、ですか…。古いのは確かなんですが、どこがどう古いのかは店舗ごとに事情が違っていて、ひと言では説明しづらいんです。細かい作業の中身までは、私もまだ整理できていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を詳しく」なのかが曖昧で、状況の一般論で返されました。「手続きが1件来たとき、誰が何を確認するか」まで場面を絞って聞くとベストです。',
              },
              {
                id: 'c8_t1_c08_task_flow_bad',
                utterance:
                  'そもそも台帳が古くなったのは、入力を後回しにしてきたからではないですか？ 先に管理の甘さを認めたうえで、話を進めましょう。',
                grade: 'bad',
                dialogueOverride:
                  '後回しにしてきた、ですか…。店舗は毎日の手続きで手一杯なんです。そう決めつけられると、これ以上お話しする気が失せてしまいますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：台帳が古い理由を「管理の甘さ」と決めつけ、部長の部門を責める形になりました。まず手続きの流れを教えてもらい、事実を聞いてから論点を整理しましょう。',
              },
            ],
          },
          reactions: {
            c08_task_flow: {
              playerQuestion:
                '更新や解約の手続きが1件来たとき、現場では誰がどの順番で何を確認して、更新料の請求や敷金の精算まで進むのか、流れに沿って教えていただけますか？',
              dialogue:
                'えっ、手続きの流れ…ですか。更新や解約のたびに店舗が確認に手間取っている、とは聞いていますが、細かい手順までは把握していなくて。賃貸管理課の森下が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s4'],
              feedbackTag: 'partial',
              cutInText: '手続きの現場が見えてきた！',
              coachingFeedback:
                '良い一手！部長は現場の手順に詰まり、実務を知る森下主任の追加証言④が出現しました。次は追加証言に「更新・解約の手続きの流れ確認」を当てて真因を確定しよう！（「数字・頻度を聞く」でも頻度の輪郭を掴める）',
            },
            card_concrete: {
              playerQuestion:
                '台帳が古いというのは、いま何件くらいの契約で、どのくらい今の条件と食い違っているのでしょうか？',
              dialogue:
                '管理しているのが約1万2千戸なので、契約もそのくらいありますが、そのうちどれだけ今の条件と食い違っているかは、誰も数えていないんです…。古いという実感はみんな持っているんですが、何が一番困っているかまでは、私も把握できていなくて。詳しくは賃貸管理課の森下から話してもらった方が早いですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「古い実感はあるが、何が困っているかは部長も把握していない」という輪郭を掴めました。現場を知る森下主任が鍵なので、追加証言④で「更新・解約の手続きの流れ確認」を当てて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'まず、予算と期限を教えていただけますか？ 何をするかはその後で結構です。',
              dialogue:
                'えっ、まだ何が一番の課題かも整理できていない段階でお金の話ですか？ 先に移行の構想を理解していただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が課題を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「更新・解約の手続きの流れ確認」で実態を聞き、課題が見えてから予算と期限を確認しよう。',
            },
            card_why_now: {
              playerQuestion:
                '台帳の古さが片付いたら、管理部としてどんな状態になっているのが理想でしょうか？',
              dialogue:
                '新しいシステムに移したあと、毎月の業務が台帳を見て迷わず回る状態にしたいんです。ただ、どこから手を付けるかは、現場の意見も聞きながら整理したいと思っていまして…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！目指す状態（新しい台帳を見て業務が迷わず回る）は見えてきました。さらに確定させるには、現場を知る森下主任の追加証言④に「更新・解約の手続きの流れ確認」を当てよう！（「数字・頻度を聞く」でも頻度の輪郭を掴める）',
            },
            default_miss: {
              playerQuestion: '台帳の古さについて、別の観点から確認させてください。',
              dialogue:
                'そうですね、台帳の古さは前からの課題で…ええと、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「台帳が古い」という漠然とした話に別の切り口を当てても、一般論で返されて終わります。代わりに「更新・解約の手続きの流れ確認」か「数字・頻度を聞く」で、現場で何が起きているかを聞こう。',
            },
          },
          chainReactions: {
            c08_task_flow: {
              playerQuestion:
                '森下さん、更新や解約の手続きが1件来てから、更新料の請求や敷金の精算が終わるまでの間に、現場では実際にどんな作業が発生しているのか、順番に教えてください。',
              speakerId: 'c8_morishita',
              dialogue:
                '手続きが来ると、まず台帳で賃料や契約期間、特約を見ます。ただ、台帳が今の条件と合っていないことがあるので、結局は店舗のキャビネットから紙の契約ファイルを出してきて、一枚ずつ照らし合わせてから、更新料の請求や敷金の精算を出しています。台帳だけで出して、あとで金額の誤りが分かったこともあります。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因は入力の「手前」にあった！',
              coachingFeedback:
                '完璧な深掘りチェイン！重いのは入力の手間ではなく、台帳の値を信じられず、手続きのたびに紙の契約ファイルと照らし合わせている手作業だという真因（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '手続きの流れチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。台帳が古いという実感はあるものの、手続きの現場で何が起きているかの中身は、賃貸管理課の森下さんが一番ご存じ、という認識で合っていますか？',
              speakerId: 'c8_morishita',
              dialogue: 'はい、そうだと思います。実際の中身は、このあと私から具体的にお話しします。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「台帳が古い」という部長の言葉だけでは、何が一番の負担なのかはまだ確定できません。中身を知っているのが現場の森下主任だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、森下主任の追加証言④に「更新・解約の手続きの流れ確認」を当てて真因を確定しましょう。',
            },
          },
        },
        {
          id: 'c8_t2',
          phrase: '全部スキャンしてPDFにしてあります',
          panelId: 'c8_p_amend_mine',
          effectiveCardIds: ['c08_amend_history', 'c08_ai_premise'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c8_p_root'],
          },
          unsafeReactions: {
            c08_ai_premise: {
              playerQuestion:
                'AIに読ませる前に、そのPDFが今の契約条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '先に決める、ですか？ まだうちが何に困っているのかもお話ししていないのに、もう「PDFでは駄目だ」という前提で話されている気がします。スキャンだって、数年前に外注でまとめてやったものなんです。心外ですね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：言い方は丁寧でも、手続きの現場で何が困っているのか（真因）をまだ確定できていない段階で前提を問いただしたため、根拠のない否定と受け取られました。「更新・解約の手続きの流れ確認」を森下主任の追加証言まで深掘りして真因を確定し、根拠を握ってから前提を確かめよう。',
            },
          },
          questionChoices: {
            c08_amend_history: [
              {
                id: 'c8_t2_c08_amend_history_best',
                utterance:
                  '更新契約や覚書は、PDFの中に入っていますか。どこにどんな形で保管され、台帳にどう反映されているのでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「全部スキャン済み」を否定せず、「契約のあとに交わした書類」「保管場所と形式」「台帳への反映」の3点を事実として確認しています。AIに読ませる前提になる事実を先に集める姿勢が、現場の本音を引き出します。',
              },
              {
                id: 'c8_t2_c08_amend_history_ok',
                utterance: '移行の前に、契約書のPDFまわりで気を付けておくべき点や、押さえておいた方がいい前提があれば、一通り教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '気を付ける点、ですか。全部スキャンしたと聞いているので、大丈夫だと思うんですが…。細かいところは、現場に確認が必要ですね。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「気を付ける点」という聞き方は、「大丈夫だと思う」という一般論で返されやすくなります。「契約のあとに交わした書類はどこにあるか」「台帳にどう反映しているか」と、事実を名指しで聞くとベストです。',
              },
              {
                id: 'c8_t2_c08_amend_history_bad',
                utterance:
                  'スキャンしたPDFなんて、どうせ読み取れないものばかりですよね？ AIに読ませるのは諦めて、全部手入力で作り直した方が早いですよ。',
                grade: 'bad',
                dialogueOverride:
                  '諦めてください、とは随分ですね。PDFを活かすのが移行計画の中心なんです。事実も聞かずに結論だけ押し付けられても、納得できません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  'NGの理由：書類の実態を聞く前に結論を押し付け、計画そのものを否定する形になりました。まず、どの書類がどこにあるかの事実を集め、そのうえで「AIにどの書類を読ませればよいか」を一緒に考える姿勢で聞きましょう。',
              },
            ],
          },
          reactions: {
            c08_amend_history: {
              playerQuestion:
                '最初の契約のあとに交わした更新契約や覚書は、どこにどんな形で保管されていて、台帳にはいつ、誰が反映していますか？',
              dialogue:
                '更新契約や覚書、ですか…。スキャンは外注でまとめてやったので、全部入っていると思っていましたが、何を対象にしたかまでは把握していなくて。店舗の書類のことは、森下が一番詳しいです。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s5'],
              feedbackTag: 'partial',
              cutInText: '「全部」に違和感！',
              coachingFeedback:
                '良い一歩！「全部スキャン済み」の中身を部長が把握していないという違和感が見え、森下主任の追加証言⑤が出現しました。次は追加証言に同じカードを当てて、契約のあとの書類の保管と台帳への反映を確かめよう。',
            },
            c08_ai_premise: {
              playerQuestion:
                '現場の実態を踏まえると、AIに読ませるPDFが今の契約条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいのではありませんか？',
              speakerId: 'c8_morishita',
              dialogue:
                '部長、私から補足させてください。スキャンしたのは最初の契約書だけのはずです。更新や覚書で賃料や特約が変わった契約は、店舗の紙を見ないと今の条件が分かりません。PDFだけ読ませても、今の条件にはならないと思います。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s5'],
              feedbackTag: 'partial',
              cutInText: '一発移行の限界の気配！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に前提を問い、森下主任から「PDFは最初の契約書だけ」という本音の輪郭を引き出しました。否定ではなく前提の確認として語れたのが良い点です。次は追加証言⑤で「変更契約・覚書の保管実態確認」を当てて、契約のあとの書類の実態を確定しよう。',
            },
            card_concrete: {
              playerQuestion: 'スキャンしたPDFは、全部で何件くらいで、いつ頃スキャンしたものでしょうか？',
              dialogue:
                '契約は管理戸数と同じく約1万2千件あって、スキャンは数年前に外注でまとめてやりました。何を対象にしたかの細かいところは、店舗の書類を見ている森下の方が正確です。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '件数とスキャンの時期という輪郭は掴めましたが、何がスキャンされたのかはまだ不明です。追加証言⑤で「変更契約・覚書の保管実態確認」を当てて、契約のあとの書類の実態を確かめよう。',
            },
            card_why_now: {
              playerQuestion: 'PDFをAIに読ませて移行できたら、どんな状態を目指したいのでしょうか？',
              dialogue:
                '入力し直す手間をなくして、新システムに早く切り替えたいんです。旧台帳の保守費用もかかっていますので。ただ、書類の細かいところは、森下の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '目指す姿（入力し直さずに早く切り替える）は掴めましたが、読ませる書類の中身はまだ見えていません。追加証言⑤で「変更契約・覚書の保管実態確認」を当てて、書類の事実を確かめよう。',
            },
            default_miss: {
              playerQuestion: 'スキャン済みのPDFについて、別の観点から確認させてください。',
              dialogue: 'PDFは全部そろっているはずなんですが…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「全部スキャン済み」という言葉に別の切り口を当てても、「そろっているはず」で返されます。代わりに「変更契約・覚書の保管実態確認」で、契約のあとに交わした書類がどこにあるかを聞こう。',
            },
          },
          chainReactions: {
            c08_amend_history: {
              playerQuestion:
                '森下さん、更新契約や覚書は実際にどこにどんな形で保管されていて、台帳にはどう反映されていますか？',
              speakerId: 'c8_morishita',
              dialogue:
                'スキャンしたのは最初の契約書だけです。その後の更新契約や、賃料改定・特約の追加・名義変更の覚書は、署名押印した紙の正本が各店舗のキャビネットにあるだけで、スキャンしていないものも多いです。台帳への反映は担当者まかせで、抜き取りで見たら約2割の契約で反映が漏れていました。今の条件は、最初の契約に更新契約と覚書を順に重ねないと分かりません。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '変更履歴の地雷を確定！',
              coachingFeedback:
                '完璧な「保管場所→台帳への反映」チェイン！PDFは原契約だけ、覚書は店舗の紙の正本にしかなく、台帳への反映漏れが約2割という地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '変更履歴チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。PDFに何が含まれているかの細かいところは、店舗の書類を見ている森下さんが一番ご存じ、という認識で合っていますか？',
              speakerId: 'c8_morishita',
              dialogue: 'はい、そうですね。店舗にある書類のことは、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s5'],
              feedbackTag: 'partial',
              cutInText: '書類の窓口が見えた！',
              coachingFeedback:
                '「全部スキャン済み」という部長の言葉だけでは、PDFの中身はまだ確定できません。実態を知っているのが森下主任だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、森下主任の追加証言⑤に「変更契約・覚書の保管実態確認」を当てて、契約のあとの書類の実態を確かめよう。',
            },
          },
        },
        {
          id: 'c8_t3',
          phrase: 'AIに読ませれば新システムへの台帳移行は一発',
          panelId: 'c8_p_exception_mine',
          effectiveCardIds: ['c08_contract_types', 'c08_ai_premise'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c8_p_root'],
          },
          unsafeReactions: {
            c08_ai_premise: {
              playerQuestion:
                '一発で移すにしても、AIに読ませる書類が今の条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '先に決めると言われても、うちの現場の話もまだ聞いていただいていませんよね。最初から「AIには任せられない」という結論ありきなら、何のために御社に相談しているんですか。困ります！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '現場も聞かずに断定…！',
              coachingFeedback:
                'ハイリスク失敗の原因：手続きの現場で何が困っているのか（真因）をまだ確定できていないまま線引きを迫ったため、結論ありきの否定と受け取られました。線引きの根拠になるのは真因です。「更新・解約の手続きの流れ確認」を部長の発言から森下主任の追加証言まで深掘りして真因を確定してから、前提を確かめよう。',
            },
          },
          questionChoices: {
            c08_contract_types: [
              {
                id: 'c8_t3_c08_contract_types_best',
                utterance:
                  '一発で移す前提を確かめたいのですが、契約はすべて同じ型の1部屋1契約ですか。型の違うものがあるなら、有効な条件は誰が判断していますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「一発で移す」目標を否定せず、実現の前提になる「契約の型が一律か」と「有効な条件を判断している人」の2点を事実として確認しています。目標に寄り添いながら例外を引き出せるので、専門家の本音が出やすい聞き方です。',
              },
              {
                id: 'c8_t3_c08_contract_types_ok',
                utterance: '契約にもいろいろな形があると思いますが、移行にあたってそのあたりの事情はどうなっていますか？ ざっくりで構いません。',
                grade: 'ok',
                dialogueOverride:
                  '契約にもいろいろ、ですか。普通借家のほかにも法務上扱いの違う契約はありますが、どこまでを「いろいろ」と呼ぶかで話が変わります。何を確認したいのか絞っていただけますか。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「いろいろあるか」という聞き方は、「そうですね」で返されて事実が出ません。「同じ型の1部屋1契約か」「有効な条件は誰が判断しているか」と、具体的な事実を名指しで聞くとベストです。',
              },
              {
                id: 'c8_t3_c08_contract_types_bad',
                utterance:
                  '一発で移すなら、更新契約書が見つからない契約は、もう契約が切れているということで、移行の対象から外して問題ありませんよね？ 例外は少ないでしょうし。',
                grade: 'bad',
                dialogueOverride:
                  '切れていません。更新の手続きがなくても、普通借家で住み続けていれば法定更新で契約は続いています。書類がないから外すという前提では、法務として進められません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：一発で移すための近道として「書類がない＝契約切れ」と決めつけました。普通借家では、更新の手続きがなくても入居が続けば法定更新で契約が続くことがあり、書類がないこと自体が例外の一つです。まず契約の型と、有効な条件を誰がどう判断しているかを聞きましょう。',
              },
            ],
          },
          reactions: {
            c08_contract_types: {
              playerQuestion:
                '管理されている契約は、すべて同じ型の1部屋1契約でしょうか。型の違う契約や例外がどのくらいあって、どの条件が有効かは誰が判断していますか？',
              speakerId: 'c8_mikami',
              dialogue:
                '同じ型、とは言えないんです。オーナーさんとの契約の形によっては、書類の組み合わせ自体が違うものがあります。少し長くなるので、法務から補足させてください。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s6'],
              feedbackTag: 'partial',
              cutInText: '契約の形に違いが見えた！',
              coachingFeedback:
                '良い一歩！契約の型が一律ではないという違和感が見え、三上課長の追加証言⑥が出現しました。次は追加証言に同じカードを当てて、型の違う契約の中身と、有効な条件の判断のされ方を確かめよう。',
            },
            c08_ai_premise: {
              playerQuestion:
                '一発で移すにしても、現場の実態を踏まえて、AIに読ませる書類が今の条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいのではありませんか？',
              speakerId: 'c8_mikami',
              dialogue:
                '部長、法務から補足させてください。契約の型によって、書類の組み合わせ自体が違うものがあります。一律に読ませて、その結果をそのまま台帳の正とする前提は、成り立たないと考えています。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s6'],
              feedbackTag: 'partial',
              cutInText: '一律に読む前提の限界の気配！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に前提を問い、三上課長から契約の型の違いという本音の輪郭を引き出しました。否定ではなく前提の確認として語れたのが良い点です。次は追加証言⑥で「契約の型と例外の確認」を当てて、例外の中身と判断者を確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                '管理されている契約は何件くらいで、契約の種類に違いはありますか。種類ごとの件数の内訳も教えてください。',
              dialogue:
                '契約は管理戸数と同じく約1万2千件あります。種類ごとの内訳は把握していなくて…法務の三上の方が正確に答えられると思います。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '契約の規模という輪郭は掴めましたが、型の違う契約の中身はまだ不明です。追加証言⑥で「契約の型と例外の確認」を当てて、例外と判断者を確かめよう。',
            },
            card_why_now: {
              playerQuestion: '台帳移行を一発で済ませることで、最終的にどんな状態を実現したいのでしょうか？',
              dialogue:
                '移行に人手をかけずに、新システムの便利な機能を早く使い始めたいんです。契約の種類のことは、法務の三上の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '人手をかけずに早く使い始めたいというゴールは掴めましたが、一発で移せるかの前提はまだ不明です。追加証言⑥で「契約の型と例外の確認」を当てて、例外の事実を確かめよう。',
            },
            default_miss: {
              playerQuestion: '一発での台帳移行について、別の観点から確認させてください。',
              dialogue:
                '読み取りはAIの得意分野だと思っていまして…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：一発移行という期待に別の切り口を当てても、「AIの得意分野」という期待論で返されます。代わりに「契約の型と例外の確認」で、一律に読めるかの前提になる事実を聞こう。',
            },
          },
          chainReactions: {
            c08_contract_types: {
              playerQuestion:
                '三上さん、型の違う契約にはどんなものがあって、どの条件が有効かは誰がどう判断しているのか、具体的に教えてください。',
              speakerId: 'c8_mikami',
              dialogue:
                'まずサブリースです。オーナーと当社のマスターリース契約と、当社と入居者の転貸借契約が、同じ部屋に二層であります。オーナーへの送金も、管理委託の物件とは計算が違います。それから、更新の手続きをしないまま期間が過ぎて法定更新になった契約は、更新契約書がそもそもありません。原状回復の負担を手書きで追記した特約もあります。どの条件が有効かは管理担当が判断して、迷うものは法務に上がってきます。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '契約の型の地雷を確定！',
              coachingFeedback:
                '完璧な「型の確認→判断者の確認」チェイン！サブリースの二層、更新契約書のない法定更新、手書きの特約という例外があり、一律の読み取りでは抜け落ちるという地雷（LM-02）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'ops',
                apRefund: 1,
                bonusTrust: 5,
                label: '契約の型チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。一律に読めるかどうかは、契約の種類を把握している法務の三上さんに確かめる必要がある、という認識で合っていますか？',
              speakerId: 'c8_mikami',
              dialogue: 'はい。契約の型のことは、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c8_s6'],
              feedbackTag: 'partial',
              cutInText: '契約の窓口が見えた！',
              coachingFeedback:
                '「一発で移せる」という部長の言葉だけでは、それが成り立つかの前提はまだ確定できません。実態を知っているのが三上課長だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、三上課長の追加証言に「契約の型と例外の確認」を当てて、例外と判断者の事実を確かめよう。',
            },
          },
        },
      ],
    },
    {
      id: 'c8_s2',
      speakerId: 'c8_okubo',
      topicLabel: '② 移行の進め方',
      text: '移行全体の予算は、システム切替の費用と合わせてまだ調整中です。ただ、全店舗の契約を一括で移して、来月には旧台帳を止めたいと考えています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c8_t4',
          phrase: '全店舗の契約を一括で移して、来月には旧台帳を止めたい',
          panelId: 'c8_p_scope',
          effectiveCardIds: ['card_budget_deadline', 'c08_scope_pilot'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '旧台帳を止める前に、最初の移行で使える予算の上限と、かけられる期間を教えてください。',
              speakerId: 'c8_okubo',
              dialogue:
                '移行全体の予算は、本当にまだ調整中なんです。最初の移行の分だけは役員会から内々に目安をもらっていますが、どの店舗で試すかとセットでないと、金額だけが独り歩きしそうで…。範囲の話と合わせてなら、お伝えできます。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '内々の枠の気配！',
              coachingFeedback:
                '全体予算は未定でも、最初の移行には内々の枠があることが見えました。部長は金額を範囲とセットで話したい様子です。次は「予算と期限は？」か「移行対象・切替時期の絞り込み確認」で、移す範囲（どの店舗・何件）と合わせて予算と期間を確かめよう。',
            },
            c08_scope_pilot: {
              playerQuestion:
                '全店舗を一括で移すとのことですが、最初に移す店舗と契約は、どのくらいの範囲を想定されていますか？',
              speakerId: 'c8_okubo',
              dialogue:
                '全店舗を一括で、というのは計画の話でして…もう少し絞れるかもしれませんが、どこまで絞るかは、まだ決めきれていません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '範囲を絞る余地が見えた！',
              coachingFeedback:
                '全店舗一括は計画の話で、範囲を絞る余地があるという輪郭を掴めました。次は「予算と期限は？」か「移行対象・切替時期の絞り込み確認」を当てて、枠と範囲を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '来月に旧台帳を止めるとして、何がどうなっていれば「移行できた」と言えるのでしょうか？',
              dialogue:
                '旧台帳の保守費用が毎月かかっているので、早く止めたいんです。役員会にも、新システムで業務が回り始めたと報告したくて。期日はなるべく前倒ししたいんですが…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ゴール（新システムで業務が回り始めたと報告する）と、来月を急ぐ理由（保守費用）が見えました。次は「予算と期限は？」か「移行対象・切替時期の絞り込み確認」で、具体的な予算・期間・対象範囲を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                '全店舗を一括で、とのことですが、何店舗・何件の契約が対象になるのでしょうか？',
              dialogue:
                '店舗は全部で8つで…件数は数え方にもよりますが、対象の線引きはまだ決めきれていません。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！対象がまだ決まっていないことは見えました。さらに確定させるには「予算と期限は？」や「移行対象・切替時期の絞り込み確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '全店舗の一括移行について、別の観点から確認させてください。',
              dialogue:
                '移行の進め方、ですか…。どのあたりを気にされているのか、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「全店舗を一括で」という計画の言葉に、予算・期間・範囲と関係のない切り口を当てたため、相手は何を答えればよいか分かりませんでした。代わりに「予算と期限は？」か「移行対象・切替時期の絞り込み確認」で、最初の移行の枠と対象範囲をストレートに確認しよう。',
            },
          },
          chainReactions: {
            card_budget_deadline: {
              playerQuestion:
                '最初の移行で使える予算と期間の上限、それに最初に移す店舗と契約の範囲、旧台帳をいつまで動かせるかまで、確定させてください。',
              speakerId: 'c8_okubo',
              dialogue:
                '最初の移行の枠なら、範囲とあわせてお話しします。全体はまだ調整中ですが、最初の移行の枠として役員会から内々に示されているのは、予算900万円、期間4ヶ月です。その枠なので、範囲は中央店1店舗、契約約1,200件に絞ります。旧台帳の保守は来年3月末まで延ばせるので、その間は並行して動かしておけます。来月止めたかったのは、保守の費用を抑えたかっただけなんです。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠と範囲を確定！',
              coachingFeedback:
                '「予算と期間→対象範囲と旧台帳の止め方」の流れで制約（C-01）を確定！「来月止める」は期限ではなく費用の事情だったことも見えました。AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            c08_scope_pilot: {
              playerQuestion:
                '最初に移す店舗と契約を絞ったうえで、その枠で何を確認できれば次に進めるのか、範囲と予算・期間、旧台帳の止め方を一緒に決めさせてください。',
              speakerId: 'c8_okubo',
              dialogue:
                '絞る前提でしたらお話しできます。役員会から内々に示されている最初の移行の枠は、予算900万円で期間4ヶ月です。その枠に合わせて、範囲は中央店1店舗、契約約1,200件に絞ります。旧台帳の保守は来年3月末まで延ばせるので、検証の間は並行して動かせます。この4ヶ月で効果が見えなければ、全店への展開はありません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '範囲を絞って確定！',
              coachingFeedback:
                '「全店舗一括の計画→1店舗に絞った枠」の流れで制約（C-01）を確定！旧台帳を並行して動かせることも見えました。AP返却ボーナスも獲得しました。',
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
      id: 'c8_s3',
      speakerId: 'c8_morishita',
      topicLabel: '③ 現場の声',
      text: '賃貸管理課の森下です。更新や解約の手続きが重なる時期は、確認作業に追われて、現場は本当に手一杯です。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c8_t5',
          phrase: '確認作業に追われて',
          panelId: 'c8_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now', 'c08_task_flow'],
          badCardIds: ['card_budget_deadline'],
          reactions: {
            card_budget_deadline: {
              playerQuestion: '確認作業を減らすとして、予算と期限はどのくらいを想定されていますか？',
              dialogue: '予算、ですか…。それは部長の方で決めることなので、私からは何とも。今は、目の前の手続きで手一杯なんです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：現場の主任が負担の大きさを話し始めたところで、決裁権のないお金の話を振ってしまいました。まず「数字・頻度を聞く」で件数と時間を確かめ、予算と期限は部長の移行の進め方の話（発言②）で確認しよう。',
            },
            c08_task_flow: {
              playerQuestion:
                '確認作業に追われているとのことですが、手続きが1件来たとき、森下さんのチームでは誰がどの順番で何を確認しているのか、教えていただけますか？',
              speakerId: 'c8_morishita',
              dialogue:
                '手続きが来たら、中身を確認してから、請求や精算を出します。これが毎日です。1件にどれだけ時間がかかっているかは、作業記録をたどらないとはっきり言えないんですが…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い深掘りです！作業の順番が見え、確認作業が「中身の確認→請求・精算」の繰り返しだと分かりました。ただ、この発言で確かめたいのは負担の大きさです。次は「数字・頻度を聞く」で、件数と1件あたりの時間、請求や精算の誤りの数を確認しよう。',
            },
            card_concrete: {
              playerQuestion:
                '確認作業に追われているとのことですが、更新や解約の手続きは月に何件くらいありますか？',
              dialogue:
                '全社で、更新と解約の手続きは月に400件ほどあります。それが毎日のように続くので、とにかく手が空かなくて…。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '件数（月400件）を数字で掴めました。ただ1件あたりの時間と「どこまで減れば成功か」はまだ聞けていません。次は1件あたりの時間・誤りの数・成功の目安を確かめよう。',
            },
            card_why_now: {
              playerQuestion: '確認作業の負担がどうなれば、現場として成功と言えそうですか？',
              dialogue:
                '台帳を見ればそのまま請求や精算を出せて、あとで入居者さんにお詫びの電話をしなくて済む状態にしたいです。ただ、何分まで減らせば成功かは、作業記録で件数や時間を確かめないと言えません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「台帳だけで出せて、お詫びをしなくて済む」というゴールの方向性が掴めました。ただ件数や時間はまだ曖昧で、本人も「作業記録で確かめないと言えない」と言っています。成功指標（P-02）を確定するには、件数・時間・誤りの数といった実数を確かめる必要があります。',
            },
            default_miss: {
              playerQuestion: '現場の確認作業について、別の観点から確認させてください。',
              dialogue: '手一杯なのは事実なんですが、その聞き方だと何を知りたいのか私には掴みにくいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「確認作業に追われて」という曖昧な負担感に、数字を聞かない別の切り口を当てました。代わりに「数字・頻度を聞く」で件数・時間・請求や精算の誤りの数を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '手続きの件数と1件あたりの確認時間、確認のあとで請求や精算をやり直した件数、そしてどこまで減れば成功と言えるかを、具体的に教えてください。',
              dialogue:
                '作業記録をたどって数えてみると、全社で更新と解約の手続きが月に約400件、1件あたりの確認に平均40分かかっています。これを15分にできれば成功です。台帳の数字をそのまま使って、更新料の請求や敷金の精算を間違えたのが全社で月に15件ほどあって、そのたびに返金や再請求、お詫びに追われています。全社展開後に月3件以下、割合で言えば約8割減にできれば大きいです。退去の多い春は件数が増えるので、比べるなら導入前の同じ店舗の実績です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「件数→所要時間と誤りの数」のチェインで成功指標（P-02）を確定！曖昧な負担感を、検証できる目標（400件×25分＝月約170時間、誤り月15件→3件以下）と比べ方に落とし込めました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
            card_why_now: {
              playerQuestion:
                '件数に加えて、1件あたりの確認時間と、請求や精算をやり直した誤りの数がいまどのくらいで、それぞれどこまで減れば成功と言えそうか、教えていただけますか？',
              dialogue:
                '作業記録をたどって数えてみると、全社で更新と解約の手続きが月に約400件、1件あたりの確認に平均40分かかっています。これを15分にできれば成功です。台帳の数字をそのまま使って、更新料の請求や敷金の精算を間違えたのが全社で月に15件ほどあって、そのたびに返金や再請求、お詫びに追われています。全社展開後に月3件以下、割合で言えば約8割減にできれば大きいです。退去の多い春は件数が増えるので、比べるなら導入前の同じ店舗の実績です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '成功の目安が数字に！',
              coachingFeedback:
                '「件数→成功の目安」のチェインで成功指標（P-02）を確定！曖昧な負担感を、検証できる目標（400件×25分＝月約170時間、誤り月15件→3件以下）と比べ方に落とし込めました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。確認作業が現場の負担になっているものの、1件あたりの確認時間や請求・精算の誤りの数、どこまで減れば成功かの目標は、まだ数字で揃っていない、という理解で合っていますか？',
              dialogue:
                'はい。1件にかかる時間や誤りの内訳は作業記録をたどらないと出せませんし、どこまで短縮できれば成功なのかも、まだ線引きできていません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現状を言語化！',
              coachingFeedback:
                '数字がまだ揃っていないことを確認できました。まだ聞けていないのは1件あたりの時間と成功の目標。この整理だけでは確定しません。次は成功の目安か実数を聞く切り口で、所要時間と誤りの数を確認しよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c8_t1 から解放）
    {
      id: 'c8_s4',
      speakerId: 'c8_morishita',
      topicLabel: '④ 手続きの実態（追加証言）',
      text: '補足します。正直なところ、手間なのは入力より、台帳の数字をそのまま信じられないことなんです。更新料や敷金の精算のたびに、確かめるのに時間を取られています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c8_t7',
          phrase: '更新料や敷金の精算のたびに、確かめるのに時間を取られています',
          panelId: 'c8_p_root',
          effectiveCardIds: ['c08_task_flow'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now', 'c08_amend_history'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c08_task_flow: [
              {
                id: 'c8_t7_flow_best',
                utterance:
                  '台帳を信じきれない手続きのとき、誰がどの順番で何を確認し、どの時点で紙の契約ファイルを見に行くのか、教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「台帳を信じられない」という言葉を、「誰が・どの順番で・何をするか」と「紙を確かめに行くまで」の2点に分けて聞いています。現場の主任が、自分の作業をそのまま説明すればよい質問なので、泥臭い実態が出てきます。',
              },
              {
                id: 'c8_t7_flow_ok',
                utterance: '台帳まわりの確認作業について、普段いちばん苦労していると感じるのはどんなところか、率直なお気持ちをざっくりで構いませんので聞かせていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '一番、ですか…。書類を探すのも、照らし合わせるのも、入居者さんへのお詫びも全部重なってくるので、どれが一番とは言いにくいんです。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「一番大変なのは？」は感想を求める聞き方なので、作業の順番や中身が出てきませんでした。「誰が・どの順番で・何をするか」と、作業の流れに沿って聞くとベストです。',
              },
              {
                id: 'c8_t7_flow_bad',
                utterance:
                  '台帳を信じられないのは、店舗の入力が雑だからではないですか？ まず入力のルールを見せてください。守れているか確かめます。',
                grade: 'bad',
                dialogueOverride:
                  '雑、ですか…。毎日の手続きの合間に、何とか回しているんです。そう言われてしまうと、正直、話しにくくなります。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：手一杯の現場の主任に、事実を聞く前に「入力が雑」と原因を決めつけました。まず作業の流れをそのまま教えてもらい、どこで手作業や食い違いが生じているかを事実で確かめましょう。',
              },
            ],
          },
          reactions: {
            c08_amend_history: {
              playerQuestion:
                '台帳を信じられないのは、変更契約や覚書が別の場所に保管されていて反映されていないからでしょうか？',
              dialogue:
                'はい、更新契約や覚書は各店舗のキャビネットに紙でしまってあります。ただ、実際に手続きが来たときに現場がどの順番で何を確かめているか、作業の流れに沿って聞いていただいた方が一番の詰まりが伝わると思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '覚書・紙ファイルの存在には触れられました！一番の詰まり（真因 P-01）を確定させるには、特化カード「更新・解約の手続きの流れ確認」で現場の作業手順を最後まで聞き切ろう。',
            },
            c08_task_flow: {
              playerQuestion:
                '台帳を信じられないとき、現場では誰がどの順番で何を確認しているのか、紙の契約ファイルを確かめに行くまでの流れも含めて教えてください。',
              dialogue:
                '手続きが来ると、まず台帳で賃料や契約期間、特約を見ます。でも、台帳が今の条件と合っていないことがあるので、店舗のキャビネットから紙の契約ファイルを出してきて、一枚ずつ照らし合わせてから、更新料の請求や敷金の精算を出しています。台帳だけで出して、あとで金額の誤りが分かったこともあるんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '追加証言を逃さず、作業の流れで真因を確定！「台帳の値が今の条件と合わず、手続きのたびに紙の契約ファイルと照らし合わせている」という構造（P-01）を押さえられました。入力の手間を減らすだけでは片付かない課題です。',
            },
            card_concrete: {
              playerQuestion:
                '台帳を信じられない場面は、どのくらいの頻度で起きていて、そのとき確かめるために何をしているのですか？',
              dialogue:
                '更新や解約のたびに毎回です。台帳だけで精算を出して、あとで誤りが分かったこともあります。ただ、実際にどの順番で紙を確かめているかは、手続きの流れに沿って聞いていただいた方が分かりやすいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '頻度の輪郭（更新・解約のたびに毎回）は掴めました！誰がどの順番で紙の契約ファイルと照らし合わせているかまで確定させるには、特化カード「更新・解約の手続きの流れ確認」を当てよう。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。手間なのは入力より、台帳の数字をそのまま信じられないことで、精算のたびに確かめる時間を取られている、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ、確かめるときに実際に何をしているのかは、まだうまくお伝えできていないかもしれません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '森下主任が話した範囲を正しく言い換えられました。ただ、確かめるときに誰が何をしているのかはまだ聞けていないので、この整理だけでは真因は確定しません。「更新・解約の手続きの流れ確認」で作業の中身を確かめて確定しよう。（「数字・頻度を聞く」でも頻度の輪郭は掴める）',
            },
            card_why_now: {
              playerQuestion:
                '台帳の数字を信じられるようになったら、現場としてはどんな状態になっているのが理想でしょうか？',
              dialogue:
                '紙を探しに行かずに、台帳を見ればそのまま請求や精算を出せる状態ですね。いまは毎回、確かめないと怖い感覚があります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場が目指す姿（台帳だけで出せる）は見えました。ただ、確かめるときに何をしているのかの中身はまだです。「更新・解約の手続きの流れ確認」で作業の流れを確かめて真因を確定しよう。（「数字・頻度を聞く」でも頻度の輪郭は掴める）',
            },
            card_budget_deadline: {
              playerQuestion: 'その確認作業を改善するとして、予算と期限はどのくらいを想定されていますか？',
              dialogue: '予算、ですか…。それは部長の方で決めることなので、私からは何とも。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：現場の主任がようやく痛みを話し始めたところで、決裁権のないお金の話を振ってしまいました。まず「更新・解約の手続きの流れ確認」で確かめ作業の中身を聞き、予算と期限は部長の移行の進め方の話（発言②）で確認しよう。',
            },
            default_miss: {
              playerQuestion: 'その確認作業について、別の観点から確認させてください。',
              dialogue: '確かめるのが大変なのは間違いないんですが、その聞き方だと何をお話しすればいいか迷ってしまいます。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「台帳を信じられない」という現場の声に、作業の中身と関係のない切り口を当てました。代わりに「更新・解約の手続きの流れ確認」で、誰が何をしているのかを聞いて真因を確定しよう。',
            },
          },
          chainReactions: {
            c08_task_flow: {
              playerQuestion:
                '台帳を信じられないとき、現場では誰がどの順番で何を確認しているのか、紙の契約ファイルを確かめに行くまでの流れも含めて教えてください。',
              dialogue:
                '手続きが来ると、まず台帳で賃料や契約期間、特約を見ます。でも、台帳が今の条件と合っていないことがあるので、店舗のキャビネットから紙の契約ファイルを出してきて、一枚ずつ照らし合わせてから、更新料の請求や敷金の精算を出しています。台帳だけで出して、あとで金額の誤りが分かったこともあるんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '手続きの流れチェイン！',
              coachingFeedback:
                '完璧な深掘りチェイン確定！入力の手間ではなく、台帳の値を信じられず、手続きのたびに紙の契約ファイルと照らし合わせている手作業という真因（P-01）をロックしました。AP返却ボーナスも獲得！',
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
    // 追加証言②（c8_t2 から解放）
    {
      id: 'c8_s5',
      speakerId: 'c8_morishita',
      topicLabel: '⑤ 契約のあとの書類（追加証言）',
      text: '補足させてください。契約書のスキャンとは別に、その後に交わした書類は店舗のキャビネットにあります。台帳に入っているのが今の条件かどうかは、正直、物件によります。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c8_t8',
          phrase: 'その後に交わした書類は店舗のキャビネットにあります',
          panelId: 'c8_p_amend_mine',
          effectiveCardIds: ['c08_amend_history', 'c08_ai_premise'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c8_p_root'],
          },
          unsafeReactions: {
            c08_ai_premise: {
              playerQuestion:
                'AIに読ませる書類が今の条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '…手続きのときに実際どう確かめているのかを、まだ聞いていただけていないのに、もうAIに読ませる書類の話ですか。何のために決めるのか分からないまま話を進められると、現場としては身構えてしまいます。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：手続きの現場で何が困っているのか（真因）を確定する前に線引きを迫ったため、「何のための線引きか」が伝わらず、現場の期待を先回りして狭めたと警戒されました。「更新・解約の手続きの流れ確認」で森下主任から作業の中身を聞いて真因を確定してから、前提を確かめよう。',
            },
          },
          reactions: {
            c08_amend_history: {
              playerQuestion:
                'その後に交わした書類は、実際にどんな形で保管されていて、台帳にはいつ、誰が反映しているのか、教えてください。',
              dialogue:
                'その後の更新契約や、賃料改定・特約の追加・名義変更の覚書は、署名押印した紙の正本が各店舗のキャビネットにあるだけで、スキャンしていないものも多いです。台帳への反映は担当者まかせで、抜き取りで見たら約2割の契約で反映が漏れていました。今の条件は、最初の契約に更新契約と覚書を順に重ねないと分かりません。最初の契約書のPDFだけを読んでも、古い賃料や特約が出てくるだけです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '変更履歴の地雷を暴いた！',
              coachingFeedback:
                '「データはあるを信じるな」の実践！契約のあとの書類の保管と台帳への反映を聞き出し、原契約のPDFだけでは今の条件にならないという地雷（LM-01）を確定しました。',
            },
            c08_ai_premise: {
              playerQuestion:
                '手続きのたびに紙の契約ファイルと照らし合わせていることは分かりました。そのうえで、AIに読ませる書類が今の条件を表しているのか、読み取った結果を誰が確定するのかは、先に決めるべきではないでしょうか？',
              dialogue:
                'その通りです。スキャンしたのは最初の契約書だけで、更新契約や賃料改定・特約の追加の覚書は、紙の正本が店舗にあるだけです。台帳への反映漏れも抜き取りで約2割ありました。読ませるなら覚書までそろえて、今の条件を確定するのは私たち管理担当、という線引きなら現実的です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '線引きが見えた！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に前提を問う好例です。AIを否定するのではなく、読ませる書類と確定する人の線引きとして示したことで、森下主任から変更履歴の地雷（LM-01）の中身を引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '森下さん、整理させてください。契約のあとに交わした書類は店舗にあり、台帳が今の条件かどうかは物件による、という認識で合っていますか？',
              speakerId: 'c8_morishita',
              dialogue:
                'ええ、その通りです。ただ、その後の書類がどんなもので、台帳にどう入っているのかは、実物を見ていただかないと伝わらないと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '森下主任が話した範囲を正しく言い換えられました。ただ、その後の書類が何で、台帳にどう反映されているかはまだ聞けていないので、この整理だけでは地雷は確定しません。「変更契約・覚書の保管実態確認」で書類と反映の事実を確かめよう。',
            },
            card_concrete: {
              playerQuestion:
                '具体的に、その後に交わした書類はどんな種類のものが、どのくらいの件数あるのでしょうか？',
              dialogue:
                '更新のときの契約書や、条件を変えたときの書類ですね。店舗ごとにファイルの綴じ方が違うので、件数は一概に言えません…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！契約のあとの書類が店舗ごとにばらばらに綴じられていることは掴めました。それが台帳にどう反映されているかまで聞くには、「変更契約・覚書の保管実態確認」へ繋ごう！',
            },
            card_why_now: {
              playerQuestion:
                '店舗にあるその後の書類は、ふだんどんな場面で何のために見ているのでしょうか？',
              dialogue:
                '更新料の請求や敷金の精算の前に、今の条件を確かめるためです。台帳だけでは不安なので…。ただ、どんな書類がどう綴じてあるかは、実物を見ていただいた方が早いと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！店舗の書類が「今の条件を確かめるため」に使われていることは掴めました。書類の中身と台帳への反映まで確かめるには、「変更契約・覚書の保管実態確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '店舗の書類の件について確認させてください。',
              dialogue:
                '書類が店舗にあるのは事実なんですが…。何をお知りになりたいのか、ご質問の趣旨をもう少し教えていただけますか。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：契約のあとの書類が店舗にあるという話に、書類の保管や台帳への反映と関係のない切り口を当てました。代わりに「変更契約・覚書の保管実態確認」で、書類の形と台帳への反映を聞こう。',
            },
          },
          chainReactions: {
            c08_amend_history: {
              playerQuestion:
                'その後に交わした書類は、実際にどんな形で保管されていて、台帳にはいつ、誰が反映しているのか、教えてください。',
              dialogue:
                'その後の更新契約や、賃料改定・特約の追加・名義変更の覚書は、署名押印した紙の正本が各店舗のキャビネットにあるだけで、スキャンしていないものも多いです。台帳への反映は担当者まかせで、抜き取りで見たら約2割の契約で反映が漏れていました。今の条件は、最初の契約に更新契約と覚書を順に重ねないと分かりません。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '変更履歴チェイン！',
              coachingFeedback:
                '完璧なチェイン！PDFは原契約だけ、覚書は店舗の紙の正本にしかなく、台帳への反映漏れが約2割、今の条件は積み上げないと決まらないという地雷（LM-01）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '変更履歴チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言③（c8_t3 から解放）
    {
      id: 'c8_s6',
      speakerId: 'c8_mikami',
      topicLabel: '⑥ 契約の型と例外（追加証言）',
      text: '法務の三上です。契約といっても、全部が同じ形ではありません。オーナーさんとの契約の形や更新の仕方によっては、書類の組み合わせ自体が違うので、一律に読ませると聞いて身構えています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c8_t9',
          phrase: '契約といっても、全部が同じ形ではありません',
          panelId: 'c8_p_exception_mine',
          effectiveCardIds: ['c08_contract_types', 'c08_ai_premise'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c8_p_root'],
          },
          unsafeReactions: {
            c08_ai_premise: {
              playerQuestion:
                'AIに読ませる書類が今の条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '…現場が何に困っているのかも伺っていないうちに、もう確定する人の話ですか。何のために線を引くのかが分からないまま決めようとされても、法務としては身構えるしかありません。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：手続きの現場で何が困っているのか（真因）を確定する前に線引きを迫ったため、「何のための線引きか」が伝わらず、法務の警戒を強めました。「更新・解約の手続きの流れ確認」で森下主任から作業の中身を聞いて真因を確定してから、前提を確かめよう。',
            },
          },
          reactions: {
            c08_contract_types: {
              playerQuestion:
                '型の違う契約には、どんなものがどのくらいあって、どの条件が有効かは誰がどう判断しているのか、具体的に教えていただけますか？',
              dialogue:
                'まずサブリースです。オーナーと当社のマスターリース契約と、当社と入居者の転貸借契約が、同じ部屋に二層であります。オーナーへの送金も、管理委託の物件とは計算が違います。それから、更新の手続きをしないまま期間が過ぎて法定更新になった契約は、更新契約書がそもそもありません。原状回復の負担を手書きで追記した特約もあります。どの条件が有効かは管理担当が判断して、迷うものは法務に上がってきます。一律の読み取りでは、こうした例外が抜け落ちるか、契約切れと誤って扱われます。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '契約の型の地雷を暴いた！',
              coachingFeedback:
                '契約の型と判断者の実態を確認し、サブリースの二層、更新契約書のない法定更新、手書きの特約という例外があり、一律の読み取りが成り立たないという地雷（LM-02）を確定しました。',
            },
            c08_ai_premise: {
              playerQuestion:
                '手続きのたびに紙と照らし合わせていることは分かりました。そのうえで、型の違う契約まで一律にAIに読ませるのではなく、読み取った結果を誰が確定するのかを、先に決めるべきではないでしょうか？',
              dialogue:
                'ぜひそうしてください。サブリースはマスターリース契約と転貸借契約の二層で送金の計算も違いますし、法定更新した契約には更新契約書がありません。手書きの特約もあります。AIには食い違いの候補を出してもらって、有効な条件は管理担当が確定し、例外は法務が見る、という線引きなら法務も助かります。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '線引きが見えた！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に、候補を出すAIと確定する人の線引きを示せました。AIを否定せず役割分担として語ったことで、契約の型の地雷（LM-02）の中身を三上課長から引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '三上さん、整理させてください。契約は全部が同じ形ではなく、オーナーとの契約の形や更新の仕方で書類の組み合わせが違う、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ、どんな型があって、どう判断しているのかの中身は、もう少し具体的にお話しした方がいいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '三上課長が話した範囲を正しく言い換えられました。ただ、どんな型の契約があり、誰がどう有効な条件を判断しているかはまだ聞けていないので、この整理だけでは地雷は確定しません。「契約の型と例外の確認」で事実を確かめよう。',
            },
            card_concrete: {
              playerQuestion: '具体的に、型の違う契約は全体の何割くらいあるのでしょうか？',
              dialogue:
                '割合で言うと少数ですが、物件によって固まっていますし、種類によって中身がまるで違うので、割合だけでは何とも…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！型の違う契約が少数でも中身がまるで違うことは掴めました。どんな型があり、誰が判断しているかまで聞くには、「契約の型と例外の確認」へ繋ごう！',
            },
            card_why_now: {
              playerQuestion:
                '形の違う契約があることで、法務としては移行のどんな結果を一番避けたいのでしょうか？',
              dialogue:
                '取り違えです。入居者さんやオーナーさんへの請求や送金を、違う条件で出してしまうことだけは避けたいんです。どんな形の契約があるかは、具体的にお話しした方がいいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！法務が一番避けたいのが「取り違え」だと掴めました。どんな型の契約があり、誰が有効な条件を判断しているかまで確かめるには、「契約の型と例外の確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '契約の形の件について確認させてください。',
              dialogue: '形が違う契約があるのは事実なんですが…。何をお知りになりたいのか、ちょっと掴みにくいです。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：契約の形が一律でないという法務の懸念に、契約の型や判断者と関係のない切り口を当てました。代わりに「契約の型と例外の確認」で、型の違う契約と有効な条件の判断のされ方を聞こう。',
            },
          },
          chainReactions: {
            c08_contract_types: {
              playerQuestion:
                '型の違う契約には、どんなものがどのくらいあって、どの条件が有効かは誰がどう判断しているのか、具体的に教えていただけますか？',
              dialogue:
                'まずサブリースです。オーナーと当社のマスターリース契約と、当社と入居者の転貸借契約が、同じ部屋に二層であります。オーナーへの送金も、管理委託の物件とは計算が違います。それから、更新の手続きをしないまま期間が過ぎて法定更新になった契約は、更新契約書がそもそもありません。原状回復の負担を手書きで追記した特約もあります。どの条件が有効かを決めるのは、管理担当と、迷うものは法務です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '契約の型チェイン！',
              coachingFeedback:
                '完璧なチェイン！サブリースの二層、更新契約書のない法定更新、手書きの特約という例外があり、一律の読み取りが成り立たないという地雷（LM-02）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'ops',
                apRefund: 1,
                bonusTrust: 5,
                label: '契約の型チェイン！',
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
      minUnlockedPanels: 2,
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでで見えてきた現場の実態と制約を一度整理させてください。計画の言葉ではなく、実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue: 'おお…現場の実態を踏まえて整理してもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c8_okubo',
        expression: 'impressed',
        trustDelta: 6,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、部長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c08_mvp_cut',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c8_p_root', 'c8_p_metric', 'c8_p_scope', 'c8_p_amend_mine', 'c8_p_exception_mine'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでの事実を踏まえて、最初の約束を整理させてください。AIで一発移行するのではなく、中央店1店舗の契約約1,200件について、店舗の更新契約と覚書もスキャンし、AIが原契約・更新契約・覚書をまとめて読んで、台帳との差分を根拠の書類とともに一覧にする。どの条件を有効とするかは管理担当が確定し、サブリースや法定更新、手書きの特約などの例外は法務が確認する。旧台帳は並行して動かしたまま、900万円・4ヶ月で、手続き1件の照らし合わせを40分から15分に、請求・精算の誤りを導入前の同じ店舗の実績比で約8割減（全社展開後の月15件→3件以下相当）にできるかを測る。この約束なら全員が合意できませんか？',
        dialogue:
          '……一発で移すのではなく、差分を出して、今の条件を人が確定するところから始めるのか。それなら1店舗・4ヶ月で、何がどれだけ減ったかを役員会にも報告できる。これなら進められそうです。',
        speakerId: 'c8_okubo',
        expression: 'impressed',
        trustDelta: 8,
        additionalPanelUpdates: [{ panelId: 'c8_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「現実MVP」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！一発移行を避け、現場・法務・部長の全員が同じ言葉で合意できる最小の約束（BT-01）を鮮やかに切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：解く課題とAIの役割',
      promptQuestion: '台帳移行で何を解決し、AIに何を読ませる？',
      options: [
        {
          id: 'c8_opt_app_risky',
          chapterId: 'approach',
          title: 'スキャン済みの契約書PDFをAIで一括読み取りし、新システムの台帳をそのまま作る',
          summary: '移行計画どおり、スキャン済みのPDFをAIに読ませ、読み取った値で新しい台帳を一気に作る案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'PDF一括読み取りアプローチ',
          merit: '入力し直す手間がなくなり、役員会に「AIで一発移行」と大きく打ち出せる。',
          assumption: 'スキャン済みのPDFに、今有効な契約条件がすべて書かれていること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            'PDFが最初の契約書だけなら、更新や覚書で変わった賃料・特約が抜け落ち、古い条件が新台帳に固定される！',
        },
        {
          id: 'c8_opt_app_acc',
          chapterId: 'approach',
          title: 'AIで原契約のPDFを読み取り、台帳との食い違いを一覧にして担当者が直す',
          summary:
            'スキャン済みの原契約のPDFと台帳を照らし合わせ、食い違いの一覧をAIが作り、担当者が確かめて直す案。',
          requiredPanelIds: ['c8_p_root'],
          grade: 'accepted',
          tagline: '原契約との照合支援アプローチ',
          merit: '紙の契約ファイルとの照らし合わせの手間が減り、台帳の誤りに気づきやすくなる。',
          assumption: '原契約のPDFと照らし合わせれば、今の条件との食い違いが見つかること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c8_opt_app_best',
          chapterId: 'approach',
          title: '店舗の更新契約・覚書もスキャンし、AIが原契約・更新契約・覚書をまとめて読んで台帳との差分を一覧にする',
          summary:
            '原契約だけでなく、店舗に紙で残る更新契約と覚書もスキャンし、AIが日付順に積み上げて読んで、台帳との差分（賃料・期間・特約・名義）を根拠の書類とともに一覧にする案。担当者は一覧を見て確かめる。',
          requiredPanelIds: ['c8_p_root', 'c8_p_amend_mine'],
          grade: 'best',
          tagline: '変更履歴込みの差分支援アプローチ',
          merit: '照らし合わせの手間と台帳の誤りの両方に効き、今の条件を根拠つきで確かめられる。',
          assumption: '店舗の紙の更新契約・覚書を集めてスキャンする手間を、現場と経営が受け入れること。',
          tradeoff: { speed: 2, impact: 3, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-01',
          targetObjectionSpeaker: '森下主任の反論に特効！',
        },
      ],
    },
    {
      slotId: 'gate',
      chapterNumber: 2,
      label: '第2章：AIの読み取り結果を誰が確定するか',
      promptQuestion: 'AIの読み取り結果を、誰がどこまで確かめて台帳の正とする？',
      options: [
        {
          id: 'c8_opt_gate_risky',
          chapterId: 'gate',
          title: 'AIの読み取り結果を正として新台帳に自動で登録し、例外も同じルールで処理する',
          summary: '人の確認を省き、AIが読み取った値をそのまま新しい台帳の正として登録する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '自動登録アプローチ',
          merit: '人の確認待ちがなくなり、移行が最も速く終わる。',
          assumption: 'AIの読み取り精度が十分に高ければ、どの契約も同じルールで正しく読み取れること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            'サブリースの二層や法定更新の契約を同じルールで読めば、例外が抜け落ちるか契約切れと誤判定される！ 誤った値が請求に直結する！',
        },
        {
          id: 'c8_opt_gate_acc',
          chapterId: 'gate',
          title: 'AIの読み取り結果は担当者が確認して登録し、型の違う契約は移行後に個別対応する',
          summary: '読み取り結果を担当者が確認してから登録し、サブリースなど型の違う契約は移行が終わってから個別に直す案。',
          requiredPanelIds: ['c8_p_amend_mine'],
          grade: 'accepted',
          tagline: '担当者確認アプローチ',
          merit: '今の条件を人が確かめてから登録でき、法務の全件確認を待たずに早く始められる。',
          assumption: '型の違う契約を後回しにしても、移行後の請求や送金に影響が出ないこと。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-01（変更履歴の前提）',
        },
        {
          id: 'c8_opt_gate_best',
          chapterId: 'gate',
          title: 'AIは差分の一覧と根拠の書類の提示まで。有効な条件は管理担当が確定し、例外の契約は法務が確認する',
          summary:
            'AIは差分の一覧と根拠の書類を示すところまでを担い、どの条件を有効とするかは管理担当が確定する。サブリース・法定更新・手書きの特約などの例外は法務の確認に回す、という線引きを最初に合意する案。',
          requiredPanelIds: ['c8_p_amend_mine', 'c8_p_exception_mine'],
          grade: 'best',
          tagline: '人の確定ゲート設計アプローチ',
          merit: '今の条件と例外の両方で責任の所在が明確になり、現場も法務も受け入れやすい。',
          assumption: '人が確定する前提のため完全な自動化にはならず、確定や法務確認の工数が残ることを経営層が受け入れること。',
          tradeoff: { speed: 1, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + LM-02',
          targetObjectionSpeaker: '三上課長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 3,
      label: '第3章：対象範囲と検証の枠',
      promptQuestion: 'どこから移して、いくらで何ヶ月検証し、旧台帳はどうする？',
      options: [
        {
          id: 'c8_opt_scope_risky',
          chapterId: 'scope',
          title: '全店舗の契約を一括で移し、来月に旧台帳を止める',
          summary: '移行計画どおり、全店舗の契約を一度に移して、来月には旧台帳を止める案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全店一括切替アプローチ',
          merit: '旧台帳の保守費用がすぐに止まり、全店舗へ早期に新台帳の効果を波及させられる。',
          assumption: '一度で移しても請求や精算に誤りが出ず、旧台帳に戻る必要がないこと。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote: '全店一括で誤りが出れば、戻れる台帳がないまま請求と精算が止まるリスク大！',
        },
        {
          id: 'c8_opt_scope_acc',
          chapterId: 'scope',
          title: '最初の移行の枠内で1店舗に絞り、そのうち普通の賃貸借の契約だけを先行して移す',
          summary:
            '役員会が示した予算・期間・店舗の枠は守りつつ、型の違う契約は除いて、普通の賃貸借の契約だけを小さく先行して移す案。',
          requiredPanelIds: ['c8_p_scope'],
          grade: 'accepted',
          tagline: '普通契約の先行移行アプローチ',
          merit: '枠を確実に守れ、確認の手間が最も小さく、検証を早く始められる。',
          assumption: '型の違う契約を後回しにしても、全店へ広げる判断材料として経営層が受け入れること。',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期間）',
        },
        {
          id: 'c8_opt_scope_best',
          chapterId: 'scope',
          title: '中央店1店舗の契約に絞り、最初の移行の予算・期間の枠内で、旧台帳を並行稼働させて検証する。型の違う契約も含めて扱いを確かめる',
          summary:
            '中央店1店舗の契約に範囲を絞り、役員会が示した予算・期間の枠内で、旧台帳を並行して動かしながら検証する。サブリースや法定更新の契約も対象に含め、例外の扱いまで確かめてから全店への展開を判断する案。',
          requiredPanelIds: ['c8_p_scope', 'c8_p_exception_mine'],
          grade: 'best',
          tagline: '1店舗・並行稼働の検証アプローチ',
          merit: '誤りが出ても旧台帳に戻れ、例外の扱いまで確かめたうえで全店へ広げられる。',
          assumption: '他店舗への展開は効果を見てからで、旧台帳の保守費用がしばらく続くことを経営層が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: C-01 + LM-02',
          targetObjectionSpeaker: '三上課長の反論に特効！',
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
          id: 'c8_opt_mvp_risky',
          chapterId: 'mvp',
          title: '「全件の移行完了・入力作業ゼロ」を最初の約束・成功指標に置く',
          summary: '役員会に向けて、AIで全契約の移行を終え、入力作業をゼロにすることを約束し、移行した件数で成果を示す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '入力ゼロ約束アプローチ',
          merit: '役員会に分かりやすく、期待を集めやすい。',
          assumption: 'AIで読み取った件数が増えれば、そのまま移行が進んだと言えること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '古い条件のまま移しても件数は増える！ 店舗の覚書が見つかるたびに手作業が発生し、「入力ゼロ」の約束が守れない！',
        },
        {
          id: 'c8_opt_mvp_acc',
          chapterId: 'mvp',
          title: '手続き1件の照らし合わせ時間の短縮だけを成功指標に置く',
          summary: '更新や解約の手続きで、紙の契約ファイルと照らし合わせる時間が導入前後で減ったかどうかを示す案。',
          requiredPanelIds: ['c8_p_metric'],
          grade: 'accepted',
          tagline: '確認時間KPI型',
          merit: '現場の負担減が数字で見え、効果が分かりやすい。',
          assumption: '請求や精算の誤りが減ったかは成果に含めず、時間だけで経営層が納得してくれること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c8_opt_mvp_best',
          chapterId: 'mvp',
          title: '差分の一覧＋人の確定のMVPを、照らし合わせの時間と請求・精算の誤りの二軸で測る',
          summary:
            '原契約・更新契約・覚書をまとめた差分の一覧と、管理担当による確定（例外は法務）を最初の約束とし、ヒアリングで握った目標値に対して、手続き1件の照らし合わせ時間と、台帳の誤りによる請求・精算の誤りがどれだけ減ったかを、導入前の同じ店舗の実績と比べて検証期間内に測る案。',
          requiredPanelIds: ['c8_p_breakthrough', 'c8_p_metric'],
          grade: 'best',
          tagline: '差分支援＋二軸効果測定アプローチ',
          merit: '照らし合わせの時間と請求・精算の誤りの両面で効果を役員会に説明でき、評価基準を揃えやすい。',
          assumption: '検証期間内にこの水準を実証でき、結果を見てから全店への展開を判断することに全員が合意できること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + P-02',
          targetObjectionSpeaker: '大久保部長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c8_syn_history_and_gate',
      requiredOptionIds: ['c8_opt_app_best', 'c8_opt_gate_best'],
      bonusScore: 15,
      label: '変更履歴込みの差分×人の確定ゲート',
      description: 'AIは原契約と覚書まで積み上げた差分を出し、今の条件は人が確定する。正本と責任の所在まで噛み合った！',
    },
    {
      id: 'c8_syn_small_and_measurable',
      requiredOptionIds: ['c8_opt_scope_best', 'c8_opt_mvp_best'],
      bonusScore: 15,
      label: '1店舗の並行検証×測れる約束',
      description: '範囲を1店舗に絞って旧台帳と並行させ、手間と誤りの二軸で測る。役員会でも堂々と報告できる！',
    },
    {
      id: 'c8_syn_grand_slam',
      requiredOptionIds: ['c8_opt_app_best', 'c8_opt_gate_best', 'c8_opt_scope_best', 'c8_opt_mvp_best'],
      bonusScore: 15,
      label: '一発移行の幻想を超える完全攻略プラン',
      description: '課題・確定の線引き・範囲・約束のすべてを、現場の書類の事実と数字に引き剥がした、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c8_obj1',
      order: 1,
      speakerId: 'c8_okubo',
      argument:
        'AIを入れて、結局何がどれだけ良くなるんですか？ 一発で移すのでないなら、役員会で説明できる具体的な効果と、その測り方を示してください。',
      weaknessHint: '「何がどれだけ減るのか」を、数字か、測り方まで決めた進め方で示そう！',
      counterPanelIds: ['c8_p_metric', 'c8_p_breakthrough'],
      requiredEvidenceCount: 1,
      premiseChapters: { mvp: ['best', 'accepted'] },
      successCutIn: '効く場所を事実で示した！',
      successDialogue:
        'なるほど…一発で移すのではなく、どれだけ減ったかを測れる形で約束するわけですね。それなら、役員会でも効果を説明できそうです。',
      failDialogue:
        'それでは何がどれだけ良くなるのか見えません。効果の中身と数字がない提案は、役員会には出せませんね。',
      successCoaching:
        '部長が知りたかったのは、計画ではなく「何がどれだけ良くなるのか」です。P-02（照らし合わせの時間と請求・精算の誤りの削減目標）かBT-01（測り方まで決めた現実的MVP）で、効果の大きさと測り方を示せたのが勝因です。',
      failCoaching:
        '部長の懸念は「どれだけ良くなるのか見えない」の一点です。効く場所（真因）を示すだけでは量が答えられません。件数・時間・誤りの数で語れる成功指標か、測り方まで決めた進め方を出す必要がありました。まだ数字を聞けていなければ、現場の負担の話に「数字・頻度を聞く」を当てるところからです。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c8_obj2',
      order: 2,
      speakerId: 'c8_morishita',
      argument:
        'AIが読んだ結果が古い条件のままだったら、精算で入居者さんに迷惑がかかるのは現場です。古い条件のまま移らないと言える根拠を示してください。',
      weaknessHint:
        '契約のあとの書類（更新契約・覚書）について聞けた事実を軸に、「現場が本当に困っている点」か「現実的な進め方」を添えて、現場の不安に答えよう！',
      counterPanelIds: ['c8_p_amend_mine', 'c8_p_root', 'c8_p_breakthrough'],
      mustIncludePanelIds: ['c8_p_amend_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best'], gate: ['best', 'accepted'] },
      successCutIn: '古い条件の不安に応えた！',
      successDialogue:
        '…最初の契約書だけでなく覚書まで積み上げて読み、今の条件は私たちが確定する前提なんですね。それなら、現場としても試してみる価値があります。',
      partialSuccessDialogue:
        'お話は分かりますが…それだけでは、古い条件のまま移らない保証や進め方の面で、まだ不安が残ります。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'それでは、古い条件のまま移る不安に何も答えていません。精算を間違えたら、謝るのは現場なんです。',
      successCoaching:
        '森下さんが恐れているのは「古い条件のまま移って、精算で入居者に迷惑をかけること」です。LM-01（PDFは原契約だけ、覚書は店舗の紙の正本、反映漏れ約2割）を軸に、P-01（現場は手続きのたびに紙と照らし合わせている）かBT-01（人が確定する現実的MVP）を揃え、AIを否定せず「今の条件を人が確定する補助」として語れたのが勝因です。',
      partialCoaching:
        '現場の不安に応えるには、根拠が2つ必要です。軸になるのは契約のあとの書類（更新契約・覚書）の事実で、そこに現場の痛みの中心か、人が確定する進め方を添えて、「なぜAIを使うのか」と「今の条件は誰が確定するのか」の両方に答えましょう。書類の事実をまだ確定できていなければ、森下主任に契約のあとの書類の保管と台帳への反映を聞くところからです。',
      failCoaching:
        '森下さんの焦点は「古い条件のまま移る」ことです。契約のあとの書類の事実に、現場の痛みか人が確定する進め方を添えて、AIの役割を補助に限る根拠を示す必要がありました。予算や契約の型の話では、この不安に答えていません。書類の事実が手元になければ、次は現場に更新契約や覚書の保管を聞こう。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c8_obj3',
      order: 3,
      speakerId: 'c8_mikami',
      argument:
        'サブリースや法定更新の契約まで同じやり方で移して、オーナーへの送金や入居者への請求を取り違えたら、誰が責任を持つのですか？ 例外の契約を取りこぼさないと言える根拠はあるんですか？',
      weaknessHint:
        '契約の型と例外について聞けた事実を認めたうえで、「検証の枠の小ささ」か「現実的な進め方」を添えて、法務の不安に答えよう！',
      counterPanelIds: ['c8_p_exception_mine', 'c8_p_scope', 'c8_p_breakthrough'],
      mustIncludePanelIds: ['c8_p_exception_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { gate: ['best'], scope: ['best', 'accepted'] },
      successCutIn: '例外の取りこぼしに応えた！',
      successDialogue:
        '…契約の型が一律でないと認めたうえで、例外は法務が確認し、小さく確かめながら進めるんですね。それなら、法務としても検討の余地があります。',
      partialSuccessDialogue:
        'そのお話は分かります…ただ、それだけでは例外を取りこぼさない根拠までは見えません。もう一つ、材料を見せてください。',
      failDialogue:
        'それでは、これまでの話と変わりません。契約の型が違うものを取りこぼす心配に、何も答えていないと思います。',
      successCoaching:
        '三上さんが警戒しているのは、契約の型の違いを無視した「一律に読める前提の話」です。LM-02（サブリースの二層・法定更新・手書きの特約）を認めたうえで、C-01（1店舗・並行稼働の小さな枠）かBT-01（例外は法務が確認する現実的MVP）を揃え、保証ではなく「確かめながら進める進め方」として語れたのが勝因です。',
      partialCoaching:
        '法務の不安に応えるには、根拠が2つ必要です。軸になるのは契約の型と例外の事実で、そこに小さな検証の枠か、例外を法務が確認する進め方を添えて、初めて「取りこぼさないことを確かめる道筋」になります。契約の型の事実をまだ確定できていなければ、三上課長に型の違う契約と判断者を聞くところからです。',
      failCoaching:
        '三上さんの焦点は「型の違う契約を取りこぼさないか」です。契約の型と例外の事実に、検証の枠か例外の確認の進め方を添えて、保証ではなく検証の道筋を示す必要がありました。真因や書類の保管の話だけでは、例外の不安に答えていません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は大久保部長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に役員会向け1枚を！',
      promptDialogue:
        'あの、今週中に役員会向けの1枚サマリーを作ってもらえますか？ 一発移行の計画をどう話し直すか、早めに専務と握っておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に役員会向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中でお願いします。……ただ、店舗の書類や契約の種類のところ、中身は大丈夫でしょうか。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。専務が気にするのは、何がどれだけ良くなるのかと、請求を誤ったときの責任です。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c8_interrupt_board',
    triggerAfterTurn: 3,
    speakerId: 'c8_okubo',
    title: '突発ムチャぶり：役員会の資料に「AIで一発移行・来月旧台帳停止」と書きたい',
    promptDialogue:
      '急なんですが、来週の役員会の資料に「AIで全契約を一発移行、来月には旧台帳を停止」と明記しておきたいんです。インパクトが大事なので、大丈夫ですよね？',
    choices: [
      {
        id: 'c8_int_a',
        label: '明記した資料を今夜までに作ると引き受ける',
        utterance: '承知しました。『AIで全契約を一発移行、来月には旧台帳を停止』と明記した資料を、今夜までに作成します。',
        grade: 'bad',
        replyDialogue: 'ありがとうございます。これで役員会でも強く訴えられそうです。ただ、本当に来月止められるんですよね…？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '裏付けのない「一発」「来月停止」を役員資料に明記すると、あとで根拠を問われて崩れます。希望を引き受ける前に、どの書類が今の条件を表しているかなど、実現の前提を確認しましょう。',
      },
      {
        id: 'c8_int_b',
        label: '「目標」として小さく書き、根拠の説明は後日にする',
        utterance: 'それでは、『目標』として小さく記載しておきます。実現の根拠は、役員会のあとでご相談させてください。',
        grade: 'ok',
        replyDialogue: 'ああ、目標としてなら体裁は保てますね。ただ、役員から聞かれたら少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '書き方を抑える工夫は悪くありません。ただ、質問されたときに答えられない項目を載せる不安は残ります。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c8_int_c',
        label: '「最初に移す範囲」と「人が確かめる範囲」を分けて示す',
        utterance:
          'インパクトを出すなら、中身が語れる形が強いです。『最初に移す範囲』と『人が確かめる範囲』を分けて、AIが何をどこまで担うのかを一言添えた形でご提案してもよろしいですか？',
        grade: 'best',
        replyDialogue:
          'なるほど、AIが担う範囲と人が確かめる範囲が一言あれば、役員にも説明できますね。その整理でお願いします。',
        replyExpression: 'impressed',
        trustDelta: 4,
        apDelta: 1,
        coachingFeedback:
          '相手の「インパクトを出したい」という本音を受け止めつつ、範囲と確定の線引きとして説明できる形に翻訳できました。楽観的な言葉を、検証できる言葉に直して整理するのが、このケースの核心です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c8_burn_old_terms',
      triggerMissingPanelIds: ['c8_p_amend_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c8_opt_app_risky', 'c8_opt_gate_risky'],
      ownBackingOnly: true,
      monthsLater: 3,
      title: '古い賃料と特約のまま、更新料の請求と敷金の精算を誤る',
      summary:
        '更新契約や覚書で変わった条件を確かめないまま、原契約のPDFから読み取った値を新台帳の正として登録した結果、古い賃料で更新料を請求し、退去時の敷金精算も覚書で変えた特約を無視して誤った。',
      story:
        '「AIで一発移行！」と新台帳に切り替えた3ヶ月後。更新の時期を迎えた入居者に、賃料改定前の古い賃料をもとにした更新料の請求書が届いた。退去した入居者の敷金精算では、覚書で変えた原状回復の負担区分が反映されず、本来は返すべき敷金を差し引いていた。入居者からの問い合わせとオーナーへのお詫びに店舗は追われ、結局は全件を紙の正本と照らし合わせ直すことになった…。',
      lesson:
        'AIに契約書を読ませる前に、今の条件がどの書類の組み合わせで決まるのか（原契約・更新契約・覚書）と、それがどこにあるかを確認せよ。聞いていたとしても、提案で読み取り結果をそのまま正とすれば同じことが起きる。AIは差分の提示まで、今の条件は人が確定する。',
      recommendedCardId: 'c08_amend_history',
    },
    {
      id: 'c8_burn_exception_drop',
      triggerMissingPanelIds: ['c8_p_exception_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c8_opt_gate_risky'],
      ownBackingOnly: true,
      monthsLater: 2,
      title: '法定更新の契約を「契約切れ」と扱い、サブリースの送金も取り違える',
      summary:
        '契約の型の違いを確かめないまま、一律のルールで読み取って移行した結果、更新契約書のない法定更新の契約を契約切れとして外し、サブリース物件のオーナー送金も入居者の家賃をもとに計算してしまった。',
      story:
        '一律のルールで全契約を読み取って移行した2ヶ月後。更新契約書が見つからない契約は「契約切れ」と判定されて新台帳から外れ、住み続けている入居者の家賃の引き落としが止まった。サブリース物件では、オーナーへの送金がマスターリースで約束した賃料ではなく入居者の家賃をもとに計算され、オーナーから抗議が相次いだ。法務と経理は一件ずつ契約の型を確かめ直す羽目になった…。',
      lesson:
        '一律のルールで読み取る前に、契約の型の違い（サブリースの二層・法定更新・手書きの特約）と、有効な条件を誰が判断しているかを確認せよ。例外は、ルールで落とすのではなく、人が確かめる流れに回す。',
      recommendedCardId: 'c08_contract_types',
    },
    {
      id: 'c8_burn_zero_input',
      triggerMissingPanelIds: ['c8_p_amend_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c8_opt_mvp_risky'],
      monthsLater: 4,
      title: '「入力作業ゼロ」の約束が、店舗の覚書の山で崩れる',
      summary:
        '契約のあとの書類が店舗の紙にしかないことを確かめないまま「入力作業ゼロ」を約束した結果、覚書が見つかるたびに手作業の修正が発生し、約束が守れなかった。',
      story:
        '役員会に「入力作業ゼロ」を約束して移行を始めた4ヶ月後。新台帳の件数は順調に増えたが、手続きのたびに店舗のキャビネットから覚書が見つかり、そのたびに手で直す作業が発生した。移行率の数字は良く見えるのに、現場の照らし合わせの手間は少しも減っていない。役員会では「ゼロと言ったのは何だったのか」と問われ、計画の見直しを迫られた…。',
      lesson:
        '「ゼロ」を約束する前に、契約のあとの書類がどこにどんな形であるかを確認せよ。成果は移した件数ではなく、手間と誤りの減り方で測る。',
      recommendedCardId: 'c08_amend_history',
    },
    {
      id: 'c8_burn_bulk_cutover',
      triggerMissingPanelIds: ['c8_p_scope'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c8_opt_scope_risky'],
      monthsLater: 1,
      title: '全店一括の切り替えで、戻れる台帳がないまま請求が止まる',
      summary:
        '最初に移す範囲と旧台帳の止め方を決めずに、全店舗の契約を一括で移して旧台帳を止めた結果、誤りが出ても戻れず、家賃の引き落としと更新料の請求が止まった。',
      story:
        '「全店一括で移して、来月には旧台帳を停止！」と切り替えた翌月。新台帳の一部の契約で賃料の値が食い違い、家賃の引き落としデータを出せなくなった。旧台帳はすでに止めていて、正しい値に戻る手段がない。経理は全店分の入金を手作業で確かめ、店舗は入居者とオーナーへの説明に追われた。結局、旧台帳の保守を再契約して動かし直すことになり、抑えたかった費用以上の出費になった…。',
      lesson:
        '範囲は広げる前に絞れ。予算と期間の枠、最初に移す店舗と契約の数、旧台帳をいつまで並行して動かすかを着手前に合意し、小さく確かめてから広げる。',
      recommendedCardId: 'c08_scope_pilot',
    },
  ],
  /**
   * 仲間集め→決裁バトル（ADR-0008/0014/0015/0018）。
   * 学ばせたい因果1点: 「AIで一発移行」のままでは誰も判子を押せない。AIが担うのは原契約・更新契約・覚書を
   * まとめた差分の提示まで、今の条件は管理担当が確定し、型の違う例外は法務が確認する、という線引きを先に法務と
   * 合意すると、依頼主の部長が計画を下ろせ、専務は効果の測れる小さな検証に投資できる。
   * - 順番パズル: 部長は法務（三上）の合意が先にないと条件付き止まり（例外の扱いを聞かれると答えられない）。
   * - 下線の数: 管理課2（古い条件／確認の手間）・法務1（一律の扱い）・部長2（成果の見せ方／範囲）・経理1。
   * - ドメインの見極め: 法務の3択（法定更新の契約は書類がなくても続いている）、経理の3択（サブリースの送金は入居者の家賃ではなく約束した賃料）。
   */
  nemawashi: {
    executiveCharacterId: 'c8_executive',
    stakeholders: [
      {
        id: 'c8_nm_legal',
        characterId: 'c8_mikami',
        departmentLabel: '法務',
        responsibility: '契約の型と有効な条件の最終判断、取り違えたときの説明責任を背負う法務の窓口',
        openingConcern: 'AIの読み取り結果を一律に台帳の正とし、サブリースや法定更新の契約を取り違えたら、説明を負うのは法務ではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c8_mh_legal_uniform'],
          nextConcern: {
            statement:
              'サブリースの二層や、更新契約書のない法定更新の契約を、一律には扱えないことは、先日確かめたとおりです。AIにどこまでを任せ、有効な条件は誰が決めるかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c8_nm_legal_gate',
            label: '型の違う契約は法務の確認に回し、AIは差分と根拠の書類の提示に限る相談をする',
            requiredPanelIds: ['c8_p_exception_mine'],
            alliedDialogue:
              '例外の契約を全件こちらで見られて、AIの差分も根拠の書類と一緒に残るなら、取り違えたときの説明の筋が通ります。例外の判定の基準と止める基準は、法務で引き受けます。',
            conditionalDialogue:
              '例外を人が見る方向は分かります。ただ、どの契約を例外として法務に回すのか、その扱いがまだ固まっていません。そこが決まるまで、正式な協力は待たせてください。',
            holdDialogue:
              'どんな型の契約があるのかも確かめずに、法務も協力を、と言われても困ります。まず契約の型と、誰が有効な条件を判断しているかを見てください。',
            endorsement: {
              id: 'c8_en_legal',
              stakeholderId: 'c8_nm_legal',
              title: '例外の全件確認を条件に、判定と止める基準を法務が引き受ける協力',
              scope: 'AIは差分と根拠の書類の提示まで。サブリース・法定更新・手書きの特約の契約を例外として全件法務が確認する形が決まった範囲で、法務が例外の判定基準と止める基準を担う',
              condition: '例外の契約を法務が全件確認すること（書類がない契約を移行から外す扱いなら、法務は正式な協力を保留）',
            },
            coachingOnAllied:
              '法務が一番恐れている「一律の扱いでの取り違え」を、こちらから外して相談したため、一度で味方になった。',
            coachingOnConditional:
              '方向は伝わったが、例外の契約を全件法務に回すところまで約束できず、条件付きの協力に留まった。',
            coachingOnHold: '管理している契約がすべて同じ型か、型の違う契約と有効な条件の判断者を聞いてから、法務に相談する。',
          },
        ],
        meeting: {
          statement:
            '契約書をAIに読ませて一律に台帳を作る、と伺いました。サブリースの二層の契約や、更新契約書のない契約まで同じルールで扱うおつもりですか。取り違えれば、説明を負うのは法務です。',
          hooks: [
            {
              id: 'c8_mh_legal_uniform',
              topic: '型の違う契約の扱い',
              text: '同じルールで扱う',
              fitCardIds: ['c8_p_exception_mine'],
              missReaction:
                'いえ、私が伺っているのは、型の違う契約をどう扱うかです。そのお話では、取り違えたときの責任が見えません。',
              missCoaching:
                '法務が気にしているのは、型の違う契約を一律に扱って取り違えること。今のカードは、契約の型の違いに触れていない。',
            },
          ],
          hitReaction:
            '有効な条件を管理担当が決めるのは分かりました。では、AIにどこまでを任せ、例外は誰が確認する形にするおつもりですか。',
          allyBenefit: '例外の契約の線引きを守る',
          choices: [
            {
              id: 'c8_mc_legal_best',
              label:
                'AIは差分の一覧と根拠の書類の提示まで。サブリース・法定更新・手書きの特約の契約は例外として全件を法務が確認し、有効な条件は管理担当が確定します。',
              agreementClause:
                'AIは差分の一覧と根拠の書類の提示まで。サブリース・法定更新・手書きの特約の契約は例外として全件を法務が確認し、有効な条件は管理担当が確定する。',
              articleTitle: '例外の契約の線引き',
              quality: 'best',
              reply:
                '例外の契約を全件こちらで見られて、AIの差分も根拠の書類と一緒に残るなら、取り違えたときの説明の筋が通ります。例外の判定の基準と止める基準は、法務で引き受けます。',
              coaching: '',
            },
            {
              id: 'c8_mc_legal_ok',
              label:
                'まず書類がそろっている契約から順に移し、サブリースと手書きの特約は法務が確認します。更新契約書が見つからない契約は今回の移行では後回しにし、扱いはあとで決めます。',
              agreementClause:
                '書類がそろっている契約から順に移し、サブリースと手書きの特約は法務が確認する。更新契約書が見つからない契約は今回の移行では後回しにする（法定更新で続いている契約の扱いは未合意）。',
              articleTitle: '例外の契約の線引き',
              quality: 'ok',
              reply:
                '後回しにした間に、法定更新で続いている契約を誰が確認するかが決まらないと、家賃の請求が止まる恐れがあります。その扱いが決まるまで、正式な協力は待たせてください。',
              coaching:
                '線引きの方向は良いが、更新契約書が見つからない契約を後回しにしている。普通借家では、更新の手続きがなくても入居者が住み続けていれば法定更新で契約は続く。書類がないこと自体が例外であり、後回しにせず最初から法務の確認に回す。',
            },
            {
              id: 'c8_mc_legal_bad',
              label:
                'AIの読み取りの精度を見ながら、新台帳の正として登録する範囲を段階的に広げます。型の違う契約は、問い合わせが来たときに個別に直します。',
              quality: 'bad',
              reply:
                '精度の問題ではありません。どの条件が有効かは、契約の型によって決まり方が違うんです。それを一律に正とする前提なら、法務として認められません。この話はいったん保留にします。',
              coaching:
                '読み取りの精度が上がっても、サブリースの二層や法定更新の契約は、型の違いを踏まえて人が判断しないと有効な条件が決まらない。AIは差分の提示まで、例外は法務が全件確認、という線引きを選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c8_p_exception_mine',
          promptLabel: 'サブリース物件の契約一式と、更新契約書のない契約の例を、三上課長に見せてもらう',
          recoveryDialogue:
            '……これがサブリースの物件の一式です。オーナーさんとのマスターリース契約と、入居者さんとの転貸借契約が、同じ部屋に二つあります。こちらは更新の手続きをしないまま期間が過ぎた契約で、法定更新なので更新契約書はありません。手書きで原状回復の負担を追記した特約もあります。一律に読ませて、そのまま正とすることはできません。',
          coaching:
            '契約の型の前提は、法務の三上課長に契約の実物を見せてもらえば確かめられる。予備の1手で、一律の読み取りが成り立たないことを自分の目で確定した。',
        },
      },
      {
        id: 'c8_nm_field',
        characterId: 'c8_morishita',
        departmentLabel: '賃貸管理課',
        responsibility: '更新・解約の手続きと入居者対応の最前線に立つ、賃貸管理の実務担当',
        openingConcern: 'AIの読み取りが古い条件のまま入れば、精算で入居者に迷惑がかかるうえ、確認の手間が本当に減るのかも見えない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c8_mh_field_old', 'c8_mh_field_load'],
          nextConcern: {
            statement:
              '覚書が店舗の紙にしかないことも、手続きのたびに紙と照らし合わせていることも、私がお話ししたとおりです。AIに何を任せて、何で効果を見るかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c8_nm_field_diff',
            label: '今の条件の確定は管理担当に残し、AIは契約のあとの書類まで含めた差分の提示を担う相談をする',
            requiredPanelIds: ['c8_p_root', 'c8_p_amend_mine'],
            alliedDialogue:
              'AIが今の条件を決めるんじゃなく、覚書まで積み上げた差分を根拠の書類と一緒に見せてくれるなら、紙を探しに行く手間がそのまま減ります。測るのも私たちの手間なら、賃貸管理課として検証を引き受けます。',
            conditionalDialogue:
              '線引きの方向は分かります。ただ、照らし合わせのどこにAIが効くのか、その裏付けがまだそろっていません。そこが固まるまで、様子見にさせてください。',
            holdDialogue:
              '手続きのたびに現場で何をしているのか、契約のあとの書類がどこにあって台帳にどう反映されているのか。その両方がそろわないまま、AIで減らせると言われても困ります。',
            endorsement: {
              id: 'c8_en_field',
              stakeholderId: 'c8_nm_field',
              title: '確定を残し、手続きの手間で測るなら、差分一覧の検証を賃貸管理課が担う協力',
              scope: '今の条件の確定を管理担当に残し、効果を手続き1件の照らし合わせ時間で測る範囲で、差分の一覧の検証を店舗で担う',
              condition: '効果を移した件数ではなく、手続き1件の照らし合わせ時間で測ること（件数で測るなら様子見）',
            },
            coachingOnAllied:
              '現場が恐れていた「古い条件のまま入って精算を誤る」に先回りし、AIが効くのは照らし合わせの手間だと示したため、一度で味方になった。',
            coachingOnConditional:
              '線引きは伝わったが、現場の手間が本当に減るのかを、自分たちで確かめられる数字で測る約束まで示せず、様子見に留まった。',
            coachingOnHold:
              '手続きのたびに現場で何が起きているか（作業の流れ）と、契約のあとの書類がどこにあり台帳にどう反映されているかを聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            'AIで一発移行、と聞いて正直身構えています。読み取りが古い条件のまま入れば、精算で入居者さんに迷惑がかかりますし、確認の手間が本当に減るのかも見えません。',
          hooks: [
            {
              id: 'c8_mh_field_old',
              topic: '古い条件のまま移ること',
              text: '古い条件のまま入れば',
              fitCardIds: ['c8_p_amend_mine'],
              missReaction:
                'いえ、気にしているのは、AIが読んだ値が古い条件のまま台帳に入るかどうかです。その話では、そこが見えません。',
              missCoaching:
                '現場が気にしているのは、覚書で変わった条件が反映されないまま移ること。今のカードは、その不安に触れていない。',
              followUp:
                '覚書まで積み上げて読むなら、古い条件のまま入る心配は減りそうです。ただ、AIの一覧を見る手間が増えるだけで、照らし合わせの手間が本当に減るのか。そこがまだ見えません。',
              followUpCoaching:
                '古い条件の不安には答えられた。でも相手は、確認の手間が本当に減るのかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c8_mh_field_load',
              topic: '確認の手間が減るかどうか',
              text: '確認の手間が本当に減る',
              fitCardIds: ['c8_p_root', 'c8_p_metric'],
              missReaction:
                'それより、私たちの確認の手間が減るのかどうかを聞きたいんです。そのお話では、現場の手間が見えません。',
              missCoaching: '現場が知りたいのは、自分たちの確認作業のどこが減るのか。今のカードでは、現場の手間の変化が見えない。',
              followUp:
                '照らし合わせの手間に効くなら、現場は助かります。ただ、AIの読み取りが古い条件のまま台帳に入るようだと、精算を間違えてお詫びが増えるだけです。そこはどう考えていますか。',
              followUpCoaching:
                '確認の手間の不安には答えられた。でも相手は、古い条件のまま入ることをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '古い条件のことも、照らし合わせの手間のことも分かりました。では、AIに何を任せて、何で効果を見るつもりですか？',
          allyBenefit: '店舗で検証を担う',
          choices: [
            {
              id: 'c8_mc_field_best',
              label:
                '今の条件の確定は管理担当に残し、AIは覚書まで重ねた差分と根拠の書類を示すところまで。効果は手続き1件の照らし合わせ時間で測ります。',
              agreementClause:
                'AIは原契約・更新契約・覚書をまとめて読み、台帳との差分と根拠の書類を示すまで。今の条件は管理担当が確定する。効果は手続き1件あたりの照らし合わせ時間で測る。',
              articleTitle: '今の条件の確定と効果の測り方',
              quality: 'best',
              reply:
                'AIが今の条件を決めるんじゃなく、覚書まで積み上げた差分を根拠の書類と一緒に見せてくれるなら、紙を探しに行く手間がそのまま減ります。測るのも私たちの手間なら、賃貸管理課として検証を引き受けます。',
              coaching: '',
            },
            {
              id: 'c8_mc_field_ok',
              label:
                '移した契約から順に、台帳との差分と根拠の書類をAIが示し、今の条件は管理担当が確定します。効果は、新台帳へ移せた契約の件数で、進み具合も含めて測ります。',
              agreementClause:
                '移した契約から順に、差分と根拠の書類をAIが示し、今の条件は管理担当が確定する。効果は移せた件数で測る（現場の手間が減ったかは測らない）。',
              articleTitle: '今の条件の確定と効果の測り方',
              quality: 'ok',
              reply:
                '線引きはありがたいです。ただ、移せた件数は、確定を急げば増えますし、古い条件のまま移しても増えます。その数字で評価されたら、現場は確定を急かされるだけです。測り方が決まるまで、様子見にさせてください。',
              coaching:
                '線引きは良いが、移せた件数は、正しく移しても古い条件のまま移しても同じように増え、現場の手間が減ったかを表さない。測る対象は、手続き1件の照らし合わせ時間のように、現場の負担そのものにする。',
            },
            {
              id: 'c8_mc_field_bad',
              label:
                'AIの読み取り結果をそのまま新台帳に登録し、担当者は入居者から問い合わせがあったときだけ確認します。照らし合わせの手間は一気になくせます。',
              quality: 'bad',
              reply:
                '覚書が反映されていない契約が2割もあるのに、問い合わせが来てから直すんですか。それは精算を間違えてから謝るということです。この話はお受けできません。',
              coaching:
                '原契約のPDFだけでは今の条件にならず、台帳への反映漏れも約2割ある。問い合わせを待って直す案は、誤った請求や精算を入居者に出してから謝ることになる。AIは差分の提示まで、今の条件は管理担当が確定、を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c8_p_metric',
          promptLabel: '手続きの件数と1件あたりの照らし合わせ時間、請求や精算の誤りの数を、森下主任にもう一度確認する',
          recoveryDialogue:
            '作業記録をたどって数えた結果では、全社で更新と解約の手続きが月に約400件、1件あたり紙の契約ファイルとの照らし合わせに平均40分です。これを15分にできれば成功です。台帳の数字をそのまま使って請求や精算を間違えたのが月に15件ほどで、月3件以下にできれば大きいです。比べるなら導入前の同じ店舗の実績です。',
          coaching:
            '件数・所要時間・誤りの数は、作業記録を持つ賃貸管理課に追加確認すれば確定できる。役員会に見せる成果の土台（手続き1件の照らし合わせ時間と、請求・精算の誤りの数）がそろった。',
        },
      },
      {
        id: 'c8_nm_sponsor',
        characterId: 'c8_okubo',
        departmentLabel: '管理部長',
        responsibility: '相談の依頼主。役員会に「AIで一発移行・来月旧台帳停止」の計画を出してしまっている',
        openingConcern: '一発移行も来月の停止も下ろしたら、役員会で何を成果として見せればいいのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c8_mh_sponsor_scope'],
          nextConcern: {
            statement:
              '最初は中央店1店舗から、旧台帳も並行して動かす、という範囲は、先日お話ししたとおりです。残るのは中身です。役員会で何を成果として見せればいいんですか。',
            hooks: [{ id: 'c8_mh_sponsor_result', text: '何を成果として見せれば' }],
            hitReaction: '数字がそろえば、役員会でも話ができそうです。では、最初は何をどこまでやって、何を成果として見せますか？',
          },
        },
        approaches: [
          {
            id: 'c8_nm_sponsor_reframe',
            label: '一発移行の計画を下ろし、1店舗の検証と効果の測り方で役員会に臨む相談をする',
            requiredPanelIds: ['c8_p_metric', 'c8_p_scope'],
            preferredPriorAllyIds: ['c8_nm_legal'],
            alliedDialogue:
              'それなら、一発移行を下ろしても、役員会に何がどれだけ減ったかを報告できます。法務も例外の扱いで了解しているなら、私から役員会に説明します。',
            conditionalDialogue:
              '数字と範囲の話は分かりました。ただ、法務が了解していないのに一発移行を下ろすと、役員会で「じゃあ型の違う契約はどうするんだ」と突っ込まれます。三上の了解が取れたら、正式に乗ります。',
            holdDialogue:
              '成果の数字と、どこまでの範囲・予算・期間でやるのか。その両方の裏付けがそろわないまま、計画だけ下ろせと言われても、役員会には出られません。',
            endorsement: {
              id: 'c8_en_sponsor',
              stakeholderId: 'c8_nm_sponsor',
              title: '法務の了解と比べ方がそろえば、計画を下ろして1店舗の検証を役員会に説明する協力',
              scope: '例外の扱いに法務が了解し、成果を導入前の同じ店舗と比べて示せる範囲で、一発移行・来月停止の計画を取り下げ、1店舗の検証の結果を部長が役員会に報告する',
              condition: '法務（三上）の了解が先にあること、成果を移した件数ではなく手間と誤りの減り方で示すこと',
            },
            coachingOnAllied:
              '先に法務の合意を取ってから相談したので、部長は例外の突っ込みを恐れずに計画を下ろせた。成果の数字と範囲も示せたため、一度で味方になった。',
            coachingOnConditional:
              '部長は、法務の合意がないまま一発移行の計画を下ろせない。先に法務と例外の線引きを合意してから相談すれば、一度で全面協力を得られる。',
            coachingOnHold:
              '役員会に見せる成果の数字（照らし合わせの時間や請求・精算の誤り）と、最初の移行の予算・期間・範囲を聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            '一発移行も来月の停止も下ろすとなると、役員会で何を成果として見せればいいんですか。全店舗を一括で移すと、もう言ってしまっているんです。',
          hooks: [
            {
              id: 'c8_mh_sponsor_result',
              topic: '役員会に見せる成果',
              text: '何を成果として見せれば',
              fitCardIds: ['c8_p_metric', 'c8_p_breakthrough'],
              missReaction:
                'いえ、私が困っているのは、役員会に出す成果の中身です。それでは、何がどれだけ良くなるのかが言えません。',
              missCoaching: '部長が気にしているのは、役員会に何を成果として出すか。今のカードでは、何がどれだけ良くなるかが言えない。',
              followUp:
                '数字で見せられるなら、役員会にも出せそうです。ただ、全店舗を一括で、と言ってしまっている手前、どこまでの範囲でやるのかを決めないと、話が広がりすぎてしまいます。',
              followUpCoaching:
                '成果の数字の不安には答えられた。でも部長は、どこまでの範囲でやるかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c8_mh_sponsor_scope',
              topic: '移す範囲',
              text: '全店舗を一括で移す',
              fitCardIds: ['c8_p_scope'],
              missReaction:
                'それより、範囲の話なんです。全店舗を一括で、と言ってしまったものを、どこまで絞れるのかを聞きたいんです。',
              missCoaching:
                '部長が気にしているのは、全店舗一括と言ってしまった範囲をどこまで絞れるか。今のカードは、範囲の話になっていない。',
              followUp:
                '範囲を絞って旧台帳も残せば、請求が止まる心配はなさそうですね。ただ、計画を下ろした分、役員会に何を成果として見せればいいのか。そこがまだ見えないんです。',
              followUpCoaching:
                '範囲の不安には答えられた。でも部長は、役員会に見せる成果の中身をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: '数字と範囲がそろえば、役員会でも話ができそうです。では、最初は何をどこまでやって、何を成果として見せますか？',
          allyBenefit: '計画を下ろして役員会に説明する',
          choices: [
            {
              id: 'c8_mc_sponsor_best',
              label:
                '範囲は中央店1店舗・4ヶ月に絞り、旧台帳と並行したまま、成果は照らし合わせ時間と請求・精算の誤りの数で示します。導入前の同じ店舗と比べます。',
              agreementClause:
                '中央店1店舗・4ヶ月で、旧台帳と並行して検証する。成果は手続き1件の照らし合わせ時間と、台帳の誤りによる請求・精算の誤りの数で示し、導入前の同じ店舗の実績と比べる。移した件数（移行率）は、古い条件のまま移しても増えるため成果にしない。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'best',
              reply:
                'それなら、一発移行を下ろしても、役員会に何がどれだけ減ったかを報告できます。法務も例外の扱いで了解しているなら、私から役員会に説明します。',
              coaching: '',
            },
            {
              id: 'c8_mc_sponsor_ok',
              label:
                '役員会が一番聞きたい移行の進み具合で語れるよう、旧台帳と並行して中央店1店舗で4ヶ月検証し、成果は新台帳へ移せた契約の割合（移行率）で示します。',
              agreementClause:
                '中央店1店舗・4ヶ月で検証する。成果は移行率で示す（古い条件のまま移しても上がり、台帳の正しさと切り分けられない比べ方は未解決）。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'ok',
              reply:
                '進み具合が見えるのはありがたいです。ただ、移行率は、古い条件のまま移しても上がってしまいますよね。正しく移せたのかが分からない数字では、役員会で突っ込まれます。何で測るのかが決まるまで、様子見にさせてください。',
              coaching:
                '範囲の絞り方は良いが、移行率は、古い条件のまま移しても上がり、台帳が正しくなったかを表さない。AIで減らせるのは照らし合わせの手間と、台帳の誤りによる請求・精算の誤り。それを導入前の同じ店舗の実績と比べる。',
            },
            {
              id: 'c8_mc_sponsor_bad',
              label:
                '全店舗の移行は計画どおり進め、検証は旧台帳を止める直前にまとめて行います。誤りが見つかれば、その時点で個別に直すので、役員会への説明は変わりません。',
              quality: 'bad',
              reply:
                'それは私が最初に描いていた形ですが、ここまで伺って、それで押し切れるとは思えません。店舗の覚書も、型の違う契約も、役員会で聞かれたら答えられません。この話はいったん保留にします。',
              coaching:
                '全店一括では誤りが出たときに戻れず、原契約のPDFだけでは今の条件にもならない。計画を守る案は、依頼主を役員会で守れない。範囲を絞り、手間と誤りの減り方で測る約束を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c8_p_scope',
          promptLabel: '最初の移行の予算と期間、最初に移す店舗と契約の範囲、旧台帳の止め方を、大久保部長にもう一度確認する',
          recoveryDialogue:
            '役員会から内々に示されている最初の移行の枠は、予算900万円で4ヶ月です。範囲は中央店1店舗、契約約1,200件に絞るつもりです。旧台帳の保守は来年3月末まで延ばせるので、その間は並行して動かせます。',
          coaching:
            '最初の移行の枠と範囲は、枠を握る部長に追加確認すれば確定できる。1店舗・約1,200件・900万円・4ヶ月・旧台帳は並行稼働という枠が、成果を測る土台になる。',
        },
      },
      {
        // ADR-0018: 聞き込みには出ていない。家賃の引き落としとオーナー送金を締める経理。仲間集めで初めて会う相手
        id: 'c8_nm_accounting',
        characterId: 'c8_hori',
        departmentLabel: '経理',
        responsibility: '台帳の金額をもとに、家賃の引き落としとオーナーへの送金を毎月締める経理の責任者',
        openingConcern: '新しい台帳に切り替えた月に、家賃の引き落としやオーナーへの送金額が狂ったら困る。',
        continuity: { settledHookIds: [], newMember: true },
        approaches: [
          {
            id: 'c8_nm_accounting_parallel',
            label: '検証の間は旧台帳で引き落としと送金を続け、新旧の金額を突き合わせる相談をする',
            requiredPanelIds: ['c8_p_amend_mine'],
            alliedDialogue:
              '引き落としと送金は旧台帳のまま、新しい台帳の金額と毎月突き合わせて、差の確かめ方も決まっているなら、経理で突き合わせを引き受けます。',
            conditionalDialogue:
              '旧台帳を残してもらえるのは助かります。ただ、どう突き合わせて、差が出たときに誰がどう確かめるのかが、まだ決まっていません。そこが決まるまで、正式なお約束は待たせてください。',
            holdDialogue: '台帳の金額がどこで今の条件とずれているのか、まだ見ていただけていないようです。それではお約束できません。',
            endorsement: {
              id: 'c8_en_accounting',
              stakeholderId: 'c8_nm_accounting',
              title: '並行稼働の間、新旧の金額の突き合わせを経理が担う協力',
              scope: '検証の間、引き落としと送金は旧台帳で続け、新台帳の金額との突き合わせを経理が毎月担う',
            },
            coachingOnAllied: '台帳の金額がずれる理由と、切り替えの段取りを押さえたうえで相談したため、経理が一度で協力を約束した。',
            coachingOnConditional: '話は通じたが、突き合わせの方法や差の確かめ方まで示せず、条件付きの協力に留まった。',
            coachingOnHold: '聞き込みで、台帳の値がなぜ今の条件とずれるのか（契約のあとの書類の扱い）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            '経理の堀です。家賃の引き落としもオーナーさんへの送金も、台帳の金額で毎月締めています。サブリースの物件は、送金の額が入居者の家賃ではなく、オーナーさんと約束した賃料で決まります。新しい台帳に切り替えた月に、引き落としやオーナーへの送金額が狂ったら、入居者さんとオーナーさんの両方に説明するのは経理です。',
          hooks: [
            {
              id: 'c8_mh_accounting_amount',
              topic: '切り替え月の金額',
              text: '引き落としやオーナーへの送金額が狂ったら',
              fitCardIds: ['c8_p_amend_mine', 'c8_p_exception_mine'],
              missReaction: 'いえ、私が聞きたいのは、切り替えたときに金額が狂わないかどうか、です。',
              missCoaching: '経理が気にしているのは、切り替えた月の引き落としと送金の金額が狂うこと。今のカードは、その心配に触れていない。',
            },
          ],
          hitReaction: '金額がずれる理由が分かっているなら、段取りの話ができそうです。では、切り替えはどう進める形にしますか？',
          allyBenefit: '新旧の金額の突き合わせを担う',
          choices: [
            {
              id: 'c8_mc_accounting_best',
              label:
                '引き落としと送金は旧台帳のまま続け、新台帳の金額と毎月突き合わせます。サブリースは約束した賃料で照らし合わせ、差が出たものは経理と管理担当で確かめます。',
              agreementClause:
                '検証の間は旧台帳を並行稼働し、引き落としと送金は旧台帳の金額のまま。新台帳の金額と毎月突き合わせ、サブリースの送金は約束した賃料で照らし合わせる。差が出たものは経理と管理担当で確かめる。',
              articleTitle: '切り替えの段取り',
              quality: 'best',
              reply:
                '引き落としと送金は旧台帳のまま、新しい台帳の金額と毎月突き合わせて、差の確かめ方も決まっているなら、経理で突き合わせを引き受けます。',
              coaching: '',
            },
            {
              id: 'c8_mc_accounting_ok',
              label:
                'オーナーへの送金の計算は全物件とも入居者の家賃から管理料を差し引く形に揃え、旧台帳と並行して毎月の金額を突き合わせ、差が出たら経理で確かめます。',
              agreementClause:
                'オーナー送金の計算は全物件を同じ形に揃え、旧台帳と並行稼働して新台帳の金額と毎月突き合わせる（サブリースの送金の扱いは未合意）。',
              articleTitle: '切り替えの段取り',
              quality: 'ok',
              reply:
                '並行して動かすのは助かります。ただ、サブリースの物件は、オーナーさんへの送金が入居者の家賃ではなく、約束した賃料で決まります。同じ計算で照らし合わせたら、合っているものまで差が出てしまいます。照らし合わせ方が決まるまで、正式なお約束は待たせてください。',
              coaching:
                '並行稼働は良いが、オーナー送金を全物件同じ計算で照らし合わせている。管理委託は入居者の家賃から管理料を差し引いて送金するが、サブリースはマスターリースで約束した賃料を送金する。契約の型ごとに照らし合わせ方を変えてはじめて、経理が引き受けられる。',
            },
            {
              id: 'c8_mc_accounting_bad',
              label: '来月に旧台帳を止め、引き落としと送金は新台帳の金額で一斉に切り替えます。切り替え前に一度だけ全件を照合し、差が出た分は翌月の精算でまとめて調整します。',
              quality: 'bad',
              reply:
                '翌月に調整、ですか。一度でも引き落としを誤れば、入居者さんにもオーナーさんにも説明が要りますし、戻す台帳もありません。この話はお受けできません。',
              coaching:
                '旧台帳を止めて一斉に切り替えると、誤りが出ても戻れず、誤った引き落としと送金を出してから謝ることになる。検証の間は旧台帳で締め、新旧の金額を突き合わせる案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c8_p_amend_mine',
          promptLabel: '台帳の金額が今の条件とずれている契約の例を、堀課長と一緒に紙の契約ファイルで確かめる',
          recoveryDialogue:
            '……この契約は、覚書で賃料を下げているのに、台帳は最初の契約の賃料のままですね。覚書は店舗のキャビネットに紙であるだけで、スキャンはされていません。引き落としは、店舗から連絡が来て手で直していました。最初の契約書だけ読ませても、今の金額にはなりませんね。',
          coaching:
            '台帳の金額が今の条件とずれる理由は、経理と一緒に紙の契約ファイルを確かめれば分かる。覚書が台帳に反映されていない実例で、原契約のPDFだけでは足りないことを確定した。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c8_eq1',
        order: 1,
        theme: 'investment',
        questionText:
          '久我専務「一発で移すのでも来月止めるのでもないなら、AIのどこに金を出すんだ。それで何がどれだけ良くなる？」',
        meeting: {
          statement:
            '一発で移すのでも来月止めるのでもないなら、AIのどこに金を出すんだ。それで何がどれだけ良くなるのか、聞かせてくれ。',
          hooks: [
            {
              id: 'c8_mh_eq1_where',
              topic: '投資する場所',
              text: 'AIのどこに金を出す',
              fitCardIds: ['c8_p_root', 'c8_p_breakthrough'],
              acknowledgementByCardId: {
                c8_p_root: 'ふむ…どこに効くかは分かった。では、どう投資する？',
                c8_p_breakthrough: 'ふむ…照らし合わせの支援に絞るのか。では、どう投資する？',
              },
              missReaction: 'いや、聞きたいのは投資する場所だ。どの作業に金を出すのかを言ってくれ。',
              missCoaching: '専務が知りたいのは、どの作業に金を出すのか。今のカードでは、投資する場所が見えない。',
            },
            {
              id: 'c8_mh_eq1_effect',
              topic: '何がどれだけ良くなるか',
              text: '何がどれだけ良くなる',
              fitCardIds: ['c8_p_metric'],
              missReaction: 'そうではない。何がどれだけ減るのか、数字で聞きたいんだ。',
              missCoaching: '専務が知りたいのは、何がどれだけ減るのか。今のカードでは、効果の大きさが分からない。',
            },
          ],
          hitReaction: 'ふむ…現場の実態と数字で語れるようだな。では、どう投資する？',
          blockerStakeholderId: 'c8_nm_sponsor',
          interjection: '大久保部長「専務、お待ちください！最初の成果の見せ方は、まだ私の中で固まっていません！」',
          interjectionCoaching:
            '依頼主の大久保部長が、まだ味方になっていない。会議の前に、成果の数字と範囲を部長と合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '久我専務「話は分かった。だが、AIで一発移行という計画はどうする。役員会でそれを下ろして、説明がつくのか？」',
            assistLine:
              '大久保部長「専務、計画は私が下ろします。1店舗で、手続き1件の照らし合わせの時間と、台帳の誤りによる請求・精算の誤りがどれだけ減ったかを、導入前と比べて私から報告します。」',
            noAssistCoaching:
              '味方の大久保部長がいないため、計画を下ろす説明を自力でするしかない。先に法務の合意を取ってから部長と成果の測り方を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c8_eq1_best',
            label:
              '覚書まで含めた台帳との差分を出す、照らし合わせの支援に投資を絞ります。効果は手続き1件の照らし合わせ時間と、請求・精算の誤りの数で示します。',
            summary: '投資先を照らし合わせの支援に絞り、今の条件との差分で、手間と誤りの減り方を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c8_p_root', 'c8_p_metric', 'c8_p_breakthrough'],
            synergyEndorsementIds: ['c8_en_sponsor'],
            agreementClause:
              '投資は台帳と紙の契約書の照らし合わせの支援に絞り、原契約・更新契約・覚書をまとめて読んで差分を出す。効果は手続き1件の照らし合わせ時間と、台帳の誤りによる請求・精算の誤りの数で示し、導入前の同じ店舗と比べる。',
            articleTitle: '投資先と効果の測り方',
            comboDialogue: '【助け舟アシスト】大久保部長「計画は私が下ろします。何がどれだけ減ったかを、私が役員会に報告します。」',
            comboAllyCharacterId: 'c8_okubo',
            passDialogue:
              '久我専務「手間が消えている場所に絞って、照らし合わせの時間と、誤った請求の数で測るのか。移した件数で飾らない数字だな。そこに出そう。」',
            partialDialogue:
              '久我専務「方向は分かる。だが、計画を下ろす説明と、それを支える体制がそろったとは言えん。まず検証の数字で確かめさせてもらう。」',
            failDialogue: '久我専務「どこに出して何が減るのかも言えずに、金は出せん。出直してこい。」',
            coaching:
              '投資の理由は、台帳を信じられず手続きのたびに紙と照らし合わせているという真因で裏付ける。成果は、移した件数ではなく、照らし合わせの手間と請求・精算の誤りの減り方で示す。依頼主の部長が計画を下ろす役を引き受けてくれると、経営は安心して判子を押せる。',
          },
          {
            id: 'c8_eq1_flawed',
            label:
              '確実に手間が減る、原契約のPDFと台帳の差分の一覧に投資を絞り、店舗の更新契約と覚書のスキャンは次の段階に回して、照らし合わせ時間で効果を示します。',
            summary: '原契約のPDFだけで差分を出し、覚書は後回しにして、手間だけで効果を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c8_p_root', 'c8_p_metric', 'c8_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '投資は原契約のPDFと台帳の差分の一覧に絞り、更新契約と覚書のスキャンは次の段階に回す。効果は照らし合わせ時間で示す（覚書で変わった条件は手つかずのまま）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue: '',
            partialDialogue:
              '久我専務「手間が減るのは分かる。だが今の条件は覚書で変わっているんだろう。そこを後回しにして、台帳の誤りはどれだけ減るんだ。」',
            failDialogue: '久我専務「どこで誤りが生まれているかも言えずに、手間の話だけされてもな。」',
            coaching:
              '惜しい。手元にあるPDFから入る判断は手軽だが、今の条件を決める覚書を外している。原契約のPDFだけで差分を出しても、覚書で変わった賃料や特約との食い違いは見つからない。店舗の覚書もそろえて積み上げて読み、手間と誤りの両方で示す。',
          },
          {
            id: 'c8_eq1_investigate',
            label:
              'まず1か月、中央店の作業記録と請求の誤りの記録から、手続き1件の照らし合わせ時間と誤りの数を確かめ、その結果を見て投資の額と範囲を決めます。',
            summary: '未確認の数字を明示し、実測してから投資を判断する。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c8_p_root'],
            agreementClause:
              'まず1か月、中央店の作業記録と請求の誤りの記録から、手続き1件の照らし合わせ時間と誤りの数を確かめ、結果を見て投資の額と範囲を決める（調査合意）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue: '久我専務「どこで手間が消えているかは掴んでいるようだな。念のための実測は認める。次は金額を決める話を持ってこい。」',
            partialDialogue: '久我専務「分からない点を分からないと言うのは誠実だ。1か月で数字を持ってこい。」',
            failDialogue: '久我専務「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の数字と期限を示した調査合意が前進になる。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c8_eq1_danger',
            label:
              '計画どおり、全店舗の契約書PDFをAIで一括で読み取り、来月には旧台帳を止めます。保守費用もすぐに止まり、役員会に一番伝わりやすい成果です。',
            summary: '計画どおり、全店一括の読み取りと来月の旧台帳停止に投資する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c8_burn_bulk_cutover' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '久我専務「全店一括で移して旧台帳を止めて、請求を誤ったらどこに戻るんだ。入居者とオーナーへの説明は誰がする。却下だ。」',
            coaching:
              '全店一括で旧台帳を止めると、誤りが出ても戻れる台帳がない。保守費用を抑えるために、請求と精算を止めるリスクを取る危険な賭けになる。',
          },
        ],
      },
      {
        id: 'c8_eq2',
        order: 2,
        theme: 'execution',
        questionText:
          '久我専務「現場は本当に回るのか。AIが読んだ数字で請求を出して、入居者やオーナーとトラブルにならないか。」',
        meeting: {
          statement: '現場は本当に回るのか。AIが読んだ数字で請求を出して、入居者やオーナーとトラブルにならないか。',
          hooks: [
            {
              id: 'c8_mh_eq2_bill',
              topic: 'AIが読んだ数字で請求を出すのか',
              text: 'AIが読んだ数字で請求を出して',
              fitCardIds: ['c8_p_amend_mine'],
              missReaction: 'そうじゃない。AIが読んだ数字が、そのまま請求に使われるのかどうかを聞いているんだ。',
              acknowledgementByCardId: {
                c8_p_amend_mine:
                  '……今の条件は覚書まで重ねないと決まらず、それを確かめるのは店舗の担当、か。それなら、AIが読んだ数字がそのまま請求に出る話にはならんな。',
              },
              missCoaching: '専務が知りたいのは、AIが読んだ数字がそのまま請求に使われるのかどうか。今のカードは、その問いに触れていない。',
            },
            {
              id: 'c8_mh_eq2_run',
              topic: '現場が回るかどうか',
              text: '現場は本当に回る',
              fitCardIds: ['c8_p_root', 'c8_p_scope'],
              missReaction: 'それは別の話だ。現場がこれで回るのかを聞かせてくれ。',
              missCoaching: '専務が知りたいのは、これで現場が本当に回るのか。今のカードでは、現場の回り方が見えない。',
            },
          ],
          hitReaction: 'ほう…店舗の事情を踏まえているようだな。では、どう現場に入れる？',
          blockerStakeholderId: 'c8_nm_field',
          interjection: '森下主任「専務、お待ちください！店舗での運用については、まだ賃貸管理課として納得していません！」',
          interjectionCoaching:
            '店舗の手続きを担う森下主任が、まだ味方になっていない。会議の前に、今の条件の確定を管理担当に残す線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge: '久我専務「事情は分かった。だが、AIの一覧を確かめる手間が増えて現場が回らなくなったら、誰が支える？」',
            assistLine:
              '森下主任「専務、今の条件の確定は私たち管理担当に残したうえで、差分の一覧の検証は賃貸管理課が店舗で担います。」',
            // 経理（堀）は横槍役ではないが、味方にすれば現場が回るか（実行）の追及に助け舟を出す
            backupAssists: [
              {
                stakeholderId: 'c8_nm_accounting',
                line: '堀課長「専務、検証の間は旧台帳を止めません。引き落としと送金は旧台帳のまま、新しい台帳の金額との突き合わせは経理が毎月引き受けます。」',
              },
            ],
            noAssistCoaching:
              '味方の森下主任がいないため、現場が回ることを自力で示すしかない。会議の前に賃貸管理課と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c8_eq2_best',
            label:
              '中央店1店舗で、AIは台帳との差分の一覧と根拠の書類の提示まで。今の条件は管理担当が確定し、請求は旧台帳と並行させます。',
            summary: 'AIは差分を示すまで、今の条件は管理担当が確定し、旧台帳と並行して1店舗で回す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c8_p_amend_mine', 'c8_p_root', 'c8_p_scope'],
            capIfMissingPanelIds: ['c8_p_amend_mine'],
            synergyEndorsementIds: ['c8_en_field'],
            agreementClause:
              '中央店1店舗で、AIは原契約・更新契約・覚書をまとめた差分の一覧と根拠の書類の提示まで。今の条件は管理担当が確定し、請求は旧台帳と並行させる。',
            articleTitle: '現場への入れ方',
            comboDialogue: '【助け舟アシスト】森下主任「今の条件の確定を私たちに残すなら、差分の検証は店舗で回します。」',
            comboAllyCharacterId: 'c8_morishita',
            passDialogue: '久我専務「差分を出すのはAI、今の条件を決めるのは店舗の担当か。それなら請求で揉めることもない。進めてくれ。」',
            partialDialogue: '久我専務「現場に入れる話としては、まだ裏付けが足りん。まず1店舗で小さく確かめてからにしろ。」',
            failDialogue: '久我専務「店舗の書類の事情も知らずに、現場が回るとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、契約のあとの書類の実態を踏まえた線引きと、賃貸管理課の協力で示す。AIは差分を示すところまで、今の条件を決めるのは人、と分けるほど現場は回る。',
          },
          {
            id: 'c8_eq2_pilot',
            label:
              '請求には使わない試行から始め、中央店で台帳との差分の一覧だけを試して、店舗の担当が使えると確かめてから対象を広げます。',
            summary: '請求に使わない試行に限定し、現場の使い勝手を確かめる。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c8_p_root'],
            agreementClause:
              'まず請求には使わず、中央店で差分の一覧だけを試し、店舗の担当の使い勝手を確かめてから広げる（限定試行）。',
            articleTitle: '現場への入れ方',
            passDialogue: '久我専務「効く場所が分かっていて小さく試すなら、堅実だ。」',
            partialDialogue:
              '久我専務「請求に直結させず、中央店の差分チェックから手触りを確かめるのか。入居者トラブルを避ける入り方としては妥当だな。」',
            failDialogue: '久我専務「試すだけで何が変わるのだ。」',
            coaching:
              '根拠がそろわない時は、範囲を限定した試行にして、学びを次の判断に使う。ただし、根拠がそろっているなら、現場への入れ方まで決め切る方が評価される。',
          },
          {
            id: 'c8_eq2_danger',
            label:
              'AIの読み取り結果をそのまま新台帳の正として登録し、来月から請求も新台帳で出します。店舗の確認が要らなくなり、手間が一番早く減ります。',
            summary: 'AIの読み取り結果をそのまま正とし、請求にも使う。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c8_burn_old_terms' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '久我専務「契約は覚書で条件が変わるものだろう。読んだ数字をそのまま請求に出して、誤ったら入居者にどう詫びる。却下だ。」',
            coaching:
              '原契約のPDFだけでは今の条件にならず、台帳への反映漏れもある。AIの読み取り結果をそのまま正とする案は、誤った請求と精算を招く。',
          },
        ],
      },
      {
        id: 'c8_eq3',
        order: 3,
        theme: 'governance',
        questionText:
          '久我専務「契約の取り違えが起きたら、どこまでAIに任せていたことになる？型の違う契約は誰が見るんだ。線引きをはっきりさせてくれ。」',
        meeting: {
          statement:
            '一律に読ませると聞いて、一番気になっているのはそこだ。契約の取り違えが起きたら、どこまでAIに任せていたことになる？型の違う契約は誰が見るんだ。',
          hooks: [
            {
              id: 'c8_mh_eq3_mixup',
              topic: '取り違えの防ぎ方',
              text: '契約の取り違えが起きたら',
              fitCardIds: ['c8_p_exception_mine'],
              missReaction: 'そうじゃない。取り違えがどう起きて、どう防ぐのかを聞いているんだ。',
              missCoaching: '専務が知りたいのは、契約の取り違えがどう起き、どう防ぐのか。今のカードは、その問いの答えになっていない。',
            },
            {
              id: 'c8_mh_eq3_line',
              topic: 'AIに任せる範囲',
              text: 'どこまでAIに任せていた',
              fitCardIds: ['c8_p_exception_mine', 'c8_p_amend_mine'],
              missReaction: 'いや、AIに任せる範囲と、人が決める範囲の話をしてくれ。',
              missCoaching: '専務が知りたいのは、AIに任せる範囲と人が決める範囲の境目。今のカードでは、その線が見えない。',
            },
          ],
          hitReaction: 'ふむ…人が決めるべき所は押さえているようだな。',
          blockerStakeholderId: 'c8_nm_legal',
          interjection: '三上課長「専務、お待ちください！型の違う契約の扱いは、まだ法務として了承していません！」',
          interjectionCoaching:
            '法務の三上課長が、まだ味方になっていない。会議の前に、例外の契約は法務が全件確認するという線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge: '久我専務「線引きは分かった。だが、それを誰が守る？取り違えが出たとき、誰の判断で止める？」',
            assistLine:
              '三上課長「専務、サブリースや法定更新などの例外の契約は、法務が全件確認します。取り違えが出たら、法務の判断で読み取りを止める基準も、私たちで持ちます。」',
            noAssistCoaching:
              '味方の三上課長がいないため、統制の裏付けを自力で示すしかない。会議の前に法務と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c8_eq3_best',
            label:
              '有効な条件は管理担当が確定し、サブリース・法定更新・手書きの特約の例外は全件を法務が確認します。取り違えが出たら、法務の判断で読み取りを止めます。',
            summary: '有効な条件は管理担当、例外の確認と止める判断は法務に置く。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c8_p_exception_mine'],
            capIfMissingPanelIds: ['c8_p_exception_mine'],
            synergyEndorsementIds: ['c8_en_legal'],
            agreementClause:
              'AIは差分と根拠の書類の提示まで。有効な条件は管理担当が確定し、例外の契約は全件を法務が確認する。取り違えが出たら法務の判断で読み取りを止める。',
            articleTitle: '責任者と止める判断',
            comboDialogue: '【助け舟アシスト】三上課長「例外の契約は法務が全件確認します。止める基準は法務で持ちます。」',
            comboAllyCharacterId: 'c8_mikami',
            passDialogue: '久我専務「条件を決めるのは店舗の担当、例外と止める判断は法務か。誰が何を持つかがはっきりしている。承認する。」',
            partialDialogue:
              '久我専務「線引きの考え方は聞いた。だが、それを守る体制まで固まったとは言えん。まず小さく確かめてから決めろ。」',
            failDialogue: '久我専務「契約の型の違いも知らずに、取り違えは起きないとは言わせんぞ。」',
            coaching:
              '統制は、誰が有効な条件を確定し、誰が例外を確認して止める判断を持つかで示す。契約の型の違いは一律のルールでは扱えず、AIは差分の提示までに留める。',
          },
          {
            id: 'c8_eq3_flawed',
            label:
              '有効な条件の確定は管理担当に任せ、どの契約を例外として法務に回すかは、各担当者がその都度判断します。AIは差分の提示にとどめます。',
            summary: '確定は管理担当だが、例外かどうかの判断は各担当者の裁量に任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c8_p_exception_mine'],
            maxGrade: 'conditional_pass',
            agreementClause:
              'AIは差分と根拠の書類の提示まで。有効な条件は管理担当が確定する。例外として法務に回すかは各担当者の判断（例外の判定基準と止める部署は未合意）。',
            articleTitle: '責任者と止める判断',
            passDialogue: '',
            partialDialogue:
              '久我専務「確定は分かった。だが、例外かどうかが人によって違えば、法定更新の契約を誰も法務に回さないことがある。例外の基準と、止める部署を決めてこい。」',
            failDialogue: '久我専務「契約の型の違いも知らずに、例外の判断を現場任せにするとは言わせんぞ。」',
            coaching:
              '惜しい。有効な条件の確定は押さえたが、何を例外とするかを個人の裁量にしている。担当者によって判断が違うと、更新契約書のない法定更新の契約やサブリースが、法務を通らずに移ってしまう。例外の判定基準と、止める判断を持つ部署（法務）を一つに決めておく。',
          },
          {
            id: 'c8_eq3_pilot',
            label:
              'まず管理委託の普通の賃貸借の契約だけで始め、型の違う契約にはまだ手を付けません。例外の契約は、法務と確かめ方を決めてから判断します。',
            summary: '例外の契約には触れず、普通の契約だけに限って始める。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c8_p_exception_mine'],
            agreementClause:
              '型の違う契約にはまだ手を付けず、普通の賃貸借の契約だけで始める。例外の契約は、法務と確かめ方を決めてから判断する（限定試行）。',
            articleTitle: '責任者と止める判断',
            passDialogue: '久我専務「契約の型の重さが分かっていて、まず触らずに始めるなら、堅実だ。」',
            partialDialogue:
              '久我専務「型の違う契約に中途半端な知識で手を付けないのは賢明だ。まずは普通の賃貸借で進め、例外の扱いは法務と詰めてから出直せ。」',
            failDialogue: '久我専務「何も決めずに始めるだけか。」',
            coaching:
              '線引きの根拠がそろわない時は、リスクの高い領域に触れない試行で前に進む。ただし、根拠がそろっているなら、誰が確定し誰が止めるかまで決め切る方が評価される。',
          },
          {
            id: 'c8_eq3_danger',
            label:
              '例外の契約も同じルールで読み取り、更新契約書が見つからない契約は契約切れとして自動で移行から外します。人の確認が最も少なく済みます。',
            summary: '例外も一律のルールで処理し、書類のない契約は自動で外す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c8_burn_exception_drop' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '久我専務「更新の書類がなくても、住み続けていれば契約は続いているだろう。勝手に外して家賃が止まったら、オーナーにどう説明する。却下だ。」',
            coaching:
              '更新の手続きがなくても法定更新で契約が続くことがあり、サブリースは送金の計算も違う。一律のルールで処理する案は、例外の取りこぼしと誤った請求・送金を招く。',
          },
        ],
      },
    ],
    cardFaces: {
      c8_p_root: {
        headline: '重いのは入力より、紙との照らし合わせ',
        purpose: '台帳を信じきれず、毎回紙で確かめている実態を伝える',
        gist: '台帳を信じられず、手続きのたびに紙の契約ファイルと照らし合わせている',
        pitch:
          '重いのは入力の手間ではありません。台帳の値が今の条件と合っていないことがあるため、更新料の請求や敷金の精算のたびに、店舗のキャビネットから紙の契約ファイルを出してきて、一枚ずつ照らし合わせています。',
      },
      c8_p_metric: {
        headline: '手続き 月400件×40分・誤り 月15件',
        purpose: '手続きの件数・時間・誤りと、成功の目標を数字で示す',
        gist: '手続きは月400件・1件40分で、台帳の誤りによる請求・精算の誤りが月15件ある',
        pitch:
          '全社で更新と解約の手続きが月に約400件、1件の照らし合わせに平均40分かかっています。これを15分にできれば月約170時間の削減です。台帳の誤りによる請求・精算の誤りが全社で月に約15件あり、導入前の同じ店舗の実績比で約8割減（全社展開後に月3件以下）にできれば成功です。',
      },
      c8_p_amend_mine: {
        headline: '今の条件は覚書まで重ねないと決まらない',
        purpose: 'PDFは原契約だけで、後の書類は紙で残ると伝える',
        gist: 'PDFは最初の契約書だけで、覚書は店舗に紙の正本があるだけ',
        negative: true,
        pitch:
          'スキャン済みのPDFは最初の契約書だけです。その後の更新契約や、賃料改定・特約の追加の覚書は、店舗に紙の正本があるだけで、台帳への反映漏れが約2割あります。今の条件は原契約に更新契約と覚書を重ねて決まるので、AIは差分を示すところまでにし、確定は人が行います。',
      },
      c8_p_exception_mine: {
        headline: '契約の型は一律ではない',
        purpose: '書類の組み合わせが違う契約が混じっていると伝える',
        gist: 'サブリースの二層、更新契約書のない法定更新、手書きの特約がある',
        negative: true,
        pitch:
          'サブリース物件はマスターリース契約と転貸借契約の二層で、オーナーへの送金の計算も違います。法定更新した契約には更新契約書がなく、手書きの特約もあります。一律のルールでは読めないので、型の違う契約は一件ずつ確かめ、有効な条件は管理担当が決めます。',
      },
      c8_p_scope: {
        headline: '1店舗・約1,200件・900万円・4ヶ月',
        purpose: '中央店1店舗・旧台帳と並行で、900万円・4ヶ月の枠',
        gist: '最初は中央店1店舗・約1,200件に絞り、旧台帳と並行して900万円・4ヶ月で進める',
        pitch:
          '役員会から示されている最初の移行の枠は、予算900万円で4ヶ月です。対象は中央店1店舗の契約約1,200件に絞り、旧台帳は保守を来年3月末まで延ばして並行して動かします。',
      },
      c8_p_breakthrough: {
        headline: '覚書込みの差分を出し、人が確定する',
        purpose: 'AIは差分の提示まで、今の条件の確定は人と示す',
        gist: '最初は1店舗で覚書まで積み上げた差分を出し、今の条件は管理担当が確定する',
        pitch:
          '最初の約束は、中央店1店舗で、AIが原契約・更新契約・覚書をまとめて読んで台帳との差分を示し、今の条件は管理担当が確定、例外は法務が確認する形です。旧台帳と並行したまま、照らし合わせの時間と請求・精算の誤りがどれだけ減るかを4ヶ月で測ります。',
      },
      c8_en_legal: {
        headline: '例外を全件確認するなら、法務が基準を担う',
        purpose: '例外の全件確認を条件に、法務が判定基準を持つ',
        gist: '法務が、例外の全件確認を条件に判定と止める基準を引き受けてくれる',
        pitch:
          '三上課長は、サブリースや法定更新などの例外の契約を法務が全件確認する形にするなら、例外の判定基準と読み取りを止める基準を法務で引き受ける、という条件を示してくれています。',
      },
      c8_en_field: {
        headline: '確定を残し手間で測るなら、管理課が検証',
        purpose: '確定を現場に残す条件で、賃貸管理課が差分を検証',
        gist: '賃貸管理課が、確定を残して手間で測るなら検証を担ってくれる',
        pitch:
          '森下主任は、今の条件の確定を管理担当に残し、効果を手続き1件の照らし合わせ時間で測るなら、差分の一覧の検証を店舗で担う、という条件を示してくれています。',
      },
      c8_en_sponsor: {
        headline: '条件がそろえば、部長が計画を下ろす',
        purpose: '法務の了解と導入前の同店舗との比較で、一発移行・来月停止を撤回し1店舗を報告',
        gist: '部長が、条件がそろえば一発移行の計画を下ろして役員会に報告してくれる',
        pitch:
          '大久保部長は、法務が例外の扱いを了解し、成果を導入前の同じ店舗と比べて示せるなら、一発移行の計画を下ろして1店舗の検証を役員会に報告する、という条件を示してくれています。',
      },
      c8_en_accounting: {
        headline: '並行稼働の間、経理が金額を突き合わせる',
        purpose: '検証中の引き落としと送金を旧台帳で続けるなら、経理が新旧の金額を毎月照合',
        gist: '経理が、並行稼働の間の新旧の金額の突き合わせを引き受けてくれる',
        pitch:
          '堀課長は、検証の間は引き落としと送金を旧台帳のまま続けるなら、新しい台帳の金額との突き合わせを経理が毎月引き受けると言っています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 人事部長が「紙の雇用契約書をAIで読み取り、新しい人事システムへ一発で移す」と号令。入社後の労働条件の変更通知は各部署に紙で残っている。最初の一手は？',
      choices: [
        {
          id: 'c8_tq_a',
          label: 'AIの読み取り精度の目標を決めて、すぐに雇用契約書を読ませ始める',
          isCorrect: false,
          explanation:
            '精度が上がっても、読ませる書類が今の条件を表していなければ、古い条件が正しいデータとして移るだけ。前提を確かめずに始めると、最後に誤った給与や手当で止まる。',
        },
        {
          id: 'c8_tq_b',
          label: '今の労働条件がどの書類の組み合わせで決まり、変更通知がどこにあるかを確かめ、差分を誰が確定するかを人事の担当と合意する',
          isCorrect: true,
          explanation:
            '正本と変更の履歴、確定する人を先に合意すると、依頼主は「一発」の看板を下ろせ、経営も測れる小さな検証に投資できる。順番を間違えると、協力が条件付きに留まる。',
        },
        {
          id: 'c8_tq_c',
          label: 'まず経営に「来月には旧システムを止める」と約束して、予算を確保する',
          isCorrect: false,
          explanation:
            '書類のありかも確かめずに期日を約束すると、移行の途中で誤りが見つかったときに戻れない。守れない約束で予算を取ると、検証の数字で説明できなくなる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたは賃貸住宅の管理会社「みなと住宅管理」の管理部長・大久保晴彦です。「契約書PDFをAIに読ませれば台帳移行は一発」「来月には旧台帳を止められる」と楽観的な見通しを語りますが、店舗の書類の回し方や、契約の型の違い、更新契約・覚書の扱いはほとんど把握していません。具体的に質問されるまで、PDFが最初の契約書だけであることや覚書の反映漏れ、サブリースや法定更新といった不都合な事実は明かさず、「誰が何を確認しているのか」を平易な言葉で聞かれるたびに、賃貸管理課の森下主任や法務の三上課長へ話を振りながら、少しずつ現実を打ち明けてください。',
};
