import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_11_CARDS } from './cards';

/**
 * CASE-12（本格・上級）
 * 「とりあえずAIの箱を入れて、ナレッジを貯めたい」— 出口と書く型なき収集の罠を見極めよ
 */
export const CASE_11_SCENARIO: CaseScenario = {
  id: 'case11_knowledge_foundation',
  stageNumber: 12,
  title: '「とりあえずAIの箱を入れて、ナレッジを貯めたい」',
  subtitle: 'B2B SaaSのCS現場 — 出口なき収集とフォーマット不在の罠を見極めよ！',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-12',
    clientName: 'クラウドブリッジ株式会社（従業員280名）',
    industry: 'B2B SaaS（業務管理クラウドのCS・導入支援）',
    senderName: '佐久間 健一',
    senderTitle: 'カスタマーサクセス部長',
    emailSubject: '【ご相談】CSのナレッジをAIに貯めていきたい（まず基盤づくりから）',
    emailBody:
      'お世話になっております。クラウドブリッジ CS部長の佐久間です。弊社では導入企業が増える一方、問い合わせ対応のノウハウが担当者ごとに属人化しており、正直まだナレッジの収集すらできていない状況です。だからこそ、まずはAIのナレッジ基盤を入れて、これから現場のみんなにどんどん書き溜めてもらおうと考えております。具体的な活用方法や数値目標は、ある程度ナレッジが溜まってから考えればよいかと思っております。現状の概要メモを共有しますので、ぜひ一度お打ち合わせをお願いいたします。',
    budgetHint: '全体予算は未定（事業本部長と相談中）',
    deadlineHint: '来月から基盤を入れて書き溜めを始めたい',
    meetingGoal:
      '「とりあえず箱を入れてこれから貯める・目標はそのあと」という構想の奥で、過去に蓄積が止まった真因と、育てるための最小フォーマット・鮮度境界を見極め、3ヶ月で効果を測れる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c11_pre_memo_cs',
        title: 'CS部の現状メモ（佐久間部長より）',
        docType: 'memo',
        summary:
          '佐久間部長が初回打ち合わせ前に共有したメモ。人数やツールは書かれているが、問い合わせの中身や過去の失敗理由は整理されていない。',
        bullets: [
          'CS・サポート担当は14名（うち入社1年未満の新人が5名）',
          '問い合わせはメール・チャットツールで受付。対応記録は各自のメモやスレッドに散在',
          '過去に社内Wikiを導入したが、いまはほとんど更新されていない',
          '顧客ごとの個別設定や特約は、営業・導入担当の議事録に残っていることが多い',
        ],
      },
      {
        id: 'c11_pre_slide_plan',
        title: 'AIナレッジ基盤 導入構想案（抜粋）',
        docType: 'slide',
        summary:
          '佐久間部長が作成した構想スライド。AI基盤を入れれば自動で整理・活用される期待が書かれているが、誰がいつ何を書くかは未定義。',
        bullets: [
          'まずAIナレッジ基盤を導入し、CS部全員で対応ノウハウを書き溜める',
          '過去のチャット履歴や議事録もまとめて取り込み、検索できるようにする',
          'ナレッジが溜まれば新人の立ち上がりが早くなり、いずれ解約率も改善する見込み',
          '細かなルールや目標数値は、運用しながら現場に合わせて決めていく',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c11_sakuma',
      name: '佐久間 健一',
      title: 'カスタマーサクセス部長',
      role: 'sponsor',
      avatarSeed: 'sakuma-cs-director',
      accentColor: '#2563eb',
      personality:
        '新しい仕組みに前向きで「まずAIの箱を入れて全員で貯めよう」「目標は溜まってから決めよう」と構想を広げがち。現場が1件の対応でどれだけ追われているかや、過去にWikiが止まった本当の理由は把握しきれていない。',
    },
    {
      id: 'c11_takahashi',
      name: '高橋 真由',
      title: 'サポートチーム 主任',
      role: 'field',
      avatarSeed: 'takahashi-support-lead',
      accentColor: '#0d9488',
      personality:
        '日々の顧客対応と新人フォローを一手に担う実務リーダー。部長の前では控えめだが、現場の手順や負担を具体的に聞かれると、同じ質問の聞き直しに追われている実態と「自由に書いて」が続かない理由を率直に話してくれる。',
    },
    {
      id: 'c11_endo',
      name: '遠藤 慎吾',
      title: '業務品質・情報管理 担当',
      role: 'it',
      avatarSeed: 'endo-quality-ops',
      accentColor: '#7c3aed',
      personality:
        'マニュアル管理と顧客情報の取り扱いを担う慎重派。書き方がバラバラなメモや、顧客個別の特約・古い仕様がそのままAIに入ることによる誤案内事故を強く警戒しているが、書く型と更新担当が決まるなら協力的。',
    },
    {
      // 聞き込みには登場しない。最終の決裁バトルだけに出る決裁者
      id: 'c11_kurosawa',
      name: '黒澤 誠',
      title: 'COO（事業本部長）',
      role: 'executive',
      avatarSeed: 'kurosawa-coo',
      accentColor: '#1e3a8a',
      personality:
        '過去に社内Wikiへ投資して形骸化した苦い記憶を持つ現実派。「箱にお金を出して3ヶ月後に空っぽにならない根拠は？」「何の数字がどれだけ変われば成功か、ダメならいつ止めるのか」を必ず問う。筋の通った小さな検証には判子を押す。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_11_CARDS,
  maxAp: 10,
  initialTrust: 50,
  maxTrust: 100,
  baseExpReward: 200,
  panels: [
    {
      id: 'c11_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: 'ナレッジが溜まらず、対応が詰まる本当の理由',
      hintText: '問い合わせ対応の流れを聞くと、箱の問題ではなく別の詰まりが見えてきそうだ…',
      title: '真因：新人が同じ質問を毎回ベテランへ聞き直しており、出口と書く型がないまま箱を入れても3週間で更新が止まる',
      summary:
        '現場の詰まりは「全社ナレッジ不足」ではなく、新人が毎回同じ定番の問い合わせを調べきれずベテランへ聞き直していること。過去に社内Wikiを導入した際も、「誰がいつ何のために引くか（出口）」と「何を書けば1件完了か（書く型）」が決まっておらず、3週間で更新が止まった。',
      proposalExcerpt: '真因：出口と書く型がないまま箱を入れても3週間で更新が止まる（詰まりは定番質問の聞き直し）',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '現場の詰まりが定番問い合わせの聞き直しであり、過去にWikiが3週間で止まった理由は「使う出口」と「書く型」の不在であることを引き出した。',
        hintCriteria: '問い合わせ対応から相談までの流れや、過去の蓄積が止まった背景に触れた。',
        forbiddenSpoiler:
          '佐久間部長は「AI基盤を入れれば自然と溜まる」と思っており、手順を聞かれるまで過去のWikiが3週間で止まった実態は話さない。',
        sampleGoodQuestions: [
          '問い合わせが1件来てから、現場では誰がどこを調べて回答しているのか、流れに沿って教えてください。',
        ],
      },
    },
    {
      id: 'c11_p_metric',
      code: 'M-01',
      category: 'metric',
      severity: 'core',
      fogTitle: '問い合わせの偏りと現場が記録に割ける時間',
      hintText: '件数の偏りと、現場が対応後に書ける時間の限界を数字で押さえる必要がある…',
      title: '現状数値：月320件のうち上位10トピックが約6割。新人調査は平均40分・聞き直し1日15回、記録に割けるのは3分以内',
      summary:
        '月間問い合わせ約320件のうち、設定変更や権限エラーなど上位10トピックが約6割を占める。新人が1件調べるのに平均40分かかり、ベテランへの聞き直しが1日15回発生。一方、対応後に現場がナレッジ記録へ割ける時間は1件あたり3分以内が限界。',
      proposalExcerpt: '現状数値：月320件の6割が上位10トピック、新人調査40分・聞き直し1日15回、記録上限3分/件',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '月320件のうち上位10トピックが約6割、新人調査平均40分・聞き直し1日15回、記録に割ける上限が3分以内であることを引き出した。',
        hintCriteria: '問い合わせ件数の偏りや調査時間、記録に割ける工数を質問した。',
        forbiddenSpoiler:
          '最初から正確な件数や3分の上限は言わず、数字や頻度を具体的に聞かれて初めて現場の実態として答える。',
        sampleGoodQuestions: [
          '月に何件ほど問い合わせがあり、同じような話題はどれくらいの割合ですか？ 記録に割ける時間は1件あたり何分くらいが限界でしょう？',
        ],
      },
    },
    {
      id: 'c11_p_format_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '既存メモの実態と「自由に書く」落とし穴',
      hintText: '今あるメモをそのまま入れたり、自由に書き溜めさせると別の問題が起きそうだ…',
      title: '地雷①：既存記録は個人メモとチャット断片のみで収集未整理。「自由に書く」と主語抜け・書式バラバラでAIが機能せず、5項目の最小フォーマットと更新オーナーが必須',
      summary:
        'いま残っているのは個人の箇条書きメモやチャットのスレッド断片だけで、ナレッジの収集すらできていない。このまま自由記述で貯めると「どの画面・どのプランの話か」が抜けてAIが正しく引けない。「症状・前提条件・最新手順・対象外・最終確認日」の5項目テンプレ（3分で書ける型）と、週次で棚卸しする更新オーナー1名が必須。',
      proposalExcerpt: '地雷①対策：自由記述をやめ、3分で書ける5項目フォーマットと週次の更新オーナー1名を先に決める',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '既存記録が断片メモのみで未収集であり、自由記述ではAIが引けないため、5項目の最小フォーマットと更新オーナーの事前決定が必須であることを引き出した。',
        hintCriteria: '既存メモの形式や、これから貯める際のフォーマット・更新担当を質問した。',
        forbiddenSpoiler:
          '佐久間部長は「チャットやメモを丸ごと入れて、あとは自由に書けばAIが賢く整理してくれる」と思い込んでいる。',
        sampleGoodQuestions: [
          'いま残っている記録はどんな形式で、これから貯めるなら何の項目を揃えて誰が更新を見直す想定ですか？',
        ],
      },
    },
    {
      id: 'c11_p_leak_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '顧客個別の特約と古い仕様が混ざるリスク',
      hintText: '過去の議事録やチャットを丸ごと入れると、顧客への誤案内につながりそうだ…',
      title: '地雷②：顧客A社専用の個別設定・NDA特約や、アップデート前の古い回避策が混ざるとAIが他社へ誤案内・情報漏洩を起こす',
      summary:
        '過去のチャットや議事録には、特定顧客との個別特約（値引き・独自運用・NDA案件）や、製品アップデート前の古い手順がそのまま残っている。一括投入するとAIが古い手順や他社条件を自信満々に回答し、誤案内や機密漏洩につながる。個別顧客情報は対象外とし、最終確認日と仕様変更時の棚卸しルールが必須。',
      proposalExcerpt: '地雷②対策：顧客個別の特約・古い手順は投入対象外とし、最終確認日と週次レビューで誤案内を防ぐ',
      comboGroup: 'ops',
      aiCriteria: {
        discoveryCriteria:
          '顧客個別の特約や古い仕様が混ざると他社への誤案内・機密漏洩になるため、対象外ルールと最終確認日による鮮度管理が必須であることを引き出した。',
        hintCriteria: '顧客個別情報や古い仕様の混入リスク、鮮度管理のルールを質問した。',
        forbiddenSpoiler:
          '部長は「議事録も全部入れた方が情報量が増えて良い」と考えており、品質担当に確認するまで混線リスクに気づいていない。',
        sampleGoodQuestions: [
          '過去の議事録やチャットに、特定の顧客だけの個別条件や、もう古くなった仕様の手順は混ざっていませんか？',
        ],
      },
    },
    {
      id: 'c11_p_scope',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '初期検証の予算・期間と「空っぽ防止」の撤退基準',
      hintText: '過去の失敗を踏まえ、経営側が気にしている予算・期間・止める条件がありそうだ…',
      title: '制約：初期検証枠は予算400万円・3ヶ月。過去Wiki形骸化を受け「測れる成功指標と未達時の撤退基準を数字で出すこと」が必須',
      summary:
        '事業本部長（COO）から示されている初期検証枠は予算400万円・3ヶ月。過去に社内Wikiが形骸化した経緯から、着手前に「何を数字で測り、どこまで届かなければ拡大せず止めるか（成功指標と撤退基準）」を明示することが承認の必須条件になっている。',
      proposalExcerpt: '制約：400万円・3ヶ月が上限。着手前に測れる成功指標と未達時の撤退基準を数字で出すことが必須',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '予算400万円・3ヶ月の枠と、過去Wiki形骸化を受け「測れる成功指標と未達時の撤退基準を着手前に示すこと」が必須条件であることを引き出した。',
        hintCriteria: '予算上限・検証期間・成功/撤退の判断基準を質問した。',
        forbiddenSpoiler:
          '最初は「目標は溜まってから」と言っているが、予算や撤退基準を問われて初めてCOOの条件を明かす。',
        sampleGoodQuestions: [
          '初期検証に使える予算と期間、それに「もし定着しなかったらどうするか」の判断基準は決まっていますか？',
        ],
      },
    },
    {
      id: 'c11_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '出口・書く型・更新オーナーを揃えた最初の約束',
      hintText: '箱を先に入れて自由に貯めるのではなく、小さく育てて効果を測れる形が描けるはず…',
      title: '突破口：出口を「新人サポートの一次回答（上位10トピック）」に絞り、3分で書ける5項目フォーマット＋更新オーナー1名で3ヶ月検証する最小MVP',
      summary:
        '「箱を入れて自由に貯め、目標はあとで」をやめ、①出口を「新人5名の一次回答（問い合わせ6割を占める上位10トピック）」に1点絞り、②「症状／前提条件／最新手順／対象外（個別特約NG）／最終確認日」の5項目テンプレ（1件3分）を対応完了フローに組み込み、③品質担当が週次で鮮度と個別情報除外を確認する。400万円・3ヶ月で、一次調査40分→15分・誤案内ゼロ・定着率を検証する現実的MVP。',
      proposalExcerpt: 'MVP：上位10トピック×3分5項目フォーマット×週次更新オーナーで、400万円・3ヶ月で回答時間と定着を検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '出口を上位10トピックの新人一次回答に絞り、5項目フォーマット（3分）と更新オーナー・顧客個別除外・3ヶ月撤退基準をセットにした最小MVPを提案し合意した。',
        hintCriteria: '対象トピックとフォーマットを先に決めて小さく検証する方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて現実的なMVPを提案するまで、佐久間部長は「まず全員で自由に書き溜める」構想に傾いている。',
        sampleGoodQuestions: [
          'まずは上位10トピックの新人一次回答に出口を絞り、3分で書ける5項目の型と更新担当を先に決めて、3ヶ月で効果を測る約束にしませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c11_s1',
      speakerId: 'c11_sakuma',
      topicLabel: '① ナレッジ基盤の構想',
      text: '正直まだナレッジの収集すらできていないんです。だからこそ、まずAIのナレッジ基盤を入れて、これから全員で書き溜めてもらおうと思っていて。日々の問い合わせ対応で調べる手間が減りますし、過去のチャットや議事録もまとめてAIに入れて、具体的な目標は溜まってから考えればいいですよね？',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c11_t1',
          phrase: '日々の問い合わせ対応で調べる手間',
          panelId: 'c11_p_root',
          effectiveCardIds: ['c11_support_flow'],
          partialCardIds: ['card_concrete', 'card_why_now', 'c11_existing_records'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c11_support_flow: [
              {
                id: 'c11_t1_flow_best',
                utterance:
                  '問い合わせが1件来たとき、現場の担当者はどこを探して、どうベテランに相談して回答まで進めているのか、流れに沿って教えていただけますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「調べる手間」という部長の言葉を否定せず、1件の問い合わせが来てから回答するまでの具体的な流れに分解してもらっています。誰がどこで詰まるかが自然に出てきます。',
              },
              {
                id: 'c11_t1_flow_ok',
                utterance: '問い合わせ対応で一番大変そうなところについて、ざっくり全体の印象を教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  '印象、ですか…。みんな忙しそうで、調べるのに時間がかかっているのは確かなんですが、具体的な手順までは私も追い切れていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「印象」を聞くと一般論で返されます。「問い合わせが1件来てから誰がどこを調べるか」と手順に沿って聞くとベストです。',
              },
              {
                id: 'c11_t1_flow_bad',
                utterance: '今までナレッジを収集してこなかったのは、部門のマネジメント不足ではないですか？ まず体制を反省すべきでは？',
                grade: 'bad',
                dialogueOverride:
                  'マネジメント不足、ですか…。現場も目の前の顧客対応で必死なんです。そう決めつけられると、ご相談しづらいですね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：事実を聞く前に部門の責任を責め、防衛反応を引き起こしました。まず1件の対応の流れを教えてもらい、現場の詰まりを事実で掴みましょう。',
              },
            ],
          },
          reactions: {
            c11_support_flow: {
              playerQuestion:
                '問い合わせが1件来たとき、現場の担当者はどこを探して、どうベテランに相談して回答まで進めているのか、流れに沿って教えていただけますか？',
              dialogue:
                'えっ、対応の流れ…ですか。チャットや過去メールを探しているとは聞いていますが、誰がどこで詰まっているかまでは私も把握しきれていなくて。サポート主任の高橋が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s4'],
              feedbackTag: 'partial',
              cutInText: '現場の手順が見えてきた！',
              coachingFeedback:
                '良い一手！部長は現場の調査手順に詰まり、実務を知る高橋主任の追加証言④が出現しました。次は追加証言に「対応から相談までの流れ確認」を当てて真因を確定しよう！',
            },
            card_concrete: {
              playerQuestion:
                '問い合わせは月に何件ほどあり、調べるのに1件あたりどれくらい時間がかかっているのでしょうか？',
              dialogue:
                '月に300件以上は来ているはずですが、1件あたりの調査時間や、どんな質問が多いかまでは数字で追えていなくて…。現場の高橋に聞いてもらった方が正確ですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「部長は現場の調査実態を把握していない」という輪郭と高橋主任の追加証言④を引き出せました。次は追加証言に「対応から相談までの流れ確認」を当てよう！',
            },
            card_why_now: {
              playerQuestion:
                '調べる手間が減ったら、CS部としてどんな状態になっているのが理想でしょうか？',
              dialogue:
                '新人がベテランに頼らず自分で答えられる状態にしたいんです。ただ、現場で実際に何が一番の詰まりかは、高橋の意見も聞きながら整理したいと思っていまして。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '目指す姿（新人の自走）は見えてきました。さらに真因を確定させるには、高橋主任の追加証言④に「対応から相談までの流れ確認」を当てよう！',
            },
            c11_existing_records: {
              playerQuestion:
                '調べる手間がかかっているのは、いま残っている対応履歴やメモが探しにくいからでしょうか？',
              dialogue:
                'そうですね、履歴やメモがチャットや個人の手元に散在していて、新人が自力で探せないんです。普段の対応でどう調べているかは、サポート主任の高橋が詳しいので聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '記録の散在と高橋主任の追加証言④を引き出せました！次は追加証言に「対応から相談までの流れ確認」を当てて真因（P-01）を確定しよう。',
            },
            card_budget_deadline: {
              playerQuestion: 'まず、この基盤にかけられる予算と期限を教えていただけますか？',
              dialogue:
                '予算の話は別途お話ししますので、ここではまず「調べる手間」の中身から整理させてください。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：調べる手間の中身を聞いている場面で予算へ話が飛び、論点が噛み合いませんでした。まず「対応から相談までの流れ確認」で現場の実態を聞いてから、予算と期限の証言へ切り込もう。',
            },
            default_miss: {
              playerQuestion: '調べる手間について、別の観点から確認させてください。',
              dialogue:
                'そうですね、調べる手間は前からの課題で…ええと、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：漠然とした悩みに別の切り口を当てても一般論で返されます。「対応から相談までの流れ確認」で現場がどう調べて回答しているかを聞こう。',
            },
          },
          chainReactions: {
            c11_support_flow: {
              playerQuestion:
                '高橋さん、問い合わせが1件来てから回答するまで、現場では実際にどんな順番で調べていて、過去のWikiが止まったのはなぜだったのでしょう？',
              speakerId: 'c11_takahashi',
              dialogue:
                '問い合わせが来ると、新人はまず過去チャットを検索しますが、言い回しが違って見つからないんです。結局ベテランに毎回聞き直しています。前に社内Wikiを入れたときも、「誰がいつ使うか」と「何を書けばよいか」が決まっておらず、3週間で更新が止まりました。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因は「出口と型の不在」！',
              coachingFeedback:
                '完璧な深掘りチェイン！詰まりは定番質問の聞き直しであり、過去Wikiが3週間で止まったのも「使う出口と書く型の不在」だという真因（P-01）を確定しました！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '対応の流れチェイン！',
              },
            },
          },
        },
        {
          id: 'c11_t2',
          phrase: 'ナレッジの収集すらできていない',
          panelId: 'c11_p_format_mine',
          effectiveCardIds: ['c11_existing_records'],
          partialCardIds: ['card_concrete', 'card_why_now', 'c11_format_owner', 'c11_support_flow'],
          reactions: {
            c11_format_owner: {
              playerQuestion:
                'これからナレッジを収集する前提で、1件あたり何の項目を揃えて誰が更新を見直す想定でしょうか？',
              dialogue:
                'まだ書く項目までは決められていません。型を決める前に、いま手元に残っているメモの実態を品質管理の遠藤に見てもらった方が早いと思います。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                'フォーマット未定の事実と遠藤さんの追加証言⑤を引き出せました！次は追加証言に「書く型・更新オーナーの確認」か「既存メモ・記録の実態確認」を当てて地雷を確定しよう。',
            },
            c11_support_flow: {
              playerQuestion:
                '今までナレッジを収集できなかったのは、対応の流れの中で記録を残すタイミングがないからでしょうか？',
              dialogue:
                'たしかに、対応後に残すタイミングも書き方も決まっていませんでした。いま残っている記録の状態は、品質管理の遠藤に聞いてもらうのが正確です。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '対応後に残せていない実態と遠藤さんの追加証言⑤を引き出せました！既存記録の欠陥とフォーマットの要件は「既存メモ・記録の実態確認」で確定しよう。',
            },
            c11_existing_records: {
              playerQuestion:
                'いま残っている対応履歴や手順メモは、どのツールにどんな書き方で置いてあって、なぜ今まで整理されなかったのでしょうか？',
              dialogue:
                'チャットのスレッドと、各担当者の個人メモにバラバラに残っている状態です。ただ、過去の履歴をそのままAIに読ませても大丈夫なのか、どんな形で貯め直すべきかは、品質管理の遠藤の方が詳しいので聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s5'],
              feedbackTag: 'partial',
              cutInText: '既存メモの散在が判明！',
              coachingFeedback:
                '良い着眼点！既存記録が個人メモとチャット断片のみで未整理なことが分かり、遠藤さんの追加証言⑤が出現しました。次は追加証言⑤に「既存メモ・記録の実態確認」を当てよう。真因を掴むとひらめく「書く型・更新オーナーの確認」でも確定できます。',
            },
            card_concrete: {
              playerQuestion:
                'まだ収集できていないとのことですが、既存のメモやチャット履歴はどのくらいの量があるのでしょうか？',
              dialogue:
                '過去2年分のチャット履歴と、各自の手元メモが何百件かあるはずです。ただ中身がそのまま使える状態かは、品質管理の遠藤に確認した方が早いですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '量の目安と遠藤さんの追加証言⑤を引き出せました！中身の粒度やフォーマットの問題を確定させるには「既存メモ・記録の実態確認」を当てよう。',
            },
            card_why_now: {
              playerQuestion: '収集できていない状態から、なぜ今AI基盤でナレッジを貯めたいと思われたのでしょうか？',
              dialogue:
                '新人が5名増えて教育が追いつかなくなってきたんです。ただ、今あるメモをどう整理すべきかは、品質管理の遠藤も気にしていまして。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '背景は掴めました。今ある記録の実態と整理の壁を確定させるには「既存メモ・記録の実態確認」を当てよう！',
            },
            default_miss: {
              playerQuestion: 'ナレッジの収集について確認させてください。',
              dialogue: 'ええ、まだ収集できていないので、これからAIに入れていこうと思っているんです。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：まずは今ある記録がどこにどんな形で残っているのかを確かめる場面です。「既存メモ・記録の実態確認」を当てて実態を引き出そう。',
            },
          },
          chainReactions: {
            c11_existing_records: {
              playerQuestion:
                '遠藤さん、いま残っているメモやチャットをそのまま入れたり、自由に書き溜めさせると、どんな問題が起きるのでしょうか？',
              speakerId: 'c11_endo',
              dialogue:
                '今のメモは「これで直った」とだけ書かれた断片ばかりで、どの画面・どのプランの話か主語が抜けています。自由に書かせても書式がバラバラでAIが正しく引けません。最低限「症状・前提条件・最新手順・対象外・最終確認日」の5項目の型と、週次で見直す更新オーナーを先に決めないと必ず破綻します。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'フォーマット不在の地雷を暴いた！',
              coachingFeedback:
                '見事な深掘りチェイン！自由記述では主語抜け・書式バラバラでAIが機能せず、5項目の最小フォーマットと更新オーナーが必須という地雷（LM-01）を確定しました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '記録と型のチェイン！',
              },
            },
          },
        },
        {
          id: 'c11_t3',
          phrase: '過去のチャットや議事録もまとめてAIに入れて',
          panelId: 'c11_p_leak_mine',
          effectiveCardIds: ['c11_format_owner', 'c11_box_first_check'],
          partialCardIds: ['card_why_now', 'card_concrete', 'c11_support_flow', 'c11_existing_records', 'c11_scope_topics'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c11_p_root'],
          },
          unsafeReactions: {
            c11_box_first_check: {
              playerQuestion:
                '出口も書く型も決めずに箱だけ先に入れても、どうせ誰も使わず空っぽになるのではないでしょうか？',
              dialogue:
                'いきなり「どうせ空っぽになる」ですか！？ 現場を良くしたくて前向きにご相談しているのに、実態も聞かずに頭ごなしに否定されるとは思いませんでした！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '根拠なき正論で反発！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の詰まりや過去Wikiが止まった事実（P-01）をまだ握らないまま正論で否定したため、水を差されたと反発されました。まず「対応から相談までの流れ確認」で真因を確定してから切り込もう。',
            },
          },
          questionChoices: {
            c11_format_owner: [
              {
                id: 'c11_t3_fmt_best',
                utterance:
                  '過去の議事録やチャットを貯めていく場合、顧客ごとの個別条件や古くなった手順は誰がどう見分けて最新に保つ想定でしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：構想を否定せず、「顧客個別条件」と「古い手順」という具体的な事故の種を挙げて運用責任を尋ねています。',
              },
              {
                id: 'c11_t3_fmt_ok',
                utterance: 'これからナレッジを貯めていく上で、何か運用面で気になっていることはありますか？',
                grade: 'ok',
                dialogueOverride: '運用面、ですか…。まあ、みんなで協力して使えればいいかなと思っていまして。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback: '惜しい点：広すぎる問いで一般論に留まりました。「個別条件や古い手順の扱い」まで絞って聞くとベストです。',
              },
              {
                id: 'c11_t3_fmt_bad',
                utterance: '目標もルールも決めずに始めるなんて、過去の失敗から何も学んでいないのではないですか？',
                grade: 'bad',
                dialogueOverride: '何も学んでいない、ですか…。そこまで言われる筋合いはありませんよ。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback: 'NGの理由：相手を責める言い方では本音が出ません。個別条件や古い手順の扱いという事実の確認から入りましょう。',
              },
            ],
          },
          reactions: {
            c11_format_owner: {
              playerQuestion:
                '目標を後回しにして過去の議事録やチャットも丸ごと貯めていく場合、顧客ごとの個別条件や古くなった手順は誰がどう見分ける想定でしょうか？',
              dialogue:
                'あ……そう言われると、過去の議事録には特定のお客様だけの特約や、アップデート前の古い回避策も混ざっていますね。そのままAIに入れたらまずいかどうか、品質管理の遠藤にも確認してもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s6'],
              feedbackTag: 'partial',
              cutInText: '混線リスクの輪郭を掴んだ！',
              coachingFeedback:
                '鋭い確認です！顧客特約や古い仕様が混ざる懸念が浮かび、遠藤さんの追加証言⑥が出現しました。次は追加証言⑥で、個別情報の除外ルールと鮮度管理の体制を確定させよう！',
            },
            c11_box_first_check: {
              playerQuestion:
                '過去にWikiが3週間で止まった実態も踏まえると、誰がいつ使うかの出口と書く型を決めないまま過去のチャットや議事録を丸ごとAIに入れても、本当に現場で安全に使い続けられるのでしょうか？',
              speakerId: 'c11_endo',
              dialogue:
                '横から失礼します、遠藤です。おっしゃる通りで、過去議事録を丸ごと入れたら、A社専用の特約やアップデート前の古い仕様まで他社へ誤案内・漏洩しかねません。個別情報は対象外とし、最終確認日と週次の見直し体制を先に決めるのが絶対条件です。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              unlockStatementIds: ['c11_s6'],
              feedbackTag: 'landmine_hit',
              cutInText: '箱先行の前提と混線地雷を突破！',
              coachingFeedback:
                '真因を根拠にした見事なハイリスク突破！同席していた品質管理の遠藤が「個別特約・旧仕様の混線リスク（LM-02）」と除外・見直し体制の必要性を一気に語り、AP返却ボーナスを獲得しました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 4,
                label: '箱先行の前提突破！',
              },
            },
            card_concrete: {
              playerQuestion:
                '過去のチャットや議事録をまとめて入れるとのことですが、どれくらいの件数があって、そのうち今でも使える情報はどのくらいあるのでしょう？',
              dialogue:
                '過去2年分で何百スレッドもあるはずです。ただ、その中に個別案件や古い仕様がどれくらい混ざっているかは、品質管理の遠藤に確認してもらえますか。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '量の多さと混在の懸念から遠藤さんの追加証言⑥が出現しました！まず現場の流れで真因を掴むと、除外ルールや更新体制を確定させる切り口がひらめきます。',
            },
            card_why_now: {
              playerQuestion:
                '過去のチャットや議事録をまとめて入れることで、まずどんな状態を実現したいとお考えでしょうか？',
              dialogue:
                '初日から情報がたくさん入っていれば新人もすぐ答えられるかなと思いまして。ただ、過去の議事録を全部入れて本当に安全なのかは、品質管理の遠藤とも整理が必要かもしれません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '狙いと遠藤さんの追加証言⑥を引き出せました！過去議事録の混線リスクを確定させるには、現場の真因を掴んだうえで追加証言⑥へ除外・更新ルールを当てよう。',
            },
            c11_support_flow: {
              playerQuestion:
                '過去履歴をまとめて入れる前に、まず今の問い合わせ対応でどこが一番詰まっているのか、現場の流れから確認させてください。',
              dialogue:
                'なるほど、まずは現場の対応の流れから見た方が早いですね。細かい手順はサポート主任の高橋が把握しているので、聞いてもらえますか。',
              expression: 'neutral',
              trustDelta: 3,
              unlockStatementIds: ['c11_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '堅実な一手です！高橋主任の追加証言④が出現しました。まず現場の流れで真因を掴むと、書く型や更新体制を問う手がひらめきます。',
            },
            c11_existing_records: {
              playerQuestion:
                '過去履歴をまとめて入れる前に、いま社内に残っている議事録やメモがどんな状態か先に確認させてください。',
              dialogue:
                '今のメモは各自バラバラで、古い手順や個別対応のメモも混ざっていると思います。詳しくは品質管理の遠藤に聞いてもらうのが正確ですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '実態確認として自然で、遠藤さんの追加証言⑥が出現しました！まず真因を掴んでから追加証言⑥へ除外・更新ルールの確認を当てると地雷を確定できます。',
            },
            c11_scope_topics: {
              playerQuestion:
                '過去履歴を全部まとめて入れるのではなく、まずは問い合わせの多い定番トピックだけに絞って整備する選択肢はありませんか？',
              dialogue:
                'なるほど、全部ではなく定番トピックに絞るんですね。ただ、過去の議事録には顧客ごとの個別特約や古い手順も混ざっているので、何を入れて何を外すかは品質管理の遠藤と確認が必要です。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c11_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '対象を絞る良い視点で、遠藤さんの追加証言⑥が出現しました！まず対応の流れから真因を掴むと「書く型・更新オーナーの確認」がひらめくので、追加証言⑥へ当てて除外・更新ルールを確定しよう。',
            },
            default_miss: {
              playerQuestion: '過去履歴をまとめて入れる点について確認させてください。',
              dialogue: 'まずは始めてみてから考えたいと思っているのですが、何が気になりますか？',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：過去履歴の一括投入には個別特約や旧仕様が混ざる懸念があります。まず現場の流れで真因を掴み、書く型や更新ルールの確認へ繋げましょう。',
            },
          },
        },
      ],
    },
    {
      id: 'c11_s2',
      speakerId: 'c11_sakuma',
      topicLabel: '② スケジュールと予算の感触',
      text: '来月から全メンバーで一斉に書き溜めを始めたいんです。事業本部長からは条件があると言われているのですが、予算も含めてまず始めてから詰めれば何とかなりますよね？',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c11_t4',
          phrase: '事業本部長からは条件があると言われているのですが、予算も含めて',
          panelId: 'c11_p_scope',
          effectiveCardIds: ['card_budget_deadline', 'c11_scope_topics'],
          partialCardIds: ['card_why_now', 'card_concrete', 'c11_box_first_check', 'c11_support_flow', 'c11_format_owner', 'c11_existing_records'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c11_p_root'],
          },
          unsafeReactions: {
            c11_box_first_check: {
              playerQuestion:
                '来月から全員で一斉に始めても、どうせ現場が書かずに空の箱になるのではないでしょうか？',
              dialogue:
                '現場の実態もまだ聞いていないのに、いきなり「空の箱になる」と決めつけられても困ります！ まずは前向きに相談に乗っていただけませんか。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '根拠なき否定で反発！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の詰まりや過去Wiki停止の事実（P-01）を握らないまま否定したため反発されました。まず真因を確定させてから切り込むか、「予算と期限は？」で枠を確認しよう。',
            },
          },
          reactions: {
            c11_box_first_check: {
              playerQuestion:
                '過去にWikiが3週間で止まった実態も踏まえると、来月から全メンバーで一斉に書き溜めを始めても、また現場が書けずに止まってしまわないでしょうか？',
              dialogue:
                'うっ……たしかに、出口も絞らず全員一斉に始めると、前のWikiと同じことになりかねませんね。事業本部長からも予算と期間の枠、それに厳しい継続条件を言われているので、対象を絞って考える必要がありそうです。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '真因を踏まえた鋭い切り込み！全員一斉の危うさに気づかせ、予算・期間と継続条件の存在を引き出しました。次は「対象トピック・検証期間の絞り込み」で具体的な上限枠と撤退基準（C-01）を確定しよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                '来月から始める前提で、事業本部長から言われている初期予算の上限、検証期間、それに定着しなかったときの判断基準はどのあたりでしょうか？',
              dialogue:
                '実は事業本部長の黒澤から、初期検証は予算400万円・3ヶ月が上限だと言われています。前に社内Wikiが形骸化したこともあって、継続か中止かの条件も示されているんですが、どの範囲に絞って何を測るかはまだ詰め切れていなくて…。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '400万円・3ヶ月の枠が判明！',
              coachingFeedback:
                '予算400万円・3ヶ月の上限枠を掴めました！範囲の絞り込みと撤退基準の必須条件（C-01）まで確定させるには、ひらめく「対象トピック・検証期間の絞り込み」を重ねよう。',
            },
            c11_scope_topics: {
              playerQuestion:
                '全メンバーで一気に始めるのではなく、まず上位トピックに絞って試す場合、初期検証の予算・期間と撤退基準はどう置きますか？',
              dialogue:
                '対象を絞るなら話が早いですね。実は事業本部長から「予算400万円・3ヶ月が上限。前にWikiが止まったから、何を数字で測り、どこまで届かなければ止めるのかを着手前に示せ」と必須条件を突きつけられているんです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '制約と撤退条件を確定！',
              coachingFeedback:
                '見事な絞り込み！400万円・3ヶ月の上限と「着手前に測れる成功指標と撤退基準を数字で示す」という事業本部長の必須条件（C-01）を確定しました！',
            },
            card_why_now: {
              playerQuestion: '来月から一斉に始めたい背景には、何か必達の期限や経営側の期待があるのでしょうか？',
              dialogue:
                '新人が5名入ったばかりで、次の四半期までに独り立ちさせたいんです。ただ、事業本部長からは予算と3ヶ月の検証枠について厳しい条件が出ていまして…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '急ぐ理由（新人の立ち上げ）と経営側の条件の匂いを掴めました！「予算と期限は？」で上限枠を掴み、確定には「対象トピック・検証期間の絞り込み」を重ねよう。',
            },
            card_concrete: {
              playerQuestion: '全メンバー14名で一斉に書き溜める場合、1人あたりどのくらいの件数・時間を想定されていますか？',
              dialogue:
                'そこまでは計算していませんでしたが、14名全員に一律で頼むのは負担が大きいかもしれませんね…。予算と期間の枠も、事業本部長の条件を確認しておく必要があります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '一斉導入の無理さに気づかせられました！「予算と期限は？」で上限枠を確認し、確定には「対象トピック・検証期間の絞り込み」を重ねよう。',
            },
            c11_support_flow: {
              playerQuestion:
                '来月から全メンバーで一斉に書き溜める前提で、普段の問い合わせ対応の流れのどこに記録を組み込む想定でしょうか？',
              dialogue:
                'たしかに、普段の対応の流れに無理なく組み込めるかは現場の高橋も気にしていました。それに事業本部長からは予算と期間の枠も厳しく言われているので、範囲の絞り方と合わせて整理しないといけませんね。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場目線の堅実な確認です！一斉開始の無理さと経営側の枠の気配を引き出せました。「予算と期限は？」で上限枠を確認し、「対象トピック・検証期間の絞り込み」で撤退条件（C-01）を確定しよう。',
            },
            c11_format_owner: {
              playerQuestion:
                '全メンバーで一斉に書き溜める前に、書く型と更新オーナーを決めておかないと続かないのではないでしょうか？',
              dialogue:
                'おっしゃる通り、型と更新担当がないまま全員一斉は危ないですね…。事業本部長からも予算・期間の上限と継続条件を言われているので、最初に絞る範囲と合わせて詰める必要があります。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '的確な指摘で経営側の条件の輪郭を引き出せました！「予算と期限は？」で上限枠を確認し、「対象トピック・検証期間の絞り込み」で撤退条件（C-01）を確定しよう。',
            },
            c11_existing_records: {
              playerQuestion:
                '来月から全員で書き溜める前に、いま手元に残っているメモや履歴がどんな状態かも踏まえて計画を組むべきでは？',
              dialogue:
                'たしかに、今あるメモの整理も含めて考えないといけませんね。ただ、事業本部長からは予算・期間の上限と継続条件を言われているので、まずどの範囲で試すかの枠から確認したいです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '実態を踏まえた堅実な確認です！「予算と期限は？」で上限枠を確認し、「対象トピック・検証期間の絞り込み」で撤退条件（C-01）を確定しよう。',
            },
            default_miss: {
              playerQuestion: '来月からの一斉開始について確認させてください。',
              dialogue: 'ええ、なるべく早く全員で始めたいと思っています。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：スケジュールと展開規模の話です。「予算と期限は？」か「対象トピック・検証期間の絞り込み」で初期検証の枠を確認しよう。',
            },
          },
          chainReactions: {
            c11_scope_topics: {
              playerQuestion:
                '問い合わせの多い話題に絞って試す前提で、事業本部長から示されている予算・期間の上限と、継続か中止かを判断する基準を教えていただけますか？',
              dialogue:
                '問い合わせの多い話題に絞る前提なら、事業本部長の枠は予算400万円・3ヶ月です。前にWikiが止まった経緯から、「何を数字で測り、どこまで届かなければ拡大せず撤退するのか」を着手前に数字で示せと言われています。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '絞り込み×制約チェイン！',
              coachingFeedback:
                '完璧なチェイン！400万円・3ヶ月の枠と撤退基準の明示条件（C-01）をAP返却ボーナス付きで確定しました！',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '範囲×制約チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c11_s3',
      speakerId: 'c11_takahashi',
      topicLabel: '③ 現場の忙しさと負担感',
      text: 'サポート主任の高橋です。正直、毎日の対応と新人からの質問対応で手一杯なんです。これ以上「空いた時間で自由に書いて」と言われても、現場はパンクしてしまいます。',
      initiallyVisible: true,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c11_t5',
          phrase: '毎日の対応と新人からの質問対応で手一杯',
          panelId: 'c11_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['c11_support_flow', 'card_why_now', 'c11_existing_records', 'c11_format_owner'],
          questionChoices: {
            card_concrete: [
              {
                id: 'c11_t5_conc_best',
                utterance:
                  '月に何件ほど問い合わせがあり、同じような質問の割合や新人の調査時間、それに1件の対応後に記録へ割ける限界時間はどれくらいでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：件数・偏り・調査時間だけでなく、「現場が記録に割ける限界時間」まで同時に聞いており、続くフォーマット設計の根拠を押さえました。',
              },
              {
                id: 'c11_t5_conc_ok',
                utterance: '毎日かなり忙しいとのことですが、だいたい月に何件くらい問い合わせが来ていますか？',
                grade: 'ok',
                dialogueOverride:
                  '月にだいたい320件くらいです。ただ、件数だけお伝えしても現場のきつさは伝わりにくくて、調査時間や質問の偏りも大きく影響しているんです。',
                expressionOverride: 'neutral',
                trustDeltaOverride: 0,
                revealOverride: 'hinted',
                coachingFeedback: '惜しい点：総件数は掴めましたが、偏りや記録に割ける時間までは見えていません。上位トピックの偏りと記録上限時間まで聞くとベストです。',
              },
              {
                id: 'c11_t5_conc_bad',
                utterance: '手一杯とおっしゃいますが、1日10分くらいならナレッジを書く時間は作れるのではないですか？',
                grade: 'bad',
                dialogueOverride: '10分あれば…って、現場の対応を見たこともないのに簡単に言わないでください！',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback: 'NGの理由：現場の時間を外から決めつけて反発を買いました。まず何分が限界かを相手から聞き出しましょう。',
              },
            ],
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '問い合わせは月に何件ほどあり、同じような質問の割合や、新人の調査時間・聞き直し回数、それに対応後に記録へ割ける時間はどれくらいが限界でしょうか？',
              dialogue:
                '月はだいたい320件で、そのうち設定変更や権限エラーの上位10トピックが約6割です。新人が1件調べるのに平均40分かかって、ベテランへの聞き直しが1日15回は起きています。定番の上位10トピックだけでもすぐ引ければ一次調査は15分くらいで収まるはずなんですが……対応後にナレッジを書くとしても、1件あたり3分以内じゃないと絶対続きません。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '6割集中＆上限3分を特定！',
              coachingFeedback:
                '完璧な定量化！月320件の6割が上位10トピック、新人調査40分・聞き直し1日15回、記録上限は3分以内という決定的な数字（M-01）を確定しました！',
            },
            c11_support_flow: {
              playerQuestion:
                '新人からの質問対応が集中しているとのことですが、問い合わせが来てから聞き直しが起きるまでの流れを教えていただけますか？',
              dialogue:
                '新人が過去チャットを探しても見つけられず、結局ベテランに聞きに来るんです。毎日同じやり取りが積み重なって、手が回らなくなっています。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '聞き直しの構図は見えました！この発言では負担の大きさと記録時間の上限を測るのが本命なので、「数字・頻度を聞く」で具体的な数字を確定しよう。',
            },
            card_why_now: {
              playerQuestion: 'この手一杯な状況がどう変われば、現場として「楽になった」と実感できるでしょうか？',
              dialogue:
                '新人が定番の質問だけでも自分で調べて返せるようになって、聞き直しが減れば本当に助かります。今のままだと、対応だけで1日が終わってしまうんです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場が求める変化が見えました！次は「数字・頻度を聞く」で件数の偏りと記録上限（3分）を確定しよう。',
            },
            c11_existing_records: {
              playerQuestion: '新人の質問対応で手一杯とのことですが、よく聞かれる答えは今どこかに残っていないのでしょうか？',
              dialogue:
                '過去チャットや個人メモに散らばっているだけで、探すより聞いた方が早い状態なんです。そもそも1件の対応後に何分なら記録に割けるのか、現場の限界時間から押さえてほしいです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場目線の自然な確認です！負担の大きさと記録に割ける限界時間を確定させるには、「数字・頻度を聞く」で具体的な数字を掴もう。',
            },
            c11_format_owner: {
              playerQuestion: '手一杯な中でも書き続けられるとしたら、どのくらいシンプルな型なら現実的でしょうか？',
              dialogue:
                '項目を絞って短時間で書ける型なら助かりますが、まず普段の件数や調査時間、1件の対応後に何分なら割けるのか、現場の数字から見てもらえると話が早いです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場の負担を気遣う良い問いです！その前提となる件数の偏りと記録上限時間を「数字・頻度を聞く」で確定しよう。',
            },
            default_miss: {
              playerQuestion: '現場の負担について確認させてください。',
              dialogue: 'とにかく毎日手一杯なんです。件数や時間の感覚が伝わらないまま進められるのが一番怖くて…。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「手一杯」という定性的な訴えに、数字を聞かない切り口を当ててしまいました。まず「数字・頻度を聞く」で件数・調査時間・記録に割ける限界時間を確かめるのが定石です。',
            },
          },
        },
      ],
    },
    // 追加証言④（c11_t1 から出現）
    {
      id: 'c11_s4',
      speakerId: 'c11_takahashi',
      topicLabel: '④ 過去Wikiが止まった実態（追加証言）',
      text: '補足すると、新人が詰まるのは毎回同じ定番の質問なんです。前に社内Wikiを入れたときも、何を書けばいいか決まっていなくて、結局みんな書かなくなってしまいました。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c11_t6',
          phrase: '新人が詰まるのは毎回同じ定番の質問なんです',
          panelId: 'c11_p_root',
          effectiveCardIds: ['c11_support_flow'],
          partialCardIds: ['c11_existing_records', 'c11_format_owner', 'c11_scope_topics', 'card_concrete', 'card_summarize', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          reactions: {
            c11_support_flow: {
              playerQuestion:
                '書く内容が決まっていなかったほかに、前のWikiが続かなかった理由や、今でも同じ質問の聞き直しが起きる流れを教えてください。',
              dialogue:
                '問い合わせが来ると、新人は過去チャットを探しても言い回しが違って見つからず、結局ベテランに聞き直します。前のWikiも「誰がいつ何のために引くか（出口）」と「何を書けば1件完了か（型）」がないまま始めたので、3週間で誰も書かなくなりました。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '追加証言を逃さず真因確定！詰まりは定番質問の聞き直しであり、出口と書く型がないまま箱を入れても3週間で更新が止まる構造（P-01）を押さえられました！',
            },
            c11_existing_records: {
              playerQuestion: '前のWikiに残っている記事や今のメモは、どんな書き方になっているのでしょうか？',
              dialogue:
                '長文の人もいれば一行メモの人もいてバラバラでした。ただ、そもそも普段の問い合わせで誰がいつ引くのかが決まっていなかったのが一番大きかったんです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '書き方のバラつきは掴めました！真因（P-01）を確定させるには「対応から相談までの流れ確認」で、なぜ聞き直しと更新停止が起きたのかを聞き切ろう。',
            },
            c11_format_owner: {
              playerQuestion: '何を書けばいいか決まっていなかったとのことですが、最低限どんな項目を揃えればよかったのでしょう？',
              dialogue:
                'まず「誰がいつ引くか」とセットで考えないと、書く項目も決まらないんです。普段の対応でどこが一番詰まっているかを押さえないと、また形だけになってしまいます。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '型への意識は的確です！まず「対応から相談までの流れ確認」で、出口と過去Wiki停止の真因（P-01）を確定させよう。',
            },
            c11_scope_topics: {
              playerQuestion: '毎回同じ定番の質問で詰まるなら、まずはその定番トピックに絞って整備すればよかったのでは？',
              dialogue:
                'そうなんです。広く全部をまとめようとしたせいで誰も書けなくなりました。まず普段の対応で新人がどこで詰まっているのか、流れから見てもらえると早いと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '定番に絞る着眼点は的確です！真因（P-01）を確定させるには「対応から相談までの流れ確認」で、聞き直しと3週間停止の実態を聞き切ろう。',
            },
            card_concrete: {
              playerQuestion: '前のWikiはどのくらいの期間で更新が止まってしまったのでしょうか？',
              dialogue: 'たった3週間です。忙しい日が続くと、誰も開かなくなってしまいました。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '3週間で止まった事実を掴みました！「対応から相談までの流れ確認」で真因（P-01）を確定させよう。',
            },
            card_summarize: {
              playerQuestion: '整理すると、定番質問の聞き直しが詰まりで、前のWikiも書く内容が決まらず止まった、ということですね？',
              dialogue: 'はい、その通りです。ただ、新人がどこで迷って聞き直しに行き着くのかは、まだ細かくお話しできていませんね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ここまでの整理は的確です。手順の中身を確定させるには「対応から相談までの流れ確認」を当てよう！',
            },
            card_why_now: {
              playerQuestion: 'そもそも前の社内Wikiは、何の目的で誰が使うために導入されたものだったのでしょうか？',
              dialogue:
                '「とりあえず情報をまとめよう」という掛け声だけで、誰がいつ何のために引くかまで決めずに始めたんです。普段の対応でどこで詰まっているかが置き去りになっていました。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '出口不在の背景を掴めました！真因（P-01）を確定させるには「対応から相談までの流れ確認」で、聞き直しと3週間停止の実態を聞き切ろう。',
            },
            card_budget_deadline: {
              playerQuestion: '前のWikiにはいくらくらい予算がかかったのでしょうか？',
              dialogue: '費用よりも、現場が書けなかった理由を先に聞いていただきたいです…。',
              expression: 'guarded',
              trustDelta: -8,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：現場が止まった理由を語っている場面で費用の話に逸れました。「対応から相談までの流れ確認」で実態を聞き切ろう。',
            },
            default_miss: {
              playerQuestion: '前のWikiについて確認させてください。',
              dialogue: 'せっかく入れても3週間で止まったので、同じ失敗はしたくないんです。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：記録が止まった実態を掘る場面で、別の切り口を当ててしまいました。「対応から相談までの流れ確認」で、問い合わせ対応のどこで詰まり、なぜWikiが止まったかを確定させよう。',
            },
          },
        },
      ],
    },
    // 追加証言⑤（c11_t2 から出現）
    {
      id: 'c11_s5',
      speakerId: 'c11_endo',
      topicLabel: '⑤ 既存メモとフォーマットの壁（追加証言）',
      text: '品質管理の遠藤です。今あるのは担当者の断片メモとチャット履歴だけで、そのままAIに入れても主語や条件が抜けていて使い物になりません。これから貯めるなら、最初にルールが要ります。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c11_t7',
          phrase: 'これから貯めるなら、最初にルールが要ります',
          panelId: 'c11_p_format_mine',
          effectiveCardIds: ['c11_format_owner', 'c11_existing_records'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now', 'c11_scope_topics', 'c11_support_flow'],
          questionChoices: {
            c11_format_owner: [
              {
                id: 'c11_t7_fmt_best',
                utterance:
                  '現場が短時間で書けてAIも迷わない最小の型として、何の項目を必須にして、誰がいつ最新に保つルールが必要でしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「書く現場の負担」と「AIの検索精度」の両方を踏まえて、必須項目と更新オーナーをセットで引き出しています。',
              },
              {
                id: 'c11_t7_fmt_ok',
                utterance: 'ナレッジのルールづくりについて、ざっくりどんな方針が良さそうでしょうか？',
                grade: 'ok',
                dialogueOverride: '方針と言われても…まずは書く項目を統一しないと、というくらいしか言えませんね。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback: '惜しい点：抽象的な質問で具体項目が出ませんでした。「必須項目と更新オーナー」まで絞って聞くとベストです。',
              },
              {
                id: 'c11_t7_fmt_bad',
                utterance: '細かいルールを最初から決めると現場が書かなくなるので、まずは自由記述でいいのでは？',
                grade: 'bad',
                dialogueOverride: 'それでは今の断片メモと同じゴミが溜まるだけです。品質管理として賛成できません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -12,
                coachingFeedback: 'NGの理由：品質担当の懸念を正面から否定しました。現場が3分で書ける最小フォーマットを一緒に探る姿勢が大切です。',
              },
            ],
          },
          reactions: {
            c11_format_owner: {
              playerQuestion:
                'これからナレッジを育てていくために、1件あたりどんな必須項目（フォーマット）を揃えて、誰がいつ見直すルールが必要でしょうか？',
              dialogue:
                '現場が3分で書けてAIも迷わない最小の型として、「①症状・質問、②前提条件（プランや画面）、③最新の解決手順、④対象外（顧客個別は書かない）、⑤最終確認日」の5項目が必須です。さらに週に1回、更新オーナー1名が古い手順を棚卸しする運用を先に決めないと、またゴミが溜まります。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '5項目の型と更新体制を確定！',
              coachingFeedback:
                '完璧な専門確認！自由記述の破綻を防ぎ、「3分で書ける5項目フォーマット＋週次更新オーナー」という決定的な要件（LM-01）を確定しました！',
            },
            c11_existing_records: {
              playerQuestion:
                '今の断片メモのどこが抜けていて、これから貯め直すときにどんな型と更新担当が必要なのか教えてください。',
              dialogue:
                '今のメモは「これで解決」の一行ばかりで、前提条件も最新かも分かりません。「症状・前提条件・最新手順・対象外・最終確認日」の5項目フォーマットと、週次で棚卸しする更新オーナー1名を先に決めてから貯め始めるべきです。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'フォーマット不在の地雷を確定！',
              coachingFeedback:
                '既存記録の欠陥から、5項目フォーマットと更新オーナーの必要性（LM-01）をしっかり確定しました！',
            },
            card_concrete: {
              playerQuestion:
                'ルールを決めるとして、1件あたり何項目くらいで、週に何回くらい見直すのが現実的でしょうか？',
              dialogue:
                '現場が3分で書ける5項目程度にして、週1回の棚卸しを回すのが現実的です。何の項目を必須にして誰が責任を持つかまで決めないと、また形骸化してしまいます。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '項目数と頻度の目安は掴めました！必須5項目と更新オーナーを確定させるには「書く型・更新オーナーの確認」を当てよう。',
            },
            card_summarize: {
              playerQuestion: '整理すると、今の断片メモはそのまま使えず、これから貯めるためのルールが先に必要ということですね？',
              dialogue: 'はい。具体的にどの5項目を揃えて誰が更新するかまで決めないと、結局またバラバラになります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '輪郭は揃いました！「書く型・更新オーナーの確認」か「既存メモ・記録の実態確認」で具体的な5項目と更新体制を確定しよう。',
            },
            card_why_now: {
              playerQuestion: '最初にルールを決めることで、どんな状態を目指すべきでしょうか？',
              dialogue: '誰でも3分で同じ粒度に書けて、AIが古い情報や条件違いを返さない状態です。具体的な必須項目と更新担当を決めましょう。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '方向性は一致しました！「書く型・更新オーナーの確認」で5項目フォーマットと更新オーナーを確定しよう。',
            },
            c11_scope_topics: {
              playerQuestion: '最初から全部のルールを作るのではなく、まず対象トピックを絞って最小限のルールから決めるのはどうでしょう？',
              dialogue:
                '対象を絞ること自体は賛成です。ただ、絞った範囲であっても「何の項目を必須にして誰が更新を見直すか」の最小ルールは最初に決めないと、また断片メモばかりになります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '範囲を絞る発想は自然です！必須5項目と更新オーナーを確定させるには「書く型・更新オーナーの確認」を当てよう。',
            },
            c11_support_flow: {
              playerQuestion: 'ルールを決める前提として、現場の問い合わせ対応の流れのどのタイミングで書く想定でしょうか？',
              dialogue:
                '対応が終わった直後の3分で書けるようにしないと定着しません。だからこそ、その3分で迷わず埋められる必須項目と週次で見直すオーナーを先に決める必要があるんです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '現場の流れを踏まえた自然な確認です！必須5項目と週次更新オーナー（LM-01）を確定させるには「書く型・更新オーナーの確認」を当てよう。',
            },
            default_miss: {
              playerQuestion: 'ルールづくりについて確認させてください。',
              dialogue: 'どんな項目を必須にして誰が見直すか、そこを具体的に詰める必要があります。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「書く型・更新オーナーの確認」か「既存メモ・記録の実態確認」で、ナレッジを育てる型と更新体制を確定しよう。',
            },
          },
        },
      ],
    },
    // 追加証言⑥（c11_t3 から出現）
    {
      id: 'c11_s6',
      speakerId: 'c11_endo',
      topicLabel: '⑥ 顧客個別情報と古い仕様の混線（追加証言）',
      text: '品質管理の遠藤です。一番怖いのは過去の議事録やチャットを丸ごと取り込むことです。特定の顧客だけの個別特約や、アップデート前の古い回避策がそのまま混ざっています。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c11_t8',
          phrase: '特定の顧客だけの個別特約や、アップデート前の古い回避策がそのまま混ざっています',
          panelId: 'c11_p_leak_mine',
          effectiveCardIds: ['c11_format_owner'],
          partialCardIds: ['card_concrete', 'c11_existing_records', 'c11_scope_topics', 'card_summarize', 'card_why_now'],
          reactions: {
            c11_format_owner: {
              playerQuestion:
                '個別特約や古い回避策が混ざったままAIに学習・検索させるとどんな事故が起き、どう線引きして防ぐべきでしょうか？',
              dialogue:
                'A社専用の特約やNDA条件をB社へ誤って案内すれば即インシデントですし、旧仕様の手順を案内すれば顧客トラブルになります。個別顧客情報はナレッジ対象外と明記し、全記事に最終確認日を付けて、仕様変更時と週次で私が棚卸しするルールが必須です。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '誤案内・漏洩地雷を確定！',
              coachingFeedback:
                '致命的な地雷（LM-02）を確定！個別特約の除外ルールと最終確認日・週次棚卸しをセットにすることで、安全に育つナレッジ基盤の条件が揃いました！',
            },
            card_concrete: {
              playerQuestion:
                '個別特約や古い回避策は、過去の議事録やチャットの中にどれくらいの割合で混ざっているのでしょうか？',
              dialogue:
                '感覚でも2〜3割は個別案件か旧仕様の話です。1件でも他社へ誤案内したら大問題なので、割合に関わらず対象外ルールと更新確認の仕組みが必須です。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '混在の多さ（2〜3割）を掴めました！まず対応の流れから真因を掴むと「書く型・更新オーナーの確認」がひらめくので、除外ルールと週次棚卸しを確定させよう。',
            },
            c11_existing_records: {
              playerQuestion: '個別特約や古い回避策は、どのフォルダやチャットにどのくらい混ざっているのでしょうか？',
              dialogue:
                '営業・導入担当の議事録とサポートの過去スレッドの両方に混ざっています。一括投入は絶対に避けて、対象外ルールと更新確認の仕組みを先に決めるべきです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '混在箇所は掴めました！防ぐための線引きと棚卸しルールを確定させるには「書く型・更新オーナーの確認」（未取得なら先に真因を掴むとひらめく）を当てよう。',
            },
            c11_scope_topics: {
              playerQuestion: '個別特約や古い回避策を混ぜないために、最初から対象トピックと除外範囲を明確に絞るべきでは？',
              dialogue:
                'その通りです。対象トピックを絞ると同時に、個別顧客情報は対象外と明記し、最終確認日と週次棚卸しの責任者を決める必要があります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '対象を絞る方向性は的確です！除外ルールと週次棚卸し体制（LM-02）を確定させるには「書く型・更新オーナーの確認」（未取得なら先に真因を掴むとひらめく）を当てよう。',
            },
            card_summarize: {
              playerQuestion: '整理すると、過去議事録の一括投入は個別特約や旧仕様の混線リスクが高く、除外ルールが必要ということですね？',
              dialogue: 'はい、その通りです。具体的にどんな事故を防ぎ、誰がどう鮮度を保つのかまで決めておく必要があります。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '認識は揃いました！「書く型・更新オーナーの確認」（未取得なら先に真因を掴むとひらめく）で除外ルールと週次棚卸し体制（LM-02）を確定させよう。',
            },
            card_why_now: {
              playerQuestion: 'この混線リスクを解消した先に、どんな運用状態を目指すべきでしょうか？',
              dialogue: '顧客個別情報を完全に切り離し、最新確認日が明記された記事だけをAIが参照する状態です。具体的なルールを詰めましょう。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ゴール像は明確です！「書く型・更新オーナーの確認」（未取得なら先に真因を掴むとひらめく）で具体的な除外・鮮度管理ルール（LM-02）を確定させよう。',
            },
            default_miss: {
              playerQuestion: '混線リスクについて確認させてください。',
              dialogue: '個別特約の漏洩と旧仕様の誤案内は絶対に防ぎたいんです。具体的なルールを詰めてもらえますか？',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「書く型・更新オーナーの確認」で、個別特約の除外ルールと鮮度管理の体制を確定しよう。',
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
          'ここまで伺った現場の実態と懸念を一度整理させてください。見えてきた前提を共通認識として握ったうえで、残りの論点も確認してよろしいでしょうか？',
        dialogue:
          'なるほど…こうして一度整理していただくと、何が分かっていて何を決めるべきかがはっきりしますね。この前提で残りの論点も詰めていきましょう！',
        speakerId: 'c11_sakuma',
        expression: 'impressed',
        trustDelta: 12,
        feedbackTag: 'rapport',
        cutInText: '前提の認識一致！',
        coachingFeedback:
          '素晴らしい中間整理！複数の事実を束ねて合意形成し、部長の信頼を大きく高めました。',
      },
    },
    {
      cardId: 'c11_mvp_cut',
      minUnlockedPanels: 5,
      requiredPanelIds: ['c11_p_root', 'c11_p_metric', 'c11_p_format_mine', 'c11_p_leak_mine', 'c11_p_scope'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'まず箱を入れて自由に貯めるやり方をやめ、①出口を新人の一次回答（上位10トピック）に絞り、②3分で書ける5項目フォーマットと顧客個別除外ルールを先に決め、③更新オーナー1名と400万円・3ヶ月・一次調査40分→15分の検証基準で始める約束にしませんか？',
        dialogue:
          'おお……それなら現場の高橋も3分で書けますし、遠藤の懸念する誤案内も防げますね！ 事業本部長の黒澤にも、3ヶ月で測れる小さな約束として堂々と提案できます！',
        speakerId: 'c11_sakuma',
        expression: 'impressed',
        trustDelta: 12,
        additionalPanelUpdates: [{ panelId: 'c11_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '最小MVPの約束を確定！',
        coachingFeedback:
          '完璧な突破口（BT-01）の確定！出口・5項目フォーマット・更新オーナー・3ヶ月の検証基準がすべて噛み合う現実的MVPへ合意形成しました！',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'problem',
      chapterNumber: 1,
      label: '第1章：課題の再定義（なぜ今まで溜まらなかったか）',
      promptQuestion: '「とりあえずナレッジを貯めたい」の裏にある本当の詰まりをどう定義する？',
      options: [
        {
          id: 'c11_opt_prob_risky',
          chapterId: 'problem',
          title: '全社ナレッジ不足の解消（まずAIの箱を入れて全員で書き溜める）',
          summary: 'ナレッジが未収集なのが原因なので、まずAI基盤を導入し全CSメンバーに自由投稿してもらう。',
          grade: 'risky',
          score: 5,
          persuasionStars: 1,
          requiredPanelIds: [],
          tagline: '基盤先行・全員投稿アプローチ',
          merit: '全員を巻き込んで初月から素早くナレッジ基盤を立ち上げられる',
          assumption: '現場が日々の対応の合間に自由記述で継続投稿できることが前提',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          riskNote: '出口と書く型がないまま箱を入れても、過去の社内Wikiと同様に3週間で更新が止まる。',
        },
        {
          id: 'c11_opt_prob_accepted',
          chapterId: 'problem',
          title: '新人サポートの調査負担（月320件の6割が上位10トピックに集中）',
          summary: '新人が1件調べるのに平均40分・聞き直し1日15回起きており、上位10トピックの一次回答を短縮することが最優先。',
          grade: 'accepted',
          score: 15,
          persuasionStars: 3,
          requiredPanelIds: ['c11_p_metric'],
          tagline: '定量フォーカスアプローチ',
          merit: '問い合わせの6割に絞ることで、事前設計の手間を抑えつつ短期間で回答時間の改善を測りやすい',
          assumption: '対象トピックの絞り込みだけで現場の執筆が継続できることが前提',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
        },
        {
          id: 'c11_opt_prob_best',
          chapterId: 'problem',
          title: '「出口と書く型の不在」による更新停止＋上位10トピックの聞き直し集中',
          summary:
            '詰まりの中心は月320件の6割を占める上位10トピックの聞き直し。過去Wikiが3週間で止まった真因（出口と3分で書ける型の不在）を解消し、育つ仕組みから設計する。',
          grade: 'best',
          score: 25,
          persuasionStars: 5,
          requiredPanelIds: ['c11_p_root', 'c11_p_metric'],
          tagline: '出口逆算・育つ仕組みアプローチ',
          merit: '過去の失敗要因と定量的な集中領域を同時に押さえ、定着と効果の両立が図れる',
          assumption: '着工前に出口と書く型の合意形成を行うため、立ち上げまでに調整工数がかかる',
          tradeoff: { speed: 1, impact: 3, safety: 3 },
          evidenceBadge: '根拠: P-01 + M-01',
          targetObjectionSpeaker: 'c11_kurosawa',
        },
      ],
    },
    {
      slotId: 'approach',
      chapterNumber: 2,
      label: '第2章：ナレッジを育てる型と安全境界',
      promptQuestion: '未収集の状態から、現場が書けてAIが誤案内しない構造をどう決める？',
      options: [
        {
          id: 'c11_opt_app_risky',
          chapterId: 'approach',
          title: '過去チャット・議事録の一括投入＋自由記述での蓄積',
          summary: '手元にある過去2年分のチャットと議事録をそのままAIに入れ、今後は各自が自由にメモを追記する。',
          grade: 'risky',
          score: 5,
          persuasionStars: 1,
          requiredPanelIds: [],
          tagline: '一括投入・自由蓄積アプローチ',
          merit: '初日から大量の過去データを検索対象にでき、執筆ルール決めの手間が省ける',
          assumption: '過去議事録に機密特約や旧仕様が混ざっていないことが前提',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          riskNote: '主語抜け・書式バラバラでAIが引けず、顧客個別の特約や旧仕様が混ざって他社へ誤案内・漏洩する。',
        },
        {
          id: 'c11_opt_app_accepted',
          chapterId: 'approach',
          title: '5項目フォーマットの統一（3分で書ける型＋週次棚卸し）',
          summary: '自由記述をやめ、「症状・前提条件・最新手順・対象外・最終確認日」の5項目テンプレと更新オーナー1名で運用する。',
          grade: 'accepted',
          score: 15,
          persuasionStars: 3,
          requiredPanelIds: ['c11_p_format_mine'],
          tagline: '標準フォーマット統一アプローチ',
          merit: '3分で書ける5項目に統一することで、現場の負担を抑えつつ検索精度を保てる',
          assumption: '顧客個別情報の混入チェックと対象外ルールを別途徹底する必要がある',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
        },
        {
          id: 'c11_opt_app_best',
          chapterId: 'approach',
          title: '3分5項目フォーマット＋顧客個別特約の除外＋週次鮮度レビュー',
          summary:
            '過去議事録の一括投入を避け、①3分で書ける5項目テンプレを対応完了フローに組み込み、②顧客個別の特約・旧仕様は対象外とし、③品質担当1名が週次で棚卸しする。',
          grade: 'best',
          score: 25,
          persuasionStars: 5,
          requiredPanelIds: ['c11_p_format_mine', 'c11_p_leak_mine'],
          tagline: '最小フォーマット＋安全境界アプローチ',
          merit: '現場が続けられる3分テンプレと誤案内・漏洩防止の境界を同時に仕組み化できる',
          assumption: '立ち上げ初期は過去資料の丸ごと投入をせず、上位トピックから順に整備する手間がかかる',
          tradeoff: { speed: 1, impact: 3, safety: 3 },
          evidenceBadge: '根拠: LM-01 + LM-02',
          targetObjectionSpeaker: 'c11_endo',
        },
      ],
    },
    {
      slotId: 'kpi',
      chapterNumber: 3,
      label: '第3章：出口の目標と撤退基準',
      promptQuestion: '「溜まってから考える」をやめ、3ヶ月で成否を判定できる指標をどう握る？',
      options: [
        {
          id: 'c11_opt_kpi_risky',
          chapterId: 'kpi',
          title: 'まずナレッジ件数を増やし、効果指標は運用後に検討',
          summary: '初月は投稿件数だけ追い、回答時間や解約率への効果はナレッジが溜まってから測る。',
          grade: 'risky',
          score: 5,
          persuasionStars: 1,
          requiredPanelIds: [],
          tagline: '蓄積件数優先アプローチ',
          merit: '数値目標の調整に時間をかけず、まず記事数を増やす動きに集中できる',
          assumption: '記事数が増えれば自然と回答時間短縮や解約率改善に繋がることが前提',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          riskNote: '誰も引かない記事だけが増えても気づけず、3ヶ月後の投資判断ができない。',
        },
        {
          id: 'c11_opt_kpi_accepted',
          chapterId: 'kpi',
          title: '新人の一次調査時間（現状40分）と聞き直し回数の短縮',
          summary: '上位10トピックにおける新人の一次調査時間と、ベテランへの聞き直し回数を導入前と比較する。',
          grade: 'accepted',
          score: 15,
          persuasionStars: 3,
          requiredPanelIds: ['c11_p_metric'],
          tagline: '業務時間短縮KPIアプローチ',
          merit: '業務負担に直結する2指標に絞れて計測負荷が軽く、現場にも目標を伝えやすい',
          assumption: '調査時間短縮と聞き直し減少を中心に継続判断する前提で、安全性・定着の基準は別途必要',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
        },
        {
          id: 'c11_opt_kpi_best',
          chapterId: 'kpi',
          title: '一次調査40分→15分・誤案内ゼロ・対象対応8割以上の記録を8週継続＋3ヶ月撤退基準',
          summary:
            '①上位10トピックの一次調査40分→15分、②顧客への誤案内ゼロ、③対象トピック対応の8割以上で3分テンプレ記録を8週連続継続の3指標を測り、3ヶ月時点で未達なら拡大せず見直す撤退基準を明文化する。',
          grade: 'best',
          score: 25,
          persuasionStars: 5,
          requiredPanelIds: ['c11_p_metric', 'c11_p_scope'],
          tagline: '3指標＋撤退基準コミットアプローチ',
          merit: '効果・安全・定着の3軸と撤退基準を具体的な数値で明文化でき、決裁者の投資判断に直結する',
          assumption: '3指標の計測運用と、定着の目安値（8割以上・8週連続）を検証開始前に現場・経営と合意する準備工数がかかる',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          evidenceBadge: '根拠: M-01 + C-01',
          targetObjectionSpeaker: 'c11_kurosawa',
        },
      ],
    },
    {
      slotId: 'roadmap',
      chapterNumber: 4,
      label: '第4章：最初の約束（3ヶ月MVPと運用体制）',
      promptQuestion: '全業務一斉を避け、小さく育てて効果を証明するロードマップをどう描く？',
      options: [
        {
          id: 'c11_opt_road_risky',
          chapterId: 'roadmap',
          title: '来月から全14名・全業務で一斉スタート',
          summary: 'まずは全員にアカウントを配り、全問い合わせカテゴリで一斉に書き溜めを始める。',
          grade: 'risky',
          score: 5,
          persuasionStars: 1,
          requiredPanelIds: [],
          tagline: '全部門一斉スタートアプローチ',
          merit: '初月から全14名・全カテゴリを対象にでき、部門全体の利用データを早く集められる',
          assumption: '現場が日々の対応と並行して全カテゴリのナレッジ化を回せることが前提',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          riskNote: '現場の負担が限界を超え、3週間で更新が止まった過去Wikiの二の舞になる。',
        },
        {
          id: 'c11_opt_road_accepted',
          chapterId: 'roadmap',
          title: '予算400万円・3ヶ月で主要トピックに限定したパイロット検証',
          summary: '全業務を避け、問い合わせの多い主要トピックに絞って3ヶ月間で効果を確かめる。',
          grade: 'accepted',
          score: 15,
          persuasionStars: 3,
          requiredPanelIds: ['c11_p_scope'],
          tagline: '予算枠内・限定パイロットアプローチ',
          merit: '対象を主要トピックに絞りつつ、事前の手順調整を最小限にして来月から着手できる',
          assumption: '対象トピックを絞るだけで品質と鮮度を現場運用で維持できることが前提',
          tradeoff: { speed: 2, impact: 2, safety: 2 },
        },
        {
          id: 'c11_opt_road_best',
          chapterId: 'roadmap',
          title: '上位10トピック×3分5項目フォーマット×更新オーナー1名（400万円・3ヶ月MVP）',
          summary:
            '出口を新人5名の一次回答（上位10トピック）に絞り、対応完了3分テンプレと品質担当の週次棚卸しをセットにして、400万円・3ヶ月で回答時間・定着・誤案内ゼロを検証する。',
          grade: 'best',
          score: 25,
          persuasionStars: 5,
          requiredPanelIds: ['c11_p_scope', 'c11_p_breakthrough'],
          tagline: '出口×型×更新体制の最小MVPアプローチ',
          merit: '上位10トピックの一次回答短縮と誤案内防止を、3ヶ月の予算枠内で同時に検証できる',
          assumption: '開始前の5項目テンプレ整備と、更新オーナーの週次工数確保・3分記述の実測確認が必要',
          tradeoff: { speed: 1, impact: 2, safety: 3 },
          evidenceBadge: '根拠: C-01 + BT-01',
          targetObjectionSpeaker: 'c11_kurosawa',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c11_syn_format_mvp',
      requiredOptionIds: ['c11_opt_app_best', 'c11_opt_road_best'],
      bonusScore: 10,
      label: '育つ型×小さな出口シナジー',
      description: '3分で書ける5項目フォーマットと上位10トピック限定MVPが噛み合い、定着と安全性を両立した。',
    },
    {
      id: 'c11_syn_problem_kpi',
      requiredOptionIds: ['c11_opt_prob_best', 'c11_opt_kpi_best'],
      bonusScore: 10,
      label: '真因×撤退基準シナジー',
      description: '過去Wiki停止の真因に対し、3ヶ月後の定着率・回答時間・誤案内ゼロの明確な判断軸を置けた。',
    },
  ],
  objections: [
    {
      id: 'c11_obj_kurosawa_empty',
      order: 1,
      speakerId: 'c11_kurosawa',
      argument:
        '前に社内Wikiを入れたときも、結局誰も書かずに3週間で止まったじゃないか。今回も「とりあえず箱を入れてこれから貯める」で、3ヶ月後に空っぽにならない根拠はあるのか？',
      weaknessHint: '過去Wikiが止まった真因と、現場が続けられる書く型・更新オーナーの事実を組み合わせよう。',
      counterPanelIds: ['c11_p_root', 'c11_p_format_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { problem: ['best', 'accepted'], approach: ['best', 'accepted'] },
      successCutIn: '育つ仕組みの根拠を提示！',
      successDialogue:
        'なるほど…「誰がいつ引くか」の出口を上位10トピックに絞り、対応後3分で書ける5項目の型と更新オーナーまで先に決めるなら、前と同じ轍は踏まないな。',
      partialSuccessDialogue:
        '方向性は分かったが、現場が本当に書き続けられる仕組みと過去の失敗理由の片方がまだ薄い。両方揃えてから進めてくれ。',
      failDialogue:
        '抽象的な意気込みだけでは納得できない。前にWikiが止まった理由と、現場が続けられる具体的な型を示してから出直してくれ。',
      successCoaching:
        '完璧な根拠提示！過去Wiki停止の真因と、書く型・更新オーナーの仕組みをセットで示し、COOの最大の懸念を突破しました。',
      partialCoaching:
        'あと一歩！過去の停止理由と、現場が続けられる最小フォーマット・更新体制の両方を揃えて示すと完全突破できます。',
      failCoaching:
        '根拠不足：「空っぽにならないか」という懸念には、過去の停止理由と現場が続けられる書く型・更新体制の両方を示す必要がありました。',
      trustPenalty: -10,
      trustReward: 10,
    },
    {
      id: 'c11_obj_endo_leak',
      order: 2,
      speakerId: 'c11_endo',
      argument:
        '過去のチャットや議事録をそのままAIに取り込んだら、A社専用の個別特約や古い仕様をB社へ案内してしまう恐れがあります。そこはどう防ぐのですか？',
      weaknessHint: '過去記録の一括投入に伴う誤案内・漏洩リスクと、除外・鮮度管理の事実を示そう。',
      counterPanelIds: ['c11_p_leak_mine'],
      requiredEvidenceCount: 1,
      premiseChapters: { approach: ['best'] },
      successCutIn: '誤案内と漏洩の境界を明示！',
      successDialogue:
        '一括投入はやめて顧客個別情報は対象外と明記し、全記事に最終確認日を入れて週次で私が棚卸しする形ですね。それなら誤案内と漏洩を防げます。',
      failDialogue:
        'そこが曖昧なままAIに過去記録を入れるのは危険すぎます。品質管理としては承認できません。',
      successCoaching:
        '見事なリスク対策！個別特約の除外と最終確認日・週次棚卸しの仕組みを示し、品質管理の賛同を得ました。',
      failCoaching:
        '根拠不足：過去記録の一括投入に伴う誤案内・漏洩リスクと、それを防ぐ対象外ルール・鮮度管理を明確に示す必要がありました。',
      trustPenalty: -10,
      trustReward: 10,
    },
    {
      id: 'c11_obj_kurosawa_roi',
      order: 3,
      speakerId: 'c11_kurosawa',
      argument:
        'で、400万円を出して3ヶ月後に何がどう変わっていれば成功で、ダメだったらいつ止めるんだ？ 目標がフワフワなままでは判子は押せんぞ。',
      weaknessHint: '問い合わせの偏り・調査時間の現状数値と、初期検証枠・撤退基準の事実を組み合わせよう。',
      counterPanelIds: ['c11_p_metric', 'c11_p_scope'],
      requiredEvidenceCount: 2,
      premiseChapters: { kpi: ['best'], roadmap: ['best', 'accepted'] },
      successCutIn: '測れる目標と撤退基準を提示！',
      successDialogue:
        '一次調査を40分から15分へ、誤案内ゼロ、対象対応の8割以上で3分テンプレ記録を8週連続継続し、未達なら拡大せず見直す…。よし、その明確な数値の約束なら承認しよう！',
      partialSuccessDialogue:
        '数字の一部は見えたが、投資枠と撤退基準の両方が揃っていない。条件付きでの検討に留める。',
      failDialogue:
        '『溜まってから目標を考える』では投資判断ができない。測れる効果と撤退基準を決めてから来てくれ。',
      successCoaching:
        '素晴らしいクロージング！現状数値と撤退基準をセットで提示し、COOから堂々と決裁を勝ち取りました。',
      partialCoaching:
        'あと一歩！現状の定量数値と、初期検証枠・撤退基準の両方を揃えて示すと完全承認になります。',
      failCoaching:
        '根拠不足：決裁者は「何の数字がどう変わるか」と「未達時に止める基準」を求めています。現状数値と初期検証枠・撤退基準を揃えて示しましょう。',
      trustPenalty: -10,
      trustReward: 10,
    },
  ],
  interruptEvent: {
    id: 'c11_interrupt_paste_all',
    triggerAfterTurn: 3,
    speakerId: 'c11_sakuma',
    title: '突発ムチャぶり：とりあえず過去チャットを全部入れてデモを見せて！',
    promptDialogue:
      'あの、今週中に事業本部長へ雰囲気を見せたいので、まず過去2年分のチャット履歴をそのままAIに入れて動くデモを作ってもらえませんか？ ルールはあとで整えるとして！',
    choices: [
      {
        id: 'c11_int_a',
        label: 'まず要望通りに過去チャットを一括投入してデモを作る',
        utterance: '承知しました。まず過去2年分のチャットを一括投入して、今週中に動くデモをお見せします。',
        grade: 'bad',
        replyDialogue: 'おお、さすが仕事が早いですね！……あ、ただ遠藤からは「個別特約が混ざってないか」と後で突っ込まれるかもしれませんね。',
        replyExpression: 'sweating',
        trustDelta: -6,
        apDelta: 0,
        coachingFeedback:
          'NGの理由：未整理の過去チャットを一括投入すると、顧客個別特約や古い仕様がデモ画面に出てしまい、むしろ品質管理と決裁者の不信を招きます。',
      },
      {
        id: 'c11_int_b',
        label: '顧客情報を含まない少数の例を手で整えた見本デモにし、揃える項目をその場で確認する',
        utterance:
          '雰囲気を掴む目的なら、過去チャット丸ごとではなく、顧客情報を含まない少数の例を手で整えた見本デモにしませんか？ 何の項目を揃えて書くかも、その場で一緒に確認できます。',
        grade: 'best',
        replyDialogue: 'なるほど！それなら安全ですし、事業本部長にも「こうやって綺麗に貯めていくのか」と一目で伝わりますね。ぜひそれでお願いします！',
        replyExpression: 'impressed',
        trustDelta: 6,
        apDelta: 1,
        coachingFeedback:
          '最高の切り返し！相手の「早くイメージを見せたい」意図を汲みつつ、一括投入のリスクを避けて書く型の重要性をデモで伝えるFDEの模範対応です。AP+1ボーナス獲得！',
      },
      {
        id: 'c11_int_c',
        label: 'ルールが完全に決まるまでデモは一切作れないと断る',
        utterance: 'フォーマットと除外ルールが完全に固まるまでは、デモ画面はお見せできません。',
        grade: 'ok',
        replyDialogue: 'そうですか…正論だとは思いますが、事業本部長にイメージだけでも見せたかったんですけどね。',
        replyExpression: 'guarded',
        trustDelta: -2,
        apDelta: 0,
        coachingFeedback: '惜しい点：リスク回避は正しいですが、代替案なしで断ると温度差が生まれます。顧客情報を含まない少数の例で作る見本デモを提案するとベストです。',
      },
    ],
  },
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に事業本部長向け1枚を！',
      promptDialogue:
        'あの、今週中に事業本部長の黒澤さん向けの1枚サマリーを作ってもらえますか？ 「箱だけ入れて空っぽにならないのか」と気にしているので、早めに握っておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に事業本部長向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中でお願いします。……ただ、肝心の中身はまだ詰め切れていませんよね。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。黒澤さんは前のWikiのことを気にしています。確定した事実とこれから詰める点を分けてもらえると助かります。',
        },
      },
    },
  },
  burnoutIfs: [
    {
      id: 'c11_burn_empty_box',
      title: '2ヶ月後に再来した「電子の墓場」',
      monthsLater: 2,
      checkMode: 'in_proposal',
      triggerMissingPanelIds: ['c11_p_format_mine'],
      onlyIfOptionIds: ['c11_opt_prob_risky', 'c11_opt_app_risky', 'c11_opt_road_risky'],
      ownBackingOnly: true,
      summary: '出口と書く型がないままAI基盤を導入し、前回同様3週間で更新が止まり2ヶ月で凍結された。',
      story:
        '「まず箱を入れて自由に貯めよう」とAI基盤を立ち上げたが、現場は対応に追われて記事を書けず、書かれたメモも主語抜け・書式バラバラでAIが使い物にならない。前回と同じく3週間で更新が止まり、2ヶ月後には誰も開かない「電子の墓場」と化して事業本部長から全面凍結が命じられた。',
      lesson: 'ナレッジ基盤は「箱」より先に「出口（誰がいつ引くか）」と「3分で書ける最小フォーマット・更新オーナー」を決めてから入れるのが鉄則。',
      recommendedCardId: 'c11_format_owner',
    },
    {
      id: 'c11_burn_nda_leak',
      title: 'A社専用の特約をB社へ誤案内するインシデント',
      monthsLater: 1,
      checkMode: 'in_proposal',
      triggerMissingPanelIds: ['c11_p_leak_mine'],
      onlyIfOptionIds: ['c11_opt_app_risky'],
      ownBackingOnly: true,
      summary: '過去チャットと議事録の一括投入により、他社特約と旧仕様を顧客へ誤案内した。',
      story:
        '過去のチャットと議事録を一括投入した直後、新人がAIの回答をそのまま顧客へ送付。ところがAIが参照したのは「A社専用の個別特約」と「旧バージョンの廃止済み手順」だった。顧客からのクレームと機密管理の指摘で全社停止に追い込まれた。',
      lesson: '未整理の過去履歴を丸ごとAIに入れてはいけない。顧客個別情報の除外ルールと最終確認日・週次棚卸しが必須。',
      recommendedCardId: 'c11_format_owner',
    },
    {
      id: 'c11_burn_no_kpi',
      title: '「で、結局どう役立ったの？」で予算打ち切り',
      monthsLater: 3,
      checkMode: 'in_proposal',
      triggerMissingPanelIds: ['c11_p_scope'],
      onlyIfOptionIds: ['c11_opt_kpi_risky'],
      ownBackingOnly: true,
      summary: '効果指標を後回しにした結果、3ヶ月後の報告会で投資継続の根拠を示せず打ち切りになった。',
      story:
        '「目標は溜まってから考える」と進めた結果、3ヶ月後の報告会で「記事は80件増えました」としか言えず、事業本部長から「回答時間は減ったのか？ 継続する根拠がない」と一蹴され、次期予算が打ち切られた。',
      lesson: '「溜めること」自体は成果ではない。着手前に出口の数値目標（回答時間短縮・誤案内ゼロ・定着率）と撤退基準を握っておく。',
      recommendedCardId: 'c11_scope_topics',
    },
  ],
  nemawashi: {
    executiveCharacterId: 'c11_kurosawa',
    stakeholders: [
      {
        id: 'c11_nm_support',
        characterId: 'c11_takahashi',
        departmentLabel: 'サポート現場',
        responsibility: '日々の顧客対応と新人5名のフォローを担うサポート主任',
        openingConcern: 'また「空いた時間で自由に書いて」と言われて、現場がパンクするだけではないか。',
        continuity: {
          settledHookIds: ['c11_mh_sup_load'],
          nextConcern: {
            statement:
              '定番の質問に追われていて、自由記述では続かないという話でしたよね。現場が続けられる書き方の約束を決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c11_nm_support_template',
            label: '上位10トピックに絞り、対応後3分で書ける5項目フォーマットで運用する相談をする',
            requiredPanelIds: ['c11_p_format_mine'],
            alliedDialogue:
              '上位10トピックに絞って、3分で埋められる5項目の型なら、日々の対応の締めに組み込めます。新人フォローの手間が減るなら、現場で書き溜めを引っ張りますよ！',
            conditionalDialogue:
              '負担の大きさは分かってくれましたが、具体的に何の項目をどう書くのかがまだ決まっていません。そこが決まるまでは様子を見ます。',
            holdDialogue:
              '現場が1件にどれだけ追われているかも確認せずに「書いてくれ」と言われても、また3週間で止まるだけです。',
            endorsement: {
              id: 'c11_en_support',
              stakeholderId: 'c11_nm_support',
              title: '3分5項目フォーマットを条件に、上位10トピックの執筆・定着を現場が担う協力',
              scope: '上位10トピックの対応完了時に3分5項目テンプレで記録し、新人5名の一次回答で活用する',
              condition: '1件3分で書ける5項目フォーマットに絞り、自由長文を求めないこと',
            },
            coachingOnAllied:
              '現場が一番恐れていた「自由記述でのパンク」に対し、上位10トピック限定と3分5項目フォーマットを示したため、味方になってくれました。',
            coachingOnConditional: '負担への理解は伝わりましたが、具体的な5項目の型が不足して様子見になりました。',
            coachingOnHold: '現場の負担数値と、3分で書けるフォーマットの必要性を確認してから相談しましょう。',
          },
        ],
        recovery: {
          panelId: 'c11_p_metric',
          promptLabel: '問い合わせの偏りと記録に割ける時間の上限を改めて確認する',
          recoveryDialogue: '月320件のうち6割が上位10トピックで、記録に割けるのは1件3分以内が限界なんです。',
          coaching: '現場の負担数値と記録上限3分を確認できました。',
        },
        meeting: {
          statement:
            'また新しい仕組みですか？ 毎日の対応と新人フォローで手一杯なのに、自由にナレッジを書いて貯めてなんて言われても、3週間で止まった前のWikiと同じになりますよ。',
          hooks: [
            {
              id: 'c11_mh_sup_load',
              topic: '現場の記録負担',
              text: '自由にナレッジを書いて貯めてなんて言われても',
              fitCardIds: ['c11_p_format_mine', 'c11_p_breakthrough'],
              missReaction: 'いや、私が気にしているのは、また「自由に書いて」で現場がパンクしないか、書き続けられる型があるかどうかなんです。',
              missCoaching: '相手が気にしているのは、自由記述をやめて短時間で書ける最小の型を先に決められるかどうかです。',
            },
          ],
          hitReaction: 'なるほど、自由記述をやめて3分で書ける5項目の型を先に決めるなら、前のWikiとは違いますね。',
          allyBenefit: '決裁バトルで「現場が本当に書き続けられるか」の追及に助け舟が入る',
          voice: 'polite',
          choices: [
            {
              id: 'c11_ch_sup_best',
              label: '上位10トピックに絞り、対応完了3分以内で書ける5項目テンプレを現場と作ってから始める',
              quality: 'best',
              reply: 'それなら対応の締めに無理なく組み込めます！ 現場の定着は私が責任を持って引っ張ります。',
              coaching: '現場の負担上限（3分）と対象絞り込みを約束したことで、力強い味方になりました。',
              articleTitle: '現場の執筆ルールと対象範囲',
              agreementClause: '上位10トピックに絞り、対応完了後3分以内で書ける5項目テンプレで記録する',
            },
            {
              id: 'c11_ch_sup_ok',
              label: 'まずはベテランだけに記事を書いてもらい、新人は読むだけにする',
              quality: 'ok',
              reply: 'ベテランの負担が偏るのが少し心配ですが、全員一斉よりは現実的かもしれませんね。',
              coaching: '悪くありませんが、ベテランに負荷が集中する懸念が残ります。3分テンプレで全員が少しずつ書ける仕組みが理想です。',
              articleTitle: '現場の執筆ルール',
              agreementClause: '初期はベテラン中心で上位トピックの雛形を作成する',
            },
            {
              id: 'c11_ch_sup_bad',
              label: '全員に毎週5件の投稿ノルマを課して一気に貯める',
              quality: 'bad',
              reply: 'ノルマですか…それだと中身のないメモが増えて、現場も疲弊するだけです。賛成できません。',
              coaching: 'ノルマ駆動は質の低下と形骸化を招きます。業務フローに自然に溶け込む3分テンプレが定石です。',
            },
          ],
        },
      },
      {
        id: 'c11_nm_quality',
        characterId: 'c11_endo',
        departmentLabel: '品質・情報管理',
        responsibility: 'ナレッジ品質と顧客情報管理を担う実務担当',
        openingConcern: '過去議事録を丸ごとAIに入れたら、顧客個別特約の漏洩や古い手順の誤案内が起きる。',
        continuity: {
          settledHookIds: ['c11_mh_qa_leak'],
          nextConcern: {
            statement:
              '過去の議事録から顧客ごとの個別特約や古い仕様は混ぜられない、という話は確認した通りです。では、具体的な除外と棚卸しの体制を握りましょう。',
          },
        },
        approaches: [
          {
            id: 'c11_nm_qa_guard',
            label: '過去議事録の一括投入をやめ、5項目テンプレ・個別特約除外・週次棚卸しを約束する',
            requiredPanelIds: ['c11_p_leak_mine'],
            alliedDialogue:
              '一括投入をやめて顧客個別情報を対象外にし、最終確認日付きの5項目テンプレで統一するなら安全です。週次の棚卸しオーナーは私が引き受けます。',
            conditionalDialogue: '方向性は良いですが、個別情報の除外かフォーマットのどちらかが詰め切れていません。',
            holdDialogue: '過去記録をそのまま入れる前提では、誤案内と情報漏洩のリスクが高すぎて認められません。',
            endorsement: {
              id: 'c11_en_quality',
              stakeholderId: 'c11_nm_quality',
              title: '個別情報除外と5項目テンプレを条件に、品質担当が週次棚卸しオーナーを担う協力',
              scope: '顧客個別特約を除外した5項目テンプレ記事の品質確認と、週次の鮮度棚卸しを担う',
              condition: '過去議事録の一括投入を行わず、全記事に最終確認日を必須とすること',
            },
            coachingOnAllied: '品質管理の2大懸念（書式崩壊・個別情報漏洩）を両方押さえ、更新オーナーを引き受けてもらえました。',
            coachingOnConditional: '片方の懸念は解けましたが、フォーマットと混線防止の両輪が揃うまで様子見です。',
            coachingOnHold: '既存メモの粒度問題と、顧客個別・旧仕様の混線リスクを確認してから相談しましょう。',
          },
        ],
        recovery: {
          panelId: 'c11_p_leak_mine',
          promptLabel: '過去議事録に含まれる顧客個別情報と旧仕様のリスクを確認する',
          recoveryDialogue: '過去の議事録にはA社専用の特約や旧仕様の手順が混ざっており、一括投入すると他社へ誤案内になります。',
          coaching: '混線リスクを確認できました。',
        },
        meeting: {
          statement:
            '過去のチャットや議事録をそのままAIに入れる案ですよね？ 顧客ごとの個別特約や古い仕様が混ざったまま他社へ誤案内したら、誰が責任を取るんですか。',
          hooks: [
            {
              id: 'c11_mh_qa_leak',
              topic: '個別特約と古い仕様の混線',
              text: '顧客ごとの個別特約や古い仕様が混ざったまま',
              fitCardIds: ['c11_p_leak_mine'],
              missReaction: '私が確認したいのは、個別特約や古い手順が混ざらないようにどう線引きして防ぐかです。',
              missCoaching: '相手が気にしているのは、過去履歴の一括投入をやめて個別特約を除外し、最終確認日で守る具体策です。',
            },
          ],
          hitReaction: 'なるほど、一括投入をやめて対象外ルールと最終確認日を必須にするなら、現実的に管理できますね。',
          allyBenefit: '決裁バトルで「誤案内・鮮度管理の責任者」の追及に助け舟が入る',
          voice: 'polite',
          choices: [
            {
              id: 'c11_ch_qa_best',
              label: '過去議事録の一括投入はやめ、個別特約は対象外・全記事に最終確認日・品質管理による週次棚卸しで運用する',
              quality: 'best',
              reply: 'その線引きなら誤案内と漏洩を防げます。週次の更新オーナーは私が引き受けましょう。',
              coaching: '安全性と更新オーナーを明確に握れたことで、品質管理を完全に味方にしました。',
              articleTitle: '情報境界と鮮度管理体制',
              agreementClause: '顧客個別情報は対象外とし、全記事に最終確認日を付与して品質担当が週次棚卸しを行う',
            },
            {
              id: 'c11_ch_qa_ok',
              label: 'まずは社内限定で試し、問題が出たら後からルールを作る',
              quality: 'ok',
              reply: '社内限定でも新人がそのまま顧客へコピペするリスクが残ります。最低限の除外ルールは先に入れたいですね。',
              coaching: '後追いルールでは誤案内の芽が残ります。最初から対象外と最終確認日を必須にするのがベストです。',
              articleTitle: '情報境界',
              agreementClause: '初期は社内参照限定で運用し、問題発生時に除外ルールを追加する',
            },
            {
              id: 'c11_ch_qa_bad',
              label: 'AIの賢さを信じて過去議事録をすべて投入し、現場の判断に任せる',
              quality: 'bad',
              reply: 'それは絶対に認められません。品質管理として反対します。',
              coaching: '機密・鮮度リスクをAIや現場任せにするのはNGです。',
            },
          ],
        },
      },
      {
        id: 'c11_nm_sponsor',
        characterId: 'c11_sakuma',
        departmentLabel: 'CS部長（推進者）',
        responsibility: 'CS部全体の立ち上げと事業本部長への報告を担う推進者',
        openingConcern: '小さく絞りすぎると、せっかくのAIナレッジ構想が小さく見えないか。',
        continuity: {
          settledHookIds: [],
          nextConcern: {
            statement:
              '上位10トピックに絞る意義は分かりました。ただ、小さく絞るなら事業本部長にどう成果を見せればいいのか、そこがまだ不安でして…。',
            hooks: [
              {
                id: 'c11_mh_sp_scope',
                text: '事業本部長にどう成果を見せればいいのか',
              },
            ],
            hitReaction:
              'たしかに、3ヶ月の枠の中で確かな実績を測って示せば、事業本部長にも胸を張って次の展開を諮れますね！',
          },
        },
        approaches: [
          {
            id: 'c11_nm_sp_align',
            label: '400万円・3ヶ月で一次調査40分→15分と定着を証明し、その実績で次の展開へ繋ぐ相談をする',
            requiredPanelIds: ['c11_p_scope', 'c11_p_breakthrough'],
            alliedDialogue:
              'なるほど、小さく縮めるのではなく「3ヶ月で確かな実績を作って次へ広げる」進め方ですね！ その形なら事業本部長にも自信を持って報告できます。',
            conditionalDialogue: '小さく始める意義は分かりましたが、3ヶ月後の判断基準をもう少し明確にしたいですね。',
            holdDialogue: 'せっかくのプロジェクトなので、もう少し大きな絵も描いてから相談したいです。',
            endorsement: {
              id: 'c11_en_sponsor',
              stakeholderId: 'c11_nm_sponsor',
              title: '3ヶ月で測れる実績を作る条件で、CS部長が上位10トピック限定MVPを推進する協力',
              scope: '「まず全員で自由に貯める」案を下ろし、上位10トピック×3ヶ月検証案を事業本部長へ共同提案する',
              condition: '3ヶ月後に一次調査時間の短縮と定着率で次の展開を判断できること',
            },
            coachingOnAllied: '推進者の面子を守りつつ「勝てる小さな実績づくり」へ転換できたため、心強い味方になりました。',
            coachingOnConditional: '方向性は合意できましたが、検証枠と撤退基準の裏付けがもう一歩でした。',
            coachingOnHold: '検証枠（400万円・3ヶ月）とMVPの全体像を揃えてから相談しましょう。',
          },
        ],
        recovery: {
          panelId: 'c11_p_scope',
          promptLabel: '事業本部長から示されている予算・期間と撤退基準を再確認する',
          recoveryDialogue: '事業本部長の枠は400万円・3ヶ月で、何を数字で測り、どこまで届かなければ拡大せず止めるのかを着手前に示すよう言われています。',
          coaching: '予算・期間と撤退基準を確認できました。',
        },
        meeting: {
          statement:
            '上位10トピックだけに絞るのですか？ 全社に「AIナレッジ基盤を入れます」と宣言するつもりだったので、少し規模が小さく見えないか心配でして…。',
          hooks: [
            {
              id: 'c11_mh_sp_scope',
              topic: '対象絞り込みの理由',
              text: '少し規模が小さく見えないか心配',
              fitCardIds: ['c11_p_scope'],
              missReaction: 'いや、私が気になっているのは、事業本部長に示せる成果が出せるかどうかです。',
              missCoaching: '推進者が気にしているのは「小さく絞っても経営に胸を張れる成果が出るか」です。',
            },
          ],
          hitReaction: 'たしかに、3ヶ月の枠の中で確かな実績を測って示した方が、次の拡大も通りやすいですね！',
          allyBenefit: '決裁バトルで「投資対効果と段階展開」の追及に助け舟が入る',
          voice: 'polite',
          choices: [
            {
              id: 'c11_ch_sp_best',
              label: '問い合わせ6割の上位10トピックで3ヶ月実績を作り、効果確認後に他トピックへ広げる2段階案で上程する',
              quality: 'best',
              reply: 'それなら小さく縮めるのではなく、確実に成功させて広げる戦略ですね！ 事業本部長へ一緒に提案しましょう。',
              coaching: '「小さく終わる」ではなく「確実に勝って広げる」ストーリーへ昇華させ、推進者を完全に味方にしました。',
              articleTitle: '段階展開と成果報告',
              agreementClause: '上位10トピックで3ヶ月の効果実績を確認したうえで、次期展開を判断する',
            },
            {
              id: 'c11_ch_sp_ok',
              label: 'まずは検証だけ静かに始め、拡大のことは3ヶ月後に考える',
              quality: 'ok',
              reply: '手堅いですが、拡大の道筋も少し描いておけると事業本部長にも説明しやすいですね。',
              coaching: '悪くありませんが、次期展開の条件まで添えると推進者が動きやすくなります。',
              articleTitle: '初期検証の位置づけ',
              agreementClause: '3ヶ月間の限定検証として実施し、終了後に次期方針を検討する',
            },
            {
              id: 'c11_ch_sp_bad',
              label: '見栄えを重視して全業務一斉導入のまま押し切る',
              quality: 'bad',
              reply: 'それだと現場と品質管理が反対して、事業本部長にも止められてしまいますね…。',
              coaching: '見栄え優先の一斉導入は過去Wikiの二の舞になります。',
            },
          ],
        },
      },
    ],
    executiveQuestions: [
        {
          id: 'c11_eq_invest',
          order: 1,
          theme: 'investment',
          questionText:
            'まず、400万円を出して3ヶ月後に「何がどう良くなれば成功」なんだ？ 目標が溜まってから考えるのでは、投資の判断ができんぞ。',
          meeting: {
            statement:
              '『とりあえずナレッジを貯める』では投資の理由にならん。400万円と3ヶ月を使って、何の数字をどれだけ変えるつもりなのか、ダメだったらいつ止めるのかを示してくれ。',
            hooks: [
              {
                id: 'c11_eh_roi',
                topic: '投資対効果と撤退基準',
                text: '何の数字をどれだけ変えるつもりなのか',
                fitCardIds: ['c11_p_metric', 'c11_p_scope'],
                acknowledgementByCardId: {
                  c11_p_scope:
                    '測る軸と、3ヶ月で未達なら撤退する枠は押さえているな。では目標値をどこに置くのか、具体的な方針を出してもらおう。',
                },
                missReaction: '私が聞いているのは、何の数字をどれだけ改善して、ダメならどう判断するかだ。',
                missCoaching: '決裁者が求めているのは、現状の定量数値と3ヶ月の検証・撤退基準です。',
              },
            ],
            hitReaction:
              'なるほど、感覚論ではなく数字で測る前提なら、具体的な目標と撤退基準を出してもらおう。',
            blockerStakeholderId: 'c11_nm_sponsor',
            interjection: '佐久間部長「うっ、実は具体的な目標数値はまだ詰め切れていなくて…」',
            interjectionCoaching: 'CS部長と事前に検証基準を握れていないため、足並みの乱れを突かれました。',
            secondStrike: {
              challenge: '測り方と目標の方向性は分かったが、本当に3ヶ月でその範囲に絞ってやり切れるのか？ 途中で要件が膨らんだら誰が止める？',
              assistLine:
                '佐久間部長「黒澤さん、上位10トピック以外は3ヶ月間の対象外と一覧に明記し、追加要望が来たら私と品質の遠藤で次期枠へ保留します！」',
              noAssistCoaching: 'CS部長の事前合意がないため、途中で範囲が膨らまない保証が弱くなりました。',
            },
          },
          policies: [
            {
              id: 'c11_ep_inv_best',
              label: '上位10トピックで一次調査40分→15分・誤案内ゼロ・対応8割以上の記録8週継続を3ヶ月で検証し、未達なら拡大せず撤退する',
              summary: '400万円・3ヶ月の枠で、一次調査40分→15分・誤案内ゼロ・対象対応8割以上の記録8週継続の3指標を測り、3ヶ月時点の判定会で未達なら全社拡大を中止しツール導入の継続も止める撤退基準を先に握る。',
              scopeKind: 'full_launch',
              requiredPanelIds: [],
              requiredAnyPanelIds: ['c11_p_metric', 'c11_p_scope'],
              synergyEndorsementIds: ['c11_en_sponsor'],
              agreementClause: '400万円・3ヶ月で上位10トピックの一次調査40分→15分・誤案内ゼロ・対象対応8割以上の3分記録8週継続を検証し、3ヶ月時点の判定会で未達なら全社拡大を中止・ツール導入の継続も止めて撤退する',
              articleTitle: '検証目標と撤退基準',
              comboDialogue: '佐久間部長「3ヶ月で確かな数字を出してご報告します！」',
              comboAllyCharacterId: 'c11_sakuma',
              passDialogue: '400万円・3ヶ月で測れる3指標と、3ヶ月判定会で未達なら撤退する基準まで明文化されているなら、投資の筋は通ったな。続けて現場の実行面を聞かせてもらおう。',
              partialDialogue: '方向性は悪くないが、現状の数値か検証枠の片方がまだ弱い。条件付きでの検討に留める。',
              failDialogue: '具体的な数字の裏付けがないままでは、3ヶ月の検証にも判子は押せん。',
              coaching: '測れる出口指標（一次調査40分→15分・誤案内ゼロ・定着率）と撤退基準をセットで示した好判断です。',
            },
            {
              id: 'c11_ep_inv_mid',
              label: 'まずは上位10トピックで小さく試し、詳細な指標は1ヶ月目の結果を見て決める',
              summary: '対象は上位10トピックに絞って小さく始め、1ヶ月目の実測データをもとに目標値と継続基準を固める。',
              scopeKind: 'investigation',
              requiredPanelIds: ['c11_p_metric'],
              maxGrade: 'conditional_pass',
              agreementClause: '上位10トピックで1ヶ月試行したうえで、正式な効果指標を設定する',
              articleTitle: '試行方針',
              passDialogue: '対象を絞ったのは評価できるが、撤退基準が先送りでは条件付き承認止まりだ。',
              partialDialogue: '小さく試す姿勢は分かるが、測る基準が曖昧だ。',
              failDialogue: '指標を後回しにするなら、前のWikiと同じ失敗を繰り返すだけだ。',
              coaching: '対象絞り込みは良いですが、最初から撤退基準まで握る方が決裁者の信頼を得られます。',
            },
            {
              id: 'c11_ep_inv_bad',
              label: 'まずAI基盤を全社導入し、ナレッジ件数が溜まってから効果指標を決める',
              summary: 'まず全CSメンバーに基盤を配ってナレッジを素早く集め、実際の利用傾向を見てから最適な効果指標を設計する。',
              scopeKind: 'full_launch',
              requiredPanelIds: [],
              isDangerous: true,
              riskCheck: { burnoutIfId: 'c11_burn_no_kpi' },
              passDialogue: '目標も撤退基準もない全面導入など認められん。',
              partialDialogue: 'それは無謀すぎる。却下だ。',
              failDialogue: '「溜まってから考える」では投資判断ができん。出直してくれ。',
              coaching: '出口の目標と撤退基準を決めずに全面導入するのは、電子の墓場へ直行する危険案です。',
            },
          ],
        },
        {
          id: 'c11_eq_exec',
          order: 2,
          theme: 'execution',
          questionText:
            '前に社内Wikiを入れたときは3週間で更新が止まった。現場は忙しいはずだが、今回は本当に誰もサボらず書き続けられるのか？',
          meeting: {
            statement:
              '前に社内Wikiを入れたときは3週間で更新が止まったんだぞ。今回も現場が忙しくて誰も書かず、また空の箱になるんじゃないのか？',
            hooks: [
              {
                id: 'c11_eh_adopt',
                topic: '現場が書き続けられる仕組み',
                text: 'また空の箱になるんじゃないのか',
                fitCardIds: ['c11_p_root', 'c11_p_format_mine'],
                missReaction: '私が聞いているのは、前みたいに3週間で止まらず、現場が書き続けられる仕組みがあるかどうかだ。',
                missCoaching: '過去Wiki停止の原因と、現場が短時間で書ける最小フォーマットを示しましょう。',
              },
            ],
            hitReaction:
              'ふむ、前のWikiの二の舞にならんよう、現場が続けられる仕組みを先に整えるつもりか。具体的な進め方を聞かせてもらおう。',
            blockerStakeholderId: 'c11_nm_support',
            interjection: '高橋主任「すみません、正直いまの忙しさだと、自由に書いてと言われても続かないと思います…」',
            interjectionCoaching: 'サポート現場の事前合意がないため、実行可能性に疑問符がつきました。',
            secondStrike: {
              challenge: '理屈は分かったが、本当に現場の担当者が毎日の対応の合間に3分で書けるのか？ 現場の本音を聞かせろ。',
              assistLine:
                '高橋主任「黒澤さん、上位10トピックに絞って5項目の型を先に決めるなら、対応の締めに3分で書けます。現場の定着は私が見ます！」',
              noAssistCoaching: 'サポート主任の事前合意がないため、現場が本当に回るのかの説得力が弱くなりました。',
            },
          },
          policies: [
            {
              id: 'c11_ep_exec_best',
              label: '対応完了フローに「3分で書ける5項目テンプレ」を組み込み、上位10トピックから現場と育てる',
              summary: '上位10トピックの対応完了フローに3分で埋められる5項目の型を組み込み、現場リーダーと定着を回す。',
              scopeKind: 'full_launch',
              requiredPanelIds: [],
              requiredAnyPanelIds: ['c11_p_root', 'c11_p_format_mine'],
              synergyEndorsementIds: ['c11_en_support'],
              agreementClause: '対応完了後3分以内で書ける5項目テンプレを標準化し、上位10トピックから運用定着を図る',
              articleTitle: '執筆フォーマットと定着運用',
              comboDialogue: '高橋主任「3分テンプレなら毎日の業務に組み込めます！」',
              comboAllyCharacterId: 'c11_takahashi',
              passDialogue: '3分で書ける5項目の型を対応フローに組み込み、現場リーダーも合意しているなら、前のように3週間で止まることはなさそうだな。最後に情報管理の面を確かめよう。',
              partialDialogue: '意図は分かったが、現場が本当に書き続けられる裏付けがもう一歩足りない。',
              failDialogue: '現場が続けられる仕組みの裏付けなしでは、また空の箱になるだけだ。',
              coaching: '過去Wiki停止の真因に対し、3分5項目フォーマットと現場合意を示した完璧な回答です。',
            },
            {
              id: 'c11_ep_exec_mid',
              label: 'まずは主要メンバーだけで2週間試し、書けそうなら現場全体へ広げる',
              summary: 'まず主要メンバーだけで2週間試して現場の負荷を確かめ、その反応を見てから標準フォーマットを決める。',
              scopeKind: 'investigation',
              requiredPanelIds: ['c11_p_root'],
              maxGrade: 'conditional_pass',
              agreementClause: '主要メンバーで2週間試行し、執筆運用の負荷を確認する',
              articleTitle: '試行運用',
              passDialogue: '慎重なのは良いが、書く型を決めずに試しても2週間後にバラバラになるだけだ。条件付きに留める。',
              partialDialogue: '小さく試すのは悪くないが、標準の型が抜けている。',
              failDialogue: 'フォーマットの設計なしでは検証にならない。',
              coaching: '試行自体は手堅いですが、最初から最小フォーマットを定義しておくのが定石です。',
            },
            {
              id: 'c11_ep_exec_bad',
              label: '全員に投稿ノルマを課して自由記述で一気にナレッジを貯める',
              summary: 'メンバーごとに毎週の投稿件数を決めて自由記述で素早くナレッジを集め、初月から検索できる記事量を確保する。',
              scopeKind: 'full_launch',
              requiredPanelIds: [],
              isDangerous: true,
              riskCheck: { burnoutIfId: 'c11_burn_empty_box' },
              passDialogue: 'ノルマと自由記述では現場が疲弊し、ゴミ記事が増えるだけだ。認められん。',
              partialDialogue: '現場の実態を無視している。却下だ。',
              failDialogue: 'そんなやり方では3週間も持たずに現場から反発が出る。出直してくれ。',
              coaching: 'ノルマと自由記述は形骸化の最短ルートです。3分で書ける型を業務に組み込みましょう。',
            },
          ],
        },
        {
          id: 'c11_eq_gov',
          order: 3,
          theme: 'governance',
          questionText:
            '最後に安全性だ。AIが古い仕様や他社専用の特約を顧客へ誤案内したら信用問題になる。鮮度と情報境界は誰がどう守るんだ？',
          meeting: {
            statement:
              '過去の議事録やメモをAIに入れたら、他社専用の特約や古い手順を誤案内しかねん。情報の線引きと最新化は誰が責任を持つんだ？',
            hooks: [
              {
                id: 'c11_eh_gov',
                topic: '誤案内防止と更新責任',
                text: '情報の線引きと最新化は誰が責任を持つんだ',
                fitCardIds: ['c11_p_leak_mine'],
                missReaction: '私が聞いているのは、個別情報の漏洩や古い手順の誤案内を、誰がどんなルールで防ぐかだ。',
                missCoaching: '顧客個別特約の除外ルール、最終確認日、週次棚卸しオーナーを示しましょう。',
              },
            ],
            hitReaction:
              'なるほど、過去記録の一括投入はやめて個別情報を対象外にし、最終確認日と週次棚卸しのオーナーまで置くのか。それなら筋が通っている。',
            blockerStakeholderId: 'c11_nm_quality',
            interjection: '遠藤「黒澤さん、品質管理としては過去記録の一括投入にはまだ同意できていません！」',
            interjectionCoaching: '品質管理担当との事前合意がないため、安全面の横槍が入りました。',
            secondStrike: {
              challenge: 'ルールを紙に書くだけでは守られん。実際に週次の棚卸しと個別情報のチェックを誰が引き受けるんだ？',
              assistLine:
                '遠藤「黒澤さん、一括投入をやめて5項目テンプレと対象外ルールを徹底する条件で合意しました。週次の棚卸しオーナーは私が担います！」',
              noAssistCoaching: '品質管理担当の事前合意がないため、更新責任者の裏付けが弱くなりました。',
            },
          },
          policies: [
            {
              id: 'c11_ep_gov_best',
              label: '過去議事録の一括投入は行わず、個別特約除外・最終確認日必須・品質担当の週次棚卸しで守る',
              summary: '過去議事録の一括投入は避け、顧客個別情報を対象外としたうえで、全記事の最終確認日を品質担当が週次で棚卸しする。',
              scopeKind: 'full_launch',
              requiredPanelIds: [],
              requiredAnyPanelIds: ['c11_p_leak_mine'],
              synergyEndorsementIds: ['c11_en_quality'],
              agreementClause: '過去議事録の一括投入を行わず、顧客個別情報を対象外とし、全記事の最終確認日を品質担当が週次で棚卸しする',
              articleTitle: '誤案内防止と鮮度管理',
              comboDialogue: '遠藤「週次の棚卸しと対象外チェックは私が責任を持って回します！」',
              comboAllyCharacterId: 'c11_endo',
              passDialogue: '過去議事録の一括投入をやめ、個別特約除外と最終確認日、それに品質担当の週次棚卸しまで握れているなら安心だ。承認しよう！',
              partialDialogue: '安全への配慮は分かるが、誰が鮮度を守るかの裏付けが少し弱い。',
              failDialogue: '誤案内と情報漏洩を防ぐ具体的なルールなしでは承認できん。',
              coaching: '一括投入の回避・個別特約除外・週次更新オーナーを揃えて決裁者の安全懸念を完全に解消しました。',
            },
            {
              id: 'c11_ep_gov_mid',
              label: 'まず社内参照のみで開始し、顧客回答前に必ず人が目視確認する',
              summary: 'まず社内メンバーの参照限定で小さく始め、顧客への回答前には必ず人が目視で確認する運用で安全を担保する。',
              scopeKind: 'investigation',
              requiredPanelIds: ['c11_p_format_mine'],
              maxGrade: 'conditional_pass',
              agreementClause: '社内参照限定・人手目視確認を条件に試行を開始する',
              articleTitle: '暫定安全運用',
              passDialogue: '目視確認だけでは新人のうっかりミスを防ぎ切れない。対象外ルールと更新担当を詰める条件付きだ。',
              partialDialogue: '暫定策としては分かるが、鮮度管理の責任者が曖昧だ。',
              failDialogue: '人の注意力だけに頼る運用では事故を防げない。',
              coaching: '人手確認は大切ですが、そもそも個別特約を入れない境界線と週次棚卸しを仕組み化するのが本命です。',
            },
            {
              id: 'c11_ep_gov_bad',
              label: '過去2年分のチャットと議事録を一括投入し、現場の注意喚起だけで運用する',
              summary: '手元にある過去2年分のチャットと議事録を一括で取り込み、初日から検索できる情報量を最大化したうえで現場へ注意喚起する。',
              scopeKind: 'full_launch',
              requiredPanelIds: [],
              isDangerous: true,
              riskCheck: { burnoutIfId: 'c11_burn_nda_leak' },
              passDialogue: '顧客の個別特約が混ざったまま一括投入など、即インシデントだ。絶対に認められん。',
              partialDialogue: '機密管理として論外だ。却下する。',
              failDialogue: 'そんな危険な運用で顧客の信用を落とすわけにはいかん。出直してくれ。',
              coaching: '未整理の過去履歴を一括投入して注意喚起だけで運用するのは、誤案内・漏洩事故の典型パターンです。',
            },
          ],
        },
      ],
    cardFaces: {
      c11_p_root: {
        headline: '出口と書く型がないと3週間で止まる',
        purpose: '過去Wikiが3週間で止まった真因を伝える',
        gist: '定番質問の聞き直しが詰まりで、出口と書く型がないまま箱を入れても3週間で更新が止まる',
        pitch:
          '現場の詰まりは定番質問の聞き直しにあります。前に社内Wikiが3週間で止まったのも、誰がいつ引くかの出口と、何を書けば1件完了かの型がなかったからです。今回は出口を新人の一次回答（上位10トピック）に絞り、何を書けば1件完了かの型を先に決めてから始めます。',
      },
      c11_p_metric: {
        headline: '上位10トピックが6割・記録上限3分',
        purpose: '問い合わせの偏りと記録時間の上限を示す',
        gist: '月320件の6割が上位10トピックで、新人調査40分・聞き直し1日15回、記録は1件3分以内が限界',
        pitch:
          '月320件のうち上位10トピックが約6割を占め、新人の調査に平均40分・聞き直しが1日15回起きています。まずはこの上位10トピックの調査時間と聞き直しを大きく縮め、記録は1件3分以内に収める前提で効果を測ります。',
      },
      c11_p_format_mine: {
        headline: '断片メモのみ・5項目の型と更新担当が必要',
        purpose: '自由記述の破綻と5項目フォーマットの必要性を示す',
        gist: '既存メモは断片のみで未収集のため、3分で書ける5項目の型と週次更新オーナー1名が必須',
        negative: true,
        pitch:
          'いま残っているのは主語抜けの断片メモだけで収集できていません。自由記述ではAIが引けないため、3分で書ける5項目の型と週次で棚卸しする更新オーナーを先に決める必要があります。',
      },
      c11_p_leak_mine: {
        headline: '個別特約と古い仕様の混線で誤案内リスク',
        purpose: '過去記録一括投入による誤案内・漏洩リスクを伝える',
        gist: '過去議事録には顧客個別の特約や旧仕様が混ざっており、一括投入すると他社への誤案内・漏洩になる',
        negative: true,
        pitch:
          '過去の議事録やチャットには、特定顧客だけの個別特約やアップデート前の古い回避策が混ざっています。一括投入はやめ、個別情報は対象外としたうえで、最終確認日と週次棚卸しの更新オーナーを1名置いて守るべきです。',
      },
      c11_p_scope: {
        headline: '400万円・3ヶ月と撤退基準が必須',
        purpose: '初期検証の予算・期間と撤退基準の要件を示す',
        gist: '初期検証枠は400万円・3ヶ月が上限で、着手前に測れる成功指標と未達時の撤退基準を数字で示す必要がある',
        pitch:
          '初期検証は予算400万円・3ヶ月が上限です。測るのは上位10トピックの一次調査時間・誤案内件数・3分記録の継続率の3つで、3ヶ月時点で未達なら拡大せず撤退する条件を先に明文化し、確かな実績を次の展開の根拠にします。',
      },
      c11_p_breakthrough: {
        headline: '上位10トピック×3分5項目フォーマットMVP',
        purpose: '出口・書く型・更新担当を揃えた最小MVPを示す',
        gist: '出口を上位10トピックの新人一次回答に絞り、3分5項目フォーマットと週次更新オーナーで3ヶ月検証する',
        pitch:
          '最初の約束は、出口を新人5名の一次回答（上位10トピック）に絞り、対応完了3分で書ける5項目フォーマットと品質担当の週次棚卸しをセットにして、400万円・3ヶ月で効果を測ることです。',
      },
      c11_en_support: {
        headline: '3分テンプレなら現場が執筆と定着を担う',
        purpose: '上位10トピックと3分テンプレを条件に現場が執筆を担う',
        gist: 'サポート現場が、上位10トピック限定と3分5項目テンプレを条件に執筆・定着を引き受けてくれる',
        pitch:
          '高橋主任は、上位10トピックに絞って対応後3分で書ける5項目テンプレにするなら、日々の対応の締めに組み込んで現場の執筆と定着を引っ張ると約束してくれています。',
      },
      c11_en_quality: {
        headline: '個別情報除外なら品質担当が週次棚卸し',
        purpose: '一括投入なしと最終確認日を条件に週次棚卸しを担う',
        gist: '品質管理担当が、個別特約の除外と最終確認日必須を条件に週次棚卸しオーナーを引き受けてくれる',
        pitch:
          '遠藤さんは、過去議事録の一括投入をやめて個別特約を対象外とし、全記事に最終確認日を入れるなら、週次の更新オーナーとして鮮度と品質を守ると約束してくれています。',
      },
      c11_en_sponsor: {
        headline: '3ヶ月で数字を出して広げるなら部長も合意',
        purpose: '上位10トピックで3ヶ月実績を作る段階案へ部長が合意',
        gist: 'CS部長が、まず上位10トピックで3ヶ月実績を作って次期展開を判断する2段階案へ合意してくれる',
        pitch:
          '佐久間部長は、全員一斉の自由投稿案を下ろし、まず問い合わせ6割の上位10トピックで3ヶ月の確かな実績を作ってから次へ広げる2段階案で一緒に上程すると合意してくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 営業部長が「まだナレッジが全然溜まっていないから、とりあえず全営業の議事録とメモをAIに入れて、あとは自由に書き溜めてもらおう。目標は溜まってから考える」と提案。FDEの最初の一手は？',
      choices: [
        {
          id: 'c11_tq_a',
          label: '前向きな動きを止めないよう、まず全員分のAIアカウントと過去議事録の一括投入を進める',
          isCorrect: false,
          explanation:
            '出口と書く型がないまま箱を入れても更新が止まり、過去議事録の一括投入は顧客個別条件の誤案内リスクも招く。',
        },
        {
          id: 'c11_tq_b',
          label:
            'まず「誰がいつ引くか」の出口を1場面に絞り、現場が3分で書ける最小フォーマット・除外ルール・更新オーナー・3ヶ月後の測れる目標をセットで決める',
          isCorrect: true,
          explanation:
            'ナレッジ基盤は「箱」より先に「出口・書く型・更新オーナー・測れる目標」を設計してこそ育つ。小さく成功させてから広げるのがFDEの定石。',
        },
        {
          id: 'c11_tq_c',
          label: '「目標が決まっていないならAIは無駄です」と開口一番で断る',
          isCorrect: false,
          explanation:
            '現場の実態を聞かずに頭ごなしに否定すると信頼を失う。まず困りごとの流れを聞き、事実から小さな約束へ導くのがプロ。',
        },
      ],
    },
  },
};
