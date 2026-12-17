import type { GlossaryEntry } from '@/types';

const C09 = 'case09_telecom_billing';

/** この案件の業界・ドメイン用語（caseIds にこの案件IDを必ず付ける）。glossaryDomain.ts が読み込む */
export const C09_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'dom_c09_mvno',
    term: 'MVNO',
    category: 'business',
    shortDef:
      '仮想移動体通信事業者。自前の基地局を持たず、大手通信キャリア（MNO）の回線を借りて、自社ブランドで通信サービスを提供する事業者。格安SIMの多くがこれにあたる。',
    fdeTip:
      '回線や通信の記録はキャリア側に依存していることが多い。「どのデータが自社で作られ、どれがキャリアから届くのか」を最初に聞き分けると、直せる範囲と直せない範囲が見えてくる。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_carrier_network',
    term: 'キャリア網',
    category: 'system',
    shortDef: '大手通信キャリアが運用する通信ネットワーク。MVNOはこの網を借りてサービスを提供している。',
    fdeTip:
      '網側で障害やメンテナンスがあると、データの遅れや送り直しが起きることがある。「障害のあと、データはどう届くのか」を一度は聞いておく。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_cdr',
    term: 'CDR',
    reading: 'シーディーアール',
    category: 'system',
    shortDef:
      'Call Detail Record の略。通話やデータ通信の1回ごとに、回線・開始時刻・時間・通信量などを記録した明細データ。料金計算の元になる。',
    fdeTip:
      '明細は量が多く、届き方（単位・頻度・送り直しの有無）で扱いが大きく変わる。中身より先に「どう届いて、どう取り込まれるか」を聞くと、数字のずれの出どころに近づける。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_metered',
    term: '従量課金',
    reading: 'じゅうりょうかきん',
    category: 'business',
    shortDef: '使った分だけ料金がかかる課金方式。通話時間や通信量に応じて請求額が変わる。定額制と対になる言葉。',
    fdeTip:
      '使った量の記録がそのまま請求額になるため、記録の抜けや重複が金額の誤りに直結する。量の記録がどこで作られ、どこで集計されるかを確かめる。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_billing_close',
    term: '請求締め',
    reading: 'せいきゅうじめ',
    category: 'business',
    shortDef:
      '一定期間（多くは1か月）の利用分を集計して請求額を確定させる処理。締めのあとに請求書を発行する。',
    fdeTip:
      '経理にとって締め日は動かしにくい期限。新しい仕組みが締めを止めるリスクをどう避けるか（どの範囲で、何回の締めで試すか）を一緒に聞くと信頼されやすい。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_billing_diff',
    term: '請求差異',
    reading: 'せいきゅうさい',
    category: 'business',
    shortDef:
      '本来あるべき請求額と、実際に計算された請求額のずれ。元データとの照合で見つかり、原因を調べて直す対象になる。',
    fdeTip:
      '件数の多さより、どんな原因の型に分かれるかが大事。「差異はどんな原因のものが多いか」「型ごとに扱いが決まっているか」を聞くと、手間の正体が見えやすい。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_proration',
    term: '日割り',
    reading: 'ひわり',
    category: 'business',
    shortDef: '月の途中で契約や料金プランが変わったとき、月額料金を利用した日数に応じて按分して計算すること。',
    fdeTip:
      '月途中の変更は計算のルールが細かく、差異が出やすい代表例。「月の途中で何かが変わったとき、料金はどう計算されるか」を聞いておく。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_mnp',
    term: '番号ポータビリティ',
    aliases: ['MNP'],
    reading: 'ばんごうポータビリティ',
    category: 'business',
    shortDef:
      '携帯電話番号をそのままにして、別の通信事業者へ乗り換えられる制度。MNP（Mobile Number Portability）とも呼ぶ。',
    fdeTip:
      '乗り換えの前後で契約の開始日・終了日が月の途中に来るため、料金計算の例外になりやすい。例外がどのくらいの割合で起きているかを数字で聞く。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_resend',
    term: '再送',
    reading: 'さいそう',
    category: 'system',
    shortDef:
      'データの送り手が、障害や取りこぼしに備えて同じデータをもう一度送ること。受け手は同じデータを二度受け取ることがある。',
    fdeTip:
      'システム連携では「同じデータが二度届く」ことを前提にすべきことが多い。「送り直されたら、受け取る側でどう扱っているか」を必ず聞く。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_idempotent',
    term: '冪等',
    reading: 'べきとう',
    category: 'system',
    shortDef:
      '同じ処理を1回行っても何回行っても、結果が変わらない性質。同じデータが二度届いても1件として扱う、などがその例。',
    fdeTip:
      '自動化や「やり直し」を入れる前に、その処理が冪等かを確かめる。冪等でない処理を自動で繰り返すと、数字が二重になる事故につながる。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_double_count',
    term: '二重計上',
    reading: 'にじゅうけいじょう',
    category: 'business',
    shortDef: '同じ取引や利用を、誤って二回分の金額として記録してしまうこと。請求では二重請求につながる。',
    fdeTip:
      '二重計上は「どこで二回足されたか」を突き止めないと再発する。後から差し引くより、入口で同じものを見分けられるかを聞く。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_rebill',
    term: '再請求',
    reading: 'さいせいきゅう',
    category: 'business',
    shortDef: '一度出した請求に誤りがあったとき、正しい金額で改めて請求し直すこと。返金や取消とセットで行われることが多い。',
    fdeTip:
      '確定した請求を直すときの決まり（上書きするのか、別の請求として出し直すのか）は会社ごとに違う。締めたあとの誤りをどう扱っているかを聞いておく。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_audit_trail',
    term: '監査証跡',
    reading: 'かんさしょうせき',
    category: 'governance',
    shortDef:
      'あとから検証できるように、誰が・いつ・何を・なぜ行ったかを残した記録。会計や請求の修正では、元の値と修正理由もあわせて残す。',
    fdeTip:
      'AIに処理させるときは「AIが出した結果」だけでなく「誰が承認したか」まで残せるかが問われる。今どんな記録を残しているかを、監査の担当に直接聞く。',
    caseIds: [C09],
  },
  {
    id: 'dom_c09_internal_control',
    term: '内部統制',
    reading: 'ないぶとうせい',
    category: 'governance',
    shortDef:
      '業務を正しく、不正や誤りなく進めるために、会社が定めるルールや承認・確認の仕組み。売上や請求の数字はとくに厳しく管理される。',
    fdeTip:
      '自動化で人の確認を外すと、内部統制のルールに触れることがある。「この作業には誰の承認が必要か」を、自動化の範囲を決める前に確かめる。',
    caseIds: [C09],
  },
];
