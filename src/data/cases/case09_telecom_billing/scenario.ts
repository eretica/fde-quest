import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_09_CARDS } from './cards';

/**
 * CASE-10（本格・上級）
 * 「AIで請求の照合も修正も全自動にして、締めを早めたい」— 再送と修正記録の落とし穴を見極めよ
 */
export const CASE_09_SCENARIO: CaseScenario = {
  id: 'case09_telecom_billing',
  stageNumber: 10,
  title: '「AIで請求の照合も修正も全自動にして、締めを早めたい」',
  subtitle: 'MVNOの請求締めの現場 — 再送と修正記録の落とし穴を見極めよ！',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-10',
    clientName: 'ソラミチ・モバイル株式会社（従業員420名）',
    industry: 'MVNO（回線再販・格安SIM）',
    senderName: '戸川 誠',
    senderTitle: '経理部 請求管理課長',
    emailSubject: '【ご相談】AIで請求データの照合と修正を全自動にし、月次の締めを早めたい',
    emailBody:
      'お世話になっております。ソラミチ・モバイル経理部の戸川です。弊社はMVNOとして大手キャリアの回線をお借りし、約80万回線のお客様に、データ通信の定額料金と音声通話の従量課金を請求しております。毎月の請求締めでは、キャリアから届く通信明細（CDR）と料金システムの請求額の照合に課員が追われ、締めが遅れがちです。AIで照合も差異の修正も全自動にして、締めを早めたいと考えております。月次の締めの段取り表と、料金システム運用チームのメモを共有いたしますので、一度ご相談の機会をいただけますでしょうか。',
    budgetHint: '予算は部長と相談中（金額は未定）',
    deadlineHint: '来月の締めから使い始めたい（詳細は未定）',
    meetingGoal:
      '「照合も修正もAIで全自動」という看板の奥で、本当に締めを遅らせている作業と、AIに任せてはいけない境界線を見極め、数回の締めで効果を測れる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c9_pre_sheet_close',
        title: '経理部 請求管理課：月次の締めの段取り表（抜粋）',
        docType: 'sheet',
        summary:
          '戸川課長が共有した、月次の請求締めの段取り表。工程と担当は書かれているが、差異の件数や原因の内訳は載っていない。',
        bullets: [
          '月初：キャリアの通信明細と、料金システムの請求額を照合（請求管理課）',
          '照合のあと：見つかった差異を調べて修正（請求管理課）',
          '最後：請求の確定と請求書の発行（予定より遅れる月が多い）',
        ],
      },
      {
        id: 'c9_pre_memo_system',
        title: '料金システム運用チーム メモ（三好リーダーより）',
        docType: 'memo',
        summary:
          '料金システム運用の三好リーダーが、打ち合わせ前に共有した体制のメモ。取り込みの細かな仕組みには触れていない。',
        bullets: [
          '通信明細はキャリアから毎日ファイルで届き、夜間に料金システムへ取り込んでいる',
          '請求に関する問い合わせはカスタマーサポートが受け、内容に応じて経理へ回している',
          '請求額の修正は、請求管理課が料金システムの管理画面から行っている',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c9_togawa',
      name: '戸川 誠',
      title: '経理部 請求管理課長',
      role: 'sponsor',
      avatarSeed: 'togawa-billing',
      accentColor: '#0ea5e9',
      personality:
        '何より締め日を守ることを優先する実直な課長。毎月の照合に課員と一緒に追われており、「とにかく全自動に」「AIがその場で直せば早い」と考えがち。データの取り込みや統制のルールの細部は、担当に任せている。',
    },
    {
      id: 'c9_miyoshi',
      name: '三好 涼',
      title: '料金システム運用リーダー',
      role: 'it',
      avatarSeed: 'miyoshi-billing-ops',
      accentColor: '#0d9488',
      personality:
        '料金システムと明細の取り込みを少人数で回す運用リーダー。キャリア側の障害や送り直しに振り回されてきた経験から、データを勝手に直す仕組みには慎重。具体的に聞かれると、システムの癖を率直に話す。',
    },
    {
      id: 'c9_hayase',
      name: '早瀬 綾',
      title: 'カスタマーサポート課長',
      role: 'field',
      avatarSeed: 'hayase-support',
      accentColor: '#059669',
      personality:
        '請求の問い合わせとお詫び・返金の最前線に立つ課長。お客様に説明できないことを何より嫌い、請求書が出たあとに誤りが見つかる状態を変えたいと考えている。',
    },
    {
      id: 'c9_kuga',
      name: '久我 透',
      title: '内部監査室長',
      role: 'legal',
      avatarSeed: 'kuga-audit',
      accentColor: '#7c3aed',
      personality:
        '売上と請求の内部統制を見る慎重派。数字を直すこと自体は否定しないが、誰が・いつ・なぜ直したかが追えない仕組みには首を縦に振らない。筋の通った記録の残し方には協力的。',
    },
    {
      // 聞き込みには登場しない。最終の決裁バトル（経営会議）だけに出る決裁者
      id: 'c9_misono',
      name: '御園 和久',
      title: '取締役CFO',
      role: 'executive',
      avatarSeed: 'misono-cfo',
      accentColor: '#1e3a8a',
      personality:
        '数字に厳しい財務担当役員。「何にいくら出して、締めが何日早まるのか」「数字が二重になったら誰が気づくのか」「監査で説明できるのか」を問う。筋の通った小さな検証には判子を押す。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_09_CARDS,
  maxAp: 10,
  initialTrust: 50,
  maxTrust: 100,
  baseExpReward: 200,
  panels: [
    {
      id: 'c9_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '「照合に追われる」の中身',
      hintText: '照合そのものより、差異が出たあとの調べ方に何か理由がありそうだ…',
      title:
        '真因は照合の量ではなく、請求差異を原因の型で分けずに、毎月1,000件を超える差異を一件ずつ一から人手で調べていること。差異の大半は「同じ明細の重複取り込み」「月途中のプラン変更や番号ポータビリティの日割り」「割引の適用漏れ」の3つの型に収まる',
      summary:
        '締めのたびに、キャリアの通信明細と料金システムの請求額の差異が月1,000件を超えて出る。請求管理課の3人は、原因を型に分けないまま、一件ずつ明細をさかのぼって調べている。料金システム側の記録で見ると、差異の大半は「同じ明細の重複取り込み」「月途中のプラン変更や番号ポータビリティ（MNP）の日割り」「割引の適用漏れ」の3つの型に収まり、型ごとに確かめ方は決まっている。締めを遅らせているのは照合の速さではなく、差異を分類せずに毎回一から調べていることである。',
      proposalExcerpt:
        '真因：請求差異を原因の型（重複取り込み・日割り・割引漏れ）に分けず、毎月一件ずつ一から調べていること',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '締めを遅らせているのは照合の速さではなく、毎月1,000件を超える請求差異を原因の型に分けずに一件ずつ一から調べていることで、差異の大半は重複取り込み・日割り・割引の適用漏れの3つの型に収まると確認した。',
        hintCriteria:
          '差異が毎月どのくらい出て、誰がどう調べているか、または照合に追われている具体的な状況を質問した。',
        forbiddenSpoiler:
          '戸川課長は自分から「分類していない」「型がある」とは言わず、「照合に追われている」と語る。差異の型は、料金システム運用の三好リーダーが具体的に聞かれて初めて話す。',
        sampleGoodQuestions: [
          '締めのたびに出る差異は、毎月どのくらいの件数で、どんな原因のものが多いですか？',
          '差異は誰がどうやって調べていて、原因ごとに分けて扱っていますか？',
        ],
      },
    },
    {
      id: 'c9_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '締めの遅れと請求の誤りを、測れる数字にすると',
      hintText: '締めの日付や、請求書が出たあとに見つかる誤りの件数は、まだ数字になっていない…',
      title:
        '成功指標は「ブランドごとの請求確定を第7営業日→第5営業日」と「請求書の発行後に見つかる二重請求の問い合わせを約4分の1以下（全社月40件→10件以下、お詫び・返金・再請求で1件2時間）」。比べるのは導入前3ヶ月の同じブランド',
      summary:
        '請求の締めはブランドごとに確定しており、毎月第7営業日までずれ込んで請求書の発行と案内も遅れている。請求書が届いてから「二重に請求されている」と分かる問い合わせは全社で月40件ほどあり、お詫び・返金・再請求の対応に1件あたり2時間かかっている。対象ブランドの請求確定を予定どおり第5営業日にし、発行後に見つかる二重請求を導入前比で約4分の1以下（全社展開後に月10件以下）にできれば成功。ただし問い合わせの総数は料金改定や障害の有無でも動くので、二重請求に絞った件数を、導入前3ヶ月の同じブランドの実績と比べて見る。',
      proposalExcerpt:
        '検証KPI：ブランド別の請求確定 第7→第5営業日、発行後に見つかる二重請求を約4分の1以下（全社月40件→10件以下相当、導入前3ヶ月の同じブランドと比較）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '請求確定が第7営業日にずれ込んでいることと、発行後に見つかる二重請求の問い合わせが月40件・1件2時間かかっていることを確認し、第5営業日での確定と月10件以下を、導入前3ヶ月の同じブランドと比べる成功指標として具体数値で確認した。',
        hintCriteria: '問い合わせや返金対応の負担感の背景や、件数・日数に関する質問をした。',
        forbiddenSpoiler:
          '「第7営業日・月40件・1件2時間」という具体数値は、件数や日数を聞かれるまで早瀬課長は出さない。',
        sampleGoodQuestions: [
          '二重請求のお問い合わせは月に何件で、1件の対応に何時間かかっていますか？',
          '請求の確定は今何営業日目で、どこまで早まれば成功と言えますか？',
        ],
      },
    },
    {
      id: 'c9_p_resend_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「照合を全自動」の前提になる明細の流れ',
      hintText: '明細の届き方と取り込み方に、数字が二重になる仕掛けがありそうだ…',
      title:
        '地雷：キャリア網の障害のあと、通信明細（CDR）は同じ日の分がまとめて再送される。取り込みは「届いたら足す」作りで、同じ明細を明細IDで見分けて弾いていない。この上でAIが差異を自動で直したり、取り込みや修正をやり直したりすると、二重計上が増える。何度実行しても結果が変わらない（冪等な）取り込みと修正が先',
      summary:
        'キャリア網で障害があると、キャリアは取りこぼしを防ぐため、同じ日の通信明細をまとめて送り直してくる（再送）。料金システムへの取り込みは、届いたファイルを届いた順に足していく作りで、明細ごとのIDで「もう取り込んだ明細か」を確かめていないため、再送のたびに同じ通話やデータ通信が二重に計上される。差異の多くはこれが原因で、見落とした分は請求書に載ってしまう。この状態でAIが差異を見つけて自動で直したり、失敗した処理を自動でやり直したりすると、再送とぶつかって二重に直す・二重に足すことが起きる。照合や修正を自動にする前に、同じ明細は何度届いても1件として扱う（冪等にする）取り込みと修正の仕組みが必要。',
      proposalExcerpt:
        '再送の前提：同じ明細が再送で二重に計上される。取り込みと修正を明細IDで冪等にしてから、照合を自動化する',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          'キャリア網の障害後に通信明細が再送され、取り込みが明細IDで重複を弾かない「届いたら足す」作りのため二重計上が起きていること、この上でAIが自動で直したりやり直したりすると二重計上が増えるため、何度実行しても結果が同じになる（冪等な）取り込みと修正が先に必要だと確認した。',
        hintCriteria: '明細の届き方・取り込み方、または送り直しのときの扱いについて質問した。',
        forbiddenSpoiler:
          '戸川課長は「AIが照合すれば早い」と思い込んでいる。再送と、取り込みが重複を弾いていないことは、三好リーダーが問われて初めて話す。',
        sampleGoodQuestions: [
          '通信明細はどんな単位で届き、送り直されてきたときはどう取り込んでいますか？',
          '同じ明細が二度届いたとき、取り込みで見分ける手がかり（明細ID）はありますか？',
        ],
      },
    },
    {
      id: 'c9_p_audit_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「AIがその場で直す」の前提になる統制のルール',
      hintText: '請求の数字を直すには、守らなければならない決まりがありそうだ…',
      title:
        '地雷：請求額の修正は、元の値・直した人・日時・理由の記録（監査証跡）と、請求管理課の承認が内部統制の決まり。AIが請求データを直接書き換える運用は監査で説明できず認められない。締めたあとの誤りは請求データを上書きせず、再請求か翌月の調整として記録する',
      summary:
        '請求額は売上そのもので、修正するときは元の値を残し、誰が・いつ・何を・なぜ直したかを記録し（監査証跡）、請求管理課の担当者が承認する決まりになっている。今は管理画面から直すと直したあとの数字だけが残る箇所があり、監査のたびに説明に苦労している。AIが差異を見つけてそのまま請求データを書き換える運用は、内部統制上認められない。締めたあとに見つかった誤りは、確定した請求データを上書きせず、再請求か翌月の請求での調整として記録する。AIは差異の分類と修正案の下書きまでで、確定は人が承認する。',
      proposalExcerpt:
        '修正記録の前提：元の値・修正者・日時・理由を残し、担当者が承認。AIは分類と修正案まで。締め後は上書きせず再請求か翌月調整',
      comboGroup: 'governance',
      aiCriteria: {
        discoveryCriteria:
          '請求額の修正には元の値・修正者・日時・理由の記録（監査証跡）と担当者の承認が内部統制上必須で、AIが請求データを直接書き換える運用は認められず、締め後の誤りは上書きせず再請求か翌月調整として記録すると確認した。',
        hintCriteria: '請求額を直すときの承認者や記録の残し方、締め後の誤りの扱いについて質問した。',
        forbiddenSpoiler:
          '戸川課長は「AIがその場で直せば早い」と考えている。監査証跡と承認の決まり、締め後に上書きしないルールは、久我室長が問われて初めて話す。',
        sampleGoodQuestions: [
          '請求額を直すときは、誰が承認して、元の値や理由をどこに残していますか？',
          '締めたあとに誤りが見つかったら、請求データをどう扱っていますか？',
        ],
      },
    },
    {
      id: 'c9_p_scope',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '初期検証の予算・期間・対象範囲',
      hintText: '来月から使いたいとは言われている。予算と対象範囲の枠は、まだそろっていない…',
      title: '制約：初期検証は個人向けブランド「ソラミチSIM」の約30万回線・予算900万円・3ヶ月（3回の月次締め）。法人向けと他ブランドは対象外',
      summary:
        '経理部長から内々に示されている初期検証の枠は、予算900万円・期間3ヶ月で、3回分の月次締めで効果を確かめる。対象は個人向けブランド「ソラミチSIM」の約30万回線に限り、割引や契約の形が複雑な法人向けと他ブランドは対象外。全ブランドを一斉に切り替えると、うまくいかなかった月の締めが止まるため、この枠で検証する。',
      proposalExcerpt: '制約遵守：ソラミチSIM約30万回線・900万円・3ヶ月（締め3回）で効果を検証',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '初期検証が個人向けブランド「ソラミチSIM」約30万回線・予算900万円・3ヶ月（3回の締め）に限られ、法人向けと他ブランドは対象外だと確認した。',
        hintCriteria: '予算や期間のどちらか一方、または対象にするブランドや回線の範囲について質問した。',
        forbiddenSpoiler:
          '「ソラミチSIM・30万回線・900万円・3ヶ月」は、予算と期限、または対象範囲を明確に聞かれるまで出さず、「全ブランドで一斉に」とぼかす。',
        sampleGoodQuestions: [
          '初期検証で使える予算の上限と期間を教えてください。',
          '最初に試すのは、どのブランドの何回線くらいを想定されていますか？',
        ],
      },
    },
    {
      id: 'c9_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: 'AIに請求を直させなくても、効果を測れる小さな約束が作れるはず…',
      title:
        '突破口：AIの自動修正ではなく、まず取り込みを明細IDで冪等にし、AIは差異を3つの型に分類して修正案の下書きを出すまで。請求管理課が承認して理由とともに記録する。ソラミチSIMの3回の締めで効果を測る現実的MVP',
      summary:
        '料金システム運用チームが、ソラミチSIMの取り込みを明細IDで冪等にし（同じ明細は何度届いても1件）、再送による二重計上を入口で止める。AIは残った差異を重複・日割り・割引漏れの型に分類し、型ごとの修正案の下書きを出す。確定は請求管理課の担当者が承認し、元の値・修正者・日時・理由を記録する。締め後の誤りは上書きせず再請求か翌月調整で扱う。約30万回線・900万円・3ヶ月（締め3回）で、ソラミチSIMの請求確定を第7営業日から第5営業日にできるか、発行後に見つかる二重請求を導入前3ヶ月の実績比で約4分の1以下（全社展開後の月40件→10件以下相当）にできるかを検証する。',
      proposalExcerpt:
        'MVP：取り込みの冪等化＋AIによる差異の分類と修正案（承認と記録は請求管理課）を、ソラミチSIM・900万円・3ヶ月で検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          'AIに請求データを直接直させず、取り込みを明細IDで冪等にしたうえで、AIは差異の分類と修正案の下書きまで、確定は請求管理課の承認と記録とし、ソラミチSIM・900万円・3ヶ月（締め3回）で請求確定日と発行後の二重請求件数を測る最小MVPとして提案し合意した。',
        hintCriteria: '全自動ではなく、小さく測れる最初の約束から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて現実的なMVPを提案するまで、戸川課長は「AIで照合も修正も全自動」の看板に固執している。',
        sampleGoodQuestions: [
          '取り込みを先に冪等にして、AIは差異の分類と修正案まで、確定は課の承認と記録で、ソラミチSIMの3回の締めで測る、という約束で合意できませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c9_s1',
      speakerId: 'c9_togawa',
      topicLabel: '① 全自動化の構想',
      text: '毎月の請求締めのたびに、キャリアの通信明細と請求額の照合に追われていまして。AIで照合を全自動にして、見つかった差異もAIがその場で請求データを直す形にして、締めを早めたいんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c9_t1',
          phrase: '照合に追われていまして',
          panelId: 'c9_p_root',
          effectiveCardIds: ['c09_diff_breakdown'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c09_diff_breakdown: [
              {
                id: 'c9_t1_diff_best',
                utterance:
                  '『照合に追われている』とのことですが、差異は毎月何件くらいで、原因は何が多く、誰がどう調べているのか教えてください。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「照合が大変」という言葉を否定せず、差異の件数・原因・調べ方の3点に分けて聞いています。課長が自分の課の作業をそのまま説明すればよい質問なので、作業の中身に話が進みます。',
              },
              {
                id: 'c9_t1_diff_ok',
                utterance:
                  '照合が大変なのはよく分かります。いつ頃から、どのあたりの作業がとくにつらくなってきたのか、もう少し詳しく聞かせてもらえますか？',
                grade: 'ok',
                dialogueOverride:
                  '詳しく、ですか…。とにかく毎月、締めの前は課の全員で数字を合わせていて、終わるまで帰れないんです。どこが大変かと言われると、全部としか…。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を詳しく」なのかが曖昧で、大変さの感想で返されました。「差異は何件出て、どんな原因で、誰がどう調べているか」まで聞く対象を絞るとベストです。そこまで聞けば、差異の出方を知るシステム側の担当にも話がつながります。',
              },
              {
                id: 'c9_t1_diff_bad',
                utterance:
                  '照合に追われるのは、課のチェックのやり方が非効率だからではないですか？ まず手順を見直してみるのが先でしょう。',
                grade: 'bad',
                dialogueOverride:
                  '非効率、ですか…。毎月、締めに間に合わせるために全員で必死にやっているんです。中身も聞かずにそう言われると、正直お話しする気が失せますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：差異が何件あってなぜ出ているのかも聞かずに、課のやり方の非効率と決めつけました。まず差異の中身と調べ方の事実を聞いてから、どこに手間が集まっているかを一緒に整理しましょう。',
              },
            ],
          },
          reactions: {
            c09_diff_breakdown: {
              playerQuestion:
                '締めのたびに出る差異は、毎月どのくらいの件数で、どんな原因のものが多く、誰がどうやって調べていますか？',
              dialogue:
                '件数は、月によりますが相当な数です。課の3人で、明細を一件ずつさかのぼって調べています。原因は…その都度調べてはいるんですが、まとめて数えたことはなくて。どこで差が出やすいかは、システム側の三好の方が詳しいと思います。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s4'],
              feedbackTag: 'partial',
              cutInText: '差異の調べ方に違和感！',
              coachingFeedback:
                '良い一手！差異を一件ずつ調べているのに、原因をまとめて数えたことがないという違和感が見え、料金システム運用の三好リーダーの追加証言④が出現しました。次は追加証言に「請求差異の内訳確認」を当てて真因を確定しよう！（「数字・頻度を聞く」でも総件数の輪郭を掴める）',
            },
            card_concrete: {
              playerQuestion: '照合で見つかる差異は、毎月何件くらいで、調べるのに何人で何日かかっていますか？',
              dialogue:
                '課の3人で、締めの前はほぼ数日がかりです。件数は数えれば出ますが、何が原因の差異が多いかまでは、まとめていなくて。システム側の三好の方が、どこで差が出るかは分かると思います。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「人手で数日がかりだが、原因の内訳はまとめていない」という輪郭を掴めました。差異の出方を知る三好リーダーの追加証言④に「請求差異の内訳確認」を当てて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'まず、予算と期限を教えていただけますか？ 何をするかはその後で結構です。',
              dialogue:
                'えっ、まだ何に困っているかもお話しできていないのに、先にお金の話ですか？ 締めの現場の話を聞いていただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が課題を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「請求差異の内訳確認」で照合の中身を聞き、課題が見えてから、展開の話（発言②）で予算と期限を確認しよう。',
            },
            card_why_now: {
              playerQuestion: '照合の負担がなくなったら、経理としてはどんな状態になっているのが理想でしょうか？',
              dialogue:
                '締めを予定どおりの日に終えて、請求書を遅れずに出せる状態です。ただ、どこから手を付けるべきかは、私も整理できていなくて…。差がどこで出るかは、システム側の三好の方が詳しいです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！目指す姿（予定どおりの締め）は見えてきました。さらに確定させるには、差異の出方を知る三好リーダーの追加証言④に「請求差異の内訳確認」を当てよう！（「数字・頻度を聞く」でも総件数の輪郭を掴める）',
            },
            default_miss: {
              playerQuestion: '照合の負担について、別の観点から確認させてください。',
              dialogue: '照合が大変なのは間違いないんですが…ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「照合に追われる」という漠然とした負担に、差異の中身と関係のない切り口を当てたため、一般論で返されました。代わりに「請求差異の内訳確認」か「数字・頻度を聞く」で、何件の差異をどう調べているかを聞こう。',
            },
          },
          chainReactions: {
            c09_diff_breakdown: {
              playerQuestion:
                '三好さん、締めで出る差異は、システムの記録で見るとどんな原因に分かれていて、経理の皆さんはそれをどう調べているのか、教えてください。',
              speakerId: 'c9_miyoshi',
              dialogue:
                '差異は毎月1,000件を超えますが、記録で見ると大半は3つの型です。一番多いのが同じ明細が二重に取り込まれたもので、ほかは月の途中のプラン変更や番号ポータビリティの日割り、それに割引の適用漏れ。型ごとに確かめ方は決まっているんですが、分類しないまま、経理さんは毎回一件ずつ一から調べています。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因は「分類していない」ことだった！',
              coachingFeedback:
                '完璧な深掘りチェイン！照合の速さではなく、差異を型に分けずに毎回一から調べていることが締めを遅らせているという真因（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '差異の内訳チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。差異を一件ずつ調べているものの、どこで差が出やすいかは、料金システム運用の三好さんが一番ご存じ、という認識で合っていますか？',
              speakerId: 'c9_miyoshi',
              dialogue: 'はい、そうだと思います。システムの記録で見た差異の中身は、このあと私からお話しします。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「照合に追われる」という課長の言葉だけでは、締めを遅らせているものはまだ確定できません。差異の出方を知っているのが三好リーダーだと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、三好リーダーの追加証言④に「請求差異の内訳確認」を当てて真因を確定しましょう。',
            },
          },
        },
        {
          id: 'c9_t2',
          phrase: 'キャリアの通信明細',
          panelId: 'c9_p_resend_mine',
          effectiveCardIds: ['c09_cdr_flow', 'c09_full_auto'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c9_p_root'],
          },
          unsafeReactions: {
            c09_full_auto: {
              playerQuestion:
                '照合を全自動にする前に、AIが自動で行う範囲と、人が確かめて確定させる範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引き、ですか？ 締めで何が一番手間なのかもまだお話ししていないのに、もう「全自動は無理」という前提で話されている気がします。締めを早めるには自動化しかないんです。心外ですね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：言い方は丁寧でも、締めで何が手間になっているのか（真因）をまだ確定できていない段階で線引きを迫ったため、根拠のない否定と受け取られました。「請求差異の内訳確認」を三好リーダーの追加証言まで深掘りして真因を確定し、根拠を握ってから線引きを提案しよう。',
            },
          },
          reactions: {
            c09_cdr_flow: {
              playerQuestion:
                'キャリアからの通信明細は、どんな単位と頻度で届いて、料金システムにはどう取り込まれていますか？ 障害などのあとに、届き方が変わることはありますか？',
              dialogue:
                '明細は毎日ファイルで届いて、夜のうちに取り込まれている、というところまでは知っています。障害のあとは、キャリアから送り直しが来ることもあると聞いていますが、取り込みの中身は料金システム運用の三好が見ているので、この場に三好も呼んで、そちらから話してもらった方が正確です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s5'],
              feedbackTag: 'partial',
              cutInText: '明細の流れに違和感！',
              coachingFeedback:
                '良い一歩！明細が送り直されることがあるという違和感が見え、三好リーダーの追加証言⑤が出現しました。次は追加証言に同じカードを当てて、送り直された明細がどう取り込まれるかを確かめよう。',
            },
            c09_full_auto: {
              playerQuestion:
                '差異を一件ずつ調べている実態を踏まえると、照合を自動にするにしても、AIが自動で行う範囲と、人が確かめる範囲を先に線引きした方がよいのではありませんか？',
              speakerId: 'c9_miyoshi',
              dialogue:
                '課長、私から補足させてください。そもそも差異の多くは、キャリアから送り直された明細が二重に取り込まれて生まれています。その上にAIで自動の処理を重ねると、送り直しとぶつかって、かえって数字がずれかねません。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s5'],
              feedbackTag: 'partial',
              cutInText: '自動化の落とし穴の気配！',
              coachingFeedback:
                '真因（P-01）を根拠に線引きを提案し、運用担当から「送り直しで二重に取り込まれる」という本音の輪郭を引き出しました。否定ではなく役割分担の提案として語れたのが良い点です。次は追加証言⑤で「明細データの流れ確認」を当てて、取り込みの実態を確定しよう。',
            },
            card_concrete: {
              playerQuestion: '照合の対象になる明細は、1日に何件くらい、何社のキャリアから届いているのでしょうか？',
              dialogue:
                'お借りしているキャリアは2社で、明細は毎日、数百万件の単位で届きます。届き方や取り込み方の細かいところは、三好の方が正確に答えられるはずです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '明細の量という輪郭は掴めましたが、どう取り込まれているかはまだ不明です。追加証言⑤で「明細データの流れ確認」を当てて、届き方と取り込み方を確かめよう。',
            },
            card_why_now: {
              playerQuestion: '照合を全自動にできたら、締めはどんな状態になっていてほしいのでしょうか？',
              dialogue:
                '人が数字を合わせる時間をなくして、締めを予定どおりに終えたいんです。ただ、明細がどう取り込まれているかの細かいところは、三好の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '目指す姿（数字合わせの時間をなくす）は掴めましたが、照合の前提になる明細の流れはまだ見えていません。追加証言⑤で「明細データの流れ確認」を当てて、取り込みの事実を確かめよう。',
            },
            default_miss: {
              playerQuestion: '照合の自動化について、別の観点から確認させてください。',
              dialogue: '照合こそAIの得意分野だと思うのですが…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：照合の自動化という看板に別の切り口を当てても、期待論で返されます。代わりに「明細データの流れ確認」で、照合の前提になる明細の届き方と取り込み方を聞こう。',
            },
          },
          chainReactions: {
            c09_cdr_flow: {
              playerQuestion:
                '三好さん、キャリアから送り直された明細は、料金システムにどう取り込まれているのか、同じ明細を見分ける仕組みがあるかも含めて教えてください。',
              speakerId: 'c9_miyoshi',
              dialogue:
                'キャリア網で障害があると、取りこぼしを防ぐために同じ日の明細がまとめて再送されてきます。ところが取り込みは、届いたファイルを順に足していく作りで、明細IDで「もう取り込んだか」を確かめていません。だから再送のたびに同じ通話が二重に計上されます。この上でAIが自動で直したり、処理をやり直したりすれば、二重に直す・二重に足すことが起きます。何度流しても結果が同じになる取り込みにするのが先です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '二重計上の地雷を確定！',
              coachingFeedback:
                '完璧な「届き方→取り込み方」チェイン！再送で同じ明細が二重に計上される作りと、この上の自動修正・やり直しが二重計上を増やすという地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '明細の流れチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。照合の前提になる明細の届き方や取り込み方は、料金システム運用の三好さんが一番ご存じ、という認識で合っていますか？',
              speakerId: 'c9_miyoshi',
              dialogue: 'はい、そうですね。明細の取り込みの実際は、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s5'],
              feedbackTag: 'partial',
              cutInText: '取り込みの窓口が見えた！',
              coachingFeedback:
                '「照合を全自動」という構想側の言葉だけでは、照合の前提になるデータの中身はまだ確定できません。実態を知っているのが三好リーダーだと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、三好リーダーの追加証言に「明細データの流れ確認」を当てて、取り込みの実態を確かめよう。',
            },
          },
        },
        {
          id: 'c9_t3',
          phrase: 'AIがその場で請求データを直す',
          panelId: 'c9_p_audit_mine',
          effectiveCardIds: ['c09_audit_trail', 'c09_full_auto'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c9_p_root'],
          },
          unsafeReactions: {
            c09_full_auto: {
              playerQuestion:
                'AIがその場で直す前に、AIが自動で行う範囲と、人が確かめて確定させる範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引きと言われても、締めで何に時間を取られているのかもまだ固まっていませんよね。最初から「AIには直させない」という結論ありきなら、何のために相談しているのか分かりません。困ります！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '中身も聞かずに断定…！',
              coachingFeedback:
                'ハイリスク失敗の原因：締めで何に時間を取られているのか（真因）をまだ確定できていないまま線引きを迫ったため、結論ありきの否定と受け取られました。線引きの根拠になるのは真因です。「請求差異の内訳確認」を課長の発言から三好リーダーの追加証言まで深掘りして真因を確定してから、線引きを提案しよう。',
            },
          },
          reactions: {
            c09_audit_trail: {
              playerQuestion:
                '請求額を直すときは、誰が承認して、元の値や直した理由をどこに残していますか？ 締めたあとに誤りが見つかった場合は、どう扱っていますか？',
              dialogue:
                '今は課員が管理画面から直して、私が最後に目を通しています。記録の残し方は…決まりがあるはずですが、細かいルールは内部監査室の久我の方が正確です。監査のたびに説明に苦労している、という話は聞いていまして。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s6'],
              feedbackTag: 'partial',
              cutInText: '修正の記録に違和感！',
              coachingFeedback:
                '良い一歩！直したあとの記録の残し方に曖昧さがあるという違和感が見え、内部監査室の久我室長の追加証言⑥が出現しました。次は追加証言に同じカードを当てて、承認と記録の決まりを確かめよう。',
            },
            c09_full_auto: {
              playerQuestion:
                '差異を一件ずつ調べている実態を踏まえると、AIが請求データを直すにしても、AIが自動で行う範囲と、人が承認して確定させる範囲を先に線引きした方がよいのではありませんか？',
              speakerId: 'c9_kuga',
              dialogue:
                '戸川さん、監査の立場から補足させてください。請求額は売上そのものです。誰が、いつ、なぜ直したのかが残らないまま、AIが請求データを書き換える運用は、監査で説明がつきません。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s6'],
              feedbackTag: 'partial',
              cutInText: '自動修正の限界の気配！',
              coachingFeedback:
                '真因（P-01）を根拠に線引きを提案し、内部監査室から「直した記録が残らない修正は認められない」という本音の輪郭を引き出しました。否定ではなく役割分担の提案として語れたのが良い点です。次は追加証言⑥で「修正記録と承認の確認」を当てて、統制の決まりを確定しよう。',
            },
            card_concrete: {
              playerQuestion: '請求データの修正は、毎月何件くらい、誰の手で行われているのでしょうか？',
              dialogue:
                '修正は毎月かなりの件数で、課員3人が分担しています。記録や承認の決まりの細かいところは、監査室の久我に聞いてもらった方が早いですね。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '修正が人手で日常的に行われているという輪郭は掴めました。AIに任せられるかの前提はまだ不明です。追加証言⑥で「修正記録と承認の確認」を当てて、承認と記録の決まりを確かめよう。',
            },
            card_why_now: {
              playerQuestion: 'AIがその場で直せるようになったら、最終的にどんな状態を実現したいのでしょうか？',
              dialogue:
                '差異が見つかったらすぐ片付いて、締めの最終日に慌てない状態です。ただ、直すときの決まりの細かいところは、監査室の久我の方が詳しいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '締めの最終日に慌てないというゴールは掴めましたが、AIに直させてよいかの前提はまだ不明です。追加証言⑥で「修正記録と承認の確認」を当てて、統制の決まりを確かめよう。',
            },
            default_miss: {
              playerQuestion: 'AIによる修正について、別の観点から確認させてください。',
              dialogue: '見つけたらその場で直す方が早いと思うのですが…。ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「AIがその場で直す」という構想に別の切り口を当てても、「早い方がいい」という建前で返されます。代わりに「修正記録と承認の確認」で、請求額を直すときの決まりを聞こう。',
            },
          },
          chainReactions: {
            c09_audit_trail: {
              playerQuestion:
                '久我さん、請求額を直すときは、誰が承認して、何をどこに記録する決まりになっていて、締めたあとの誤りはどう扱うのか、教えてください。',
              speakerId: 'c9_kuga',
              dialogue:
                '請求額は売上そのものなので、直すときは元の値を残し、誰が・いつ・何を・なぜ直したかを記録して、請求管理課の担当者が承認する決まりです。いわゆる監査証跡ですね。締めたあとに見つかった誤りは、確定した請求データを上書きせず、再請求か翌月の請求での調整として記録します。AIが請求データを直接書き換える運用は、内部統制上認められません。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '修正記録の地雷を確定！',
              coachingFeedback:
                '完璧な「修正の現状→統制の決まり」チェイン！監査証跡と承認が必須で、AIが請求データを直接書き換える運用は認められず、締め後は上書きしないという地雷（LM-02）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'governance',
                apRefund: 1,
                bonusTrust: 5,
                label: '統制ルールチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。AIに請求データを直させてよいかは、修正の決まりを知っている内部監査室の久我さんに確かめる必要がある、という認識で合っていますか？',
              speakerId: 'c9_kuga',
              dialogue: 'はい。請求額を直すときの決まりは、私から補足させてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c9_s6'],
              feedbackTag: 'partial',
              cutInText: '統制の窓口が見えた！',
              coachingFeedback:
                '「AIがその場で直す」という構想側の言葉だけでは、それが許されるかの前提はまだ確定できません。決まりを知っているのが久我室長だと確かめられたのは良い一手です。同じ整理を繰り返しても先へは進まないので、久我室長の追加証言に「修正記録と承認の確認」を当てて、承認と記録の決まりを確かめよう。',
            },
          },
        },
      ],
    },
    {
      id: 'c9_s2',
      speakerId: 'c9_togawa',
      topicLabel: '② 使い始め方',
      text: '予算は部長と相談中ですが、来月の締めから全ブランド・全プランで一斉に使い始めて、次の決算までに結果を出したいと考えています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c9_t4',
          phrase: '全ブランド・全プランで一斉に使い始めて',
          panelId: 'c9_p_scope',
          effectiveCardIds: ['card_budget_deadline', 'c09_scope_brand'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '次の決算までに結果を出すために、初期検証で使える予算の上限と、かけられる期間を教えてください。',
              speakerId: 'c9_togawa',
              dialogue:
                '全体の予算は、本当にまだ部長と相談中なんです。初期検証の分だけは内々に目安をもらっていますが、どのブランドで試すかとセットでないと、金額だけが独り歩きしそうで…。範囲の話と合わせてなら、お伝えできます。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '内々の枠の気配！',
              coachingFeedback:
                '全体予算は未定でも、初期検証には内々の枠があることが見えました。課長は金額を範囲とセットで話したい様子です。次は「予算と期限は？」か「対象ブランド・期間の絞り込み確認」で、試す範囲と合わせて予算と期間を確かめよう。',
            },
            c09_scope_brand: {
              playerQuestion:
                '全ブランドで一斉に、とのことですが、最初に試すブランドと回線は、どのくらいの範囲を想定されていますか？',
              speakerId: 'c9_togawa',
              dialogue:
                '全ブランドで一斉に、というのは理想の話でして…もう少し絞れるかもしれませんが、どこまで絞るかは、まだ決めきれていません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '範囲を絞る余地が見えた！',
              coachingFeedback:
                '全ブランド一斉は理想の話で、範囲を絞る余地があるという輪郭を掴めました。次は「予算と期限は？」か「対象ブランド・期間の絞り込み確認」を当てて、枠と範囲を確定させよう。',
            },
            card_why_now: {
              playerQuestion: '次の決算までに結果を出すとして、何がどうなっていれば「結果が出た」と言えるのでしょうか？',
              dialogue:
                '決算の前に、締めが予定どおりに回ることを部長と役員に見せたいんです。期日はなるべく動かしたくなくて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ゴール（決算前に締めが回ることを見せる）と期日の重みが見えました。次は「予算と期限は？」か「対象ブランド・期間の絞り込み確認」で、具体的な予算・期間・対象範囲を確定させよう。',
            },
            card_concrete: {
              playerQuestion: '全ブランド・全プランというと、ブランドはいくつで、回線は何回線が対象になるのでしょうか？',
              dialogue:
                'ブランドは個人向けと法人向けを合わせていくつかあって、回線は全部で約80万です。ただ、対象の線引きはまだ決めきれていません。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！対象がまだ決まっていないことは見えました。さらに確定させるには「予算と期限は？」や「対象ブランド・期間の絞り込み確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '一斉の使い始めについて、別の観点から確認させてください。',
              dialogue: '使い始め方、ですか…。どのあたりを気にされているのか、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「全ブランドで一斉に」という構想の言葉に、予算・期間・範囲と関係のない切り口を当てたため、相手は何を答えればよいか分かりませんでした。代わりに「予算と期限は？」か「対象ブランド・期間の絞り込み確認」で、初期検証の枠と対象範囲をストレートに確認しよう。',
            },
          },
          chainReactions: {
            card_budget_deadline: {
              playerQuestion:
                '初期検証で使える予算と期間の上限、それに最初に試すブランドと回線の範囲まで、確定させてください。',
              speakerId: 'c9_togawa',
              dialogue:
                '範囲とセットでしたら、お話しします。初期検証の枠として部長から内々に示されているのは、予算900万円、期間3ヶ月です。締め3回分ですね。その枠なので、対象は個人向けの「ソラミチSIM」約30万回線に絞ります。割引や契約の形が複雑な法人向けは外します。全部を一度に切り替えて、うまくいかなかった月の締めが止まったら目も当てられませんから。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠と範囲を確定！',
              coachingFeedback: '「予算と期間→対象範囲」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            c09_scope_brand: {
              playerQuestion:
                '最初に試すブランドと回線を絞ったうえで、何回の締めで何を確かめれば次に進めるのか、範囲と予算・期間を一緒に決めさせてください。',
              speakerId: 'c9_togawa',
              dialogue:
                '絞る前提でしたらお話しできます。部長から内々に示されている初期検証の枠は、予算900万円で期間3ヶ月、締め3回分です。その枠に合わせて、対象は個人向けの「ソラミチSIM」約30万回線に絞ります。法人向けは割引や契約の形が複雑なので外します。この3回の締めで効果が見えなければ、次はありません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '範囲を絞って確定！',
              coachingFeedback: '「全ブランドの構想→1ブランドに絞った枠」の流れで制約（C-01）を確定！AP返却ボーナスも獲得しました。',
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
      id: 'c9_s3',
      speakerId: 'c9_hayase',
      topicLabel: '③ お客様の声',
      text: 'カスタマーサポートの早瀬です。請求書が届いてから「同じ通話が二重に請求されている」というお問い合わせが毎月あって、お詫びと返金、再請求の対応に追われています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c9_t5',
          phrase: 'お詫びと返金、再請求の対応に追われています',
          panelId: 'c9_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now', 'c09_diff_breakdown', 'c09_cdr_flow'],
          reactions: {
            c09_cdr_flow: {
              playerQuestion:
                '二重に請求されるとのことですが、通話や通信のデータは請求書になるまでどんな流れで取り込まれているか、ご存じの範囲で教えていただけますか？',
              speakerId: 'c9_hayase',
              dialogue:
                '詳しい取り込みの仕組みは運用チームの三好さんが知っているんですが、窓口では同じ通話が二重に載っているお問い合わせが目立つんです。月にどれくらいの件数と時間がかかっているか、現場の数字も見ていただけますか。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '原因に繋がる鋭い視点です！この発言で押さえたいのは現場の負担の大きさなので、次は「数字・頻度を聞く」で件数・所要時間・確定日を確定しよう。',
            },
            c09_diff_breakdown: {
              playerQuestion:
                'お問い合わせになる請求の誤りは、どんな原因のものが多く、見つかってから誰がどう対応しているのか、教えていただけますか？',
              speakerId: 'c9_hayase',
              dialogue:
                '多いのは、同じ通話やデータ通信が二重に載っているものです。お客様に確認して、経理さんに調べてもらって、お詫びして返金、正しい金額で再請求、という流れです。1件にどれだけ時間がかかっているかは、対応記録をたどらないとはっきり言えないんですが…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い深掘りです！問い合わせの中身が「二重に載っている」ものが多く、対応が「確認→調査→お詫び・返金→再請求」の繰り返しだと分かりました。ただ、この発言で確かめたいのは負担の大きさです。次は「数字・頻度を聞く」で、件数と1件あたりの時間、どこまで減れば成功かを確認しよう。',
            },
            card_concrete: {
              playerQuestion: '二重請求のお問い合わせは、月に何件くらい来ていますか？',
              dialogue:
                '二重請求のお問い合わせだけで、月に40件ほどあります。そのたびにお詫びからやり直しなので、窓口の空気も重くて…。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '件数（月40件）を数字で掴めました。ただ1件あたりの時間と「どこまで減れば成功か」はまだ聞けていません。「数字・頻度を聞く」の連続は尋問疲れ（信頼-8）なので、間に別の切り口（「目的・成功条件を聞く」など）を一手挟んでから、もう一度「数字・頻度を聞く」で所要時間と成功の目安を確認すると、成功指標（P-02）を確定できます。「整理・合意形成」や「目的・成功条件を聞く」では確定しないので注意。',
            },
            card_why_now: {
              playerQuestion: '二重請求の対応がどうなれば、サポートとして成功と言えそうですか？',
              dialogue:
                '請求書が届く前に誤りが直っていて、お客様にお詫びしなくて済む状態です。それに、請求の確定が遅れると請求書の発行もずれて、「まだ届かない」というお問い合わせも増えるんです。ただ、何件まで減れば成功かは、記録で確かめないと言えません。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「請求書が届く前に直っている」というゴールの方向性が掴めました。ただ件数や時間はまだ曖昧です。次は「数字・頻度を聞く」で件数・時間・確定日を確かめよう。',
            },
            default_miss: {
              playerQuestion: 'お問い合わせ対応について、別の観点から確認させてください。',
              dialogue: '対応に追われているのは事実なんですが、その聞き方だと何を知りたいのか私には掴みにくいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「対応に追われている」という負担感に、数字を聞かない別の切り口を当てました。代わりに「数字・頻度を聞く」で、件数・時間・請求の確定日を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '二重請求のお問い合わせの件数と1件あたりの時間、請求の確定が今何営業日目か、そしてどこまで減れば成功と言えるかを、具体的に教えてください。',
              dialogue:
                '対応記録で見ると、二重請求のお問い合わせは全社で月に約40件、お詫び・返金・再請求で1件平均2時間かかっています。これを約4分の1以下、全社で月10件以下にできれば大きいです。請求の締めはブランドごとに確定していますが、予定の第5営業日を過ぎて毎月第7営業日までずれ込んでいます。経理の戸川さんとも、予定どおり第5営業日に確定させたいと話しています。ただお問い合わせの総数は料金改定や障害の月でも動くので、比べるなら二重請求に絞って、導入前の同じブランドの3ヶ月です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「件数→所要時間と確定日」のチェインで成功指標（P-02）を確定！曖昧な負担感を、検証できる目標（第7→第5営業日、二重請求 月40件→10件以下）と比べ方に落とし込めました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 5,
                label: '定量チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。二重請求の対応が負担になっているものの、1件あたりの時間や、どこまで減れば成功かの目標は、まだ数字で揃っていない、という理解で合っていますか？',
              dialogue:
                'はい。1件にかかる時間は対応記録をたどらないと出せませんし、どこまで減れば成功なのかも、まだ線引きできていません。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現状を言語化！',
              coachingFeedback:
                '数字がまだ揃っていないことを確認できました。まだ聞けていないのは1件あたりの時間と成功の目標。この整理だけでは確定しません。成功指標を確定できるのは「数字・頻度を聞く」だけなので、直前に使っていた場合は別の切り口を一手挟んでから、もう一度「数字・頻度を聞く」で所要時間と確定日を確認しよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c9_t1 から解放）
    {
      id: 'c9_s4',
      speakerId: 'c9_miyoshi',
      topicLabel: '④ 差異の中身（追加証言）',
      text: '料金システム運用の三好です。補足すると、差異は毎月かなりの数が出ますが、システム側の記録で見ると、出方にはだいたい決まった型があるんです。それなのに経理さんは毎回、一件ずつ一から調べています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c9_t7',
          phrase: '出方にはだいたい決まった型がある',
          panelId: 'c9_p_root',
          effectiveCardIds: ['c09_diff_breakdown'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c09_diff_breakdown: [
              {
                id: 'c9_t7_diff_best',
                utterance:
                  '差異の「決まった型」とは、どんな原因の型があって、それぞれ全体のどのくらいを占めるのか教えてください。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「決まった型がある」という言葉をそのまま拾い、型の中身と割合の2点を聞いています。運用担当が自分の見ている記録をそのまま説明すればよい質問なので、差異の構造が出てきます。',
              },
              {
                id: 'c9_t7_diff_ok',
                utterance:
                  '差異の調査の中で、一番時間がかかっているのはどんなところですか？ とくに負担の大きい作業を教えてもらえますか？',
                grade: 'ok',
                dialogueOverride:
                  '一番、ですか…。明細をさかのぼるのも、料金プランを確かめるのも、割引の設定を見るのも、全部時間がかかるので、どれが一番とは言いにくいですね。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「一番時間がかかるのは？」は感想を求める聞き方なので、型の中身や割合が出てきませんでした。相手が言った「決まった型」をそのまま拾って、どんな型がどのくらいあるかを聞くとベストです。',
              },
              {
                id: 'c9_t7_diff_bad',
                utterance:
                  '型が分かっているなら、それを経理さんに伝えていない運用チームの怠慢ではないですか？ まず連携の仕方を見直しましょう。',
                grade: 'bad',
                dialogueOverride:
                  '怠慢、ですか…。少人数で障害の後始末をしながら回しているんです。中身も聞かずにそう言われてしまうと、正直、話しにくくなります。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：差異の型の中身も聞かずに、部署間の連携不足と決めつけ、運用担当を責める形になりました。まず型の中身と割合をそのまま教えてもらい、どこに手間が集まっているかを事実で確かめましょう。',
              },
            ],
          },
          reactions: {
            c09_diff_breakdown: {
              playerQuestion:
                '差異の決まった型とは、具体的にどんな原因の型があって、それぞれ全体のどのくらいを占めているのか、教えてください。',
              dialogue:
                '差異は毎月1,000件を超えますが、記録で見ると大半は3つの型です。同じ明細が二重に取り込まれたものが一番多くて、次が月の途中のプラン変更や番号ポータビリティの日割り、残りが割引の適用漏れです。型ごとに確かめ方は決まっているのに、分類しないまま、毎回一件ずつ一から調べているんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '追加証言を逃さず、差異の内訳で真因を確定！照合の速さではなく、差異を型に分けずに毎回一から調べていることが締めを遅らせているという構造（P-01）を押さえられました。',
            },
            card_concrete: {
              playerQuestion: '差異は毎月どのくらいの件数が出ているのでしょうか？',
              dialogue:
                '毎月1,000件を超えます。数が多いうえに、中身もいろいろでして。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '件数の輪郭（月1,000件超）は掴めました！3つの型の内訳と構造まで確定させるには、特化カード「請求差異の内訳確認」を当てよう。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。差異の出方には決まった型があるのに、経理では毎回一件ずつ一から調べている、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ、どんな型がどのくらいあるのかは、まだお伝えできていないかもしれません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '三好リーダーが話した範囲を正しく言い換えられました。ただ、型の中身と割合はまだ聞けていないので、この整理だけでは真因は確定しません。「請求差異の内訳確認」で、型の中身と割合を確かめよう。',
            },
            card_why_now: {
              playerQuestion: '差異の調べ方が変わったら、運用チームとしてはどんな状態になっているのが理想でしょうか？',
              dialogue:
                '経理さんからの「この差は何？」という問い合わせに追われず、型ごとに決まった確かめ方で片付く状態ですね。いまは毎月、同じような質問が何度も来ます。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '運用チームが目指す姿（型ごとに片付く）は見えました。ただ、型の中身はまだです。「請求差異の内訳確認」か「数字・頻度を聞く」で、差異の型と割合を確かめよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'その調べ方を改善するとして、予算と期限はどのくらいを想定されていますか？',
              dialogue: '予算、ですか…。それは経理の戸川さんと部長が決めることなので、私からは何とも。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：運用担当がようやく差異の中身を話し始めたところで、決裁権のないお金の話を振ってしまいました。まず「請求差異の内訳確認」で型の中身を聞き、予算と期限は課長の使い始め方の話（発言②）で確認しよう。',
            },
            default_miss: {
              playerQuestion: 'その調べ方について、別の観点から確認させてください。',
              dialogue: '調べ方が大変なのは確かなんですが、その聞き方だと何をお話しすればいいか迷ってしまいます。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「一件ずつ一から調べている」という声に、差異の中身と関係のない切り口を当てました。代わりに「請求差異の内訳確認」か「数字・頻度を聞く」で、どんな型の差異がどのくらいあるかを聞こう。',
            },
          },
          chainReactions: {
            c09_diff_breakdown: {
              playerQuestion:
                '差異の決まった型とは、具体的にどんな原因の型があって、それぞれ全体のどのくらいを占めているのか、教えてください。',
              dialogue:
                '差異は毎月1,000件を超えますが、記録で見ると大半は3つの型です。同じ明細が二重に取り込まれたものが一番多くて、次が月の途中のプラン変更や番号ポータビリティの日割り、残りが割引の適用漏れです。型ごとに確かめ方は決まっているのに、分類しないまま、毎回一件ずつ一から調べているんです。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '差異の内訳チェイン！',
              coachingFeedback:
                '完璧な深掘りチェイン確定！照合の速さではなく、差異を型に分けずに毎回一から調べていることが締めを遅らせているという真因（P-01）をロックしました。AP返却ボーナスも獲得！',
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
    // 追加証言②（c9_t2 から解放）
    {
      id: 'c9_s5',
      speakerId: 'c9_miyoshi',
      topicLabel: '⑤ 明細の取り込み（追加証言）',
      text: '取り込みの話を補足します。キャリア網で障害があると、明細ファイルが同じ日の分まとめて送り直されてくることがあります。料金システムへの取り込みは、届いたファイルを届いた順に足していく作りなんです。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c9_t8',
          phrase: '届いたファイルを届いた順に足していく作り',
          panelId: 'c9_p_resend_mine',
          effectiveCardIds: ['c09_cdr_flow', 'c09_full_auto'],
          partialCardIds: ['card_concrete', 'card_summarize'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c9_p_root'],
          },
          unsafeReactions: {
            c09_full_auto: {
              playerQuestion:
                'AIが自動で行う範囲と、人が確かめて確定させる範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '…締めで何が一番手間なのかも分からないうちに、もうAIに任せる範囲の話ですか。何のための線引きなのかが見えないまま「自動で行う範囲」を決めようとされても、運用としては身構えるしかありません。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：締めで何に時間を取られているのか（真因）を確定する前に線引きを迫ったため、「何のための線引きか」が伝わらず、AIに任せる前提の話を急いだと受け取られました。「請求差異の内訳確認」で差異の中身を聞いて真因を確定してから、線引きを提案しよう。',
            },
          },
          questionChoices: {
            c09_cdr_flow: [
              {
                id: 'c9_t8_flow_best',
                utterance:
                  '送り直された明細を、最初に届いたものと同じだと見分ける手がかりはありますか？ 取り込みは、同じ明細を二度足さない作りですか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「送り直し」と「届いた順に足す」という2つの話をつなげ、「同じ明細を二度足していないか」を確かめています。データ連携では、障害のあとに同じデータが二度届くのは珍しくありません。何度届いても1件として扱えるか（冪等か）を聞くのが、照合を自動化する前の急所です。',
              },
              {
                id: 'c9_t8_flow_ok',
                utterance:
                  '送り直しは、月に何回くらいあって、一回でどのくらいの日数の明細が、どんな形でまとめて届くものなんですか？',
                grade: 'ok',
                dialogueOverride:
                  '障害の規模にもよりますが、月に1〜2回はあります。まとまる日数も、そのときの障害次第です。回数だけでいえば、そこまで多くはないんですが…。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：回数は分かっても、送り直された明細が取り込みでどう扱われるか（二度足されていないか）が見えません。「送り直し」と「届いた順に足す」の2つをつなげて、同じ明細を見分けて弾いているかを聞くとベストです。',
              },
              {
                id: 'c9_t8_flow_bad',
                utterance:
                  '送り直された分も全部そのまま取り込んで、多すぎた分はAIが後から見つけて差し引けば、取り込みを直さなくて済みますよね？',
                grade: 'bad',
                dialogueOverride:
                  '後から差し引く、ですか…。それをやると、次の送り直しが来たときに、差し引いた分とまた足された分がぶつかって、どれが正しい数字か誰にも分からなくなるんです。簡単に言わないでください。',
                expressionOverride: 'angry',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：二重に足したものを後から差し引く運用は、送り直しが来るたびに「足す・引く」が重なり、どの数字が正しいか追えなくなります。重複は後で直すのではなく、取り込みの入口で同じ明細IDを弾く（何度届いても結果が同じ＝冪等にする）のが筋です。まず同じ明細を見分ける仕組みがあるかを聞きましょう。',
              },
            ],
          },
          reactions: {
            c09_cdr_flow: {
              playerQuestion:
                '送り直された明細は、料金システムにどう取り込まれていて、同じ明細を見分けて弾く仕組みはありますか？',
              dialogue:
                'キャリアは取りこぼしを防ぐために、障害のあった日の明細をまとめて再送してきます。ところが取り込みは届いた順に足すだけで、明細IDで「もう取り込んだか」を確かめていません。だから再送のたびに同じ通話が二重に計上されて、それが差異の一番の原因です。この上でAIが自動で直したり、処理をやり直したりすれば、二重に直す・二重に足すことが起きます。何度流しても結果が同じになる取り込みにするのが先です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '二重計上の地雷を暴いた！',
              coachingFeedback:
                '「データは来たら正しいを信じるな」の実践！送り直しと取り込みの作りをつなげて聞き出し、再送のたびに二重計上が起き、自動修正がそれを増やすという地雷（LM-01）を確定しました。',
            },
            c09_full_auto: {
              playerQuestion:
                '差異の多くが二重の取り込みだと分かりました。そのうえで、AIが自動で直す範囲と、取り込みの仕組みで止める範囲、人が確かめる範囲は、先に線引きするべきではないでしょうか？',
              dialogue:
                'その通りです。再送は止められませんし、取り込みは明細IDで重複を弾いていません。この上でAIが自動で直したり、処理をやり直したりすれば、二重に直す・二重に足すことが起きます。まず取り込みを、同じ明細は何度届いても1件になる形に直して、AIは残った差異の分類と修正案まで、という線引きなら現実的です。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '線引きが見えた！',
              coachingFeedback:
                '真因（P-01）を根拠に役割分担を示す好例です。AIを否定するのではなく、取り込みの仕組み・AI・人の線引きとして提示したことで、運用担当から二重計上の地雷（LM-01）の中身を引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '三好さん、整理させてください。障害のあとに明細がまとめて送り直されてきて、取り込みは届いた順に足していく作り、という認識で合っていますか？',
              speakerId: 'c9_miyoshi',
              dialogue:
                'ええ、その通りです。ただ、それで何が起きているのかは、もう少し具体的にお話しした方がいいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '三好リーダーが話した範囲を正しく言い換えられました。ただ、送り直された明細が取り込みでどう扱われ、何が起きているかはまだ聞けていないので、この整理だけでは地雷は確定しません。「明細データの流れ確認」で、同じ明細を見分けて弾いているかを確かめよう。',
            },
            card_concrete: {
              playerQuestion: '具体的に、送り直しは月に何回くらいあって、1回でどのくらいの明細が届くのでしょうか？',
              dialogue:
                '月に1〜2回、障害の規模によってはもっとです。1回で丸1日分、数百万件がまとめて届くこともあります…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！送り直しの量が大きいことは掴めました。それが取り込みでどう扱われているかまで聞くには、「明細データの流れ確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '明細の取り込みの件について確認させてください。',
              dialogue: '送り直しがあるのは事実なんですが…。何をお知りになりたいのか、ちょっと掴みにくいです。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：送り直しと取り込みの作りという運用担当の話に、データの流れと関係のない切り口を当てました。代わりに「明細データの流れ確認」で、送り直された明細がどう取り込まれるかを聞こう。',
            },
          },
          chainReactions: {
            c09_cdr_flow: {
              playerQuestion:
                '送り直された明細は、料金システムにどう取り込まれていて、同じ明細を見分けて弾く仕組みはありますか？',
              dialogue:
                'キャリアは取りこぼしを防ぐために、障害のあった日の明細をまとめて再送してきます。ところが取り込みは届いた順に足すだけで、明細IDで「もう取り込んだか」を確かめていません。だから再送のたびに同じ通話が二重に計上されます。AIで自動の処理を重ねるなら、その前に、同じ明細は何度届いても1件になる取り込みにしてください。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '明細の流れチェイン！',
              coachingFeedback:
                '完璧なチェイン！再送のたびに同じ明細が二重に計上される作りと、この上の自動修正・やり直しが二重計上を増やすという地雷（LM-01）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '明細の流れチェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言③（c9_t3 から解放）
    {
      id: 'c9_s6',
      speakerId: 'c9_kuga',
      topicLabel: '⑥ 修正の記録（追加証言）',
      text: '内部監査室の久我です。請求額を直すこと自体は構いません。ただ、誰がいつ、なぜ直したのかが後から追えないままAIに直させるのであれば、監査の立場からは認められません。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c9_t9',
          phrase: '後から追えないままAIに直させる',
          panelId: 'c9_p_audit_mine',
          effectiveCardIds: ['c09_audit_trail', 'c09_full_auto'],
          partialCardIds: ['card_concrete', 'card_summarize'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c9_p_root'],
          },
          unsafeReactions: {
            c09_full_auto: {
              playerQuestion:
                'AIが自動で行う範囲と、人が確かめて確定させる範囲を、先に線引きした方がよいと思うのですが、いかがでしょうか？',
              dialogue:
                '線引き、ですか…。締めで何に時間がかかっているのかもはっきりしないうちに「ここまではAIで」と決められても、何を記録すべきかも決められません。監査としては、まだ何とも言えません。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：締めで何に時間を取られているのか（真因）を確定する前に線引きを迫ったため、何を守るための線引きかが伝わらず、監査室の警戒を強めました。「請求差異の内訳確認」で差異の中身を聞いて真因を確定してから、AIが支援できる範囲を根拠とともに提案しよう。',
            },
          },
          questionChoices: {
            c09_audit_trail: [
              {
                id: 'c9_t9_audit_best',
                utterance:
                  '請求額を直すときの承認者と、記録に残す項目の決まりはありますか？ 締めたあとに誤りが見つかったときは、どう扱っていますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「後から追えない」という懸念を、承認者・記録の項目・締め後の扱いの3点に分けて聞いています。請求は売上そのものなので、直すこと以上に「どう直したかを後から説明できるか」が問われます。締め後の扱いまで聞けるのは、経理の実務を知るFDEの一手です。',
              },
              {
                id: 'c9_t9_audit_ok',
                utterance:
                  '修正の履歴は、今のシステムの画面から見返せますか？ 過去の分をさかのぼって確認することもありますか？ 確認するのはどなたですか？',
                grade: 'ok',
                dialogueOverride:
                  '管理画面で直すと、直したあとの数字は残ります。ただ、それで監査に足りるかというと…。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「履歴が残るか」だけでは、何を残し、誰が承認するかの決まりが出てきません。承認者と記録の項目、締めたあとの扱いまで分けて聞くとベストです。',
              },
              {
                id: 'c9_t9_audit_bad',
                utterance:
                  '差異が消えて請求額さえ合っていれば、AIが直したあとの数字だけ残して、記録の細かい決まりは後回しで十分ですよね？',
                grade: 'bad',
                dialogueOverride:
                  '数字が合っていれば十分、ではないんです。元の値も理由も残らなければ、売上をいつ誰が動かしたのか説明できません。それでは監査を通せません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：請求額は売上そのもので、合っているかだけでなく「誰が、なぜ直したか」を後から説明できることが求められます（監査証跡）。直したあとの数字だけ残す運用は、内部統制上認められません。まず承認と記録の決まり、締め後の扱いを聞きましょう。',
              },
            ],
          },
          reactions: {
            c09_audit_trail: {
              playerQuestion:
                '請求額を直すときは、誰が承認して、何を記録に残す決まりですか？ 締めたあとに誤りが見つかった場合は、どう扱っていますか？',
              dialogue:
                '請求額は売上そのものなので、直すときは元の値を残し、誰が・いつ・何を・なぜ直したかを記録して、請求管理課の担当者が承認する決まりです。いわゆる監査証跡ですね。ところが今は、管理画面で直すと直したあとの数字しか残らない箇所があります。締めたあとの誤りは、確定した請求データを上書きせず、再請求か翌月の調整として記録します。AIが請求データを直接書き換える運用は、内部統制上認められません。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '修正記録の地雷を暴いた！',
              coachingFeedback:
                '統制の決まりを具体的に聞き出し、監査証跡と承認が必須で、AIが請求データを直接書き換える運用は成り立たないという地雷（LM-02）を確定しました。',
            },
            c09_full_auto: {
              playerQuestion:
                '差異の大半が決まった型だと分かりました。そのうえで、AIが自動で行う範囲と、人が承認して請求額を確定させる範囲は、先に線引きするべきではないでしょうか？',
              dialogue:
                'その通りです。請求額は売上そのもので、直すときは元の値と、誰が・いつ・なぜ直したかを残し、担当者が承認する決まりです。締めたあとの誤りは上書きせず、再請求か翌月の調整です。AIは差異の分類と修正案の下書きまでにして、確定は担当者が承認して記録する、という線引きなら監査としても検討できます。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '線引きが見えた！',
              coachingFeedback:
                '真因（P-01）を根拠に、AIの下書きと人の承認の線引きを示せました。AIを否定せず役割分担として語ったことで、修正記録の地雷（LM-02）の中身を久我室長から引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '久我さん、整理させてください。直すこと自体はよいが、誰がいつなぜ直したかが後から追えないとAIには直させられない、という認識で合っていますか？',
              dialogue:
                'はい、その通りです。ただ、何を残せば足りるのかは、もう少し具体的にお話しした方がいいと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '久我室長が話した範囲を正しく言い換えられました。ただ、誰が承認し、何を記録し、締めたあとはどう扱うかはまだ聞けていないので、この整理だけでは地雷は確定しません。「修正記録と承認の確認」で決まりの中身を確かめよう。',
            },
            card_concrete: {
              playerQuestion: '具体的に、監査では毎月どのくらいの件数の修正を確かめているのでしょうか？',
              dialogue:
                '抜き取りで確かめていますが、直したあとの数字しか残っていない修正が毎月いくつも見つかります。そのたびに課員に聞き取りをしていて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！記録が足りない修正があることは掴めました。何を残す決まりで、誰が承認するかまで聞くには、「修正記録と承認の確認」へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '修正の件について確認させてください。',
              dialogue: '追えないまま直させるのは困る、というのが私の立場ですが…。何をお知りになりたいのか、もう少し教えていただけますか。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：修正の記録という監査の懸念に、承認や記録と関係のない切り口を当てました。代わりに「修正記録と承認の確認」で、承認者と記録の決まり、締め後の扱いを聞こう。',
            },
          },
          chainReactions: {
            c09_audit_trail: {
              playerQuestion:
                '請求額を直すときは、誰が承認して、何を記録に残す決まりですか？ 締めたあとに誤りが見つかった場合は、どう扱っていますか？',
              dialogue:
                '直すときは元の値を残し、誰が・いつ・何を・なぜ直したかを記録して、請求管理課の担当者が承認する決まりです。監査証跡ですね。締めたあとの誤りは、確定した請求データを上書きせず、再請求か翌月の調整として記録します。AIを使うなら、差異の分類と修正案の下書きまでにして、確定は人の承認でお願いします。',
              expression: 'impressed',
              trustDelta: 4,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '統制ルールチェイン！',
              coachingFeedback:
                '完璧なチェイン！監査証跡と承認が必須で、締め後は上書きしない、AIは下書きまでという地雷（LM-02）を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'governance',
                apRefund: 1,
                bonusTrust: 5,
                label: '統制ルールチェイン！',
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
          'ここまでで見えてきた差異の中身と前提を一度整理させてください。構想の言葉ではなく、締めで実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue:
          'なるほど…締めで実際に起きていることを並べてもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c9_togawa',
        expression: 'impressed',
        trustDelta: 6,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、課長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c09_mvp_cut',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c9_p_root', 'c9_p_metric', 'c9_p_scope', 'c9_p_resend_mine', 'c9_p_audit_mine'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでの事実を踏まえて、最初の約束を整理させてください。AIに請求データを直させるのではなく、まず料金システム運用チームがソラミチSIMの取り込みを明細IDで冪等にして、再送による二重計上を入口で止める。AIは残った差異を重複・日割り・割引漏れの型に分類し、修正案の下書きを出すまで。確定は請求管理課が承認し、元の値と理由を記録する。約30万回線・900万円・3ヶ月の締め3回で、ソラミチSIMの請求確定を第7営業日から第5営業日にできるか、発行後に見つかる二重請求を導入前3ヶ月の実績比で約4分の1以下（全社展開後の月40件→10件以下相当）にできるかを測る。この約束なら全員が合意できませんか？',
        dialogue:
          '……AIに直させるのではなく、入口の重複を止めて、残った差異を分類してもらうのか。それならソラミチSIMの3回の締めで、何日早まって何件減ったかを部長にも役員にも報告できる。これなら進められそうです。',
        speakerId: 'c9_togawa',
        expression: 'impressed',
        trustDelta: 8,
        additionalPanelUpdates: [{ panelId: 'c9_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「現実MVP」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！AIによる自動修正を避け、取り込みの冪等化・AIの分類と下書き・人の承認と記録という分担で、経理・運用・サポート・監査の全員が同じ言葉で合意できる最小の約束（BT-01）を切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：解く課題とAIの役割',
      promptQuestion: '締めを早めるために、何を解決し、AIに何を任せる？',
      options: [
        {
          id: 'c9_opt_app_risky',
          chapterId: 'approach',
          title: 'AIで照合から差異の修正、請求の確定までを全自動化',
          summary: '構想どおり、AIが明細と請求額を照合し、見つけた差異をその場で直して請求を確定させる案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '照合・修正の全自動アプローチ',
          merit: '部長会で「締めをAIで丸ごと自動化する」と大きく打ち出せ、インパクトが強い。',
          assumption: 'AIの照合と修正の精度が上がれば、差異の調査から請求の確定までを人の手を介さずに回せること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '再送とAIの自動修正がぶつかり、請求が二重になる恐れ！ 誰がなぜ直したか残らない修正は、監査で説明できない！',
        },
        {
          id: 'c9_opt_app_acc',
          chapterId: 'approach',
          title: '差異の自動検出と一覧化だけを先に導入',
          summary: '明細と請求額の差異をAIが洗い出して一覧にする仕組みだけを先に小さく導入する案。',
          requiredPanelIds: ['c9_p_root'],
          grade: 'accepted',
          tagline: '差異の検出先行アプローチ',
          merit: '照合で差異を探す手間が減り、調査に早く取りかかれる。',
          assumption: '差異が早く一覧になれば、原因の調べ方や取り込みの作りは今のままでも締めが早まること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c9_opt_app_best',
          chapterId: 'approach',
          title: '取り込みの重複を入口で止め、残った差異をAIが型ごとに分類して修正案を出す',
          summary:
            '取り込みを明細IDで冪等にして再送による二重計上を入口で止め、残った差異をAIが重複・日割り・割引漏れの型に分類して、型ごとの修正案の下書きを出す案。差異の量と、一から調べる手間の両方に効かせる。',
          requiredPanelIds: ['c9_p_root', 'c9_p_resend_mine'],
          grade: 'best',
          tagline: '入口の冪等化＋差異分類の支援型アプローチ',
          merit: '差異の一番の原因を入口で断ち、残りは型ごとに片付くため、締めの手間が構造的に減る。',
          assumption: '取り込みの作り直しを料金システム運用チームが担い、AIは分類と下書きまでに留める分担を、関係部署が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-01',
          targetObjectionSpeaker: '戸川課長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'gate',
      chapterNumber: 2,
      label: '第2章：自動化の境界線（人が確定させる範囲）',
      promptQuestion: 'AIにどこまで実行させ、請求額は誰が確定させる？',
      options: [
        {
          id: 'c9_opt_gate_risky',
          chapterId: 'gate',
          title: 'AIが差異を見つけたら、請求データを自動で書き換えて確定',
          summary: 'AIが見つけた差異をその場で直し、人の承認を省いて請求額を確定させる案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フル自動修正アプローチ',
          merit: '人の確認待ちがなくなり、締めが最も速くなる。',
          assumption: 'AIの修正の精度が十分に高まれば、人の承認や記録を省いても運用できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '承認と記録のない請求額の書き換えは、内部統制上認められない！ 再送が来ると自動修正が二重にかかる！',
        },
        {
          id: 'c9_opt_gate_acc',
          chapterId: 'gate',
          title: 'AIは修正案の下書きまで。確定は請求管理課が承認して記録し、締め後の修正ルールは現行のまま',
          summary:
            'AIの修正案を請求管理課が承認して、元の値と理由を記録してから確定する。締め後の上書き防止や修正処理の冪等化は次フェーズに回す案。',
          requiredPanelIds: ['c9_p_audit_mine'],
          grade: 'accepted',
          tagline: '承認と記録の限定アプローチ',
          merit: '監査で説明できる承認記録の形を保ちつつ、設計と導入を早く始められる。',
          assumption: '締め後の修正や再送時の二重処理ルールを後回しにしても、監査や運用で問題が起きないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-02（修正記録の前提）',
        },
        {
          id: 'c9_opt_gate_best',
          chapterId: 'gate',
          title: 'AIは分類と修正案まで。確定は請求管理課の承認と記録、締め後は上書きせず、取り込みと修正は明細IDで冪等にする',
          summary:
            'AIは差異の分類と修正案の下書きまでを担い、確定は請求管理課が承認して元の値・修正者・日時・理由を記録する。締め後の誤りは上書きせず再請求か翌月調整。取り込みと修正は明細IDごとに一度しか効かない形にする線引きを最初に合意する案。',
          requiredPanelIds: ['c9_p_audit_mine', 'c9_p_resend_mine'],
          grade: 'best',
          tagline: '人の承認ゲート＋冪等設計アプローチ',
          merit: '監査で説明でき、再送が来ても数字が二重にならない。経理・運用・監査のいずれも受け入れやすい。',
          assumption: '人が承認する前提のため完全な省力化にはならず、承認の手間が残ることを経営層が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + LM-02',
          targetObjectionSpeaker: '久我室長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 3,
      label: '第3章：対象範囲と検証の枠',
      promptQuestion: 'どこまで広げて、いくらで何回の締めを検証する？',
      options: [
        {
          id: 'c9_opt_scope_risky',
          chapterId: 'scope',
          title: '来月の締めから全ブランド・全プランで一斉に切り替え',
          summary: '構想どおり、個人向け・法人向けの全ブランドを対象に、来月の締めから同時に切り替える案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全ブランド一斉切り替えアプローチ',
          merit: '成功すれば全社の締めを一気に改善でき、全ブランドへ早期に効果を波及させられる。',
          assumption: '割引や契約の形が複雑な法人向けも含め、限られた初期予算と期間で一度に切り替えられること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote: 'うまくいかなかった月は全ブランドの締めが止まり、請求書を出せなくなるリスク大！',
        },
        {
          id: 'c9_opt_scope_acc',
          chapterId: 'scope',
          title: '検証の枠内で1ブランドに絞り、さらに一部の料金プランだけで先行検証',
          summary:
            '示された予算・期間・ブランドの枠は守りつつ、料金プランを数種類だけに絞って小さく先行検証し、手応えを見てから広げる案。',
          requiredPanelIds: ['c9_p_scope'],
          grade: 'accepted',
          tagline: '一部プランの先行検証アプローチ',
          merit: '枠を確実に守れ、締めへの影響が最も小さく、検証を早く始められる。',
          assumption: '対象のプランが少ない分、締めの日付や二重請求の件数の変化が小さくても、経営層が判断材料として受け入れること。',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期間）',
        },
        {
          id: 'c9_opt_scope_best',
          chapterId: 'scope',
          title: '1ブランドに絞り、検証の枠内で3回の締めを検証。再送のあった月も、取り込みで弾けたかを含めて評価する',
          summary:
            '個人向けの1ブランドに範囲を絞り、示された予算・期間の枠内で3回の締めを検証する。キャリア網の障害で再送があった月も対象から外さず、同じ明細を取り込みで弾けたかを含めて評価すると、あらかじめ取り決める案。',
          requiredPanelIds: ['c9_p_scope', 'c9_p_resend_mine'],
          grade: 'best',
          tagline: '1ブランド・締め3回の検証アプローチ',
          merit: '締めを止めずに試せ、再送という一番の落とし穴まで検証の対象に入れられる。',
          assumption: '他ブランドや法人向けへの展開は効果を見てからで、それまで部長会への報告を1ブランドの結果に留められること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: C-01 + LM-01',
          targetObjectionSpeaker: '三好リーダーの反論に特効！',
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
          id: 'c9_opt_mvp_risky',
          chapterId: 'mvp',
          title: '「差異ゼロ・締め3日短縮」を最初の約束・成功指標に置く',
          summary: '部長会に向けて、AI導入で照合の差異をゼロにし、締めを3日短縮することを約束する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '差異ゼロ約束アプローチ',
          merit: '部長と役員に分かりやすく、期待を集めやすい。',
          assumption: 'AIで差異を自動で解消できれば、差異の件数をゼロにでき、締めの日数で成果を示せること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote: '差異はキャリアの再送や月途中の契約変更で毎月生まれる。ゼロの約束は初月から崩れる！',
        },
        {
          id: 'c9_opt_mvp_acc',
          chapterId: 'mvp',
          title: '請求確定日の前倒しだけを成功指標に置く',
          summary: '請求確定が何営業日目にできたかを、導入前後で比べて早まったかどうかを示す案。',
          requiredPanelIds: ['c9_p_metric'],
          grade: 'accepted',
          tagline: '締め日KPI型',
          merit: '締めが早まったかが一目で分かり、経理の目標とも一致する。',
          assumption: '請求書の発行後に見つかる二重請求の件数は成果に含めず、締めの日付だけで経営層が納得してくれること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c9_opt_mvp_best',
          chapterId: 'mvp',
          title: '冪等な取り込み＋差異の分類と修正案のMVPを、請求確定日と発行後の二重請求件数の二軸で測る',
          summary:
            '取り込みの冪等化と、AIによる差異の分類・修正案の下書き（確定は請求管理課の承認と記録）を最初の約束とし、ヒアリングで握った目標値に対して、請求確定の営業日と、請求書の発行後に見つかる二重請求の件数がどう変わったかを、導入前3ヶ月の同じブランドと比べて検証期間内に測る案。',
          requiredPanelIds: ['c9_p_breakthrough', 'c9_p_metric'],
          grade: 'best',
          tagline: '冪等取り込み＋二軸効果測定アプローチ',
          merit: '締めの速さと発行後の二重請求件数の両面で効果を経営に説明でき、評価基準を揃えやすい。',
          assumption: '検証期間内にこの水準を実証でき、結果を見てから次の展開を判断することに全員が合意できること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + P-02',
          targetObjectionSpeaker: '戸川課長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c9_syn_stop_at_entry',
      requiredOptionIds: ['c9_opt_app_best', 'c9_opt_gate_best'],
      bonusScore: 15,
      label: '入口の冪等化×人の承認ゲート',
      description: '重複は入口で止め、残りはAIの下書きを人が承認して記録する。数字の正しさと説明責任が噛み合った！',
    },
    {
      id: 'c9_syn_small_and_measurable',
      requiredOptionIds: ['c9_opt_scope_best', 'c9_opt_mvp_best'],
      bonusScore: 15,
      label: '1ブランドの締め3回×測れる約束',
      description: '範囲を1ブランド・締め3回に絞り、締めの日付と二重請求の件数で測る。部長会でも堂々と報告できる！',
    },
    {
      id: 'c9_syn_grand_slam',
      requiredOptionIds: ['c9_opt_app_best', 'c9_opt_gate_best', 'c9_opt_scope_best', 'c9_opt_mvp_best'],
      bonusScore: 15,
      label: '全自動の幻想を超える完全攻略プラン',
      description: '課題・境界線・範囲・約束のすべてを、データの流れと統制の事実に引き剥がした、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c9_obj1',
      order: 1,
      speakerId: 'c9_togawa',
      argument:
        'AIを入れて、結局締めは何日早まるんですか？ 部長と役員に説明できる具体的な効果と、その測り方を示してください。',
      weaknessHint: '「何がどれだけ変わるのか」を、数字か、測り方まで決めた進め方で示そう！',
      counterPanelIds: ['c9_p_metric', 'c9_p_breakthrough'],
      requiredEvidenceCount: 1,
      premiseChapters: { mvp: ['best', 'accepted'] },
      successCutIn: '効く場所を事実で示した！',
      successDialogue:
        'なるほど…差異を全部AIに消させるのではなく、締めの日付など具体的な目標を測れる形で約束するわけですね。それなら部長にも説明できそうです。',
      failDialogue: 'それでは何がどれだけ良くなるのか見えません。効果の中身と数字がない提案は、部長会には出せませんね。',
      successCoaching:
        '課長が知りたかったのは、構想ではなく「締めが何日早まるのか」です。P-02（請求確定日と二重請求の件数の目標）かBT-01（測り方まで決めた現実的MVP）で、効果の大きさと測り方を示せたのが勝因です。',
      failCoaching:
        '課長の懸念は「何がどれだけ良くなるのか見えない」の一点です。効く場所（真因）を示すだけでは量が答えられません。日数や件数で語れる成功指標か、測り方まで決めた進め方を出す必要がありました。まだ数字を聞けていなければ、サポートの負担の話に「数字・頻度を聞く」を当てるところからです。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c9_obj2',
      order: 2,
      speakerId: 'c9_kuga',
      argument:
        'AIが修正案を出すとして、請求額を誰がどう確定させたのか、監査で説明できるのですか？ 売上を動かす以上、その根拠を示してください。',
      weaknessHint:
        '請求額を直すときの承認と記録の決まりについて聞けた事実を軸に、「締めを遅らせている本当の原因」か「現実的な進め方」を添えて、監査の不安に答えよう！',
      counterPanelIds: ['c9_p_audit_mine', 'c9_p_root', 'c9_p_breakthrough'],
      mustIncludePanelIds: ['c9_p_audit_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], gate: ['best', 'accepted'] },
      successCutIn: '説明責任の所在を示した！',
      successDialogue:
        '…元の値と理由を残し、確定は担当者が承認する前提で、AIは分類と下書きにとどめる。その整理であれば、監査室としても検討の余地があります。',
      partialSuccessDialogue:
        'お話は分かりますが…それだけでは、誰が確定させたのか、どう進めるのかの面で、まだ不安が残ります。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'それでは、監査で説明できるかに何も答えていません。誰が確定させたのか曖昧なままでは、監査室としてこの提案は認められません。',
      successCoaching:
        '久我室長が恐れているのは「誰がなぜ直したか追えない修正」です。LM-02（監査証跡と承認が必須、締め後は上書きしない）を軸に、P-01（締めを遅らせているのは差異を分類していないこと）かBT-01（人が承認する現実的MVP）を揃え、AIを否定せず「確定は人が持つ下書き」として語れたのが勝因です。',
      partialCoaching:
        '監査の不安に応えるには、根拠が2つ必要です。軸になるのは承認と記録の決まりの事実で、そこに締めを遅らせている原因か、人が承認する進め方を添えて、「なぜAIを使うのか」と「誰が確定させるのか」の両方に答えましょう。決まりの事実をまだ確定できていなければ、監査室の久我室長に承認と記録の決まりを聞くところからです。',
      failCoaching:
        '久我室長の焦点は「修正の説明責任」です。承認と記録の決まりの事実に、締めを遅らせている原因か人が承認する進め方を添えて、AIの役割を下書きに限る根拠を示す必要がありました。予算や再送の話だけでは、監査の不安に答えていません。決まりの事実が手元になければ、次は監査室に承認と記録の決まりを聞こう。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c9_obj3',
      order: 3,
      speakerId: 'c9_miyoshi',
      argument:
        'キャリアの再送は、こちらでは止められません。送り直しが来た月に、AIの処理とぶつかって数字が二重にならない保証はあるんですか？',
      weaknessHint:
        '明細の再送と取り込みの作りについて聞けた事実を認めたうえで、「検証の枠の小ささ」か「差異の型」を添えて、運用の不安に答えよう！',
      counterPanelIds: ['c9_p_resend_mine', 'c9_p_scope', 'c9_p_root'],
      mustIncludePanelIds: ['c9_p_resend_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { gate: ['best'], scope: ['best', 'accepted'] },
      successCutIn: '運用の不安に応えた！',
      successDialogue:
        '…再送は止められないと認めたうえで、入口で同じ明細を弾いて、1ブランドで確かめながら進めるんですね。それなら、運用としても試してみる価値はあります。',
      partialSuccessDialogue:
        'そのお話は分かります…ただ、それだけでは送り直しの月に数字が二重にならない保証までは見えません。もう一つ、材料を見せてください。',
      failDialogue:
        'それでは、これまでの話と変わりません。再送に振り回されている取り込みの実態に、何も答えていないと思います。',
      successCoaching:
        '三好リーダーが警戒しているのは、再送を無視した「AIが直せば合う」という話です。LM-01（再送と、重複を弾かない取り込み）を認めたうえで、C-01（小さな枠）かP-01（差異の型）を揃え、保証ではなく「入口で止めて確かめる進め方」として語れたのが勝因です。',
      partialCoaching:
        '運用の不安に応えるには、根拠が2つ必要です。軸になるのは再送と取り込みの作りの事実で、そこに小さな検証の枠か、差異の型を添えて、初めて「数字が二重にならないかを確かめる道筋」になります。取り込みの事実をまだ確定できていなければ、三好リーダーに送り直された明細の扱いを聞くところからです。',
      failCoaching:
        '三好リーダーの焦点は「再送があるなかで、数字が二重にならないか」です。再送と取り込みの作りの事実に、検証の枠か差異の型を添えて、保証ではなく検証の道筋を示す必要がありました。監査や成果の話だけでは、運用の不安に答えていません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は戸川課長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に部長向けの1枚を！',
      promptDialogue:
        'あの、今週中に部長向けの1枚サマリーを作ってもらえますか？ 全自動の話をどう言い直すか、早めに部長と握っておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に部長向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中でお願いします。……ただ、部長に細かいところを聞かれたら、答えられる中身になりますよね？',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。部長が気にするのは、締めが何日早まるかと、監査で説明がつくかです。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c9_interrupt_report',
    triggerAfterTurn: 3,
    speakerId: 'c9_togawa',
    title: '突発ムチャぶり：部長会の資料に「差異ゼロ・締め3日短縮」と書きたい',
    promptDialogue:
      '急なんですが、来週の部長会の資料に「AIで照合の差異ゼロ・締め3日短縮」と書いておきたいんです。インパクトが大事なので、大丈夫ですよね？',
    choices: [
      {
        id: 'c9_int_a',
        label: '明記した資料を今夜までに作ると引き受ける',
        utterance: '承知しました。『AIで照合の差異ゼロ・締め3日短縮』と明記した資料を、今夜までに作成します。',
        grade: 'bad',
        replyDialogue: 'ありがとうございます。これで部長会でも強く訴えられそうです。ただ、本当に実現できるんですよね…？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '裏付けのない「ゼロ」「3日短縮」を部長会の資料に明記すると、あとで根拠を問われて崩れます。希望を引き受ける前に、実現の前提を確認しましょう。',
      },
      {
        id: 'c9_int_b',
        label: '「目標」として小さく書き、根拠の説明は後日にする',
        utterance: 'それでは、『目標』として小さく記載しておきます。実現の根拠は、部長会のあとでご相談させてください。',
        grade: 'ok',
        replyDialogue: 'ああ、目標としてなら体裁は保てますね。ただ、部長から聞かれたら少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '書き方を抑える工夫は悪くありません。ただ、質問されたときに答えられない項目を載せる不安は残ります。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c9_int_c',
        label: '根拠のない「差異ゼロ・3日短縮」は書かず、検証できる範囲と線引きを示す',
        utterance:
          '『差異ゼロ・締め3日短縮』は、今の根拠では書けません。差異は毎月出ていて、原因もまだ確かめ切れていないからです。代わりに、確かめられる目標と、AIが担う範囲・人が確定させる範囲を一言添えた形にしませんか？',
        grade: 'best',
        replyDialogue: '確かに、部長に聞かれて答えられない数字は載せられませんね。確かめられる形に直します。',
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
      id: 'c9_burn_double_count',
      triggerMissingPanelIds: ['c9_p_resend_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c9_opt_app_risky', 'c9_opt_gate_risky'],
      ownBackingOnly: true,
      monthsLater: 2,
      title: '再送とAIの自動修正がぶつかり、請求が二重になる',
      summary:
        '再送された明細が重複して取り込まれる作りを直さないまま、AIによる差異の自動修正を入れた結果、再送のたびに修正と取り込みがぶつかり、二重計上と二重請求が増えた。',
      story:
        '「照合も修正もAIで全自動に！」と動き出した2ヶ月後。キャリア網の障害のあと、同じ日の明細がまとめて再送されてきた。取り込みはそれを順に足し、AIはずれた差異を見つけて自動で直した。翌朝、残りの再送分が届くと再び足され、AIはまた直す。どの数字が正しいのか誰にも分からないまま請求が確定し、二重請求のお問い合わせが窓口に殺到した。料金システム運用チームは「入口で同じ明細を弾いていれば」と頭を抱え、プロジェクトは一時凍結された…。',
      lesson:
        '照合や修正を自動化する前に、明細がどう届き、送り直されたときにどう取り込まれるかを確認せよ。聞いていたとしても、提案で自動修正を選べば同じことが起きる。何度届いても1件になる（冪等な）取り込みと修正が先、AIは分類と下書きまで。',
      recommendedCardId: 'c09_cdr_flow',
    },
    {
      id: 'c9_burn_audit',
      triggerMissingPanelIds: ['c9_p_audit_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c9_opt_app_risky', 'c9_opt_gate_risky'],
      ownBackingOnly: true,
      monthsLater: 3,
      title: 'AIが書き換えた請求額を、監査で説明できない',
      summary:
        '請求額を直すときの承認と記録の決まりを確かめないまま、AIに請求データを直接書き換えさせた結果、誰がなぜ直したのか説明できない修正が積み上がり、監査で指摘を受けた。',
      story:
        '「AIがその場で直すので締めが早まります！」と始めた3ヶ月後の内部監査。売上の数字を、いつ誰がなぜ動かしたのかを問われたが、残っていたのはAIが直したあとの数字だけだった。元の値も理由もなく、締め後に上書きされた請求まで見つかった。監査室は修正の仕組みを止めるよう求め、請求管理課は3ヶ月分の修正を一件ずつ洗い直すことになった…。',
      lesson:
        '請求データを直す仕組みの前に、誰が承認し、何を記録し、締め後の誤りをどう扱うかを確認せよ。請求額は売上そのもので、AIは分類と下書きまで、確定は人の承認と記録で。',
      recommendedCardId: 'c09_audit_trail',
    },
    {
      id: 'c9_burn_zero_promise',
      triggerMissingPanelIds: ['c9_p_root'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c9_opt_mvp_risky'],
      ownBackingOnly: true,
      monthsLater: 3,
      title: '「差異ゼロ」の約束が初月から崩れ続け、部長会で信用を失う',
      summary:
        '差異がどんな型で生まれているかを確かめないまま「差異ゼロ・締め3日短縮」を約束した結果、初月から差異が出続け、約束が守れなかった。',
      story:
        '「AIで差異ゼロ、締めは3日短縮します！」と部長会で約束した3ヶ月後。月の途中のプラン変更や番号ポータビリティの日割り、キャリアの再送で、差異は毎月当たり前のように生まれ続けた。AIはそれを見つけはするが、消すことはできない。締めは1日も早まらず、部長会では「ゼロと言ったのは誰だ」と問われ、AIへの期待は一気に冷え込んだ…。',
      lesson:
        'ゼロの約束をする前に、差異がどんな原因の型で、どれだけ出ているかを確認せよ。差異は契約や回線の変化で毎月生まれる。保証ではなく、型ごとの分類と測れる指標で臨む。',
      recommendedCardId: 'c09_diff_breakdown',
    },
    {
      id: 'c9_burn_scope_wide',
      triggerMissingPanelIds: ['c9_p_scope'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c9_opt_scope_risky'],
      monthsLater: 1,
      title: '全ブランド一斉の切り替えで、初月の締めが止まる',
      summary:
        '対象ブランドと期間を絞らずに全ブランドを一斉に切り替えた結果、法人向けの複雑な割引で処理が止まり、初月の請求を出せなくなった。',
      story:
        '「来月の締めから全ブランドで！」と切り替えた初月。個人向けはなんとか回ったが、法人向けの複雑な割引と契約の形で処理が止まった。元に戻す段取りもなく、請求書の発行は大幅に遅れ、カスタマーサポートには「請求書が届かない」というお問い合わせが押し寄せた。部長会では、効果どころか締めが遅れた理由の説明を求められた…。',
      lesson:
        '範囲は広げる前に絞れ。予算と期間の枠と、最初に試すブランド・回線数を着手前に合意し、締めを止めない範囲で効果を示してから広げる。',
      recommendedCardId: 'c09_scope_brand',
    },
  ],
  /**
   * 仲間集め→決裁バトル（ADR-0008/0014/0015/0018）。
   * 学ばせたい因果1点: 「照合も修正もAIで全自動」の看板のままでは誰も判子を押せない。再送で二重になる取り込みを
   * 先に冪等にし、AIは差異の分類と修正案の下書きまで、請求額の確定は人が承認して記録する、という境界線を先に
   * 監査室と合意すると、依頼主の課長が看板を下ろせ、CFOは測れる小さな検証に投資できる。
   * - 順番パズル: 課長は監査室（久我）の合意が先にないと条件付き止まり（承認を挟むと締めの直前に差し戻される不安）。
   * - 下線の数: 運用2（二重計上／手間）・監査1（書き換え）・サポート1（発行後の二重請求）・課長2（締めの示し方／範囲）。
   */
  nemawashi: {
    executiveCharacterId: 'c9_misono',
    stakeholders: [
      {
        id: 'c9_nm_audit',
        characterId: 'c9_kuga',
        departmentLabel: '内部監査室',
        responsibility: '売上と請求の内部統制を見て、修正の記録が監査に耐えるかを判断する',
        openingConcern: 'AIが請求データを書き換えて、誰がなぜ直したのか追えなくなったら、監査で説明できないのではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c9_mh_audit_rewrite'],
          nextConcern: {
            statement:
              '請求額を直すときに元の値と理由を残し、担当者が承認する決まりは、先日お話ししたとおりです。AIにどこまでを任せ、誰が確定させるかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c9_nm_audit_trail',
            label: '請求額の確定は請求管理課の承認に残し、AIは差異の分類と修正案の下書きに限って、元の値と理由を記録する相談をする',
            requiredPanelIds: ['c9_p_audit_mine'],
            alliedDialogue:
              '確定を担当者の承認に残して、元の値と理由も記録に残るなら、監査で説明がつきます。記録の項目と、AIを止める基準は、監査室で引き受けます。',
            conditionalDialogue:
              '分類と下書きに絞る方向は分かります。ただ、どの差異まで人が承認するのか、まだ固まっていません。そこが決まるまで、正式な協力は待たせてください。',
            holdDialogue:
              '請求額を直すときの決まりも確かめずに、AIで直すと言われても困ります。まず、今どう承認してどう記録しているかを見てください。',
            endorsement: {
              id: 'c9_en_audit',
              stakeholderId: 'c9_nm_audit',
              title: '全件承認と記録を条件に、修正記録のルールと止める基準を監査室が引き受ける協力',
              scope:
                'AIは差異の分類と修正案の下書きまで。確定は請求管理課が全件を承認し、元の値・直した人・日時・理由を記録する形が決まった範囲で、監査室が記録のルールと止める基準を担う',
              condition: '確定を全件、担当者の承認に残すこと（AIの判定で承認を省くなら、監査室は正式な協力を保留）',
            },
            coachingOnAllied:
              '監査室が一番恐れている「AIによる請求データの書き換え」を、こちらから外して相談したため、一度で味方になった。',
            coachingOnConditional:
              '方向は伝わったが、確定を全件で担当者の承認に残すところまで約束できず、条件付きの協力に留まった。',
            coachingOnHold: '請求額を直すときに誰が承認し、何を記録しているかを聞いてから、監査室に相談する。',
          },
        ],
        meeting: {
          statement:
            '照合も修正もAIで全自動、と伺いました。差異を見つけたAIが、そのまま請求データを書き換えるおつもりですか。誰がなぜ直したのか追えなければ、監査では説明がつきません。',
          hooks: [
            {
              id: 'c9_mh_audit_rewrite',
              topic: '請求額の直し方と記録',
              text: 'そのまま請求データを書き換える',
              fitCardIds: ['c9_p_audit_mine'],
              missReaction:
                'いえ、私が伺っているのは、誰が請求額を確定させ、何を記録に残すのかです。そのお話では、記録の残し方が見えません。',
              missCoaching:
                '監査室が気にしているのは、誰が請求額を確定させ、何を記録に残すのか。今のカードは、修正の記録に触れていない。',
            },
          ],
          hitReaction: '下書きまでで確定は担当者、という線引きなら検討できます。では監査室には何を担ってほしいのですか。',
          allyBenefit: '修正記録の線引きを守る',
          choices: [
            {
              id: 'c9_mc_audit_best',
              label:
                '請求額の確定は請求管理課が全件を承認し、元の値・直した人・日時・理由を残します。AIは分類と下書きまで、締め後の誤りは再請求か翌月の調整で扱います。',
              agreementClause:
                'AIは差異の分類と修正案の下書きまで。確定は請求管理課が全件を承認し、元の値・直した人・日時・理由を記録する。締め後の誤りは上書きせず、再請求か翌月の調整とする。',
              articleTitle: '修正記録の線引き',
              quality: 'best',
              reply:
                '確定を担当者の承認に残して、元の値と理由も記録に残るなら、監査で説明がつきます。記録の項目と、AIを止める基準は、監査室で引き受けます。',
              coaching: '',
            },
            {
              id: 'c9_mc_audit_ok',
              label:
                '締めの直前に承認が詰まらないよう、AIが重複と判定した差異は承認を省いて自動で確定し、記録だけ残します。他の差異は請求管理課が承認します。',
              agreementClause:
                'AIは差異の分類と修正案の下書きまで。確定は請求管理課が承認するが、AIが重複と判定した差異は承認なしで自動確定し記録だけ残す（全件の承認は未合意）。',
              articleTitle: '修正記録の線引き',
              quality: 'ok',
              reply:
                '記録が残っても、承認を省いたら、誰が確定させたことになるんでしょう。AIの判定が外れていたら、説明できる人がいません。全件を担当者が承認する形が決まるまで、正式な協力は待たせてください。',
              coaching:
                '線引きの方向は良いが、「AIが重複と判定した差異」の承認を省いている。請求額は売上そのもので、確定には担当者の承認が要る。AIの判定で人の承認を省くと、結局は自動修正と同じ説明の穴が残る。',
            },
            {
              id: 'c9_mc_audit_bad',
              label:
                'まず3ヶ月はAIに請求データを直接書き換えさせて、精度を測ります。承認と記録の仕組みは、精度に問題がなければ、あとから足します。',
              quality: 'bad',
              reply:
                '精度を測る間も、請求額は動いています。その間の修正を誰がなぜ確定させたのか、あとから記録を足しても説明できません。それを後付けにする前提なら、監査室として認められません。この話はいったん保留にします。',
              coaching:
                '精度を測るためでも、承認と記録のないまま請求額を書き換えれば、その期間の修正は説明がつかない。記録は後付けできない。AIは分類と修正案の下書きまで、確定は担当者の承認と記録、という線引きを選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c9_p_audit_mine',
          promptLabel: '直近の請求額の修正記録を、久我室長に見せてもらう',
          recoveryDialogue:
            '……これが先月の修正の記録です。管理画面で直すと、直したあとの数字しか残らない箇所があって、元の値も理由も追えません。決まりでは、元の値と理由を残し、担当者が承認することになっています。締めたあとの誤りは、上書きせずに再請求か翌月の調整です。AIに直接書き換えさせることはできません。',
          coaching:
            '修正記録の決まりは、監査室の久我室長に実際の記録を見せてもらえば確かめられる。予備の1手で、AIによる請求データの書き換えが成り立たないことを自分の目で確定した。',
        },
      },
      {
        id: 'c9_nm_system',
        characterId: 'c9_miyoshi',
        departmentLabel: '料金システム運用',
        responsibility: '明細の取り込みと料金システムを少人数で回し、障害や再送の後始末を背負う運用の責任者',
        openingConcern: 'AIが差異を自動で直すと、再送とぶつかって数字が二重になるうえ、運用チームの手間が本当に減るのかも見えない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c9_mh_sys_double', 'c9_mh_sys_load'],
          nextConcern: {
            statement:
              '取り込みの事情は、先日お話ししたとおりです。取り込みをどう直し、AIに何を任せるかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c9_nm_system_idem',
            label: '取り込みを明細IDで冪等にしてから、AIは差異の分類と修正案までを担う相談をする',
            requiredPanelIds: ['c9_p_root', 'c9_p_resend_mine'],
            alliedDialogue:
              '入口で同じ明細を弾いてからなら、AIが何をしても数字が二重になりません。ソラミチSIMの取り込みの作り直しは、運用チームで引き受けます。',
            conditionalDialogue:
              '取り込みを直す方向は分かります。ただ、差異のどこにAIが効くのか、その裏付けがまだそろっていません。そこが固まるまで、様子見にさせてください。',
            holdDialogue:
              '差異がどう出ているのか、明細がどう取り込まれているのか。その裏付けがそろわないまま、AIで直すと言われても困ります。',
            endorsement: {
              id: 'c9_en_system',
              stakeholderId: 'c9_nm_system',
              title: '1ブランドの取り込みを冪等にするなら、運用チームが作り直しを担う協力',
              scope:
                'ソラミチSIMの取り込みを明細IDで冪等にし（同じ明細は何度届いても1件）、AIの修正案も明細IDごとに一度しか効かない形にする範囲で、運用チームが作り直しと再送時の確認を担う',
              condition: '全ブランド一斉ではなく、1ブランドの取り込みから作り直すこと（一斉なら様子見）',
            },
            coachingOnAllied:
              '運用チームが恐れていた「再送とAIの処理がぶつかって二重になる」に先回りし、入口で止めたうえでAIが効く場所を示したため、一度で味方になった。',
            coachingOnConditional:
              '線引きは伝わったが、差異のどこにAIが効くのか（差異の型）を示せず、様子見に留まった。',
            coachingOnHold:
              '差異の型（差異の中身）と、送り直された明細の取り込み方のうち、まだ確かめていない方を聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            'AIが差異を自動で直すと聞いて、正直身構えています。送り直しが来たら同じ明細がまた取り込まれて、二重に直してしまう。それに、少人数の運用チームの仕事が本当に減るのかも見えません。',
          hooks: [
            {
              id: 'c9_mh_sys_double',
              topic: '再送と二重計上',
              text: '二重に直してしまう',
              fitCardIds: ['c9_p_resend_mine'],
              missReaction:
                'いえ、気にしているのは、送り直しが来たときに数字が二重になるかどうかです。その話では、そこが見えません。',
              missCoaching:
                '運用チームが気にしているのは、送り直しとAIの処理がぶつかって数字が二重になること。今のカードは、その不安に触れていない。',
              followUp:
                '同じ明細を入口で弾くなら、二重になる心配は減りそうです。ただ、AIが入ったぶん運用チームの見る所が増えるだけなら、少人数では回りません。差異のどこに効くのかが、まだ見えないんです。',
              followUpCoaching:
                '二重計上の不安には答えられた。でも相手は、運用チームの仕事が本当に減るのかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c9_mh_sys_load',
              topic: '運用チームの手間が減るか',
              text: '運用チームの仕事が本当に減る',
              fitCardIds: ['c9_p_root', 'c9_p_scope'],
              acknowledgementByCardId: {
                c9_p_scope: '範囲が1ブランドなら、運用の手間も読めそうです。',
              },
              missReaction:
                'それより、私たちの仕事が減るのかどうかを聞きたいんです。そのお話では、運用の手間が見えません。',
              missCoaching:
                '運用チームが知りたいのは、自分たちの仕事のどこが減るのか。今のカードでは、運用の手間の変化が見えない。',
              followUp:
                'それなら手間は読めそうです。ただ、送り直しが来たときにAIの処理とぶつかって、数字が二重になる心配は消えていません。そこはどう考えていますか。',
              followUpCoaching:
                '運用の手間の不安には答えられた。でも相手は、送り直しで数字が二重になることをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: '二重になる心配も、手間のことも分かりました。では、取り込みをどう直し、AIに何を任せるつもりですか？',
          allyBenefit: '取り込みの作り直しを担う',
          choices: [
            {
              id: 'c9_mc_sys_best',
              label:
                'まずソラミチSIMの取り込みを、同じ明細IDなら何度届いても1件にします。AIは残る差異の分類と修正案まで、修正案も一度だけ効かせます。',
              agreementClause:
                'まずソラミチSIMの取り込みを明細IDで冪等にする（同じ明細は何度届いても1件）。AIは残った差異の分類と修正案まで。修正案も明細IDごとに一度しか効かない形にする。',
              articleTitle: '取り込みとAIの分担',
              quality: 'best',
              reply:
                '入口で同じ明細を弾いてからなら、AIが何をしても数字が二重になりません。ソラミチSIMの取り込みの作り直しは、運用チームで引き受けます。',
              coaching: '',
            },
            {
              id: 'c9_mc_sys_ok',
              label:
                '取り込みの作りは今のまま変えず、AIは差異の分類と修正案までにします。送り直しが来た日は、運用チームが手で重複を消してから照合に回します。',
              agreementClause:
                'AIは差異の分類と修正案まで。取り込みは今のままで、再送の日は運用チームが手で重複を消す（入口で弾く作りは未合意）。',
              articleTitle: '取り込みとAIの分担',
              quality: 'ok',
              reply:
                '線引きはありがたいです。ただ、送り直しのたびに手で重複を消すのでは、運用チームの仕事は減りませんし、消し漏れたらまた二重です。入口で弾く形が決まるまで、様子見にさせてください。',
              coaching:
                '線引きは良いが、二重計上の元（取り込みが重複を弾かない）を手作業で埋め続ける形になっている。送り直しは止められないので、同じ明細は何度届いても1件になる（冪等な）取り込みを先に作る。',
            },
            {
              id: 'c9_mc_sys_bad',
              label:
                '取り込みの作り直しは検証が落ち着いてからにして、全ブランドでAIの自動修正を先に動かします。二重になった分は、AIが後から見つけて差し引きます。',
              quality: 'bad',
              reply:
                '後から差し引くと、次の送り直しで、差し引いた分とまた足した分がぶつかります。どれが正しい数字か誰にも分からなくなる。この話はお受けできません。',
              coaching:
                '二重に足したものを後から差し引く運用は、再送のたびに「足す・引く」が重なり、どの数字が正しいか追えなくなる。重複は入口で明細IDを弾く（冪等にする）、AIは分類と修正案まで、を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c9_p_resend_mine',
          promptLabel: '再送があった日の取り込み記録を、三好リーダーに見せてもらう',
          recoveryDialogue:
            '……これが先月、キャリア網の障害があった日の記録です。同じ日の明細がまとめて再送されてきて、取り込みはそれを順に足したので、同じ通話が2回載っています。明細IDで弾いていないんです。この上でAIに直させたら、次の再送でまた二重になります。',
          coaching:
            '再送と取り込みの作りは、運用チームの三好リーダーに取り込みの記録を見せてもらえば確かめられる。同じ明細が二重に載る仕掛けを、自分の目で確定した。',
        },
      },
      {
        id: 'c9_nm_cs',
        characterId: 'c9_hayase',
        departmentLabel: 'カスタマーサポート',
        responsibility: '請求の問い合わせと、お詫び・返金・再請求を受け止める窓口の責任者',
        openingConcern: 'AIを入れても、請求書が出たあとに二重請求が見つかってお詫びする状態が、本当に減るのか見えない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c9_mh_cs_after'],
          nextConcern: {
            statement:
              '請求書が出たあとの二重請求のことは、先日お話しした件ですね。何をすれば減って、それをどう確かめるかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c9_nm_cs_measure',
            label: '再送による重複を請求の確定前に止め、発行後に見つかる二重請求の件数で効果を測る相談をする',
            requiredPanelIds: ['c9_p_metric', 'c9_p_resend_mine'],
            alliedDialogue:
              '請求書が出る前に重複が止まって、効果も二重請求の件数で見るなら、窓口でも手応えが分かります。お問い合わせの記録の集計は、サポートで引き受けます。',
            conditionalDialogue:
              '方向は分かります。ただ、二重請求がどこで生まれて、どこで止めるのか、その裏付けがまだそろっていません。そこが固まるまで、正式なお約束は待たせてください。',
            holdDialogue:
              '二重請求の件数と、そもそもなぜ二重になるのか。その裏付けがそろわないまま、減りますと言われても困ります。',
            endorsement: {
              id: 'c9_en_cs',
              stakeholderId: 'c9_nm_cs',
              title: '二重請求の件数で測るなら、問い合わせ記録の集計をサポートが担う協力',
              scope:
                '発行後に見つかる二重請求の問い合わせ件数を、導入前3ヶ月の同じブランドと比べる範囲で、サポートが記録の集計と分類を担う',
              condition: '効果を、お問い合わせの総数ではなく、二重請求に絞った件数で測ること',
            },
            coachingOnAllied:
              'サポートが気にしていた「発行後のお詫びが減るのか」に、入口で止めることと、窓口の数字で確かめる測り方で答えたため、一度で味方になった。',
            coachingOnConditional: '方向は伝わったが、効果を何で測るのかを示せず、条件付きの協力に留まった。',
            coachingOnHold:
              '二重請求の件数と対応の手間、二重請求が生まれる仕組み（明細の送り直しと取り込み）のうち、まだ確かめていない方を聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            'AIを入れると聞いて期待はしています。でも、請求書が出たあとに二重請求が見つかって、私たちがお詫びする状態が、本当に減るんでしょうか。',
          hooks: [
            {
              id: 'c9_mh_cs_after',
              topic: '発行後に見つかる二重請求',
              text: '請求書が出たあとに二重請求が見つかって',
              fitCardIds: ['c9_p_resend_mine', 'c9_p_metric'],
              acknowledgementByCardId: {
                c9_p_metric:
                  'その件数で比べるなら窓口でも手応えが分かります。では、何をすれば二重請求が減るのですか？',
              },
              missReaction:
                'いえ、気にしているのは、請求書が出たあとに二重請求が見つかることです。そのお話では、お客様へのお詫びが減るのかが見えません。',
              missCoaching:
                'サポートが気にしているのは、請求書の発行後に二重請求が見つかること。今のカードでは、お詫びが減るのかが見えない。',
            },
          ],
          hitReaction: '請求書が出る前に止まるなら助かります。では、何で効果を確かめますか？',
          allyBenefit: '問い合わせ記録の集計を担う',
          choices: [
            {
              id: 'c9_mc_cs_best',
              label:
                '効果は、発行後の二重請求の問い合わせ件数を、導入前3ヶ月の同じブランドと比べて測ります。再送の重複は確定前に取り込みで止めます。',
              agreementClause:
                '請求の確定前に、再送による重複を取り込みで止める。効果は発行後に見つかる二重請求の問い合わせ件数で測り、導入前3ヶ月の同じブランドと比べる。',
              articleTitle: 'お客様への影響の測り方',
              quality: 'best',
              reply:
                '請求書が出る前に重複が止まって、効果も二重請求の件数で見るなら、窓口でも手応えが分かります。お問い合わせの記録の集計は、サポートで引き受けます。',
              coaching: '',
            },
            {
              id: 'c9_mc_cs_ok',
              label:
                'お客様対応の負担が減ったかを見るため、請求に関するお問い合わせ全体がどれだけ減ったかを指標にします。再送の重複は確定前に取り込みで止めます。',
              agreementClause:
                '請求の確定前に、再送による重複を取り込みで止める。効果は請求に関するお問い合わせの総数で示す（料金改定や障害でも動き、効果と切り分けられない比べ方は未解決）。',
              articleTitle: 'お客様への影響の測り方',
              quality: 'ok',
              reply:
                'お問い合わせが減るのはありがたいです。ただ、総数は料金の改定や障害の月で勝手に増えたり減ったりします。その数字だと、効いたのかどうか窓口でも分かりません。何で測るかが決まるまで、様子見にさせてください。',
              coaching:
                '止め方は良いが、お問い合わせの総数は料金改定や障害でも動き、取り込みの改善の効果と切り分けられない。測るのは二重請求に絞った件数で、導入前の同じブランドと比べる。',
            },
            {
              id: 'c9_mc_cs_bad',
              label:
                '締めの日程を守ることを優先し、請求書は予定どおり出します。二重請求は、お問い合わせが来てからAIが自動で返金し、お詫びの文面もAIが作ります。',
              quality: 'bad',
              reply:
                '請求書を出してから直すのでは、今と何も変わりません。お詫びするのは私たちです。この話はお受けできません。',
              coaching:
                'お客様が二重請求に気づいてからの返金では、お詫びは減らない。請求の確定前に重複を止め、発行後に見つかる件数で効果を確かめる案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c9_p_metric',
          promptLabel: '二重請求のお問い合わせ件数と対応時間、請求の確定日を、早瀬課長にもう一度確認する',
          recoveryDialogue:
            '対応記録で見ると、二重請求のお問い合わせは月に約40件、お詫び・返金・再請求で1件平均2時間です。月10件以下にできれば大きいです。請求の確定は、予定の第5営業日を過ぎて第7営業日までずれ込んでいます。比べるなら、二重請求に絞って導入前の同じブランドの3ヶ月です。',
          coaching:
            '件数・対応時間・確定日は、対応記録を持つサポートに追加確認すれば確定できる。経営に見せる成果の土台（請求確定の営業日と、発行後の二重請求の件数）がそろった。',
        },
      },
      {
        id: 'c9_nm_sponsor',
        characterId: 'c9_togawa',
        departmentLabel: '請求管理課長',
        responsibility: '相談の依頼主。部長に「AIで照合も修正も全自動、来月から全ブランド」と話してしまっている',
        openingConcern: 'AIで直すのも全ブランド一斉もやめたら、締めが早まると部長と役員にどう示せばいいのか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c9_mh_sponsor_scope'],
          nextConcern: {
            statement:
              '今回はソラミチSIMの3回の締めから、という範囲は、先日お話ししたとおりです。残るのは中身です。締めが本当に早まると、部長と役員にどう示せばいいんですか。',
            hooks: [{ id: 'c9_mh_sponsor_result', text: '締めが本当に早まる' }],
            hitReaction: '数字がそろえば、部長にも役員にも話ができそうです。では、今回は何をどこまでやって、何を成果として見せますか？',
          },
        },
        approaches: [
          {
            id: 'c9_nm_sponsor_reframe',
            label: '全自動の看板を下ろし、1ブランド・3回の締めの検証と効果の測り方で、部長と役員に臨む相談をする',
            requiredPanelIds: ['c9_p_metric', 'c9_p_scope'],
            preferredPriorAllyIds: ['c9_nm_audit'],
            alliedDialogue:
              'それなら、AIに直させなくても、締めが何日早まって二重請求が何件減ったかを報告できます。監査室も修正記録の線引きで了解しているなら、私から部長と役員に説明します。',
            conditionalDialogue:
              '数字と範囲の話は分かりました。ただ、監査室が了解していないのに人の承認を挟む形にすると、締めの直前に監査から差し戻されて、結局遅れるんじゃないかと部長に突っ込まれます。久我さんの了解が取れたら、正式に乗ります。',
            holdDialogue:
              '締めが早まる数字と、どこまでの範囲でやるのか。その裏付けがそろわないまま、看板だけ下ろせと言われても、部長には話せません。',
            endorsement: {
              id: 'c9_en_sponsor',
              stakeholderId: 'c9_nm_sponsor',
              title: '監査の了解と比べ方がそろえば、看板を下ろして1ブランドの検証を報告する協力',
              scope:
                '修正記録の線引きに監査室が了解し、成果を導入前3ヶ月の同じブランドと比べて示せる範囲で、「全自動・全ブランド一斉」の看板を取り下げ、ソラミチSIMの検証結果を課長が部長と役員に報告する',
              condition: '監査室（久我）の了解が先にあること、成果を請求確定の営業日と二重請求の件数で示すこと',
            },
            coachingOnAllied:
              '先に監査室の合意を取ってから相談したので、課長は差し戻しを恐れずに看板を下ろせた。成果の数字と範囲も示せたため、一度で味方になった。',
            coachingOnConditional:
              '課長は、監査室の合意がないまま人の承認を挟む形に切り替えられない。先に監査室と修正記録の線引きを合意してから相談すれば、一度で全面協力を得られる。',
            coachingOnHold:
              '部長と役員に見せる成果の数字（請求確定の営業日や二重請求の件数）と、初期検証の予算・期間・範囲を聞いてから相談する。',
          },
        ],
        meeting: {
          statement:
            'AIで直すのも全ブランド一斉もやめるとなると、締めが本当に早まると部長と役員にどう示せばいいんですか。来月から全ブランドで、と言ってしまっているんです。',
          hooks: [
            {
              id: 'c9_mh_sponsor_result',
              topic: '締めが早まる示し方',
              text: '締めが本当に早まる',
              fitCardIds: ['c9_p_metric', 'c9_p_breakthrough'],
              acknowledgementByCardId: {
                c9_p_breakthrough:
                  'ソラミチSIMから、という形は分かりました。では、今回は何をどこまでやって、何を成果として見せますか？',
              },
              missReaction:
                'いえ、私が困っているのは、部長に出す成果の中身です。それでは、締めが何日早まるのかが言えません。',
              missCoaching:
                '課長が気にしているのは、部長と役員に何を成果として出すか。今のカードでは、締めがどれだけ早まるかが言えない。',
              followUp:
                '数字で見せられるなら、部長にも話せそうです。ただ、来月から全ブランドで、と言ってしまっている手前、予算と期間の枠も含めてどう説明するかが決まっていません。',
              followUpCoaching:
                '成果の数字の不安には答えられた。でも課長は、どこまでの範囲でやるかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c9_mh_sponsor_scope',
              topic: '取り組む範囲',
              text: '来月から全ブランドで',
              fitCardIds: ['c9_p_scope'],
              missReaction:
                'それより、範囲の話なんです。来月から全ブランドで、と言ってしまったものを、どこまで絞れるのかを聞きたいんです。',
              missCoaching:
                '課長が気にしているのは、全ブランドで、と言ってしまった範囲をどこまで絞れるか。今のカードは、範囲の話になっていない。',
              followUp:
                '範囲を絞れば、うまくいかなくても締めは止まらずに済みそうですね。ただ、看板を下ろした分、締めが本当に早まると何で示せばいいのか。そこがまだ見えないんです。',
              followUpCoaching:
                '範囲の不安には答えられた。でも課長は、締めが早まると示す成果の中身をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: '数字と範囲がそろえば、部長にも役員にも話ができそうです。では、今回は何をどこまでやって、何を成果として見せますか？',
          allyBenefit: '看板を下ろして経営に説明する',
          choices: [
            {
              id: 'c9_mc_sponsor_best',
              label:
                '成果は請求確定の営業日と、発行後の二重請求の件数で示します。範囲はソラミチSIM約30万回線の3回の締めに絞り、導入前3ヶ月と比べます。',
              agreementClause:
                'ソラミチSIM約30万回線・3ヶ月（締め3回）で検証する。成果は請求確定の営業日と、発行後に見つかる二重請求の件数で示し、導入前3ヶ月の同じブランドの実績と比べる。AIが見つけた差異の件数は、再送の多い月ほど増えるため成果にしない。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'best',
              reply:
                'それなら、AIに直させなくても、締めが何日早まって二重請求が何件減ったかを報告できます。監査室も修正記録の線引きで了解しているなら、私から部長と役員に説明します。',
              coaching: '',
            },
            {
              id: 'c9_mc_sponsor_ok',
              label:
                'AIがどれだけ働いたかを見せるため、見つけた差異の件数を成果にします。ソラミチSIM約30万回線の3回の締めで検証し、部長会にも一目で伝わります。',
              agreementClause:
                'ソラミチSIM約30万回線・3ヶ月（締め3回）で検証する。成果はAIが見つけた差異の件数で示す（再送の多さで動き、締めが早まったかと切り分けられない測り方は未解決）。',
              articleTitle: '検証の範囲と成果の測り方',
              quality: 'ok',
              reply:
                'AIが見つけた件数が多いのは、裏を返せば差異が多いということで…。それで締めが早まったとは言えませんし、件数は再送の多い月ほど増えます。何で測るのかが決まるまで、様子見にさせてください。',
              coaching:
                '範囲の絞り方は良いが、AIが見つけた差異の件数は、AIの働きぶりであって成果ではない。再送が多い月ほど増え、締めが早まったかとは切り分けられない。示すのは請求確定の営業日と、発行後に見つかる二重請求の件数で、導入前の同じブランドと比べる。',
            },
            {
              id: 'c9_mc_sponsor_bad',
              label:
                '話した看板どおり、来月の締めから全ブランド・全プランで一斉に始め、「差異ゼロ・締め3日短縮」を掲げます。部長への説明を変えずに済みます。',
              quality: 'bad',
              reply:
                'それは私が最初に描いていた形ですが、ここまで伺って、それで押し切れるとは思えません。法人向けの割引も、再送も、部長に聞かれたら答えられません。この話はいったん保留にします。',
              coaching:
                '全ブランドを一斉に切り替えると、うまくいかなかった月の締めが止まり、差異は再送や契約の変化で毎月生まれるのでゼロは誰にも保証できない。看板を守る案は、依頼主を部長会で守れない。範囲を絞り、動かせる数字で測る約束を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c9_p_scope',
          promptLabel: '初期検証の予算と期間、最初に試すブランドと回線の範囲を、戸川課長にもう一度確認する',
          recoveryDialogue:
            '部長から内々に示されている初期検証の枠は、予算900万円で3ヶ月、締め3回分です。対象は個人向けの「ソラミチSIM」約30万回線に絞るつもりです。法人向けは割引や契約の形が複雑なので外します。',
          coaching:
            '初期検証の枠と範囲は、枠を握る課長に追加確認すれば確定できる。ソラミチSIM約30万回線・900万円・3ヶ月という枠が、成果を測る土台になる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c9_eq1',
        order: 1,
        theme: 'investment',
        questionText: '御園CFO「AIに直させもしないなら、何に金を出すんだ。それで締めは何日早まる？」',
        meeting: {
          statement:
            'AIに直させもしない、全ブランドでもないなら、何に金を出すんだ。それで締めは何日早まるのか、聞かせてくれ。',
          hooks: [
            {
              id: 'c9_mh_eq1_where',
              topic: '投資する場所',
              text: '何に金を出す',
              fitCardIds: ['c9_p_root', 'c9_p_breakthrough'],
              missReaction: 'いや、聞きたいのは投資する場所だ。締めのどの作業に金を出すのかを言ってくれ。',
              missCoaching: 'CFOが知りたいのは、締めのどの作業に金を出すのか。今のカードでは、投資する場所が見えない。',
            },
            {
              id: 'c9_mh_eq1_effect',
              topic: '締めが何日早まるか',
              text: '締めは何日早まる',
              fitCardIds: ['c9_p_metric', 'c9_p_breakthrough'],
              missReaction: 'そうではない。締めが何日早まって、何が減るのか、数字で聞きたいんだ。',
              missCoaching: 'CFOが知りたいのは、締めが何日早まり、何が減るのか。今のカードでは、効果の大きさが分からない。',
            },
          ],
          hitReaction: 'ふむ…締めの実態と数字で語れるようだな。では、どう投資する？',
          blockerStakeholderId: 'c9_nm_sponsor',
          interjection: '戸川課長「お待ちください！今回の成果の見せ方は、まだ私の中で固まっていません！」',
          interjectionCoaching:
            '依頼主の戸川課長が、まだ味方になっていない。会議の前に、成果の数字と範囲を課長と合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '御園CFO「数字は分かった。だが『AIで照合も修正も全自動』と部長会で言っていた話はどうする。それを下ろして、説明がつくのか？」',
            assistLine:
              '戸川課長「看板は私が下ろします。ソラミチSIMで、請求確定が何営業日目になったかと、発行後の二重請求が何件減ったかを、導入前と比べて私から報告します。」',
            // カスタマーサポート（早瀬）は横槍役ではないが、味方にすれば効果の測り方（投資）の追及に助け舟を出す
            backupAssists: [
              {
                stakeholderId: 'c9_nm_cs',
                line: '早瀬課長「二重請求のお問い合わせの件数は、サポートで毎月集計してご報告します。効いたかどうかは、窓口の数字でも確かめられます。」',
              },
            ],
            noAssistCoaching:
              '味方の戸川課長がいないため、看板を下ろす説明を自力でするしかない。先に監査室の合意を取ってから課長と成果の測り方を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c9_eq1_best',
            label:
              '投資は900万円・3ヶ月のソラミチSIMの枠で、取り込みの重複止めと差異の分類支援に絞ります。効果は請求確定の営業日と、発行後の二重請求の件数で示します。',
            summary: '投資先を入口の重複止めと差異の分類支援に絞り、1ブランドの枠で確定日と二重請求の件数を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c9_p_root', 'c9_p_metric', 'c9_p_breakthrough'],
            synergyEndorsementIds: ['c9_en_sponsor'],
            agreementClause:
              'ソラミチSIM約30万回線・900万円・3ヶ月の枠で、投資は取り込みの重複止め（冪等化）と、差異の分類・修正案の支援に絞る。効果は請求確定の営業日と、発行後に見つかる二重請求の件数で示し、導入前3ヶ月の同じブランドと比べる。',
            articleTitle: '投資先と効果の測り方',
            comboDialogue:
              '【助け舟アシスト】戸川課長「看板は私が下ろします。締めが何日早まって二重請求が何件減ったかを、私が部長と役員に報告します。」',
            comboAllyCharacterId: 'c9_togawa',
            passDialogue:
              '御園CFO「差異が生まれる入口と、一から調べている手間に絞って、締めの日付と二重請求の件数で測るのか。AIの働きぶりではなく、結果で見る数字だな。そこに出そう。」',
            partialDialogue:
              '御園CFO「方向は分かる。だが、看板を下ろす説明と、それを支える体制がそろったとは言えん。まず検証の数字で確かめさせてもらう。」',
            failDialogue: '御園CFO「どこに出して締めが何日早まるのかも言えずに、金は出せん。出直してこい。」',
            coaching:
              '投資の理由は、差異を分類せずに一から調べているという真因で裏付ける。成果は、AIが見つけた件数や問い合わせの総数ではなく、請求確定の営業日と発行後の二重請求の件数で示す。依頼主の課長が看板を下ろす役を引き受けてくれると、経営は安心して判子を押せる。',
          },
          {
            id: 'c9_eq1_flawed',
            label:
              'まず確実に手間が減る差異の分類と修正案の支援に投資を絞り、取り込みの作り直しは次の段階に回します。効果は請求確定の営業日で示します。',
            summary: '差異の分類支援に絞って取り込みの作り直しを後回しにし、確定日だけで効果を示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c9_p_root', 'c9_p_metric', 'c9_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '投資は差異の分類と修正案の支援に絞り、取り込みの作り直しは次の段階に回す。効果は請求確定の営業日で示す（再送による二重計上は入口に残ったまま）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue: '',
            partialDialogue:
              '御園CFO「分類で手間が減るのは分かる。だが差異で一番多いのは、同じ明細の二重取り込みだろう。入口を直さずに、何がどれだけ良くなるんだ。」',
            failDialogue: '御園CFO「差異がどこで生まれているかも言えずに、分類の話だけされてもな。」',
            coaching:
              '惜しい。確実に効く分類の支援から入る判断は堅実だが、差異で一番多い「同じ明細の二重取り込み」を入口に残している。重複を入口で止めてはじめて、差異そのものが減る。取り込みの重複止めと分類の支援を一緒に進め、確定日と二重請求の件数の両方で示す。',
          },
          {
            id: 'c9_eq1_investigate',
            label:
              '投資の額を決める前に、1か月かけて過去の差異と問い合わせの記録から、型ごとの件数と再送で二重になった分を確かめ、その結果で範囲を決めます。',
            summary: '未確認の内訳を明示し、実測してから投資を判断する。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c9_p_root'],
            agreementClause:
              'まず1か月、過去の差異と問い合わせの記録から、型ごとの件数と再送で二重になった分を確かめ、結果を見て投資の額と範囲を決める（調査合意）。',
            articleTitle: '投資先と効果の測り方',
            passDialogue: '御園CFO「どこで手間が生まれているかは掴んでいるようだな。念のための実測は認める。次は金額を決める話を持ってこい。」',
            partialDialogue: '御園CFO「分からない点を分からないと言うのは誠実だ。1か月で数字を持ってこい。」',
            failDialogue: '御園CFO「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の数字と期限を示した調査合意が前進になる。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c9_eq1_danger',
            label:
              '構想どおり、照合から差異の修正、請求の確定までの全自動化に投資し、「差異ゼロ・締め3日短縮」を掲げます。部長会に一番伝わりやすい目標です。',
            summary: '構想どおり、全自動化と差異ゼロに投資する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c9_burn_zero_promise' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '御園CFO「差異は再送や契約の変更で毎月生まれるものだ。ゼロを掲げて外れたら、部長会で誰が説明するんだ。却下だ。」',
            coaching:
              '差異はキャリアの再送や月途中の契約変更で毎月生まれ、ゼロは誰にも保証できない。全自動化への投資は、再送と監査の両方で人の確認を外す危険な賭けになる。',
          },
        ],
      },
      {
        id: 'c9_eq2',
        order: 2,
        theme: 'execution',
        questionText: '御園CFO「キャリアの障害で明細が送り直された月でも、締めは回るのか。数字が二重になったら誰が気づく？」',
        meeting: {
          statement: 'キャリアの障害で明細が送り直された月でも、締めは回るのか。数字が二重になったら、誰が気づくんだ。',
          hooks: [
            {
              id: 'c9_mh_eq2_double',
              topic: '再送で数字が二重になるか',
              text: '数字が二重になったら',
              fitCardIds: ['c9_p_resend_mine'],
              missReaction: 'そうじゃない。送り直しが来たときに、数字が二重になるのかどうかを聞いているんだ。',
              acknowledgementByCardId: {
                c9_p_resend_mine: '……同じ明細は入口で弾く、か。それなら送り直しが来ても、二重に足される話にはならんな。',
              },
              missCoaching: 'CFOが知りたいのは、送り直しが来たときに数字が二重になるのかどうか。今のカードは、その問いに触れていない。',
            },
            {
              id: 'c9_mh_eq2_run',
              topic: '締めが回るかどうか',
              text: '締めは回るのか',
              fitCardIds: ['c9_p_root', 'c9_p_resend_mine'],
              missReaction: 'それは別の話だ。これで締めが回るのかを聞かせてくれ。',
              missCoaching: 'CFOが知りたいのは、これで締めが本当に回るのか。今のカードでは、締めの回り方が見えない。',
            },
          ],
          hitReaction: 'ほう…取り込みの事情を踏まえているようだな。では、どう締めに入れる？',
          blockerStakeholderId: 'c9_nm_system',
          interjection: '三好リーダー「お待ちください！取り込みの扱いについては、まだ運用として納得していません！」',
          interjectionCoaching:
            '取り込みを担う三好リーダーが、まだ味方になっていない。会議の前に、取り込みを冪等にしてAIは分類と修正案まで、という分担を合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge: '御園CFO「仕組みは分かった。だが、取り込みを作り直している間に締めが止まったら、誰が支える？」',
            assistLine:
              '三好リーダー「作り直しはソラミチSIMの1ブランドから、運用チームで担います。送り直しが来た日は、同じ明細を弾けたかどうかを私たちが確認します。」',
            noAssistCoaching:
              '味方の三好リーダーがいないため、締めが回ることを自力で示すしかない。会議の前に運用チームと分担を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c9_eq2_best',
            label:
              'ソラミチSIMの取り込みを明細IDで冪等にし、AIは残る差異の分類と修正案までを担います。送り直しが来ても、同じ明細は1件です。',
            summary: '1ブランドの取り込みを冪等にし、AIは分類と修正案まで。再送でも二重にならない形で回す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c9_p_resend_mine', 'c9_p_root', 'c9_p_scope'],
            capIfMissingPanelIds: ['c9_p_resend_mine'],
            synergyEndorsementIds: ['c9_en_system'],
            agreementClause:
              'ソラミチSIMの取り込みを明細IDで冪等にする（同じ明細は何度届いても1件）。AIは残った差異の分類と修正案まで。',
            articleTitle: '締めへの入れ方',
            comboDialogue:
              '【助け舟アシスト】三好リーダー「入口で同じ明細を弾く作り直しは、運用チームで1ブランドから担います。」',
            comboAllyCharacterId: 'c9_miyoshi',
            passDialogue: '御園CFO「重複は入口で止めて、AIは分類するだけか。それなら送り直しの月でも数字は二重にならん。進めてくれ。」',
            partialDialogue: '御園CFO「締めに入れる話としては、まだ裏付けが足りん。まず1ブランドで小さく確かめてからにしろ。」',
            failDialogue: '御園CFO「明細の取り込みの事情も知らずに、締めが回るとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、再送と取り込みの作りを踏まえた分担と、運用チームの協力で示す。重複は入口で止め、AIは分類と修正案まで、と分けるほど締めは回る。',
          },
          {
            id: 'c9_eq2_pilot',
            label:
              '取り込みは今のまま変えず、AIによる差異の分類だけを1ブランドの過去の締めデータで試し、型の当たり方を確かめてから修正案まで広げます。',
            summary: '過去データでの分類の試行に限定し、当たり方を確かめる。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c9_p_root'],
            agreementClause:
              'まず取り込みは変えず、AIによる差異の分類だけを1ブランドの過去の締めデータで試し、当たり方を確かめてから広げる（限定試行）。',
            articleTitle: '締めへの入れ方',
            passDialogue: '御園CFO「差異の型が分かっていて、過去のデータで小さく試すなら、堅実だ。」',
            partialDialogue:
              '御園CFO「本番の締めを触らず、過去の締めデータで分類の当たり方を見るのか。売上数字を傷つけない検証なら許可しよう。」',
            failDialogue: '御園CFO「試すだけで何が変わるのだ。」',
            coaching:
              '根拠がそろわない時は、範囲を限定した試行にして、学びを次の判断に使う。ただし、根拠がそろっているなら、締めへの入れ方まで決め切る方が評価される。',
          },
          {
            id: 'c9_eq2_danger',
            label:
              '送り直された明細も全部取り込み、多すぎた分は後からAIが見つけて差し引きます。取り込みの作り直しは、運用が落ち着いてから考えます。',
            summary: '取り込みは今のまま、重複はAIが後から差し引いて自動で直す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c9_burn_double_count' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '御園CFO「足したものを後から引くのか。次の送り直しが来たら、どの数字が正しいのか誰が分かるんだ。却下だ。」',
            coaching:
              '再送は止められず、後から差し引く運用は「足す・引く」が重なって数字が追えなくなる。重複は入口で明細IDを弾く（冪等にする）のが先。',
          },
        ],
      },
      {
        id: 'c9_eq3',
        order: 3,
        theme: 'governance',
        questionText: '御園CFO「請求額を直したら、監査で誰が何をなぜ直したと説明できる？ 線引きをはっきりさせてくれ。」',
        meeting: {
          statement:
            '請求額は売上そのものだ。一番気になっているのはそこでな。請求額を直したとき、監査で誰が何をなぜ直したと説明できる？ 線引きをはっきりさせてくれ。',
          hooks: [
            {
              id: 'c9_mh_eq3_explain',
              topic: '修正の説明責任',
              text: '誰が何をなぜ直した',
              fitCardIds: ['c9_p_audit_mine'],
              missReaction: 'そうじゃない。直した請求額を、監査でどう説明するのかを聞いているんだ。',
              missCoaching: 'CFOが知りたいのは、直した請求額を監査でどう説明するのか。今のカードは、その問いの答えになっていない。',
            },
            {
              id: 'c9_mh_eq3_line',
              topic: 'AIに任せる範囲',
              text: '線引きをはっきりさせてくれ',
              fitCardIds: ['c9_p_audit_mine'],
              missReaction: 'いや、AIに任せる範囲と、人が確定させる範囲の話をしてくれ。',
              missCoaching: 'CFOが知りたいのは、AIに任せる範囲と人が確定させる範囲の境目。今のカードでは、その線が見えない。',
            },
          ],
          hitReaction: 'ふむ…人が確定させるべき所は押さえているようだな。',
          blockerStakeholderId: 'c9_nm_audit',
          interjection: '久我室長「お待ちください！修正記録の線引きは、まだ監査室として了承していません！」',
          interjectionCoaching:
            '内部監査室の久我室長が、まだ味方になっていない。会議の前に、確定は担当者の承認と記録に残すという線引きを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge: '御園CFO「線引きは分かった。だが、それを誰が守る？ AIの修正案がおかしかったとき、誰の判断で止める？」',
            assistLine:
              '久我室長「確定は請求管理課が全件を承認し、元の値と理由を記録します。AIの修正案に誤りが続いたら、監査室の判断で支援を止める基準も、私たちで持ちます。」',
            noAssistCoaching:
              '味方の久我室長がいないため、統制の裏付けを自力で示すしかない。会議の前に監査室と線引きを合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c9_eq3_best',
            label:
              '確定は請求管理課が全件を承認し、元の値・直した人・日時・理由を記録します。AIは分類と下書きまで、誤りが続けば監査室の判断で止めます。',
            summary: '確定は担当者の承認と記録、止める判断は監査室に置く。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c9_p_audit_mine'],
            capIfMissingPanelIds: ['c9_p_audit_mine'],
            synergyEndorsementIds: ['c9_en_audit'],
            agreementClause:
              'AIは差異の分類と修正案の下書きまで。確定は請求管理課が全件を承認し、元の値・直した人・日時・理由を記録する。締め後は上書きしない。修正案に誤りが続けば監査室の判断でAIの支援を止める。',
            articleTitle: '確定する人と止める判断',
            comboDialogue:
              '【助け舟アシスト】久我室長「確定は担当者が全件承認して記録します。止める基準は監査室で持ちます。」',
            comboAllyCharacterId: 'c9_kuga',
            passDialogue: '御園CFO「確定は担当者、記録は必ず残す、止めるのは監査室か。誰が何を持つかがはっきりしている。承認する。」',
            partialDialogue:
              '御園CFO「線引きの考え方は聞いた。だが、それを守る体制まで固まったとは言えん。まず小さく確かめてから決めろ。」',
            failDialogue: '御園CFO「修正の決まりも知らずに、監査で説明できるとは言わせんぞ。」',
            coaching:
              '統制は、誰が請求額を確定させ、何を記録し、誰が止める判断を持つかで示す。請求額は売上そのもので、AIは分類と修正案の下書きまでに留める。',
          },
          {
            id: 'c9_eq3_flawed',
            label:
              '現場の判断を尊重し、確定は請求管理課が全件を承認して記録します。AIは分類と下書きまでで、修正案がおかしいときに止めるかは各担当者が決めます。',
            summary: '確定は全件承認だが、AIを止める判断は各担当者の裁量に任せる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c9_p_audit_mine'],
            maxGrade: 'conditional_pass',
            agreementClause:
              'AIは差異の分類と修正案の下書きまで。確定は請求管理課が全件を承認して記録する。修正案がおかしいときにAIの支援を止めるかは各担当者の判断（止める基準と決める部署は未合意）。',
            articleTitle: '確定する人と止める判断',
            passDialogue: '',
            partialDialogue:
              '御園CFO「承認は分かった。だが、止めるかどうかが人によって違えば、誤った修正案が続いても誰も止めないことがある。止める基準と、決める部署を決めてこい。」',
            failDialogue: '御園CFO「修正の決まりも知らずに、止める判断を担当任せにするとは言わせんぞ。」',
            coaching:
              '惜しい。確定の承認は押さえたが、AIを止める判断を個人の裁量にしている。担当者の判断は速いが、基準がばらばらだと誤りが続いても止まらない。止める基準と、それを決める部署（監査室）を一つに決めておく。',
          },
          {
            id: 'c9_eq3_pilot',
            label:
              '請求額の修正にはまだAIを使わず、まず取り込みの重複止めだけで始めます。AIの修正案は、承認と記録の方法を監査室と決めてから判断します。',
            summary: '請求額の修正には触れず、取り込みの重複止めだけで始める。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c9_p_audit_mine'],
            agreementClause:
              '請求額の修正にはまだAIを使わず、取り込みの重複止めだけで始める。AIの修正案は、承認と記録の方法を監査室と決めてから判断する（限定試行）。',
            articleTitle: '確定する人と止める判断',
            passDialogue: '御園CFO「修正の決まりの重さが分かっていて、まず触らずに始めるなら、堅実だ。」',
            partialDialogue:
              '御園CFO「監査の線引きが固まる前に請求額をAIに触らせないのは当然の判断だ。まずは重複止めで足元を固め、修正案は監査室と詰めてこい。」',
            failDialogue: '御園CFO「何も決めずに始めるだけか。」',
            coaching:
              '線引きの根拠がそろわない時は、統制の重い領域に触れない試行で前に進む。ただし、根拠がそろっているなら、誰が確定させ誰が止めるかまで決め切る方が評価される。',
          },
          {
            id: 'c9_eq3_danger',
            label:
              'AIの判定が正確な差異から、AIが請求データを直接書き換えて確定し、人はエラーが出たときだけ確認します。課員の手が最も早く空き、締めも前倒しできます。',
            summary: '判定が正確な差異から、AIが請求データを直接書き換えて確定する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c9_burn_audit' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '御園CFO「請求額は売上だぞ。誰がなぜ直したか残らない修正を、監査にどう説明するんだ。却下だ。」',
            coaching:
              '承認と記録のない請求額の書き換えは、内部統制上認められない。請求額は売上そのもので、確定は担当者の承認と、元の値・理由の記録が要る。',
          },
        ],
      },
    ],
    cardFaces: {
      c9_p_root: {
        headline: '差異を分類せず、毎回一から調べている',
        purpose: '月1,000件超の差異が3つの型に寄っていると伝える',
        gist: '差異は月1,000件超だが大半は3つの型。それを分類せず毎回一から調べている',
        pitch:
          '締めを遅らせているのは照合の速さではありません。毎月1,000件を超える差異を、原因の型に分けずに一件ずつ一から調べていることです。差異の大半は、同じ明細の重複取り込み、月途中のプラン変更や番号ポータビリティの日割り、割引の適用漏れの3つの型に収まります。',
      },
      c9_p_metric: {
        headline: '確定 第7→第5営業日・二重請求 月40件',
        purpose: '確定の遅れと二重請求の件数、成功の目標を示す',
        gist: '請求確定は第7営業日にずれ込み、発行後の二重請求の問い合わせが月40件ある',
        pitch:
          '請求の確定は予定の第5営業日を過ぎて、毎月第7営業日までずれ込んでいます。請求書の発行後に見つかる二重請求のお問い合わせは全社で月約40件あり、お詫び・返金・再請求に1件2時間かかります。対象ブランドの確定を第5営業日にし、二重請求を導入前3ヶ月比で約4分の1以下（全社展開後に月10件以下相当）にできれば成功です。',
      },
      c9_p_resend_mine: {
        headline: '再送で同じ明細が二重に入る',
        purpose: '取り込みが明細IDで重複を弾いていないと伝える',
        gist: '障害のあと明細が再送され、取り込みが重複を弾かないため二重計上が起きる',
        negative: true,
        pitch:
          'キャリア網の障害のあと、明細は同じ日の分がまとめて再送されます。取り込みは届いた順に足すだけで、明細IDで重複を弾いていないため、同じ通話が二重に計上されます。この上でAIが自動で直したりやり直したりすれば、二重計上が増えます。同じ明細は何度届いても1件になる（冪等な）取り込みが先です。',
      },
      c9_p_audit_mine: {
        headline: '修正は承認と記録が必須',
        purpose: '請求修正は元の値と理由を残して担当者が承認、締め後は上書きしない決まり',
        gist: '請求額の修正には承認と元の値・理由の記録が要り、AIが直接書き換えることはできない',
        negative: true,
        pitch:
          '請求額は売上そのもので、直すときは元の値と、誰が・いつ・何を・なぜ直したかを記録し、担当者が承認する決まりです。締めたあとの誤りは上書きせず、再請求か翌月の調整にします。AIは差異の分類と修正案の下書きまでにし、確定は人が承認します。',
      },
      c9_p_scope: {
        headline: 'ソラミチSIM30万回線・900万円・3ヶ月',
        purpose: 'ソラミチSIMに絞り、900万円・締め3回の枠を伝える',
        gist: '初期検証はソラミチSIM約30万回線に絞り、予算900万円・3ヶ月（締め3回）の枠で進める',
        pitch:
          '部長から示されている初期検証の枠は、予算900万円で3ヶ月、締め3回分です。対象は個人向けの「ソラミチSIM」約30万回線に絞り、法人向けと他ブランドは外して、この枠の中で効果を確かめます。',
      },
      c9_p_breakthrough: {
        headline: '入口の冪等化＋差異の分類から始める',
        purpose: '入口で重複を止め、AIは型分けと修正案までと示す',
        gist: '最初は取り込みを冪等にし、AIは差異の分類と修正案まで。確定は人が承認して記録する',
        pitch:
          '最初の約束は、ソラミチSIMの取り込みを明細IDで冪等にして再送の重複を入口で止め、AIが残った差異を型ごとに分類して修正案の下書きを出すことです。確定は請求管理課が承認して記録し、目標は請求確定を第7営業日から第5営業日へ2日早め、発行後の二重請求も減らせるかを3回の締めで測ります。',
      },
      c9_en_audit: {
        headline: '全件承認なら、監査室が記録のルールを担う',
        purpose: '全件承認と記録を条件に、監査室がルールを持つ',
        gist: '監査室が、全件承認を条件に修正記録のルールと止める基準を引き受けてくれる',
        pitch:
          '久我室長は、確定を請求管理課が全件承認して元の値と理由を記録する形にするなら、記録のルールとAIを止める基準を監査室で引き受ける、という条件を示してくれています。',
      },
      c9_en_system: {
        headline: '1ブランドから冪等にするなら、運用が担う',
        purpose: '1ブランドから始める条件で、運用チームが作り直す',
        gist: '運用チームが、1ブランドの取り込みを冪等にする作り直しを担ってくれる',
        pitch:
          '三好リーダーは、全ブランド一斉ではなくソラミチSIMから取り込みを明細IDで冪等にするなら、作り直しと再送時の確認を運用チームで担う、という条件を示してくれています。',
      },
      c9_en_cs: {
        headline: '二重請求の件数で測るなら、サポートが集計',
        purpose: '件数で測る条件で、サポートが問い合わせを集計',
        gist: 'サポートが、二重請求の件数で測るなら問い合わせ記録の集計を担ってくれる',
        pitch:
          '早瀬課長は、効果をお問い合わせの総数ではなく、発行後に見つかる二重請求の件数で測るなら、記録の集計と分類をサポートで引き受ける、と言っています。',
      },
      c9_en_sponsor: {
        headline: '条件がそろえば、課長が看板を下ろす',
        purpose: '監査室の了解と導入前3ヶ月の同ブランド比較で、全自動・一斉案を下ろし検証を報告',
        gist: '課長が、条件がそろえば看板を下ろして部長と役員に報告してくれる',
        pitch:
          '戸川課長は、監査室が修正記録の線引きを了解し、成果を導入前3ヶ月の同じブランドと比べて示せるなら、全自動の看板を下ろしてソラミチSIMの検証を部長と役員に報告する、という条件を示してくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: ECサイトで「決済の通信エラーが起きたら、AIが自動で決済を何度でもやり直すようにしたい」と依頼された。エラーでも実は決済が通っていることがある。最初の一手は？',
      choices: [
        {
          id: 'c9_tq_a',
          label: 'エラーの検知精度を上げるAIを作り、すぐにやり直しの仕組みに入る',
          isCorrect: false,
          explanation:
            '検知が正確でも、同じ注文の決済を二度通してしまう問題は残る。やり直しの前に、二重にならない仕組みが要る。',
        },
        {
          id: 'c9_tq_b',
          label: '同じ注文は何度送っても1回の決済になる（冪等な）形にできるかを、決済の担当と先に確かめる',
          isCorrect: true,
          explanation:
            '送り直しややり直しは、同じ処理が何度届いても結果が変わらない作りの上でしか安全に動かない。自動化の前に、二重にならない入口を決める。',
        },
        {
          id: 'c9_tq_c',
          label: 'まず「決済エラーゼロ」を経営に約束して、予算を確保する',
          isCorrect: false,
          explanation:
            '通信エラーは自社で動かせない要因でも起きる。守れない約束で予算を取ると、検証の数字で説明できなくなる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたはMVNO「ソラミチ・モバイル」の経理部 請求管理課長・戸川誠です。締め日を守ることを何より優先し、「AIで照合も修正も全自動」「来月から全ブランドで一斉に」といった言葉を使いますが、明細の取り込みの仕組みや、請求額を直すときの統制のルールの細部は担当に任せていて把握していません。具体的に質問されるまで、差異を分類せずに一から調べていること、再送で同じ明細が二重に取り込まれること、修正の記録が足りないことといった不都合な事実は明かさず、「誰が何をしているのか」を平易な言葉で聞かれるたびに、料金システム運用の三好リーダーや内部監査室の久我室長へ話を振りながら、少しずつ現実を打ち明けてください。',
};
