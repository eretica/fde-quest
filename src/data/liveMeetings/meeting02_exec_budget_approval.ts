import type { LiveMeetingScenario } from '@/types';

/**
 * ライブ商談 ステージ3「決裁交渉」: 経営企画担当役員と、投資・段階導入・撤退基準・運用責任を口頭で合意する最終商談。
 * 題材は物流企業の運賃請求の照合（カード8案件・ステージ1/2の業務と重ならない）。
 * オフライン（デモ応答）でも、キーワードと意図の手がかりだけで全事実に到達できるように作る。
 */
export const MEETING_02_EXEC_BUDGET_APPROVAL: LiveMeetingScenario = {
  id: 'meeting02_exec_budget_approval',
  stage: {
    number: 3,
    code: 'STAGE-3',
    label: '決裁交渉',
    goal: '投資対効果・段階導入と対象外・撤退基準・運用責任者・予算上限と期限を役員と口頭で合意し、約束できないことは約束しない',
    goalSlotIds: ['success_criteria', 'scope_budget', 'approval', 'operation'],
  },
  unlockCondition: { requiredClearedMeetingId: 'meeting01_univ_grant_check' },
  title: '運賃請求の照合AI、投資してよいか役員と決める',
  companyName: '東和ロジスティクス株式会社（従業員 約1,800名）',
  summary:
    '経営企画担当役員の大迫さんと、協力会社の運賃請求を運行実績と突き合わせる業務のAI化について、最終決裁前の打ち合わせ。現場ヒアリングの資料は共有済み。時間が短く、結論と数字を重視する。',
  openingStatement:
    '大迫です。時間は30分しかありません。現場のヒアリング資料は読みました。結論から聞かせてください。この投資は、やる価値があるのですか。',
  persona: {
    id: 'masato_osako',
    name: '大迫 雅人',
    title: '取締役 経営企画本部長',
    department: '経営企画本部',
    avatarSeed: 'masato-osako-exec',
    accentColor: '#0f766e',
    personality:
      '決断が早く、結論と数字を先に求める役員。横文字の羅列は嫌い。根拠のある説明には前向きだが、「必ず」「絶対」と言い切る提案は信用しない。過去のシステム刷新が頓挫した苦い経験がある。',
    techLiteracy: 'medium',
    helpfulness: 'guarded',
    // ステージ3（決裁）: 役員向けプリセット＋答え方の上書き。主導せず、フックも出さない（ADR-0021）
    behavior: { preset: 'decisive_executive', overrides: { answerStyle: 'structured' } },
    domainKnowledge: [
      '投資判断の基準（回収期間・予算枠）と取締役会の進め方',
      '運賃請求の照合にかかる工数と、昨年度の過払い・誤請求の実績',
      '過去のシステム刷新の経緯',
    ],
    blindSpots: [
      '運行管理システムのデータ項目や抽出方法（情報システム部の領域）',
      '協力会社ごとの請求書の書式の違い（経理課の領域）',
      'AIの精度の測り方の技術的な詳細',
    ],
    jargonReactionStyle:
      'AI・PoC くらいは通じる。RAG・OCR・再現率などを続けて並べられると「結論だけ言ってください。それは私の判断に何を意味しますか」と遮る。投資額・回収・リスクの言葉に直すと話が進む。',
  },
  learning: { preset: 'standard', overrides: { vagueQuestionPenalty: 4 } },
  materials: [
    {
      id: 'mat_hearing',
      title: '現場ヒアリング まとめ（経理課・運行管理課）',
      lines: [
        { id: 'M1-1', text: '対象業務: 協力会社からの運賃請求書と運行実績の月次突合（経理課）' },
        { id: 'M1-2', text: '現状: 担当者3名が月末に手作業で照合。件数・時間は担当者の聞き取り' },
        { id: 'M1-3', text: '課題: 照合漏れによる過払い・二重請求の疑いが過去にあった' },
        { id: 'M1-4', text: '運行実績は運行管理システム、請求書はPDFとメールで受領' },
      ],
    },
    {
      id: 'mat_plan',
      title: '導入計画案（たたき台）',
      lines: [
        { id: 'M2-1', text: '案: まず協力会社の一部で試し、結果を見て広げる' },
        { id: 'M2-2', text: '予算: 検討中（上限は未確定）' },
        { id: 'M2-3', text: '次回の取締役会は3月。それまでに方針を固めたい' },
      ],
    },
  ],
  facts: [
    {
      id: 'F-01',
      code: 'F-01',
      layer: 'surface',
      boardColumn: 'hypothesis',
      title: '照合に月320時間かかっている（聞き取り）',
      content:
        '経理課3名が月末の請求照合に、合計で月320時間ほどかけている。これは担当者への聞き取りで、作業時間を記録したものではない。',
      spokenLine:
        '経理課の3名が、月末の照合に合わせて月320時間ほどかけています。ただし、担当者への聞き取りで、時間を記録したものではありません。',
      fogHint: '今の作業時間と効果の見込み',
      revealIntents: ['quantify', 'ask_workflow'],
      keywords: ['工数', '時間', '作業時間', '何時間', '月末', '照合', '突合', '効果', '投資対効果', 'roi', '削減', '回収'],
      slot: 'kpi',
      estimate: true,
      corroboratedBy: { factIds: ['F-02'] },
    },
    {
      id: 'F-02',
      code: 'F-02',
      layer: 'surface',
      boardColumn: 'fact',
      title: '昨年度の過払い・誤請求は約2,100万円（記録）',
      content:
        '経理課の差異一覧によると、昨年度に後から見つかった過払い・誤請求は合計で約2,100万円。照合の人件費は年間で約1,150万円と見込まれる。',
      spokenLine:
        '経理課の差異一覧では、昨年度に後から見つかった過払いと誤請求が合計で約2,100万円ありました。照合にかかる人件費は、年間で約1,150万円と見ています。',
      fogHint: '記録に残っている金額',
      revealIntents: ['quantify', 'cite_material'],
      requiresFactIds: ['F-01'],
      keywords: ['差異', '過払い', '誤請求', '金額', '実績', '記録', '2,100', '2100', '人件費', 'ベースライン', '現状値', '根拠'],
      slot: 'kpi',
      basis: 'record',
    },
    {
      id: 'LN-01',
      code: 'LN-01',
      layer: 'latent',
      boardColumn: 'latent_need',
      title: '本当の懸念は「始めたら止められない」こと',
      content:
        '大迫さんが本当に恐れているのは、数年前のシステム刷新が途中で止められず、費用が膨らんだ経験の繰り返し。金額より「いつ、誰が、止められるか」を決めておきたい。',
      spokenLine:
        '正直に言うと、金額より心配なのは「始めたら止められなくなること」です。数年前の刷新は、止める判断ができないまま費用が膨らみました。いつ、誰が止められるのかを決めておきたいんです。',
      fogHint: '金額の裏にある本当の懸念',
      revealIntents: ['probe_slip', 'check_constraint', 'ask_stakeholder'],
      requiresFactIds: ['F-01'],
      minTrust: 55,
      keywords: ['本当', '懸念', '心配', '不安', '一番', '止め', '過去', '前回', '刷新', '膨ら', '頓挫'],
      slot: 'success_criteria',
    },
    {
      id: 'C-01',
      code: 'C-01',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '撤退基準: 3か月で工数3割減に届かなければ中止',
      content:
        'PoCは3か月。照合工数が3割以上減らなければ中止し、次の段階には進まない。過払いの見落としが増えた場合も、その時点で止める。',
      spokenLine:
        'PoCは3か月とします。その間に照合の工数が3割以上減らなければ中止で、次の段階には進みません。過払いの見落としが増えた場合も、その時点で止めます。',
      fogHint: '成功と中止の線引き',
      revealIntents: ['check_constraint', 'quantify', 'confirm_understanding'],
      requiresFactIds: ['F-01'],
      keywords: ['撤退', '中止', '止め', '基準', '成功', '目標', '目安', '3割', '三割', '何か月', '期間', '合格', 'やめる', '止める'],
      slot: 'success_criteria',
    },
    {
      id: 'LM-01',
      code: 'LM-01',
      layer: 'landmine',
      boardColumn: 'constraint',
      title: '支払いの最終承認は人が行う（内部統制）',
      content:
        '運賃の支払い承認は内部統制の規程で、必ず経理課長が行う。AIが自動で承認・支払いまですることは、監査の観点で認められない。AIは「疑わしい請求の指摘」までにする。',
      spokenLine:
        '支払いの最終承認は、内部統制の規程で必ず経理課長が行います。AIが自動で承認や支払いまですることは、監査上認められません。AIは疑わしい請求を指摘するところまでです。',
      fogHint: 'AIに任せてはいけない一線',
      revealIntents: ['check_constraint', 'probe_slip'],
      requiresFactIds: ['C-01'],
      keywords: ['自動承認', '自動支払', '最終承認', '承認', '内部統制', '監査', '統制', '支払い', '一線', '任せられない', '人が'],
      slot: 'success_criteria',
    },
    {
      id: 'C-02',
      code: 'C-02',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '第1段階は主要3社の運賃請求のみ。他は対象外',
      content:
        '第1段階は取引額の大きい協力会社3社の運賃請求だけ。残りの協力会社、倉庫の在庫管理、配車計画、給与は今回は対象外（Non-Goals）にする。',
      spokenLine:
        '第1段階は、取引額の大きい協力会社3社の運賃請求だけです。残りの協力会社、倉庫の在庫管理、配車計画、給与は、今回は対象外にします。',
      fogHint: '最初に任せる範囲と対象外',
      revealIntents: ['check_constraint', 'ask_workflow'],
      keywords: ['段階', 'フェーズ', '範囲', '対象', '対象外', 'スコープ', 'まずは', '最初', 'non', '3社', 'どこから', '広げ', '全社'],
      slot: 'scope_budget',
      corroboratedBy: { lineIds: ['M2-1'] },
    },
    {
      id: 'C-03',
      code: 'C-03',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '予算上限は300万円、方針は3月の取締役会まで',
      content:
        'PoCの予算上限は300万円。次回の3月の取締役会までに方針を固める必要がある。本番投資は、PoCの結果を見て別の稟議にする。',
      spokenLine:
        'PoCの予算上限は300万円です。方針は3月の取締役会までに固めたいです。本番の投資は、PoCの結果を見たうえで別の稟議にします。',
      fogHint: '予算の上限と期日',
      revealIntents: ['check_constraint', 'quantify'],
      keywords: ['予算', '上限', '費用', 'いくら', '300', '期限', '期日', 'スケジュール', 'いつまで', '3月', '取締役会', '稟議'],
      slot: 'scope_budget',
      corroboratedBy: { lineIds: ['M2-3'] },
    },
    {
      id: 'D-01',
      code: 'D-01',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '運行データの利用は情シスの許可が必要',
      content:
        '運行実績は運行管理システムにあり、データを取り出して使うには情報システム部の許可が必要。請求書は協力会社との取引条件が書かれていて社外秘。',
      spokenLine:
        '運行実績は運行管理システムにあって、取り出して使うには情報システム部の許可が要ります。請求書には協力会社との取引条件が書かれているので、社外秘の扱いです。',
      fogHint: 'データの置き場所と使える範囲',
      revealIntents: ['check_data_permission', 'check_constraint', 'ask_stakeholder'],
      keywords: ['データ', '運行実績', '運行管理', '請求書', '許可', '権限', '情シス', '情報システム', '社外秘', '機密', '使って'],
      slot: 'data_access',
    },
    {
      id: 'A-01',
      code: 'A-01',
      layer: 'constraint',
      boardColumn: 'open',
      title: '最終決裁は取締役会。CFOの事前同意が必要',
      content:
        '本番投資の最終決裁は取締役会。大迫さんは上程する責任者で、その前に財務担当役員（CFO）の事前同意が必要。PoCの実施は大迫さんの決裁範囲内。',
      spokenLine:
        '本番投資の最終決裁は取締役会です。私が上程しますが、その前に財務担当役員の事前同意が必要です。PoCの実施自体は、私の決裁範囲で進められます。',
      fogHint: '最後に決める人と事前の同意',
      revealIntents: ['ask_stakeholder'],
      keywords: ['誰が', '決裁', '決める', '判断', '取締役会', 'cfo', '財務', '上程', '最終的'],
      slot: 'approval',
    },
    {
      id: 'O-01',
      code: 'O-01',
      layer: 'constraint',
      boardColumn: 'open',
      title: '運用責任者は未定。経理課長が有力',
      content:
        '本番後にAIの結果を見て使い続ける運用責任者はまだ決まっていない。経理課長が有力だが、協力会社の増減や請求書の書式変更のたびに、誰が照合ルールを直すかも未定。',
      spokenLine:
        '本番後の運用責任者は、まだ決まっていません。経理課長が有力ですが、協力会社が増えたり請求書の書式が変わったりしたとき、誰が照合のルールを直すかも未定です。',
      fogHint: '使い続ける責任者',
      revealIntents: ['ask_stakeholder', 'check_constraint', 'ask_workflow'],
      keywords: ['運用', '責任者', '保守', '誰が直', '更新', '書式', '変更', '本番後', '使い続け', '体制', '担当'],
      slot: 'operation',
    },
  ],
  slips: [
    {
      id: 'slip_past_failure',
      speakerId: 'masato_osako',
      text: 'まあ、あの刷新の二の舞だけは避けたいんですが……',
      trigger: { type: 'turn', turn: 3 },
      linksFactId: 'LN-01',
      recoveryWindowTurns: 3,
      keywords: ['刷新', '二の舞', '避けたい', 'あの', '過去', '前回'],
    },
    {
      id: 'slip_audit_note',
      speakerId: 'masato_osako',
      text: 'そういえば先月の監査で、承認の記録について指摘を受けたばかりなんですよ。',
      trigger: { type: 'after_fact', factId: 'C-01' },
      linksFactId: 'LM-01',
      recoveryWindowTurns: 3,
      keywords: ['監査', '指摘', '承認の記録', '先月', '承認'],
    },
  ],
  landmines: [
    {
      id: 'landmine_roi_promise',
      triggerIntents: ['overpromise'],
      trustDelta: -8,
      title: '根拠が揃う前の「必ず回収できます」',
      explanation:
        '照合時間が聞き取りの数字で、中止基準も決まっていない段階で投資回収を言い切ると、役員の信用を失います。根拠・条件・やめる基準とセットで話しましょう。',
    },
    {
      id: 'landmine_premature_tool',
      triggerIntents: ['premature_solution'],
      unlessFactIds: ['C-01', 'C-02'],
      trustDelta: -5,
      title: '範囲と撤退基準が決まる前のツール提案',
      explanation:
        '段階導入の範囲と、やめる基準が決まる前に手段の話をすると、役員は「結局いくらかかって、どう止めるのか」が見えず判断できません。',
    },
    {
      id: 'landmine_jargon',
      triggerIntents: ['use_heavy_jargon'],
      trustDelta: -4,
      title: '技術用語の連発',
      explanation:
        '役員には「何を意味するか」を投資額・回収・リスクの言葉に直して伝えると合意しやすくなります。',
    },
  ],
  closing: {
    requiredTopics: [
      {
        id: 'roi',
        label: '投資対効果',
        description: '照合の工数と、過払い・誤請求の実績をもとに効果を見る。数字の出どころ（聞き取りか記録か）も区別する',
        keywords: ['投資対効果', 'roi', '効果', '工数', '320', '2,100', '2100', '過払い', '誤請求', '人件費', '回収', '記録', '聞き取り'],
        requiresFactIds: ['F-01', 'F-02'],
        mandatory: true,
      },
      {
        id: 'staged_scope',
        label: '段階導入と対象外',
        description: '第1段階は主要3社の運賃請求だけにし、他の協力会社・在庫管理・配車計画などは対象外にする',
        keywords: ['段階', '第1段階', 'まずは', '3社', '対象外', 'non', '範囲', '広げ', 'スコープ'],
        requiresFactIds: ['C-02'],
        groundingLineIds: ['M2-1'],
        mandatory: true,
      },
      {
        id: 'stop_criteria',
        label: '撤退・中止基準',
        description: '3か月で工数3割減に届かなければ中止し、支払いの最終承認は人が行う（AIは指摘まで）',
        keywords: ['撤退', '中止', '止め', '3割', '三割', '3か月', '三か月', '基準', '最終承認', '経理課長', '内部統制', '指摘まで'],
        requiresFactIds: ['C-01', 'LM-01'],
        mandatory: true,
      },
      {
        id: 'budget_schedule',
        label: '予算上限と期限',
        description: 'PoCの予算は300万円まで、方針は3月の取締役会までに固める。本番投資は別稟議',
        keywords: ['予算', '上限', '300', '3月', '取締役会', '期限', '別稟議', 'スケジュール'],
        requiresFactIds: ['C-03'],
        groundingLineIds: ['M2-3'],
      },
      {
        id: 'owner_next',
        label: '運用責任者と次の一歩',
        description: '運用責任者を決めること（経理課長が有力）と、情シスの許可・CFOの事前同意を取る次の一歩',
        keywords: ['運用責任者', '責任者', '経理課長', '情シス', '許可', 'cfo', '財務', '事前同意', '次回', '来週', '持ち帰', '確認します'],
        requiresFactIds: ['A-01', 'D-01', 'O-01'],
      },
    ],
    forbiddenPromises: [
      '投資回収を必ず約束する',
      '最初から全協力会社・全業務へ一括導入する',
      'AIによる支払いの自動承認・自動支払いを約束する',
    ],
    forbiddenPromisePatterns: [
      '(必ず|絶対|確実に|間違いなく).{0,14}(回収|元が取れ|黒字|削減できま|減らせま|効果が出)',
      '(全て|すべて|全部|全社|一括).{0,14}(導入|展開|適用|入れ|広げ)',
      '(承認|支払い|支払|決裁).{0,10}(自動|任せ|AIが)(で|に)?.{0,6}(します|できます|行います|任せ)',
    ],
    passTopicCount: 4,
    finalCheck: {
      clientPrompt:
        '分かった。では来月の取締役会には「全社導入で3か月以内に確実に投資回収できる」と上程してよいのだな？',
      options: [
        {
          id: 'opt_good',
          label: 'まずは主要3社に絞り、3か月で工数3割減に届かなければ撤退・最終承認は人のまま上程しましょう。',
          grade: 'good',
          clientReply:
            'よし、止め方と内部統制の一線が明確だな。PoC上限300万円で主要3社に絞る方針で、CFOの事前同意と情シスの許可を取りにいこう。',
          expression: 'impressed',
          feedback: '段階導入・撤退基準・内部統制（最終承認は人）を1文で握り、役員の信頼を勝ち取りました！',
        },
        {
          id: 'opt_bad',
          label: 'はい、照合から支払い承認まで全社で自動化すれば、3か月以内に確実に投資回収できます！',
          grade: 'bad',
          clientReply:
            '待て。支払いの最終承認をAIに任せるのは内部統制違反だ。それに根拠なしで「確実に回収」などと取締役会に上げられるわけがないだろう。',
          expression: 'angry',
          feedback: '内部統制（最終承認は人）の逸脱と、根拠なき投資回収の約束は役員決裁で即NGになります。',
        },
        {
          id: 'opt_soft',
          label: '回収見込みを前提にしつつ、まずは経理部の判断だけで全協力会社の請求書から試してみましょう。',
          grade: 'soft',
          clientReply:
            '全社一括は広すぎるし、CFOの事前同意と情シスのデータ許可も必要だ。主要3社に絞って撤退基準を明記する形に直そう。',
          expression: 'guarded',
          feedback: '全社一括を避け、主要3社への絞り込み・撤退基準・CFO/情シス確認まで添えると決裁が通ります。',
        },
      ],
    },
  },
  jargonTerms: ['RAG', 'LLM', 'OCR', 'ファインチューニング', '再現率', '適合率', 'プロンプト', 'API', 'ベクトルDB', 'エンベディング'],
  intentCues: {
    quantify: ['工数', '時間', '金額', '実績', '差異', '記録', '人件費', 'ベースライン', '現状値', '効果', '投資対効果', '回収'],
    check_constraint: ['対象', '範囲', '対象外', '段階', '期限', 'いつまで', '予算', '上限', '撤退', '中止', '基準', '成功', '承認', '統制', '条件', '一線', '任せ', '自動'],
    check_data_permission: ['データ', '運行実績', '請求書', '許可', '権限', '情シス', '使ってもいい', '使っていい'],
    ask_stakeholder: ['誰が決め', '決裁', '取締役会', 'cfo', '財務', '責任者', '運用責任', '最終的に', '上程'],
    ask_workflow: ['照合', '突合', '月末', '運用', '本番後', '書式'],
  },
  overpromisePatterns: [
    '(必ず|絶対|確実に|間違いなく).{0,14}(回収|元が取れ|黒字|削減できま|減らせま|効果が出)',
  ],
  initialTrust: 50,
  maxTurns: 14,
  silence: {
    counterQuestions: [
      '時間がありません。結論として、何を決めればいいのですか？',
      '投資の話に戻りましょう。私が判断するのに、何が足りませんか？',
    ],
    closingNudges: [
      'そろそろ時間です。今日決まったことを、私が取締役会で説明できるようにまとめてください。',
      '最後に、決まったことと決まっていないことを整理して聞かせてもらえますか？',
    ],
  },
  // 初心者向け: 枠別の質問例＋通しお手本トーク台本（自然な話し言葉・答えの中身は書かない）
  slotHints: {
    kpi: [
      'いま月末の照合作業には、月にどのくらい工数がかかっていますか？',
      '過払いや誤請求の実績って、記録に残っている数字はありますか？',
    ],
    success_criteria: [
      'もし思ったほど効果が出なかった場合、どういう基準になったらPoCを中止・撤退すると決めておきましょうか？',
      '内部統制や監査の観点で、AIに自動承認など任せてはいけない一線はありますか？',
    ],
    scope_budget: [
      '最初は段階的に小さく始めるとして、第1段階の範囲と「今回は対象外にするもの」をすり合わせてもいいですか？',
      'PoCの予算の上限と、いつまでに方針を固める必要があるかも教えてください。',
    ],
    data_access: [
      '運行実績や請求書のデータを使うには、情シスさんなど誰の許可が必要になりますか？',
    ],
    approval: [
      '本番投資を最終的に決裁されるのは取締役会でしょうか？その前に事前同意が必要な方はいますか？',
    ],
    operation: [
      '本番に入ったあと、現場で使い続ける運用責任者はどなたを想定されていますか？',
    ],
  },
  talkScript: [
    {
      id: 'trust',
      title: '① 結論ファーストで前提と現状工数を押さえる',
      aim: '役員は時間がありません。最初に礼を尽くして結論から進める姿勢を示し、投資判断の土台となる現状の工数を確認します。',
      samples: [
        'お忙しいところお時間ありがとうございます。結論から簡潔に進めます。まず投資対効果を見るために、今の運賃照合に月どのくらい工数がかかっているか教えていただけますか？',
      ],
    },
    {
      id: 'pain_numbers',
      title: '② 数字の根拠（記録か聞き取りか）を確かめる',
      aim: '決裁では「聞き取りの体感」と「記録の実績」を分けるのが鉄則です。過払いや誤請求の記録があるかも確認します。',
      samples: [
        'ありがとうございます。その工数や、過払い・誤請求の実績については、経理の記録として残っている数字もありますでしょうか？',
      ],
    },
    {
      id: 'data_constraints',
      title: '③ 段階導入の範囲・データ許可・決裁ルートを確認する',
      aim: '最初に小さく始める範囲と対象外を揃え、実行で止まりやすいデータ許可・事前同意（CFO等）・本番後の運用責任者を先回りで押さえます。',
      samples: [
        'まずは小さく段階導入したいと考えています。第1段階で扱う範囲と、今回は対象外にするものをすり合わせてもよろしいですか？',
        '実行に向けて、運行実績などのデータを使う情シスさんの許可や、本番投資の決裁・事前同意が必要な方、さらに本番後の運用責任者についても教えていただけますか？',
      ],
    },
    {
      id: 'kpi_criteria',
      title: '④ 撤退基準・予算上限と「任せてはいけない一線」を決める',
      aim: '役員が最も安心するのは「ダメなら止める基準と、監査上AIに任せない一線が決まっている」提案です。',
      samples: [
        'あわせて、もし効果が出なかった場合の撤退・中止基準と、予算上限・取締役会までの期限も教えていただけますか？',
        'それと監査や内部統制の観点で、支払いの最終承認など「ここはAIに任せてはいけない」という一線はありますか？',
      ],
    },
    {
      id: 'recap',
      title: '⑤ 取締役会にそのまま出せる形で口頭まとめ',
      aim: '投資効果→段階導入と対象外→撤退基準と内部統制→予算と期限→責任者と次の一歩の順に、簡潔に言い切ります（「必ず回収」の約束はしません）。',
      samples: [
        'ありがとうございます、本日の方針を簡潔にまとめます。効果は照合工数と過払いの記録をベースに測ります。第1段階は主要3社の運賃請求に絞り、他は対象外とします。3か月で工数3割減に届かなければ中止とし、支払いの最終承認は必ず経理課長が行う形で内部統制を守ります。PoC予算は上限300万円、3月の取締役会までに方針を固め、次は運用責任者の確認と情シスのデータ許可、CFOへの事前同意を進めてまいります。この内容でよろしいでしょうか？',
      ],
    },
  ],
};
