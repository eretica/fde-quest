import type { GlossaryEntry } from '@/types';

const C10 = 'case10_agri_grading';

/** この案件の業界・ドメイン用語（caseIds にこの案件IDを必ず付ける）。glossaryDomain.ts が読み込む */
export const C10_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'dom_c10_ja',
    term: 'JA',
    category: 'business',
    shortDef:
      '農業協同組合（農協）の愛称。組合員である農家が出資して運営し、資材の共同購入、農産物の共同出荷・販売、営農指導、金融などを担う。',
    fdeTip:
      '組合は組合員（生産者）のための組織。決裁者は理事で、現場・販売・生産者の部会など利害の違う関係者が多い。誰の合意が要るかを早めに押さえよう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_senka',
    term: '選果',
    reading: 'せんか',
    category: 'business',
    shortDef:
      '収穫した果物や野菜を、大きさ・外観・品質などで仕分けること。農協などの選果場では、ラインに流しながら機械と人の目で仕分ける。',
    fdeTip:
      'どこまで機械で、どこから人の目で仕分けているかは選果場ごとに違う。ラインの流れに沿って「誰が何を見ているか」を聞こう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_niuke',
    term: '荷受け',
    reading: 'にうけ',
    category: 'business',
    shortDef: '生産者が持ち込んだ農産物を、選果場などで受け取って記録すること。選果の最初の工程にあたる。',
    fdeTip: '荷受けの時点で、誰の・どの園地の・いつ収穫した物かが記録される。後で条件ごとに分析するときの手がかりになる。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_toukyu',
    term: '等級',
    reading: 'とうきゅう',
    category: 'business',
    shortDef:
      '青果物の外観や品質による区分。産地や品目ごとの出荷規格で決められ、「秀・優・良」などの呼び方が一般的。等級によって値段が変わる。',
    fdeTip:
      '等級は見た目の好みではなく、市場や買い手との約束事。境目の判定の重さを、関わる人ごとに確かめよう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_kaikyu',
    term: '階級',
    reading: 'かいきゅう',
    category: 'business',
    shortDef:
      '青果物の大きさや重さによる区分。「2L・L・M・S」などで表し、外観による等級とは別に決める。重さを量る選別機で自動で分けることが多い。',
    fdeTip:
      '「等級」と「階級」は別物。どちらがすでに機械化されていて、どちらが人の目に頼っているのかを分けて聞こう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_shukka_kikaku',
    term: '出荷規格',
    reading: 'しゅっかきかく',
    category: 'business',
    shortDef: '産地が出荷する青果物の等級・階級・詰め方などを定めた基準。産地や品目ごとに決められている。',
    fdeTip: '規格は文書になっていても、境目の判断は人の目に頼っていることが多い。文書と実際の判断の差を確かめよう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_kikakugai',
    term: '規格外品',
    reading: 'きかくがいひん',
    category: 'business',
    shortDef:
      '傷・変形・大きさなどが出荷規格に合わない青果物。等級のついた品としては出荷せず、加工用や直売などに回されることが多い。',
    fdeTip: '規格外品の扱いも生産者の収入に関わる。どこへ回り、いくらになるのかまで聞くと全体像が見える。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_kensain',
    term: '検査員',
    reading: 'けんさいん',
    category: 'business',
    shortDef: '選果場などで、農産物の外観や品質を目で見て確かめ、等級を判定する担当者。経験を積んだ目利きが求められる。',
    fdeTip:
      'ベテランの判断は言葉になっていないことが多い。「どんな物で迷うか」「誰に回すか」など、判断の流れから聞いて形にしよう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_mezoroe',
    term: '目揃え',
    reading: 'めぞろえ',
    category: 'business',
    shortDef:
      '出荷の前などに、生産者や検査員が見本を見ながら、等級の判断基準をそろえること。目揃え会として集まって行うことが多い。',
    fdeTip: '基準をどうそろえているかを聞くと、判断が割れやすい所や、言葉になっていない目利きが見えてくる。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_chakushoku',
    term: '着色',
    reading: 'ちゃくしょく',
    category: 'business',
    shortDef: '果実の色づきの具合。等級を決める外観の目安の一つで、品種や日当たり、収穫時期によって変わる。',
    fdeTip: '色づきの良し悪しの感覚は人によって違うことがある。判断の目安を誰がどう決めているかを聞こう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_wase',
    term: '早生',
    reading: 'わせ',
    category: 'business',
    shortDef: '同じ作物の中で、早い時期に実って収穫できる品種や系統のこと。続く時期のものを中生（なかて）と呼ぶ。',
    fdeTip:
      '一つのシーズンの中でも品種が替わる品目は多い。「いつ・どの品種で」確かめた話なのかを聞こう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_okute',
    term: '晩生',
    reading: 'おくて',
    category: 'business',
    shortDef: '同じ作物の中で、遅い時期に実って収穫される品種や系統のこと。早生・中生より後に出回る。',
    fdeTip: '品種ごとに出回る時期や見た目が違う。話が「いつの・どの品種」のことなのかを確かめよう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_kyouhan',
    term: '共販',
    reading: 'きょうはん',
    category: 'business',
    shortDef:
      '共同販売の略。農協などが多くの生産者の農産物をまとめ、同じ産地・同じ規格の品として市場などへ販売する仕組み。',
    fdeTip:
      'まとめて売る仕組みでは、品質の評判も産地単位で扱われやすい。誰が何の影響を受けるのかを、関係者ごとに聞こう。',
    caseIds: [C10],
  },
  {
    id: 'dom_c10_oroshiuri',
    term: '卸売市場',
    reading: 'おろしうりしじょう',
    category: 'business',
    shortDef: '産地から集まった青果物などを、せりや相対取引で小売店などの買い手へ流通させる市場。',
    fdeTip: '産地の外にいる買い手が品質をどう受け止めているかは、市場とやり取りする担当者が一番知っている。',
    caseIds: [C10],
  },
];
