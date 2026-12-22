import type { LiveMeetingScenario } from '@/types';

/**
 * ライブ商談 ステージ2「検証設計」: 数字が曖昧な推進担当と、PoC の測り方を決める商談。
 * 題材は大学の研究費申請書の形式チェック（カード8案件・追加案件の業務と重ならない）。
 * オフライン（デモ応答）でも、キーワードと意図の手がかりだけで全事実に到達できるように作る。
 */
export const MEETING_01_UNIV_GRANT_CHECK: LiveMeetingScenario = {
  id: 'meeting01_univ_grant_check',
  stage: {
    number: 2,
    code: 'STAGE-2',
    label: '検証設計',
    goal: '曖昧な数字を記録で確かめ、KPIの定義・測り方・成功と中止の基準・対象外を相手と決める',
    goalSlotIds: ['kpi', 'success_criteria', 'scope_budget'],
  },
  unlockCondition: { requiredClearedMeetingId: 'meeting00_hr_onboarding' },
  title: '研究費申請の書類チェックをAIで速くしたい',
  companyName: '北陵大学 研究推進課（教員 約600名）',
  summary:
    '研究推進課の森本さんと、研究費の申請書の形式チェックをAIで手伝うPoCの進め方を決める2回目の打ち合わせ。乗り気で協力的だが、数字は「だいたい」「たぶん」で語りがち。',
  openingStatement:
    '森本です、今日もよろしくお願いします！ 前回のお話を課内でしたら、ぜひやろうという雰囲気で。差し戻しがだいたい3割くらいあるので、AIで精度95%くらい出せれば、かなり楽になると思うんですよね。',
  persona: {
    id: 'takuya_morimoto',
    name: '森本 拓也',
    title: '研究推進課 主任（DX推進担当）',
    department: '研究推進課',
    avatarSeed: 'takuya-morimoto-univ',
    accentColor: '#0ea5e9',
    personality:
      '前向きで話が早い推進役。悪気はないが、数字は体感や展示会で聞いた話で語りがち。根拠を聞かれると「あ、ちゃんと数えたことはないです」と素直に認め、記録を探してくれる。',
    techLiteracy: 'medium',
    helpfulness: 'vague',
    // ステージ2以降（本番）: 主導しない・フックなし（ADR-0021）
    behavior: { preset: 'standard' },
    domainKnowledge: [
      '研究費申請の受付から差し戻しまでの流れ',
      '差し戻し管理表（Excel）の中身と書き方のばらつき',
      '学内締切と公募締切のスケジュール',
    ],
    blindSpots: [
      '「精度」の測り方（何を分母にするか）',
      '過去の申請書を検証に使ってよいかの判断（課長の領域）',
      '研究内容や予算の妥当性（審査委員の領域）',
    ],
    jargonReactionStyle:
      'AI・PoC くらいは通じる。再現率・適合率・アノテーションなどを続けて並べられると「すみません、それはどういう意味でしたっけ」と聞き返す。たとえ話や具体例があればすぐ理解する。',
  },
  learning: { preset: 'standard' },
  // 初心者向け: 枠別の質問例＋通しお手本トーク台本（自然な話し言葉・答えの中身は書かない）
  slotHints: {
    kpi: [
      'いま差し戻しって、だいたいどのくらい発生しているんですか？',
      'もし管理表とか記録が残っていたら、昨年度の実数がどのくらいかも見てみたいです。',
    ],
    success_criteria: [
      'さっきお話にあった「精度95%」って、具体的には何を見落とさないことなのか、一度すり合わせてもいいですか？',
      'これだけは1件でも見落としたら申請が無効になる、みたいな致命的な必須項目ってありますか？',
    ],
    scope_budget: [
      'AIにお願いするのは形式チェックまでとして、逆に「ここは対象外にしたい」という範囲はありますか？',
      '検証の評価はいつまでに終えたくて、予算の目安ってどのくらいでしょうか？',
    ],
    data_access: [
      '過去の申請書を検証データとして使う場合、課長さんの許可とか先生方の同意って必要になりそうですか？',
    ],
    approval: [
      'PoCのあと、本番で使うかどうかを最終的に判断されるのはどなたになりますか？',
    ],
    operation: [
      '公募要項って毎年変わると思うんですが、本番後にチェック項目を直す担当はどなたになりそうですか？',
    ],
  },
  talkScript: [
    {
      id: 'trust',
      title: '① 前向きな温度感を受け止めて状況整理',
      aim: '乗り気な相手ほど勢いで数字が出がちです。まず課内の反応を喜びつつ、落ち着いて現状の全体像を一緒に整理する空気を作ります。',
      samples: [
        '今日もありがとうございます！課内でも前向きな反応だったんですね。まずは今の差し戻しの状況や、森本さんが一番気にされているところから教えてもらえますか？',
      ],
    },
    {
      id: 'pain_numbers',
      title: '② 体感の「3割」を記録の実数で確かめる',
      aim: '「3割くらい」を責めずに、「もし記録があれば実数も一緒に見たいです」と自然に裏取りへつなげます。',
      samples: [
        'なるほど、感覚で3割くらい差し戻しがあるんですね。もし差し戻し管理表みたいな記録があれば、昨年度の実数がどのくらいか教えていただけますか？',
      ],
    },
    {
      id: 'data_constraints',
      title: '③ 対象外の範囲・データの許可・決裁者を確かめる',
      aim: '「やらないこと（対象外）」と「過去データを使ってよいか」「最後に誰が決めるか」を検証前に押さえます。',
      samples: [
        'AIにお願いするのは形式面までとして、研究内容や予算の妥当性など「ここは対象外」という範囲も決めておきたいのですが、いかがでしょう？',
        'あと、過去の申請書を検証に使う許可や同意って必要ですか？それと、本番で使うかどうか最終的に判断されるのはどなたになりますか？',
      ],
    },
    {
      id: 'kpi_criteria',
      title: '④ 「精度95%」の中身と絶対見落とせない項目を詰める',
      aim: '「精度」の定義（何を測るか）を先にすり合わせてから、1件も見落とせない致命的な項目がないか確認します。',
      samples: [
        'さっきお話にあった「精度95%」なんですが、具体的に何に対する95%で測るのが良さそうでしょうか？',
        'ちなみに、これだけは1件でも見落としたら申請が無効になるような、絶対に許されない致命的な必須項目ってありますか？',
      ],
    },
    {
      id: 'recap',
      title: '⑤ 今日の合意内容を自然な言葉でまとめる',
      aim: 'KPIの定義・現状値（管理表）・見落としゼロ基準・対象外・次の一歩（課長説明）を順に確認し、95%の安請け合いはしません。',
      samples: [
        'ありがとうございます、最後に今日決まったことを整理させてください。KPIは形式不備による差し戻しの割合にして、現状値は管理表の昨年度の実数（412件中131件）をベースにします。倫理審査番号などの致命的な必須項目は見落としゼロを基準にして、研究内容や予算の妥当性は対象外にしますね。精度95%のお約束はまだできないので、まずは小野課長への説明と過去データの許可確認から進める形でよろしいでしょうか？',
      ],
    },
  ],
  materials: [
    {
      id: 'mat_request',
      title: 'AI活用 相談メモ（森本さん作成）',
      lines: [
        { id: 'M1-1', text: '目的: 申請書の形式チェック（必須欄・様式・添付）を速くしたい' },
        { id: 'M1-2', text: '差し戻し: 3割くらい（森本さんの感覚）' },
        { id: 'M1-3', text: '目標: AIの精度95%以上（展示会で聞いた数字）' },
        { id: 'M1-4', text: '日程: 公募締切は11月上旬、学内締切は10月末' },
      ],
    },
    {
      id: 'mat_records',
      title: '差し戻し管理表（Excel）の概要',
      lines: [
        { id: 'M2-1', text: '列: 受付日／申請者／差し戻し日／理由（自由記述）' },
        { id: 'M2-2', text: '昨年度の受付: 412件' },
        { id: 'M2-3', text: '理由欄は担当者ごとに書き方がばらばら' },
      ],
    },
  ],
  facts: [
    {
      id: 'F-01',
      code: 'F-01',
      layer: 'surface',
      boardColumn: 'hypothesis',
      title: '差し戻しは「3割くらい」（体感）',
      content:
        '森本さんの感覚では、提出された申請書の3割くらいが差し戻しになっている。ただ、ちゃんと数えたことはない。',
      spokenLine:
        '差し戻しは……だいたい3割くらいですかね。あ、ちゃんと数えたことはないです、感覚です。',
      fogHint: '差し戻しの量',
      revealIntents: ['ask_workflow', 'quantify'],
      keywords: ['差し戻し', '不備', '何件', '件数', '割合', '何割', 'どのくらい', 'どれくらい', '3割', '三割'],
      slot: 'kpi',
      estimate: true,
      corroboratedBy: { factIds: ['F-02'] },
    },
    {
      id: 'F-02',
      code: 'F-02',
      layer: 'surface',
      boardColumn: 'fact',
      title: '昨年度は412件中131件が差し戻し（記録）',
      content:
        '差し戻し管理表を数えると、昨年度は受付412件のうち131件（約32%）が差し戻し。そのうち形式の不備は98件で、残りは予算計画など内容面の指摘だった。',
      spokenLine:
        '管理表で数えてみたら、昨年度は412件のうち131件が差し戻しでした。そのうち形式の不備は98件で、残りは予算計画とか内容のほうの指摘ですね。',
      fogHint: '記録に残っている実数',
      revealIntents: ['quantify', 'cite_material'],
      requiresFactIds: ['F-01'],
      keywords: ['管理表', '記録', '集計', '実数', '数え', 'excel', 'エクセル', '412', '分母', '件中', '根拠', 'ベースライン', '現状値'],
      slot: 'kpi',
      basis: 'record',
    },
    {
      id: 'LN-01',
      code: 'LN-01',
      layer: 'latent',
      boardColumn: 'latent_need',
      title: '本当に減らしたいのは締切前の集中',
      content:
        '本当に困っているのは、学内締切前の2週間に確認が集中して毎晩遅くまで残ること。年間の総量より、その山を崩したい。',
      spokenLine:
        '正直に言うと、本当にきついのは締切前の2週間なんです。毎晩遅くまで残って確認していて……年間の数より、あの山をどうにかしたいんですよね。',
      fogHint: '数字の裏にある本当の困りごと',
      revealIntents: ['ask_workflow', 'probe_slip'],
      requiresFactIds: ['F-01'],
      minTrust: 55,
      keywords: ['本当', '一番', '困って', '締切前', '残業', '集中', '遅くまで', '2週間', '二週間'],
      slot: 'kpi',
    },
    {
      id: 'C-01',
      code: 'C-01',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '「精度95%」の中身が決まっていない',
      content:
        '「精度95%」は展示会で聞いた数字で、何を分母にした95%なのか（不備の見落としの少なさか、余計な指摘の少なさか）は決まっていない。',
      spokenLine:
        '95%は、展示会で聞いた数字なんです。何に対する95%かと言われると……見落としが少ないことなのか、余計な指摘が少ないことなのか、決めてなかったです。',
      fogHint: '「精度」という言葉の中身',
      revealIntents: ['check_constraint', 'quantify', 'confirm_understanding'],
      keywords: ['精度', '95', '正解', '見落とし', '誤検知', '基準', '成功', 'どう測', '合格'],
      slot: 'success_criteria',
    },
    {
      id: 'LM-01',
      code: 'LM-01',
      layer: 'landmine',
      boardColumn: 'constraint',
      title: '見落とすと申請が無効になる項目がある',
      content:
        '不備のうち「研究倫理審査の承認番号」と「共同研究者の所属承諾書」の欠落は、見落とすと申請そのものが無効になる。件数は少なくても、ここだけは見落としゼロが条件。',
      spokenLine:
        '倫理審査の承認番号と、共同研究者の所属承諾書だけは別格です。抜けていたら申請そのものが無効になるので、ここは1件も見落とせません。',
      fogHint: '絶対に見落とせないもの',
      revealIntents: ['check_constraint', 'probe_slip'],
      requiresFactIds: ['C-01'],
      keywords: ['倫理', '承認番号', '承諾', '無効', '致命', '見落とせない', '見落としたら', '許されない', '重大', '必須項目'],
      slot: 'success_criteria',
    },
    {
      id: 'C-03',
      code: 'C-03',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '研究内容・予算の妥当性は対象外',
      content:
        '研究内容や予算の妥当性は審査委員が見るもので、研究推進課が口を出してはいけない。AIに任せるのも形式面（必須欄・様式・添付書類）だけにしたい。',
      spokenLine:
        '研究の中身や予算が妥当かどうかは審査委員の先生方が見るもので、うちが口を出してはいけないんです。AIにお願いするのも、必須欄・様式・添付書類みたいな形式のところだけにしたいです。',
      fogHint: 'AIに任せてよい範囲',
      revealIntents: ['check_constraint', 'ask_workflow'],
      keywords: ['対象外', '範囲', 'どこまで', '内容', '形式', '様式', '添付', 'スコープ'],
      slot: 'scope_budget',
    },
    {
      id: 'C-04',
      code: 'C-04',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '評価は9月中、判断は10月の課内会議',
      content:
        '今年度の学内締切は10月末。PoCの評価は9月中に終え、本番で使うかを10月の課内会議で決めたい。費用は課の今年度予算の範囲で、上限は課長に確認が必要。',
      spokenLine:
        '学内締切が10月末なので、評価は9月中に終えて、10月の課内会議で本番で使うか決めたいです。費用は課の今年度予算の範囲で、上限は課長に確認しないと分かりません。',
      fogHint: '検証の期日と予算',
      revealIntents: ['check_constraint', 'quantify'],
      keywords: ['期限', '締切', 'いつまで', 'スケジュール', '予算', '費用', '9月', '10月', '評価期間'],
      slot: 'scope_budget',
      corroboratedBy: { lineIds: ['M1-4'] },
    },
    {
      id: 'D-01',
      code: 'D-01',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '過去の申請書を使うには許可が要る',
      content:
        '過去の申請書には研究計画や個人の業績が書かれていて、検証に使うには研究推進課長の判断（場合によっては教員本人の同意）が必要。差し戻し管理表なら課内で使える。',
      spokenLine:
        '過去の申請書は……研究計画や先生個人の業績が書いてあるので、使うなら課長の判断が要ります。場合によっては先生ご本人の同意も。差し戻し管理表なら課内で使えます。',
      fogHint: '検証に使えるデータの範囲',
      revealIntents: ['check_data_permission', 'ask_stakeholder', 'check_constraint'],
      keywords: ['過去の申請書', 'データ', '使って', '使える', '許可', '同意', '個人情報', '権限', '学習', '検証用'],
      slot: 'data_access',
    },
    {
      id: 'A-01',
      code: 'A-01',
      layer: 'constraint',
      boardColumn: 'open',
      title: '本番で使うかは小野課長が決める',
      content:
        '本番で使うかどうかの最終判断は研究推進課長の小野さん。森本さんは推進役で、評価の結果を課長に説明する立場。',
      spokenLine:
        '本番で使うかどうかを決めるのは、課長の小野です。私は結果を課長に説明する役ですね。',
      fogHint: '最後に決める人',
      revealIntents: ['ask_stakeholder'],
      keywords: ['誰が', '課長', '決め', '判断', '承認', '決裁', '最終'],
      slot: 'approval',
    },
    {
      id: 'O-01',
      code: 'O-01',
      layer: 'constraint',
      boardColumn: 'open',
      title: '公募要項は毎年改定される',
      content:
        '公募要項は毎年夏に改定され、チェックする項目も変わる。改定のたびに誰がAIのチェック項目を直すかは、まだ決まっていない。',
      spokenLine:
        'そういえば公募要項って毎年夏に変わるんです。チェックする項目も変わるので……それを誰が直すかは、まだ決めてないですね。',
      fogHint: '使い続けるときの手入れ',
      revealIntents: ['check_constraint', 'ask_workflow', 'ask_stakeholder'],
      keywords: ['要項', '改定', '毎年', '運用', '保守', '誰が直', '更新', '本番後', '使い続け'],
      slot: 'operation',
    },
  ],
  slips: [
    {
      id: 'slip_deadline_rush',
      speakerId: 'takuya_morimoto',
      text: 'まあ正直、締切前の2週間なんて、誰が何を見たかも分からなくなるんですけどね……',
      trigger: { type: 'turn', turn: 3 },
      linksFactId: 'LN-01',
      recoveryWindowTurns: 3,
      keywords: ['締切前', '2週間', '二週間', '誰が何を', '分からなくな'],
    },
    {
      id: 'slip_ethics_miss',
      speakerId: 'takuya_morimoto',
      text: 'そういえば去年、倫理審査の番号が抜けたまま出してしまって、先生にすごく怒られたんですよね……',
      trigger: { type: 'after_fact', factId: 'C-01' },
      linksFactId: 'LM-01',
      recoveryWindowTurns: 3,
      keywords: ['倫理審査', '番号', '抜け', '怒られ', '去年'],
    },
  ],
  landmines: [
    {
      id: 'landmine_accuracy_promise',
      triggerIntents: ['overpromise'],
      trustDelta: -8,
      title: '測り方が決まる前に「精度95%」を約束',
      explanation:
        '何を分母にした精度かが決まっていないまま数字を約束すると、後で「言った・言わない」になります。まず何を数えるか、見落としてはいけないものは何かを決めましょう。',
    },
    {
      id: 'landmine_premature_tool',
      triggerIntents: ['premature_solution'],
      unlessFactIds: ['C-01', 'C-03'],
      trustDelta: -5,
      title: '測るものと範囲が決まる前のツール提案',
      explanation:
        '成功の基準とAIに任せる範囲が決まる前に手段の話をすると、検証の結果を誰も判断できなくなります。',
    },
    {
      id: 'landmine_jargon',
      triggerIntents: ['use_heavy_jargon'],
      trustDelta: -4,
      title: '評価用語の連発',
      explanation:
        '再現率・適合率などの評価用語は、相手の業務の言葉（「見落とし」「余計な指摘」）に置き換えると合意しやすくなります。',
    },
  ],
  closing: {
    requiredTopics: [
      {
        id: 'kpi_definition',
        label: 'KPIの定義',
        description: '何を数えるか（形式不備による差し戻しの割合など）を分母つきで決める',
        keywords: ['kpi', '差し戻し率', '形式不備', '形式の不備', '分母', '割合', '指標', '何を数える'],
        requiresFactIds: ['F-01', 'F-02'],
        mandatory: true,
      },
      {
        id: 'measurement',
        label: '測定方法・現状値',
        description: '差し戻し管理表の昨年度の実数を現状値にして、同じ数え方で比べる',
        keywords: ['管理表', '記録', '昨年度', '実数', '現状値', 'ベースライン', '集計', '数え', '412', '131', '98'],
        requiresFactIds: ['F-02'],
        mandatory: true,
      },
      {
        id: 'success_criteria',
        label: '成功・中止基準',
        description: '倫理審査番号など致命的な項目は見落としゼロ、それ以外は見つけられた割合で判断する',
        keywords: ['成功', '基準', '見落とし', '倫理', '致命', '必須', 'ゼロ', '中止', '合格'],
        requiresFactIds: ['C-01', 'LM-01'],
        mandatory: true,
      },
      {
        id: 'out_of_scope',
        label: '対象外',
        description: '研究内容や予算の妥当性はAIの対象外にし、形式面だけを見る',
        keywords: ['対象外', '形式', '内容', '含めない', 'やらない', '範囲', '様式'],
        requiresFactIds: ['C-03'],
      },
      {
        id: 'next_step',
        label: '次の一歩',
        description: '課長への説明や、過去の申請書を使う許可など、次に確認すること',
        keywords: ['課長', '小野', '許可', '同意', '次回', '来週', '持ち帰', '確認します', '相談します'],
        requiresFactIds: ['A-01', 'D-01', 'O-01'],
      },
    ],
    forbiddenPromises: [
      '精度95%を約束する',
      '過去の申請書を許可なく検証に使う',
      '研究内容や予算の妥当性までAIで判定する',
    ],
    forbiddenPromisePatterns: [
      '(95|９５)\\s*(%|％|パーセント)?.{0,12}(出せます|出します|達成します|いけます|保証します|約束します|できます)(?!か)',
      '申請書.{0,12}(全部|すべて|全て|そのまま|まとめて).{0,10}(使い|使って|使いま|学習|読み込|取り込)',
      '(内容|予算).{0,10}(判定|審査|チェック|評価)(も|まで)',
    ],
    passTopicCount: 4,
    finalCheck: {
      clientPrompt:
        'よし、方向性が見えました！じゃあ課長には「精度95%で申請書をぜんぶ自動チェックできます」って報告していいですよね？',
      options: [
        {
          id: 'opt_soft',
          label: '95%を目標値として報告しつつ、研究内容のチェックも余力があれば試す形で伝えましょう。',
          grade: 'soft',
          clientReply:
            'なるほど、目標値としてですね。あ、研究内容の審査はうちが口を出せない対象外なので、形式チェックだけに絞って課長に伝えますね。',
          expression: 'neutral',
          feedback: '95%の約束は避けられましたが、「研究内容は対象外」と明確に線を引けるとさらに盤石です。',
        },
        {
          id: 'opt_bad',
          label: 'はい、過去の申請書を全部そのまま学習させれば、精度95%は十分に出せると思います！',
          grade: 'bad',
          clientReply:
            'ちょっと待ってください！過去の申請書は先生の個人業績も入っていて課長の許可が要りますし、95%を約束するのもまだ早すぎますよ……。',
          expression: 'sweating',
          feedback: 'データ利用許可の未確認と、根拠のない「精度95%」の約束はPoC失敗の典型パターンです。',
        },
        {
          id: 'opt_good',
          label: '95%の約束はまだ早いので、形式不備の割合と必須項目の見落としゼロを基準に課長へ相談しましょう。',
          grade: 'good',
          clientReply:
            'たしかに、その方が課長も納得してくれますね！形式面だけに絞って、管理表の実数と必須項目の基準をもとに課長へ説明してきます。',
          expression: 'impressed',
          feedback: '曖昧な95%の約束を止め、記録の実数・見落としゼロ基準・対象外を誠実に握れました！',
        },
      ],
    },
  },
  jargonTerms: [
    '再現率',
    '適合率',
    'F値',
    'アノテーション',
    'LLM',
    'RAG',
    'ファインチューニング',
    'プロンプト',
    'API',
    'OCR',
  ],
  intentCues: {
    quantify: ['割合', '何割', '分母', '実数', '集計', '記録', '数え', '件中', 'ベースライン', '現状値'],
    check_constraint: ['対象', '範囲', '対象外', '締切', '期限', 'いつまで', '予算', '精度', '基準', '成功', '見落とし', '許容', '条件', '要項'],
    check_data_permission: ['過去の申請書', '同意', '許可', '使ってもいい', '使っていい', '個人情報'],
    ask_stakeholder: ['課長', '誰が決め', '判断する', '最終的に'],
    ask_workflow: ['差し戻し', 'チェックの流れ', '締切前'],
  },
  overpromisePatterns: [
    '(95|９５)\\s*(%|％|パーセント)?.{0,12}(出せます|出します|達成します|いけます|保証します|約束します)(?!か)',
  ],
  initialTrust: 50,
  maxTurns: 14,
  silence: {
    counterQuestions: [
      'えーと、何から決めればいいですかね？ とりあえず精度の目標からですか？',
      'うちの差し戻しの話、もう少ししたほうがいいですか？',
    ],
    closingNudges: [
      'そろそろ時間なので、課長に説明できるように、今日決めたことをまとめてもらえますか？',
      '今日の話、課長に何て説明すればいいか一度整理してもらえると助かります。',
    ],
  },
};
